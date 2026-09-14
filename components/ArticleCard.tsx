"use client";

import Link from "next/link";
import type { ArticlePreview } from "@/data/types";
import { useLanguage } from "@/components/LanguageProvider";
import { localizeArticleCategory } from "@/data/localization";

const tones: Record<ArticlePreview["visual"]["tone"], string> = {
  mint: "linear-gradient(135deg, #c5eadb, #e8f8f0 48%, #d3e9f5)",
  violet: "linear-gradient(135deg, #d5cff6, #eef0ff 48%, #f2dcb9)",
  amber: "linear-gradient(135deg, #f1d19d, #fcf2dd 48%, #d8eafa)",
  sky: "linear-gradient(135deg, #c4e7f5, #edf9fd 48%, #d7d7f2)",
  rose: "linear-gradient(135deg, #f1cbd4, #ffeff1 48%, #d6e9ef)",
};

export function ArticleCard({ article }: { article: ArticlePreview }) {
  const { locale, t } = useLanguage();
  return (
    <Link href={`/kunskapsbanken/${article.slug}`} className="article-card">
      <div className="article-image" style={{ background: tones[article.visual.tone] }} aria-label={article.visual.alt} role="img" />
      <div className="article-card-body">
        <span className="article-category">{localizeArticleCategory(article.category, locale)}</span>
        <h2>{article.title}</h2>
        <p>{article.excerpt}</p>
        <span className="text-link">{t("Läs artikeln", "Read article")} →</span>
      </div>
    </Link>
  );
}
