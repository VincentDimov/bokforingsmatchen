import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteWizard } from "@/components/QuoteWizard";

export const metadata: Metadata = {
  title: "Få gratis offert",
  description: "Ett stegvis lokalt offertflöde för att beskriva redovisningsbehov och kontaktuppgifter.",
};

export default function QuotePage() {
  return (
    <div className="quote-page">
      <div className="quote-shell">
        <div className="quote-heading"><p className="eyebrow">Kostnadsfri matchning</p><h1>Hitta rätt hjälp för din ekonomi</h1><p>Beskriv ditt behov i fyra korta steg. I den här lokala demon skickas inga uppgifter till externa mottagare.</p></div>
        <Suspense fallback={<div className="quote-wizard">Laddar formuläret…</div>}><QuoteWizard /></Suspense>
      </div>
    </div>
  );
}
