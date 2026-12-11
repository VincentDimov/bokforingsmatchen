"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDate, reviewAuthor, reviewText } from "@/lib/marketplace/display";
import { useMarketplaceData } from "@/lib/marketplace/hooks";
import { averageRating } from "@/lib/marketplace/logic";
import { listReviews } from "@/lib/marketplace/store";

type AgencyReviewsProps = {
  agencyId: string;
  agencyName: string;
  agencySlug: string;
};

/** Reviews left by buyers after completed marketplace assignments, read from the local store. */
export function AgencyReviews({ agencyId, agencyName, agencySlug }: AgencyReviewsProps) {
  const { locale, t } = useLanguage();
  const { data: reviews } = useMarketplaceData(() => listReviews({ agencyId }), [agencyId]);
  const average = reviews ? averageRating(reviews) : null;

  return (
    <section className="section" id="omdomen" aria-labelledby="omdomen-heading">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">{t("Omdömen från uppdrag", "Reviews from assignments")}</p>
          <h2 id="omdomen-heading">{t(`Vad köpare säger om ${agencyName}`, `What buyers say about ${agencyName}`)}</h2>
          <p>
            {t(
              "Omdömen kan bara lämnas av köpare vars uppdrag har slutförts via offertflödet. I demon sparas de lokalt i din webbläsare.",
              "Reviews can only be left by buyers whose assignment was completed through the quote flow. In the demo they are stored locally in your browser.",
            )}
          </p>
        </div>
        {reviews === undefined ? (
          <p className="muted" aria-live="polite">{t("Laddar omdömen…", "Loading reviews…")}</p>
        ) : reviews.length === 0 ? (
          <div className="empty-state">
            <p>{t("Inga omdömen från avslutade uppdrag ännu.", "No reviews from completed assignments yet.")}</p>
          </div>
        ) : (
          <>
            {average !== null && (
              <p className="review-average">
                <span aria-hidden="true">★</span>{" "}
                {t(
                  `${average.toLocaleString("sv-SE")} av 5 · ${reviews.length} ${reviews.length === 1 ? "omdöme" : "omdömen"}`,
                  `${average.toLocaleString("en-GB")} out of 5 · ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`,
                )}
              </p>
            )}
            <ul className="review-list">
              {reviews.map((review) => (
                <li key={review.id} className="review-card">
                  <p className="review-stars">
                    <span aria-hidden="true">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                    <span className="visually-hidden">{t(`${review.rating} av 5`, `${review.rating} out of 5`)}</span>
                  </p>
                  <blockquote>{reviewText(review, locale)}</blockquote>
                  <p className="review-meta">{reviewAuthor(review, locale)} · {formatDate(review.createdAt, locale)}</p>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="hero-actions hero-actions-left">
          <Link className="button button-primary" href={`/fa-offert?byra=${encodeURIComponent(agencySlug)}`}>
            {t("Begär offert från denna byrå", "Request a quote from this firm")}
          </Link>
        </div>
      </div>
    </section>
  );
}
