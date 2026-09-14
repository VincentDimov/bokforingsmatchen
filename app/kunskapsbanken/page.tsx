import type { Metadata } from "next";
import { Suspense } from "react";
import { KnowledgeBank } from "@/components/KnowledgeBank";
import { getLatestArticlePreviews } from "@/data/articles";
import { catalogTopicCount } from "@/data/knowledge-topic-catalog";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Kunskapsbanken", "Knowledge bank"),
    description: t(
      "Originalskrivna guider om bokföring, moms, lön, ekonomirutiner och att välja redovisningsbyrå.",
      "Original guides about bookkeeping, VAT, payroll, financial routines and choosing an accounting firm.",
    ),
  };
}

export default async function KnowledgeBankPage() {
  const { locale, t } = await getServerLanguage();
  const latestArticlePreviews = getLatestArticlePreviews(locale);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{t("Kunskapsbanken", "Knowledge bank")}</p>
          <h1>{t("Gör ekonomin lite lättare att förstå", "Make business finances easier to understand")}</h1>
          <p>
            {t("Guider och checklistor för småföretagare. Här finns", "Guides and checklists for small-business owners. Explore")} {catalogTopicCount}{" "}
            {t("kartlagda ämnesguider utöver våra redaktionella artiklar.", "mapped topic guides in addition to our editorial articles.")}
          </p>
          <p className="knowledge-source-note">
            {t("Ämneskatalogen är byggd från publika ämnesidentifierare. Allt innehåll, alla sammanfattningar och illustrationer i den här demon är lokalt och originalskrivet.", "The topic catalogue is based on publicly available topic identifiers. All content, summaries and illustrations in this demo are locally produced and original.")}
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <Suspense
            fallback={<p className="knowledge-loading" role="status">{t("Laddar guidekatalogen …", "Loading the guide catalogue…")}</p>}
          >
            <KnowledgeBank articles={latestArticlePreviews} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
