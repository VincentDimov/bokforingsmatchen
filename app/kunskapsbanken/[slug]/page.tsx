import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { CTASection } from "@/components/CTASection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { articles, getArticleBySlug, getRelatedArticles } from "@/data/articles";
import type { Article, ArticleBlock } from "@/data/types";
import { isReferenceArticleSlug } from "@/data/reference-routes";

type PageProps = { params: Promise<{ slug: string }> };

function humanize(slug: string) {
  const text = decodeURIComponent(slug).replace(/[-_]+/g, " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "Redovisningsguide";
}

function fallbackArticle(slug: string): Article {
  const title = humanize(slug);
  return {
    slug,
    title,
    excerpt: "En lokal demoguide med praktiska utgångspunkter för att skapa tydligare rutiner i företagets ekonomi.",
    category: "Redovisningstips",
    publishedAt: "2026-09-09",
    readingTime: 4,
    author: "Redaktionen på Bokföringsmatchen",
    image: null,
    visual: { tone: "sky", label: "Ekonomiguide", alt: "Abstrakt lokal illustration för en ekonomiguide" },
    content: [
      { type: "paragraph", text: "Den här adressen hanteras av den dynamiska artikelmallen i den lokala demon. Innehållet är medvetet generellt och ersätter inte rådgivning för en specifik situation." },
      { type: "heading", level: 2, text: "Skapa en enkel grundrutin" },
      { type: "paragraph", text: "Samla underlag på en plats, stäm av regelbundet och skriv ned frågor när de uppstår. Det gör det lättare att använda bokföringen som underlag för beslut." },
      { type: "list", items: ["Ha ett bestämt flöde för kvitton och fakturor.", "Följ upp avvikelser innan nästa deklarationsdatum.", "Ta hjälp när regler eller transaktioner blir mer komplexa."] },
    ],
    seoTitle: `${title} | Bokföringsmatchen`,
    seoDescription: "En lokal demoguide om företagets ekonomi och återkommande redovisningsrutiner.",
  };
}

function resolveArticle(slug: string) {
  if (!slug || (!getArticleBySlug(slug) && !isReferenceArticleSlug(slug))) notFound();
  return getArticleBySlug(slug) ?? fallbackArticle(slug);
}

function toAnchor(value: string) {
  return value.toLocaleLowerCase("sv-SE").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function serialiseJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = resolveArticle(slug);
  return { title: article.seoTitle, description: article.seoDescription, alternates: { canonical: `/kunskapsbanken/${article.slug}` }, openGraph: { title: article.seoTitle, description: article.seoDescription, type: "article" } };
}

function ArticleBlockView({ block }: { block: ArticleBlock }) {
  if (block.type === "heading") {
    const Heading = `h${block.level}` as "h2" | "h3";
    return <Heading id={toAnchor(block.text)}>{block.text}</Heading>;
  }
  if (block.type === "list") return <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
  if (block.type === "callout") return <aside className="article-callout"><strong>{block.title}</strong><p>{block.text}</p></aside>;
  return <p>{block.text}</p>;
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = resolveArticle(slug);
  const related = getArticleBySlug(slug) ? getRelatedArticles(article) : articles.slice(0, 3);
  const date = new Intl.DateTimeFormat("sv-SE", { day: "numeric", month: "long", year: "numeric" }).format(new Date(article.publishedAt));
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: article.title, datePublished: article.publishedAt, author: { "@type": "Organization", name: "Bokföringsmatchen (lokal demo)" }, description: article.excerpt, isPartOf: { "@type": "WebSite", name: "Bokföringsmatchen" } };
  return (
    <>
      <article><div className="container article-shell"><div><header className="article-header"><Breadcrumbs items={[{ label: "Kunskapsbanken", href: "/kunskapsbanken" }, { label: article.title }]} /><span className="article-category">{article.category}</span><h1>{article.title}</h1><p className="article-lead">{article.excerpt}</p><p className="article-meta">{date} · {article.readingTime} min läsning · {article.author}</p></header><div className="article-hero-image" role="img" aria-label={article.visual.alt} /><div className="article-content">{article.content.map((block, index) => <ArticleBlockView key={`${block.type}-${index}`} block={block} />)}</div></div><aside className="article-side"><p>I den här artikeln</p>{article.content.filter((block): block is Extract<ArticleBlock, { type: "heading" }> => block.type === "heading").map((block) => <Link key={block.text} href={`#${toAnchor(block.text)}`}>{block.text}</Link>)}</aside></div></article>
      <CTASection title="Vill du ha hjälp att sätta rutinen?" text="Jämför byråer utifrån det som är viktigt för din verksamhet – från löpande bokföring till rådgivning." primaryHref="/sok-byra" primaryLabel="Sök byrå" />
      <section className="section section-sky"><div className="container"><h2>Fler guider</h2><div className="article-grid">{related.map((item) => <ArticleCard key={item.slug} article={item} />)}</div></div></section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(jsonLd) }} />
    </>
  );
}
