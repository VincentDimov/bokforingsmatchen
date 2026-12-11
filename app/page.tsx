import type { Metadata } from "next";
import Link from "next/link";
import { AgencyCard } from "@/components/AgencyCard";
import { CTASection } from "@/components/CTASection";
import { FAQAccordion } from "@/components/FAQAccordion";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceCard } from "@/components/ServiceCard";
import { BuyerSteps } from "@/components/marketplace/BuyerSteps";
import { CategoryGrid } from "@/components/marketplace/CategoryGrid";
import { CategoryStartForm } from "@/components/marketplace/CategoryStartForm";
import { LatestReviews } from "@/components/marketplace/LatestReviews";
import { cities } from "@/data/cities";
import { marketplaceCategories } from "@/data/marketplace-categories";
import { MAX_QUOTES_PER_JOB } from "@/lib/marketplace/types";
import { agencies, featuredAgencies } from "@/data/agencies";
import { getFaqsByCategory } from "@/data/faqs";
import { localizeFaq, localizeService } from "@/data/localization";
import { services } from "@/data/services";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();

  return {
    title: t("Hitta rätt redovisningsbyrå", "Find the right accounting firm"),
    description: t(
      "Jämför lokala demo-byråer, prova prisuppskattning och skicka en kostnadsfri offertförfrågan lokalt.",
      "Compare local demo firms, estimate your price and submit a free quote request locally.",
    ),
  };
}

const serviceIcons: Record<string, string> = {
  receipt: "▤",
  calculator: "＋",
  "file-check": "✓",
  "badge-percent": "%",
  chart: "↗",
  rocket: "↗",
};

