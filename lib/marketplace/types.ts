import type { CitySlug, ServiceId } from "../../data/types";

/**
 * Domain model for the local quote marketplace. The shapes are deliberately
 * plain JSON so that the localStorage adapter can be swapped for an API or a
 * database without changing the UI.
 */

export type JobStatus =
  | "draft"
  | "open"
  | "quotes-received"
  | "awarded"
  | "completed"
  | "cancelled"
  | "expired";

export type QuoteStatus = "sent" | "viewed" | "accepted" | "declined" | "withdrawn";

export type PricingModel = "fixed-monthly" | "fixed-total" | "hourly";

export type BusinessForm =
  | "limited-company"
  | "sole-trader"
  | "partnership"
  | "association"
  | "private-person"
  | "other";

export type RevenueRange = "unknown" | "under-1m" | "1-5m" | "5-20m" | "20-50m" | "over-50m";

export type VerificationRange = "unknown" | "under-50" | "50-150" | "150-400" | "over-400";

export type EmployeeRange = "unknown" | "0" | "1-4" | "5-15" | "16-50" | "over-50";

export type AccountingSystem = "unknown" | "fortnox" | "visma" | "bokio" | "other" | "none";

export type StartPreference = "flexible" | "asap" | "within-month" | "within-quarter";

export type BudgetRange = "unspecified" | "under-5k" | "5k-15k" | "15k-40k" | "over-40k";

export type BudgetPeriod = "monthly" | "total";

export type JobSource = "wizard" | "legacy-lead" | "seed" | "example";

/** Identifiers for standard scope items a quote can include. */
export type InclusionId =
  | "bookkeeping"
  | "reconciliation"
  | "vat-returns"
  | "monthly-reports"
  | "payroll"
  | "employer-declarations"
  | "annual-closing"
  | "annual-report"
  | "income-tax-return"
  | "audit-report"
  | "advisory"
  | "budget-forecast"
  | "company-registration"
  | "estate-inventory"
  | "backlog-cleanup"
  | "private-tax-return"
  | "system-setup";

export interface JobContact {
  name: string;
  email: string;
  phone: string;
  companyName: string;
}

export interface Job {
  id: string;
  /** Human-readable reference, e.g. BM-2026-1042. */
  reference: string;
  buyerId: string;
  services: ServiceId[];
  title: string;
  description: string;
  /** English versions of seeded demo text. User-written text has none. */
  titleEn?: string;
  descriptionEn?: string;
  /** Empty when a legacy lead used an unknown city name. */
  city: CitySlug | "";
  /** The city label as entered, kept for legacy leads. */
  cityName: string;
  businessForm: BusinessForm;
  revenue: RevenueRange;
  verificationsPerMonth: VerificationRange;
  employees: EmployeeRange;
  currentSystem: AccountingSystem;
  desiredStart: StartPreference;
  budget: BudgetRange;
  budgetPeriod: BudgetPeriod;
  /** Answers to category-specific follow-up questions, keyed by question id. */
  followUps: Record<string, string>;
  /** Demo only: file names, the files themselves are never read or stored. */
  attachments: string[];
  status: JobStatus;
  createdAt: string;
  expiresAt: string;
  maxQuotes: number;
  /** Hidden from firms until their quote is accepted. */
  contact: JobContact;
  preferredAgencySlug?: string;
  awardedQuoteId?: string;
  completedAt?: string;
  closedAt?: string;
  /** How many times the buyer has extended the deadline. */
  extensions?: number;
  legacyLeadKey?: string;
  source: JobSource;
}

export interface Quote {
  id: string;
  jobId: string;
  agencyId: string;
  pricingModel: PricingModel;
  /** SEK, excluding VAT. Monthly, total or hourly depending on the model. */
  amount: number;
  /** Only used with the hourly model to estimate an annual cost. */
  estimatedHoursPerMonth?: number;
  included: InclusionId[];
  /** Free-text extras the firm adds to the scope. */
  extras: string[];
  startDate: string;
  validUntil: string;
  message: string;
  messageEn?: string;
  extrasEn?: string[];
  status: QuoteStatus;
  createdAt: string;
  viewedAt?: string;
  respondedAt?: string;
}

export type MessageAuthor = "buyer" | "agency";

export interface Message {
  id: string;
  jobId: string;
  agencyId: string;
  from: MessageAuthor;
  body: string;
  bodyEn?: string;
  createdAt: string;
  /** Whether the recipient has opened the thread since this message arrived. */
  read: boolean;
}

export interface Review {
  id: string;
  jobId: string;
  agencyId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** Optional English text for seeded demo reviews. */
  textEn?: string;
  authorLabel: string;
  authorLabelEn?: string;
  createdAt: string;
}

export type AgencyPlan = "per-quote" | "unlimited";

export interface AgencyProfileOverrides {
  tagline?: string;
  description?: string;
  priceFrom?: number;
  responseTime?: string;
  specialties?: string[];
}

export interface AgencyAccount {
  agencyId: string;
  watchCities: CitySlug[];
  watchServices: ServiceId[];
  notifyNewJobs: boolean;
  notifyMessages: boolean;
  plan: AgencyPlan;
  credits: number;
  /** Jobs created after this point count as new in notifications. */
  lastSeenJobsAt: string;
  profile: AgencyProfileOverrides;
}

export interface MarketplaceState {
  version: 1;
  seededAt: string;
  refCounter: number;
  jobs: Job[];
  quotes: Quote[];
  messages: Message[];
  reviews: Review[];
  accounts: AgencyAccount[];
}

export type SessionRole = "guest" | "buyer" | "agency";

export interface DemoSession {
  role: SessionRole;
  agencyId?: string;
}

export interface NewJobInput {
  services: ServiceId[];
  title: string;
  description: string;
  city: CitySlug | "";
  cityName: string;
  businessForm: BusinessForm;
  revenue: RevenueRange;
  verificationsPerMonth: VerificationRange;
  employees: EmployeeRange;
  currentSystem: AccountingSystem;
  desiredStart: StartPreference;
  budget: BudgetRange;
  budgetPeriod: BudgetPeriod;
  followUps: Record<string, string>;
  attachments: string[];
  contact: JobContact;
  preferredAgencySlug?: string;
  legacyLeadKey?: string;
  source: JobSource;
}

export interface NewQuoteInput {
  jobId: string;
  agencyId: string;
  pricingModel: PricingModel;
  amount: number;
  estimatedHoursPerMonth?: number;
  included: InclusionId[];
  extras: string[];
  startDate: string;
  validUntil: string;
  message: string;
}

export interface JobFilters {
  city?: string;
  service?: string;
  size?: "" | "small" | "medium" | "large";
  budget?: "" | "with-budget" | BudgetRange;
  published?: "" | "24h" | "7d" | "30d";
  watchedOnly?: boolean;
  hideQuoted?: boolean;
  query?: string;
}

export type QuoteSortKey = "annual-cost" | "rating" | "response-time" | "start-date";

export const BUYER_ID = "buyer-local";
export const MAX_QUOTES_PER_JOB = 5;
export const JOB_LIFETIME_DAYS = 30;
export const JOB_EXTENSION_DAYS = 14;
export const MAX_JOB_EXTENSIONS = 2;
