import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchDirectory } from "@/components/SearchDirectory";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Sök redovisningsbyrå", "Find an accounting firm"),
    description: t(
      "Filtrera lokala demoprofiler på ort, tjänst, språk, certifiering och prisupplägg.",
      "Filter local demo profiles by location, service, language, certification and pricing model.",
    ),
  };
}

export default async function SearchAgencyPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{t("Sök och jämför", "Search and compare")}</p>
          <h1>{t("Hitta en redovisningsbyrå som passar dig", "Find an accounting firm that suits you")}</h1>
          <p>{t("Filtrera bland fiktiva demo-profiler på ort, tjänster, språk och hur byrån arbetar.", "Filter fictional demo profiles by location, services, languages and ways of working.")}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <Suspense fallback={<div className="empty-state">{t("Laddar sökningen…", "Loading search…")}</div>}><SearchDirectory /></Suspense>
        </div>
      </section>
    </>
  );
}
