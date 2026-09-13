import type { Metadata } from "next";
import { JoinAgencyForm } from "@/components/JoinAgencyForm";

export const metadata: Metadata = {
  title: "Anslut din redovisningsbyrå",
  description: "Skapa en lokal demoprofil för en redovisningsbyrå och visa vilka företag ni passar bäst för.",
};

export default function JoinAgencyPage() {
  return (
    <div className="quote-page">
      <div className="quote-shell">
        <div className="quote-heading">
          <p className="eyebrow">För redovisningsbyråer</p>
          <h1>Visa vad er byrå är bäst på</h1>
          <p>Skapa en intresseanmälan för en tydlig profil med tjänster, arbetssätt och kontaktvägar.</p>
        </div>
        <div style={{ marginTop: 30 }}><JoinAgencyForm /></div>
      </div>
    </div>
  );
}
