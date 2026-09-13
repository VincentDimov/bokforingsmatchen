import Link from "next/link";

export function CTASection({
  title,
  text,
  primaryHref = "/fa-offert",
  primaryLabel = "Få gratis offert",
  secondaryHref,
  secondaryLabel,
}: {
  title: string;
  text: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="section">
      <div className="container">
        <div className="cta-panel">
          <div>
            <p className="eyebrow eyebrow-light">Matchning på dina villkor</p>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="cta-actions">
            <Link href={primaryHref} className="button button-orange">{primaryLabel}</Link>
            {secondaryHref && secondaryLabel && <Link href={secondaryHref} className="button button-ghost-light">{secondaryLabel}</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
