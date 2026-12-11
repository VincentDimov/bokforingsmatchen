"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { DemoNotice } from "@/components/marketplace/DemoNotice";
import { getAgencyById } from "@/lib/marketplace/display";
import { useDemoSession, useMarketplaceData } from "@/lib/marketplace/hooks";
import { getAgencyAccount } from "@/lib/marketplace/store";
import type { Agency } from "@/data/types";

/**
 * Wraps every firm view: requires a demo firm session and shows the firm
 * navigation with plan and credits.
 */
export function AgencyShell({ children }: { children: (agency: Agency) => React.ReactNode }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const session = useDemoSession();
  const agency = session?.role === "agency" && session.agencyId ? getAgencyById(session.agencyId) : undefined;
  const { data: account } = useMarketplaceData(async () => (agency ? getAgencyAccount(agency.id) : null), [agency?.id]);

  if (session === undefined) return <div className="knowledge-loading">{t("Laddar byråvyn…", "Loading the firm view…")}</div>;
  if (!agency) {
    return (
      <div className="account-layout">
        <DemoNotice />
        <div className="empty-state" data-testid="agency-gate">
          <h2>{t("Logga in som byrå för att fortsätta", "Sign in as a firm to continue")}</h2>
          <p>{t("Byråvyn visar öppna uppdrag och dina offerter. Välj en av demobyråerna – inget lösenord behövs.", "The firm view shows open assignments and your quotes. Choose one of the demo firms – no password needed.")}</p>
          <Link className="button button-primary" href={`/logga-in?roll=byra&next=${encodeURIComponent(pathname)}`}>{t("Logga in som byrå (demo)", "Sign in as a firm (demo)")}</Link>
        </div>
      </div>
    );
  }

  const links = [
    { href: "/byra/uppdrag", label: t("Öppna uppdrag", "Open assignments") },
    { href: "/byra/offerter", label: t("Mina offerter", "My quotes") },
    { href: "/byra/profil", label: t("Profil och inställningar", "Profile and settings") },
  ];
  return (
    <div className="account-layout">
      <DemoNotice />
      <div className="agency-bar">
        <div className="agency-bar-identity">
          <span className="compare-logo" aria-hidden="true" style={{ color: agency.logoAccent }}>{agency.logoInitials}</span>
          <div>
            <strong>{agency.name}</strong>
            <span>{account ? (account.plan === "unlimited" ? t("Fri offertering (demo)", "Unlimited quoting (demo)") : t(`${account.credits} demokrediter kvar`, `${account.credits} demo credits left`)) : "…"}</span>
          </div>
        </div>
        <nav className="agency-nav" aria-label={t("Byråmeny", "Firm menu")}>
          {links.map((link) => <Link key={link.href} href={link.href} aria-current={pathname === link.href || (link.href !== "/byra/profil" && pathname.startsWith(`${link.href}/`)) ? "page" : undefined}>{link.label}</Link>)}
        </nav>
      </div>
      {children(agency)}
    </div>
  );
}
