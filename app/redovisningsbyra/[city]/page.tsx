import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgencyCard } from "@/components/AgencyCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CTASection } from "@/components/CTASection";
import { FAQAccordion } from "@/components/FAQAccordion";
import { SectionHeading } from "@/components/SectionHeading";
import { CategoryGrid } from "@/components/marketplace/CategoryGrid";
import { getAgenciesForCity } from "@/data/agencies";
import { citySlugs, getCityBySlug, getRelatedCities } from "@/data/cities";
import { getFaqsForCity } from "@/data/faqs";
import { localizeCity, localizeFaq } from "@/data/localization";
import { localeTag, type Locale } from "@/lib/i18n";
import { getServerLanguage } from "@/lib/i18n-server";

type CityPageProps = {
  params: Promise<{ city: string }>;
};

const siteUrl = "http://localhost:3000";

const formatCurrency = (amount: number, locale: Locale): string =>
  locale === "en"
    ? `SEK ${amount.toLocaleString(localeTag(locale))}/month`
    : `${amount.toLocaleString(localeTag(locale))} kr/månad`;

const serialiseJsonLd = (value: unknown): string =>
  JSON.stringify(value).replace(/</g, "\\u003c");

export function generateStaticParams(): Array<{ city: string }> {
  return citySlugs.map((city) => ({ city }));
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { city: citySlug } = await params;
  const { locale, t } = await getServerLanguage();
  const rawCity = getCityBySlug(citySlug);

  if (!rawCity) {
    return {
      title: t("Redovisningsbyråer", "Accounting firms"),
      description: t(
        "Sök bland lokala demo-profiler för redovisningsbyråer.",
        "Browse local demo profiles for accounting firms.",
      ),
      robots: { index: false, follow: false },
    };
  }
  const city = localizeCity(rawCity, locale);

  const canonicalPath = `/redovisningsbyra/${city.slug}`;

  return {
    title: city.seoTitle,
    description: city.seoDescription,
    alternates: { canonical: canonicalPath },
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_GB" : "sv_SE",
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
  const { locale, t } = await getServerLanguage();
  const rawCity = getCityBySlug(citySlug);

  if (!rawCity) notFound();
  const city = localizeCity(rawCity, locale);

  const agencies = getAgenciesForCity(rawCity.slug);
  const relatedCities = getRelatedCities(rawCity.slug).map((item) => localizeCity(item, locale));
  const lowestPrice = agencies.reduce(
    (lowest, agency) => Math.min(lowest, agency.priceFrom),
    Number.POSITIVE_INFINITY,
  );
  const serviceCount = new Set(agencies.flatMap((agency) => agency.services)).size;
  const allFaqs = getFaqsForCity(rawCity.slug);
  const cityFaqs = [
    ...allFaqs.filter((faq) => faq.city === rawCity.slug),
    ...allFaqs.filter((faq) => !faq.city),
  ].slice(0, 4).map((faq) => localizeFaq(faq, locale));
  const pageUrl = `${siteUrl}/redovisningsbyra/${city.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: t(
          `Redovisningsbyrå i ${city.name} | Bokföringsmatchen`,
          `Accounting firm in ${city.name} | Bokföringsmatchen`,
        ),
        description: city.seoDescription,
        url: pageUrl,
        inLanguage: localeTag(locale),
        isPartOf: {
          "@type": "WebSite",
          name: t("Bokföringsmatchen – lokal demo", "Bokföringsmatchen – local demo"),
          url: siteUrl,
          inLanguage: localeTag(locale),
        },
      },
      {
        "@type": "ItemList",
        name: t(
          `Demo-profiler för redovisningsbyråer i ${city.name}`,
          `Demo profiles for accounting firms in ${city.name}`,
        ),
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
              { label: t("Sök byrå", "Find an accountant"), href: "/sok-byra" },
              { label: city.name },
            ]}
          />
          <p className="eyebrow">
            {t(`Redovisningsbyråer i ${city.region}`, `Accounting firms in ${city.region}`)}
          </p>
          <h1>{t(`Hitta en redovisningsbyrå i ${city.name}`, `Find an accounting firm in ${city.name}`)}</h1>
          <p>{city.intro}</p>
          <div className="hero-actions hero-actions-left">
            <Link href={`/fa-offert?ort=${city.slug}`} className="button button-primary">
              {t(`Få offerter från byråer i ${city.name}`, `Get quotes from firms in ${city.name}`)}
            </Link>
            <Link href={`/uppdrag/bokforing/${city.slug}`} className="button button-outline">
              {t("Se uppdragstyper och priser", "See assignment types and prices")}
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="city-intro">
            <div className="city-copy">
              <h2>{t("Jämför på dina villkor", "Compare on your terms")}</h2>
              <p>
                {t(
                  "Se vilka tjänster, arbetssätt och prisupplägg som de lokala demo-profilerna beskriver. Du kan läsa mer i lugn och ro eller gå vidare till en kostnadsfri offertförfrågan när du är redo.",
                  "See which services, ways of working and pricing models the local demo profiles describe. Take your time to learn more, or continue to a free quote request when you are ready.",
                )}
              </p>
            </div>
            <div
              className="city-stat-grid"
              aria-label={t(`Översikt för ${city.name}`, `Overview for ${city.name}`)}
            >
              <div className="city-stat">
                <strong>{agencies.length.toLocaleString(localeTag(locale))}</strong>
                <span>
                  {agencies.length === 1
                    ? t("demo-profil i katalogen", "demo profile in the directory")
                    : t("demo-profiler i katalogen", "demo profiles in the directory")}
                </span>
              </div>
              <div className="city-stat">
                <strong>{serviceCount ? serviceCount.toLocaleString(localeTag(locale)) : "–"}</strong>
                <span>
                  {serviceCount === 1
                    ? t("tjänsteområde att jämföra", "service area to compare")
                    : t("tjänsteområden att jämföra", "service areas to compare")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-sky">
        <div className="container">
          <div className="agency-section-top">
            <SectionHeading
              eyebrow={t("Lokala alternativ", "Local options")}
              title={t(`Redovisningsbyråer i ${city.name}`, `Accounting firms in ${city.name}`)}
              description={t(
                "Profilerna nedan är fiktiv lokal demodata och hjälper dig att prova hur jämförelsen fungerar.",
                "The profiles below are fictional local demo data and let you try how the comparison works.",
              )}
            />
            <Link href={`/sok-byra?ort=${city.slug}`} className="button button-outline">
              {t("Filtrera i sökningen", "Filter the search")}
            </Link>
          </div>
          {agencies.length > 0 ? (
            <div className="city-agency-list">
              {agencies.map((agency) => <AgencyCard key={agency.id} agency={agency} />)}
            </div>
          ) : (
            <div className="empty-state" style={{ marginTop: 28 }}>
              <h3>{t("Fler profiler är på väg", "More profiles are on the way")}</h3>
              <p>
                {t(
                  "Prova vår bredare katalog eller be om en kostnadsfri matchning.",
                  "Try our wider directory or request a free match.",
                )}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow={t("Begär offerter", "Request quotes")}
            title={t(`Vilket uppdrag vill du ha hjälp med i ${city.name}?`, `Which assignment do you need help with in ${city.name}?`)}
            description={t("Välj en uppdragstyp för att se vad som ingår och få offerter från byråer som arbetar i området.", "Choose an assignment type to see what is included and get quotes from firms that work in the area.")}
          />
          <CategoryGrid citySlug={city.slug} cityName={city.name} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="city-price-panel">
            <div>
              <p className="eyebrow eyebrow-light">{t("Prisbild", "Pricing")}</p>
              <h2>
                {t(
                  `Vad kostar redovisningshjälp i ${city.name}?`,
                  `How much do accounting services cost in ${city.name}?`,
                )}
              </h2>
              <p>
                {Number.isFinite(lowestPrice)
                  ? t(
                      `I den lokala demodatan börjar angivna prisnivåer från ${formatCurrency(lowestPrice, locale)}. Den faktiska kostnaden beror på underlag, löner och vilka tjänster du behöver.`,
                      `In the local demo data, stated prices start from ${formatCurrency(lowestPrice, locale)}. The actual cost depends on your records, payroll and the services you need.`,
                    )
                  : t(
                      "Priset påverkas bland annat av underlag, löner och vilka tjänster du behöver. Prova kalkylatorn för en lokal prisuppskattning.",
                      "The price is affected by factors such as your records, payroll and the services you need. Try the calculator for a local estimate.",
                    )}
              </p>
            </div>
            <Link href="/priskalkylator" className="button button-orange">
              {t("Räkna på priset", "Estimate the price")}
            </Link>
          </div>
        </div>
      </section>

      {cityFaqs.length > 0 && (
        <section className="section section-sky">
          <div className="container">
            <SectionHeading
              eyebrow={t("Vanliga frågor", "Frequently asked questions")}
              title={t(
                `Att välja redovisningsbyrå i ${city.name}`,
                `Choosing an accounting firm in ${city.name}`,
              )}
              description={t(
                "Några saker som kan vara bra att ha med sig när du jämför alternativ.",
                "A few useful points to keep in mind when comparing options.",
              )}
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
              eyebrow={t("Närliggande orter", "Nearby locations")}
              title={t("Sök även i närheten", "Search nearby too")}
              description={t(
                "Digitala arbetssätt kan göra det enkelt att jämföra fler alternativ än bara de på den närmaste orten.",
                "Digital ways of working can make it easy to compare options beyond your nearest location.",
              )}
            />
            <nav
              className="related-cities"
              aria-label={t("Närliggande orter", "Nearby locations")}
            >
              {relatedCities.map((relatedCity) => (
                <Link key={relatedCity.slug} href={`/redovisningsbyra/${relatedCity.slug}`}>
                  {t(
                    `Redovisningsbyrå i ${relatedCity.name}`,
                    `Accounting firm in ${relatedCity.name}`,
                  )}
                </Link>
              ))}
            </nav>
          </div>
        </section>
      )}

      <CTASection
        title={t(
          `Vill du ha hjälp att hitta rätt i ${city.name}?`,
          `Would you like help finding the right firm in ${city.name}?`,
        )}
        text={t(
          "Beskriv kort ditt behov så visar den lokala offertdemonstrationen hur en första matchning kan fungera.",
          "Briefly describe what you need and the local quote demo will show how an initial match could work.",
        )}
        primaryHref={`/fa-offert?ort=${city.slug}`}
        secondaryHref={`/sok-byra?ort=${city.slug}`}
        secondaryLabel={t("Jämför själv", "Compare for yourself")}
      />
    </>
  );
}
