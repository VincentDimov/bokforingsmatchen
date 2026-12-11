"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { readShortlist, toggleShortlist } from "@/lib/marketplace/shortlist";
import { subscribe } from "@/lib/marketplace/store";

/** The slugs on the shortlist, kept in sync across components and tabs. */
export function useShortlist(): string[] | undefined {
  const [slugs, setSlugs] = useState<string[]>();
  useEffect(() => {
    setSlugs(readShortlist());
    return subscribe(() => setSlugs(readShortlist()));
  }, []);
  return slugs;
}

/** Toggle button that saves a firm to the visitor's shortlist. */
export function SaveAgencyButton({ slug, name, variant = "icon" }: { slug: string; name: string; variant?: "icon" | "full" }) {
  const { t } = useLanguage();
  const slugs = useShortlist();
  const saved = Boolean(slugs?.includes(slug));
  const label = saved ? t(`Ta bort ${name} från sparade byråer`, `Remove ${name} from saved firms`) : t(`Spara ${name}`, `Save ${name}`);
  return (
    <button
      type="button"
      className={variant === "icon" ? "save-agency save-agency-icon" : "button button-outline save-agency"}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      onClick={() => toggleShortlist(slug)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
        <path d="M12 20.5s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.2-7.5 10.2Z" />
      </svg>
      {variant === "full" && <span>{saved ? t("Sparad", "Saved") : t("Spara byrån", "Save firm")}</span>}
    </button>
  );
}
