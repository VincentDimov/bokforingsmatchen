import type { Metadata } from "next";
import { AgencyJobBoard } from "@/components/marketplace/AgencyJobBoard";
import { AgencyPageHero } from "@/components/marketplace/AgencyPageHero";
import { getServerLanguage } from "@/lib/i18n-server";
import { accountRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Öppna uppdrag för byråer", "Open assignments for firms"),
    description: t("Filtrera öppna ekonomiuppdrag och lämna offerter i den lokala demon.", "Filter open finance assignments and send quotes in the local demo."),
    alternates: { canonical: "/byra/uppdrag" },
    robots: accountRobots,
  };
}

export default async function AgencyJobsPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <AgencyPageHero
        crumbs={[{ label: t("För byråer", "For firms"), href: "/for-byraer" }, { label: t("Öppna uppdrag", "Open assignments") }]}
        eyebrow={t("Byråkonto (demo)", "Firm account (demo)")}
        title={t("Öppna uppdrag", "Open assignments")}
        intro={t("Uppdrag från köpare som söker ekonomihjälp. Varje uppdrag tar emot högst fem offerter.", "Assignments from buyers looking for finance support. Each assignment accepts at most five quotes.")}
      />
      <section className="section section-tight"><div className="container"><AgencyJobBoard /></div></section>
    </>
  );
}
