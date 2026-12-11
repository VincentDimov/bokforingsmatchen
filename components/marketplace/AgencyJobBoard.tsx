"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { AgencyShell } from "@/components/marketplace/AgencyShell";
import { cities, getCityBySlug } from "@/data/cities";
import { localizeCity, localizeService } from "@/data/localization";
import { budgetOptions, budgetPeriodOptions, optionLabel } from "@/data/marketplace-options";
import { allServices, getServiceById } from "@/data/services";
import type { Agency, CitySlug, ServiceId } from "@/data/types";
import { formatDate, jobCityName, jobDescription, jobTitle } from "@/lib/marketplace/display";
import { useMarketplaceData } from "@/lib/marketplace/hooks";
import { activeQuotes, filterJobs, isNewJob, jobMatchesWatch, jobSize } from "@/lib/marketplace/logic";
import { getSnapshot, markJobsSeen, updateAgencyAccount } from "@/lib/marketplace/store";
import type { JobFilters } from "@/lib/marketplace/types";

const emptyFilters: JobFilters = { city: "", service: "", size: "", budget: "", published: "", watchedOnly: false, hideQuoted: false, query: "" };

function JobBoard({ agency }: { agency: Agency }) {
  const { locale, t } = useLanguage();
  const id = useId();
  const [filters, setFilters] = useState<JobFilters>(emptyFilters);
  const [saved, setSaved] = useState("");
  const { data } = useMarketplaceData(async () => {
    const state = await getSnapshot();
    const account = state.accounts.find((candidate) => candidate.agencyId === agency.id) ?? { watchCities: [], watchServices: [] };
    return { jobs: state.jobs, quotes: state.quotes, account };
  }, [agency.id]);

  useEffect(() => { void markJobsSeen(agency.id); }, [agency.id]);

  const set = <K extends keyof JobFilters>(key: K, value: JobFilters[K]) => { setFilters((current) => ({ ...current, [key]: value })); setSaved(""); };
  const cityName = (slug: string) => { const city = getCityBySlug(slug); return city ? localizeCity(city, locale).name : slug; };
  const serviceName = (serviceId: string) => { const service = getServiceById(serviceId); return service ? localizeService(service, locale).name : serviceId; };

  const saveWatch = async () => {
    if (!data) return;
    const watchCities = filters.city ? Array.from(new Set<CitySlug>([...data.account.watchCities, filters.city as CitySlug])) : data.account.watchCities;
    const watchServices = filters.service ? Array.from(new Set<ServiceId>([...data.account.watchServices, filters.service as ServiceId])) : data.account.watchServices;
    await updateAgencyAccount(agency.id, { watchCities, watchServices });
    setSaved(t("Bevakningen är sparad.", "The watch has been saved."));
  };
  const removeWatch = async (kind: "city" | "service", value: string) => {
    if (!data) return;
    await updateAgencyAccount(agency.id, kind === "city"
      ? { watchCities: data.account.watchCities.filter((item) => item !== value) }
      : { watchServices: data.account.watchServices.filter((item) => item !== value) });
  };

  const jobs = data ? filterJobs(data.jobs, filters, { quotes: data.quotes, agencyId: agency.id, account: data.account }).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];
  const hasWatches = Boolean(data && (data.account.watchCities.length || data.account.watchServices.length));

  return (
    <div className="board-layout">
      <aside className="filter-card" aria-labelledby={`${id}-filter-heading`}>
        <h2 id={`${id}-filter-heading`}>{t("Filtrera uppdrag", "Filter assignments")}</h2>
        <div className="filter-group"><label htmlFor="job-query">{t("Sök", "Search")}</label><input id="job-query" type="search" value={filters.query} onChange={(event) => set("query", event.target.value)} placeholder={t("Rubrik eller referens", "Title or reference")} /></div>
        <div className="filter-group"><label htmlFor="job-city-filter">{t("Ort", "City")}</label><select id="job-city-filter" value={filters.city} onChange={(event) => set("city", event.target.value)}><option value="">{t("Alla orter", "All cities")}</option>{cities.map((city) => <option key={city.slug} value={city.slug}>{localizeCity(city, locale).name}</option>)}</select></div>
        <div className="filter-group"><label htmlFor="job-service-filter">{t("Tjänst", "Service")}</label><select id="job-service-filter" value={filters.service} onChange={(event) => set("service", event.target.value)}><option value="">{t("Alla tjänster", "All services")}</option>{allServices.map((service) => <option key={service.id} value={service.id}>{localizeService(service, locale).name}</option>)}</select></div>
        <div className="filter-group"><label htmlFor="job-size-filter">{t("Storlek", "Size")}</label><select id="job-size-filter" value={filters.size} onChange={(event) => set("size", event.target.value as JobFilters["size"])}><option value="">{t("Alla storlekar", "All sizes")}</option><option value="small">{t("Litet uppdrag", "Small")}</option><option value="medium">{t("Medelstort uppdrag", "Medium")}</option><option value="large">{t("Stort uppdrag", "Large")}</option></select></div>
        <div className="filter-group"><label htmlFor="job-budget-filter">{t("Budget", "Budget")}</label><select id="job-budget-filter" value={filters.budget} onChange={(event) => set("budget", event.target.value as JobFilters["budget"])}><option value="">{t("Alla", "All")}</option><option value="with-budget">{t("Med angiven budget", "With a stated budget")}</option>{budgetOptions.filter((option) => option.value !== "unspecified").map((option) => <option key={option.value} value={option.value}>{option.label[locale]}</option>)}</select></div>
        <div className="filter-group"><label htmlFor="job-published-filter">{t("Publicerad", "Published")}</label><select id="job-published-filter" value={filters.published} onChange={(event) => set("published", event.target.value as JobFilters["published"])}><option value="">{t("När som helst", "Any time")}</option><option value="24h">{t("Senaste dygnet", "Last 24 hours")}</option><option value="7d">{t("Senaste veckan", "Last week")}</option><option value="30d">{t("Senaste 30 dagarna", "Last 30 days")}</option></select></div>
        <div className="filter-group">
          <label className="checkbox-label"><input type="checkbox" checked={Boolean(filters.watchedOnly)} onChange={(event) => set("watchedOnly", event.target.checked)} />{t("Bara mina bevakningar", "Only my watches")}</label>
          <label className="checkbox-label"><input type="checkbox" checked={Boolean(filters.hideQuoted)} onChange={(event) => set("hideQuoted", event.target.checked)} />{t("Dölj uppdrag jag har offererat", "Hide assignments I have quoted")}</label>
        </div>
        <button type="button" onClick={() => setFilters(emptyFilters)}>{t("Rensa filter", "Clear filters")}</button>
        <div className="watch-box">
          <h3>{t("Bevakningar", "Watches")}</h3>
          {hasWatches ? (
            <ul className="watch-list">
              {data?.account.watchCities.map((slug) => <li key={slug}>{cityName(slug)} <button type="button" className="text-button" aria-label={t(`Ta bort bevakning ${cityName(slug)}`, `Remove watch ${cityName(slug)}`)} onClick={() => removeWatch("city", slug)}>×</button></li>)}
              {data?.account.watchServices.map((service) => <li key={service}>{serviceName(service)} <button type="button" className="text-button" aria-label={t(`Ta bort bevakning ${serviceName(service)}`, `Remove watch ${serviceName(service)}`)} onClick={() => removeWatch("service", service)}>×</button></li>)}
            </ul>
          ) : <p>{t("Inga bevakningar ännu. Välj ort och/eller tjänst och spara.", "No watches yet. Choose a city and/or service and save.")}</p>}
          <button type="button" className="button button-outline" disabled={!filters.city && !filters.service} onClick={saveWatch}>{t("Spara ort och tjänst som bevakning", "Save city and service as a watch")}</button>
          <p className="data-controls-status" role="status">{saved}</p>
        </div>
      </aside>
      <div className="board-results">
        <div className="directory-results-header">
          <div>
            <h2>{t("Öppna uppdrag", "Open assignments")}</h2>
            <p aria-live="polite" data-testid="job-count">{data ? (jobs.length === 1 ? t("1 uppdrag matchar", "1 assignment matches") : t(`${jobs.length} uppdrag matchar`, `${jobs.length} assignments match`)) : t("Laddar…", "Loading…")}</p>
          </div>
        </div>
        {data && jobs.length === 0 && (
          <div className="empty-state"><h3>{t("Inga uppdrag matchar filtren", "No assignments match the filters")}</h3><p>{t("Prova att rensa ett filter eller välj en annan ort.", "Try clearing a filter or choosing another city.")}</p></div>
        )}
        <ul className="job-list" aria-label={t("Öppna uppdrag", "Open assignments")}>
          {data && jobs.map((job) => {
            const count = activeQuotes(data.quotes.filter((quote) => quote.jobId === job.id)).length;
            const mine = data.quotes.some((quote) => quote.jobId === job.id && quote.agencyId === agency.id && quote.status !== "withdrawn");
            const full = count >= job.maxQuotes;
            const sizeLabel = { small: t("Litet", "Small"), medium: t("Medelstort", "Medium"), large: t("Stort", "Large") }[jobSize(job)];
            return (
              <li key={job.id} className="job-card" data-testid="agency-job">
                <div className="job-card-main">
                  <p className="job-card-meta">{job.reference} · {jobCityName(job, locale) || t("Ort ej angiven", "City not given")} · {t("Publicerat", "Published")} {formatDate(job.createdAt, locale)}</p>
                  <h3><Link href={`/byra/uppdrag/${job.id}`}>{jobTitle(job, locale)}</Link></h3>
                  <p className="job-card-desc">{jobDescription(job, locale).slice(0, 160)}{jobDescription(job, locale).length > 160 ? "…" : ""}</p>
                  <div className="job-card-badges">
                    {isNewJob(job) && <span className="badge new-badge">{t("Ny", "New")}</span>}
                    <span className={full ? "badge full-badge" : "badge soft"}>{t(`${count} av ${job.maxQuotes} offerter`, `${count} of ${job.maxQuotes} quotes`)}</span>
                    {mine && <span className="badge">✓ {t("Du har lämnat offert", "You have quoted")}</span>}
                    {job.preferredAgencySlug === agency.slug && <span className="badge new-badge">{t("Köparen önskar er byrå", "The buyer asked for your firm")}</span>}
                    {data.account && hasWatches && jobMatchesWatch(job, data.account) && <span className="badge soft">{t("Matchar bevakning", "Matches a watch")}</span>}
                    <span className="badge soft">{sizeLabel}</span>
                    {job.budget !== "unspecified" && <span className="badge soft">{optionLabel(budgetOptions, job.budget, locale)} {optionLabel(budgetPeriodOptions, job.budgetPeriod, locale)}</span>}
                  </div>
                </div>
                <Link className="button button-outline" href={`/byra/uppdrag/${job.id}`} aria-label={t(`Visa uppdraget ${jobTitle(job, locale)}`, `View the assignment ${jobTitle(job, locale)}`)}>{mine || full ? t("Visa", "View") : t("Lämna offert", "Send quote")}</Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function AgencyJobBoard() {
  return <AgencyShell>{(agency) => <JobBoard agency={agency} />}</AgencyShell>;
}
