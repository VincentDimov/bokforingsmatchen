"use client";

import { useEffect, useState } from "react";

type Preferences = { necessary: true; analytics: boolean; marketing: boolean };
const defaults: Preferences = { necessary: true, analytics: false, marketing: false };

export function CookiePreferences() {
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem("bokforingsmatchen-cookie-preferences");
    if (stored) {
      try { setPreferences({ ...defaults, ...JSON.parse(stored) }); } catch { /* Ignore malformed local demo data. */ }
    }
  }, []);
  const save = () => {
    localStorage.setItem("bokforingsmatchen-cookie-preferences", JSON.stringify(preferences));
    setSaved(true);
  };
  return (
    <section className="quote-wizard" style={{ marginTop: 34 }} aria-labelledby="cookie-settings-title">
      <h2 id="cookie-settings-title">Hantera inställningar</h2>
      <p>Valen sparas lokalt i din webbläsare för denna demo.</p>
      <div className="calculator-options" style={{ marginTop: 18 }}>
        <label className="checkbox-label"><input type="checkbox" checked disabled />Nödvändiga cookies <span>(alltid aktiva)</span></label>
        <label className="checkbox-label"><input type="checkbox" checked={preferences.analytics} onChange={(event) => { setPreferences((value) => ({ ...value, analytics: event.target.checked })); setSaved(false); }} />Analyscookies</label>
        <label className="checkbox-label"><input type="checkbox" checked={preferences.marketing} onChange={(event) => { setPreferences((value) => ({ ...value, marketing: event.target.checked })); setSaved(false); }} />Marknadsföringscookies</label>
      </div>
      <div className="wizard-actions"><button type="button" className="button button-primary" onClick={save}>Spara inställningar</button></div>
      {saved && <p className="field-error" style={{ color: "#19734c" }} role="status">Dina inställningar är sparade lokalt.</p>}
    </section>
  );
}
