"use client";

import { useEffect, useMemo, useState } from "react";
import { ArticleCard } from "@/components/ArticleCard";
import type { ArticleCategory, ArticlePreview } from "@/data/types";

const categories: (ArticleCategory | "Alla")[] = [
  "Alla",
  "Bokföring",
  "Skatt & moms",
  "Lön",
  "Företagande",
  "Redovisningstips",
];

const PAGE_SIZE = 24;

function normalizeSearch(value: string) {
  return value
    .toLocaleLowerCase("sv-SE")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function KnowledgeBank({ articles }: { articles: ArticlePreview[] }) {
  const [category, setCategory] = useState<ArticleCategory | "Alla">("Alla");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const normalizedQuery = normalizeSearch(query.trim());

    return articles.filter((article) => {
      const matchesCategory = category === "Alla" || article.category === category;
      const searchable = normalizeSearch(
        `${article.title} ${article.excerpt} ${article.category}`,
      );
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [articles, category, query]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, query]);

  const visibleArticles = filtered.slice(0, visibleCount);
  const remaining = Math.max(filtered.length - visibleArticles.length, 0);

  return (
    <>
      <div className="knowledge-toolbar">
        <div className="city-pills" role="group" aria-label="Filtrera artiklar efter ämne">
          {categories.map((item) => (
            <button
              type="button"
              className={category === item ? "active" : ""}
              key={item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="knowledge-search">
          <span>Sök bland guiderna</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Exempel: moms, avskrivning eller budget"
          />
        </label>
      </div>

      <p className="knowledge-result-count" role="status">
        Visar {visibleArticles.length} av {filtered.length} guider
        {category !== "Alla" ? ` inom ${category.toLocaleLowerCase("sv-SE")}` : ""}.
      </p>

      {visibleArticles.length ? (
        <div className="article-grid">
          {visibleArticles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="knowledge-empty">
          <h2>Inga guider matchar sökningen</h2>
          <p>Prova ett bredare ord eller välj ”Alla” för att se hela ämneskatalogen.</p>
        </div>
      )}

      {remaining > 0 ? (
        <div className="knowledge-load-more">
          <button
            type="button"
            className="button button-secondary"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          >
            Visa 24 till ({remaining} kvar)
          </button>
        </div>
      ) : null}
    </>
  );
}
