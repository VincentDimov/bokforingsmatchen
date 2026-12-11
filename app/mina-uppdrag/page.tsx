import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BuyerDashboard } from "@/components/marketplace/BuyerDashboard";
import { getServerLanguage } from "@/lib/i18n-server";
import { accountRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Mina uppdrag", "My assignments"),
    description: t("Dina ekonomiuppdrag och inkomna offerter i den lokala demon.", "Your finance assignments and received quotes in the local demo."),
    alternates: { canonical: "/mina-uppdrag" },
    robots: accountRobots,
  };
}

export default async function MyAssignmentsPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero account-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: t("Mina uppdrag", "My assignments") }]} />
          <p className="eyebrow">{t("Köparkonto (demo)", "Buyer account (demo)")}</p>
          <h1>{t("Mina uppdrag", "My assignments")}</h1>
          <p>{t("Följ dina uppdrag, jämför offerter och håll kontakten med byråerna.", "Follow your assignments, compare quotes and keep in touch with the firms.")}</p>
        </div>
      </section>
      <section className="section">
        <div className="container"><BuyerDashboard /></div>
      </section>
    </>
  );
}
