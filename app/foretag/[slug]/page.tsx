import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgencyCard } from "@/components/AgencyCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CTASection } from "@/components/CTASection";
import { SectionHeading } from "@/components/SectionHeading";
import { agencies, getAgencyBySlug, getAgencyOrFallback } from "@/data/agencies";
import { getCityBySlug } from "@/data/cities";
import { getServiceById } from "@/data/services";
import { isReferenceProfileSlug } from "@/data/reference-routes";

type AgencyPageProps = {
  params: Promise<{ slug: string }>;
};

const siteUrl = "http://localhost:3000";

const serialiseJsonLd = (value: unknown): string =>
  JSON.stringify(value).replace(/</g, "\\u003c");

const displayPrice = (amount: number): string =>
  amount > 0 ? `Från ${amount.toLocaleString("sv-SE")} kr/månad` : "Be om en prisindikation";

const phoneHref = (phone: string): string => `tel:${phone.replace(/[^+\d]/g, "")}`;

export function generateStaticParams(): Array<{ slug: string }> {
  return agencies.map((agency) => ({ slug: agency.slug }));
}

export async function generateMetadata({ params }: AgencyPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!getAgencyBySlug(slug) && !isReferenceProfileSlug(slug)) {
    return { title: "Sidan hittades inte", robots: { index: false, follow: false } };
  }
  const agency = getAgencyOrFallback(slug);
  const knownAgency = getAgencyBySlug(slug);
  const city = getCityBySlug(agency.city);
  const title = knownAgency
    ? `${agency.name} – redovisningsbyrå i ${city?.name ?? agency.city}`
    : "Demo Ekonomipartner – exempel på byråprofil";
  const description = knownAgency
    ? `${agency.description} Se tjänster, kontaktvägar och prisindikationer i Bokföringsmatchens lokala demo.`
    : "En automatiskt genererad demonstrationsprofil för den lokala dynamiska byråmallen.";
  const canonicalPath = `/foretag/${agency.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "sv_SE",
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
  if (!getAgencyBySlug(slug) && !isReferenceProfileSlug(slug)) notFound();
  const agency = getAgencyOrFallback(slug);
  const isGeneratedProfile = !getAgencyBySlug(slug);
  const city = getCityBySlug(agency.city);
  const serviceNames = agency.services
    .map((serviceId) => getServiceById(serviceId)?.name)
    .filter((service): service is string => Boolean(service));
  const relatedAgencies = [
    ...agencies.filter((candidate) => candidate.city === agency.city && candidate.id !== agency.id),
    ...agencies.filter(
      (candidate) => candidate.city !== agency.city && candidate.featured && candidate.id !== agency.id,
    ),
  ].slice(0, 3);
  const canonicalSlug = agency.slug;
  const pageUrl = `${siteUrl}/foretag/${canonicalSlug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${agency.name} – lokal demo-profil`,
    description: agency.description,
    url: pageUrl,
    isPartOf: {
      "@type": "WebSite",
      name: "Bokföringsmatchen – lokal demo",
      url: siteUrl,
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
              { label: "Sök byrå", href: "/sok-byra" },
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
              <p>{agency.tagline}</p>
              <p>{city?.name ?? agency.city} · {displayPrice(agency.priceFrom)}</p>
              <div className="agency-badges">
                {agency.isVerified && <span className="badge">✓ Verifierad demo-profil</span>}
                {agency.isCertified && <span className="badge soft">Auktoriserad</span>}
                {agency.fixedPrice && <span className="badge soft">Fast pris möjligt</span>}
              </div>
            </div>
            <Link href={`/fa-offert?byra=${encodeURIComponent(agency.slug)}`} className="button button-primary">
              Be om offert
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container profile-content">
          <div>
            <h2>Om {agency.name}</h2>
            <p className="profile-description">{agency.description}</p>
            {isGeneratedProfile && (
              <p className="profile-description" style={{ marginTop: 16 }}>
                Den här profilen har skapats automatiskt för en okänd lokal route. Den visar
                mallens innehåll utan att påstå att uppgifterna tillhör ett verkligt företag.
              </p>
            )}

            <div className="profile-info-block">
              <h2>Tjänster</h2>
              <p>Det här är de områden som profilen beskriver att den kan hjälpa till med.</p>
              <div className="detail-chips">
                {serviceNames.map((service) => <span key={service}>{service}</span>)}
              </div>
            </div>

            <div className="profile-info-block">
              <h2>Passar särskilt för</h2>
              <div className="detail-chips">
                {agency.specialties.map((specialty) => <span key={specialty}>{specialty}</span>)}
              </div>
            </div>

            <div className="profile-info-block">
              <h2>Språk</h2>
              <div className="detail-chips">
                {agency.languages.map((language) => <span key={language}>{language}</span>)}
              </div>
            </div>

            <div className="profile-info-block">
              <h2>Arbetssätt och erfarenhet</h2>
              <p>
                {agency.employeeCount} · Etablerad {agency.establishedYear} · {agency.responseTime}
              </p>
              {agency.certifications.length > 0 && (
                <div className="detail-chips" aria-label="Certifieringar och partnerskap">
                  {agency.certifications.map((certification) => <span key={certification}>{certification}</span>)}
                </div>
              )}
            </div>
          </div>

          <aside className="profile-contact" aria-label={`Kontaktuppgifter för ${agency.name}`}>
            <p className="eyebrow">Kontakt</p>
            <h2>Ta första steget</h2>
            <p>
              Kontaktuppgifterna nedan är lokal demodata. Använd offertflödet för att prova
              kontaktvägen utan att några uppgifter skickas externt.
            </p>
            <Link href={`/fa-offert?byra=${encodeURIComponent(agency.slug)}`} className="button button-primary">
              Få gratis offert
            </Link>
            <div className="contact-list">
              <a href={phoneHref(agency.phone)}>{agency.phone}</a>
              <a href={`mailto:${agency.email}`}>{agency.email}</a>
              <span>{agency.address}</span>
              <span>{agency.postalCode}</span>
              <span>{displayPrice(agency.priceFrom)}</span>
              {agency.rating > 0 && <span>★ {agency.rating.toFixed(1)} av 5 ({agency.reviewCount} demo-omdömen)</span>}
            </div>
          </aside>
        </div>
      </section>

      {relatedAgencies.length > 0 && (
        <section className="section section-sky">
          <div className="container">
            <SectionHeading
              eyebrow={city ? `Fler alternativ i och nära ${city.name}` : "Fler alternativ"}
              title="Jämför fler redovisningsbyråer"
              description="Titta på fler fiktiva demo-profiler för att jämföra inriktning, prisbild och arbetssätt."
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
        title="Vill du jämföra fler alternativ?"
        text="Sök bland profiler på ort, tjänst, språk och prisupplägg – eller låt offertflödet guida dig vidare."
        primaryHref={`/fa-offert?byra=${encodeURIComponent(agency.slug)}`}
        secondaryHref={city ? `/redovisningsbyra/${city.slug}` : "/sok-byra"}
        secondaryLabel={city ? `Se byråer i ${city.name}` : "Sök byrå"}
      />
    </>
  );
}
