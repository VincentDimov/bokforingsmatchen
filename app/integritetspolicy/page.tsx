import type { Metadata } from "next";
import { LocalDataControls } from "@/components/marketplace/LocalDataControls";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Integritetspolicy", "Privacy policy"),
    description: t("Integritetspolicy för den lokala Bokföringsmatchen-demon.", "Privacy policy for the local Bokföringsmatchen demo."),
  };
}

export default async function PrivacyPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero"><div className="container"><p className="eyebrow">{t("Juridisk information", "Legal information")}</p><h1>{t("Integritetspolicy", "Privacy policy")}</h1><p>{t("Så hanteras uppgifter i denna lokala demowebb.", "How information is handled in this local demo website.")}</p></div></section>
      <article className="section"><div className="container legal-content">
        <p><strong>{t("Senast uppdaterad: 11 december 2026.", "Last updated: 11 December 2026.")}</strong> {t("Bokföringsmatchen är en fristående lokal demonstration. Den är inte ansluten till en produktionsdatabas eller extern matchningstjänst.", "Bokföringsmatchen is a standalone local demonstration. It is not connected to a production database or external matching service.")}</p>
        <h2>{t("Vilka uppgifter behandlas?", "What information is processed?")}</h2>
        <p>{t("När du slutför offertflödet eller intresseanmälan sparas formuläruppgifterna i webbläsarens lokala lagring på den aktuella enheten. Informationen lämnar inte din enhet genom denna demo.", "When you complete the quote flow or expression-of-interest form, the form details are saved in your browser's local storage on the current device. The information does not leave your device through this demo.")}</p>
        <h2>{t("Varför behandlas uppgifterna?", "Why is the information processed?")}</h2>
        <p>{t("Uppgifterna används enbart för att demonstrera validering, stegvis formulärstate och en färdig bekräftelsevy. Ingen profilering, reklam eller kontakt tas med stöd av uppgifterna.", "The information is used solely to demonstrate validation, step-by-step form state and a completed confirmation view. It is not used for profiling, advertising or contacting you.")}</p>
        <h2>{t("Språkval", "Language preference")}</h2>
        <p>{t("Ditt språkval sparas i en nödvändig förstapartscookie så att webbplatsen kan visas på samma språk när du navigerar eller återkommer.", "Your language preference is saved in an essential first-party cookie so the website can use the same language as you navigate or return.")}</p>
        <section id="marknadsplats" aria-labelledby="marknadsplats-rubrik">
          <h2 id="marknadsplats-rubrik">{t("Offertmarknadsplatsen", "The quote marketplace")}</h2>
          <p>{t("Uppdrag, offerter, meddelanden, omdömen, byråinställningar och vald demoroll sparas i webbläsarens lokala lagring under nycklar som börjar med ”bokforingsmatchen-”. Inget skickas till en server och ingen riktig byrå får del av uppgifterna.", "Assignments, quotes, messages, reviews, firm settings and the chosen demo role are saved in your browser's local storage under keys beginning with “bokforingsmatchen-”. Nothing is sent to a server and no real firm receives the information.")}</p>
          <ul>
            <li>{t("Dina kontaktuppgifter visas inte för byråer förrän du har accepterat en offert. Byråsidan visar bara anonymiserade uppgifter om uppdraget.", "Your contact details are not shown to firms until you accept a quote. The firm view only shows anonymised assignment details.")}</li>
            <li>{t("Bifogade filer sparas inte. Endast filnamnen visas för att illustrera flödet.", "Attached files are not stored. Only the file names are shown to illustrate the flow.")}</li>
            <li>{t("Ett påbörjat formulär sparas som utkast så att du kan fortsätta senare. Utkastet raderas när förfrågan skickas.", "A started form is saved as a draft so you can continue later. The draft is removed when the request is sent.")}</li>
            <li>{t("Tidigare skickade förfrågningar från offertflödet behålls och visas som uppdrag i Mina uppdrag.", "Requests previously sent through the quote flow are kept and shown as assignments in My assignments.")}</li>
          </ul>
          <p>{t("Med knapparna nedan kan du återställa demodatan eller radera all lokal data som webbplatsen har sparat i den här webbläsaren. Språkcookien påverkas inte.", "With the buttons below you can reset the demo data or delete all local data the website has saved in this browser. The language cookie is not affected.")}</p>
          <LocalDataControls />
        </section>
        <h2>{t("Dina val", "Your choices")}</h2>
        <p>{t("Du kan när som helst ta bort lokala uppgifter via webbläsarens inställningar. Cookie-inställningar kan ändras på cookiesidan.", "You can remove local information at any time through your browser settings. Cookie preferences can be changed on the cookies page.")}</p>
      </div></article>
    </>
  );
}
