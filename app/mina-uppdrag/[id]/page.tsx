import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BuyerJobDetail } from "@/components/marketplace/BuyerJobDetail";
import { getServerLanguage } from "@/lib/i18n-server";
import { accountRobots } from "@/lib/seo";

type JobPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: JobPageProps): Promise<Metadata> {
  const { id } = await params;
  const { t } = await getServerLanguage();
  return {
    title: t("Uppdrag och offerter", "Assignment and quotes"),
    description: t("Jämför offerter, skriv till byråer och välj den som passar bäst.", "Compare quotes, message firms and choose the best fit."),
    alternates: { canonical: `/mina-uppdrag/${encodeURIComponent(id)}` },
    robots: accountRobots,
  };
}

export default async function BuyerJobPage({ params }: JobPageProps) {
  const { id } = await params;
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero account-hero account-hero-compact">
        <div className="container">
          <Breadcrumbs items={[{ label: t("Mina uppdrag", "My assignments"), href: "/mina-uppdrag" }, { label: t("Uppdrag", "Assignment") }]} />
          <p className="eyebrow">{t("Köparkonto (demo)", "Buyer account (demo)")}</p>
          <h1>{t("Uppdrag och offerter", "Assignment and quotes")}</h1>
        </div>
      </section>
      <section className="section section-tight">
        <div className="container"><BuyerJobDetail jobId={id} /></div>
      </section>
    </>
  );
}
