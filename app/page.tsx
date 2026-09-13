import type { Metadata } from "next";
import Link from "next/link";
import { AgencyCard } from "@/components/AgencyCard";
import { CTASection } from "@/components/CTASection";
import { FAQAccordion } from "@/components/FAQAccordion";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceCard } from "@/components/ServiceCard";
import { featuredAgencies } from "@/data/agencies";
import { getFaqsByCategory } from "@/data/faqs";
import { services } from "@/data/services";

export const metadata: Metadata = {
  title: "Hitta rätt redovisningsbyrå",
  description: "Jämför lokala demo-byråer, prova prisuppskattning och skicka en kostnadsfri offertförfrågan lokalt.",
};

const serviceIcons: Record<string, string> = {
  receipt: "▤",
  calculator: "＋",
  "file-check": "✓",
  "badge-percent": "%",
  chart: "↗",
  rocket: "↗",
};

export default function HomePage() {
  const homeFaqs = getFaqsByCategory("general").slice(0, 4);
  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <p className="eyebrow">En trygg start för företagets ekonomi</p>
          <h1>Hitta en redovisningsbyrå som passar ditt företag.</h1>
          <div className="hero-actions">
            <Link href="/fa-offert" className="button button-primary">Matcha mig med en byrå</Link>
            <Link href="/sok-byra" className="button button-outline">Sök och jämför själv</Link>
          </div>
          <dl className="trust-points">
            <div><dt>100% kostnadsfritt</dt><dd>Du väljer själv om du vill gå vidare.</dd></div>
            <div><dt>Svar inom 24h</dt><dd>I denna demo sparas svar lokalt direkt.</dd></div>
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container how-panel">
          <div className="panel-heading">
            <h2>Så fungerar det</h2>
            <Link href="/fa-offert">Få gratis offert →</Link>
          </div>
          <div className="how-grid">
            <article className="how-step"><p className="how-step-number">01</p><h3>Berätta kort om behovet</h3><p>Välj tjänster, företagstyp och ungefärlig omfattning. Det tar bara ett par minuter.</p></article>
            <article className="how-step"><p className="how-step-number">02</p><h3>Hitta relevanta profiler</h3><p>Filtrera på ort, språk, kompetens och arbetssätt för att jämföra på dina villkor.</p></article>
            <article className="how-step"><p className="how-step-number">03</p><h3>Välj din partner</h3><p>Jämför alternativ och ta nästa steg när du känner att upplägget passar.</p></article>
          </div>
        </div>
      </section>

      <section className="section section-sky">
        <div className="container">
          <SectionHeading eyebrow="Våra tjänster" title="Vad kan en byrå hjälpa dig med?" description="Professionell hjälp med hela eller delar av företagets ekonomi." />
          <div className="service-grid">
            {services.map((service) => (
              <ServiceCard key={service.id} title={service.name} description={service.description} tags={[service.shortName, service.priceHint]} icon={serviceIcons[service.icon]} href={service.href} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="agency-section-top">
            <SectionHeading eyebrow="Utvalda profiler" title="Byråer som är redo att hjälpa" description="Exempelprofiler med tydliga kompetenser, arbetssätt och prisindikationer." />
            <Link href="/sok-byra" className="button button-outline">Se alla byråer</Link>
          </div>
          <div className="agency-grid">{featuredAgencies.slice(0, 3).map((agency) => <AgencyCard key={agency.id} agency={agency} />)}</div>
        </div>
      </section>

      <section className="section section-sky">
        <div className="container value-grid">
          <article className="value-card"><span className="value-icon">◎</span><h3>Jämför i din takt</h3><p>Se vilka tjänster, språk och arbetssätt som faktiskt passar din verksamhet.</p></article>
          <article className="value-card"><span className="value-icon">✓</span><h3>Tydliga signaler</h3><p>Verifiering, auktorisation och fast pris är enkla att se direkt i profilen.</p></article>
          <article className="value-card"><span className="value-icon">↗</span><h3>Mer koll på priset</h3><p>Prova kalkylatorn innan du ber om en offert och få en rimlig utgångspunkt.</p></article>
        </div>
      </section>

      <CTASection title="Vill du slippa leta på egen hand?" text="Beskriv kort vad du behöver, så visar offertflödet hur en tydlig första matchning kan fungera." secondaryHref="/priskalkylator" secondaryLabel="Räkna på priset" />

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Vanliga frågor" title="Bra att veta innan du väljer byrå" centered />
          <div className="faq-wrap"><FAQAccordion items={homeFaqs} /></div>
        </div>
      </section>
    </>
  );
}
