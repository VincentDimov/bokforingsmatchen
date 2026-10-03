"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { KnowledgeArticleIndexItem } from "@/data/knowledge-articles";
import type { Locale } from "@/lib/i18n";
import { KnowledgeArticleCard } from "./KnowledgeArticleCard";

interface TaxonomyItem {
  id: string;
  label: string;
  description: string;
  subcategories: Array<{ id: string; label: string }>;
}

interface KnowledgeBankProps {
  articles: KnowledgeArticleIndexItem[];
  locale: Locale;
  taxonomy: TaxonomyItem[];
}

const PAGE_SIZE = 24;

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("sv");
}

export function KnowledgeBank({ articles, locale, taxonomy }: KnowledgeBankProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const category = searchParams.get("kategori") ?? "";
  const subcategory = searchParams.get("underkategori") ?? "";
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [expandedCategory, setExpandedCategory] = useState(category || taxonomy[0]?.id || "");

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of articles) counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    return counts;
  }, [articles]);

  const subcategoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of articles) counts.set(`${article.category}:${article.subcategory}`, (counts.get(`${article.category}:${article.subcategory}`) ?? 0) + 1);
    return counts;
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const normalizedQuery = normalize(query.trim());
    return articles.filter((article) => {
      if (category && article.category !== category) return false;
      if (subcategory && article.subcategory !== subcategory) return false;
      if (!normalizedQuery) return true;
      return normalize(`${article.title} ${article.excerpt}`).includes(normalizedQuery);
    });
  }, [articles, category, query, subcategory]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, query, subcategory]);

  function setFilters(nextCategory = "", nextSubcategory = "") {
    const params = new URLSearchParams(searchParams.toString());
    if (nextCategory) params.set("kategori", nextCategory);
    else params.delete("kategori");
    if (nextSubcategory) params.set("underkategori", nextSubcategory);
    else params.delete("underkategori");
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }

  const selectedCategory = taxonomy.find((item) => item.id === category);
  const selectedSubcategory = selectedCategory?.subcategories.find((item) => item.id === subcategory);
  const selectionLabel = selectedSubcategory
    ? `${selectedCategory?.label} / ${selectedSubcategory.label}`
    : selectedCategory?.label ?? (locale === "en" ? "All topics" : "Alla ämnen");

  return (
    <div className="knowledge-layout">
      <aside className="knowledge-sidebar">
        <div className="knowledge-sidebar-heading">
          <p className="eyebrow">{locale === "en" ? "Browse" : "Bläddra"}</p>
          <h2>{locale === "en" ? "Categories" : "Kategorier"}</h2>
        </div>
        <nav className="knowledge-category-nav" aria-label={locale === "en" ? "Knowledge bank categories" : "Kunskapsbankens kategorier"}>
          <button className={`knowledge-all${!category ? " active" : ""}`} type="button" onClick={() => setFilters()}>
            <span>{locale === "en" ? "All articles" : "Alla artiklar"}</span>
            <span>{articles.length}</span>
          </button>
          {taxonomy.map((item) => {
            const isExpanded = expandedCategory === item.id;
            const count = categoryCounts.get(item.id) ?? 0;
            if (!count) return null;
            return (
              <div className="knowledge-category-group" key={item.id}>
                <button
                  className={`knowledge-category-button${category === item.id && !subcategory ? " active" : ""}`}
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => {
                    setExpandedCategory(item.id);
                    setFilters(item.id);
                  }}
                >
                  <span><strong>{item.label}</strong><small>{item.description}</small></span>
                  <span className="knowledge-category-meta"><span>{count}</span><span aria-hidden="true">{isExpanded ? "−" : "+"}</span></span>
                </button>
                {isExpanded ? (
                  <div className="knowledge-subcategory-list">
                    {item.subcategories.map((subitem) => {
                      const subcount = subcategoryCounts.get(`${item.id}:${subitem.id}`) ?? 0;
                      if (!subcount) return null;
                      return (
                        <button
                          className={subcategory === subitem.id ? "active" : ""}
                          type="button"
                          key={subitem.id}
                          onClick={() => setFilters(item.id, subitem.id)}
                        >
                          <span>{subitem.label}</span><span>{subcount}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
        {category || subcategory ? <button className="knowledge-clear" type="button" onClick={() => setFilters()}>{locale === "en" ? "Clear filters" : "Rensa filter"}</button> : null}
      </aside>

      <div className="knowledge-results">
        <div className="knowledge-toolbar">
          <div>
            <p className="eyebrow">{locale === "en" ? "Selected topic" : "Valt ämne"}</p>
            <p className="knowledge-selection" role="status">{selectionLabel}</p>
          </div>
          <label className="knowledge-search">
            <span>{locale === "en" ? "Search articles" : "Sök bland artiklarna"}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={locale === "en" ? "For example VAT, payroll or budget" : "Till exempel moms, lön eller budget"}
            />
          </label>
        </div>
        <p className="knowledge-result-count">
          {locale === "en" ? `${filteredArticles.length} articles` : `${filteredArticles.length} artiklar`}
        </p>
        {filteredArticles.length ? (
          <>
            <div className="article-grid">
              {filteredArticles.slice(0, visibleCount).map((article) => <KnowledgeArticleCard article={article} locale={locale} key={article.slug} />)}
            </div>
            {visibleCount < filteredArticles.length ? (
              <div className="knowledge-load-more">
                <button className="button button-outline" type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
                  {locale === "en" ? "Show more articles" : "Visa fler artiklar"}
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="knowledge-empty">
            <h2>{locale === "en" ? "No articles found" : "Inga artiklar hittades"}</h2>
            <p>{locale === "en" ? "Try another search or clear the filters." : "Prova en annan sökning eller rensa filtren."}</p>
          </div>
        )}
      </div>
    </div>
  );
}
