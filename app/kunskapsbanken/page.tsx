import type { Metadata } from "next";
import { Suspense } from "react";
import { KnowledgeBank } from "@/components/KnowledgeBank";
import { getKnowledgeArticleIndex, knowledgeArticleCount } from "@/data/knowledge-articles";
import { localizedTaxonomy } from "@/data/knowledge-taxonomy";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Kunskapsbanken", "Knowledge bank"),
    description: t(
      `${knowledgeArticleCount} artiklar om bokföring, deklaration, ekonomistyrning och redovisningsnormer.`,
      `${knowledgeArticleCount} articles about bookkeeping, tax returns, financial management and accounting standards.`,
    ),
  };
}

export default async function KnowledgeBankPage() {
  const { locale, t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{t("Kunskapsbanken", "Knowledge bank")}</p>
          <h1>{t("Artiklar för företagets ekonomi", "Articles about business finances")}</h1>
          <p>{t(`Utforska ${knowledgeArticleCount} artiklar om bokföring, deklaration, ekonomistyrning och redovisningsnormer.`, `Explore ${knowledgeArticleCount} articles about bookkeeping, tax returns, financial management and accounting standards.`)}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <Suspense fallback={<p className="knowledge-loading" role="status">{t("Laddar artiklar …", "Loading articles…")}</p>}>
            <KnowledgeBank articles={getKnowledgeArticleIndex(locale)} locale={locale} taxonomy={localizedTaxonomy(locale)} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
