import type { Metadata } from "next";
import { AgencyPageHero } from "@/components/marketplace/AgencyPageHero";
import { AgencyQuotes } from "@/components/marketplace/AgencyQuotes";
import { getServerLanguage } from "@/lib/i18n-server";
import { accountRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Mina offerter", "My quotes"),
    description: t("Följ status på lämnade offerter och svara köpare.", "Follow the status of sent quotes and reply to buyers."),
    alternates: { canonical: "/byra/offerter" },
    robots: accountRobots,
  };
}

export default async function AgencyQuotesPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <AgencyPageHero
        crumbs={[{ label: t("För byråer", "For firms"), href: "/for-byraer" }, { label: t("Mina offerter", "My quotes") }]}
        eyebrow={t("Byråkonto (demo)", "Firm account (demo)")}
        title={t("Mina offerter", "My quotes")}
        intro={t("Se vilka offerter som är lästa, accepterade eller avböjda och fortsätt dialogen med köparen.", "See which quotes have been viewed, accepted or declined and continue the conversation with the buyer.")}
      />
      <section className="section section-tight"><div className="container"><AgencyQuotes /></div></section>
    </>
  );
}
