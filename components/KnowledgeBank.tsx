"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { useLanguage } from "@/components/LanguageProvider";
import {
  getKnowledgeCategoryLabel,
  getKnowledgeSubcategoryLabel,
  getKnowledgeTaxonomy,
  knowledgeTaxonomy,
} from "@/data/knowledge-taxonomy";
import { localizeArticleCategory } from "@/data/localization";
import type {
  ArticlePreview,
  KnowledgeCategoryId,
  KnowledgeSubcategoryId,
} from "@/data/types";

const PAGE_SIZE = 24;

type KnowledgeFilters = {
  category: KnowledgeCategoryId | "";
  subcategory: KnowledgeSubcategoryId | "";
  query: string;
};

const categoryIds = new Set(knowledgeTaxonomy.map((category) => category.id));
const subcategoryToCategory = new Map(
  knowledgeTaxonomy.flatMap((category) =>
    category.subcategories.map((subcategory) => [subcategory.id, category.id] as const),
  ),
);

function isKnowledgeCategoryId(value: string | null): value is KnowledgeCategoryId {
  return Boolean(value) && categoryIds.has(value as KnowledgeCategoryId);
}

function isKnowledgeSubcategoryId(value: string | null): value is KnowledgeSubcategoryId {
  return Boolean(value) && subcategoryToCategory.has(value as KnowledgeSubcategoryId);
}

function filtersFromParams(params: URLSearchParams): KnowledgeFilters {
  const candidateCategory = params.get("kategori");
  const candidateSubcategory = params.get("underkategori");
  const subcategory = isKnowledgeSubcategoryId(candidateSubcategory)
    ? candidateSubcategory
    : "";
  const category = isKnowledgeCategoryId(candidateCategory)
    ? candidateCategory
    : subcategory
      ? subcategoryToCategory.get(subcategory) ?? ""
      : "";

  return {
    category,
    subcategory,
    query: params.get("q") ?? "",
  };
}

