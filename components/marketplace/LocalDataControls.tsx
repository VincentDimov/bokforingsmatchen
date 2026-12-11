"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { clearAllLocalData, resetDemoData } from "@/lib/marketplace/store";

/**
 * Reset and delete controls for local demo data. Both actions use an inline
 * confirmation step instead of a browser dialog so they work everywhere.
 */
export function LocalDataControls({ showReset = true }: { showReset?: boolean }) {
  const { t } = useLanguage();
  const [confirming, setConfirming] = useState<"reset" | "delete" | null>(null);
  const [status, setStatus] = useState("");

  const run = async (action: "reset" | "delete") => {
    if (action === "reset") {
      await resetDemoData();
      setStatus(t("Demodatan är återställd. Dina egna uppdrag har tagits bort och exempeluppdragen är tillbaka.", "The demo data has been reset. Your own assignments have been removed and the example assignments are back."));
    } else {
      const removed = await clearAllLocalData();
      setStatus(t(`All lokal data är raderad (${removed.length} poster). Demodata skapas på nytt nästa gång du använder marknadsplatsen.`, `All local data has been deleted (${removed.length} entries). Demo data is recreated the next time you use the marketplace.`));
    }
    setConfirming(null);
  };

  return (
    <div className="data-controls">
      <div className="data-controls-actions">
        {showReset && <button type="button" className="button button-outline" onClick={() => { setConfirming("reset"); setStatus(""); }}>{t("Återställ demodata", "Reset demo data")}</button>}
        <button type="button" className="button button-outline danger-button" onClick={() => { setConfirming("delete"); setStatus(""); }}>{t("Radera all lokal data", "Delete all local data")}</button>
      </div>
      {confirming && (
        <div className="confirm-box" role="group" aria-label={t("Bekräfta", "Confirm")}>
          <p>{confirming === "reset"
            ? t("Uppdrag, offerter, meddelanden och omdömen ersätts med ursprunglig demodata. Språkval och gamla offertförfrågningar behålls.", "Assignments, quotes, messages and reviews are replaced with the original demo data. Your language choice and earlier quote requests are kept.")
            : t("Alla uppgifter som webbplatsen sparat i den här webbläsaren raderas, även tidigare offertförfrågningar, utkast och demoinloggning. Språkcookien behålls.", "Everything the site has saved in this browser is deleted, including earlier quote requests, drafts and the demo sign-in. The language cookie is kept.")}</p>
          <div className="data-controls-actions">
            <button type="button" className="button button-primary" onClick={() => run(confirming)}>{confirming === "reset" ? t("Ja, återställ", "Yes, reset") : t("Ja, radera allt", "Yes, delete everything")}</button>
            <button type="button" className="button button-outline" onClick={() => setConfirming(null)}>{t("Avbryt", "Cancel")}</button>
          </div>
        </div>
      )}
      <p className="data-controls-status" role="status">{status}</p>
    </div>
  );
}
