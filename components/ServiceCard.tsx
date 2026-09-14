"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export function ServiceCard({
  title,
  description,
  tags,
  icon,
  href,
}: {
  title: string;
  description: string;
  tags: string[];
  icon: string;
  href: string;
}) {
  const { t } = useLanguage();
  return (
    <Link href={href} className="service-card" aria-label={t(`Få offert för ${title}`, `Get a quote for ${title}`)}>
      <span className="service-icon" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="tag-list">{tags.map((tag) => <span key={tag}>{tag}</span>)}</span>
      <span className="service-link">{t("Få offert", "Get a quote")} <span aria-hidden="true">→</span></span>
    </Link>
  );
}
