"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

type Preferences = { necessary: true; analytics: boolean; marketing: boolean };
const defaults: Preferences = { necessary: true, analytics: false, marketing: false };

export function CookiePreferences() {
  const { t } = useLanguage();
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
      <h2 id="cookie-settings-title">{t("Hantera inställningar", "Manage preferences")}</h2>
      <p>{t("Valen sparas lokalt i din webbläsare för denna demo.", "Your choices are saved locally in your browser for this demo.")}</p>
      <div className="calculator-options" style={{ marginTop: 18 }}>
        <label className="checkbox-label"><input type="checkbox" checked disabled />{t("Nödvändiga cookies", "Essential cookies")} <span>{t("(alltid aktiva)", "(always active)")}</span></label>
        <label className="checkbox-label"><input type="checkbox" checked={preferences.analytics} onChange={(event) => { setPreferences((value) => ({ ...value, analytics: event.target.checked })); setSaved(false); }} />{t("Analyscookies", "Analytics cookies")}</label>
        <label className="checkbox-label"><input type="checkbox" checked={preferences.marketing} onChange={(event) => { setPreferences((value) => ({ ...value, marketing: event.target.checked })); setSaved(false); }} />{t("Marknadsföringscookies", "Marketing cookies")}</label>
      </div>
      <div className="wizard-actions"><button type="button" className="button button-primary" onClick={save}>{t("Spara inställningar", "Save preferences")}</button></div>
      {saved && <p className="field-error" style={{ color: "#19734c" }} role="status">{t("Dina inställningar är sparade lokalt.", "Your preferences have been saved locally.")}</p>}
    </section>
  );
}
