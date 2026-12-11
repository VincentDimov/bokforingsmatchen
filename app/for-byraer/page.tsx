import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CTASection } from "@/components/CTASection";
import { FAQAccordion } from "@/components/FAQAccordion";
import { SectionHeading } from "@/components/SectionHeading";
import { getServerLanguage } from "@/lib/i18n-server";
import { serialiseJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  const title = t("För byråer – ta emot ekonomiuppdrag", "For firms – receive finance assignments");
  const description = t(
    "Se uppdrag från företag och privatpersoner som söker redovisning, lön, revision och rådgivning. Lämna offert och bygg omdömen.",
    "See assignments from businesses and individuals seeking accounting, payroll, audit and advice. Send quotes and build reviews.",
  );
  return { title, description, alternates: { canonical: "/for-byraer" }, openGraph: { title, description, url: "/for-byraer" } };
}

export default async function ForFirmsPage() {
  const { t } = await getServerLanguage();
  const steps = [
    [t("Bevaka det ni är bäst på", "Watch what you do best"), t("Välj orter och tjänster. Nya uppdrag som matchar markeras och räknas i notisikonen.", "Choose cities and services. New matching assignments are highlighted and counted in the notification icon.")],
    [t("Läs uppdraget i lugn och ro", "Read the assignment calmly"), t("Omfattning, system, budget och följdfrågor finns samlade. Köparens kontaktuppgifter skyddas tills ni vinner uppdraget.", "Scope, software, budget and follow-up answers are in one place. The buyer's contact details stay protected until you win the assignment.")],
    [t("Lämna en jämförbar offert", "Send a comparable quote"), t("Ange prismodell, vad som ingår och när ni kan starta. Köparen ser er offert bredvid högst fyra andra.", "State the pricing model, what is included and when you can start. The buyer sees your quote next to at most four others.")],
    [t("Vinn och få omdömen", "Win and collect reviews"), t("När köparen accepterar får ni kontaktuppgifterna. Efter uppdraget visas omdömet på er profil.", "When the buyer accepts, you receive the contact details. After the assignment the review appears on your profile.")],
  ];
  const faqs = [
    { question: t("Hur många byråer kan lämna offert på samma uppdrag?", "How many firms can quote on the same assignment?"), answer: t("Högst fem. Därefter spärras uppdraget för nya offerter, så att köparen får ett hanterbart urval och ni konkurrerar med ett fåtal.", "At most five. After that the assignment is closed to new quotes, so the buyer gets a manageable choice and you compete with only a few others.") },
    { question: t("Ser vi köparens kontaktuppgifter direkt?", "Do we see the buyer's contact details straight away?"), answer: t("Nej. Ni ser ort, bolagsform och omfattning. Namn, e-post och telefon visas när köparen accepterar er offert. Under tiden kan ni skriva till köparen i tjänsten.", "No. You see the city, company form and scope. Name, email and phone are revealed when the buyer accepts your quote. Meanwhile you can message the buyer in the service.") },
    { question: t("Vad kostar det att lämna offert?", "What does it cost to send a quote?"), answer: t("I demon visas två illustrativa modeller: en kredit per lämnad offert eller ett fast månadspris med fri offertering. Ingen betalning sker.", "The demo shows two illustrative models: one credit per quote sent or a fixed monthly fee with unlimited quoting. No payment is taken.") },
  ];
  const structuredData = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(structuredData) }} />
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: t("För byråer", "For firms") }]} />
          <p className="eyebrow">{t("För redovisningsbyråer, revisorer och lönekonsulter", "For accounting firms, auditors and payroll specialists")}</p>
          <h1>{t("Nya kunder som redan har beskrivit vad de behöver", "New clients who have already described what they need")}</h1>
          <p>{t("Köpare beskriver sina ekonomiuppdrag med omfattning, system och budget. Ni väljer vilka uppdrag ni vill offerera på – och konkurrerar med högst fyra andra.", "Buyers describe their finance assignments with scope, software and budget. You choose which ones to quote on – and compete with at most four others.")}</p>
          <div className="hero-actions hero-actions-left">
            <Link className="button button-primary" href="/byra/uppdrag">{t("Se öppna uppdrag (demo)", "See open assignments (demo)")}</Link>
            <Link className="button button-outline" href="/logga-in?roll=byra">{t("Logga in som byrå (demo)", "Sign in as a firm (demo)")}</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container how-panel">
          <div className="panel-heading"><h2>{t("Så fungerar det för byråer", "How it works for firms")}</h2><Link href="/byra/uppdrag">{t("Till uppdragen →", "To the assignments →")}</Link></div>
          <ol className="how-grid how-grid-four">
            {steps.map(([heading, text], index) => <li className="how-step" key={heading}><p className="how-step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</p><h3>{heading}</h3><p>{text}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section section-sky">
        <div className="container value-grid">
          <article className="value-card"><span className="value-icon" aria-hidden="true">◎</span><h3>{t("Tydliga förfrågningar", "Clear requests")}</h3><p>{t("Varje kategori har egna följdfrågor, så att ni kan räkna rätt från början.", "Each category has its own follow-up questions so you can price correctly from the start.")}</p></article>
          <article className="value-card"><span className="value-icon" aria-hidden="true">5</span><h3>{t("Högst fem offerter", "At most five quotes")}</h3><p>{t("Ingen budgivning mot hela marknaden – köparen jämför ett överskådligt urval.", "No bidding against the whole market – the buyer compares a manageable selection.")}</p></article>
          <article className="value-card"><span className="value-icon" aria-hidden="true">★</span><h3>{t("Omdömen som syns", "Reviews that show")}</h3><p>{t("Avslutade uppdrag ger verifierade omdömen på er byråprofil.", "Completed assignments produce verified reviews on your firm profile.")}</p></article>
        </div>
      </section>

      <section className="section" id="prismodell">
        <div className="container">
          <SectionHeading eyebrow={t("Prismodell (illustrativ)", "Pricing model (illustrative)")} title={t("Betala per offert eller offerera fritt", "Pay per quote or quote freely")} description={t("Båda modellerna är demo. Inga betalningar sker och krediter fylls på med en knapp.", "Both models are demo only. No payments are taken and credits are topped up with a button.")} />
          <div className="plan-grid">
            <article className="category-panel"><h3>{t("Per offert", "Per quote")}</h3><p className="plan-price">{t("1 kredit / offert", "1 credit / quote")}</p><p>{t("Passar byråer som vill välja ut ett fåtal uppdrag. I demon motsvarar en kredit 149 kr.", "Suits firms that pick a few assignments. In the demo one credit equals SEK 149.")}</p></article>
            <article className="category-panel category-panel-soft"><h3>{t("Fri offertering", "Unlimited quoting")}</h3><p className="plan-price">{t("1 495 kr / mån", "SEK 1,495 / month")}</p><p>{t("Passar byråer som vill offerera löpande inom sina bevakningar.", "Suits firms that want to quote continuously within their watches.")}</p></article>
          </div>
          <p className="account-hint" style={{ marginTop: 18 }}><Link className="text-link" href="/priser#marknadsplats">{t("Jämför med katalogpaketen under Priser", "Compare with the directory plans under Pricing")}</Link></p>
        </div>
      </section>

      <section className="section section-sky">
        <div className="container">
          <SectionHeading eyebrow={t("Mer för byråer", "More for firms")} title={t("Synas, ansluta och växa", "Get seen, join and grow")} />
          <div className="link-cards">
            <Link className="category-card" href="/anslut-foretag"><span className="category-icon" aria-hidden="true">+</span><span className="category-card-text"><strong>{t("Anslut din byrå", "List your firm")}</strong><span>{t("Skapa en intresseanmälan för en egen profil.", "Register interest for your own profile.")}</span></span><span className="category-arrow" aria-hidden="true">→</span></Link>
            <Link className="category-card" href="/for-manga-kunder"><span className="category-icon" aria-hidden="true">↺</span><span className="category-card-text"><strong>{t("För många kunder?", "Too many clients?")}</strong><span>{t("Hitta en partner som kan ta över uppdrag.", "Find a partner to take over assignments.")}</span></span><span className="category-arrow" aria-hidden="true">→</span></Link>
            <Link className="category-card" href="/priser"><span className="category-icon" aria-hidden="true">%</span><span className="category-card-text"><strong>{t("Priser för byråer", "Pricing for firms")}</strong><span>{t("Katalogpaket och marknadsplatsmodell.", "Directory plans and marketplace model.")}</span></span><span className="category-arrow" aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow={t("Vanliga frågor", "Frequently asked questions")} title={t("Frågor från byråer", "Questions from firms")} centered />
          <div className="faq-wrap"><FAQAccordion items={faqs} /></div>
        </div>
      </section>

      <CTASection
        title={t("Prova byråvyn i demon", "Try the firm view in the demo")}
        text={t("Välj en fiktiv byrå, filtrera uppdrag och lämna en offert. Byt sedan till köparrollen och se hur den tas emot.", "Choose a fictional firm, filter assignments and send a quote. Then switch to the buyer role and see how it is received.")}
        primaryHref="/logga-in?roll=byra"
        primaryLabel={t("Logga in som byrå (demo)", "Sign in as a firm (demo)")}
        secondaryHref="/uppdrag"
        secondaryLabel={t("Se kategorierna", "See the categories")}
      />
    </>
  );
}
