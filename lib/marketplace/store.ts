import { cities, getCityBySlug } from "../../data/cities";
import { localizeService } from "../../data/localization";
import { allServiceIds, getServiceById } from "../../data/services";
import type { CitySlug, ServiceId } from "../../data/types";
import {
  addDays,
  applyAcceptQuote,
  applyNewQuote,
  applyWithdrawal,
  canTransitionJob,
  canTransitionQuote,
  isJobOpenForQuotes,
  jobMatchesWatch,
  nextReference,
  quoteEligibility,
  canExtendJob,
  extendedExpiry,
  isQuoteExpired,
} from "./logic";
import { buildExampleJob, buildSeedState } from "./seed";
import {
  BUYER_ID,
  JOB_LIFETIME_DAYS,
  MAX_QUOTES_PER_JOB,
  type AgencyAccount,
  type BusinessForm,
  type DemoSession,
  type EmployeeRange,
  type Job,
  type MarketplaceState,
  type Message,
  type MessageAuthor,
  type NewJobInput,
  type NewQuoteInput,
  type Quote,
  type Review,
} from "./types";

/**
 * Local-only marketplace data layer.
 *
 * Every exported function is async and works on plain JSON records, which is
 * the same contract a REST API or server actions would offer. To move to a real
 * backend, keep these signatures and replace the bodies with network calls; the
 * UI only imports from this module (and `session.ts`).
 */

export const STORAGE_PREFIX = "bokforingsmatchen-";
export const STATE_KEY = "bokforingsmatchen-marketplace";
export const LEADS_KEY = "bokforingsmatchen-leads";
export const MIGRATED_LEADS_KEY = "bokforingsmatchen-leads-migrated";
export const CHANGE_EVENT = "bokforingsmatchen-marketplace-change";
export const DEFAULT_CREDITS = 10;

export type MarketplaceErrorCode =
  | "not-found"
  | "forbidden"
  | "closed"
  | "expired"
  | "full"
  | "already-quoted"
  | "no-credits"
  | "invalid"
  | "quote-expired";

export class MarketplaceError extends Error {
  constructor(public readonly code: MarketplaceErrorCode, message?: string) {
    super(message ?? code);
    this.name = "MarketplaceError";
  }
}

// ---------------------------------------------------------------------------
// Storage primitives
// ---------------------------------------------------------------------------

const memory = new Map<string, string>();
/** After "delete all local data" nothing is written until the next change. */
let persistencePaused = false;

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    const candidate = window.localStorage;
    candidate.getItem(STATE_KEY);
    return candidate;
  } catch {
    return null;
  }
}

function readRaw(key: string): string | null {
  const store = storage();
  return store ? store.getItem(key) : memory.get(key) ?? null;
}

function writeRaw(key: string, value: string): void {
  const store = storage();
  if (!store) {
    memory.set(key, value);
    return;
  }
  try {
    store.setItem(key, value);
  } catch (error) {
    memory.set(key, value);
    console.warn("[Bokföringsmatchen demo] could not persist marketplace data", error);
  }
}

function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function notify(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Subscribe to changes from this tab and from other tabs (storage event). */
export function subscribe(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(STORAGE_PREFIX)) listener();
  };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

const createId = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const nowIso = (): string => new Date().toISOString();

function isState(value: unknown): value is MarketplaceState {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<MarketplaceState>;
  return record.version === 1 && Array.isArray(record.jobs) && Array.isArray(record.quotes) && Array.isArray(record.messages) && Array.isArray(record.reviews) && Array.isArray(record.accounts);
}

// ---------------------------------------------------------------------------
// Legacy lead migration
// ---------------------------------------------------------------------------

type LegacyLead = {
  services?: unknown;
  businessType?: unknown;
  companyName?: unknown;
  city?: unknown;
  preferredAgency?: unknown;
  employees?: unknown;
  details?: unknown;
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  submittedAt?: unknown;
};

const text = (value: unknown): string => (typeof value === "string" ? value : "");

export const legacyLeadKey = (lead: { submittedAt?: unknown; email?: unknown; name?: unknown }): string =>
  `${text(lead.submittedAt)}|${text(lead.email).toLowerCase()}|${text(lead.name)}`;

