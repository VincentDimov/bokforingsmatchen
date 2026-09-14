import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { CTASection } from "@/components/CTASection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getArticleBySlug, getArticles, getRelatedArticles } from "@/data/articles";
import { localizeArticleCategory } from "@/data/localization";
import type { Article, ArticleBlock } from "@/data/types";
import { isReferenceArticleSlug } from "@/data/reference-routes";
import { localeTag, type Locale } from "@/lib/i18n";
import { getServerLanguage } from "@/lib/i18n-server";

type PageProps = { params: Promise<{ slug: string }> };

const fallbackTitles: Record<string, { sv: string; en: string }> = {
  "finago-ny-nordisk-plattform-for-redovisningsbyraer": {
    sv: "Finago – ny nordisk plattform för redovisningsbyråer",
    en: "Finago – a new Nordic platform for accounting firms",
  },
  "vad-kostar-en-redovisningsbyra": {
    sv: "Vad kostar en redovisningsbyrå?",
    en: "How much does an accounting firm cost?",
  },
  "kassaflode-och-ai-sa-hjalper-din-redovisningsbyra-dig-att-vaxa": {
    sv: "Kassaflöde och AI – så hjälper din redovisningsbyrå dig att växa",
    en: "Cash flow and AI – how your accounting firm helps you grow",
  },
  "vad-ar-likviditet": { sv: "Vad är likviditet?", en: "What is liquidity?" },
  soliditet: { sv: "Soliditet", en: "Equity ratio" },
  "hitta-ratt-redovisningsbyra": {
    sv: "Hitta rätt redovisningsbyrå",
    en: "Find the right accounting firm",
  },
  "fran-enskild-firma-till-aktiebolag": {
    sv: "Från enskild firma till aktiebolag",
    en: "From sole trader to limited company",
  },
  "verifikationshantering-24sevenoffice": {
    sv: "Verifikationshantering i 24SevenOffice",
    en: "Voucher management in 24SevenOffice",
  },
  "vad-ar-bokforing": { sv: "Vad är bokföring?", en: "What is bookkeeping?" },
  "valja-bokforingsprogram": {
    sv: "Välja bokföringsprogram",
    en: "Choosing accounting software",
  },
  koncernredovisning: { sv: "Koncernredovisning", en: "Group accounting" },
  milersattning: { sv: "Milersättning", en: "Mileage allowance" },
};

function humanize(slug: string, locale: Locale) {
  const knownTitle = fallbackTitles[slug];
  if (knownTitle) return knownTitle[locale];
  const text = decodeURIComponent(slug).replace(/[-_]+/g, " ").trim();
  if (!text) return locale === "en" ? "Accounting guide" : "Redovisningsguide";
  return text.charAt(0).toLocaleUpperCase(localeTag(locale)) + text.slice(1);
}

function fallbackArticle(slug: string, locale: Locale): Article {
  const title = humanize(slug, locale);
  const isEnglish = locale === "en";
  return {
    slug,
    title,
    excerpt: isEnglish
      ? "A local demo guide with practical starting points for creating clearer financial routines in your business."
      : "En lokal demoguide med praktiska utgångspunkter för att skapa tydligare rutiner i företagets ekonomi.",
    category: "Redovisningstips",
    publishedAt: "2026-09-09",
    readingTime: 4,
    author: isEnglish
      ? "The Bokföringsmatchen editorial team"
      : "Redaktionen på Bokföringsmatchen",
    image: null,
    visual: {
      tone: "sky",
      label: isEnglish ? "Finance guide" : "Ekonomiguide",
      alt: isEnglish
        ? "Abstract local illustration for a finance guide"
        : "Abstrakt lokal illustration för en ekonomiguide",
    },
    content: [
      {
        type: "paragraph",
        text: isEnglish
          ? "This address is handled by the dynamic article template in the local demo. The content is intentionally general and does not replace advice for a specific situation."
          : "Den här adressen hanteras av den dynamiska artikelmallen i den lokala demon. Innehållet är medvetet generellt och ersätter inte rådgivning för en specifik situation.",
      },
      {
        type: "heading",
        level: 2,
        text: isEnglish ? "Create a simple core routine" : "Skapa en enkel grundrutin",
      },
      {
        type: "paragraph",
        text: isEnglish
          ? "Keep records in one place, reconcile them regularly and write down questions as they arise. This makes it easier to use the accounts as a basis for decisions."
          : "Samla underlag på en plats, stäm av regelbundet och skriv ned frågor när de uppstår. Det gör det lättare att använda bokföringen som underlag för beslut.",
      },
      {
        type: "list",
        items: isEnglish
          ? [
              "Use a consistent process for receipts and invoices.",
              "Follow up discrepancies before the next filing date.",
              "Seek support when rules or transactions become more complex.",
            ]
          : [
              "Ha ett bestämt flöde för kvitton och fakturor.",
              "Följ upp avvikelser innan nästa deklarationsdatum.",
              "Ta hjälp när regler eller transaktioner blir mer komplexa.",
            ],
      },
    ],
    seoTitle: `${title} | Bokföringsmatchen`,
    seoDescription: isEnglish
      ? "A local demo guide to business finance and recurring accounting routines."
      : "En lokal demoguide om företagets ekonomi och återkommande redovisningsrutiner.",
  };
}

