"use client";

import { useId } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { cities } from "@/data/cities";
import { localizeCity } from "@/data/localization";
import { marketplaceCategories } from "@/data/marketplace-categories";

/**
 * A plain GET form into the quote flow. It works without JavaScript and
 * pre-fills `/fa-offert` through the existing `tjanst` and `ort` parameters.
 */
export function CategoryStartForm({ defaultService = "", defaultCity = "", compact = false }: { defaultService?: string; defaultCity?: string; compact?: boolean }) {
  const { locale, t } = useLanguage();
  const id = useId();
  return (
    <form className={compact ? "category-start compact" : "category-start"} action="/fa-offert" method="get" aria-label={t("Starta en offertförfrågan", "Start a quote request")}>
      <div className="category-start-field">
        <label htmlFor={`${id}-service`}>{t("Vad behöver du hjälp med?", "What do you need help with?")}</label>
        <select id={`${id}-service`} name="tjanst" defaultValue={defaultService}>
          <option value="">{t("Välj ekonomitjänst", "Choose a finance service")}</option>
          {marketplaceCategories.map((category) => <option key={category.slug} value={category.serviceId}>{category.name[locale]}</option>)}
        </select>
      </div>
      <div className="category-start-field">
        <label htmlFor={`${id}-city`}>{t("Var finns företaget?", "Where is the business?")}</label>
        <select id={`${id}-city`} name="ort" defaultValue={defaultCity}>
          <option value="">{t("Välj ort (valfritt)", "Choose a city (optional)")}</option>
          {cities.map((city) => <option key={city.slug} value={city.slug}>{localizeCity(city, locale).name}</option>)}
        </select>
      </div>
      <button className="button button-orange" type="submit">{t("Beskriv ditt uppdrag", "Describe your assignment")}</button>
    </form>
  );
}
