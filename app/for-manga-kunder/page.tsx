import type { Metadata } from "next";
import Link from "next/link";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("För byråer med många kunder", "For firms with many clients"),
    description: t(
      "Information för redovisningsbyråer som vill arbeta med tydliga matchningar och rätt förväntningar.",
      "Information for accounting firms that want relevant matches and clear expectations.",
    ),
  };
}

export default async function ForManyCustomersPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{t("För byråer", "For accounting firms")}</p>
          <h1>{t("Fler förfrågningar, men rätt sorts förfrågningar", "More enquiries, from the right businesses")}</h1>
          <p>{t("Bygg en tydlig profil och använd dina valda inriktningar för att skapa bättre förväntningar innan den första kontakten.", "Build a clear profile and use your chosen specialities to set better expectations before the first contact.")}</p>
        </div>
      </section>
      <section className="section">
        <div className="container info-grid">
          <div className="info-copy">
            <h2>{t("Gör det lätt för rätt företag att hitta er", "Make it easy for the right businesses to find you")}</h2>
            <p>{t("En konkret presentation av arbetssätt, tjänster och kapacitet hjälper företag att förstå om samarbetet passar – och hjälper er att fokusera tiden på relevanta samtal.", "A concrete presentation of your working style, services and capacity helps businesses understand whether you are a good fit—and lets you focus your time on relevant conversations.")}</p>
            <ul className="check-list">
              <li>{t("Beskriv de tjänster och branscher ni verkligen vill arbeta med.", "Describe the services and industries you genuinely want to work with.")}</li>
              <li>{t("Visa språk, arbetsprocess och prisupplägg redan i profilvyn.", "Show languages, working process and pricing model directly in your profile.")}</li>
              <li>{t("Följ upp inkommande intresse på ett enkelt och transparent sätt.", "Follow up incoming interest in a simple, transparent way.")}</li>
            </ul>
            <Link href="/anslut-foretag" className="button button-primary" style={{ marginTop: 26 }}>{t("Skapa byråprofil", "Create a firm profile")}</Link>
          </div>
          <div className="info-visual" aria-hidden="true"><div className="visual-stat"><strong>{t("3 steg", "3 steps")}</strong><span>{t("från tydlig profil till bättre första samtal", "from a clear profile to a better first conversation")}</span></div></div>
        </div>
      </section>
    </>
  );
}