const businessFormFromLegacy: Record<string, BusinessForm> = {
  Aktiebolag: "limited-company",
  "Enskild firma": "sole-trader",
  Handelsbolag: "partnership",
  "Ideell förening": "association",
  "Annan form": "other",
};

const employeesFromLegacy: Record<string, EmployeeRange> = {
  "0": "0",
  "1–4": "1-4",
  "5–15": "5-15",
  "16–50": "16-50",
  "Fler än 50": "over-50",
};

export function cityFromName(value: string): CitySlug | "" {
  const trimmed = value.trim().toLocaleLowerCase("sv-SE");
  if (!trimmed) return "";
  const match = cities.find((city) => city.slug === trimmed || city.name.toLocaleLowerCase("sv-SE") === trimmed || (city.slug === "goteborg" && trimmed === "gothenburg"));
  return match?.slug ?? "";
}

export function defaultJobTitle(services: ServiceId[], cityName: string, locale: "sv" | "en"): string {
  const names = services
    .map((id) => getServiceById(id))
    .filter((service): service is NonNullable<typeof service> => Boolean(service))
    .map((service) => localizeService(service, locale).name);
  const head = names.length ? names.slice(0, 2).join(locale === "en" ? " and " : " och ") : locale === "en" ? "Finance assignment" : "Ekonomiuppdrag";
  if (!cityName) return head;
  return locale === "en" ? `${head} in ${cityName}` : `${head} i ${cityName}`;
}

function readMigratedKeys(): string[] {
  const parsed = parseJson(readRaw(MIGRATED_LEADS_KEY));
  return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
}

function jobFromLegacyLead(lead: LegacyLead, reference: string, key: string): Job {
  const submitted = text(lead.submittedAt);
  const createdAt = Number.isNaN(Date.parse(submitted)) ? nowIso() : new Date(submitted).toISOString();
  const services = (Array.isArray(lead.services) ? lead.services : []).filter((value): value is ServiceId => typeof value === "string" && (allServiceIds as string[]).includes(value));
  const cityName = text(lead.city);
  const city = cityFromName(cityName);
  const preferred = text(lead.preferredAgency);
  return {
    id: createId("job"),
    reference,
    buyerId: BUYER_ID,
    services,
    title: defaultJobTitle(services, cityName, "sv"),
    titleEn: defaultJobTitle(services, city === "goteborg" ? "Gothenburg" : cityName, "en"),
    description: text(lead.details),
    city,
    cityName,
    businessForm: businessFormFromLegacy[text(lead.businessType)] ?? "other",
    revenue: "unknown",
    verificationsPerMonth: "unknown",
    employees: employeesFromLegacy[text(lead.employees)] ?? "unknown",
    currentSystem: "unknown",
    desiredStart: "flexible",
    budget: "unspecified",
    budgetPeriod: "monthly",
    followUps: {},
    attachments: [],
    status: "open",
    createdAt,
    expiresAt: addDays(createdAt, JOB_LIFETIME_DAYS),
    maxQuotes: MAX_QUOTES_PER_JOB,
    contact: { name: text(lead.name), email: text(lead.email), phone: text(lead.phone), companyName: text(lead.companyName) },
    preferredAgencySlug: preferred || undefined,
    legacyLeadKey: key,
    source: "legacy-lead",
  };
}

/**
 * Creates jobs for entries in the original `bokforingsmatchen-leads` key. The
 * original key is never modified; migrated entries are remembered separately.
 */
function migrateLegacyLeads(state: MarketplaceState): boolean {
  const parsed = parseJson(readRaw(LEADS_KEY));
  if (!Array.isArray(parsed) || parsed.length === 0) return false;
  const migrated = new Set(readMigratedKeys());
  let changed = false;
  for (const entry of parsed) {
    if (!entry || typeof entry !== "object") continue;
    const lead = entry as LegacyLead;
    if (!text(lead.submittedAt) && !text(lead.email)) continue;
    const key = legacyLeadKey(lead);
    if (migrated.has(key)) continue;
    migrated.add(key);
    changed = true;
    if (state.jobs.some((job) => job.legacyLeadKey === key)) continue;
    state.jobs.push(jobFromLegacyLead(lead, nextReference(state.refCounter, nowIso()), key));
    state.refCounter += 1;
  }
  if (changed) writeRaw(MIGRATED_LEADS_KEY, JSON.stringify([...migrated]));
  return changed;
}

