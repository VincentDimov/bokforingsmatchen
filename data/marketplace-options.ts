import type {
  AccountingSystem,
  BudgetPeriod,
  BudgetRange,
  BusinessForm,
  EmployeeRange,
  InclusionId,
  JobStatus,
  PricingModel,
  QuoteStatus,
  RevenueRange,
  StartPreference,
  VerificationRange,
} from "../lib/marketplace/types";
import type { LocalizedText } from "./marketplace-categories";

/** Ordered option lists with bilingual labels for marketplace forms and views. */
type OptionList<T extends string> = Array<{ value: T; label: LocalizedText }>;

export const businessFormOptions: OptionList<BusinessForm> = [
  { value: "limited-company", label: { sv: "Aktiebolag", en: "Limited company" } },
  { value: "sole-trader", label: { sv: "Enskild firma", en: "Sole trader" } },
  { value: "partnership", label: { sv: "Handelsbolag", en: "Trading partnership" } },
  { value: "association", label: { sv: "Ideell förening", en: "Non-profit association" } },
  { value: "private-person", label: { sv: "Privatperson", en: "Private individual" } },
  { value: "other", label: { sv: "Annan form", en: "Other" } },
];

export const revenueOptions: OptionList<RevenueRange> = [
  { value: "unknown", label: { sv: "Vill inte ange", en: "Prefer not to say" } },
  { value: "under-1m", label: { sv: "Under 1 mkr", en: "Under SEK 1m" } },
  { value: "1-5m", label: { sv: "1–5 mkr", en: "SEK 1–5m" } },
  { value: "5-20m", label: { sv: "5–20 mkr", en: "SEK 5–20m" } },
  { value: "20-50m", label: { sv: "20–50 mkr", en: "SEK 20–50m" } },
  { value: "over-50m", label: { sv: "Över 50 mkr", en: "Over SEK 50m" } },
];

export const verificationOptions: OptionList<VerificationRange> = [
  { value: "unknown", label: { sv: "Vet inte", en: "Not sure" } },
  { value: "under-50", label: { sv: "Under 50 per månad", en: "Under 50 a month" } },
  { value: "50-150", label: { sv: "50–150 per månad", en: "50–150 a month" } },
  { value: "150-400", label: { sv: "150–400 per månad", en: "150–400 a month" } },
  { value: "over-400", label: { sv: "Över 400 per månad", en: "Over 400 a month" } },
];

export const employeeOptions: OptionList<EmployeeRange> = [
  { value: "unknown", label: { sv: "Vill inte ange", en: "Prefer not to say" } },
  { value: "0", label: { sv: "Inga anställda", en: "No employees" } },
  { value: "1-4", label: { sv: "1–4", en: "1–4" } },
  { value: "5-15", label: { sv: "5–15", en: "5–15" } },
  { value: "16-50", label: { sv: "16–50", en: "16–50" } },
  { value: "over-50", label: { sv: "Fler än 50", en: "More than 50" } },
];

export const systemOptions: OptionList<AccountingSystem> = [
  { value: "unknown", label: { sv: "Vet inte", en: "Not sure" } },
  { value: "fortnox", label: { sv: "Fortnox", en: "Fortnox" } },
  { value: "visma", label: { sv: "Visma", en: "Visma" } },
  { value: "bokio", label: { sv: "Bokio", en: "Bokio" } },
  { value: "other", label: { sv: "Annat program", en: "Other software" } },
  { value: "none", label: { sv: "Inget system ännu", en: "No system yet" } },
];

export const startOptions: OptionList<StartPreference> = [
  { value: "flexible", label: { sv: "Flexibelt", en: "Flexible" } },
  { value: "asap", label: { sv: "Så snart som möjligt", en: "As soon as possible" } },
  { value: "within-month", label: { sv: "Inom en månad", en: "Within a month" } },
  { value: "within-quarter", label: { sv: "Inom tre månader", en: "Within three months" } },
];

