"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AgencyCard } from "@/components/AgencyCard";
import { useLanguage } from "@/components/LanguageProvider";
import { AgencyShell } from "@/components/marketplace/AgencyShell";
import { cities } from "@/data/cities";
import { localizeAgency, localizeCity, localizeService } from "@/data/localization";
import { allServices } from "@/data/services";
import type { Agency, CitySlug, ServiceId } from "@/data/types";
import { useMarketplaceData } from "@/lib/marketplace/hooks";
import { mergeAgencyProfile } from "@/lib/marketplace/logic";
import { getAgencyAccount, topUpCredits, updateAgencyAccount } from "@/lib/marketplace/store";
import type { AgencyAccount, AgencyPlan } from "@/lib/marketplace/types";

type ProfileForm = { tagline: string; description: string; priceFrom: string; responseTime: string; specialties: string };

function Editor({ agency }: { agency: Agency }) {
  const { locale, t } = useLanguage();
  const { data: account } = useMarketplaceData(() => getAgencyAccount(agency.id), [agency.id]);
  const [form, setForm] = useState<ProfileForm | null>(null);
  const [settings, setSettings] = useState<Pick<AgencyAccount, "watchCities" | "watchServices" | "notifyNewJobs" | "notifyMessages" | "plan"> | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!account || form) return;
    const merged = mergeAgencyProfile(localizeAgency(agency, locale), account.profile);
    setForm({ tagline: merged.tagline, description: merged.description, priceFrom: String(merged.priceFrom), responseTime: merged.responseTime, specialties: merged.specialties.join(", ") });
    setSettings({ watchCities: account.watchCities, watchServices: account.watchServices, notifyNewJobs: account.notifyNewJobs, notifyMessages: account.notifyMessages, plan: account.plan });
  }, [account, agency, form, locale]);

  if (!account || !form || !settings) return <div className="knowledge-loading">{t("Laddar profilen…", "Loading the profile…")}</div>;

  const preview = mergeAgencyProfile(localizeAgency(agency, locale), {
    tagline: form.tagline,
    description: form.description,
    priceFrom: Number(form.priceFrom) || undefined,
    responseTime: form.responseTime,
    specialties: form.specialties.split(",").map((item) => item.trim()).filter(Boolean),
  });
  const toggle = <T extends string>(list: T[], value: T): T[] => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(form.priceFrom);
    if (!form.tagline.trim() || !form.description.trim()) { setError(t("Fyll i både slogan och beskrivning.", "Fill in both the tagline and the description.")); return; }
    if (!(price > 0)) { setError(t("Ange ett startpris större än noll.", "Enter a starting price greater than zero.")); return; }
    setError("");
    await updateAgencyAccount(agency.id, {
      ...settings,
      profile: { tagline: form.tagline.trim(), description: form.description.trim(), priceFrom: price, responseTime: form.responseTime.trim(), specialties: preview.specialties },
    });
    setStatus(t("Profilen och inställningarna är sparade lokalt.", "The profile and settings have been saved locally."));
  };

  const field = (key: keyof ProfileForm, value: string) => { setForm({ ...form, [key]: value }); setStatus(""); };

  return (
    <div className="profile-editor">
      <form className="quote-form" onSubmit={save} noValidate aria-labelledby="profile-form-heading">
        <h2 id="profile-form-heading">{t("Visningsuppgifter", "Display details")}</h2>
        <p className="account-hint">{t("Ändringarna sparas bara i den här webbläsaren och slås ihop med byråns demoprofil när den visas.", "Changes are saved only in this browser and merged with the firm's demo profile when it is shown.")}</p>
        <div className="form-grid">
          <div className="field full"><label className="field-label" htmlFor="profile-tagline">{t("Slogan", "Tagline")}</label><input id="profile-tagline" value={form.tagline} onChange={(event) => field("tagline", event.target.value)} maxLength={120} /></div>
          <div className="field full"><label className="field-label" htmlFor="profile-description">{t("Beskrivning", "Description")}</label><textarea id="profile-description" value={form.description} onChange={(event) => field("description", event.target.value)} /></div>
          <div className="field"><label className="field-label" htmlFor="profile-price">{t("Pris från (kr/mån)", "Price from (SEK/month)")}</label><input id="profile-price" inputMode="numeric" value={form.priceFrom} onChange={(event) => field("priceFrom", event.target.value)} /></div>
          <div className="field"><label className="field-label" htmlFor="profile-response">{t("Svarstid", "Response time")}</label><input id="profile-response" value={form.responseTime} onChange={(event) => field("responseTime", event.target.value)} /></div>
          <div className="field full"><label className="field-label" htmlFor="profile-specialties">{t("Inriktningar (kommaseparerade)", "Specialisms (comma separated)")}</label><input id="profile-specialties" value={form.specialties} onChange={(event) => field("specialties", event.target.value)} /></div>
        </div>

        <h2 className="editor-subheading">{t("Bevakningar och notiser", "Watches and notifications")}</h2>
        <fieldset className="inclusion-group">
          <legend>{t("Bevaka orter", "Watch cities")}</legend>
          <div className="inclusion-grid">{cities.map((city) => <label key={city.slug} className="checkbox-label"><input type="checkbox" checked={settings.watchCities.includes(city.slug)} onChange={() => setSettings({ ...settings, watchCities: toggle<CitySlug>(settings.watchCities, city.slug) })} />{localizeCity(city, locale).name}</label>)}</div>
        </fieldset>
        <fieldset className="inclusion-group">
          <legend>{t("Bevaka tjänster", "Watch services")}</legend>
          <div className="inclusion-grid">{allServices.map((service) => <label key={service.id} className="checkbox-label"><input type="checkbox" checked={settings.watchServices.includes(service.id)} onChange={() => setSettings({ ...settings, watchServices: toggle<ServiceId>(settings.watchServices, service.id) })} />{localizeService(service, locale).name}</label>)}</div>
        </fieldset>
        <fieldset className="inclusion-group">
          <legend>{t("Notiser i gränssnittet", "In-app notifications")}</legend>
          <label className="checkbox-label"><input type="checkbox" checked={settings.notifyNewJobs} onChange={(event) => setSettings({ ...settings, notifyNewJobs: event.target.checked })} />{t("Nya uppdrag som matchar mina bevakningar", "New assignments matching my watches")}</label>
          <label className="checkbox-label"><input type="checkbox" checked={settings.notifyMessages} onChange={(event) => setSettings({ ...settings, notifyMessages: event.target.checked })} />{t("Nya meddelanden från köpare", "New messages from buyers")}</label>
        </fieldset>

        <h2 className="editor-subheading">{t("Abonnemang (demo)", "Plan (demo)")}</h2>
        <fieldset className="radio-group">
          <legend>{t("Välj modell", "Choose model")}</legend>
          {([["per-quote", t("Per offert – 1 kredit per lämnad offert", "Per quote – 1 credit per quote sent")], ["unlimited", t("Fri offertering – fast månadspris", "Unlimited quoting – fixed monthly fee")]] as Array<[AgencyPlan, string]>).map(([value, label]) => (
            <label key={value} className={settings.plan === value ? "choice selected" : "choice"}>
              <input type="radio" name="agency-plan" value={value} checked={settings.plan === value} onChange={() => setSettings({ ...settings, plan: value })} />
              <span className="choice-mark" aria-hidden="true">{settings.plan === value ? "✓" : ""}</span>
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
        <p className="credit-note">
          {t(`Saldo: ${account.credits} demokrediter.`, `Balance: ${account.credits} demo credits.`)}{" "}
          <button type="button" className="text-button" onClick={() => topUpCredits(agency.id)}>{t("Fyll på 10 demokrediter", "Top up 10 demo credits")}</button>{" "}
          <Link className="text-link" href="/priser#marknadsplats">{t("Se prismodellen", "See the pricing model")}</Link>
        </p>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="wizard-actions"><button type="submit" className="button button-primary">{t("Spara profil och inställningar", "Save profile and settings")}</button></div>
        <p className="data-controls-status" role="status">{status}</p>
      </form>
      <aside className="profile-preview" aria-label={t("Förhandsvisning", "Preview")}>
        <p className="eyebrow">{t("Förhandsvisning", "Preview")}</p>
        <AgencyCard agency={preview} showSave={false} preLocalized />
        <Link className="text-link" href={`/foretag/${agency.slug}`}>{t("Öppna den publika profilen", "Open the public profile")}</Link>
      </aside>
    </div>
  );
}

export function AgencyProfileEditor() {
  return <AgencyShell>{(agency) => <Editor agency={agency} />}</AgencyShell>;
}
