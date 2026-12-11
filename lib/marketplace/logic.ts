import type { Agency } from "../../data/types";
import {
  JOB_EXTENSION_DAYS,
  MAX_JOB_EXTENSIONS,
  MAX_QUOTES_PER_JOB,
  type AgencyAccount,
  type AgencyProfileOverrides,
  type EmployeeRange,
  type Job,
  type JobFilters,
  type JobStatus,
  type Message,
  type Quote,
  type QuoteSortKey,
  type QuoteStatus,
  type Review,
} from "./types";

/**
 * Pure marketplace rules. Nothing in this module touches the browser, so the
 * functions can be unit tested directly and reused by a future server.
 */

export const JOB_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  draft: ["open", "cancelled"],
  open: ["quotes-received", "cancelled", "expired"],
  "quotes-received": ["open", "awarded", "cancelled", "expired"],
  awarded: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
  expired: [],
};

export const QUOTE_TRANSITIONS: Record<QuoteStatus, QuoteStatus[]> = {
  sent: ["viewed", "accepted", "declined", "withdrawn"],
  viewed: ["accepted", "declined", "withdrawn"],
  accepted: [],
  declined: [],
  withdrawn: [],
};

export function canTransitionJob(from: JobStatus, to: JobStatus): boolean {
  return JOB_TRANSITIONS[from].includes(to);
}

export function canTransitionQuote(from: QuoteStatus, to: QuoteStatus): boolean {
  return QUOTE_TRANSITIONS[from].includes(to);
}

const toTime = (value: string | Date): number => (value instanceof Date ? value.getTime() : new Date(value).getTime());

/** Expiry is derived on read so the demo needs no background jobs. */
export function effectiveJobStatus(job: Job, now: Date = new Date()): JobStatus {
  if ((job.status === "open" || job.status === "quotes-received") && toTime(job.expiresAt) < now.getTime()) {
    return "expired";
  }
  return job.status;
}

export function isJobOpenForQuotes(job: Job, now: Date = new Date()): boolean {
  const status = effectiveJobStatus(job, now);
  return status === "open" || status === "quotes-received";
}

export const activeQuotes = (quotes: Quote[]): Quote[] => quotes.filter((quote) => quote.status !== "withdrawn");

export type QuoteBlockReason = "closed" | "expired" | "full" | "already-quoted";

export interface QuoteEligibility {
  allowed: boolean;
  reason?: QuoteBlockReason;
  activeCount: number;
}

/** Whether a firm may still send a quote for a job. */
export function quoteEligibility(job: Job, quotesForJob: Quote[], agencyId: string, now: Date = new Date()): QuoteEligibility {
  const active = activeQuotes(quotesForJob.filter((quote) => quote.jobId === job.id));
  const activeCount = active.length;
  const status = effectiveJobStatus(job, now);
  if (status === "expired") return { allowed: false, reason: "expired", activeCount };
  if (status !== "open" && status !== "quotes-received") return { allowed: false, reason: "closed", activeCount };
  if (active.some((quote) => quote.agencyId === agencyId)) return { allowed: false, reason: "already-quoted", activeCount };
  if (activeCount >= (job.maxQuotes || MAX_QUOTES_PER_JOB)) return { allowed: false, reason: "full", activeCount };
  return { allowed: true, activeCount };
}

/** Annual cost in SEK, or null when an hourly quote has no hour estimate. */
export function annualCost(quote: Pick<Quote, "pricingModel" | "amount" | "estimatedHoursPerMonth">): number | null {
  if (quote.pricingModel === "fixed-monthly") return Math.round(quote.amount * 12);
  if (quote.pricingModel === "fixed-total") return Math.round(quote.amount);
  if (quote.estimatedHoursPerMonth && quote.estimatedHoursPerMonth > 0) {
    return Math.round(quote.amount * quote.estimatedHoursPerMonth * 12);
  }
  return null;
}

/** Hours between the job being published and the quote being sent. */
export function responseHours(job: Pick<Job, "createdAt">, quote: Pick<Quote, "createdAt">): number {
  return Math.max(0, Math.round((toTime(quote.createdAt) - toTime(job.createdAt)) / 36e5));
}

