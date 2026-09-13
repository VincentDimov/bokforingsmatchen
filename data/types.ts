/**
 * Shared, deliberately fictional domain models for the local demo.  Keeping
 * these here lets pages use the same records without treating presentation
 * components as a source of truth.
 */

export type ServiceId =
  | "bookkeeping"
  | "payroll"
  | "annual-closing"
  | "tax-return"
  | "financial-advice"
  | "company-formation";

export type CitySlug =
  | "stockholm"
  | "goteborg"
  | "malmo"
  | "uppsala"
  | "linkoping"
  | "orebro"
  | "vasteras"
  | "norrkoping"
  | "jonkoping"
  | "lund"
  | "solna"
  | "helsingborg"
  | "vaxjo"
  | "umea"
  | "gavle";

export type ArticleCategory =
  | "Bokföring"
  | "Skatt & moms"
  | "Lön"
  | "Företagande"
  | "Redovisningstips";

export type FaqCategory = "general" | "pricing" | "quote" | "city";

export interface Service {
  id: ServiceId;
  name: string;
  shortName: string;
  description: string;
  icon: "calculator" | "receipt" | "file-check" | "badge-percent" | "chart" | "rocket";
  href: string;
  priceHint: string;
  /** Used for featured service cards on the local demo. */
  isPopular?: boolean;
}

export interface City {
  slug: CitySlug;
  name: string;
  region: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  /** Slugs rather than duplicated city objects keep related-city data lean. */
  nearbyCities: CitySlug[];
  popular?: boolean;
}

export interface Agency {
  id: string;
  slug: string;
  /** All agency records are fictional local demo data. */
  isDemo: true;
  name: string;
  tagline: string;
  city: CitySlug;
  services: ServiceId[];
  languages: string[];
  description: string;
  specialties: string[];
  certifications: string[];
  isVerified: boolean;
  isCertified: boolean;
  fixedPrice: boolean;
  featured: boolean;
  address: string;
  postalCode: string;
  phone: string;
  email: string;
  website: string;
  /** UI-safe initials and accent, instead of copied company logos. */
  logoInitials: string;
  logoAccent: string;
  rating: number;
  reviewCount: number;
  employeeCount: string;
  establishedYear: number;
  priceFrom: number;
  responseTime: string;
}

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; title: string; text: string };

export interface ArticleVisual {
  /** A CSS-friendly local placeholder, so no remote or copied image is needed. */
  tone: "mint" | "violet" | "amber" | "sky" | "rose";
  label: string;
  alt: string;
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  publishedAt: string;
  readingTime: number;
  author: string;
  /** Kept null until a locally licensed image is supplied; render `visual` then. */
  image: string | null;
  visual: ArticleVisual;
  content: ArticleBlock[];
  seoTitle: string;
  seoDescription: string;
  featured?: boolean;
}

/** The small record needed by article cards and client-side index filtering. */
export type ArticlePreview = Pick<
  Article,
  "slug" | "title" | "excerpt" | "category" | "visual"
>;

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
  city?: CitySlug;
  service?: ServiceId;
}

export type VatFrequency = "monthly" | "quarterly" | "annually";
export type BusinessType = "sole-proprietor" | "limited-company";

/** Values are monthly volumes, apart from the boolean option fields. */
export interface CalculatorInput {
  supplierInvoices: number;
  customerInvoices: number;
  receipts: number;
  payrolls: number;
  foreignSales: boolean;
  vatFrequency: VatFrequency;
  businessType: BusinessType;
  needsYearEnd: boolean;
  needsAdvisory: boolean;
}

export interface CalculatorLineItem {
  key:
    | "base"
    | "business-type"
    | "transactions"
    | "payroll"
    | "foreign-sales"
    | "vat"
    | "year-end"
    | "advisory";
  label: string;
  amount: number;
}

export interface CalculatorResult {
  /** The cleaned values that were used, useful for controlled UI inputs. */
  input: CalculatorInput;
  monthlyPrice: number;
  annualPrice: number;
  priceRange: { low: number; high: number };
  lineItems: CalculatorLineItem[];
  included: string[];
  disclaimer: string;
}

export interface AgencyFilters {
  query?: string;
  /** URL-backed filter state can temporarily contain an unrecognised string. */
  city?: string;
  service?: ServiceId | "";
  language?: string | "";
  verifiedOnly?: boolean;
  certifiedOnly?: boolean;
  fixedPriceOnly?: boolean;
}
