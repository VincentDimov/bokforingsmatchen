"use client";

import { FormEvent, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

type FormState = { company: string; name: string; email: string; city: string; message: string };
const initial: FormState = { company: "", name: "", email: "", city: "", message: "" };

export function JoinAgencyForm() {
  const { t } = useLanguage();
  const [form, setForm] = useState<FormState>(initial);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);
  const update = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.company.trim() || !form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      setError(true);
      return;
    }
    localStorage.setItem("bokforingsmatchen-agency-interest", JSON.stringify({ ...form, createdAt: new Date().toISOString() }));
    setError(false);
    setSubmitted(true);
  };

  if (submitted) {
    return <div className="quote-wizard quote-success" role="status"><div className="success-mark">✓</div><h2>{t("Tack", "Thank you")}, {form.name}!</h2><p>{t("Din intresseanmälan har sparats lokalt i den här demon. I en produktionsversion skickas den till ett CRM eller ett team.", "Your registration of interest has been saved locally in this demo. In a production version, it would be sent to a CRM or a team.")}</p></div>;
  }
  return (
    <form className="quote-wizard" onSubmit={submit} noValidate>
      <h2>{t("Berätta om er byrå", "Tell us about your agency")}</h2>
      <p>{t("Det här är en lokal demo. Uppgifterna lagras bara i din webbläsare.", "This is a local demo. Your information is stored only in your browser.")}</p>
      <div className="form-grid">
        <div className="field"><label className="field-label" htmlFor="join-company">{t("Byrånamn", "Agency name")} *</label><input id="join-company" value={form.company} onChange={(event) => update("company", event.target.value)} /></div>
        <div className="field"><label className="field-label" htmlFor="join-name">{t("Kontaktperson", "Contact person")} *</label><input id="join-name" value={form.name} onChange={(event) => update("name", event.target.value)} /></div>
        <div className="field"><label className="field-label" htmlFor="join-email">{t("E-post", "Email")} *</label><input id="join-email" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} /></div>
        <div className="field"><label className="field-label" htmlFor="join-city">{t("Ort", "City")}</label><input id="join-city" value={form.city} onChange={(event) => update("city", event.target.value)} /></div>
        <div className="field full"><label className="field-label" htmlFor="join-message">{t("Vad vill ni lyfta i er profil?", "What would you like to highlight in your profile?")}</label><textarea id="join-message" value={form.message} onChange={(event) => update("message", event.target.value)} /></div>
      </div>
      {error && <span className="field-error" role="alert">{t("Fyll i byrånamn, kontaktperson och en giltig e-postadress.", "Enter the agency name, contact person and a valid email address.")}</span>}
      <div className="wizard-actions"><button type="submit" className="button button-primary">{t("Skicka intresseanmälan", "Register your interest")}</button></div>
    </form>
  );
}
