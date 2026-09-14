"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export function CTASection({
  title,
  text,
  primaryHref = "/fa-offert",
  primaryLabel,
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
  const { t } = useLanguage();
  return (
    <section className="section">
      <div className="container">
        <div className="cta-panel">
          <div>
            <p className="eyebrow eyebrow-light">{t("Matchning på dina villkor", "A match on your terms")}</p>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="cta-actions">
            <Link href={primaryHref} className="button button-orange">{primaryLabel ?? t("Få gratis offert", "Get a free quote")}</Link>
            {secondaryHref && secondaryLabel && <Link href={secondaryHref} className="button button-ghost-light">{secondaryLabel}</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
