"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useLanguage();
  return (
    <nav aria-label={t("Brödsmulor", "Breadcrumbs")} className="breadcrumbs">
      <Link href="/">{t("Hem", "Home")}</Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          <span aria-hidden="true">/</span>
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}
