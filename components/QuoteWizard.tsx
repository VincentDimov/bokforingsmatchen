"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cities, getCityBySlug } from "@/data/cities";
import { services } from "@/data/services";
import { submitLead, type LeadPayload } from "@/lib/leads";

type Draft = Omit<LeadPayload, "submittedAt">;
const initialDraft: Draft = { services: [], businessType: "Aktiebolag", companyName: "", city: "", preferredAgency: "", employees: "", details: "", name: "", email: "", phone: "" };

const serviceAliases: Record<string, string> = {
  needs_bookkeeping: "bookkeeping", bokforing: "bookkeeping", bookkeeping: "bookkeeping",
  needs_payroll: "payroll", lon: "payroll", payroll: "payroll",
  needs_yearly_report: "annual-closing", bokslut: "annual-closing", "annual-closing": "annual-closing",
  needs_declarations: "tax-return", deklaration: "tax-return", "tax-return": "tax-return",
  needs_consulting: "financial-advice", radgivning: "financial-advice", "financial-advice": "financial-advice",
};

const steps = ["Behov", "Företag", "Omfattning", "Kontakt"];

export function QuoteWizard() {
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
    if (step === 0 && !draft.services.length) return "Välj minst en tjänst du vill ha hjälp med.";
    if (step === 1 && !draft.businessType) return "Välj företagsform.";
    if (step === 2 && !draft.city.trim()) return "Välj eller skriv orten där företaget finns.";
    if (step === 3) {
      if (!draft.name.trim()) return "Skriv ditt namn så vi vet vem förfrågan gäller.";
      if (!/^\S+@\S+\.\S+$/.test(draft.email)) return "Skriv en giltig e-postadress.";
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
    return <div className="quote-wizard quote-success" data-testid="quote-success" role="status"><div className="success-mark">✓</div><h2>Tack, {draft.name}!</h2><p>Din offertförfrågan har sparats lokalt i denna demo. I en riktig tjänst skulle matchningen nu tas om hand av ett team.</p><button className="button button-outline" type="button" onClick={reset}>Starta en ny förfrågan</button></div>;
  }

  return (
    <>
      <div className="progress" aria-label={`Steg ${step + 1} av ${steps.length}`}>
        {steps.map((label, index) => <span key={label} className={index < step ? "progress-step done" : index === step ? "progress-step current" : "progress-step"}>{label}</span>)}
      </div>
      <form className="quote-wizard" onSubmit={submit} noValidate data-testid="quote-wizard">
        {step === 0 && <section aria-labelledby="quote-step-title"><h2 id="quote-step-title">Vilken hjälp behöver du?</h2><p>Välj en eller flera tjänster. Du kan ändra detta senare.</p><div className="choice-grid">{services.map((service) => { const selected = draft.services.includes(service.id); return <label key={service.id} className={selected ? "choice selected" : "choice"}><input type="checkbox" checked={selected} onChange={() => toggleService(service.id)} /><span className="choice-mark" aria-hidden="true">{selected ? "✓" : ""}</span><span>{service.name}</span></label>; })}</div></section>}
        {step === 1 && <section aria-labelledby="quote-step-title"><h2 id="quote-step-title">Berätta om företaget</h2><p>Lite sammanhang gör det enklare att hitta ett relevant upplägg.</p><div className="form-grid"><div className="field"><label className="field-label" htmlFor="business-type">Företagsform *</label><select id="business-type" value={draft.businessType} onChange={(event) => update("businessType", event.target.value)}><option>Aktiebolag</option><option>Enskild firma</option><option>Handelsbolag</option><option>Ideell förening</option><option>Annan form</option></select></div><div className="field"><label className="field-label" htmlFor="company-name">Företagsnamn (valfritt)</label><input id="company-name" value={draft.companyName} onChange={(event) => update("companyName", event.target.value)} placeholder="Exempel AB" /></div></div></section>}
        {step === 2 && <section aria-labelledby="quote-step-title"><h2 id="quote-step-title">Hur ser omfattningen ut?</h2><p>En ungefärlig uppskattning räcker. Du kan alltid fylla i detaljer senare.</p><div className="form-grid"><div className="field"><label className="field-label" htmlFor="lead-city">Ort *</label><select id="lead-city" value={draft.city} onChange={(event) => update("city", event.target.value)}><option value="">Välj ort</option>{cities.map((city) => <option key={city.slug} value={city.name}>{city.name}</option>)}</select></div><div className="field"><label className="field-label" htmlFor="employee-count">Antal anställda</label><select id="employee-count" value={draft.employees} onChange={(event) => update("employees", event.target.value)}><option value="">Välj ungefärligt antal</option><option>0</option><option>1–4</option><option>5–15</option><option>16–50</option><option>Fler än 50</option></select></div><div className="field full"><label className="field-label" htmlFor="lead-details">Något mer vi bör känna till? (valfritt)</label><textarea id="lead-details" value={draft.details} onChange={(event) => update("details", event.target.value)} placeholder="Till exempel bransch, system eller när du vill komma igång." /></div></div></section>}
        {step === 3 && <section aria-labelledby="quote-step-title"><h2 id="quote-step-title">Var kan vi nå dig?</h2><p>Uppgifterna används endast i det lokala demonflödet och sparas i din webbläsare.</p><div className="form-grid"><div className="field"><label className="field-label" htmlFor="lead-name">Namn *</label><input id="lead-name" autoComplete="name" value={draft.name} onChange={(event) => update("name", event.target.value)} /></div><div className="field"><label className="field-label" htmlFor="lead-phone">Telefon (valfritt)</label><input id="lead-phone" autoComplete="tel" value={draft.phone} onChange={(event) => update("phone", event.target.value)} /></div><div className="field full"><label className="field-label" htmlFor="lead-email">E-post *</label><input id="lead-email" type="email" autoComplete="email" value={draft.email} onChange={(event) => update("email", event.target.value)} /></div></div></section>}
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="wizard-actions">
          {step > 0 && <button type="button" className="button button-outline" onClick={() => { setStep((current) => current - 1); setError(""); }}>Tillbaka</button>}
          {step < steps.length - 1 ? <button type="button" className="button button-primary" onClick={next}>Nästa steg</button> : <button type="submit" className="button button-primary" disabled={submitting}>{submitting ? "Skickar…" : "Skicka förfrågan"}</button>}
        </div>
      </form>
    </>
  );
}
