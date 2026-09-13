import type { Metadata } from "next";

export const metadata: Metadata = { title: "Användarvillkor", description: "Användarvillkor för den lokala Bokföringsmatchen-demon." };

export default function TermsPage() {
  return (
    <>
      <section className="page-hero"><div className="container"><p className="eyebrow">Juridisk information</p><h1>Användarvillkor</h1><p>Villkor för den lokala demonstrationsversionen av webbplatsen.</p></div></section>
      <article className="section"><div className="container legal-content">
        <p><strong>Senast uppdaterad: 9 september 2026.</strong> Webbplatsen är en teknisk och visuell demo. Alla byråer, kontaktuppgifter, omdömen, prisexempel och artiklar är lokalt framtagna exempel.</p>
        <h2>Ingen rådgivning</h2>
        <p>Innehållet är allmänt och ska inte ses som juridisk, skatterelaterad eller ekonomisk rådgivning. Bedöm alltid din egen situation tillsammans med en kvalificerad rådgivare.</p>
        <h2>Lokala funktioner</h2>
        <p>Formulär, kalkylator och filter körs lokalt. En skickad intresseanmälan innebär inte att en faktisk förmedling eller kontakt med en byrå sker.</p>
        <h2>Material och varumärken</h2>
        <p>Denna implementation använder egen mockdata, CSS-baserade visuella placeholders och ett eget demonamn. Den återpublicerar inte originalets bilder, logotyper eller produktionsdata.</p>
      </div></article>
    </>
  );
}