export const budgetOptions: OptionList<BudgetRange> = [
  { value: "unspecified", label: { sv: "Ingen budget angiven", en: "No budget given" } },
  { value: "under-5k", label: { sv: "Under 5 000 kr", en: "Under SEK 5,000" } },
  { value: "5k-15k", label: { sv: "5 000–15 000 kr", en: "SEK 5,000–15,000" } },
  { value: "15k-40k", label: { sv: "15 000–40 000 kr", en: "SEK 15,000–40,000" } },
  { value: "over-40k", label: { sv: "Över 40 000 kr", en: "Over SEK 40,000" } },
];

export const budgetPeriodOptions: OptionList<BudgetPeriod> = [
  { value: "monthly", label: { sv: "per månad", en: "per month" } },
  { value: "total", label: { sv: "totalt", en: "in total" } },
];

export const pricingModelOptions: OptionList<PricingModel> = [
  { value: "fixed-monthly", label: { sv: "Fast pris per månad", en: "Fixed monthly price" } },
  { value: "fixed-total", label: { sv: "Fast totalpris", en: "Fixed total price" } },
  { value: "hourly", label: { sv: "Timpris", en: "Hourly rate" } },
];

export const inclusionOptions: OptionList<InclusionId> = [
  { value: "bookkeeping", label: { sv: "Löpande bokföring", en: "Ongoing bookkeeping" } },
  { value: "reconciliation", label: { sv: "Avstämningar", en: "Reconciliations" } },
  { value: "vat-returns", label: { sv: "Momsdeklarationer", en: "VAT returns" } },
  { value: "monthly-reports", label: { sv: "Månadsrapporter", en: "Monthly reports" } },
  { value: "payroll", label: { sv: "Lönebesked", en: "Payslips" } },
  { value: "employer-declarations", label: { sv: "Arbetsgivardeklarationer", en: "Employer declarations" } },
  { value: "annual-closing", label: { sv: "Bokslut", en: "Year-end closing" } },
  { value: "annual-report", label: { sv: "Årsredovisning", en: "Annual report" } },
  { value: "income-tax-return", label: { sv: "Inkomstdeklaration", en: "Income tax return" } },
  { value: "audit-report", label: { sv: "Revisionsberättelse", en: "Audit report" } },
  { value: "advisory", label: { sv: "Rådgivning", en: "Advisory" } },
  { value: "budget-forecast", label: { sv: "Budget och prognos", en: "Budget and forecast" } },
  { value: "company-registration", label: { sv: "Registrering av företag", en: "Company registration" } },
  { value: "estate-inventory", label: { sv: "Bouppteckning", en: "Estate inventory" } },
  { value: "backlog-cleanup", label: { sv: "Upparbetning", en: "Backlog catch-up" } },
  { value: "private-tax-return", label: { sv: "Privat deklaration", en: "Personal tax return" } },
  { value: "system-setup", label: { sv: "Uppsättning av system", en: "System set-up" } },
];

export const jobStatusLabels: Record<JobStatus, LocalizedText> = {
  draft: { sv: "Utkast", en: "Draft" },
  open: { sv: "Öppet för offerter", en: "Open for quotes" },
  "quotes-received": { sv: "Offerter inkomna", en: "Quotes received" },
  awarded: { sv: "Byrå vald", en: "Firm selected" },
  completed: { sv: "Slutfört", en: "Completed" },
  cancelled: { sv: "Stängt", en: "Closed" },
  expired: { sv: "Utgånget", en: "Expired" },
};

export const quoteStatusLabels: Record<QuoteStatus, LocalizedText> = {
  sent: { sv: "Skickad", en: "Sent" },
  viewed: { sv: "Läst av köparen", en: "Viewed by buyer" },
  accepted: { sv: "Accepterad", en: "Accepted" },
  declined: { sv: "Avböjd", en: "Declined" },
  withdrawn: { sv: "Tillbakadragen", en: "Withdrawn" },
};

export function optionLabel<T extends string>(options: OptionList<T>, value: T | string, locale: "sv" | "en"): string {
  return options.find((option) => option.value === value)?.label[locale] ?? String(value);
}
