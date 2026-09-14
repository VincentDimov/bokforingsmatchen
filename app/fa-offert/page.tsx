import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteWizard } from "@/components/QuoteWizard";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Få gratis offert", "Get a free quote"),
    description: t(
      "Ett stegvis lokalt offertflöde för att beskriva redovisningsbehov och kontaktuppgifter.",
      "A step-by-step local quote flow for describing accounting needs and contact details.",
    ),
  };
}

export default async function QuotePage() {
  const { t } = await getServerLanguage();
  return (
    <div className="quote-page">
      <div className="quote-shell">
        <div className="quote-heading"><p className="eyebrow">{t("Kostnadsfri matchning", "Free matching")}</p><h1>{t("Hitta rätt hjälp för din ekonomi", "Find the right support for your finances")}</h1><p>{t("Beskriv ditt behov i fyra korta steg. I den här lokala demon skickas inga uppgifter till externa mottagare.", "Describe your needs in four short steps. This local demo does not send any information to external recipients.")}</p></div>
        <Suspense fallback={<div className="quote-wizard">{t("Laddar formuläret…", "Loading form…")}</div>}><QuoteWizard /></Suspense>
      </div>
    </div>
  );
}
