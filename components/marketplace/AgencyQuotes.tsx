"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { AgencyShell } from "@/components/marketplace/AgencyShell";
import { priceLabel } from "@/components/marketplace/BuyerJobDetail";
import { MessageThread } from "@/components/marketplace/MessageThread";
import { quoteStatusLabels } from "@/data/marketplace-options";
import type { Agency } from "@/data/types";
import { formatDate, jobCityName, jobTitle } from "@/lib/marketplace/display";
import { useMarketplaceData } from "@/lib/marketplace/hooks";
import { getSnapshot, withdrawQuote } from "@/lib/marketplace/store";

function QuoteList({ agency }: { agency: Agency }) {
  const { locale, t } = useLanguage();
  const [openThread, setOpenThread] = useState<string | null>(null);
  const [confirmWithdraw, setConfirmWithdraw] = useState<string | null>(null);
  const { data } = useMarketplaceData(async () => {
    const state = await getSnapshot();
    return state.quotes
      .filter((quote) => quote.agencyId === agency.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((quote) => ({
        quote,
        job: state.jobs.find((job) => job.id === quote.jobId) ?? null,
        unread: state.messages.filter((message) => message.jobId === quote.jobId && message.agencyId === agency.id && message.from === "buyer" && !message.read).length,
      }));
  }, [agency.id]);

  if (data === undefined) return <div className="knowledge-loading">{t("Laddar offerter…", "Loading quotes…")}</div>;
  if (data.length === 0) {
    return <div className="empty-state"><h2>{t("Du har inte lämnat några offerter ännu", "You have not sent any quotes yet")}</h2><p>{t("Hitta ett uppdrag som passar er byrå och lämna din första offert.", "Find an assignment that suits your firm and send your first quote.")}</p><Link className="button button-primary" href="/byra/uppdrag">{t("Se öppna uppdrag", "See open assignments")}</Link></div>;
  }

  return (
    <section aria-labelledby="agency-quotes-heading">
      <h2 id="agency-quotes-heading" className="visually-hidden">{t("Mina offerter", "My quotes")}</h2>
      <ul className="job-list">
        {data.map(({ quote, job, unread }) => {
          const title = job ? jobTitle(job, locale) : t("Borttaget uppdrag", "Removed assignment");
          const pending = quote.status === "sent" || quote.status === "viewed";
          return (
            <li key={quote.id} className="job-card quote-card" data-testid="agency-quote">
              <div className="job-card-main">
                <p className="job-card-meta">{job?.reference} · {job ? jobCityName(job, locale) : ""} · {t("Skickad", "Sent")} {formatDate(quote.createdAt, locale)}</p>
                <h3>{job ? <Link href={`/byra/uppdrag/${job.id}`}>{title}</Link> : title}</h3>
                <div className="job-card-badges">
                  <span className={`status-badge quote-status-${quote.status}`}>{quoteStatusLabels[quote.status][locale]}</span>
                  <span className="badge soft">{priceLabel(quote, locale)}</span>
                  {unread > 0 && <span className="badge new-badge">{t(`${unread} olästa`, `${unread} unread`)}</span>}
                </div>
                {quote.status === "accepted" && job && (
                  <p className="accepted-contact">{t("Köparens kontaktuppgifter:", "Buyer contact details:")} <strong>{job.contact.name}</strong>{job.contact.companyName && `, ${job.contact.companyName}`} · <a href={`mailto:${job.contact.email}`}>{job.contact.email}</a>{job.contact.phone && ` · ${job.contact.phone}`}</p>
                )}
                {confirmWithdraw === quote.id && (
                  <div className="confirm-box" role="group" aria-label={t("Bekräfta tillbakadragning", "Confirm withdrawal")}>
                    <p>{t("Offerten tas bort från köparens jämförelse. Demokrediten återbetalas inte.", "The quote is removed from the buyer's comparison. The demo credit is not refunded.")}</p>
                    <div className="data-controls-actions">
                      <button type="button" className="button button-primary" onClick={async () => { await withdrawQuote(quote.id, agency.id); setConfirmWithdraw(null); }}>{t("Ja, dra tillbaka", "Yes, withdraw")}</button>
                      <button type="button" className="button button-outline" onClick={() => setConfirmWithdraw(null)}>{t("Avbryt", "Cancel")}</button>
                    </div>
                  </div>
                )}
                {openThread === quote.id && job && <MessageThread jobId={job.id} agencyId={agency.id} as="agency" counterpartName={t("köparen", "the buyer")} disabled={quote.status === "withdrawn"} />}
              </div>
              <div className="quote-card-actions">
                {job && <button type="button" className="button button-outline" aria-expanded={openThread === quote.id} onClick={() => setOpenThread(openThread === quote.id ? null : quote.id)}>{t("Meddelanden", "Messages")}{unread > 0 && <span className="count-pill">{unread}</span>}</button>}
                {pending && confirmWithdraw !== quote.id && <button type="button" className="text-button" aria-label={t(`Dra tillbaka offerten för ${title}`, `Withdraw the quote for ${title}`)} onClick={() => setConfirmWithdraw(quote.id)}>{t("Dra tillbaka", "Withdraw")}</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function AgencyQuotes() {
  return <AgencyShell>{(agency) => <QuoteList agency={agency} />}</AgencyShell>;
}
