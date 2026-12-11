"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { AgencyShell } from "@/components/marketplace/AgencyShell";
import { priceLabel } from "@/components/marketplace/BuyerJobDetail";
import { JobFacts } from "@/components/marketplace/JobFacts";
import { MessageThread } from "@/components/marketplace/MessageThread";
import { getCategoryForService } from "@/data/marketplace-categories";
import { inclusionOptions, jobStatusLabels, pricingModelOptions, quoteStatusLabels } from "@/data/marketplace-options";
import type { Agency } from "@/data/types";
import { formatDate, jobDescription, jobTitle } from "@/lib/marketplace/display";
import { useMarketplaceData } from "@/lib/marketplace/hooks";
import { addDays, annualCost, effectiveJobStatus, formatSek, quoteEligibility } from "@/lib/marketplace/logic";
import { MarketplaceError, createQuote, getSnapshot, topUpCredits } from "@/lib/marketplace/store";
import type { InclusionId, PricingModel } from "@/lib/marketplace/types";

type QuoteErrors = Partial<Record<"amount" | "hours" | "included" | "dates" | "submit", string>>;

function JobDetail({ agency, jobId }: { agency: Agency; jobId: string }) {
  const { locale, t } = useLanguage();
  const today = new Date().toISOString().slice(0, 10);
  const [model, setModel] = useState<PricingModel>("fixed-monthly");
  const [amount, setAmount] = useState("");
  const [hours, setHours] = useState("");
  const [included, setIncluded] = useState<InclusionId[]>([]);
  const [extras, setExtras] = useState("");
  const [startDate, setStartDate] = useState(addDays(new Date().toISOString(), 14).slice(0, 10));
  const [validUntil, setValidUntil] = useState(addDays(new Date().toISOString(), 30).slice(0, 10));
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [sent, setSent] = useState(false);

  const { data } = useMarketplaceData(async () => {
    const state = await getSnapshot();
    const job = state.jobs.find((candidate) => candidate.id === jobId) ?? null;
    const account = state.accounts.find((candidate) => candidate.agencyId === agency.id) ?? null;
    const template = state.quotes
      .filter((quote) => quote.agencyId === agency.id && quote.jobId !== jobId && quote.status !== "withdrawn")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
    return { job, quotes: job ? state.quotes.filter((quote) => quote.jobId === job.id) : [], account, template };
  }, [jobId, agency.id]);

  if (data === undefined) return <div className="knowledge-loading">{t("Laddar uppdraget…", "Loading the assignment…")}</div>;
  const { job, quotes, account, template } = data;
  if (!job) {
    return <div className="empty-state"><h2>{t("Uppdraget hittades inte", "Assignment not found")}</h2><p>{t("Det kan ha tagits bort när demodatan återställdes.", "It may have been removed when the demo data was reset.")}</p><Link className="button button-primary" href="/byra/uppdrag">{t("Till öppna uppdrag", "To open assignments")}</Link></div>;
  }

  const status = effectiveJobStatus(job);
  const eligibility = quoteEligibility(job, quotes, agency.id);
  const ownQuote = quotes.find((quote) => quote.agencyId === agency.id && quote.status !== "withdrawn");
  const contactVisible = ownQuote?.status === "accepted";
  const credits = account?.credits ?? 10;
  const perQuote = (account?.plan ?? "per-quote") === "per-quote";
  const categoryInclusions = Array.from(new Set(job.services.flatMap((service) => getCategoryForService(service)?.inclusions ?? [])));
  const orderedInclusions = [...inclusionOptions].sort((a, b) => Number(categoryInclusions.includes(b.value)) - Number(categoryInclusions.includes(a.value)));
  const amountNumber = Number(amount.replace(/\s/g, "").replace(",", "."));
  const hoursNumber = Number(hours.replace(",", "."));
  const preview = amountNumber > 0 ? annualCost({ pricingModel: model, amount: amountNumber, estimatedHoursPerMonth: hoursNumber > 0 ? hoursNumber : undefined }) : null;

  const blockText: Record<string, string> = {
    full: t("Uppdraget har redan fått fem offerter och är spärrat för nya offerter.", "The assignment has already received five quotes and is closed to new quotes."),
    closed: t("Uppdraget är stängt och tar inte emot fler offerter.", "The assignment is closed and no longer accepts quotes."),
    expired: t("Uppdraget har gått ut och tar inte emot fler offerter.", "The assignment has expired and no longer accepts quotes."),
    "already-quoted": t("Du har redan lämnat en offert på det här uppdraget.", "You have already sent a quote for this assignment."),
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: QuoteErrors = {};
    if (!(amountNumber > 0)) next.amount = t("Ange ett belopp större än noll.", "Enter an amount greater than zero.");
    if (model === "hourly" && !(hoursNumber > 0)) next.hours = t("Ange uppskattat antal timmar per månad.", "Enter the estimated hours per month.");
    if (included.length === 0) next.included = t("Markera minst en sak som ingår.", "Tick at least one item that is included.");
    if (!startDate || !validUntil || validUntil < today) next.dates = t("Ange startdatum och ett giltighetsdatum som inte har passerat.", "Enter a start date and a validity date that has not passed.");
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      await createQuote({
        jobId: job.id,
        agencyId: agency.id,
        pricingModel: model,
        amount: amountNumber,
        estimatedHoursPerMonth: model === "hourly" ? hoursNumber : undefined,
        included,
        extras: extras.split("\n").map((line) => line.trim()).filter(Boolean),
        startDate,
        validUntil,
        message: message.trim(),
      });
      setSent(true);
    } catch (error) {
      const code = error instanceof MarketplaceError ? error.code : "closed";
      setErrors({ submit: code === "no-credits" ? t("Du har inga demokrediter kvar. Fyll på under Profil och inställningar.", "You have no demo credits left. Top up under Profile and settings.") : blockText[code] ?? t("Offerten kunde inte skickas.", "The quote could not be sent.") });
    }
  };

  return (
    <div className="agency-job">
      <header className="job-header">
        <div>
          <p className="job-card-meta">{job.reference} · {t("Publicerat", "Published")} {formatDate(job.createdAt, locale)} · {t("Öppet till", "Open until")} {formatDate(job.expiresAt, locale)}</p>
          <h2>{jobTitle(job, locale)}</h2>
          <div className="job-card-badges">
            <span className={`status-badge status-${status}`}>{jobStatusLabels[status][locale]}</span>
            <span className={eligibility.activeCount >= job.maxQuotes ? "badge full-badge" : "badge soft"} data-testid="quote-count">{t(`${eligibility.activeCount} av ${job.maxQuotes} offerter`, `${eligibility.activeCount} of ${job.maxQuotes} quotes`)}</span>
          </div>
        </div>
      </header>

      <section className="account-section" aria-labelledby="agency-job-facts">
        <h2 id="agency-job-facts">{t("Om uppdraget", "About the assignment")}</h2>
        {jobDescription(job, locale) && <p className="job-description">{jobDescription(job, locale)}</p>}
        <JobFacts job={job} showContact={contactVisible} />
        {!contactVisible && <p className="account-hint privacy-hint">{t("Köparens namn, e-post och telefon visas först när köparen accepterar din offert.", "The buyer's name, email and phone are shown only when the buyer accepts your quote.")}</p>}
      </section>

      {sent ? (
        <div className="outcome-panel" role="status">
          <h2>{t("Offerten är skickad", "The quote has been sent")}</h2>
          <p>{t("Köparen ser nu din offert i sin jämförelse. Du följer statusen under Mina offerter.", "The buyer can now see your quote in their comparison. Follow its status under My quotes.")}</p>
          <Link className="button button-outline" href="/byra/offerter">{t("Till mina offerter", "To my quotes")}</Link>
        </div>
      ) : ownQuote ? (
        <section className="account-section" aria-labelledby="own-quote">
          <h2 id="own-quote">{t("Din offert", "Your quote")}</h2>
          <p className="account-hint"><span className={`status-badge quote-status-${ownQuote.status}`}>{quoteStatusLabels[ownQuote.status][locale]}</span> {priceLabel(ownQuote, locale)}</p>
          <MessageThread jobId={job.id} agencyId={agency.id} as="agency" counterpartName={t("köparen", "the buyer")} />
        </section>
      ) : !eligibility.allowed ? (
        <div className="lock-panel" role="status" data-testid="quote-locked">
          <h2>{t("Det går inte att lämna offert", "Quoting is not possible")}</h2>
          <p>{blockText[eligibility.reason ?? "closed"]}</p>
          <Link className="button button-outline" href="/byra/uppdrag">{t("Se andra uppdrag", "See other assignments")}</Link>
        </div>
      ) : (
        <form className="quote-form" onSubmit={submit} noValidate aria-labelledby="quote-form-heading">
          <h2 id="quote-form-heading">{t("Lämna offert", "Send a quote")}</h2>
          {template && (
            <div className="template-note">
              <p>{t(`Spara tid: utgå från er senaste offert (${priceLabel(template, "sv")}).`, `Save time: start from your latest quote (${priceLabel(template, "en")}).`)}</p>
              <button type="button" className="button button-outline" onClick={() => {
                setModel(template.pricingModel);
                setAmount(String(template.amount));
                setHours(template.estimatedHoursPerMonth ? String(template.estimatedHoursPerMonth) : "");
                setIncluded(template.included);
                setExtras(template.extras.join("\n"));
                setMessage(template.message);
                setErrors({});
              }}>{t("Fyll i från senaste offerten", "Fill in from latest quote")}</button>
            </div>
          )}
          {perQuote && (
            <p className="credit-note">
              {credits > 0
                ? t(`Att lämna offerten kostar 1 demokredit. Du har ${credits} kvar.`, `Sending this quote costs 1 demo credit. You have ${credits} left.`)
                : t("Du har inga demokrediter kvar.", "You have no demo credits left.")}
              {credits <= 0 && <> <button type="button" className="text-button" onClick={() => topUpCredits(agency.id)}>{t("Fyll på 10 demokrediter", "Top up 10 demo credits")}</button></>}
            </p>
          )}
          <fieldset className="radio-group">
            <legend>{t("Prismodell", "Pricing model")}</legend>
            {pricingModelOptions.map((option) => (
              <label key={option.value} className={model === option.value ? "choice selected" : "choice"}>
                <input type="radio" name="pricing-model" value={option.value} checked={model === option.value} onChange={() => setModel(option.value)} />
                <span className="choice-mark" aria-hidden="true">{model === option.value ? "✓" : ""}</span>
                <span>{option.label[locale]}</span>
              </label>
            ))}
          </fieldset>
          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="quote-amount">{model === "hourly" ? t("Timpris (kr, exkl. moms)", "Hourly rate (SEK, excl. VAT)") : model === "fixed-total" ? t("Totalpris (kr, exkl. moms)", "Total price (SEK, excl. VAT)") : t("Pris per månad (kr, exkl. moms)", "Price per month (SEK, excl. VAT)")} *</label>
              <input id="quote-amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} aria-invalid={Boolean(errors.amount)} aria-describedby={errors.amount ? "quote-amount-error" : undefined} />
              {errors.amount && <span id="quote-amount-error" className="field-error" role="alert">{errors.amount}</span>}
            </div>
            {model === "hourly" && (
              <div className="field">
                <label className="field-label" htmlFor="quote-hours">{t("Uppskattade timmar per månad", "Estimated hours per month")} *</label>
                <input id="quote-hours" inputMode="decimal" value={hours} onChange={(event) => setHours(event.target.value)} aria-invalid={Boolean(errors.hours)} aria-describedby={errors.hours ? "quote-hours-error" : undefined} />
                {errors.hours && <span id="quote-hours-error" className="field-error" role="alert">{errors.hours}</span>}
              </div>
            )}
            <div className="field"><label className="field-label" htmlFor="quote-start">{t("Kan starta", "Can start")}</label><input id="quote-start" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></div>
            <div className="field"><label className="field-label" htmlFor="quote-valid">{t("Offerten gäller till", "Quote valid until")}</label><input id="quote-valid" type="date" min={today} value={validUntil} onChange={(event) => setValidUntil(event.target.value)} aria-invalid={Boolean(errors.dates)} />{errors.dates && <span className="field-error" role="alert">{errors.dates}</span>}</div>
          </div>
          <p className="annual-preview" aria-live="polite">{preview !== null ? t(`Uppskattad årskostnad för köparen: ${formatSek(preview, "sv")}`, `Estimated annual cost for the buyer: ${formatSek(preview, "en")}`) : t("Årskostnaden räknas ut när du anger belopp" + (model === "hourly" ? " och timmar." : "."), "The annual cost is calculated once you enter an amount" + (model === "hourly" ? " and hours." : "."))}</p>
          <fieldset className="inclusion-group">
            <legend>{t("Det här ingår", "What is included")} *</legend>
            <div className="inclusion-grid">
              {orderedInclusions.map((option) => (
                <label key={option.value} className="checkbox-label">
                  <input type="checkbox" checked={included.includes(option.value)} onChange={(event) => setIncluded((current) => event.target.checked ? [...current, option.value] : current.filter((item) => item !== option.value))} />
                  {option.label[locale]}{categoryInclusions.includes(option.value) && <span className="visually-hidden">{t(" (vanligt för uppdraget)", " (typical for this assignment)")}</span>}
                </label>
              ))}
            </div>
            {errors.included && <span className="field-error" role="alert">{errors.included}</span>}
          </fieldset>
          <div className="form-grid">
            <div className="field full"><label className="field-label" htmlFor="quote-extras">{t("Övrigt som ingår (en sak per rad)", "Other inclusions (one per line)")}</label><textarea id="quote-extras" value={extras} onChange={(event) => setExtras(event.target.value)} /></div>
            <div className="field full"><label className="field-label" htmlFor="quote-message">{t("Meddelande till köparen", "Message to the buyer")}</label><textarea id="quote-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder={t("Beskriv kort varför ni passar för uppdraget.", "Briefly describe why you are a good fit.")} /></div>
          </div>
          {errors.submit && <p className="field-error" role="alert">{errors.submit}</p>}
          <div className="wizard-actions"><button type="submit" className="button button-primary">{t("Skicka offert", "Send quote")}</button></div>
        </form>
      )}
    </div>
  );
}

export function AgencyJobDetail({ jobId }: { jobId: string }) {
  return <AgencyShell>{(agency) => <JobDetail agency={agency} jobId={jobId} />}</AgencyShell>;
}
