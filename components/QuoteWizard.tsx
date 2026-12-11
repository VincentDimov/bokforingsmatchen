"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cities, getCityBySlug } from "@/data/cities";
import { allServices, allServiceIds } from "@/data/services";
import { submitLead, type LeadPayload } from "@/lib/leads";
import { useLanguage } from "@/components/LanguageProvider";
import { localizeCity, localizeService } from "@/data/localization";
import { getCategoryForService, marketplaceCategories } from "@/data/marketplace-categories";
import {
  budgetOptions,
  budgetPeriodOptions,
  optionLabel,
  revenueOptions,
  startOptions,
  systemOptions,
  verificationOptions,
} from "@/data/marketplace-options";
import { cityFromName, createJob, legacyLeadKey } from "@/lib/marketplace/store";
import { readSession, signInAsBuyer } from "@/lib/marketplace/session";
import type {
  AccountingSystem,
  BudgetPeriod,
  BudgetRange,
  BusinessForm,
  EmployeeRange,
  RevenueRange,
  StartPreference,
  VerificationRange,
} from "@/lib/marketplace/types";
import type { ServiceId } from "@/data/types";

type Draft = Omit<LeadPayload, "submittedAt"> & {
  followUps: Record<string, string>;
  revenue: RevenueRange;
  verifications: VerificationRange;
  system: AccountingSystem;
  start: StartPreference;
  budget: BudgetRange;
  budgetPeriod: BudgetPeriod;
  title: string;
  attachments: string[];
};

const initialDraft: Draft = {
  services: [], businessType: "Aktiebolag", companyName: "", city: "", preferredAgency: "", employees: "", details: "", name: "", email: "", phone: "",
  followUps: {}, revenue: "unknown", verifications: "unknown", system: "unknown", start: "flexible", budget: "unspecified", budgetPeriod: "monthly", title: "", attachments: [],
};

export const QUOTE_DRAFT_KEY = "bokforingsmatchen-quote-draft";

const serviceAliases: Record<string, string> = {
  needs_bookkeeping: "bookkeeping", bokforing: "bookkeeping", bookkeeping: "bookkeeping",
  needs_payroll: "payroll", lon: "payroll", payroll: "payroll",
  needs_yearly_report: "annual-closing", bokslut: "annual-closing", "annual-closing": "annual-closing",
  needs_declarations: "tax-return", deklaration: "tax-return", "tax-return": "tax-return",
  needs_consulting: "financial-advice", radgivning: "financial-advice", "financial-advice": "financial-advice",
  "starta-foretag": "company-formation",
  ...Object.fromEntries(allServiceIds.map((id) => [id, id])),
  ...Object.fromEntries(marketplaceCategories.map((category) => [category.slug, category.serviceId])),
};

const businessFormFromLabel: Record<string, BusinessForm> = {
  Aktiebolag: "limited-company", "Enskild firma": "sole-trader", Handelsbolag: "partnership", "Ideell förening": "association", Privatperson: "private-person", "Annan form": "other",
};
const employeesFromLabel: Record<string, EmployeeRange> = { "0": "0", "1–4": "1-4", "5–15": "5-15", "16–50": "16-50", "Fler än 50": "over-50" };

function readStoredDraft(): { draft: Draft; step: number } | null {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(QUOTE_DRAFT_KEY) ?? "null");
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as { draft?: Partial<Draft>; step?: number };
    if (!record.draft) return null;
    return { draft: { ...initialDraft, ...record.draft, followUps: { ...(record.draft.followUps ?? {}) } }, step: Math.min(Math.max(Number(record.step) || 0, 0), 3) };
  } catch {
    return null;
  }
}

