"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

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
  const { t } = useLanguage();
  return (
    <article className={featured ? "pricing-card featured" : "pricing-card"}>
      {featured && <span className="pricing-badge">{t("Mest populär", "Most popular")}</span>}
      <p className="pricing-name">{name}</p>
      <h3>{price}<small>{t("/ mån", "/ month")}</small></h3>
      <p>{description}</p>
      <ul>
        {features.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}
      </ul>
      <Link className={featured ? "button button-primary" : "button button-outline"} href="/anslut-foretag">{t("Kom igång", "Get started")}</Link>
    </article>
  );
}
