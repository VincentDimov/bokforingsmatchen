import Link from "next/link";

export function PricingCard({
  name,
  price,
  description,
  features,
  featured = false,
}: {
  name: string;
  price: string;
  description: string;
  features: string[];
  featured?: boolean;
}) {
  return (
    <article className={featured ? "pricing-card featured" : "pricing-card"}>
      {featured && <span className="pricing-badge">Mest populär</span>}
      <p className="pricing-name">{name}</p>
      <h3>{price}<small>/ mån</small></h3>
      <p>{description}</p>
      <ul>
        {features.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}
      </ul>
      <Link className={featured ? "button button-primary" : "button button-outline"} href="/anslut-foretag">Kom igång</Link>
    </article>
  );
}
