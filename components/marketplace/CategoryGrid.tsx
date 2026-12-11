"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { marketplaceCategories } from "@/data/marketplace-categories";

/** Cards linking to every assignment category, optionally for one city. */
export function CategoryGrid({ citySlug, cityName, exclude }: { citySlug?: string; cityName?: string; exclude?: string }) {
  const { locale, t } = useLanguage();
  return (
    <ul className="category-grid">
      {marketplaceCategories.filter((category) => category.slug !== exclude).map((category) => {
        const href = citySlug ? `/uppdrag/${category.slug}/${citySlug}` : `/uppdrag/${category.slug}`;
        const name = category.name[locale];
        return (
          <li key={category.slug}>
            <Link className="category-card" href={href}>
              <span className="category-icon" aria-hidden="true">{category.icon}</span>
              <span className="category-card-text">
                <strong>{cityName ? t(`${name} i ${cityName}`, `${name} in ${cityName}`) : name}</strong>
                <span>{category.priceExamples[0]?.price[locale]}</span>
              </span>
              <span className="category-arrow" aria-hidden="true">→</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
