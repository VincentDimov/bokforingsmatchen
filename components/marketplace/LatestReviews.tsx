"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDate, getAgencyById, reviewAuthor, reviewText } from "@/lib/marketplace/display";
import { buildSeedState } from "@/lib/marketplace/seed";
import { listReviews, STATE_KEY, subscribe } from "@/lib/marketplace/store";
import type { Review } from "@/lib/marketplace/types";

/**
 * The newest marketplace reviews. Visitors without local marketplace data see
 * the deterministic seed reviews, so the home page never writes to storage.
 */
export function LatestReviews({ limit = 3 }: { limit?: number }) {
  const { locale, t } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>();

  useEffect(() => {
    let active = true;
    const load = () => {
      const hasLocalState = (() => {
        try { return window.localStorage.getItem(STATE_KEY) !== null; } catch { return false; }
      })();
      const source = hasLocalState
        ? listReviews()
        : Promise.resolve([...buildSeedState(new Date().toISOString()).reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      source.then((value) => { if (active) setReviews(value.slice(0, limit)); }).catch(() => { if (active) setReviews([]); });
    };
    load();
    const unsubscribe = subscribe(load);
    return () => { active = false; unsubscribe(); };
  }, [limit]);

  if (reviews === undefined) return <p className="muted">{t("Laddar omdömen…", "Loading reviews…")}</p>;
  if (reviews.length === 0) return <div className="empty-state"><p>{t("Inga omdömen ännu.", "No reviews yet.")}</p></div>;

  return (
    <ul className="review-list">
      {reviews.map((review) => {
        const agency = getAgencyById(review.agencyId);
        return (
          <li key={review.id} className="review-card">
            <p className="review-stars">
              <span aria-hidden="true">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
              <span className="visually-hidden">{t(`${review.rating} av 5`, `${review.rating} out of 5`)}</span>
            </p>
            <blockquote>{reviewText(review, locale)}</blockquote>
            <p className="review-meta">
              {reviewAuthor(review, locale)} · {formatDate(review.createdAt, locale)}
              {agency && <> · <Link href={`/foretag/${agency.slug}#omdomen`}>{agency.name}</Link></>}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
