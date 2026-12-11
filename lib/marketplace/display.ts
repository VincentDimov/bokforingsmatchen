import { agencies } from "../../data/agencies";
import { getCityBySlug } from "../../data/cities";
import { localizeCity } from "../../data/localization";
import type { Agency } from "../../data/types";
import type { Locale } from "../i18n";
import type { Job, Message, Quote, Review } from "./types";

/** Locale-aware accessors for records that may carry seeded English text. */

export const jobTitle = (job: Pick<Job, "title" | "titleEn">, locale: Locale): string =>
  locale === "en" && job.titleEn ? job.titleEn : job.title;

export const jobDescription = (job: Pick<Job, "description" | "descriptionEn">, locale: Locale): string =>
  locale === "en" && job.descriptionEn ? job.descriptionEn : job.description;

export const quoteMessage = (quote: Pick<Quote, "message" | "messageEn">, locale: Locale): string =>
  locale === "en" && quote.messageEn ? quote.messageEn : quote.message;

export const messageBody = (message: Pick<Message, "body" | "bodyEn">, locale: Locale): string =>
  locale === "en" && message.bodyEn ? message.bodyEn : message.body;

export const reviewText = (review: Pick<Review, "text" | "textEn">, locale: Locale): string =>
  locale === "en" && review.textEn ? review.textEn : review.text;

export const reviewAuthor = (review: Pick<Review, "authorLabel" | "authorLabelEn">, locale: Locale): string =>
  locale === "en" && review.authorLabelEn ? review.authorLabelEn : review.authorLabel;

export function jobCityName(job: Pick<Job, "city" | "cityName">, locale: Locale): string {
  const city = job.city ? getCityBySlug(job.city) : undefined;
  return city ? localizeCity(city, locale).name : job.cityName;
}

export const getAgencyById = (id: string): Agency | undefined => agencies.find((agency) => agency.id === id);

export function formatDate(iso: string, locale: Locale, withTime = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "–";
  return date.toLocaleDateString(locale === "en" ? "en-GB" : "sv-SE", withTime
    ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
    : { day: "numeric", month: "short", year: "numeric" });
}

export function formatHours(hours: number, locale: Locale): string {
  if (hours < 1) return locale === "en" ? "under 1 hour" : "under 1 timme";
  if (hours < 48) return locale === "en" ? `${hours} h` : `${hours} tim`;
  const days = Math.round(hours / 24);
  return locale === "en" ? `${days} days` : `${days} dagar`;
}