/**
 * Sorts quotes for the buyer comparison. Quotes without a comparable value are
 * always placed last so the most useful information comes first.
 */
export function sortQuotes(
  quotes: Quote[],
  key: QuoteSortKey,
  context: { job: Pick<Job, "createdAt">; ratingOf: (agencyId: string) => number },
): Quote[] {
  const value = (quote: Quote): number | null => {
    if (key === "annual-cost") return annualCost(quote);
    if (key === "rating") return -context.ratingOf(quote.agencyId);
    if (key === "response-time") return responseHours(context.job, quote);
    return toTime(quote.startDate);
  };
  return [...quotes].sort((a, b) => {
    const left = value(a);
    const right = value(b);
    if (left === null && right === null) return a.id.localeCompare(b.id);
    if (left === null) return 1;
    if (right === null) return -1;
    return left - right || a.id.localeCompare(b.id);
  });
}

/** The status change after a new quote is received. */
export function applyNewQuote(job: Job): Job {
  return job.status === "open" ? { ...job, status: "quotes-received" } : job;
}

/** Accepting one quote declines every other pending quote for the job. */
export function applyAcceptQuote(job: Job, quotes: Quote[], quoteId: string, nowIso: string): { job: Job; quotes: Quote[] } {
  const target = quotes.find((quote) => quote.id === quoteId && quote.jobId === job.id);
  if (!target) throw new Error("Quote not found for job");
  if (!canTransitionQuote(target.status, "accepted")) throw new Error(`Cannot accept a quote with status ${target.status}`);
  if (!canTransitionJob(job.status, "awarded")) throw new Error(`Cannot award a job with status ${job.status}`);
  return {
    job: { ...job, status: "awarded", awardedQuoteId: quoteId },
    quotes: quotes.map((quote) => {
      if (quote.jobId !== job.id) return quote;
      if (quote.id === quoteId) return { ...quote, status: "accepted", respondedAt: nowIso };
      if (quote.status === "sent" || quote.status === "viewed") return { ...quote, status: "declined", respondedAt: nowIso };
      return quote;
    }),
  };
}

/** After a withdrawal, a job with no remaining quotes is open again. */
export function applyWithdrawal(job: Job, quotesForJob: Quote[]): Job {
  if (job.status === "quotes-received" && activeQuotes(quotesForJob).length === 0) return { ...job, status: "open" };
  return job;
}

const employeeWeight: Record<EmployeeRange, number> = { unknown: 0, "0": 0, "1-4": 1, "5-15": 2, "16-50": 3, "over-50": 3 };

/** Coarse size bucket used by the firm filter. */
export function jobSize(job: Pick<Job, "employees" | "revenue" | "verificationsPerMonth">): "small" | "medium" | "large" {
  const score = Math.max(
    employeeWeight[job.employees],
    job.revenue === "over-50m" || job.revenue === "20-50m" ? 3 : job.revenue === "5-20m" ? 2 : 0,
    job.verificationsPerMonth === "over-400" ? 3 : job.verificationsPerMonth === "150-400" ? 2 : 0,
  );
  return score >= 3 ? "large" : score === 2 ? "medium" : "small";
}

const NEW_JOB_HOURS = 48;

export function isNewJob(job: Pick<Job, "createdAt">, now: Date = new Date()): boolean {
  return now.getTime() - toTime(job.createdAt) < NEW_JOB_HOURS * 36e5;
}

/** Empty watch lists mean "any". */
export function jobMatchesWatch(job: Pick<Job, "city" | "services">, account: Pick<AgencyAccount, "watchCities" | "watchServices">): boolean {
  const cityOk = account.watchCities.length === 0 || (job.city !== "" && account.watchCities.includes(job.city));
  const serviceOk = account.watchServices.length === 0 || job.services.some((service) => account.watchServices.includes(service));
  return cityOk && serviceOk;
}

const publishedWindowHours: Record<"24h" | "7d" | "30d", number> = { "24h": 24, "7d": 24 * 7, "30d": 24 * 30 };

