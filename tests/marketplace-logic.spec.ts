import { expect, test } from "@playwright/test";
import {
  annualCost,
  applyAcceptQuote,
  applyNewQuote,
  applyWithdrawal,
  averageRating,
  canExtendJob,
  canTransitionJob,
  canTransitionQuote,
  effectiveJobStatus,
  extendedExpiry,
  filterJobs,
  formatSek,
  isQuoteExpired,
  jobMatchesWatch,
  nextReference,
  quoteEligibility,
  sortQuotes,
} from "../lib/marketplace/logic";
import { buildExampleJob, buildSeedState } from "../lib/marketplace/seed";
import type { Job, Quote } from "../lib/marketplace/types";

/**
 * Unit-style tests of the pure marketplace rules. They run in the Playwright
 * runner without a browser page, using the deterministic seed as fixtures.
 */

const NOW = "2026-12-01T10:00:00.000Z";

function seedJob(key: string): { job: Job; quotes: Quote[] } {
  const state = buildSeedState(NOW);
  const job = state.jobs.find((candidate) => candidate.id === `seed-${key}`);
  if (!job) throw new Error(`Missing seed job ${key}`);
  return { job, quotes: state.quotes.filter((quote) => quote.jobId === job.id) };
}

function quoteFor(job: Job, agencyId: string, overrides: Partial<Quote> = {}): Quote {
  return {
    id: `quote-${agencyId}`,
    jobId: job.id,
    agencyId,
    pricingModel: "fixed-monthly",
    amount: 2000,
    included: ["bookkeeping"],
    extras: [],
    startDate: "2027-01-01",
    validUntil: "2027-01-31",
    message: "Test",
    status: "sent",
    createdAt: NOW,
    ...overrides,
  };
}

