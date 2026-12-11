"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { SavedAgencies } from "@/components/marketplace/SavedAgencies";
import { DemoNotice } from "@/components/marketplace/DemoNotice";
import { LocalDataControls } from "@/components/marketplace/LocalDataControls";
import { jobStatusLabels } from "@/data/marketplace-options";
import { formatDate, jobCityName, jobTitle } from "@/lib/marketplace/display";
import { useDemoSession, useMarketplaceData } from "@/lib/marketplace/hooks";
import { activeQuotes, effectiveJobStatus } from "@/lib/marketplace/logic";
import { signInAsBuyer } from "@/lib/marketplace/session";
import { BUYER_ID, createExampleJob, getSnapshot } from "@/lib/marketplace/store";

export function BuyerDashboard() {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const session = useDemoSession();
  const [creating, setCreating] = useState(false);
  const { data } = useMarketplaceData(async () => {
    const state = await getSnapshot();
    const jobs = state.jobs.filter((job) => job.buyerId === BUYER_ID).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return jobs.map((job) => {
      const quotes = state.quotes.filter((quote) => quote.jobId === job.id);
      return {
        job,
        quoteCount: activeQuotes(quotes).length,
        newQuotes: quotes.filter((quote) => quote.status === "sent").length,
        unread: state.messages.filter((message) => message.jobId === job.id && message.from === "agency" && !message.read).length,
      };
    });
  });

  const addExample = async () => {
    setCreating(true);
    try {
      const job = await createExampleJob();
      signInAsBuyer();
      router.push(`/mina-uppdrag/${job.id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="account-layout">
      <DemoNotice />
      {session?.role === "agency" && (
        <div className="info-banner" role="status">
          <p>{t("Du är inloggad som byrå. Här ser du uppdragen som köparen på den här enheten har skapat.", "You are signed in as a firm. Here you see the assignments created by the buyer on this device.")}</p>
          <button type="button" className="button button-outline" onClick={() => signInAsBuyer()}>{t("Byt till köpare", "Switch to buyer")}</button>
        </div>
      )}
      <div className="account-toolbar">
        <h2>{t("Dina uppdrag", "Your assignments")}</h2>
        <Link className="button button-primary" href="/fa-offert">{t("Beskriv ett nytt uppdrag", "Describe a new assignment")}</Link>
      </div>
      {data === undefined && <div className="knowledge-loading">{t("Laddar dina uppdrag…", "Loading your assignments…")}</div>}
      {data && data.length === 0 && (
        <div className="empty-state account-empty" data-testid="buyer-empty">
          <h3>{t("Du har inga uppdrag ännu", "You have no assignments yet")}</h3>
          <p>{t("När du beskriver ett ekonomiuppdrag hamnar det här. Byråerna lämnar sina offerter direkt i uppdraget och du jämför dem sida vid sida.", "When you describe a finance assignment it appears here. Firms send their quotes straight to the assignment and you compare them side by side.")}</p>
          <div className="success-actions">
            <Link className="button button-primary" href="/fa-offert">{t("Beskriv ditt uppdrag", "Describe your assignment")}</Link>
            <button type="button" className="button button-outline" onClick={addExample} disabled={creating}>{t("Visa ett exempel med tre offerter", "Show an example with three quotes")}</button>
          </div>
        </div>
      )}
      {data && data.length > 0 && (
        <ul className="job-list" aria-label={t("Dina uppdrag", "Your assignments")}>
          {data.map(({ job, quoteCount, newQuotes, unread }) => {
            const status = effectiveJobStatus(job);
            return (
              <li key={job.id} className="job-card">
                <div className="job-card-main">
                  <p className="job-card-meta">{job.reference} · {formatDate(job.createdAt, locale)} · {jobCityName(job, locale) || t("Ort saknas", "No city")}</p>
                  <h3><Link href={`/mina-uppdrag/${job.id}`}>{jobTitle(job, locale)}</Link></h3>
                  <div className="job-card-badges">
                    <span className={`status-badge status-${status}`}>{jobStatusLabels[status][locale]}</span>
                    <span className="badge soft">{t(`${quoteCount} av ${job.maxQuotes} offerter`, `${quoteCount} of ${job.maxQuotes} quotes`)}</span>
                    {newQuotes > 0 && <span className="badge new-badge">{t(`${newQuotes} nya`, `${newQuotes} new`)}</span>}
                    {unread > 0 && <span className="badge new-badge">{t(`${unread} olästa meddelanden`, `${unread} unread messages`)}</span>}
                  </div>
                </div>
                <Link className="button button-outline" href={`/mina-uppdrag/${job.id}`} aria-label={t(`Visa offerter för ${jobTitle(job, locale)}`, `View quotes for ${jobTitle(job, locale)}`)}>{t("Visa offerter", "View quotes")}</Link>
              </li>
            );
          })}
        </ul>
      )}
      {data && data.length > 0 && (
        <p className="account-hint">
          <button type="button" className="text-button" onClick={addExample} disabled={creating}>{t("Lägg till ett exempeluppdrag med tre offerter", "Add an example assignment with three quotes")}</button>
        </p>
      )}
      <SavedAgencies />
      <section className="account-section" aria-labelledby="buyer-data-heading">
        <h2 id="buyer-data-heading">{t("Lokal demodata", "Local demo data")}</h2>
        <p>{t("Återställ marknadsplatsen till ursprungsläget eller radera allt som sparats i den här webbläsaren.", "Reset the marketplace to its original state or delete everything saved in this browser.")}</p>
        <LocalDataControls />
      </section>
    </div>
  );
}
