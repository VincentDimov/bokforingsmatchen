"use client";

import Link from "next/link";
import { AgencyCard } from "@/components/AgencyCard";
import { useLanguage } from "@/components/LanguageProvider";
import { getAgencyBySlug } from "@/data/agencies";
import type { Agency } from "@/data/types";
import { useShortlist } from "./SaveAgencyButton";

/** The buyer's saved firms with a direct quote request for each. */
export function SavedAgencies() {
  const { t } = useLanguage();
  const slugs = useShortlist();
  const saved = (slugs ?? []).map((slug) => getAgencyBySlug(slug)).filter((agency): agency is Agency => Boolean(agency));

  return (
    <section className="account-section" aria-labelledby="saved-agencies-heading">
      <h2 id="saved-agencies-heading">{t("Sparade byråer", "Saved firms")}</h2>
      {slugs !== undefined && saved.length === 0 ? (
        <p>{t("Spara byråer med hjärtat på profilerna eller i sökningen så hittar du dem här och kan be om offert direkt.", "Save firms with the heart on profiles or in search and you will find them here, ready for a quote request.")} <Link href="/sok-byra">{t("Sök byrå", "Find an accountant")} →</Link></p>
      ) : (
        <ul className="saved-agency-list">
          {saved.map((agency) => (
            <li key={agency.id}>
              <AgencyCard agency={agency} />
              <Link className="button button-primary" href={`/fa-offert?byra=${encodeURIComponent(agency.slug)}`}>{t(`Begär offert från ${agency.name}`, `Request a quote from ${agency.name}`)}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
