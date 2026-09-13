import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgencyCard } from "@/components/AgencyCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CTASection } from "@/components/CTASection";
import { FAQAccordion } from "@/components/FAQAccordion";
import { SectionHeading } from "@/components/SectionHeading";
import { getAgenciesForCity } from "@/data/agencies";
import { citySlugs, getCityBySlug, getRelatedCities } from "@/data/cities";
import { getFaqsForCity } from "@/data/faqs";

type CityPageProps = {
  params: Promise<{ city: string }>;
};

const siteUrl = "http://localhost:3000";

const formatCurrency = (amount: number): string =>
  `${amount.toLocaleString("sv-SE")} kr/månad`;

const serialiseJsonLd = (value: unknown): string =>
  JSON.stringify(value).replace(/</g, "\\u003c");

export function generateStaticParams(): Array<{ city: string }> {
  return citySlugs.map((city) => ({ city }));
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { city: citySlug } = await params;
  const city = getCityBySlug(citySlug);

  if (!city) {
    return {
      title: "Redovisningsbyråer",
      description: "Sök bland lokala demo-profiler för redovisningsbyråer.",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/redovisningsbyra/${city.slug}`;

  return {
    title: city.seoTitle,
    description: city.seoDescription,
    alternates: { canonical: canonicalPath },
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "sv_SE",
      siteName: "Bokföringsmatchen",
      title: city.seoTitle,
      description: city.seoDescription,
      url: canonicalPath,
    },
    twitter: {
      card: "summary",
      title: city.seoTitle,
      description: city.seoDescription,
    },
  };
}

export default async function CityPage({ params }: CityPageProps) {
  const { city: citySlug } = await params;
  const city = getCityBySlug(citySlug);

  if (!city) notFound();

  const agencies = getAgenciesForCity(city.slug);
  const relatedCities = getRelatedCities(city.slug);
  const lowestPrice = agencies.reduce(
    (lowest, agency) => Math.min(lowest, agency.priceFrom),
    Number.POSITIVE_INFINITY,
  );
  const serviceCount = new Set(agencies.flatMap((agency) => agency.services)).size;
  const allFaqs = getFaqsForCity(city.slug);
  const cityFaqs = [
    ...allFaqs.filter((faq) => faq.city === city.slug),
    ...allFaqs.filter((faq) => !faq.city),
  ].slice(0, 4);
  const pageUrl = `${siteUrl}/redovisningsbyra/${city.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: `Redovisningsbyrå i ${city.name} | Bokföringsmatchen`,
        description: city.seoDescription,
        url: pageUrl,
        isPartOf: {
          "@type": "WebSite",
          name: "Bokföringsmatchen – lokal demo",
          url: siteUrl,
        },
      },
      {
        "@type": "ItemList",
        name: `Demo-profiler för redovisningsbyråer i ${city.name}`,
        numberOfItems: agencies.length,
        itemListElement: agencies.map((agency, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: agency.name,
          url: `${siteUrl}/foretag/${agency.slug}`,
        })),
      },
      ...(cityFaqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: cityFaqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serialiseJsonLd(structuredData) }}
      />

      <section className="page-hero">
        <div className="container">
          <Breadcrumbs
            items={[
              { label: "Sök byrå", href: "/sok-byra" },
              { label: city.name },
            ]}
          />
          <p className="eyebrow">Redovisningsbyråer i {city.region}</p>
          <h1>Hitta en redovisningsbyrå i {city.name}</h1>
          <p>{city.intro}</p>
          <Link href={`/fa-offert?ort=${city.slug}`} className="button button-primary" style={{ marginTop: 24 }}>
            Få gratis offert
          </Link>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="city-intro">
            <div className="city-copy">
              <h2>Jämför på dina villkor</h2>
              <p>
                Se vilka tjänster, arbetssätt och prisupplägg som de lokala demo-profilerna
                beskriver. Du kan läsa mer i lugn och ro eller gå vidare till en kostnadsfri
                offertförfrågan när du är redo.
              </p>
            </div>
            <div className="city-stat-grid" aria-label={`Översikt för ${city.name}`}>
              <div className="city-stat">
                <strong>{agencies.length}</strong>
                <span>{agencies.length === 1 ? "demo-profil" : "demo-profiler"} i katalogen</span>
              </div>
              <div className="city-stat">
                <strong>{serviceCount || "–"}</strong>
                <span>{serviceCount === 1 ? "tjänsteområde" : "tjänsteområden"} att jämföra</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-sky">
        <div className="container">
          <div className="agency-section-top">
            <SectionHeading
              eyebrow="Lokala alternativ"
              title={`Redovisningsbyråer i ${city.name}`}
              description="Profilerna nedan är fiktiv lokal demodata och hjälper dig att prova hur jämförelsen fungerar."
            />
            <Link href={`/sok-byra?ort=${city.slug}`} className="button button-outline">
              Filtrera i sökningen
            </Link>
          </div>
          {agencies.length > 0 ? (
            <div className="city-agency-list">
              {agencies.map((agency) => <AgencyCard key={agency.id} agency={agency} />)}
            </div>
          ) : (
            <div className="empty-state" style={{ marginTop: 28 }}>
              <h3>Fler profiler är på väg</h3>
              <p>Prova vår bredare katalog eller be om en kostnadsfri matchning.</p>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="city-price-panel">
            <div>
              <p className="eyebrow eyebrow-light">Prisbild</p>
              <h2>Vad kostar redovisningshjälp i {city.name}?</h2>
              <p>
                {Number.isFinite(lowestPrice)
                  ? `I den lokala demodatan börjar angivna prisnivåer från ${formatCurrency(lowestPrice)}. Den faktiska kostnaden beror på underlag, löner och vilka tjänster du behöver.`
                  : "Priset påverkas bland annat av underlag, löner och vilka tjänster du behöver. Prova kalkylatorn för en lokal prisuppskattning."}
              </p>
            </div>
            <Link href="/priskalkylator" className="button button-orange">
              Räkna på priset
            </Link>
          </div>
        </div>
      </section>

      {cityFaqs.length > 0 && (
        <section className="section section-sky">
          <div className="container">
            <SectionHeading
              eyebrow="Vanliga frågor"
              title={`Att välja redovisningsbyrå i ${city.name}`}
              description="Några saker som kan vara bra att ha med sig när du jämför alternativ."
              centered
            />
            <div className="faq-wrap">
              <FAQAccordion items={cityFaqs} />
            </div>
          </div>
        </section>
      )}

      {relatedCities.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHeading
              eyebrow="Närliggande orter"
              title="Sök även i närheten"
              description="Digitala arbetssätt kan göra det enkelt att jämföra fler alternativ än bara de på den närmaste orten."
            />
            <nav className="related-cities" aria-label="Närliggande orter">
              {relatedCities.map((relatedCity) => (
                <Link key={relatedCity.slug} href={`/redovisningsbyra/${relatedCity.slug}`}>
                  Redovisningsbyrå i {relatedCity.name}
                </Link>
              ))}
            </nav>
          </div>
        </section>
      )}

      <CTASection
        title={`Vill du ha hjälp att hitta rätt i ${city.name}?`}
        text="Beskriv kort ditt behov så visar den lokala offertdemonstrationen hur en första matchning kan fungera."
        primaryHref={`/fa-offert?ort=${city.slug}`}
        secondaryHref={`/sok-byra?ort=${city.slug}`}
        secondaryLabel="Jämför själv"
      />
    </>
  );
}
