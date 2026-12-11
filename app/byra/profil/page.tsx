import type { Metadata } from "next";
import { AgencyPageHero } from "@/components/marketplace/AgencyPageHero";
import { AgencyProfileEditor } from "@/components/marketplace/AgencyProfileEditor";
import { getServerLanguage } from "@/lib/i18n-server";
import { accountRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Byråprofil och inställningar", "Firm profile and settings"),
    description: t("Redigera visningsuppgifter, bevakningar och demoabonnemang.", "Edit display details, watches and the demo plan."),
    alternates: { canonical: "/byra/profil" },
    robots: accountRobots,
  };
}

export default async function AgencyProfilePage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <AgencyPageHero
        crumbs={[{ label: t("För byråer", "For firms"), href: "/for-byraer" }, { label: t("Profil och inställningar", "Profile and settings") }]}
        eyebrow={t("Byråkonto (demo)", "Firm account (demo)")}
        title={t("Profil och inställningar", "Profile and settings")}
      />
      <section className="section section-tight"><div className="container"><AgencyProfileEditor /></div></section>
    </>
  );
}
