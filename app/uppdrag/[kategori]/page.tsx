import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgencyCard } from "@/components/AgencyCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CTASection } from "@/components/CTASection";
import { FAQAccordion } from "@/components/FAQAccordion";
import { SectionHeading } from "@/components/SectionHeading";
import { BuyerSteps } from "@/components/marketplace/BuyerSteps";
import { CategoryGrid } from "@/components/marketplace/CategoryGrid";
import { CategoryStartForm } from "@/components/marketplace/CategoryStartForm";
import { agencies } from "@/data/agencies";
import { cities } from "@/data/cities";
import { localizeCity } from "@/data/localization";
import { getMarketplaceCategory, marketplaceCategorySlugs } from "@/data/marketplace-categories";
import { inclusionOptions, optionLabel } from "@/data/marketplace-options";
import { getServerLanguage } from "@/lib/i18n-server";
import { serialiseJsonLd, siteUrl } from "@/lib/seo";

type CategoryPageProps = { params: Promise<{ kategori: string }> };

export function generateStaticParams(): Array<{ kategori: string }> {
  return marketplaceCategorySlugs.map((kategori) => ({ kategori }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { kategori } = await params;
  const { locale, t } = await getServerLanguage();
  const category = getMarketplaceCategory(kategori);
  if (!category) return { title: t("Sidan hittades inte", "Page not found"), robots: { index: false, follow: false } };
  const canonical = `/uppdrag/${category.slug}`;
  return {
    title: category.seoTitle[locale],
    description: category.seoDescription[locale],
    alternates: { canonical },
    openGraph: { type: "website", locale: locale === "en" ? "en_GB" : "sv_SE", title: category.seoTitle[locale], description: category.seoDescription[locale], url: canonical },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { kategori } = await params;
  const { locale, t } = await getServerLanguage();
  const category = getMarketplaceCategory(kategori);
  if (!category) notFound();
  const name = category.name[locale];
  const lower = name.charAt(0).toLocaleLowerCase(locale === "en" ? "en-GB" : "sv-SE") + name.slice(1);
  const flowHref = `/fa-offert?tjanst=${category.serviceId}`;
  const matchingAgencies = agencies.filter((agency) => agency.services.includes(category.serviceId)).sort((a, b) => b.rating - a.rating).slice(0, 3);
  const faqs = category.faqs.map((faq) => ({ question: faq.question[locale], answer: faq.answer[locale] }));
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name,
        serviceType: name,
        description: category.seoDescription[locale],
        areaServed: { "@type": "Country", name: t("Sverige", "Sweden") },
        url: `${siteUrl}/uppdrag/${category.slug}`,
        provider: { "@type": "Organization", name: t("Bokföringsmatchen – lokal demo", "Bokföringsmatchen – local demo"), url: siteUrl },
      },
      { "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("Hem", "Home"), item: siteUrl },
          { "@type": "ListItem", position: 2, name: t("Ekonomiuppdrag", "Finance assignments"), item: `${siteUrl}/uppdrag` },
          { "@type": "ListItem", position: 3, name, item: `${siteUrl}/uppdrag/${category.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(structuredData) }} />
      <section className="page-hero category-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: t("Ekonomiuppdrag", "Finance assignments"), href: "/uppdrag" }, { label: name }]} />
          <p className="eyebrow">{t("Gratis och utan förpliktelser", "Free and without obligation")}</p>
          <h1>{category.headline[locale]}</h1>
          <p>{category.intro[locale]}</p>
          <div className="hero-actions hero-actions-left">
            <Link className="button button-primary" href={flowHref}>{t("Beskriv ditt uppdrag", "Describe your assignment")}</Link>
            <Link className="button button-outline" href="#prisexempel">{t("Se prisexempel", "See price examples")}</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container category-overview">
          <div className="category-panel">
            <h2>{t("Det här brukar ingå", "What is usually included")}</h2>
            <ul className="check-list">{category.inclusions.map((item) => <li key={item}>{optionLabel(inclusionOptions, item, locale)}</li>)}</ul>
            <p className="category-panel-note">{t("Varje offert visar exakt vad som ingår, så att du kan jämföra punkt för punkt.", "Each quote shows exactly what is included so you can compare item by item.")}</p>
          </div>
          <div className="category-panel category-panel-soft">
            <h2>{t("Bra att ha med i förfrågan", "Useful to include in your request")}</h2>
            <ul className="check-list">{category.checklist.map((item) => <li key={item.sv}>{item[locale]}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section section-sky" id="prisexempel">
        <div className="container">
          <SectionHeading eyebrow={t("Prisexempel", "Price examples")} title={t(`Vad kostar ${lower}?`, `What does ${lower} cost?`)} description={t("Exemplen är illustrativa intervall i den lokala demon, exklusive moms. Ditt pris beror på omfattning och underlag.", "The examples are illustrative ranges in the local demo, excluding VAT. Your price depends on scope and records.")} />
          <div className="comparison-table-wrap">
            <table className="comparison-table price-example-table">
              <caption className="visually-hidden">{t(`Prisexempel för ${name}`, `Price examples for ${name}`)}</caption>
              <thead><tr><th scope="col">{t("Exempel", "Example")}</th><th scope="col">{t("Vanligt prisintervall", "Typical price range")}</th></tr></thead>
              <tbody>{category.priceExamples.map((example) => <tr key={example.label.sv}><th scope="row">{example.label[locale]}</th><td>{example.price[locale]}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="category-start-wrap">
            <h2 className="category-start-title">{t("Få priser för just ditt företag", "Get prices for your business")}</h2>
            <CategoryStartForm defaultService={category.serviceId} compact />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container"><BuyerSteps ctaHref={flowHref} ctaLabel={t("Beskriv ditt uppdrag →", "Describe your assignment →")} /></div>
      </section>

      {matchingAgencies.length > 0 && (
        <section className="section section-sky">
          <div className="container">
            <SectionHeading eyebrow={t("Exempel på byråer", "Example firms")} title={t(`Byråer som erbjuder ${lower}`, `Firms offering ${lower}`)} description={t("Fiktiva demoprofiler. Alla byråer i katalogen kan lämna offert på öppna uppdrag.", "Fictional demo profiles. Every firm in the directory can quote on open assignments.")} />
            <div className="agency-grid">{matchingAgencies.map((agency) => <AgencyCard key={agency.id} agency={agency} />)}</div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow={t("Vanliga frågor", "Frequently asked questions")} title={t(`Om ${lower}`, `About ${lower}`)} centered />
          <div className="faq-wrap"><FAQAccordion items={faqs} /></div>
        </div>
      </section>

      <section className="section section-sky">
        <div className="container">
          <SectionHeading eyebrow={t("Per ort", "By city")} title={t(`${name} nära dig`, `${name} near you`)} />
          <nav className="related-cities" aria-label={t(`${name} per ort`, `${name} by city`)}>
            {cities.map((city) => {
              const cityName = localizeCity(city, locale).name;
              return <Link key={city.slug} href={`/uppdrag/${category.slug}/${city.slug}`}>{t(`${name} i ${cityName}`, `${name} in ${cityName}`)}</Link>;
            })}
          </nav>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow={t("Fler kategorier", "More categories")} title={t("Andra ekonomiuppdrag", "Other finance assignments")} />
          <CategoryGrid exclude={category.slug} />
        </div>
      </section>

      <CTASection
        title={t("Redo att jämföra offerter?", "Ready to compare quotes?")}
        text={t("Beskriv ditt uppdrag på några minuter. Du väljer själv om du vill anta någon offert.", "Describe your assignment in a few minutes. You decide whether to accept any quote.")}
        primaryHref={flowHref}
        primaryLabel={t("Beskriv ditt uppdrag", "Describe your assignment")}
        secondaryHref="/priskalkylator"
        secondaryLabel={t("Räkna på priset", "Estimate the price")}
      />
    </>
  );
}
