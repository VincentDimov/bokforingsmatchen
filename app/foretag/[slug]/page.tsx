import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgencyCard } from "@/components/AgencyCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CTASection } from "@/components/CTASection";
import { AgencyReviews } from "@/components/marketplace/AgencyReviews";
import { SaveAgencyButton } from "@/components/marketplace/SaveAgencyButton";
import { LocalProfileText } from "@/components/marketplace/LocalProfileText";
import { SectionHeading } from "@/components/SectionHeading";
import { agencies, getAgencyBySlug, getAgencyOrFallback } from "@/data/agencies";
import { getCityBySlug } from "@/data/cities";
import { localizeAgency, localizeCity, localizeService } from "@/data/localization";
import { getServiceById } from "@/data/services";
import { isReferenceProfileSlug } from "@/data/reference-routes";
import { localeTag, type Locale } from "@/lib/i18n";
import { getServerLanguage } from "@/lib/i18n-server";

type AgencyPageProps = {
  params: Promise<{ slug: string }>;
};

const siteUrl = "http://localhost:3000";

const serialiseJsonLd = (value: unknown): string =>
  JSON.stringify(value).replace(/</g, "\\u003c");

const displayPrice = (amount: number, locale: Locale): string =>
  amount > 0
    ? locale === "en"
      ? `From SEK ${amount.toLocaleString(localeTag(locale))}/month`
      : `Från ${amount.toLocaleString(localeTag(locale))} kr/månad`
    : locale === "en"
      ? "Ask for a price estimate"
      : "Be om en prisindikation";

const phoneHref = (phone: string): string => `tel:${phone.replace(/[^+\d]/g, "")}`;

export function generateStaticParams(): Array<{ slug: string }> {
  return agencies.map((agency) => ({ slug: agency.slug }));
}

