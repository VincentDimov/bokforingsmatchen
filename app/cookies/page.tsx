import type { Metadata } from "next";
import { CookiePreferences } from "@/components/CookiePreferences";

export const metadata: Metadata = { title: "Cookies", description: "Cookieinformation och lokala inställningar för Bokföringsmatchen-demon." };

export default function CookiesPage() {
  return (
    <>
      <section className="page-hero"><div className="container"><p className="eyebrow">Juridisk information</p><h1>Cookies och lokala inställningar</h1><p>Den här demon använder lokal lagring för att visa hur formulär och samtycken kan fungera.</p></div></section>
      <article className="section"><div className="container legal-content">
        <h2>Vad används?</h2>
        <p>Inga externa analys- eller marknadsföringsskript laddas av denna implementation. Webbläsarens localStorage används när du sparar cookieval, skickar en demoanmälan eller avslutar offertflödet.</p>
        <h2>Ändra dina val</h2>
        <p>Du kan testa inställningsdialogen här nedan. Den påverkar endast den lokala demon på den här enheten.</p>
        <CookiePreferences />
      </div></article>
    </>
  );
}
