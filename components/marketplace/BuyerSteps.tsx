"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

/** The buyer journey in four steps, reused on the home and category pages. */
export function BuyerSteps({ ctaHref = "/fa-offert", ctaLabel, title }: { ctaHref?: string; ctaLabel?: string; title?: string }) {
  const { t } = useLanguage();
  const steps = [
    [t("Beskriv uppdraget", "Describe the assignment"), t("Välj tjänst och svara på några korta frågor. Det tar ett par minuter och är kostnadsfritt.", "Choose a service and answer a few short questions. It takes a couple of minutes and is free.")],
    [t("Få upp till fem offerter", "Receive up to five quotes"), t("Byråer som passar uppdraget lämnar pris, upplägg och startdatum. Dina kontaktuppgifter visas inte.", "Firms that suit the assignment send prices, scope and start dates. Your contact details stay hidden.")],
    [t("Jämför och ställ frågor", "Compare and ask questions"), t("Se årskostnad, vad som ingår och omdömen sida vid sida. Skriv till byråerna direkt i tjänsten.", "See annual cost, scope and reviews side by side. Message the firms directly in the service.")],
    [t("Välj och betygsätt", "Choose and review"), t("Acceptera den offert som passar bäst. När uppdraget är klart lämnar du ett omdöme som hjälper andra.", "Accept the quote that suits you best. When the work is done, leave a review that helps others.")],
  ];
  return (
    <div className="how-panel">
      <div className="panel-heading">
        <h2>{title ?? t("Så fungerar det", "How it works")}</h2>
        <Link href={ctaHref}>{ctaLabel ?? t("Få gratis offert →", "Get a free quote →")}</Link>
      </div>
      <ol className="how-grid how-grid-four">
        {steps.map(([heading, text], index) => (
          <li className="how-step" key={heading}>
            <p className="how-step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</p>
            <h3>{heading}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