export default async function HomePage() {
  const { locale, t } = await getServerLanguage();
  const homeFaqs = getFaqsByCategory("general").slice(0, 4).map((faq) => localizeFaq(faq, locale));
  const localizedServices = services.map((service) => localizeService(service, locale));

  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <p className="eyebrow">{t("En trygg start för företagets ekonomi", "A confident start for your company finances")}</p>
          <h1>{t("Hitta en redovisningsbyrå som passar ditt företag.", "Find an accounting firm that fits your business.")}</h1>
          <p className="hero-lead">{t("Beskriv ditt ekonomiuppdrag en gång och få upp till fem offerter från byråer att jämföra – eller sök och välj själv.", "Describe your finance assignment once and receive up to five quotes from firms to compare – or search and choose yourself.")}</p>
          <CategoryStartForm />
          <div className="hero-actions">
            <Link href="/fa-offert" className="button button-primary">{t("Matcha mig med en byrå", "Match me with a firm")}</Link>
            <Link href="/sok-byra" className="button button-outline">{t("Sök och jämför själv", "Search and compare")}</Link>
          </div>
          <dl className="trust-points">
            <div><dt>{t("100% kostnadsfritt", "100% free")}</dt><dd>{t("Du väljer själv om du vill gå vidare.", "You decide whether you want to proceed.")}</dd></div>
            <div><dt>{t("Svar inom 24h", "Reply within 24 hours")}</dt><dd>{t("I denna demo sparas svar lokalt direkt.", "In this demo, responses are saved locally straight away.")}</dd></div>
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <BuyerSteps />
        </div>
      </section>

      <section className="section section-sky">
        <div className="container">
          <SectionHeading eyebrow={t("Våra tjänster", "Our services")} title={t("Vad kan en byrå hjälpa dig med?", "How can an accounting firm help?")} description={t("Professionell hjälp med hela eller delar av företagets ekonomi.", "Professional support with all or part of your company finances.")} />
          <div className="service-grid">
            {localizedServices.map((service) => (
              <ServiceCard key={service.id} title={service.name} description={service.description} tags={[service.shortName, service.priceHint]} icon={serviceIcons[service.icon]} href={service.href} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow={t("Uppdragstyper", "Assignment types")} title={t("Vilket uppdrag vill du ha offerter på?", "Which assignment would you like quotes for?")} description={t("Välj en kategori för att se vad som brukar ingå, prisexempel och vad byråerna behöver veta.", "Choose a category to see what is usually included, price examples and what firms need to know.")} />
          <CategoryGrid />
          <p className="section-more"><Link href="/uppdrag">{t("Alla uppdragstyper →", "All assignment types →")}</Link></p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="agency-section-top">
            <SectionHeading eyebrow={t("Utvalda profiler", "Featured profiles")} title={t("Byråer som är redo att hjälpa", "Firms ready to help")} description={t("Exempelprofiler med tydliga kompetenser, arbetssätt och prisindikationer.", "Sample profiles with clear expertise, working styles and price indications.")} />
            <Link href="/sok-byra" className="button button-outline">{t("Se alla byråer", "View all firms")}</Link>
          </div>
          <div className="agency-grid">{featuredAgencies.slice(0, 3).map((agency) => <AgencyCard key={agency.id} agency={agency} />)}</div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <dl className="stats-row" aria-label={t("Marknadsplatsen i siffror (demodata)", "The marketplace in numbers (demo data)")}>
            <div><dt>{t("Byråprofiler", "Firm profiles")}</dt><dd>{agencies.length}</dd></div>
            <div><dt>{t("Uppdragstyper", "Assignment types")}</dt><dd>{marketplaceCategories.length}</dd></div>
            <div><dt>{t("Orter", "Cities")}</dt><dd>{cities.length}</dd></div>
            <div><dt>{t("Offerter per uppdrag", "Quotes per assignment")}</dt><dd>{t(`upp till ${MAX_QUOTES_PER_JOB}`, `up to ${MAX_QUOTES_PER_JOB}`)}</dd></div>
          </dl>
          <p className="stats-note">{t("Siffrorna bygger på demodata i den här lokala versionen.", "The figures are based on demo data in this local version.")}</p>
          <SectionHeading eyebrow={t("Senaste omdömena", "Latest reviews")} title={t("Köpare om avslutade uppdrag", "Buyers on completed assignments")} description={t("Omdömen lämnas först när ett uppdrag har markerats som slutfört.", "Reviews can only be left once an assignment has been marked as completed.")} />
          <LatestReviews />
        </div>
      </section>

      <section className="section section-sky">
        <div className="container value-grid">
          <article className="value-card"><span className="value-icon">◎</span><h3>{t("Jämför i din takt", "Compare at your own pace")}</h3><p>{t("Se vilka tjänster, språk och arbetssätt som faktiskt passar din verksamhet.", "See which services, languages and working styles truly suit your business.")}</p></article>
          <article className="value-card"><span className="value-icon">✓</span><h3>{t("Tydliga signaler", "Clear signals")}</h3><p>{t("Verifiering, auktorisation och fast pris är enkla att se direkt i profilen.", "Verification, authorisation and fixed-price options are easy to spot in each profile.")}</p></article>
          <article className="value-card"><span className="value-icon">↗</span><h3>{t("Mer koll på priset", "A clearer view of pricing")}</h3><p>{t("Prova kalkylatorn innan du ber om en offert och få en rimlig utgångspunkt.", "Try the calculator before requesting a quote to get a useful starting point.")}</p></article>
        </div>
      </section>

      <CTASection title={t("Vill du slippa leta på egen hand?", "Would you rather not search on your own?")} text={t("Beskriv kort vad du behöver, så visar offertflödet hur en tydlig första matchning kan fungera.", "Briefly describe what you need and the quote flow will show how an initial match can work.")} secondaryHref="/priskalkylator" secondaryLabel={t("Räkna på priset", "Estimate the price")} />

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow={t("Vanliga frågor", "Frequently asked questions")} title={t("Bra att veta innan du väljer byrå", "Good to know before choosing a firm")} centered />
          <div className="faq-wrap"><FAQAccordion items={homeFaqs} /></div>
        </div>
      </section>
    </>
  );
}