export function QuoteWizard() {
  const { locale, t } = useLanguage();
  const steps = [t("Behov", "Needs"), t("Företag", "Company"), t("Omfattning", "Scope"), t("Kontakt", "Contact")];
  const errors: Record<string, string> = {
    services: t("Välj minst en tjänst du vill ha hjälp med.", "Select at least one service you need help with."),
    businessType: t("Välj företagsform.", "Select a business type."),
    city: t("Välj eller skriv orten där företaget finns.", "Select the city where your company is based."),
    name: t("Skriv ditt namn så vi vet vem förfrågan gäller.", "Enter your name so we know who the enquiry is for."),
    email: t("Skriv en giltig e-postadress.", "Enter a valid email address."),
  };
  const query = useSearchParams();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState<{ id: string; reference: string } | null>(null);
  const restored = useRef(false);
  const [draftSaved, setDraftSaved] = useState(false);

  useEffect(() => {
    const requested = (query.get("tjanster") ?? query.get("tjanst") ?? "").split(",").map((value) => serviceAliases[value]).filter((value): value is string => Boolean(value));
    const city = getCityBySlug(query.get("ort") ?? "")?.name ?? "";
    const preferredAgency = query.get("byra") ?? "";
    const hasQuery = requested.length > 0 || Boolean(city) || Boolean(preferredAgency);
    if (!restored.current) {
      restored.current = true;
      const stored = readStoredDraft();
      if (stored) {
        setDraft(stored.draft);
        if (!hasQuery) setStep(stored.step);
      }
    }
    setDraft((current) => ({
      ...current,
      services: requested.length ? Array.from(new Set([...current.services, ...requested])) : current.services,
      city: city || current.city,
      preferredAgency: preferredAgency || current.preferredAgency,
    }));
  }, [query]);

  useEffect(() => {
    if (!restored.current || completed) return;
    const empty = JSON.stringify(draft) === JSON.stringify(initialDraft) && step === 0;
    try {
      if (empty) window.localStorage.removeItem(QUOTE_DRAFT_KEY);
      else window.localStorage.setItem(QUOTE_DRAFT_KEY, JSON.stringify({ draft, step, savedAt: new Date().toISOString() }));
      setDraftSaved(!empty);
    } catch {
      setDraftSaved(false);
    }
  }, [draft, step, completed]);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const toggleService = (id: string) => update("services", draft.services.includes(id) ? draft.services.filter((service) => service !== id) : [...draft.services, id]);
  const setFollowUp = (id: string, value: string) => setDraft((current) => ({ ...current, followUps: { ...current.followUps, [id]: value } }));
  const validStep = () => {
    if (step === 0 && !draft.services.length) return "services";
    if (step === 1 && !draft.businessType) return "businessType";
    if (step === 2 && !draft.city.trim()) return "city";
    if (step === 3) {
      if (!draft.name.trim()) return "name";
      if (!/^\S+@\S+\.\S+$/.test(draft.email)) return "email";
    }
    return "";
  };
  const next = () => {
    const message = validStep();
    if (message) { setError(message); return; }
    setError("");
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = validStep();
    if (message) { setError(message); return; }
    setError("");
    setSubmitting(true);
    try {
      const submittedAt = new Date().toISOString();
      const lead: LeadPayload = {
        services: draft.services, businessType: draft.businessType, companyName: draft.companyName, city: draft.city, preferredAgency: draft.preferredAgency,
        employees: draft.employees, details: draft.details, name: draft.name, email: draft.email, phone: draft.phone, submittedAt,
      };
      const services = draft.services.filter((id): id is ServiceId => (allServiceIds as string[]).includes(id));
      const activeQuestionIds = new Set(services.flatMap((id) => getCategoryForService(id)?.followUps.map((question) => question.id) ?? []));
      // The job is created before the legacy lead is written so the migration
      // sees the link and never imports the same request twice.
      const job = await createJob({
        services,
        title: draft.title,
        description: draft.details,
        city: cityFromName(draft.city),
        cityName: draft.city,
        businessForm: businessFormFromLabel[draft.businessType] ?? "other",
        revenue: draft.revenue,
        verificationsPerMonth: draft.verifications,
        employees: employeesFromLabel[draft.employees] ?? "unknown",
        currentSystem: draft.system,
        desiredStart: draft.start,
        budget: draft.budget,
        budgetPeriod: draft.budgetPeriod,
        followUps: Object.fromEntries(Object.entries(draft.followUps).filter(([id, value]) => activeQuestionIds.has(id) && value)),
        attachments: draft.attachments,
        contact: { name: draft.name, email: draft.email, phone: draft.phone, companyName: draft.companyName },
        preferredAgencySlug: draft.preferredAgency || undefined,
        legacyLeadKey: legacyLeadKey(lead),
        source: "wizard",
      });
      await submitLead(lead);
      if (readSession().role !== "agency") signInAsBuyer();
      try { window.localStorage.removeItem(QUOTE_DRAFT_KEY); } catch { /* storage unavailable */ }
      setCompleted({ id: job.id, reference: job.reference });
    } finally { setSubmitting(false); }
  };
  const reset = () => {
    setDraft(initialDraft); setStep(0); setCompleted(null); setError("");
    try { window.localStorage.removeItem(QUOTE_DRAFT_KEY); } catch { /* storage unavailable */ }
  };

  const selectedCategories = draft.services.map((id) => getCategoryForService(id)).filter((category): category is NonNullable<typeof category> => Boolean(category));
  const serviceName = (id: string) => { const service = allServices.find((item) => item.id === id); return service ? localizeService(service, locale).name : id; };
  const cityLabel = (name: string) => { const slug = cityFromName(name); const city = slug ? getCityBySlug(slug) : undefined; return city ? localizeCity(city, locale).name : name; };

  if (completed) {
    return (
      <div className="quote-wizard quote-success" data-testid="quote-success" role="status">
        <div className="success-mark">✓</div>
        <h2>{t("Tack", "Thank you")}, {draft.name}!</h2>
        <p>{t("Ditt uppdrag är publicerat för byråerna i den här lokala demon. Upp till fem byråer kan nu lämna offerter som du jämför under Mina uppdrag.", "Your assignment is now published to the firms in this local demo. Up to five firms can send quotes, which you compare under My assignments.")}</p>
        <p className="reference-number">{t("Referensnummer", "Reference number")}: <strong data-testid="job-reference">{completed.reference}</strong></p>
        <div className="success-actions">
          <Link className="button button-primary" href={`/mina-uppdrag/${completed.id}`}>{t("Visa uppdraget", "View the assignment")}</Link>
          <Link className="button button-outline" href="/mina-uppdrag">{t("Gå till Mina uppdrag", "Go to My assignments")}</Link>
        </div>
        <button className="text-button" type="button" onClick={reset}>{t("Starta en ny förfrågan", "Start a new request")}</button>
      </div>
    );
  }

  return (
    <>
      <div className="progress" aria-label={t(`Steg ${step + 1} av ${steps.length}`, `Step ${step + 1} of ${steps.length}`)}>
        {steps.map((label, index) => <span key={label} className={index < step ? "progress-step done" : index === step ? "progress-step current" : "progress-step"}>{label}</span>)}
      </div>
      <form className="quote-wizard" onSubmit={submit} noValidate data-testid="quote-wizard">
        {step === 0 && <section aria-labelledby="quote-step-title">
          <h2 id="quote-step-title">{t("Vilken hjälp behöver du?", "What do you need help with?")}</h2>
          <p>{t("Välj en eller flera tjänster. Du kan ändra detta senare.", "Select one or more services. You can change this later.")}</p>
          <div className="choice-grid">{allServices.map((service) => { const selected = draft.services.includes(service.id); return <label key={service.id} className={selected ? "choice selected" : "choice"}><input type="checkbox" checked={selected} onChange={() => toggleService(service.id)} /><span className="choice-mark" aria-hidden="true">{selected ? "✓" : ""}</span><span>{localizeService(service, locale).name}</span></label>; })}</div>
          {selectedCategories.map((category) => (
            <fieldset key={category.slug} className="follow-up-group">
              <legend>{t("Följdfrågor", "Follow-up questions")}: {localizeService(allServices.find((service) => service.id === category.serviceId) ?? allServices[0], locale).shortName}</legend>
              <div className="form-grid">
                {category.followUps.map((question) => (
                  <div className="field" key={question.id}>
                    <label className="field-label" htmlFor={`followup-${question.id}`}>{question.label[locale]}</label>
                    <select id={`followup-${question.id}`} value={draft.followUps[question.id] ?? ""} onChange={(event) => setFollowUp(question.id, event.target.value)}>
                      <option value="">{t("Välj (valfritt)", "Choose (optional)")}</option>
                      {question.options.map((option) => <option key={option.value} value={option.value}>{option.label[locale]}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </section>}
        {step === 1 && <section aria-labelledby="quote-step-title">
          <h2 id="quote-step-title">{t("Berätta om företaget", "Tell us about your company")}</h2>
          <p>{t("Lite sammanhang gör det enklare att hitta ett relevant upplägg.", "A little context helps us find an arrangement that suits you.")}</p>
          <div className="form-grid">
            <div className="field"><label className="field-label" htmlFor="business-type">{t("Företagsform", "Business type")} *</label><select id="business-type" value={draft.businessType} onChange={(event) => update("businessType", event.target.value)}>
              <option value="Aktiebolag">{t("Aktiebolag", "Limited company")}</option><option value="Enskild firma">{t("Enskild firma", "Sole trader")}</option><option value="Handelsbolag">{t("Handelsbolag", "Trading partnership")}</option><option value="Ideell förening">{t("Ideell förening", "Non-profit association")}</option><option value="Privatperson">{t("Privatperson", "Private individual")}</option><option value="Annan form">{t("Annan form", "Other")}</option>
            </select></div>
            <div className="field"><label className="field-label" htmlFor="company-name">{t("Företagsnamn (valfritt)", "Company name (optional)")}</label><input id="company-name" value={draft.companyName} onChange={(event) => update("companyName", event.target.value)} placeholder={t("Exempel AB", "Example AB")} /></div>
            <div className="field"><label className="field-label" htmlFor="lead-revenue">{t("Omsättning per år", "Annual turnover")}</label><select id="lead-revenue" value={draft.revenue} onChange={(event) => update("revenue", event.target.value as RevenueRange)}>{revenueOptions.map((option) => <option key={option.value} value={option.value}>{option.label[locale]}</option>)}</select></div>
            <div className="field"><label className="field-label" htmlFor="lead-verifications">{t("Verifikationer per månad", "Transactions per month")}</label><select id="lead-verifications" value={draft.verifications} onChange={(event) => update("verifications", event.target.value as VerificationRange)}>{verificationOptions.map((option) => <option key={option.value} value={option.value}>{option.label[locale]}</option>)}</select></div>
            <div className="field full"><label className="field-label" htmlFor="lead-system">{t("Nuvarande ekonomisystem", "Current accounting software")}</label><select id="lead-system" value={draft.system} onChange={(event) => update("system", event.target.value as AccountingSystem)}>{systemOptions.map((option) => <option key={option.value} value={option.value}>{option.label[locale]}</option>)}</select></div>
          </div>
        </section>}
        {step === 2 && <section aria-labelledby="quote-step-title">
          <h2 id="quote-step-title">{t("Hur ser omfattningen ut?", "What is the scope of the work?")}</h2>
          <p>{t("En ungefärlig uppskattning räcker. Du kan alltid fylla i detaljer senare.", "An estimate is enough. You can always add details later.")}</p>
          <div className="form-grid">
            <div className="field"><label className="field-label" htmlFor="lead-city">{t("Ort", "City")} *</label><select id="lead-city" value={draft.city} onChange={(event) => update("city", event.target.value)}><option value="">{t("Välj ort", "Select a city")}</option>{cities.map((city) => <option key={city.slug} value={city.name}>{localizeCity(city, locale).name}</option>)}</select></div>
            <div className="field"><label className="field-label" htmlFor="employee-count">{t("Antal anställda", "Number of employees")}</label><select id="employee-count" value={draft.employees} onChange={(event) => update("employees", event.target.value)}><option value="">{t("Välj ungefärligt antal", "Select an approximate number")}</option><option>0</option><option>1–4</option><option>5–15</option><option>16–50</option><option value="Fler än 50">{t("Fler än 50", "More than 50")}</option></select></div>
            <div className="field"><label className="field-label" htmlFor="lead-start">{t("Önskad start", "Preferred start")}</label><select id="lead-start" value={draft.start} onChange={(event) => update("start", event.target.value as StartPreference)}>{startOptions.map((option) => <option key={option.value} value={option.value}>{option.label[locale]}</option>)}</select></div>
            <div className="field budget-field"><label className="field-label" htmlFor="lead-budget">{t("Budget (valfritt)", "Budget (optional)")}</label><div className="inline-selects"><select id="lead-budget" value={draft.budget} onChange={(event) => update("budget", event.target.value as BudgetRange)}>{budgetOptions.map((option) => <option key={option.value} value={option.value}>{option.label[locale]}</option>)}</select><select aria-label={t("Budgetperiod", "Budget period")} value={draft.budgetPeriod} onChange={(event) => update("budgetPeriod", event.target.value as BudgetPeriod)} disabled={draft.budget === "unspecified"}>{budgetPeriodOptions.map((option) => <option key={option.value} value={option.value}>{option.label[locale]}</option>)}</select></div></div>
            <div className="field full"><label className="field-label" htmlFor="lead-title">{t("Rubrik för uppdraget (valfritt)", "Assignment headline (optional)")}</label><input id="lead-title" value={draft.title} maxLength={90} onChange={(event) => update("title", event.target.value)} placeholder={t("Till exempel: Bokföring och lön för café med sex anställda", "For example: Bookkeeping and payroll for a café with six employees")} /></div>
            <div className="field full"><label className="field-label" htmlFor="lead-details">{t("Något mer vi bör känna till? (valfritt)", "Anything else we should know? (optional)")}</label><textarea id="lead-details" value={draft.details} onChange={(event) => update("details", event.target.value)} placeholder={t("Till exempel bransch, system eller när du vill komma igång.", "For example, your industry, software or preferred start date.")} /></div>
            <div className="field full"><label className="field-label" htmlFor="lead-attachments">{t("Bilagor (valfritt)", "Attachments (optional)")}</label><input id="lead-attachments" type="file" multiple aria-describedby="lead-attachments-hint" onChange={(event) => update("attachments", Array.from(event.target.files ?? []).map((file) => file.name).slice(0, 5))} /><small id="lead-attachments-hint" className="field-hint">{t("Demo: endast filnamnen sparas. Filernas innehåll läses aldrig.", "Demo: only the file names are saved. File contents are never read.")}{draft.attachments.length > 0 && ` ${draft.attachments.join(", ")}`}</small></div>
          </div>
        </section>}
        {step === 3 && <section aria-labelledby="quote-step-title">
          <h2 id="quote-step-title">{t("Var kan vi nå dig?", "How can we reach you?")}</h2>
          <p>{t("Uppgifterna används endast i det lokala demonflödet och sparas i din webbläsare.", "Your details are used only in this local demo and saved in your browser.")}</p>
          <div className="form-grid">
            <div className="field"><label className="field-label" htmlFor="lead-name">{t("Namn", "Name")} *</label><input id="lead-name" autoComplete="name" value={draft.name} onChange={(event) => update("name", event.target.value)} /></div>
            <div className="field"><label className="field-label" htmlFor="lead-phone">{t("Telefon (valfritt)", "Phone (optional)")}</label><input id="lead-phone" autoComplete="tel" value={draft.phone} onChange={(event) => update("phone", event.target.value)} /></div>
            <div className="field full"><label className="field-label" htmlFor="lead-email">{t("E-post", "Email")} *</label><input id="lead-email" type="email" autoComplete="email" value={draft.email} onChange={(event) => update("email", event.target.value)} /></div>
          </div>
          <div className="review-summary" aria-labelledby="review-heading">
            <h3 id="review-heading">{t("Granska innan du skickar", "Review before sending")}</h3>
            <dl>
              <div><dt>{t("Tjänster", "Services")}</dt><dd>{draft.services.map(serviceName).join(", ") || "–"}</dd></div>
              <div><dt>{t("Företagsform", "Business type")}</dt><dd>{draft.businessType}{draft.companyName && ` · ${draft.companyName}`}</dd></div>
              <div><dt>{t("Ort", "City")}</dt><dd>{cityLabel(draft.city) || "–"}</dd></div>
              <div><dt>{t("Omsättning", "Turnover")}</dt><dd>{optionLabel(revenueOptions, draft.revenue, locale)}</dd></div>
              <div><dt>{t("Start", "Start")}</dt><dd>{optionLabel(startOptions, draft.start, locale)}</dd></div>
              <div><dt>{t("Budget", "Budget")}</dt><dd>{optionLabel(budgetOptions, draft.budget, locale)}{draft.budget !== "unspecified" && ` ${optionLabel(budgetPeriodOptions, draft.budgetPeriod, locale)}`}</dd></div>
            </dl>
            <p className="review-note">{t("Byråerna ser uppdraget utan ditt namn, e-post och telefonnummer. Kontaktuppgifterna delas först med den byrå vars offert du accepterar.", "Firms see the assignment without your name, email and phone number. Contact details are shared only with the firm whose quote you accept.")}</p>
          </div>
        </section>}
        {error && <p className="field-error" role="alert">{errors[error]}</p>}
        <div className="wizard-actions">
          {step > 0 && <button type="button" className="button button-outline" onClick={() => { setStep((current) => current - 1); setError(""); }}>{t("Tillbaka", "Back")}</button>}
          {step < steps.length - 1 ? <button type="button" className="button button-primary" onClick={next}>{t("Nästa steg", "Next step")}</button> : <button type="submit" className="button button-primary" disabled={submitting}>{submitting ? t("Skickar…", "Sending…") : t("Skicka förfrågan", "Send request")}</button>}
        </div>
        <p className="draft-status" aria-live="polite">{draftSaved ? t("Utkastet sparas automatiskt i din webbläsare.", "Your draft is saved automatically in your browser.") : ""}{draftSaved && <> <button type="button" className="text-button" onClick={reset}>{t("Rensa utkast", "Clear draft")}</button></>}</p>
      </form>
    </>
  );
}
