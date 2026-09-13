import type { Metadata } from "next";

export const metadata: Metadata = { title: "Integritetspolicy", description: "Integritetspolicy för den lokala Bokföringsmatchen-demon." };

export default function PrivacyPage() {
  return (
    <>
      <section className="page-hero"><div className="container"><p className="eyebrow">Juridisk information</p><h1>Integritetspolicy</h1><p>Så hanteras uppgifter i denna lokala demowebb.</p></div></section>
      <article className="section"><div className="container legal-content">
        <p><strong>Senast uppdaterad: 9 september 2026.</strong> Bokföringsmatchen är en fristående lokal demonstration. Den är inte ansluten till en produktionsdatabas eller extern matchningstjänst.</p>
        <h2>Vilka uppgifter behandlas?</h2>
        <p>När du slutför offertflödet eller intresseanmälan sparas formuläruppgifterna i webbläsarens lokala lagring på den aktuella enheten. Informationen lämnar inte din enhet genom denna demo.</p>
        <h2>Varför behandlas uppgifterna?</h2>
        <p>Uppgifterna används enbart för att demonstrera validering, stegvis formulärstate och en färdig bekräftelsevy. Ingen profilering, reklam eller kontakt tas med stöd av uppgifterna.</p>
        <h2>Dina val</h2>
        <p>Du kan när som helst ta bort lokala uppgifter via webbläsarens inställningar. Cookie-inställningar kan ändras på cookiesidan.</p>
      </div></article>
    </>
  );
}