export async function generateMetadata({ params }: AgencyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { locale, t } = await getServerLanguage();
  if (!getAgencyBySlug(slug) && !isReferenceProfileSlug(slug)) {
    return {
      title: t("Sidan hittades inte", "Page not found"),
      robots: { index: false, follow: false },
    };
  }
  const agency = localizeAgency(getAgencyOrFallback(slug), locale);
  const knownAgency = getAgencyBySlug(slug);
  const rawCity = getCityBySlug(agency.city);
  const city = rawCity ? localizeCity(rawCity, locale) : undefined;
  const title = knownAgency
    ? t(
        `${agency.name} – redovisningsbyrå i ${city?.name ?? agency.city}`,
        `${agency.name} – accounting firm in ${city?.name ?? agency.city}`,
      )
    : t(
        "Demo Ekonomipartner – exempel på byråprofil",
        "Demo Finance Partner – example accounting firm profile",
      );
  const description = knownAgency
    ? t(
        `${agency.description} Se tjänster, kontaktvägar och prisindikationer i Bokföringsmatchens lokala demo.`,
        `${agency.description} View services, contact details and price estimates in Bokföringsmatchen's local demo.`,
      )
    : t(
        "En automatiskt genererad demonstrationsprofil för den lokala dynamiska byråmallen.",
        "An automatically generated demo profile for the local dynamic accounting-firm template.",
      );
  const canonicalPath = `/foretag/${agency.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_GB" : "sv_SE",
      siteName: "Bokföringsmatchen",
      title,
      description,
      url: canonicalPath,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function AgencyProfilePage({ params }: AgencyPageProps) {
  const { slug } = await params;
  const { locale, t } = await getServerLanguage();
  if (!getAgencyBySlug(slug) && !isReferenceProfileSlug(slug)) notFound();
  const rawAgency = getAgencyOrFallback(slug);
  const agency = localizeAgency(rawAgency, locale);
  const isGeneratedProfile = !getAgencyBySlug(slug);
  const rawCity = getCityBySlug(agency.city);
  const city = rawCity ? localizeCity(rawCity, locale) : undefined;
  const serviceNames = agency.services
    .map((serviceId) => {
      const service = getServiceById(serviceId);
      return service ? localizeService(service, locale).name : undefined;
    })
    .filter((service): service is string => Boolean(service));
  const relatedAgencies = [
    ...agencies.filter((candidate) => candidate.city === rawAgency.city && candidate.id !== rawAgency.id),
    ...agencies.filter(
      (candidate) => candidate.city !== rawAgency.city && candidate.featured && candidate.id !== rawAgency.id,
    ),
  ].slice(0, 3);
  const canonicalSlug = agency.slug;
  const pageUrl = `${siteUrl}/foretag/${canonicalSlug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t(`${agency.name} – lokal demo-profil`, `${agency.name} – local demo profile`),
    description: agency.description,
    url: pageUrl,
    inLanguage: localeTag(locale),
    isPartOf: {
      "@type": "WebSite",
      name: t("Bokföringsmatchen – lokal demo", "Bokföringsmatchen – local demo"),
      url: siteUrl,
      inLanguage: localeTag(locale),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serialiseJsonLd(structuredData) }}
      />

      <section className="profile-hero">
        <div className="container">
          <Breadcrumbs
            items={[
              { label: t("Sök byrå", "Find an accountant"), href: "/sok-byra" },
              ...(city ? [{ label: city.name, href: `/redovisningsbyra/${city.slug}` }] : []),
              { label: agency.name },
            ]}
          />
          <div className="profile-heading">
            <div
              className="profile-logo"
              aria-hidden="true"
              style={{
                color: agency.logoAccent,
                background: `linear-gradient(135deg, #ffffff, ${agency.logoAccent}22)`,
              }}
            >
              {agency.logoInitials}
            </div>
            <div>
              <h1>{agency.name}</h1>
              <LocalProfileText agencyId={rawAgency.id} field="tagline" fallback={agency.tagline} />
              <p>{city?.name ?? agency.city} · {displayPrice(agency.priceFrom, locale)}</p>
              <div className="agency-badges">
                {agency.isVerified && (
                  <span className="badge">✓ {t("Verifierad demo-profil", "Verified demo profile")}</span>
                )}
                {agency.isCertified && (
                  <span className="badge soft">{t("Auktoriserad", "Authorised")}</span>
                )}
                {agency.fixedPrice && (
                  <span className="badge soft">{t("Fast pris möjligt", "Fixed price available")}</span>
                )}
              </div>
            </div>
            <div className="profile-hero-actions">
              <Link href={`/fa-offert?byra=${encodeURIComponent(agency.slug)}`} className="button button-primary">
                {t("Begär offert från denna byrå", "Request a quote from this firm")}
              </Link>
              {!isGeneratedProfile && <SaveAgencyButton slug={agency.slug} name={agency.name} variant="full" />}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container profile-content">
          <div>
            <h2>{t(`Om ${agency.name}`, `About ${agency.name}`)}</h2>
            <LocalProfileText agencyId={rawAgency.id} field="description" fallback={agency.description} className="profile-description" />
            {isGeneratedProfile && (
              <p className="profile-description" style={{ marginTop: 16 }}>
                {t(
                  "Den här profilen har skapats automatiskt för en okänd lokal route. Den visar mallens innehåll utan att påstå att uppgifterna tillhör ett verkligt företag.",
                  "This profile was generated automatically for an unknown local route. It displays the template content without suggesting that the details belong to a real business.",
                )}
              </p>
            )}

            <div className="profile-info-block">
              <h2>{t("Tjänster", "Services")}</h2>
              <p>
                {t(
                  "Det här är de områden som profilen beskriver att den kan hjälpa till med.",
                  "These are the areas in which the profile says it can provide support.",
                )}
              </p>
              <div className="detail-chips">
                {serviceNames.map((service) => <span key={service}>{service}</span>)}
              </div>
            </div>

            <div className="profile-info-block">
              <h2>{t("Passar särskilt för", "Particularly suitable for")}</h2>
              <div className="detail-chips">
                {agency.specialties.map((specialty) => <span key={specialty}>{specialty}</span>)}
              </div>
            </div>

            <div className="profile-info-block">
              <h2>{t("Språk", "Languages")}</h2>
              <div className="detail-chips">
                {agency.languages.map((language) => <span key={language}>{language}</span>)}
              </div>
            </div>

            <div className="profile-info-block">
              <h2>{t("Arbetssätt och erfarenhet", "Approach and experience")}</h2>
              <p>
                {agency.employeeCount} · {t("Etablerad", "Established")} {agency.establishedYear} · {agency.responseTime}
              </p>
              {agency.certifications.length > 0 && (
                <div
                  className="detail-chips"
                  aria-label={t("Certifieringar och partnerskap", "Certifications and partnerships")}
                >
                  {agency.certifications.map((certification) => <span key={certification}>{certification}</span>)}
                </div>
              )}
            </div>
          </div>

          <aside
            className="profile-contact"
            aria-label={t(`Kontaktuppgifter för ${agency.name}`, `Contact details for ${agency.name}`)}
          >
            <p className="eyebrow">{t("Kontakt", "Contact")}</p>
            <h2>{t("Ta första steget", "Take the first step")}</h2>
            <p>
              {t(
                "Kontaktuppgifterna nedan är lokal demodata. Använd offertflödet för att prova kontaktvägen utan att några uppgifter skickas externt.",
                "The contact details below are local demo data. Use the quote flow to try the contact route without sending any information externally.",
              )}
            </p>
            <Link href={`/fa-offert?byra=${encodeURIComponent(agency.slug)}`} className="button button-primary">
              {t("Få gratis offert", "Get a free quote")}
            </Link>
            <div className="contact-list">
              <a href={phoneHref(agency.phone)}>{agency.phone}</a>
              <a href={`mailto:${agency.email}`}>{agency.email}</a>
              <span>{agency.address}</span>
              <span>{agency.postalCode}</span>
              <span>{displayPrice(agency.priceFrom, locale)}</span>
              {agency.rating > 0 && (
                <span>
                  ★ {agency.rating.toLocaleString(localeTag(locale), {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })} {t("av", "out of")} 5 ({agency.reviewCount} {agency.reviewCount === 1
                    ? t("demo-omdöme", "demo review")
                    : t("demo-omdömen", "demo reviews")})
                </span>
              )}
            </div>
          </aside>
        </div>
      </section>

      {!isGeneratedProfile && (
        <AgencyReviews agencyId={rawAgency.id} agencyName={agency.name} agencySlug={agency.slug} />
      )}

      {relatedAgencies.length > 0 && (
        <section className="section section-sky">
          <div className="container">
            <SectionHeading
              eyebrow={city
                ? t(`Fler alternativ i och nära ${city.name}`, `More options in and near ${city.name}`)
                : t("Fler alternativ", "More options")}
              title={t("Jämför fler redovisningsbyråer", "Compare more accounting firms")}
              description={t(
                "Titta på fler fiktiva demo-profiler för att jämföra inriktning, prisbild och arbetssätt.",
                "View more fictional demo profiles to compare specialisms, pricing and ways of working.",
              )}
            />
            <div className="agency-grid">
              {relatedAgencies.map((relatedAgency) => (
                <AgencyCard key={relatedAgency.id} agency={relatedAgency} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CTASection
        title={t("Vill du jämföra fler alternativ?", "Would you like to compare more options?")}
        text={t(
          "Sök bland profiler på ort, tjänst, språk och prisupplägg – eller låt offertflödet guida dig vidare.",
          "Search profiles by location, service, language and pricing model, or let the quote flow guide you.",
        )}
        primaryHref={`/fa-offert?byra=${encodeURIComponent(agency.slug)}`}
        secondaryHref={city ? `/redovisningsbyra/${city.slug}` : "/sok-byra"}
        secondaryLabel={city
          ? t(`Se byråer i ${city.name}`, `See firms in ${city.name}`)
          : t("Sök byrå", "Find an accountant")}
      />
    </>
  );
}