function normalizeSearch(value: string) {
  return value
    .toLocaleLowerCase("sv-SE")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function KnowledgeBank({ articles }: { articles: ArticlePreview[] }) {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<KnowledgeFilters>(() =>
    filtersFromParams(new URLSearchParams(searchParams.toString())),
  );
  const [expandedCategory, setExpandedCategory] = useState<KnowledgeCategoryId | null>(
    filters.category || "bookkeeping",
  );
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const localizedTaxonomy = useMemo(() => getKnowledgeTaxonomy(locale), [locale]);

  useEffect(() => {
    const next = filtersFromParams(new URLSearchParams(searchParams.toString()));
    setFilters(next);
    if (next.category) setExpandedCategory(next.category);
  }, [searchParams]);

  const apply = (next: KnowledgeFilters) => {
    setFilters(next);

    const params = new URLSearchParams();
    if (next.category) params.set("kategori", next.category);
    if (next.subcategory) params.set("underkategori", next.subcategory);
    if (next.query) params.set("q", next.query);

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const searchMatches = useMemo(() => {
    const normalizedQuery = normalizeSearch(filters.query.trim());

    return articles.filter((article) => {
      if (!normalizedQuery) return true;
      const taxonomy = [
        article.knowledgeCategory
          ? getKnowledgeCategoryLabel(article.knowledgeCategory, locale)
          : "",
        article.knowledgeSubcategory
          ? getKnowledgeSubcategoryLabel(article.knowledgeSubcategory, locale)
          : "",
      ].join(" ");
      const searchable = normalizeSearch(
        `${article.title} ${article.excerpt} ${localizeArticleCategory(article.category, locale)} ${taxonomy}`,
      );
      return searchable.includes(normalizedQuery);
    });
  }, [articles, filters.query, locale]);

  const filtered = useMemo(
    () =>
      searchMatches.filter((article) => {
        const matchesCategory =
          !filters.category || article.knowledgeCategory === filters.category;
        const matchesSubcategory =
          !filters.subcategory ||
          article.knowledgeSubcategory === filters.subcategory;
        return matchesCategory && matchesSubcategory;
      }),
    [filters.category, filters.subcategory, searchMatches],
  );

  const categoryCounts = useMemo(
    () =>
      new Map(
        localizedTaxonomy.map((category) => [
          category.id,
          searchMatches.filter((article) => article.knowledgeCategory === category.id)
            .length,
        ]),
      ),
    [localizedTaxonomy, searchMatches],
  );

  const subcategoryCounts = useMemo(
    () =>
      new Map(
        localizedTaxonomy.flatMap((category) =>
          category.subcategories.map((subcategory) => [
            subcategory.id,
            searchMatches.filter(
              (article) => article.knowledgeSubcategory === subcategory.id,
            ).length,
          ]),
        ),
      ),
    [localizedTaxonomy, searchMatches],
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters.category, filters.subcategory, filters.query]);

  const visibleArticles = filtered.slice(0, visibleCount);
  const remaining = Math.max(filtered.length - visibleArticles.length, 0);
  const hasActiveFilters = Boolean(
    filters.category || filters.subcategory || filters.query,
  );
  const selectedLabel = filters.subcategory
      ? `${getKnowledgeCategoryLabel(
        filters.category as KnowledgeCategoryId,
        locale,
      )} / ${getKnowledgeSubcategoryLabel(filters.subcategory, locale)}`
    : filters.category
      ? getKnowledgeCategoryLabel(filters.category, locale)
      : t("Alla ämnen", "All topics");

  const selectCategory = (category: KnowledgeCategoryId) => {
    setExpandedCategory((current) => (current === category ? null : category));
    apply({ ...filters, category, subcategory: "" });
  };

  const selectSubcategory = (
    category: KnowledgeCategoryId,
    subcategory: KnowledgeSubcategoryId,
  ) => {
    setExpandedCategory(category);
    apply({ ...filters, category, subcategory });
  };

  return (
    <div className="knowledge-layout">
      <aside className="knowledge-sidebar" aria-label={t("Artikelkategorier", "Article categories")}>
        <div className="knowledge-sidebar-heading">
          <p className="eyebrow">{t("Bläddra ämnen", "Browse topics")}</p>
          <h2>{t("Kategorier", "Categories")}</h2>
        </div>

        <nav className="knowledge-category-nav" aria-label={t("Kunskapsbankens kategorier", "Knowledge-bank categories")}>
          <button
            type="button"
            className={!filters.category ? "knowledge-all active" : "knowledge-all"}
            aria-pressed={!filters.category}
            onClick={() => {
              setExpandedCategory(null);
              apply({ ...filters, category: "", subcategory: "" });
            }}
          >
            <span>{t("Alla guider", "All guides")}</span>
            <span aria-hidden="true">{searchMatches.length}</span>
          </button>

          {localizedTaxonomy.map((category) => {
            const isExpanded = expandedCategory === category.id;
            const isSelected = filters.category === category.id;

            return (
              <div className="knowledge-category-group" key={category.id}>
                <button
                  type="button"
                  className={isSelected ? "knowledge-category-button active" : "knowledge-category-button"}
                  aria-expanded={isExpanded}
                  aria-pressed={isSelected}
                  onClick={() => selectCategory(category.id)}
                >
                  <span>
                    <strong>{category.label}</strong>
                    <small>{category.description}</small>
                  </span>
                  <span className="knowledge-category-meta">
                    <span>{categoryCounts.get(category.id) ?? 0}</span>
                    <span aria-hidden="true">{isExpanded ? "−" : "+"}</span>
                  </span>
                </button>

                {isExpanded ? (
                  <div
                    className="knowledge-subcategory-list"
                    role="group"
                    aria-label={t(`Underkategorier inom ${category.label}`, `Subcategories in ${category.label}`)}
                  >
                    {category.subcategories.map((subcategory) => {
                      const isActive = filters.subcategory === subcategory.id;
                      return (
                        <button
                          type="button"
                          className={isActive ? "active" : ""}
                          aria-pressed={isActive}
                          key={subcategory.id}
                          onClick={() => selectSubcategory(category.id, subcategory.id)}
                        >
                          <span>{subcategory.label}</span>
                          <span aria-hidden="true">
                            {subcategoryCounts.get(subcategory.id) ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        {hasActiveFilters ? (
          <button
            type="button"
            className="knowledge-clear"
            onClick={() => {
              setExpandedCategory(null);
              apply({ category: "", subcategory: "", query: "" });
            }}
          >
            {t("Rensa filter", "Clear filters")}
          </button>
        ) : null}
      </aside>

      <div className="knowledge-results">
        <div className="knowledge-toolbar">
          <div>
            <p className="eyebrow">{t("Valt ämne", "Selected topic")}</p>
            <p className="knowledge-selection">{selectedLabel}</p>
          </div>
          <label className="knowledge-search">
            <span>{t("Sök bland guiderna", "Search the guides")}</span>
            <input
              type="search"
              value={filters.query}
              onChange={(event) => apply({ ...filters, query: event.target.value })}
              placeholder={t("Exempel: moms, avskrivning eller budget", "For example: VAT, depreciation or budget")}
            />
          </label>
        </div>

        <p className="knowledge-result-count" role="status">
          {t(
            `Visar ${visibleArticles.length} av ${filtered.length} guider inom ${selectedLabel}.`,
            `Showing ${visibleArticles.length} of ${filtered.length} guides in ${selectedLabel}.`,
          )}
        </p>

        {visibleArticles.length ? (
          <div className="article-grid">
            {visibleArticles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        ) : (
          <div className="knowledge-empty">
            <h2>{t("Inga guider matchar urvalet", "No guides match your selection")}</h2>
            <p>{t("Prova ett bredare sökord eller rensa filtreringen för att se fler artiklar.", "Try a broader search term or clear the filters to see more articles.")}</p>
          </div>
        )}

        {remaining > 0 ? (
          <div className="knowledge-load-more">
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              {t(`Visa 24 till (${remaining} kvar)`, `Show 24 more (${remaining} remaining)`)}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