function resolveArticle(slug: string, locale: Locale) {
  const article = getArticleBySlug(slug, locale);
  if (!slug || (!article && !isReferenceArticleSlug(slug))) notFound();
  return article ?? fallbackArticle(slug, locale);
}

function toAnchor(value: string, locale: Locale) {
  return value
    .toLocaleLowerCase(localeTag(locale))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function serialiseJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getServerLanguage();
  const article = resolveArticle(slug, locale);
  const canonicalPath = `/kunskapsbanken/${article.slug}`;
  return {
    title: { absolute: article.seoTitle },
    description: article.seoDescription,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: article.seoTitle,
      description: article.seoDescription,
      type: "article",
      locale: locale === "en" ? "en_GB" : "sv_SE",
      siteName: "Bokföringsmatchen",
      url: canonicalPath,
      publishedTime: article.publishedAt,
    },
    twitter: {
      card: "summary",
      title: article.seoTitle,
      description: article.seoDescription,
    },
  };
}

function ArticleBlockView({ block, locale }: { block: ArticleBlock; locale: Locale }) {
  if (block.type === "heading") {
    const Heading = `h${block.level}` as "h2" | "h3";
    return <Heading id={toAnchor(block.text, locale)}>{block.text}</Heading>;
  }
  if (block.type === "list") return <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
  if (block.type === "callout") return <aside className="article-callout"><strong>{block.title}</strong><p>{block.text}</p></aside>;
  return <p>{block.text}</p>;
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const { locale, t } = await getServerLanguage();
  const article = resolveArticle(slug, locale);
  const related = getArticleBySlug(slug, locale)
    ? getRelatedArticles(article, 3, locale)
    : getArticles(locale).slice(0, 3);
  const date = new Intl.DateTimeFormat(localeTag(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(article.publishedAt));
  const headings = article.content.filter(
    (block): block is Extract<ArticleBlock, { type: "heading" }> => block.type === "heading",
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.publishedAt,
    author: {
      "@type": "Organization",
      name: t("Bokföringsmatchen (lokal demo)", "Bokföringsmatchen (local demo)"),
    },
    description: article.excerpt,
    inLanguage: localeTag(locale),
    isPartOf: {
      "@type": "WebSite",
      name: "Bokföringsmatchen",
      inLanguage: localeTag(locale),
    },
  };

  return (
    <>
      <article>
        <div className="container article-shell">
          <div>
            <header className="article-header">
              <Breadcrumbs
                items={[
                  {
                    label: t("Kunskapsbanken", "Knowledge bank"),
                    href: "/kunskapsbanken",
                  },
                  { label: article.title },
                ]}
              />
              <span className="article-category">
                {localizeArticleCategory(article.category, locale)}
              </span>
              <h1>{article.title}</h1>
              <p className="article-lead">{article.excerpt}</p>
              <p className="article-meta">
                {date} · {article.readingTime.toLocaleString(localeTag(locale))}{" "}
                {t("min läsning", "min read")} · {article.author}
              </p>
            </header>
            <div className="article-hero-image" role="img" aria-label={article.visual.alt} />
            <div className="article-content">
              {article.content.map((block, index) => (
                <ArticleBlockView
                  key={`${block.type}-${index}`}
                  block={block}
                  locale={locale}
                />
              ))}
            </div>
          </div>
          {headings.length > 0 && (
            <aside
              className="article-side"
              aria-label={t("Artikelns innehåll", "Article contents")}
            >
              <p>{t("I den här artikeln", "In this article")}</p>
              {headings.map((block) => (
                <Link key={block.text} href={`#${toAnchor(block.text, locale)}`}>
                  {block.text}
                </Link>
              ))}
            </aside>
          )}
        </div>
      </article>

      <CTASection
        title={t(
          "Vill du ha hjälp att sätta rutinen?",
          "Would you like help putting the routine in place?",
        )}
        text={t(
          "Jämför byråer utifrån det som är viktigt för din verksamhet – från löpande bokföring till rådgivning.",
          "Compare accounting firms based on what matters to your business, from day-to-day bookkeeping to advisory services.",
        )}
        primaryHref="/sok-byra"
        primaryLabel={t("Sök byrå", "Find an accountant")}
      />

      <section className="section section-sky">
        <div className="container">
          <h2>{t("Fler guider", "More guides")}</h2>
          <div className="article-grid">
            {related.map((item) => (
              <ArticleCard key={item.slug} article={item} />
            ))}
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serialiseJsonLd(jsonLd) }}
      />
    </>
  );
}
