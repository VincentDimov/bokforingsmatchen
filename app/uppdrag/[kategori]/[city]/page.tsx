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
import { localizeCity } from "@/data/localization";
import { getMarketplaceCategory, marketplaceCategorySlugs, type MarketplaceCategory } from "@/data/marketplace-categories";
import type { City } from "@/data/types";
import type { Locale } from "@/lib/i18n";
import { getServerLanguage } from "@/lib/i18n-server";
import { formatSek } from "@/lib/marketplace/logic";
import { serialiseJsonLd, siteUrl } from "@/lib/seo";

type CityCategoryProps = { params: Promise<{ kategori: string; city: string }> };

export function generateStaticParams(): Array<{ kategori: string; city: string }> {
  return marketplaceCategorySlugs.flatMap((kategori) => citySlugs.map((city) => ({ kategori, city })));
}

function resolve(kategori: string, citySlug: string, locale: Locale): { category: MarketplaceCategory; city: City; name: string; lower: string } | null {
  const category = getMarketplaceCategory(kategori);
  const rawCity = getCityBySlug(citySlug);
  if (!category || !rawCity) return null;
  const name = category.name[locale];
  return { category, city: localizeCity(rawCity, locale), name, lower: name.charAt(0).toLocaleLowerCase(locale === "en" ? "en-GB" : "sv-SE") + name.slice(1) };
}

export async function generateMetadata({ params }: CityCategoryProps): Promise<Metadata> {
  const { kategori, city: citySlug } = await params;
  const { locale, t } = await getServerLanguage();
  const resolved = resolve(kategori, citySlug, locale);
  if (!resolved) return { title: t("Sidan hittades inte", "Page not found"), robots: { index: false, follow: false } };
  const { category, city, name, lower } = resolved;
  const title = t(`${name} i ${city.name} – jämför offerter`, `${name} in ${city.name} – compare quotes`);
  const description = t(
    `Beskriv ditt behov av ${lower} i ${city.name} och få upp till fem offerter från byråer i ${city.region}. Kostnadsfritt och utan förpliktelser.`,
    `Describe your need for ${lower} in ${city.name} and receive up to five quotes from firms in ${city.region}. Free and without obligation.`,
  );
  const canonical = `/uppdrag/${category.slug}/${city.slug}`;
  return { title, description, alternates: { canonical }, openGraph: { type: "website", locale: locale === "en" ? "en_GB" : "sv_SE", title, description, url: canonical } };
}