/** Filters the open jobs list shown to firms. */
export function filterJobs(
  jobs: Job[],
  filters: JobFilters,
  context: { now?: Date; quotes?: Quote[]; agencyId?: string; account?: Pick<AgencyAccount, "watchCities" | "watchServices"> } = {},
): Job[] {
  const now = context.now ?? new Date();
  const query = (filters.query ?? "").trim().toLocaleLowerCase("sv-SE");
  return jobs.filter((job) => {
    if (!isJobOpenForQuotes(job, now)) return false;
    if (filters.city && job.city !== filters.city) return false;
    if (filters.service && !job.services.includes(filters.service as Job["services"][number])) return false;
    if (filters.size && jobSize(job) !== filters.size) return false;
    if (filters.budget === "with-budget" && job.budget === "unspecified") return false;
    if (filters.budget && filters.budget !== "with-budget" && job.budget !== filters.budget) return false;
    if (filters.published && now.getTime() - toTime(job.createdAt) > publishedWindowHours[filters.published] * 36e5) return false;
    if (filters.watchedOnly && context.account && !jobMatchesWatch(job, context.account)) return false;
    if (filters.hideQuoted && context.agencyId && context.quotes?.some((quote) => quote.jobId === job.id && quote.agencyId === context.agencyId && quote.status !== "withdrawn")) return false;
    if (query && !`${job.title} ${job.description} ${job.reference}`.toLocaleLowerCase("sv-SE").includes(query)) return false;
    return true;
  });
}

export function nextReference(counter: number, nowIso: string): string {
  return `BM-${new Date(nowIso).getFullYear()}-${counter}`;
}

export function unreadCount(messages: Message[], recipient: "buyer" | "agency"): number {
  return messages.filter((message) => !message.read && message.from !== recipient).length;
}

export function averageRating(reviews: Pick<Review, "rating">[]): number | null {
  if (!reviews.length) return null;
  return Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10;
}

/** Combines the static demo agency with locally edited profile fields. */
export function mergeAgencyProfile(agency: Agency, overrides: AgencyProfileOverrides | undefined): Agency {
  if (!overrides) return agency;
  return {
    ...agency,
    tagline: overrides.tagline?.trim() || agency.tagline,
    description: overrides.description?.trim() || agency.description,
    priceFrom: typeof overrides.priceFrom === "number" && overrides.priceFrom > 0 ? overrides.priceFrom : agency.priceFrom,
    responseTime: overrides.responseTime?.trim() || agency.responseTime,
    specialties: overrides.specialties?.length ? overrides.specialties : agency.specialties,
  };
}

/** SEK formatting with ordinary spaces so it reads the same everywhere. */
export function formatSek(amount: number, locale: "sv" | "en"): string {
  const value = Math.round(amount).toLocaleString(locale === "en" ? "en-GB" : "sv-SE").replace(/ | /g, " ");
  return locale === "en" ? `SEK ${value}` : `${value} kr`;
}

export function addDays(iso: string, days: number): string {
  return new Date(toTime(iso) + days * 864e5).toISOString();
}

/** A pending quote whose validity date has passed (valid through the whole day). */
export function isQuoteExpired(quote: Pick<Quote, "status" | "validUntil">, now: Date = new Date()): boolean {
  if (quote.status !== "sent" && quote.status !== "viewed") return false;
  const end = toTime(`${quote.validUntil.slice(0, 10)}T23:59:59.999Z`);
  return Number.isFinite(end) && end < now.getTime();
}

/** Whether the buyer may push the deadline: not awarded or closed, and extensions left. */
export function canExtendJob(job: Pick<Job, "status" | "extensions">): boolean {
  return (job.status === "open" || job.status === "quotes-received") && (job.extensions ?? 0) < MAX_JOB_EXTENSIONS;
}

/** New deadline after an extension, counted from today if the job had already expired. */
export function extendedExpiry(job: Pick<Job, "expiresAt">, nowIso: string): string {
  const base = toTime(job.expiresAt) > toTime(nowIso) ? job.expiresAt : nowIso;
  return addDays(base, JOB_EXTENSION_DAYS);
}
