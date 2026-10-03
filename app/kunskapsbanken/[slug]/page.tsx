import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getKnowledgeArticle } from "@/data/knowledge-articles";
import { categoryLabel, subcategoryLabel } from "@/data/knowledge-taxonomy";
import { getServerLanguage } from "@/lib/i18n-server";

interface ArticlePageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { locale } = await getServerLanguage();
  const article = getKnowledgeArticle((await params).slug, locale);
  if (!article) return {};
  return { title: article.title, description: article.excerpt.slice(0, 160), alternates: { canonical: `/kunskapsbanken/${article.slug}` } };
}

export default async function KnowledgeArticlePage({ params }: ArticlePageProps) {
  const { locale, t } = await getServerLanguage();
  const article = getKnowledgeArticle((await params).slug, locale);
  if (!article) notFound();
  const category = categoryLabel(article.category, locale);
  const subcategory = subcategoryLabel(article.category, article.subcategory, locale);

  return (
    <>
      <header className="article-header">
        <div className="container">
          <Breadcrumbs items={[{ label: t("Kunskapsbanken", "Knowledge bank"), href: "/kunskapsbanken" }, { label: article.title }]} />
          <p className="article-category">{category} · {subcategory}</p>
          <h1>{article.title}</h1>
        </div>
      </header>
      <main className="section-tight">
        <div className="container article-shell">
          <article className="article-content">
            {article.blocks.map((block, index) => {
              const key = `${block.type}-${index}`;
              if (block.type === "heading") return <h2 key={key}>{block.text}</h2>;
              if (block.type === "paragraph") return <p key={key}>{block.text}</p>;
              if (block.type === "list") return <ul key={key}>{block.items.map((item, itemIndex) => <li key={`${itemIndex}-${item}`}>{item}</li>)}</ul>;
              if (block.type === "image") return <Image className="knowledge-article-image" key={key} src={block.src} alt={article.title} width={1200} height={675} sizes="(max-width: 820px) 100vw, 760px" />;
              return (
                <div className="article-table-wrap" key={key}>
                  <table className="article-table">
                    <thead><tr>{(block.rows[0] ?? []).map((cell, cellIndex) => <th key={cellIndex} scope="col">{cell}</th>)}</tr></thead>
                    <tbody>{block.rows.slice(1).map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              );
            })}
          </article>
          <aside className="article-side">
            <p>{t("Artikelämne", "Article topic")}</p>
            <span>{category}</span>
            <span>{subcategory}</span>
          </aside>
        </div>
      </main>
    </>
  );
}
