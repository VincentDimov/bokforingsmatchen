"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { useDemoSession, useMarketplaceData } from "@/lib/marketplace/hooks";
import { getNotificationSummary, type NotificationSummary } from "@/lib/marketplace/store";
import type { DemoSession } from "@/lib/marketplace/types";

const emptySummary: NotificationSummary = { newQuotes: 0, unreadMessages: 0, newJobs: 0, total: 0 };

/**
 * Account entry in the header: "Logga in (demo)" for guests, otherwise a link
 * to the active role's overview with a notification bell and counter. Guests
 * never touch the marketplace store, so browsing does not seed local data.
 */
export function HeaderAccount({ onNavigate, variant = "header" }: { onNavigate?: () => void; variant?: "header" | "mobile" }) {
  const { t } = useLanguage();
  const session = useDemoSession();
  const signedIn = session !== undefined && session.role !== "guest";
  const { data } = useMarketplaceData(
    () => (signedIn && session ? getNotificationSummary(session) : Promise.resolve(emptySummary)),
    [signedIn, session?.role, session?.agencyId],
  );
  const summary = data ?? emptySummary;

  if (!signedIn || !session) {
    return (
      <Link href="/logga-in" className={variant === "mobile" ? "mobile-nav-link" : "account-link"} onClick={onNavigate}>
        {variant === "header" && <PersonIcon />}
        <span className={variant === "header" ? "account-link-label" : undefined}>{t("Logga in (demo)", "Sign in (demo)")}</span>
      </Link>
    );
  }

  const href = destination(session);
  const label = session.role === "agency" ? t("Byråkonto", "Firm account") : t("Mina uppdrag", "My assignments");
  const countText = summary.total > 0
    ? t(`${summary.total} ${summary.total === 1 ? "ny händelse" : "nya händelser"}`, `${summary.total} ${summary.total === 1 ? "new update" : "new updates"}`)
    : t("inga nya händelser", "no new updates");

  return (
    <Link
      href={href}
      className={variant === "mobile" ? "mobile-nav-link mobile-account-link" : "account-link"}
      onClick={onNavigate}
      aria-label={`${label}, ${countText}`}
      title={notificationTitle(summary, t)}
    >
      {variant === "header" && <BellIcon />}
      <span className={variant === "header" ? "account-link-label" : undefined}>{label}</span>
      {summary.total > 0 && <span className="notification-count" aria-hidden="true">{summary.total > 9 ? "9+" : summary.total}</span>}
    </Link>
  );
}

function destination(session: DemoSession): string {
  return session.role === "agency" ? "/byra/uppdrag" : "/mina-uppdrag";
}

function notificationTitle(summary: NotificationSummary, t: (sv: string, en: string) => string): string {
  const parts: string[] = [];
  if (summary.newQuotes) parts.push(summary.newQuotes === 1 ? t("1 ny offert", "1 new quote") : t(`${summary.newQuotes} nya offerter`, `${summary.newQuotes} new quotes`));
  if (summary.unreadMessages) parts.push(summary.unreadMessages === 1 ? t("1 oläst meddelande", "1 unread message") : t(`${summary.unreadMessages} olästa meddelanden`, `${summary.unreadMessages} unread messages`));
  if (summary.newJobs) parts.push(summary.newJobs === 1 ? t("1 nytt uppdrag i era bevakningar", "1 new assignment in your watches") : t(`${summary.newJobs} nya uppdrag i era bevakningar`, `${summary.newJobs} new assignments in your watches`));
  return parts.length ? parts.join(" · ") : t("Inga nya händelser", "No new updates");
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 9.5a6 6 0 0 1 12 0c0 4.5 1.8 6 1.8 6H4.2S6 14 6 9.5Z" />
      <path d="M10 19a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4" />
    </svg>
  );
}
