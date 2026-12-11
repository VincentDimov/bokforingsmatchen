import type { Metadata } from "next";
import { AgencyJobDetail } from "@/components/marketplace/AgencyJobDetail";
import { AgencyPageHero } from "@/components/marketplace/AgencyPageHero";
import { getServerLanguage } from "@/lib/i18n-server";
import { accountRobots } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { t } = await getServerLanguage();
  return {
    title: t("Lämna offert", "Send a quote"),
    description: t("Anonymiserad uppdragsinformation och offertformulär.", "Anonymised assignment details and quote form."),
    alternates: { canonical: `/byra/uppdrag/${encodeURIComponent(id)}` },
    robots: accountRobots,
  };
}

export default async function AgencyJobPage({ params }: Props) {
  const { id } = await params;
  const { t } = await getServerLanguage();
  return (
    <>
      <AgencyPageHero
        crumbs={[{ label: t("Öppna uppdrag", "Open assignments"), href: "/byra/uppdrag" }, { label: t("Uppdrag", "Assignment") }]}
        eyebrow={t("Byråkonto (demo)", "Firm account (demo)")}
        title={t("Uppdrag och offert", "Assignment and quote")}
      />
      <section className="section section-tight"><div className="container"><AgencyJobDetail jobId={id} /></div></section>
    </>
  );
}
