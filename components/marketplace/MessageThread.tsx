"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDate, messageBody } from "@/lib/marketplace/display";
import { useMarketplaceData } from "@/lib/marketplace/hooks";
import { listMessages, markThreadRead, sendMessage } from "@/lib/marketplace/store";
import type { MessageAuthor } from "@/lib/marketplace/types";

/** One conversation between the buyer and one firm about one job. */
export function MessageThread({ jobId, agencyId, as, counterpartName, disabled = false }: { jobId: string; agencyId: string; as: MessageAuthor; counterpartName: string; disabled?: boolean }) {
  const { locale, t } = useLanguage();
  const id = useId();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const { data: messages } = useMarketplaceData(() => listMessages({ jobId, agencyId }), [jobId, agencyId]);

  const hasUnread = Boolean(messages?.some((message) => message.from !== as && !message.read));
  useEffect(() => {
    if (hasUnread) void markThreadRead(jobId, agencyId, as);
  }, [hasUnread, jobId, agencyId, as]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) {
      setError(t("Skriv ett meddelande först.", "Write a message first."));
      return;
    }
    try {
      await sendMessage({ jobId, agencyId, from: as, body });
      setBody("");
      setError("");
    } catch {
      setError(t("Meddelandet kunde inte skickas.", "The message could not be sent."));
    }
  };

  return (
    <div className="message-thread">
      <ol className="message-list" aria-live="polite" aria-label={t(`Meddelanden med ${counterpartName}`, `Messages with ${counterpartName}`)}>
        {messages && messages.length === 0 && <li className="message-empty">{t("Inga meddelanden ännu.", "No messages yet.")}</li>}
        {messages?.map((message) => (
          <li key={message.id} className={message.from === as ? "message own" : "message"}>
            <span className="message-meta">{message.from === as ? t("Du", "You") : counterpartName} · {formatDate(message.createdAt, locale, true)}</span>
            <p>{messageBody(message, locale)}</p>
          </li>
        ))}
      </ol>
      {!disabled && (
        <form className="message-form" onSubmit={submit} noValidate>
          <label className="field-label" htmlFor={`${id}-body`}>{t(`Skriv till ${counterpartName}`, `Write to ${counterpartName}`)}</label>
          <textarea id={`${id}-body`} value={body} onChange={(event) => setBody(event.target.value)} rows={3} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
          {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
          <button type="submit" className="button button-primary">{t("Skicka meddelande", "Send message")}</button>
        </form>
      )}
    </div>
  );
}
