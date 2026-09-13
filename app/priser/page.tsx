import type { Metadata } from "next";
import { PricingCard } from "@/components/PricingCard";

export const metadata: Metadata = {
  title: "Priser för redovisningsbyråer",
  description: "Jämför lokala demopaket för byråer som vill synas och ta emot nya förfrågningar.",
};

const packages = [
  {
    name: "Start",
    price: "0 kr",
    description: "För byrån som vill ha en tydlig grundprofil i den lokala katalogen.",
    features: ["Publik byråprofil", "Tjänster och kontaktvägar", "Visning i sökresultatet", "Grundläggande statistik"],
  },
  {
    name: "Standard",
    price: "495 kr",
    description: "För byrån som vill göra sin profil mer jämförbar och synlig för relevanta företag.",
    features: ["Allt i Start", "Verifieringsmärke", "Prioriterad katalogplacering", "Månadsöversikt över intresse", "Utvalda verksamhetsområden"],
    featured: true,
  },
  {
    name: "Premium",
    price: "995 kr",
    description: "För team som vill arbeta aktivt med nya matchningar och ett starkare innehåll.",
    features: ["Allt i Standard", "Prioriterade matchningsförfrågningar", "Egen presentationsyta", "Kvartalsvis profilgenomgång", "Fördjupad intressestatistik"],
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">För redovisningsbyråer</p>
          <h1>Välj en nivå som passar byråns ambition</h1>
          <p>Transparanta demopaket för hur en byrå kan presentera sin kompetens och komma i kontakt med företag som söker stöd.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="pricing-grid">
            {packages.map((pack) => <PricingCard key={pack.name} {...pack} />)}
          </div>
          <div className="comparison-table-wrap">
            <table className="comparison-table">
              <thead><tr><th>Det här ingår</th><th>Start</th><th>Standard</th><th>Premium</th></tr></thead>
              <tbody>
                <tr><td>Publik byråprofil</td><td>✓</td><td>✓</td><td>✓</td></tr>
                <tr><td>Verifieringsmärke</td><td>–</td><td>✓</td><td>✓</td></tr>
                <tr><td>Prioriterade matchningar</td><td>–</td><td>–</td><td>✓</td></tr>
                <tr><td>Fördjupad statistik</td><td>–</td><td>–</td><td>✓</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
