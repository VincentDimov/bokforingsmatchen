"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AgencyCard } from "@/components/AgencyCard";
import { cities, popularCities } from "@/data/cities";
import { filterAgencies } from "@/data/agencies";
import { services } from "@/data/services";
import type { AgencyFilters, ServiceId } from "@/data/types";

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

export function SearchDirectory() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<DirectoryState>(() => stateFromParams(new URLSearchParams(searchParams.toString())));
  const [sort, setSort] = useState("recommended");

  useEffect(() => {
    setFilters(stateFromParams(new URLSearchParams(searchParams.toString())));
  }, [searchParams]);

  const results = useMemo(() => {
    const filtered = filterAgencies(filters);
    return [...filtered].sort((a, b) => {
      if (sort === "price") return a.priceFrom - b.priceFrom;
      if (sort === "rating") return b.rating - a.rating;
      return Number(b.featured) - Number(a.featured) || b.rating - a.rating;
    });
  }, [filters, sort]);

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
      <aside className="filter-card" aria-label="Filtrera byråer">
        <h2>Filtrera resultat</h2>
        <div className="filter-group">
          <label htmlFor="agency-search">Sök byrå eller inriktning</label>
          <input
            id="agency-search"
            type="search"
            value={filters.query}
            onChange={(event) => setFilter("query", event.target.value)}
            placeholder="Exempel: e-handel"
          />
        </div>
        <div className="filter-group">
          <label htmlFor="city-filter">Ort</label>
          <select id="city-filter" value={filters.city} onChange={(event) => setFilter("city", event.target.value as DirectoryState["city"])}>
            <option value="">Alla orter</option>
            {cities.map((city) => <option key={city.slug} value={city.slug}>{city.name}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="service-filter">Tjänst</label>
          <select id="service-filter" value={filters.service} onChange={(event) => setFilter("service", event.target.value as DirectoryState["service"])}>
            <option value="">Alla tjänster</option>
            {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="language-filter">Språk</label>
          <select id="language-filter" value={filters.language} onChange={(event) => setFilter("language", event.target.value)}>
            <option value="">Alla språk</option>
            {languages.map((language) => <option key={language} value={language}>{language}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <span className="field-label">Kvalitet och pris</span>
          <label className="checkbox-label"><input type="checkbox" checked={filters.verifiedOnly} onChange={(event) => setFilter("verifiedOnly", event.target.checked)} />Verifierade byråer</label>
          <label className="checkbox-label"><input type="checkbox" checked={filters.certifiedOnly} onChange={(event) => setFilter("certifiedOnly", event.target.checked)} />Auktoriserade byråer</label>
          <label className="checkbox-label"><input type="checkbox" checked={filters.fixedPriceOnly} onChange={(event) => setFilter("fixedPriceOnly", event.target.checked)} />Erbjuder fast pris</label>
        </div>
        <button type="button" onClick={() => apply(cleanState)}>Rensa alla filter</button>
      </aside>
      <div>
        <div className="directory-results-header">
          <div>
            <h2>Redovisningsbyråer för dig</h2>
            <p aria-live="polite">{results.length} {results.length === 1 ? "byrå hittad" : "byråer hittade"}</p>
          </div>
          <label>
            <span className="visually-hidden">Sortera resultat</span>
            <select className="sort-select" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="recommended">Rekommenderade först</option>
              <option value="rating">Högst betyg först</option>
              <option value="price">Lägst pris först</option>
            </select>
          </label>
        </div>
        <div className="directory-results">
          {results.length > 0 ? results.map((agency) => <AgencyCard key={agency.id} agency={agency} />) : (
            <div className="empty-state">
              <h3>Inga träffar ännu</h3>
              <p>Prova att ta bort ett filter eller sök på en annan ort eller tjänst.</p>
            </div>
          )}
        </div>
        <div className="popular-cities">
          <h3>Populära städer</h3>
          <div className="city-pills">
            {popularCities.map((city) => (
              <button type="button" key={city.slug} onClick={() => apply({ ...filters, city: city.slug })}>{city.name}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
