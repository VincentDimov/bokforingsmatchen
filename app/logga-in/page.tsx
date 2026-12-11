import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LoginPanel } from "@/components/marketplace/LoginPanel";
import { getServerLanguage } from "@/lib/i18n-server";
import { accountRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Logga in (demo)", "Sign in (demo)"),
    description: t("Välj om du vill prova marknadsplatsen som köpare eller byrå.", "Choose whether to try the marketplace as a buyer or a firm."),
    alternates: { canonical: "/logga-in" },
    robots: accountRobots,
  };
}

export default async function SignInPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero account-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: t("Logga in (demo)", "Sign in (demo)") }]} />
          <p className="eyebrow">{t("Demoinloggning", "Demo sign-in")}</p>
          <h1>{t("Välj hur du vill använda marknadsplatsen", "Choose how you want to use the marketplace")}</h1>
          <p>{t("Inga lösenord och inga riktiga konton. Byt roll när du vill för att se båda sidorna av en affär.", "No passwords and no real accounts. Switch role at any time to see both sides of a deal.")}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <Suspense fallback={<div className="knowledge-loading">{t("Laddar…", "Loading…")}</div>}><LoginPanel /></Suspense>
        </div>
      </section>
    </>
  );
}
