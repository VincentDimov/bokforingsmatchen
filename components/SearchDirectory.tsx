"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AgencyCard } from "@/components/AgencyCard";
import { cities, getCityBySlug, popularCities } from "@/data/cities";
import { filterAgencies } from "@/data/agencies";
import { services } from "@/data/services";
import type { AgencyFilters, ServiceId } from "@/data/types";
import { useLanguage } from "@/components/LanguageProvider";
import { localizeAgency, localizeCity, localizeService } from "@/data/localization";

const serviceAliases: Record<string, ServiceId> = {
  bokforing: "bookkeeping",
  bookkeeping: "bookkeeping",
  lon: "payroll",
  payroll: "payroll",
  bokslut: "annual-closing",
  "annual-closing": "annual-closing",
  deklaration: "tax-return",
  "tax-return": "tax-return",
  radgivning: "financial-advice",
  "financial-advice": "financial-advice",
  "starta-foretag": "company-formation",
  "company-formation": "company-formation",
};

type DirectoryState = Required<Pick<AgencyFilters, "query" | "city" | "service" | "language">> &
  Pick<AgencyFilters, "verifiedOnly" | "certifiedOnly" | "fixedPriceOnly">;

const cleanState: DirectoryState = {
  query: "",
  city: "",
  service: "",
  language: "",
  verifiedOnly: false,
  certifiedOnly: false,
  fixedPriceOnly: false,
};

function stateFromParams(params: URLSearchParams): DirectoryState {
  const service = params.get("tjanst") ?? params.get("service") ?? "";
  return {
    query: params.get("q") ?? "",
    city: params.get("ort") ?? params.get("city") ?? "",
    service: serviceAliases[service] ?? "",
    language: params.get("sprak") ?? params.get("language") ?? "",
    verifiedOnly: params.get("verifierad") === "1",
    certifiedOnly: params.get("certifierad") === "1",
    fixedPriceOnly: params.get("fastpris") === "1",
  };
}

