import articleData from "./knowledge-articles.json";
import englishArticleData from "./knowledge-articles.en.json";
import articleIndexData from "./knowledge-article-index.json";
import englishArticleIndexData from "./knowledge-article-index.en.json";
import type { Locale } from "@/lib/i18n";

export type KnowledgeBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "image"; src: string };

export interface KnowledgeArticleIndexItem {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  subcategory: string;
  order: number;
}

export interface KnowledgeArticle extends KnowledgeArticleIndexItem {
  blocks: KnowledgeBlock[];
}

export const knowledgeArticleIndex = articleIndexData as KnowledgeArticleIndexItem[];
const englishKnowledgeArticleIndex = englishArticleIndexData as KnowledgeArticleIndexItem[];
const swedishArticlesBySlug = new Map((articleData as KnowledgeArticle[]).map((article) => [article.slug, article]));
const englishArticlesBySlug = new Map((englishArticleData as KnowledgeArticle[]).map((article) => [article.slug, article]));

export function getKnowledgeArticleIndex(locale: Locale): KnowledgeArticleIndexItem[] {
  return locale === "en" ? englishKnowledgeArticleIndex : knowledgeArticleIndex;
}

export function getKnowledgeArticle(slug: string, locale: Locale): KnowledgeArticle | undefined {
  return locale === "en" ? englishArticlesBySlug.get(slug) : swedishArticlesBySlug.get(slug);
}

export const knowledgeArticleCount = knowledgeArticleIndex.length;
