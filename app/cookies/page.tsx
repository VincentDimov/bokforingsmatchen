import type { Metadata } from "next";
import { CookiePreferences } from "@/components/CookiePreferences";
import { LANGUAGE_COOKIE } from "@/lib/i18n";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Cookies", "Cookies"),
    description: t("Cookieinformation och lokala inställningar för Bokföringsmatchen-demon.", "Cookie information and local preferences for the Bokföringsmatchen demo."),
  };
}

export default async function CookiesPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero"><div className="container"><p className="eyebrow">{t("Juridisk information", "Legal information")}</p><h1>{t("Cookies och lokala inställningar", "Cookies and local preferences")}</h1><p>{t("Den här demon använder en nödvändig cookie för språkval och lokal lagring för formulär och samtycken.", "This demo uses an essential language-preference cookie and local storage for forms and consent choices.")}</p></div></section>
      <article className="section"><div className="container legal-content">
        <h2>{t("Nödvändig språkcookie", "Essential language cookie")}</h2>
        <p>{t("När du väljer svenska eller engelska sparas valet i förstapartscookien", "When you choose Swedish or English, your preference is saved in the first-party cookie")} <code>{LANGUAGE_COOKIE}</code>. {t("Den gäller för hela webbplatsen i ett år och används endast för att visa rätt språk mellan sidbyten och återbesök. Den skickas inte till någon extern tjänst.", "It applies across the website for one year and is used only to retain the correct language between page views and return visits. It is not sent to any external service.")}</p>
        <h2>{t("Lokal lagring", "Local storage")}</h2>
        <p>{t("Inga externa analys- eller marknadsföringsskript laddas av denna implementation. Webbläsarens localStorage används när du sparar cookieval, skickar en demoanmälan eller avslutar offertflödet.", "This implementation does not load any external analytics or marketing scripts. Your browser's localStorage is used when you save consent choices, submit a demo registration or complete the quote flow.")}</p>
        <h2>{t("Ändra dina val", "Change your choices")}</h2>
        <p>{t("Du kan testa inställningsdialogen här nedan. Den påverkar endast den lokala demon på den här enheten. Språket ändrar du separat via jordglobssymbolen i sidhuvudet.", "You can test the preferences dialog below. It only affects the local demo on this device. Change the language separately using the globe icon in the header.")}</p>
        <CookiePreferences />
      </div></article>
    </>
  );
}
