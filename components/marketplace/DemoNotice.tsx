"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

/** A clear marker that marketplace views are a local, fictional demo. */
export function DemoNotice({ children }: { children?: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="demo-notice" role="note">
      <span className="demo-pill">{t("Demo", "Demo")}</span>
      <p>
        {children ?? t(
          "Allt i marknadsplatsen sparas lokalt i din webbläsare. Byråer, offerter och omdömen är fiktiva och inga uppgifter skickas vidare.",
          "Everything in the marketplace is saved locally in your browser. Firms, quotes and reviews are fictional and nothing is sent anywhere.",
        )}{" "}
        <Link className="text-link" href="/integritetspolicy#marknadsplats">{t("Så hanteras data", "How data is handled")}</Link>
      </p>
    </div>
  );
}
