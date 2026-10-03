import Link from "next/link";
import type { KnowledgeArticleIndexItem } from "@/data/knowledge-articles";
import { categoryLabel } from "@/data/knowledge-taxonomy";
import type { Locale } from "@/lib/i18n";

interface KnowledgeArticleCardProps {
  article: KnowledgeArticleIndexItem;
  locale: Locale;
}

export function KnowledgeArticleCard({ article, locale }: KnowledgeArticleCardProps) {
  return (
    <article className="article-card">
      <div className="article-image" aria-hidden="true" />
      <div className="article-card-body">
        <p className="article-category">{categoryLabel(article.category, locale)}</p>
        <h2><Link href={`/kunskapsbanken/${article.slug}`}>{article.title}</Link></h2>
        {article.excerpt ? <p>{article.excerpt}</p> : null}
        <Link className="text-link" href={`/kunskapsbanken/${article.slug}`}>
          {locale === "en" ? "Read article" : "Läs artikel"}
        </Link>
      </div>
    </article>
  );
}
