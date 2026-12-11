"use client";

import Link from "next/link";
import { FormEvent, useEffect, useId, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { DemoNotice } from "@/components/marketplace/DemoNotice";
import { JobFacts } from "@/components/marketplace/JobFacts";
import { MessageThread } from "@/components/marketplace/MessageThread";
import { getCategoryForService } from "@/data/marketplace-categories";
import { inclusionOptions, jobStatusLabels, optionLabel, quoteStatusLabels } from "@/data/marketplace-options";
import { formatDate, formatHours, getAgencyById, jobCityName, jobDescription, jobTitle, quoteMessage, reviewText } from "@/lib/marketplace/display";
import { useMarketplaceData } from "@/lib/marketplace/hooks";
import { activeQuotes, annualCost, averageRating, canExtendJob, effectiveJobStatus, isQuoteExpired, formatSek, isJobOpenForQuotes, responseHours, sortQuotes } from "@/lib/marketplace/logic";
import { BUYER_ID, MarketplaceError, acceptQuote, cancelJob, completeJob, extendJob, createReview, declineQuote, getSnapshot, markQuotesViewed } from "@/lib/marketplace/store";
import { JOB_EXTENSION_DAYS, MAX_JOB_EXTENSIONS, type InclusionId, type Quote, type QuoteSortKey } from "@/lib/marketplace/types";

export function priceLabel(quote: Pick<Quote, "pricingModel" | "amount" | "estimatedHoursPerMonth">, locale: "sv" | "en"): string {
  const amount = formatSek(quote.amount, locale);
  if (quote.pricingModel === "fixed-monthly") return locale === "en" ? `${amount}/month` : `${amount}/mån`;
  if (quote.pricingModel === "fixed-total") return locale === "en" ? `${amount} in total` : `${amount} totalt`;
  const hours = quote.estimatedHoursPerMonth ? (locale === "en" ? ` (≈${quote.estimatedHoursPerMonth} h/month)` : ` (≈${quote.estimatedHoursPerMonth} tim/mån)`) : "";
  return locale === "en" ? `${amount}/hour${hours}` : `${amount}/tim${hours}`;
}

export function BuyerJobDetail({ jobId }: { jobId: string }) {
  const { locale, t } = useLanguage();
  const formId = useId();
  const [sortKey, setSortKey] = useState<QuoteSortKey>("annual-cost");
  const [pendingAccept, setPendingAccept] = useState<string | null>(null);
  const [confirmClose, setConfirmClose] = useState(false);
  const [activeThread, setActiveThread] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [reviewBody, setReviewBody] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [actionError, setActionError] = useState("");

  const { data } = useMarketplaceData(async () => {
    const state = await getSnapshot();
    const job = state.jobs.find((candidate) => candidate.id === jobId && candidate.buyerId === BUYER_ID) ?? null;
    if (!job) return { job: null } as const;
    const quotes = state.quotes.filter((quote) => quote.jobId === job.id);
    const unreadByAgency = Object.fromEntries(quotes.map((quote) => [quote.agencyId, state.messages.filter((message) => message.jobId === job.id && message.agencyId === quote.agencyId && message.from === "agency" && !message.read).length]));
    const marketplaceRatings = Object.fromEntries(quotes.map((quote) => {
      const reviews = state.reviews.filter((review) => review.agencyId === quote.agencyId);
      return [quote.agencyId, { average: averageRating(reviews), count: reviews.length }];
    }));
    const review = state.reviews.find((candidate) => candidate.jobId === job.id) ?? null;
    return { job, quotes, unreadByAgency, marketplaceRatings, review } as const;
  }, [jobId]);

  const job = data?.job ?? null;
  const hasUnseen = Boolean(data?.job && data.quotes.some((quote) => quote.status === "sent"));
  useEffect(() => {
    if (hasUnseen) void markQuotesViewed(jobId);
  }, [hasUnseen, jobId]);

  if (data === undefined) return <div className="knowledge-loading">{t("Laddar uppdraget…", "Loading the assignment…")}</div>;
  if (!job || !data.job) {
    return (
      <div className="empty-state">
        <h2>{t("Uppdraget hittades inte", "Assignment not found")}</h2>
        <p>{t("Uppdrag sparas lokalt per webbläsare. Det kan ha raderats eller skapats på en annan enhet.", "Assignments are stored locally per browser. It may have been deleted or created on another device.")}</p>
        <Link className="button button-primary" href="/mina-uppdrag">{t("Till Mina uppdrag", "To My assignments")}</Link>
      </div>
    );
  }

  const { quotes, unreadByAgency, marketplaceRatings, review } = data;
  const status = effectiveJobStatus(job);
  const open = isJobOpenForQuotes(job);
  const visibleQuotes = quotes.filter((quote) => quote.status !== "withdrawn");
  const ratingOf = (agencyId: string) => getAgencyById(agencyId)?.rating ?? 0;
  const sorted = sortQuotes(visibleQuotes, sortKey, { job, ratingOf });
  const annuals = visibleQuotes.map(annualCost).filter((value): value is number => value !== null);
  const lowestAnnual = annuals.length ? Math.min(...annuals) : null;
  const inclusionIds = Array.from(new Set<InclusionId>([
    ...job.services.flatMap((service) => getCategoryForService(service)?.inclusions ?? []),
    ...visibleQuotes.flatMap((quote) => quote.included),
  ]));
  const awardedQuote = quotes.find((quote) => quote.id === job.awardedQuoteId);
  const awardedAgency = awardedQuote ? getAgencyById(awardedQuote.agencyId) : undefined;
  const threadAgencyId = activeThread ?? (awardedQuote?.agencyId ?? visibleQuotes[0]?.agencyId ?? null);
  const threadAgency = threadAgencyId ? getAgencyById(threadAgencyId) : undefined;
  const pendingQuote = quotes.find((quote) => quote.id === pendingAccept);
  const pendingAgency = pendingQuote ? getAgencyById(pendingQuote.agencyId) : undefined;

  const guard = async (action: () => Promise<unknown>) => {
    try {
      setActionError("");
      await action();
    } catch (error) {
      if (error instanceof MarketplaceError && error.code === "quote-expired") {
        setActionError(t("Offerten har passerat sitt giltighetsdatum. Be byrån om en uppdaterad offert via meddelanden.", "The quote has passed its validity date. Ask the firm for an updated quote via messages."));
        return;
      }
      setActionError(t("Åtgärden kunde inte genomföras. Uppdraget kan ha ändrats i en annan flik.", "The action could not be completed. The assignment may have changed in another tab."));
    }
  };

  const submitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating < 1) { setReviewError(t("Välj ett betyg mellan 1 och 5.", "Choose a rating from 1 to 5.")); return; }
    if (reviewBody.trim().length < 10) { setReviewError(t("Skriv minst några ord om hur uppdraget gick.", "Write at least a few words about how the assignment went.")); return; }
    setReviewError("");
    const city = jobCityName(job, "sv");
    const cityEn = jobCityName(job, "en");
    await guard(() => createReview({ jobId: job.id, rating, text: reviewBody, authorLabel: city ? `Köpare i ${city}` : "Köpare", authorLabelEn: cityEn ? `Buyer in ${cityEn}` : "Buyer" }));
  };

  return (
    <div className="account-layout">
      <DemoNotice />
      <header className="job-header">
        <div>
          <p className="job-card-meta">{t("Referens", "Reference")} {job.reference} · {t("Publicerat", "Published")} {formatDate(job.createdAt, locale)} · {t("Öppet till", "Open until")} {formatDate(job.expiresAt, locale)}</p>
          <h2>{jobTitle(job, locale)}</h2>
          <div className="job-card-badges">
            <span className={`status-badge status-${status}`} data-testid="job-status">{jobStatusLabels[status][locale]}</span>
            <span className="badge soft">{t(`${activeQuotes(quotes).length} av ${job.maxQuotes} offerter`, `${activeQuotes(quotes).length} of ${job.maxQuotes} quotes`)}</span>
          </div>
        </div>
        <div className="job-header-actions">
          {canExtendJob(job) && (
            <button type="button" className="button button-outline" onClick={() => guard(() => extendJob(job.id))}>
              {status === "expired" ? t(`Öppna igen i ${JOB_EXTENSION_DAYS} dagar`, `Reopen for ${JOB_EXTENSION_DAYS} days`) : t(`Förläng med ${JOB_EXTENSION_DAYS} dagar`, `Extend by ${JOB_EXTENSION_DAYS} days`)}
            </button>
          )}
          {visibleQuotes.length > 0 && <button type="button" className="button button-outline" onClick={() => window.print()}>{t("Skriv ut jämförelsen", "Print the comparison")}</button>}
          {open && !confirmClose && <button type="button" className="button button-outline" onClick={() => setConfirmClose(true)}>{t("Stäng uppdraget", "Close the assignment")}</button>}
        </div>
      </header>
      {status === "expired" && (
        <p className="info-note" role="status">
          {canExtendJob(job)
            ? t(`Uppdraget har gått ut och tar inte emot nya offerter. Du kan öppna det igen ${MAX_JOB_EXTENSIONS - (job.extensions ?? 0)} gång(er) till.`, `The assignment has expired and no longer accepts quotes. You can reopen it ${MAX_JOB_EXTENSIONS - (job.extensions ?? 0)} more time(s).`)
            : t("Uppdraget har gått ut och kan inte förlängas mer. Beskriv ett nytt uppdrag om du fortfarande behöver hjälp.", "The assignment has expired and cannot be extended again. Describe a new assignment if you still need help.")}
        </p>
      )}
      {confirmClose && (
        <div className="confirm-box" role="group" aria-label={t("Bekräfta stängning", "Confirm closing")}>
          <p>{t("När uppdraget stängs kan inga fler offerter lämnas och väntande offerter avböjs.", "When the assignment is closed no more quotes can be sent and pending quotes are declined.")}</p>
          <div className="data-controls-actions">
            <button type="button" className="button button-primary" onClick={() => guard(async () => { await cancelJob(job.id); setConfirmClose(false); })}>{t("Ja, stäng uppdraget", "Yes, close the assignment")}</button>
            <button type="button" className="button button-outline" onClick={() => setConfirmClose(false)}>{t("Avbryt", "Cancel")}</button>
          </div>
        </div>
      )}
      {actionError && <p className="field-error" role="alert">{actionError}</p>}

      {status === "awarded" && awardedQuote && awardedAgency && (
        <section className="outcome-panel" aria-labelledby="awarded-heading">
          <h2 id="awarded-heading">{t(`Du har valt ${awardedAgency.name}`, `You have chosen ${awardedAgency.name}`)}</h2>
          <p>{t("Byrån har fått dina kontaktuppgifter och övriga offerter har markerats som avböjda. Kontakta byrån direkt:", "The firm has received your contact details and the other quotes have been marked as declined. Contact the firm directly:")}</p>
          <p className="contact-inline"><a href={`mailto:${awardedAgency.email}`}>{awardedAgency.email}</a> · <a href={`tel:${awardedAgency.phone.replace(/[^+\d]/g, "")}`}>{awardedAgency.phone}</a></p>
          <button type="button" className="button button-primary" onClick={() => guard(() => completeJob(job.id))}>{t("Markera uppdraget som slutfört", "Mark the assignment as completed")}</button>
        </section>
      )}

      {status === "completed" && awardedAgency && (
        <section className="outcome-panel" aria-labelledby="review-heading">
          {review ? (
            <>
              <h2 id="review-heading">{t("Tack för ditt omdöme!", "Thank you for your review!")}</h2>
              <p><span aria-hidden="true">{"★".repeat(review.rating)}</span><span className="visually-hidden">{t(`${review.rating} av 5`, `${review.rating} out of 5`)}</span> {reviewText(review, locale)}</p>
              <Link className="button button-outline" href={`/foretag/${awardedAgency.slug}#omdomen`}>{t(`Se omdömet på ${awardedAgency.name}s profil`, `See the review on ${awardedAgency.name}'s profile`)}</Link>
            </>
          ) : (
            <form onSubmit={submitReview} noValidate>
              <h2 id="review-heading">{t(`Hur gick uppdraget med ${awardedAgency.name}?`, `How did the assignment with ${awardedAgency.name} go?`)}</h2>
              <fieldset className="rating-field">
                <legend>{t("Betyg", "Rating")}</legend>
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value} className={rating >= value ? "rating-star active" : "rating-star"}>
                    <input type="radio" name={`${formId}-rating`} value={value} checked={rating === value} onChange={() => setRating(value)} />
                    <span aria-hidden="true">★</span>
                    <span className="visually-hidden">{value === 1 ? t("1 stjärna", "1 star") : t(`${value} stjärnor`, `${value} stars`)}</span>
                  </label>
                ))}
              </fieldset>
              <div className="field"><label className="field-label" htmlFor={`${formId}-review`}>{t("Ditt omdöme", "Your review")}</label><textarea id={`${formId}-review`} value={reviewBody} onChange={(event) => setReviewBody(event.target.value)} /></div>
              {reviewError && <p className="field-error" role="alert">{reviewError}</p>}
              <button type="submit" className="button button-primary">{t("Publicera omdöme", "Publish review")}</button>
            </form>
          )}
        </section>
      )}

      <section className="account-section" aria-labelledby="quotes-heading">
        <div className="account-toolbar">
          <h2 id="quotes-heading">{t("Jämför offerter", "Compare quotes")}</h2>
          {visibleQuotes.length > 1 && (
            <label className="sort-label">
              <span>{t("Sortera efter", "Sort by")}</span>
              <select className="sort-select" value={sortKey} onChange={(event) => setSortKey(event.target.value as QuoteSortKey)}>
                <option value="annual-cost">{t("Lägst årskostnad", "Lowest annual cost")}</option>
                <option value="rating">{t("Högst betyg", "Highest rating")}</option>
                <option value="response-time">{t("Snabbast svar", "Fastest response")}</option>
                <option value="start-date">{t("Tidigast start", "Earliest start")}</option>
              </select>
            </label>
          )}
        </div>
        {visibleQuotes.length === 0 ? (
          <div className="empty-state">
            <h3>{t("Inga offerter ännu", "No quotes yet")}</h3>
            <p>{t("Byråerna ser nu ditt uppdrag. I demon kan du byta roll till en byrå under Logga in (demo) och lämna en offert själv.", "Firms can now see your assignment. In the demo you can switch to a firm under Sign in (demo) and send a quote yourself.")}</p>
            <Link className="button button-outline" href="/logga-in?roll=byra">{t("Prova som byrå", "Try as a firm")}</Link>
          </div>
        ) : (
          <div className="compare-wrap" role="region" aria-label={t("Offertjämförelse, rulla i sidled för fler offerter", "Quote comparison, scroll sideways for more quotes")} tabIndex={0}>
            <table className="compare-table" data-testid="quote-comparison">
              <caption className="visually-hidden">{t(`Jämförelse av ${visibleQuotes.length} offerter för ${jobTitle(job, locale)}`, `Comparison of ${visibleQuotes.length} quotes for ${jobTitle(job, locale)}`)}</caption>
              <thead>
                <tr>
                  <td className="compare-corner" />
                  {sorted.map((quote) => {
                    const agency = getAgencyById(quote.agencyId);
                    return (
                      <th scope="col" key={quote.id}>
                        <span className="compare-agency">
                          <span className="compare-logo" aria-hidden="true" style={{ color: agency?.logoAccent }}>{agency?.logoInitials}</span>
                          <span>{agency ? <Link href={`/foretag/${agency.slug}`}>{agency.name}</Link> : quote.agencyId}</span>
                        </span>
                        <span className={`status-badge quote-status-${quote.status}`}>{quoteStatusLabels[quote.status][locale]}</span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">{t("Pris", "Price")}</th>{sorted.map((quote) => <td key={quote.id}>{priceLabel(quote, locale)}</td>)}</tr>
                <tr className="compare-highlight"><th scope="row">{t("Uppskattad årskostnad", "Estimated annual cost")}</th>{sorted.map((quote) => { const annual = annualCost(quote); return <td key={quote.id}>{annual === null ? t("Beror på antal timmar", "Depends on hours") : <><strong>{formatSek(annual, locale)}</strong>{annual === lowestAnnual && annuals.length > 1 && <span className="badge lowest-badge">{t("Lägst", "Lowest")}</span>}</>}</td>; })}</tr>
                <tr><th scope="row">{t("Betyg", "Rating")}</th>{sorted.map((quote) => { const agency = getAgencyById(quote.agencyId); const market = marketplaceRatings[quote.agencyId]; return <td key={quote.id}>{agency ? <>★ {agency.rating.toFixed(1)} <span className="muted">({agency.reviewCount})</span></> : "–"}{market?.count ? <span className="muted block">{t(`${market.count} omdömen här`, `${market.count} reviews here`)}</span> : null}</td>; })}</tr>
                <tr><th scope="row">{t("Svarstid", "Response time")}</th>{sorted.map((quote) => <td key={quote.id}>{formatHours(responseHours(job, quote), locale)}</td>)}</tr>
                <tr><th scope="row">{t("Kan starta", "Can start")}</th>{sorted.map((quote) => <td key={quote.id}>{formatDate(quote.startDate, locale)}</td>)}</tr>
                <tr><th scope="row">{t("Giltig till", "Valid until")}</th>{sorted.map((quote) => <td key={quote.id}>{formatDate(quote.validUntil, locale)}</td>)}</tr>
                <tr><th scope="row">{t("Certifieringar", "Certifications")}</th>{sorted.map((quote) => { const certs = getAgencyById(quote.agencyId)?.certifications ?? []; return <td key={quote.id}>{certs.length ? certs.join(", ") : "–"}</td>; })}</tr>
                {inclusionIds.map((inclusion) => (
                  <tr key={inclusion} className="compare-inclusion">
                    <th scope="row">{optionLabel(inclusionOptions, inclusion, locale)}</th>
                    {sorted.map((quote) => quote.included.includes(inclusion)
                      ? <td key={quote.id} className="yes"><span aria-hidden="true">✓</span> {t("Ingår", "Included")}</td>
                      : <td key={quote.id} className="no"><span aria-hidden="true">–</span> {t("Ingår inte", "Not included")}</td>)}
                  </tr>
                ))}
                <tr><th scope="row">{t("Övrigt som ingår", "Other inclusions")}</th>{sorted.map((quote) => { const extras = locale === "en" && quote.extrasEn?.length ? quote.extrasEn : quote.extras; return <td key={quote.id}>{extras.length ? extras.join(", ") : "–"}</td>; })}</tr>
                <tr><th scope="row">{t("Meddelande", "Message")}</th>{sorted.map((quote) => <td key={quote.id} className="compare-message">{quoteMessage(quote, locale) || "–"}</td>)}</tr>
                <tr>
                  <th scope="row">{t("Åtgärder", "Actions")}</th>
                  {sorted.map((quote) => {
                    const agency = getAgencyById(quote.agencyId);
                    const name = agency?.name ?? quote.agencyId;
                    const pending = quote.status === "sent" || quote.status === "viewed";
                    const lapsed = isQuoteExpired(quote);
                    const unread = unreadByAgency[quote.agencyId] ?? 0;
                    return (
                      <td key={quote.id} className="compare-actions">
                        {open && pending && lapsed && <span className="badge full-badge">{t("Giltighetstiden har passerat", "Validity has passed")}</span>}
                        {open && pending && !lapsed && <button type="button" className="button button-primary" aria-label={t(`Acceptera offerten från ${name}`, `Accept the quote from ${name}`)} onClick={() => setPendingAccept(quote.id)}>{t("Acceptera", "Accept")}</button>}
                        {open && pending && <button type="button" className="button button-outline" aria-label={t(`Avböj offerten från ${name}`, `Decline the quote from ${name}`)} onClick={() => guard(() => declineQuote(quote.id))}>{t("Avböj", "Decline")}</button>}
                        <button type="button" className="text-button" aria-label={t(`Meddelanden med ${name}`, `Messages with ${name}`) + (unread ? t(` (${unread} olästa)`, ` (${unread} unread)`) : "")} onClick={() => { setActiveThread(quote.agencyId); document.getElementById("buyer-messages")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
                          {t("Meddelanden", "Messages")}{unread > 0 && <span className="count-pill">{unread}</span>}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}
        {pendingQuote && pendingAgency && (
          <div className="confirm-box" role="group" aria-label={t("Bekräfta val av byrå", "Confirm firm selection")}>
            <p>{t(`Vill du acceptera offerten från ${pendingAgency.name} (${priceLabel(pendingQuote, "sv")})? Övriga väntande offerter avböjs och byrån får dina kontaktuppgifter.`, `Do you want to accept the quote from ${pendingAgency.name} (${priceLabel(pendingQuote, "en")})? Other pending quotes are declined and the firm receives your contact details.`)}</p>
            <div className="data-controls-actions">
              <button type="button" className="button button-primary" onClick={() => guard(async () => { await acceptQuote(pendingQuote.id); setPendingAccept(null); })}>{t("Ja, acceptera offerten", "Yes, accept the quote")}</button>
              <button type="button" className="button button-outline" onClick={() => setPendingAccept(null)}>{t("Avbryt", "Cancel")}</button>
            </div>
          </div>
        )}
      </section>

      {visibleQuotes.length > 0 && threadAgencyId && threadAgency && (
        <section className="account-section" id="buyer-messages" aria-labelledby="messages-heading">
          <h2 id="messages-heading">{t("Meddelanden", "Messages")}</h2>
          <div className="thread-tabs" role="group" aria-label={t("Välj byrå", "Choose firm")}>
            {visibleQuotes.map((quote) => {
              const agency = getAgencyById(quote.agencyId);
              const unread = unreadByAgency[quote.agencyId] ?? 0;
              return (
                <button key={quote.id} type="button" aria-pressed={quote.agencyId === threadAgencyId} onClick={() => setActiveThread(quote.agencyId)}>
                  {agency?.name ?? quote.agencyId}{unread > 0 && <span className="count-pill" aria-label={t(`${unread} olästa`, `${unread} unread`)}>{unread}</span>}
                </button>
              );
            })}
          </div>
          <MessageThread key={threadAgencyId} jobId={job.id} agencyId={threadAgencyId} as="buyer" counterpartName={threadAgency.name} disabled={status === "cancelled" || status === "expired"} />
        </section>
      )}

      <section className="account-section" aria-labelledby="details-heading">
        <h2 id="details-heading">{t("Ditt uppdrag", "Your assignment")}</h2>
        {jobDescription(job, locale) && <p className="job-description">{jobDescription(job, locale)}</p>}
        <JobFacts job={job} showContact />
      </section>
    </div>
  );
}
