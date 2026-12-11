"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { DemoNotice } from "@/components/marketplace/DemoNotice";
import { agencies } from "@/data/agencies";
import { getAgencyById } from "@/lib/marketplace/display";
import { useDemoSession } from "@/lib/marketplace/hooks";
import { signInAsAgency, signInAsBuyer, signOut } from "@/lib/marketplace/session";

/** Safe internal redirect target from the `next` query parameter. */
function safeNext(value: string | null, fallback: string): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export function LoginPanel() {
  const { t } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const session = useDemoSession();
  const id = useId();
  const [agencyId, setAgencyId] = useState(agencies[0]?.id ?? "");
  const preferAgency = params.get("roll") === "byra";
  const current = session?.role === "agency" && session.agencyId ? getAgencyById(session.agencyId) : undefined;

  return (
    <div className="account-layout">
      <DemoNotice>{t("Inloggningen är en demo utan lösenord. Du väljer bara vilken roll du vill prova; valet sparas lokalt i webbläsaren.", "Sign-in is a password-free demo. You simply choose which role to try; the choice is saved locally in your browser.")}</DemoNotice>
      {session && session.role !== "guest" && (
        <div className="info-banner" role="status">
          <p>{session.role === "buyer" ? t("Du är inloggad som köpare.", "You are signed in as a buyer.") : t(`Du är inloggad som ${current?.name ?? "byrå"}.`, `You are signed in as ${current?.name ?? "a firm"}.`)}</p>
          <button type="button" className="button button-outline" onClick={() => signOut()}>{t("Logga ut", "Sign out")}</button>
        </div>
      )}
      <div className="role-grid">
        <section className={preferAgency ? "role-card" : "role-card highlighted"} aria-labelledby={`${id}-buyer`}>
          <p className="eyebrow">{t("Köpare", "Buyer")}</p>
          <h2 id={`${id}-buyer`}>{t("Jag behöver hjälp med ekonomin", "I need help with my finances")}</h2>
          <p>{t("Beskriv uppdrag, jämför offerter, skriv till byråer och lämna omdömen.", "Describe assignments, compare quotes, message firms and leave reviews.")}</p>
          <button type="button" className="button button-primary" onClick={() => { signInAsBuyer(); router.push(safeNext(params.get("next"), "/mina-uppdrag")); }}>{t("Fortsätt som köpare", "Continue as buyer")}</button>
        </section>
        <section className={preferAgency ? "role-card highlighted" : "role-card"} aria-labelledby={`${id}-agency`}>
          <p className="eyebrow">{t("Byrå", "Firm")}</p>
          <h2 id={`${id}-agency`}>{t("Jag vill hitta nya kunder", "I want to find new clients")}</h2>
          <p>{t("Välj en av de fiktiva demobyråerna för att se öppna uppdrag och lämna offerter.", "Choose one of the fictional demo firms to see open assignments and send quotes.")}</p>
          <div className="field">
            <label className="field-label" htmlFor={`${id}-agency-select`}>{t("Välj byrå", "Choose firm")}</label>
            <select id={`${id}-agency-select`} value={agencyId} onChange={(event) => setAgencyId(event.target.value)}>
              {agencies.map((agency) => <option key={agency.id} value={agency.id}>{agency.name}</option>)}
            </select>
          </div>
          <button type="button" className="button button-primary" onClick={() => { signInAsAgency(agencyId); router.push(safeNext(params.get("next"), "/byra/uppdrag")); }}>{t("Fortsätt som byrå", "Continue as firm")}</button>
        </section>
      </div>
      <p className="account-hint">{t("Vill du veta mer först?", "Want to learn more first?")} <Link className="text-link" href="/for-byraer">{t("Så fungerar det för byråer", "How it works for firms")}</Link></p>
    </div>
  );
}
