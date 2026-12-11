"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { getAgencyAccount, STATE_KEY, subscribe } from "@/lib/marketplace/store";

type Field = "tagline" | "description";

/**
 * Shows a firm's locally edited profile text on the public profile. The server
 * renders the static text; when this browser holds an edit from the firm view,
 * it replaces the text after hydration. Visitors without local data never touch
 * the store.
 */
export function LocalProfileText({ agencyId, field, fallback, className }: { agencyId: string; field: Field; fallback: string; className?: string }) {
  const { t } = useLanguage();
  const [override, setOverride] = useState<string>();

  useEffect(() => {
    let active = true;
    const load = () => {
      let hasState = false;
      try { hasState = window.localStorage.getItem(STATE_KEY) !== null; } catch { hasState = false; }
      if (!hasState) { setOverride(undefined); return; }
      getAgencyAccount(agencyId)
        .then((account) => { if (active) setOverride(account.profile[field]?.trim() || undefined); })
        .catch(() => { if (active) setOverride(undefined); });
    };
    load();
    const unsubscribe = subscribe(load);
    return () => { active = false; unsubscribe(); };
  }, [agencyId, field]);

  if (!override) return <p className={className}>{fallback}</p>;
  return (
    <p className={className}>
      {override}
      {field === "description" && <span className="local-edit-note"> {t("(uppdaterat av byrån i den här webbläsaren)", "(updated by the firm in this browser)")}</span>}
    </p>
  );
}
