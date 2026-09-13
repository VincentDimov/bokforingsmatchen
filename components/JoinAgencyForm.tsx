"use client";

import { FormEvent, useState } from "react";

type FormState = { company: string; name: string; email: string; city: string; message: string };
const initial: FormState = { company: "", name: "", email: "", city: "", message: "" };

export function JoinAgencyForm() {
  const [form, setForm] = useState<FormState>(initial);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const update = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.company.trim() || !form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Fyll i byrånamn, kontaktperson och en giltig e-postadress.");
      return;
    }
    localStorage.setItem("bokforingsmatchen-agency-interest", JSON.stringify({ ...form, createdAt: new Date().toISOString() }));
    setError("");
    setSubmitted(true);
  };

  if (submitted) {
    return <div className="quote-wizard quote-success" role="status"><div className="success-mark">✓</div><h2>Tack, {form.name}!</h2><p>Din intresseanmälan har sparats lokalt i den här demon. I en produktionsversion skickas den till ett CRM eller ett team.</p></div>;
  }
  return (
    <form className="quote-wizard" onSubmit={submit} noValidate>
      <h2>Berätta om er byrå</h2>
      <p>Det här är en lokal demo. Uppgifterna lagras bara i din webbläsare.</p>
      <div className="form-grid">
        <div className="field"><label className="field-label" htmlFor="join-company">Byrånamn *</label><input id="join-company" value={form.company} onChange={(event) => update("company", event.target.value)} /></div>
        <div className="field"><label className="field-label" htmlFor="join-name">Kontaktperson *</label><input id="join-name" value={form.name} onChange={(event) => update("name", event.target.value)} /></div>
        <div className="field"><label className="field-label" htmlFor="join-email">E-post *</label><input id="join-email" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} /></div>
        <div className="field"><label className="field-label" htmlFor="join-city">Ort</label><input id="join-city" value={form.city} onChange={(event) => update("city", event.target.value)} /></div>
        <div className="field full"><label className="field-label" htmlFor="join-message">Vad vill ni lyfta i er profil?</label><textarea id="join-message" value={form.message} onChange={(event) => update("message", event.target.value)} /></div>
      </div>
      {error && <span className="field-error" role="alert">{error}</span>}
      <div className="wizard-actions"><button type="submit" className="button button-primary">Skicka intresseanmälan</button></div>
    </form>
  );
}
