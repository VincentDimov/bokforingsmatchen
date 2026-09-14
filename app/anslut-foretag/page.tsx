import type { Metadata } from "next";
import { JoinAgencyForm } from "@/components/JoinAgencyForm";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Anslut din redovisningsbyrå", "List your accounting firm"),
    description: t(
      "Skapa en lokal demoprofil för en redovisningsbyrå och visa vilka företag ni passar bäst för.",
      "Create a local demo profile for an accounting firm and show which businesses you are best suited to help.",
    ),
  };
}

export default async function JoinAgencyPage() {
  const { t } = await getServerLanguage();
  return (
    <div className="quote-page">
      <div className="quote-shell">
        <div className="quote-heading">
          <p className="eyebrow">{t("För redovisningsbyråer", "For accounting firms")}</p>
          <h1>{t("Visa vad er byrå är bäst på", "Show what your firm does best")}</h1>
          <p>{t("Skapa en intresseanmälan för en tydlig profil med tjänster, arbetssätt och kontaktvägar.", "Submit an expression of interest for a clear profile featuring your services, working style and contact options.")}</p>
        </div>
        <div style={{ marginTop: 30 }}><JoinAgencyForm /></div>
      </div>
    </div>
  );
}
