import type { Metadata } from "next";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Användarvillkor", "Terms of use"),
    description: t("Användarvillkor för den lokala Bokföringsmatchen-demon.", "Terms of use for the local Bokföringsmatchen demo."),
  };
}

export default async function TermsPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero"><div className="container"><p className="eyebrow">{t("Juridisk information", "Legal information")}</p><h1>{t("Användarvillkor", "Terms of use")}</h1><p>{t("Villkor för den lokala demonstrationsversionen av webbplatsen.", "Terms for the local demonstration version of this website.")}</p></div></section>
      <article className="section"><div className="container legal-content">
        <p><strong>{t("Senast uppdaterad: 9 september 2026.", "Last updated: 9 September 2026.")}</strong> {t("Webbplatsen är en teknisk och visuell demo. Alla byråer, kontaktuppgifter, omdömen, prisexempel och artiklar är lokalt framtagna exempel.", "This website is a technical and visual demo. All firms, contact details, reviews, price examples and articles are locally created examples.")}</p>
        <h2>{t("Ingen rådgivning", "No professional advice")}</h2>
        <p>{t("Innehållet är allmänt och ska inte ses som juridisk, skatterelaterad eller ekonomisk rådgivning. Bedöm alltid din egen situation tillsammans med en kvalificerad rådgivare.", "The content is general and should not be regarded as legal, tax or financial advice. Always assess your own situation with a qualified adviser.")}</p>
        <h2>{t("Lokala funktioner", "Local features")}</h2>
        <p>{t("Formulär, kalkylator och filter körs lokalt. En skickad intresseanmälan innebär inte att en faktisk förmedling eller kontakt med en byrå sker.", "Forms, the calculator and filters run locally. Submitting an expression of interest does not result in an actual referral or contact with a firm.")}</p>
        <h2>{t("Material och varumärken", "Materials and trade marks")}</h2>
        <p>{t("Denna implementation använder egen mockdata, CSS-baserade visuella placeholders och ett eget demonamn. Den återpublicerar inte originalets bilder, logotyper eller produktionsdata.", "This implementation uses original mock data, CSS-based visual placeholders and its own demo name. It does not republish the original site's images, logos or production data.")}</p>
      </div></article>
    </>
  );
}