export default async function CityCategoryPage({ params }: CityCategoryProps) {
  const { kategori, city: citySlug } = await params;
  const { locale, t } = await getServerLanguage();
  const resolved = resolve(kategori, citySlug, locale);
  if (!resolved) notFound();
  const { category, city, name, lower } = resolved;
  const cityAgencies = getAgenciesForCity(city.slug);
  const offering = cityAgencies.filter((agency) => agency.services.includes(category.serviceId));
  const shown = (offering.length ? offering : cityAgencies).slice(0, 4);
  const lowest = offering.length ? Math.min(...offering.map((agency) => agency.priceFrom)) : null;
  const nearby = getRelatedCities(city.slug).map((item) => localizeCity(item, locale));
  const nearbyNames = nearby.map((item) => item.name).join(locale === "en" ? ", " : ", ");
  const flowHref = `/fa-offert?tjanst=${category.serviceId}&ort=${city.slug}`;

  const localFaqs = [
    {
      question: t(`Måste byrån finnas i ${city.name}?`, `Does the firm have to be based in ${city.name}?`),
      answer: t(
        `Nej. Många byråer arbetar digitalt och tar uppdrag i hela ${city.region}. Vill du träffas på plats anger du det i förfrågan, så kan byråer i ${city.name}${nearbyNames ? ` eller i närliggande ${nearbyNames}` : ""} prioritera uppdraget.`,
        `No. Many firms work digitally and take on assignments across ${city.region}. If you want to meet in person, say so in your request so firms in ${city.name}${nearbyNames ? ` or nearby ${nearbyNames}` : ""} can prioritise it.`,
      ),
    },
    {
      question: t(`Hur många offerter kan jag få i ${city.name}?`, `How many quotes can I receive in ${city.name}?`),
      answer: t(
        `Upp till fem per uppdrag. Den lokala demokatalogen har ${cityAgencies.length} byråprofiler i ${city.name}${offering.length ? `, varav ${offering.length} anger ${lower} som tjänst` : ""}. Även byråer på andra orter kan lämna offert.`,
        `Up to five per assignment. The local demo directory has ${cityAgencies.length} firm profiles in ${city.name}${offering.length ? `, of which ${offering.length} list ${lower} as a service` : ""}. Firms elsewhere can also send quotes.`,
      ),
    },
    {
      question: t(`Vad kostar ${lower} i ${city.name}?`, `What does ${lower} cost in ${city.name}?`),
      answer: t(
        `Det beror på omfattningen. Ett vanligt exempel är ${category.priceExamples[0].label.sv.toLocaleLowerCase("sv-SE")}: ${category.priceExamples[0].price.sv}.${lowest ? ` Byråerna i ${city.name} anger priser från ${formatSek(lowest, "sv")} per månad i demodatan.` : ""}`,
        `It depends on the scope. A common example is ${category.priceExamples[0].label.en.charAt(0).toLocaleLowerCase("en-GB")}${category.priceExamples[0].label.en.slice(1)}: ${category.priceExamples[0].price.en}.${lowest ? ` Firms in ${city.name} list prices from ${formatSek(lowest, "en")} a month in the demo data.` : ""}`,
      ),
    },
    ...category.faqs.slice(0, 2).map((faq) => ({ question: faq.question[locale], answer: faq.answer[locale] })),
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: t(`${name} i ${city.name}`, `${name} in ${city.name}`),
        serviceType: name,
        areaServed: { "@type": "City", name: city.name },
        url: `${siteUrl}/uppdrag/${category.slug}/${city.slug}`,
        provider: { "@type": "Organization", name: t("Bokföringsmatchen – lokal demo", "Bokföringsmatchen – local demo"), url: siteUrl },
      },
      { "@type": "FAQPage", mainEntity: localFaqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("Ekonomiuppdrag", "Finance assignments"), item: `${siteUrl}/uppdrag` },
          { "@type": "ListItem", position: 2, name, item: `${siteUrl}/uppdrag/${category.slug}` },
          { "@type": "ListItem", position: 3, name: city.name, item: `${siteUrl}/uppdrag/${category.slug}/${city.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(structuredData) }} />
      <section className="page-hero category-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: t("Ekonomiuppdrag", "Finance assignments"), href: "/uppdrag" }, { label: name, href: `/uppdrag/${category.slug}` }, { label: city.name }]} />
          <p className="eyebrow">{t(`Offerter i ${city.region}`, `Quotes in ${city.region}`)}</p>
          <h1>{t(`${name} i ${city.name}`, `${name} in ${city.name}`)}</h1>
          <p>
            {t(
              `Söker du hjälp med ${lower} i ${city.name}? Beskriv uppdraget en gång så kan byråer i ${city.name} och övriga ${city.region} lämna upp till fem offerter som du jämför sida vid sida.`,
              `Looking for help with ${lower} in ${city.name}? Describe the assignment once and firms in ${city.name} and the rest of ${city.region} can send up to five quotes for you to compare side by side.`,
            )}
          </p>
          <div className="hero-actions hero-actions-left">
            <Link className="button button-primary" href={flowHref}>{t(`Få offerter från byråer i ${city.name}`, `Get quotes from firms in ${city.name}`)}</Link>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container city-intro">
          <div className="city-copy">
            <h2>{t(`Så hittar du rätt i ${city.name}`, `Finding the right fit in ${city.name}`)}</h2>
            <p>{category.intro[locale]}</p>
            <ul className="check-list">{category.checklist.map((item) => <li key={item.sv}>{item[locale]}</li>)}</ul>
          </div>
          <div className="city-stat-grid" aria-label={t(`Översikt för ${lower} i ${city.name}`, `Overview for ${lower} in ${city.name}`)}>
            <div className="city-stat"><strong>{cityAgencies.length}</strong><span>{t(`demobyråer i ${city.name}`, `demo firms in ${city.name}`)}</span></div>
            <div className="city-stat"><strong>{offering.length || "–"}</strong><span>{t(`anger ${lower}`, `list ${lower}`)}</span></div>
            <div className="city-stat"><strong>5</strong><span>{t("offerter som mest per uppdrag", "quotes at most per assignment")}</span></div>
            <div className="city-stat"><strong>{lowest ? formatSek(lowest, locale) : "–"}</strong><span>{t("lägsta angivna månadspris", "lowest listed monthly price")}</span></div>
          </div>
        </div>
      </section>

      <section className="section section-sky">
        <div className="container">
          <SectionHeading eyebrow={t("Prisexempel", "Price examples")} title={t(`Prisbild för ${lower}`, `Typical prices for ${lower}`)} description={t("Illustrativa intervall exklusive moms. Offerterna du får visar det faktiska priset för ditt uppdrag.", "Illustrative ranges excluding VAT. The quotes you receive show the actual price for your assignment.")} />
          <div className="comparison-table-wrap">
            <table className="comparison-table price-example-table">
              <caption className="visually-hidden">{t(`Prisexempel för ${name} i ${city.name}`, `Price examples for ${name} in ${city.name}`)}</caption>
              <thead><tr><th scope="col">{t("Exempel", "Example")}</th><th scope="col">{t("Vanligt prisintervall", "Typical price range")}</th></tr></thead>
              <tbody>{category.priceExamples.map((example) => <tr key={example.label.sv}><th scope="row">{example.label[locale]}</th><td>{example.price[locale]}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      {shown.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHeading eyebrow={t("Lokala demoprofiler", "Local demo profiles")} title={t(`Byråer i ${city.name}`, `Firms in ${city.name}`)} description={t("Fiktiva profiler som visar vilka byråer som kan få ditt uppdrag.", "Fictional profiles showing which firms might receive your assignment.")} />
            <div className="city-agency-list">{shown.map((agency) => <AgencyCard key={agency.id} agency={agency} />)}</div>
          </div>
        </section>
      )}

      <section className="section section-sky">
        <div className="container">
          <SectionHeading eyebrow={t("Vanliga frågor", "Frequently asked questions")} title={t(`${name} i ${city.name} – bra att veta`, `${name} in ${city.name} – good to know`)} centered />
          <div className="faq-wrap"><FAQAccordion items={localFaqs} /></div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {nearby.length > 0 && (
            <>
              <SectionHeading eyebrow={t("Närliggande orter", "Nearby cities")} title={t(`${name} i närheten`, `${name} nearby`)} />
              <nav className="related-cities" aria-label={t("Närliggande orter", "Nearby cities")}>
                {nearby.map((item) => <Link key={item.slug} href={`/uppdrag/${category.slug}/${item.slug}`}>{t(`${name} i ${item.name}`, `${name} in ${item.name}`)}</Link>)}
                <Link href={`/redovisningsbyra/${city.slug}`}>{t(`Alla byråer i ${city.name}`, `All firms in ${city.name}`)}</Link>
              </nav>
            </>
          )}
          <div style={{ marginTop: 40 }}>
            <SectionHeading eyebrow={t("Fler uppdrag", "More assignments")} title={t(`Andra ekonomiuppdrag i ${city.name}`, `Other finance assignments in ${city.name}`)} />
            <CategoryGrid citySlug={city.slug} cityName={city.name} exclude={category.slug} />
          </div>
        </div>
      </section>

      <CTASection
        title={t(`Få offerter på ${lower} i ${city.name}`, `Get quotes for ${lower} in ${city.name}`)}
        text={t("Flödet är förifyllt med tjänst och ort. Du kan ändra allt innan du skickar.", "The flow is pre-filled with the service and city. You can change everything before sending.")}
        primaryHref={flowHref}
        primaryLabel={t("Beskriv ditt uppdrag", "Describe your assignment")}
        secondaryHref={`/uppdrag/${category.slug}`}
        secondaryLabel={t(`Mer om ${lower}`, `More about ${lower}`)}
      />
    </>
  );
}
