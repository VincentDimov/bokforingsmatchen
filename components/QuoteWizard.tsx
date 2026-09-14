"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cities, getCityBySlug } from "@/data/cities";
import { services } from "@/data/services";
import { submitLead, type LeadPayload } from "@/lib/leads";
import { useLanguage } from "@/components/LanguageProvider";
import { localizeCity, localizeService } from "@/data/localization";

type Draft = Omit<LeadPayload, "submittedAt">;
const initialDraft: Draft = { services: [], businessType: "Aktiebolag", companyName: "", city: "", preferredAgency: "", employees: "", details: "", name: "", email: "", phone: "" };

const serviceAliases: Record<string, string> = {
  needs_bookkeeping: "bookkeeping", bokforing: "bookkeeping", bookkeeping: "bookkeeping",
  needs_payroll: "payroll", lon: "payroll", payroll: "payroll",
  needs_yearly_report: "annual-closing", bokslut: "annual-closing", "annual-closing": "annual-closing",
  needs_declarations: "tax-return", deklaration: "tax-return", "tax-return": "tax-return",
  needs_consulting: "financial-advice", radgivning: "financial-advice", "financial-advice": "financial-advice",
};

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
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const requested = (query.get("tjanster") ?? query.get("tjanst") ?? "").split(",").map((value) => serviceAliases[value]).filter((value): value is string => Boolean(value));
    const city = getCityBySlug(query.get("ort") ?? "")?.name ?? "";
    const preferredAgency = query.get("byra") ?? "";
    setDraft((current) => ({
      ...current,
      services: requested.length ? Array.from(new Set([...current.services, ...requested])) : current.services,
      city: city || current.city,
      preferredAgency: preferredAgency || current.preferredAgency,
    }));
  }, [query]);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const toggleService = (id: string) => update("services", draft.services.includes(id) ? draft.services.filter((service) => service !== id) : [...draft.services, id]);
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
      await submitLead({ ...draft, submittedAt: new Date().toISOString() });
      setCompleted(true);
    } finally { setSubmitting(false); }
  };
  const reset = () => { setDraft(initialDraft); setStep(0); setCompleted(false); setError(""); };

  if (completed) {
    return <div className="quote-wizard quote-success" data-testid="quote-success" role="status"><div className="success-mark">✓</div><h2>{t("Tack", "Thank you")}, {draft.name}!</h2><p>{t("Din offertförfrågan har sparats lokalt i denna demo. I en riktig tjänst skulle matchningen nu tas om hand av ett team.", "Your quote request has been saved locally in this demo. In a live service, a team would now handle your match.")}</p><button className="button button-outline" type="button" onClick={reset}>{t("Starta en ny förfrågan", "Start a new request")}</button></div>;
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
          <div className="choice-grid">{services.map((service) => { const selected = draft.services.includes(service.id); return <label key={service.id} className={selected ? "choice selected" : "choice"}><input type="checkbox" checked={selected} onChange={() => toggleService(service.id)} /><span className="choice-mark" aria-hidden="true">{selected ? "✓" : ""}</span><span>{localizeService(service, locale).name}</span></label>; })}</div>
        </section>}
        {step === 1 && <section aria-labelledby="quote-step-title">
          <h2 id="quote-step-title">{t("Berätta om företaget", "Tell us about your company")}</h2>
          <p>{t("Lite sammanhang gör det enklare att hitta ett relevant upplägg.", "A little context helps us find an arrangement that suits you.")}</p>
          <div className="form-grid">
            <div className="field"><label className="field-label" htmlFor="business-type">{t("Företagsform", "Business type")} *</label><select id="business-type" value={draft.businessType} onChange={(event) => update("businessType", event.target.value)}>
              <option value="Aktiebolag">{t("Aktiebolag", "Limited company")}</option><option value="Enskild firma">{t("Enskild firma", "Sole trader")}</option><option value="Handelsbolag">{t("Handelsbolag", "Trading partnership")}</option><option value="Ideell förening">{t("Ideell förening", "Non-profit association")}</option><option value="Annan form">{t("Annan form", "Other")}</option>
            </select></div>
            <div className="field"><label className="field-label" htmlFor="company-name">{t("Företagsnamn (valfritt)", "Company name (optional)")}</label><input id="company-name" value={draft.companyName} onChange={(event) => update("companyName", event.target.value)} placeholder={t("Exempel AB", "Example AB")} /></div>
          </div>
        </section>}
        {step === 2 && <section aria-labelledby="quote-step-title">
          <h2 id="quote-step-title">{t("Hur ser omfattningen ut?", "What is the scope of the work?")}</h2>
          <p>{t("En ungefärlig uppskattning räcker. Du kan alltid fylla i detaljer senare.", "An estimate is enough. You can always add details later.")}</p>
          <div className="form-grid">
            <div className="field"><label className="field-label" htmlFor="lead-city">{t("Ort", "City")} *</label><select id="lead-city" value={draft.city} onChange={(event) => update("city", event.target.value)}><option value="">{t("Välj ort", "Select a city")}</option>{cities.map((city) => <option key={city.slug} value={city.name}>{localizeCity(city, locale).name}</option>)}</select></div>
            <div className="field"><label className="field-label" htmlFor="employee-count">{t("Antal anställda", "Number of employees")}</label><select id="employee-count" value={draft.employees} onChange={(event) => update("employees", event.target.value)}><option value="">{t("Välj ungefärligt antal", "Select an approximate number")}</option><option>0</option><option>1–4</option><option>5–15</option><option>16–50</option><option value="Fler än 50">{t("Fler än 50", "More than 50")}</option></select></div>
            <div className="field full"><label className="field-label" htmlFor="lead-details">{t("Något mer vi bör känna till? (valfritt)", "Anything else we should know? (optional)")}</label><textarea id="lead-details" value={draft.details} onChange={(event) => update("details", event.target.value)} placeholder={t("Till exempel bransch, system eller när du vill komma igång.", "For example, your industry, software or preferred start date.")} /></div>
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
        </section>}
        {error && <p className="field-error" role="alert">{errors[error]}</p>}
        <div className="wizard-actions">
          {step > 0 && <button type="button" className="button button-outline" onClick={() => { setStep((current) => current - 1); setError(""); }}>{t("Tillbaka", "Back")}</button>}
          {step < steps.length - 1 ? <button type="button" className="button button-primary" onClick={next}>{t("Nästa steg", "Next step")}</button> : <button type="submit" className="button button-primary" disabled={submitting}>{submitting ? t("Skickar…", "Sending…") : t("Skicka förfrågan", "Send request")}</button>}
        </div>
      </form>
    </>
  );
}
