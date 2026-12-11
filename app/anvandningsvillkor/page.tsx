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
        <p><strong>{t("Senast uppdaterad: 11 december 2026.", "Last updated: 11 December 2026.")}</strong> {t("Webbplatsen är en teknisk och visuell demo. Alla byråer, kontaktuppgifter, omdömen, prisexempel och artiklar är lokalt framtagna exempel.", "This website is a technical and visual demo. All firms, contact details, reviews, price examples and articles are locally created examples.")}</p>
        <h2>{t("Ingen rådgivning", "No professional advice")}</h2>
        <p>{t("Innehållet är allmänt och ska inte ses som juridisk, skatterelaterad eller ekonomisk rådgivning. Bedöm alltid din egen situation tillsammans med en kvalificerad rådgivare.", "The content is general and should not be regarded as legal, tax or financial advice. Always assess your own situation with a qualified adviser.")}</p>
        <h2>{t("Lokala funktioner", "Local features")}</h2>
        <p>{t("Formulär, kalkylator och filter körs lokalt. En skickad intresseanmälan innebär inte att en faktisk förmedling eller kontakt med en byrå sker.", "Forms, the calculator and filters run locally. Submitting an expression of interest does not result in an actual referral or contact with a firm.")}</p>
        <h2 id="marknadsplats">{t("Offertmarknadsplatsen", "The quote marketplace")}</h2>
        <p>{t("Marknadsplatsen visar hur köpare kan beskriva ett ekonomiuppdrag och få offerter från byråer. Alla uppdrag, offerter, krediter och abonnemang i demon är fiktiva: inga avtal ingås, inga betalningar sker och inga meddelanden når en verklig mottagare.", "The marketplace shows how buyers can describe a finance assignment and receive quotes from firms. All assignments, quotes, credits and subscriptions in the demo are fictional: no agreements are made, no payments are taken and no messages reach a real recipient.")}</p>
        <ul>
          <li>{t("Ett uppdrag tar emot högst fem aktiva offerter och är öppet i 30 dagar.", "An assignment accepts at most five active quotes and stays open for 30 days.")}</li>
          <li>{t("Varje byrå kan lämna en offert per uppdrag. En offert kan dras tillbaka så länge den inte är accepterad.", "Each firm can send one quote per assignment. A quote can be withdrawn as long as it has not been accepted.")}</li>
          <li>{t("När köparen accepterar en offert avböjs övriga offerter automatiskt och köparens kontaktuppgifter visas för den valda byrån.", "When the buyer accepts a quote, the other quotes are declined automatically and the buyer's contact details are shown to the chosen firm.")}</li>
          <li>{t("Omdömen kan bara lämnas för slutförda uppdrag, en gång per uppdrag.", "Reviews can only be left for completed assignments, once per assignment.")}</li>
          <li>{t("Demoinloggningen saknar lösenord och skyddar inga uppgifter. Den visar bara hur köpar- och byråvyerna fungerar.", "The demo sign-in has no password and protects no information. It only shows how the buyer and firm views work.")}</li>
        </ul>
        <h2>{t("Material och varumärken", "Materials and trade marks")}</h2>
        <p>{t("Denna implementation använder egen mockdata, CSS-baserade visuella placeholders och ett eget demonamn. Den återpublicerar inte originalets bilder, logotyper eller produktionsdata.", "This implementation uses original mock data, CSS-based visual placeholders and its own demo name. It does not republish the original site's images, logos or production data.")}</p>
      </div></article>
    </>
  );
}