// ---------------------------------------------------------------------------
// State access
// ---------------------------------------------------------------------------

function loadState(): MarketplaceState {
  const parsed = parseJson(readRaw(STATE_KEY));
  let state: MarketplaceState;
  let changed = false;
  if (isState(parsed)) {
    state = parsed;
  } else {
    state = buildSeedState(nowIso());
    changed = true;
  }
  if (persistencePaused) return state;
  if (migrateLegacyLeads(state)) changed = true;
  if (changed) writeRaw(STATE_KEY, JSON.stringify(state));
  return state;
}

function mutate<T>(change: (state: MarketplaceState) => T): T {
  persistencePaused = false;
  const state = loadState();
  const result = change(state);
  writeRaw(STATE_KEY, JSON.stringify(state));
  notify();
  return result;
}

/** Ensures demo data exists and legacy leads are migrated. Idempotent. */
export async function ensureReady(): Promise<void> {
  loadState();
}

/** The whole local state, for read-only views that need several collections. */
export async function getSnapshot(): Promise<MarketplaceState> {
  return structuredClone(loadState());
}

// ---------------------------------------------------------------------------
// Jobs
// ---------------------------------------------------------------------------

export async function listJobs(filter: { buyerId?: string } = {}): Promise<Job[]> {
  const jobs = loadState().jobs.filter((job) => !filter.buyerId || job.buyerId === filter.buyerId);
  return structuredClone(jobs).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getJob(id: string): Promise<Job | null> {
  const job = loadState().jobs.find((candidate) => candidate.id === id);
  return job ? structuredClone(job) : null;
}

export async function createJob(input: NewJobInput, buyerId: string = BUYER_ID): Promise<Job> {
  if (!input.services.length) throw new MarketplaceError("invalid", "A job needs at least one service");
  return mutate((state) => {
    const createdAt = nowIso();
    const job: Job = {
      ...input,
      id: createId("job"),
      reference: nextReference(state.refCounter, createdAt),
      buyerId,
      title: input.title.trim() || defaultJobTitle(input.services, input.cityName, "sv"),
      status: "open",
      createdAt,
      expiresAt: addDays(createdAt, JOB_LIFETIME_DAYS),
      maxQuotes: MAX_QUOTES_PER_JOB,
    };
    state.refCounter += 1;
    state.jobs.push(job);
    return structuredClone(job);
  });
}

function requireBuyerJob(state: MarketplaceState, jobId: string, buyerId: string): Job {
  const job = state.jobs.find((candidate) => candidate.id === jobId);
  if (!job) throw new MarketplaceError("not-found");
  if (job.buyerId !== buyerId) throw new MarketplaceError("forbidden");
  return job;
}

/** Closes a job early. Pending quotes are declined. */
export async function cancelJob(jobId: string, buyerId: string = BUYER_ID): Promise<Job> {
  return mutate((state) => {
    const job = requireBuyerJob(state, jobId, buyerId);
    if (!canTransitionJob(job.status, "cancelled")) throw new MarketplaceError("closed");
    const at = nowIso();
    job.status = "cancelled";
    job.closedAt = at;
    state.quotes.forEach((quote) => {
      if (quote.jobId === jobId && (quote.status === "sent" || quote.status === "viewed")) {
        quote.status = "declined";
        quote.respondedAt = at;
      }
    });
    return structuredClone(job);
  });
}

/** Pushes the deadline by JOB_EXTENSION_DAYS, also reopening a job that has expired. */
export async function extendJob(jobId: string, buyerId: string = BUYER_ID): Promise<Job> {
  return mutate((state) => {
    const job = requireBuyerJob(state, jobId, buyerId);
    if (!canExtendJob(job)) throw new MarketplaceError("closed");
    job.expiresAt = extendedExpiry(job, nowIso());
    job.extensions = (job.extensions ?? 0) + 1;
    return structuredClone(job);
  });
}

export async function completeJob(jobId: string, buyerId: string = BUYER_ID): Promise<Job> {
  return mutate((state) => {
    const job = requireBuyerJob(state, jobId, buyerId);
    if (!canTransitionJob(job.status, "completed")) throw new MarketplaceError("closed");
    job.status = "completed";
    job.completedAt = nowIso();
    return structuredClone(job);
  });
}

// ---------------------------------------------------------------------------
// Quotes
// ---------------------------------------------------------------------------

export async function listQuotes(query: { jobId?: string; agencyId?: string } = {}): Promise<Quote[]> {
  const quotes = loadState().quotes.filter((quote) => (!query.jobId || quote.jobId === query.jobId) && (!query.agencyId || quote.agencyId === query.agencyId));
  return structuredClone(quotes).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

function accountFor(state: MarketplaceState, agencyId: string): AgencyAccount {
  let account = state.accounts.find((candidate) => candidate.agencyId === agencyId);
  if (!account) {
    account = defaultAccount(agencyId, state.seededAt);
    state.accounts.push(account);
  }
  return account;
}

function defaultAccount(agencyId: string, seededAt: string): AgencyAccount {
  return {
    agencyId,
    watchCities: [],
    watchServices: [],
    notifyNewJobs: true,
    notifyMessages: true,
    plan: "per-quote",
    credits: DEFAULT_CREDITS,
    lastSeenJobsAt: seededAt,
    profile: {},
  };
}

export async function createQuote(input: NewQuoteInput): Promise<Quote> {
  if (!(input.amount > 0)) throw new MarketplaceError("invalid", "Amount must be positive");
  return mutate((state) => {
    const job = state.jobs.find((candidate) => candidate.id === input.jobId);
    if (!job) throw new MarketplaceError("not-found");
    const eligibility = quoteEligibility(job, state.quotes, input.agencyId);
    if (!eligibility.allowed) throw new MarketplaceError(eligibility.reason ?? "closed");
    const account = accountFor(state, input.agencyId);
    if (account.plan === "per-quote") {
      if (account.credits <= 0) throw new MarketplaceError("no-credits");
      account.credits -= 1;
    }
    const quote: Quote = { ...input, extras: input.extras.filter(Boolean), id: createId("quote"), status: "sent", createdAt: nowIso() };
    state.quotes.push(quote);
    Object.assign(job, applyNewQuote(job));
    return structuredClone(quote);
  });
}

export async function withdrawQuote(quoteId: string, agencyId: string): Promise<Quote> {
  return mutate((state) => {
    const quote = state.quotes.find((candidate) => candidate.id === quoteId);
    if (!quote) throw new MarketplaceError("not-found");
    if (quote.agencyId !== agencyId) throw new MarketplaceError("forbidden");
    if (!canTransitionQuote(quote.status, "withdrawn")) throw new MarketplaceError("closed");
    quote.status = "withdrawn";
    quote.respondedAt = nowIso();
    const job = state.jobs.find((candidate) => candidate.id === quote.jobId);
    if (job) Object.assign(job, applyWithdrawal(job, state.quotes.filter((candidate) => candidate.jobId === job.id)));
    return structuredClone(quote);
  });
}

/** Marks every unseen quote on a job as viewed by the buyer. */
export async function markQuotesViewed(jobId: string, buyerId: string = BUYER_ID): Promise<void> {
  const state = loadState();
  const job = state.jobs.find((candidate) => candidate.id === jobId);
  if (!job || job.buyerId !== buyerId) return;
  if (!state.quotes.some((quote) => quote.jobId === jobId && quote.status === "sent")) return;
  mutate((next) => {
    const at = nowIso();
    next.quotes.forEach((quote) => {
      if (quote.jobId === jobId && quote.status === "sent") {
        quote.status = "viewed";
        quote.viewedAt = at;
      }
    });
  });
}

export async function acceptQuote(quoteId: string, buyerId: string = BUYER_ID): Promise<Job> {
  return mutate((state) => {
    const quote = state.quotes.find((candidate) => candidate.id === quoteId);
    if (!quote) throw new MarketplaceError("not-found");
    const job = requireBuyerJob(state, quote.jobId, buyerId);
    if (!isJobOpenForQuotes(job)) throw new MarketplaceError("closed");
    if (isQuoteExpired(quote)) throw new MarketplaceError("quote-expired");
    const result = applyAcceptQuote(job, state.quotes, quoteId, nowIso());
    Object.assign(job, result.job);
    state.quotes = result.quotes;
    return structuredClone(job);
  });
}

export async function declineQuote(quoteId: string, buyerId: string = BUYER_ID): Promise<Quote> {
  return mutate((state) => {
    const quote = state.quotes.find((candidate) => candidate.id === quoteId);
    if (!quote) throw new MarketplaceError("not-found");
    requireBuyerJob(state, quote.jobId, buyerId);
    if (!canTransitionQuote(quote.status, "declined")) throw new MarketplaceError("closed");
    quote.status = "declined";
    quote.respondedAt = nowIso();
    return structuredClone(quote);
  });
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export async function listMessages(query: { jobId?: string; agencyId?: string; buyerId?: string } = {}): Promise<Message[]> {
  const state = loadState();
  const buyerJobs = query.buyerId ? new Set(state.jobs.filter((job) => job.buyerId === query.buyerId).map((job) => job.id)) : null;
  const messages = state.messages.filter(
    (message) =>
      (!query.jobId || message.jobId === query.jobId) &&
      (!query.agencyId || message.agencyId === query.agencyId) &&
      (!buyerJobs || buyerJobs.has(message.jobId)),
  );
  return structuredClone(messages).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function sendMessage(input: { jobId: string; agencyId: string; from: MessageAuthor; body: string }): Promise<Message> {
  const body = input.body.trim();
  if (!body) throw new MarketplaceError("invalid", "Message is empty");
  return mutate((state) => {
    const job = state.jobs.find((candidate) => candidate.id === input.jobId);
    if (!job) throw new MarketplaceError("not-found");
    if (input.from === "agency" && !state.quotes.some((quote) => quote.jobId === job.id && quote.agencyId === input.agencyId)) {
      throw new MarketplaceError("forbidden", "Firms can message after sending a quote");
    }
    const message: Message = { id: createId("message"), jobId: input.jobId, agencyId: input.agencyId, from: input.from, body, createdAt: nowIso(), read: false };
    state.messages.push(message);
    return structuredClone(message);
  });
}

export async function markThreadRead(jobId: string, agencyId: string, reader: MessageAuthor): Promise<void> {
  const unread = loadState().messages.some((message) => message.jobId === jobId && message.agencyId === agencyId && message.from !== reader && !message.read);
  if (!unread) return;
  mutate((state) => {
    state.messages.forEach((message) => {
      if (message.jobId === jobId && message.agencyId === agencyId && message.from !== reader) message.read = true;
    });
  });
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export async function listReviews(query: { agencyId?: string; jobId?: string } = {}): Promise<Review[]> {
  const reviews = loadState().reviews.filter((review) => (!query.agencyId || review.agencyId === query.agencyId) && (!query.jobId || review.jobId === query.jobId));
  return structuredClone(reviews).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createReview(input: { jobId: string; rating: number; text: string; authorLabel: string; authorLabelEn?: string }, buyerId: string = BUYER_ID): Promise<Review> {
  const rating = Math.round(input.rating);
  if (rating < 1 || rating > 5) throw new MarketplaceError("invalid", "Rating must be 1–5");
  return mutate((state) => {
    const job = requireBuyerJob(state, input.jobId, buyerId);
    if (job.status !== "completed") throw new MarketplaceError("closed", "Only completed jobs can be reviewed");
    if (state.reviews.some((review) => review.jobId === job.id)) throw new MarketplaceError("invalid", "Already reviewed");
    const quote = state.quotes.find((candidate) => candidate.id === job.awardedQuoteId);
    if (!quote) throw new MarketplaceError("not-found");
    const review: Review = {
      id: createId("review"),
      jobId: job.id,
      agencyId: quote.agencyId,
      rating: rating as Review["rating"],
      text: input.text.trim(),
      authorLabel: input.authorLabel,
      authorLabelEn: input.authorLabelEn,
      createdAt: nowIso(),
    };
    state.reviews.push(review);
    return structuredClone(review);
  });
}

// ---------------------------------------------------------------------------
// Agency accounts
// ---------------------------------------------------------------------------

export async function getAgencyAccount(agencyId: string): Promise<AgencyAccount> {
  const state = loadState();
  return structuredClone(state.accounts.find((account) => account.agencyId === agencyId) ?? defaultAccount(agencyId, state.seededAt));
}

export async function listAgencyAccounts(): Promise<AgencyAccount[]> {
  return structuredClone(loadState().accounts);
}

export async function updateAgencyAccount(agencyId: string, patch: Partial<Omit<AgencyAccount, "agencyId">>): Promise<AgencyAccount> {
  return mutate((state) => {
    const account = accountFor(state, agencyId);
    Object.assign(account, patch);
    if (account.credits < 0) account.credits = 0;
    return structuredClone(account);
  });
}

export async function topUpCredits(agencyId: string, amount = DEFAULT_CREDITS): Promise<AgencyAccount> {
  return mutate((state) => {
    const account = accountFor(state, agencyId);
    account.credits += amount;
    return structuredClone(account);
  });
}

export async function markJobsSeen(agencyId: string): Promise<void> {
  const state = loadState();
  const account = state.accounts.find((candidate) => candidate.agencyId === agencyId);
  const latest = state.jobs.reduce((max, job) => (job.createdAt > max ? job.createdAt : max), "");
  if (account && account.lastSeenJobsAt >= latest) return;
  if (!account && state.seededAt >= latest) return;
  mutate((next) => {
    accountFor(next, agencyId).lastSeenJobsAt = nowIso();
  });
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export interface NotificationSummary {
  newQuotes: number;
  unreadMessages: number;
  newJobs: number;
  total: number;
}

export async function getNotificationSummary(session: DemoSession): Promise<NotificationSummary> {
  const state = loadState();
  if (session.role === "buyer") {
    const myJobs = new Set(state.jobs.filter((job) => job.buyerId === BUYER_ID).map((job) => job.id));
    const newQuotes = state.quotes.filter((quote) => myJobs.has(quote.jobId) && quote.status === "sent").length;
    const unreadMessages = state.messages.filter((message) => myJobs.has(message.jobId) && message.from === "agency" && !message.read).length;
    return { newQuotes, unreadMessages, newJobs: 0, total: newQuotes + unreadMessages };
  }
  if (session.role === "agency" && session.agencyId) {
    const agencyId = session.agencyId;
    const account = state.accounts.find((candidate) => candidate.agencyId === agencyId) ?? defaultAccount(agencyId, state.seededAt);
    const unreadMessages = account.notifyMessages
      ? state.messages.filter((message) => message.agencyId === agencyId && message.from === "buyer" && !message.read).length
      : 0;
    const newJobs = account.notifyNewJobs
      ? state.jobs.filter((job) => job.createdAt > account.lastSeenJobsAt && isJobOpenForQuotes(job) && jobMatchesWatch(job, account)).length
      : 0;
    return { newQuotes: 0, unreadMessages, newJobs, total: unreadMessages + newJobs };
  }
  return { newQuotes: 0, unreadMessages: 0, newJobs: 0, total: 0 };
}

// ---------------------------------------------------------------------------
// Demo helpers
// ---------------------------------------------------------------------------

/** Adds a ready-made job with three quotes to the local buyer's account. */
export async function createExampleJob(): Promise<Job> {
  return mutate((state) => {
    const at = nowIso();
    const example = buildExampleJob(at, nextReference(state.refCounter, at), Date.now().toString(36));
    state.refCounter += 1;
    state.jobs.push(example.job);
    state.quotes.push(...example.quotes);
    state.messages.push(...example.messages);
    return structuredClone(example.job);
  });
}

/** Replaces jobs, quotes, messages, reviews and accounts with fresh seed data. */
export async function resetDemoData(): Promise<void> {
  persistencePaused = false;
  writeRaw(STATE_KEY, JSON.stringify(buildSeedState(nowIso())));
  notify();
}

/**
 * Removes every local key that belongs to the site, including the original
 * leads key and the session. Demo data is recreated on the next change or the
 * next full page load.
 */
export async function clearAllLocalData(): Promise<string[]> {
  const removed: string[] = [];
  const store = storage();
  if (store) {
    for (let index = store.length - 1; index >= 0; index -= 1) {
      const key = store.key(index);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        store.removeItem(key);
        removed.push(key);
      }
    }
  }
  memory.clear();
  persistencePaused = true;
  notify();
  return removed;
}

export function isPersistencePaused(): boolean {
  return persistencePaused;
}

export { BUYER_ID };
