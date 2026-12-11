"use client";

import Link from "next/link";
import { getCityBySlug } from "@/data/cities";
import { getServiceById } from "@/data/services";
import type { Agency } from "@/data/types";
import { useLanguage } from "@/components/LanguageProvider";
import { localizeAgency, localizeCity, localizeService } from "@/data/localization";
import { localeTag } from "@/lib/i18n";
import { SaveAgencyButton } from "@/components/marketplace/SaveAgencyButton";

/** `preLocalized` skips translation for records that already hold display text. `showSave` adds the shortlist toggle. */
export function AgencyCard({ agency: sourceAgency, preLocalized = false, showSave = true }: { agency: Agency; preLocalized?: boolean; showSave?: boolean }) {
  const { locale, t } = useLanguage();
  const agency = preLocalized ? sourceAgency : localizeAgency(sourceAgency, locale);
  const sourceCity = getCityBySlug(agency.city);
  const city = sourceCity ? localizeCity(sourceCity, locale) : undefined;
  const visibleServices = agency.services.slice(0, 3)
    .map((serviceId) => { const service = getServiceById(serviceId); return service ? localizeService(service, locale).shortName : undefined; })
    .filter((service): service is string => Boolean(service));

  return (
    <div className="agency-card-shell">
    <Link href={`/foretag/${agency.slug}`} className="agency-card" aria-label={t(`Visa profil för ${agency.name}`, `View ${agency.name}'s profile`)}>
      <div className="agency-banner" style={{ background: `linear-gradient(135deg, ${agency.logoAccent}35, #e8f1fc 54%, #f8ddb2)` }}>
        <span className="agency-monogram" style={{ color: agency.logoAccent }}>{agency.logoInitials}</span>
      </div>
      <div className="agency-body">
        <div className="agency-badges">
          {agency.isVerified && <span className="badge">✓ {t("Verifierad", "Verified")}</span>}
          {agency.isCertified && <span className="badge soft">{t("Auktoriserad", "Certified")}</span>}
        </div>
        <h3>{agency.name}</h3>
        <p className="agency-location">
          {city?.name ?? agency.city} · {locale === "en"
            ? `From SEK ${agency.priceFrom.toLocaleString(localeTag(locale))}/month`
            : `Från ${agency.priceFrom.toLocaleString(localeTag(locale))} kr/mån`}
        </p>
        <p className="agency-description">{agency.description}</p>
        <div className="agency-services">
          {visibleServices.map((service) => <span key={service}>{service}</span>)}
        </div>
        <div className="agency-card-footer">
          <span>★ {agency.rating.toFixed(1)} ({agency.reviewCount})</span>
          <span>{t("Visa profil", "View profile")} →</span>
        </div>
      </div>
    </Link>
    {showSave && <SaveAgencyButton slug={agency.slug} name={agency.name} />}
    </div>
  );
}
