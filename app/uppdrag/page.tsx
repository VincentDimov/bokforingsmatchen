import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CTASection } from "@/components/CTASection";
import { SectionHeading } from "@/components/SectionHeading";
import { BuyerSteps } from "@/components/marketplace/BuyerSteps";
import { CategoryGrid } from "@/components/marketplace/CategoryGrid";
import { CategoryStartForm } from "@/components/marketplace/CategoryStartForm";
import { marketplaceCategories } from "@/data/marketplace-categories";
import { getServerLanguage } from "@/lib/i18n-server";
import { serialiseJsonLd, siteUrl } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  const title = t("Ekonomiuppdrag – få offerter från byråer", "Finance assignments – get quotes from firms");
  const description = t(
    "Beskriv ett ekonomiuppdrag gratis och få upp till fem offerter på bokföring, lön, bokslut, revision, deklaration och mer.",
    "Describe a finance assignment for free and receive up to five quotes for bookkeeping, payroll, year-end, audit, tax returns and more.",
  );
  return { title, description, alternates: { canonical: "/uppdrag" }, openGraph: { title, description, url: "/uppdrag" } };
}

export default async function AssignmentsIndexPage() {
  const { locale, t } = await getServerLanguage();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t("Kategorier för ekonomiuppdrag", "Finance assignment categories"),
    itemListElement: marketplaceCategories.map((category, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: category.name[locale],
      url: `${siteUrl}/uppdrag/${category.slug}`,
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(structuredData) }} />
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: t("Ekonomiuppdrag", "Finance assignments") }]} />
          <p className="eyebrow">{t("Offerter på ekonomiuppdrag", "Quotes for finance assignments")}</p>
          <h1>{t("Beskriv uppdraget en gång – få upp till fem offerter", "Describe the assignment once – receive up to five quotes")}</h1>
          <p>{t("Välj den ekonomitjänst du behöver. Byråer, revisorer och lönekonsulter som passar uppdraget lämnar offerter som du jämför i lugn och ro.", "Choose the finance service you need. Firms, auditors and payroll specialists that suit the assignment send quotes for you to compare at your own pace.")}</p>
          <CategoryStartForm />
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow={t("Kategorier", "Categories")} title={t("Vilket uppdrag gäller det?", "Which kind of assignment is it?")} description={t("Varje kategori har egna följdfrågor så att offerterna blir jämförbara.", "Each category has its own follow-up questions so the quotes are comparable.")} />
          <CategoryGrid />
        </div>
      </section>
      <section className="section section-tight">
        <div className="container"><BuyerSteps /></div>
      </section>
      <CTASection
        title={t("Arbetar du på en byrå?", "Do you work at an accounting firm?")}
        text={t("Se öppna uppdrag, filtrera på ort och tjänst och lämna offerter i demons byråvy.", "See open assignments, filter by city and service and send quotes in the demo's firm view.")}
        primaryHref="/for-byraer"
        primaryLabel={t("För byråer", "For firms")}
        secondaryHref="/byra/uppdrag"
        secondaryLabel={t("Se öppna uppdrag", "See open assignments")}
      />
    </>
  );
}
