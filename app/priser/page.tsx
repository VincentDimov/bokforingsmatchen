import type { Metadata } from "next";
import Link from "next/link";
import { PricingCard } from "@/components/PricingCard";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Priser för redovisningsbyråer", "Pricing for accounting firms"),
    description: t(
      "Jämför lokala demopaket för byråer som vill synas och ta emot nya förfrågningar.",
      "Compare local demo plans for firms that want to be visible and receive new enquiries.",
    ),
  };
}

export default async function PricingPage() {
  const { t } = await getServerLanguage();
  const packages = [
    {
      name: "Start",
      price: t("0 kr", "SEK 0"),
      description: t("För byrån som vill ha en tydlig grundprofil i den lokala katalogen.", "For firms that want a clear basic profile in the local directory."),
      features: [
        t("Publik byråprofil", "Public firm profile"),
        t("Tjänster och kontaktvägar", "Services and contact options"),
        t("Visning i sökresultatet", "Visibility in search results"),
        t("Grundläggande statistik", "Basic statistics"),
      ],
    },
    {
      name: "Standard",
      price: t("495 kr", "SEK 495"),
      description: t("För byrån som vill göra sin profil mer jämförbar och synlig för relevanta företag.", "For firms that want a more comparable profile and greater visibility among relevant businesses."),
      features: [
        t("Allt i Start", "Everything in Start"),
        t("Verifieringsmärke", "Verification badge"),
        t("Prioriterad katalogplacering", "Priority directory placement"),
        t("Månadsöversikt över intresse", "Monthly interest overview"),
        t("Utvalda verksamhetsområden", "Selected business areas"),
      ],
      featured: true,
    },
    {
      name: "Premium",
      price: t("995 kr", "SEK 995"),
      description: t("För team som vill arbeta aktivt med nya matchningar och ett starkare innehåll.", "For teams that want to work actively with new matches and richer content."),
      features: [
        t("Allt i Standard", "Everything in Standard"),
        t("Prioriterade matchningsförfrågningar", "Priority match enquiries"),
        t("Egen presentationsyta", "Dedicated presentation area"),
        t("Kvartalsvis profilgenomgång", "Quarterly profile review"),
        t("Fördjupad intressestatistik", "Detailed interest statistics"),
      ],
    },
  ];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{t("För redovisningsbyråer", "For accounting firms")}</p>
          <h1>{t("Välj en nivå som passar byråns ambition", "Choose a plan that matches your firm's ambitions")}</h1>
          <p>{t("Transparanta demopaket för hur en byrå kan presentera sin kompetens och komma i kontakt med företag som söker stöd.", "Transparent demo plans showing how a firm can present its expertise and connect with businesses seeking support.")}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="pricing-grid">
            {packages.map((pack) => <PricingCard key={pack.name} {...pack} />)}
          </div>
          <div className="comparison-table-wrap">
            <table className="comparison-table">
              <thead><tr><th>{t("Det här ingår", "What's included")}</th><th>Start</th><th>Standard</th><th>Premium</th></tr></thead>
              <tbody>
                <tr><td>{t("Publik byråprofil", "Public firm profile")}</td><td>✓</td><td>✓</td><td>✓</td></tr>
                <tr><td>{t("Verifieringsmärke", "Verification badge")}</td><td>–</td><td>✓</td><td>✓</td></tr>
                <tr><td>{t("Prioriterade matchningar", "Priority matches")}</td><td>–</td><td>–</td><td>✓</td></tr>
                <tr><td>{t("Fördjupad statistik", "Detailed statistics")}</td><td>–</td><td>–</td><td>✓</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="section section-sky" id="marknadsplats">
        <div className="container">
          <div className="section-heading">
            <p className="eyebrow">{t("Offertmarknadsplatsen", "The quote marketplace")}</p>
            <h2>{t("Lämna offerter på öppna ekonomiuppdrag", "Send quotes on open finance assignments")}</h2>
            <p>{t("Utöver katalogpaketen kan byråer offerera på uppdrag som köpare beskriver. Modellerna nedan är illustrativa – i demon sker ingen betalning.", "In addition to the directory plans, firms can quote on assignments described by buyers. The models below are illustrative – no payment is taken in the demo.")}</p>
          </div>
          <div className="plan-grid">
            <article className="category-panel"><h3>{t("Per offert", "Per quote")}</h3><p className="plan-price">{t("149 kr / offert", "SEK 149 / quote")}</p><p>{t("Ni betalar en kredit för varje offert ni lämnar. Nya demobyråer startar med 10 krediter.", "You pay one credit for each quote you send. New demo firms start with 10 credits.")}</p></article>
            <article className="category-panel category-panel-soft"><h3>{t("Fri offertering", "Unlimited quoting")}</h3><p className="plan-price">{t("1 495 kr / mån", "SEK 1,495 / month")}</p><p>{t("Obegränsat antal offerter inom era bevakningar. Byt modell under Profil och inställningar.", "Unlimited quotes within your watches. Switch model under Profile and settings.")}</p></article>
          </div>
          <div className="hero-actions hero-actions-left">
            <Link className="button button-primary" href="/for-byraer">{t("Så fungerar marknadsplatsen", "How the marketplace works")}</Link>
            <Link className="button button-outline" href="/byra/uppdrag">{t("Se öppna uppdrag (demo)", "See open assignments (demo)")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