const languages = ["Svenska", "English", "Arabiska", "Danska", "Finska", "Tyska", "Samiska"];
const englishLanguages: Record<string, string> = { Svenska: "Swedish", English: "English", Arabiska: "Arabic", Danska: "Danish", Finska: "Finnish", Tyska: "German", Samiska: "Sami" };
const normalizeSearch = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function SearchDirectory() {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<DirectoryState>(() => stateFromParams(new URLSearchParams(searchParams.toString())));
  const [sort, setSort] = useState("recommended");

  useEffect(() => {
    setFilters(stateFromParams(new URLSearchParams(searchParams.toString())));
  }, [searchParams]);

  const results = useMemo(() => {
    const query = normalizeSearch(filters.query.trim());
    const filtered = filterAgencies({ ...filters, query: "" }).filter((sourceAgency) => {
      if (!query) return true;
      const agency = localizeAgency(sourceAgency, locale);
      const city = getCityBySlug(agency.city);
      const serviceNames = services.filter((service) => agency.services.includes(service.id)).map((service) => localizeService(service, locale).name);
      return normalizeSearch([agency.name, agency.tagline, agency.description, ...agency.specialties, ...serviceNames, city ? localizeCity(city, locale).name : ""].join(" ")).includes(query);
    });
    return [...filtered].sort((a, b) => {
      if (sort === "price") return a.priceFrom - b.priceFrom;
      if (sort === "rating") return b.rating - a.rating;
      return Number(b.featured) - Number(a.featured) || b.rating - a.rating;
    });
  }, [filters, sort, locale]);

  const apply = (next: DirectoryState) => {
    setFilters(next);
    const params = new URLSearchParams();
    if (next.query) params.set("q", next.query);
    if (next.city) params.set("ort", next.city);
    if (next.service) params.set("tjanst", next.service);
    if (next.language) params.set("sprak", next.language);
    if (next.verifiedOnly) params.set("verifierad", "1");
    if (next.certifiedOnly) params.set("certifierad", "1");
    if (next.fixedPriceOnly) params.set("fastpris", "1");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const setFilter = <K extends keyof DirectoryState>(key: K, value: DirectoryState[K]) => {
    apply({ ...filters, [key]: value });
  };

  return (
    <div className="directory-layout">
      <aside className="filter-card" aria-label={t("Filtrera byråer", "Filter agencies")}>
        <h2>{t("Filtrera resultat", "Filter results")}</h2>
        <div className="filter-group">
          <label htmlFor="agency-search">{t("Sök byrå eller inriktning", "Search for an agency or specialty")}</label>
          <input
            id="agency-search"
            type="search"
            value={filters.query}
            onChange={(event) => setFilter("query", event.target.value)}
            placeholder={t("Exempel: e-handel", "Example: e-commerce")}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="city-filter">{t("Ort", "City")}</label>
          <select id="city-filter" value={filters.city} onChange={(event) => setFilter("city", event.target.value as DirectoryState["city"])}>
            <option value="">{t("Alla orter", "All cities")}</option>
            {cities.map((city) => <option key={city.slug} value={city.slug}>{localizeCity(city, locale).name}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="service-filter">{t("Tjänst", "Service")}</label>
          <select id="service-filter" value={filters.service} onChange={(event) => setFilter("service", event.target.value as DirectoryState["service"])}>
            <option value="">{t("Alla tjänster", "All services")}</option>
            {services.map((service) => <option key={service.id} value={service.id}>{localizeService(service, locale).name}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="language-filter">{t("Språk", "Language")}</label>
          <select id="language-filter" value={filters.language} onChange={(event) => setFilter("language", event.target.value)}>
            <option value="">{t("Alla språk", "All languages")}</option>
            {languages.map((language) => <option key={language} value={language}>{locale === "en" ? englishLanguages[language] : language}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <span className="field-label">{t("Kvalitet och pris", "Quality and pricing")}</span>
          <label className="checkbox-label"><input type="checkbox" checked={filters.verifiedOnly} onChange={(event) => setFilter("verifiedOnly", event.target.checked)} />{t("Verifierade byråer", "Verified agencies")}</label>
          <label className="checkbox-label"><input type="checkbox" checked={filters.certifiedOnly} onChange={(event) => setFilter("certifiedOnly", event.target.checked)} />{t("Auktoriserade byråer", "Certified agencies")}</label>
          <label className="checkbox-label"><input type="checkbox" checked={filters.fixedPriceOnly} onChange={(event) => setFilter("fixedPriceOnly", event.target.checked)} />{t("Erbjuder fast pris", "Offers fixed pricing")}</label>
        </div>
        <button type="button" onClick={() => apply(cleanState)}>{t("Rensa alla filter", "Clear all filters")}</button>
      </aside>
      <div>
        <div className="directory-results-header">
          <div>
            <h2>{t("Redovisningsbyråer för dig", "Accounting agencies for you")}</h2>
            <p aria-live="polite">{results.length} {results.length === 1 ? t("byrå hittad", "agency found") : t("byråer hittade", "agencies found")}</p>
          </div>
          <label>
            <span className="visually-hidden">{t("Sortera resultat", "Sort results")}</span>
            <select className="sort-select" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="recommended">{t("Rekommenderade först", "Recommended first")}</option>
              <option value="rating">{t("Högst betyg först", "Highest rated first")}</option>
              <option value="price">{t("Lägst pris först", "Lowest price first")}</option>
            </select>
          </label>
        </div>
        <QuoteRequestBanner city={filters.city} service={filters.service} />
        <div className="directory-results">
          {results.length > 0 ? results.map((agency) => <AgencyCard key={agency.id} agency={agency} />) : (
            <div className="empty-state">
              <h3>{t("Inga träffar ännu", "No matches yet")}</h3>
              <p>{t("Prova att ta bort ett filter eller sök på en annan ort eller tjänst.", "Try removing a filter or searching for a different city or service.")}</p>
            </div>
          )}
        </div>
        <div className="popular-cities">
          <h3>{t("Populära städer", "Popular cities")}</h3>
          <div className="city-pills">
            {popularCities.map((city) => (
              <button type="button" key={city.slug} onClick={() => apply({ ...filters, city: city.slug })}>{localizeCity(city, locale).name}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Prompts the visitor to let firms quote instead of contacting them one by one. */
function QuoteRequestBanner({ city, service }: { city: string; service: string }) {
  const { locale, t } = useLanguage();
  const rawCity = city ? getCityBySlug(city) : undefined;
  const cityName = rawCity ? localizeCity(rawCity, locale).name : "";
  const params = new URLSearchParams();
  if (service) params.set("tjanst", service);
  if (rawCity) params.set("ort", rawCity.slug);
  const query = params.toString();
  return (
    <div className="quote-banner">
      <p>{t("Spara tid: beskriv uppdraget en gång och låt upp till fem byråer lämna offert.", "Save time: describe the assignment once and let up to five firms send a quote.")}</p>
      <Link className="button button-orange" href={query ? `/fa-offert?${query}` : "/fa-offert"}>
        {cityName ? t(`Få offerter från byråer i ${cityName}`, `Get quotes from firms in ${cityName}`) : t("Få offerter från flera byråer", "Get quotes from several firms")}
      </Link>
    </div>
  );
}
