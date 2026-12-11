import { Breadcrumbs } from "@/components/Breadcrumbs";

/** Shared hero for the firm account pages (server component). */
export function AgencyPageHero({ eyebrow, title, intro, crumbs }: { eyebrow: string; title: string; intro?: string; crumbs: Array<{ label: string; href?: string }> }) {
  return (
    <section className="page-hero account-hero account-hero-compact">
      <div className="container">
        <Breadcrumbs items={crumbs} />
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
    </section>
  );
}