test.describe("marketplace logic", () => {
  test("the seed is deterministic and idempotent for the same timestamp", () => {
    expect(JSON.stringify(buildSeedState(NOW))).toBe(JSON.stringify(buildSeedState(NOW)));
    const state = buildSeedState(NOW);
    expect(new Set(state.jobs.map((job) => job.reference)).size).toBe(state.jobs.length);
    for (const job of state.jobs) {
      const count = state.quotes.filter((quote) => quote.jobId === job.id && quote.status !== "withdrawn").length;
      expect(count).toBeLessThanOrEqual(5);
    }
  });

  test("status transitions only allow the documented paths", () => {
    expect(canTransitionJob("open", "quotes-received")).toBe(true);
    expect(canTransitionJob("quotes-received", "awarded")).toBe(true);
    expect(canTransitionJob("awarded", "completed")).toBe(true);
    expect(canTransitionJob("completed", "open")).toBe(false);
    expect(canTransitionJob("open", "completed")).toBe(false);
    expect(canTransitionQuote("sent", "accepted")).toBe(true);
    expect(canTransitionQuote("accepted", "withdrawn")).toBe(false);
    expect(canTransitionQuote("declined", "accepted")).toBe(false);
  });

  test("expiry is derived from expiresAt without changing the stored status", () => {
    const { job } = seedJob("konsult-sthlm");
    const afterExpiry = new Date(new Date(job.expiresAt).getTime() + 1000);
    expect(effectiveJobStatus(job, new Date(NOW))).toBe(job.status);
    expect(effectiveJobStatus(job, afterExpiry)).toBe("expired");
    expect(quoteEligibility(job, [], "agency-001", afterExpiry)).toMatchObject({ allowed: false, reason: "expired" });
  });

  test("a job accepts at most five active quotes and one per firm", () => {
    const { job, quotes } = seedJob("konsult-sthlm");
    const now = new Date(NOW);
    expect(quotes).toHaveLength(4);
    expect(quoteEligibility(job, quotes, "agency-002", now)).toMatchObject({ allowed: false, reason: "already-quoted" });
    expect(quoteEligibility(job, quotes, "agency-001", now)).toMatchObject({ allowed: true, activeCount: 4 });

    const full = [...quotes, quoteFor(job, "agency-001")];
    expect(quoteEligibility(job, full, "agency-006", now)).toMatchObject({ allowed: false, reason: "full", activeCount: 5 });

    const withWithdrawal = full.map((quote) => (quote.agencyId === "agency-003" ? { ...quote, status: "withdrawn" as const } : quote));
    expect(quoteEligibility(job, withWithdrawal, "agency-006", now)).toMatchObject({ allowed: true, activeCount: 4 });
  });

  test("annual cost normalises monthly, total and hourly prices", () => {
    expect(annualCost({ pricingModel: "fixed-monthly", amount: 2650 })).toBe(31_800);
    expect(annualCost({ pricingModel: "fixed-total", amount: 14_500 })).toBe(14_500);
    expect(annualCost({ pricingModel: "hourly", amount: 695, estimatedHoursPerMonth: 4 })).toBe(33_360);
    expect(annualCost({ pricingModel: "hourly", amount: 695 })).toBeNull();
  });

  test("sorting places quotes without a comparable price last", () => {
    const example = buildExampleJob(NOW, "BM-2026-9999", "unit");
    const hourlyWithoutHours = quoteFor(example.job, "agency-009", { id: "quote-z", pricingModel: "hourly", amount: 900, estimatedHoursPerMonth: undefined });
    const sorted = sortQuotes([hourlyWithoutHours, ...example.quotes], "annual-cost", { job: example.job, ratingOf: () => 4 });
    const costs = sorted.map((quote) => annualCost(quote));
    expect(costs[costs.length - 1]).toBeNull();
    const numeric = costs.filter((cost): cost is number => cost !== null);
    expect(numeric).toEqual([...numeric].sort((a, b) => a - b));
  });

  test("accepting a quote awards the job and declines the other pending quotes", () => {
    const { job, quotes } = seedJob("konsult-sthlm");
    const chosen = quotes[0];
    const result = applyAcceptQuote(job, quotes, chosen.id, NOW);
    expect(result.job.status).toBe("awarded");
    expect(result.job.awardedQuoteId).toBe(chosen.id);
    expect(result.quotes.find((quote) => quote.id === chosen.id)?.status).toBe("accepted");
    expect(result.quotes.filter((quote) => quote.id !== chosen.id).every((quote) => quote.status === "declined")).toBe(true);
    expect(() => applyAcceptQuote(result.job, result.quotes, quotes[1].id, NOW)).toThrow();
  });

  test("new quotes and withdrawals move the job between open and quotes received", () => {
    const { job } = seedJob("start-lund");
    const open: Job = { ...job, status: "open" };
    const received = applyNewQuote(open);
    expect(received.status).toBe("quotes-received");
    expect(applyWithdrawal(received, [quoteFor(job, "agency-001", { status: "withdrawn" })]).status).toBe("open");
    expect(applyWithdrawal(received, [quoteFor(job, "agency-001")]).status).toBe("quotes-received");
  });

  test("watches and filters match the firm view", () => {
    const { job } = seedJob("konsult-sthlm");
    expect(jobMatchesWatch(job, { watchCities: [], watchServices: [] })).toBe(true);
    expect(jobMatchesWatch(job, { watchCities: ["stockholm"], watchServices: ["bookkeeping"] })).toBe(true);
    expect(jobMatchesWatch(job, { watchCities: ["malmo"], watchServices: [] })).toBe(false);

    const state = buildSeedState(NOW);
    const stockholm = filterJobs(state.jobs, { city: "stockholm" }, { now: new Date(NOW) });
    expect(stockholm.length).toBeGreaterThan(0);
    expect(stockholm.every((candidate) => candidate.city === "stockholm")).toBe(true);
  });

  test("formatting helpers and references are stable", () => {
    expect(formatSek(31_800, "sv")).toBe("31 800 kr");
    expect(formatSek(31_800, "en")).toBe("SEK 31,800");
    expect(nextReference(1042, NOW)).toBe("BM-2026-1042");
    expect(averageRating([])).toBeNull();
    expect(averageRating([{ rating: 5 }, { rating: 4 }])).toBe(4.5);
  });

  test("quotes past their validity date cannot be accepted", () => {
    const { job } = seedJob("konsult-sthlm");
    const quote = quoteFor(job, "agency-001", { validUntil: "2026-11-30" });
    expect(isQuoteExpired(quote, new Date("2026-11-30T20:00:00.000Z"))).toBe(false);
    expect(isQuoteExpired(quote, new Date(NOW))).toBe(true);
    expect(isQuoteExpired({ ...quote, status: "accepted" }, new Date(NOW))).toBe(false);
  });

  test("jobs can be extended twice and reopen from today when expired", () => {
    const { job } = seedJob("konsult-sthlm");
    expect(canExtendJob(job)).toBe(true);
    expect(canExtendJob({ ...job, extensions: 2 })).toBe(false);
    expect(canExtendJob({ ...job, status: "awarded" })).toBe(false);
    expect(extendedExpiry({ expiresAt: "2026-12-10T10:00:00.000Z" }, NOW)).toBe("2026-12-24T10:00:00.000Z");
    expect(extendedExpiry({ expiresAt: "2026-11-01T10:00:00.000Z" }, NOW)).toBe("2026-12-15T10:00:00.000Z");
  });
});
