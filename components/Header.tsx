"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import type { Locale } from "@/lib/i18n";
import { businessTools } from "@/data/business-tools";
import { HeaderAccount } from "./marketplace/HeaderAccount";

const navigation = [
  { href: "/sok-byra", label: "Sök byrå", english: "Find an accountant" },
  { href: "/priskalkylator", label: "Priskalkylator", english: "Price calculator" },
  { href: "/kunskapsbanken", label: "Kunskapsbanken", english: "Knowledge bank" },
];

function Wordmark() {
  return (
    <span className="wordmark" aria-label="Bokföringsmatchen">
      <span className="wordmark-mark" aria-hidden="true">B</span>
      <span><strong>Bokförings</strong>matchen</span>
    </span>
  );
}

export function Header() {
  const { locale, t, setLocale, isChangingLanguage } = useLanguage();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFirmMenuOpen, setIsFirmMenuOpen] = useState(false);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const firmMenu = useRef<HTMLDivElement>(null);
  const firmButton = useRef<HTMLButtonElement>(null);
  const toolsMenu = useRef<HTMLDivElement>(null);
  const toolsButton = useRef<HTMLButtonElement>(null);
  const languageMenu = useRef<HTMLDivElement>(null);
  const languageButton = useRef<HTMLButtonElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const closeAll = () => {
    setIsMenuOpen(false);
    setIsFirmMenuOpen(false);
    setIsToolsMenuOpen(false);
    setIsLanguageOpen(false);
  };

  useEffect(() => {
    if (!isMenuOpen && !isFirmMenuOpen && !isToolsMenuOpen && !isLanguageOpen) return;

    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (isFirmMenuOpen && !firmMenu.current?.contains(target)) {
        setIsFirmMenuOpen(false);
      }
      if (isToolsMenuOpen && !toolsMenu.current?.contains(target)) {
        setIsToolsMenuOpen(false);
      }
      if (isLanguageOpen && !languageMenu.current?.contains(target)) {
        setIsLanguageOpen(false);
      }
      if (isMenuOpen && !header.current?.contains(target)) {
        setIsMenuOpen(false);
      }
    };

    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsFirmMenuOpen(false);
        setIsToolsMenuOpen(false);
        setIsLanguageOpen(false);

        if (isLanguageOpen) languageButton.current?.focus();
        else if (isToolsMenuOpen) toolsButton.current?.focus();
        else if (isFirmMenuOpen) firmButton.current?.focus();
        else mobileButton.current?.focus();
      }
    };

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [isMenuOpen, isFirmMenuOpen, isToolsMenuOpen, isLanguageOpen]);

  const chooseLanguage = (next: Locale) => {
    setLocale(next);
    closeAll();
    languageButton.current?.focus();
  };

  return (
    <header className="site-header" ref={header}>
      <div className="header-inner container">
        <Link className="brand-link" href="/" aria-label={t("Bokföringsmatchen – startsida", "Bokföringsmatchen – home")} onClick={closeAll}>
          <Wordmark />
        </Link>
        <div className="header-actions">
          <nav className="desktop-navigation" aria-label={t("Huvudmeny", "Main navigation")}>
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname === item.href ? "nav-link active" : "nav-link"}
              >
                {t(item.label, item.english)}
              </Link>
            ))}
            <div className="firm-menu tools-menu" ref={toolsMenu}>
              <button ref={toolsButton} type="button" className="nav-link nav-menu-button" aria-haspopup="true" aria-expanded={isToolsMenuOpen} onClick={() => { setIsToolsMenuOpen((open) => !open); setIsFirmMenuOpen(false); setIsLanguageOpen(false); setIsMenuOpen(false); }}>
                {t("Verktyg", "Tools")} <span aria-hidden="true" className={isToolsMenuOpen ? "chevron open" : "chevron"}>⌄</span>
              </button>
              {isToolsMenuOpen && <div className="firm-popover tools-popover" aria-label={t("Verktyg", "Tools")}>
                <Link className="tools-all-link" href="/verktyg" onClick={closeAll}>{t("Alla verktyg", "All tools")}</Link>
                {businessTools.map((tool) => <Link href={`/verktyg/${tool.slug}`} onClick={closeAll} key={tool.slug}><strong>{t(tool.titleSv, tool.titleEn)}</strong><span>{t(tool.descriptionSv, tool.descriptionEn)}</span></Link>)}
              </div>}
            </div>
            <div className="firm-menu" ref={firmMenu}>
              <button
                ref={firmButton}
                type="button"
                className="nav-link nav-menu-button"
                aria-haspopup="true"
                aria-expanded={isFirmMenuOpen}
                onClick={() => {
                  setIsFirmMenuOpen((open) => !open);
                  setIsToolsMenuOpen(false);
                  setIsLanguageOpen(false);
                  setIsMenuOpen(false);
                }}
              >
                {t("För byråer", "For accounting firms")} <span aria-hidden="true" className={isFirmMenuOpen ? "chevron open" : "chevron"}>⌄</span>
              </button>
              {isFirmMenuOpen && (
                <div className="firm-popover" aria-label={t("För byråer", "For accounting firms")}>
                  <Link href="/for-byraer" onClick={closeAll}>{t("Ta emot uppdrag", "Receive assignments")}</Link>
                  <Link href="/byra/uppdrag" onClick={closeAll}>{t("Öppna uppdrag (demo)", "Open assignments (demo)")}</Link>
                  <Link href="/anslut-foretag" onClick={closeAll}>{t("Anslut din byrå", "List your firm")}</Link>
                  <Link href="/for-manga-kunder" onClick={closeAll}>{t("För många kunder", "Too many clients")}</Link>
                  <Link href="/priser" onClick={closeAll}>{t("Priser för byråer", "Pricing for firms")}</Link>
                </div>
              )}
            </div>
          </nav>
          <Link className="button button-primary header-cta" href="/fa-offert" onClick={closeAll}>
            {t("Beskriv ditt uppdrag", "Describe your assignment")}
          </Link>
          <HeaderAccount onNavigate={closeAll} />
          <div className="language-menu" ref={languageMenu}>
            <button
              ref={languageButton}
              type="button"
              className="language-trigger"
              aria-label={t("Välj språk", "Choose language")}
              aria-expanded={isLanguageOpen}
              aria-controls="language-options"
              title={t("Välj språk", "Choose language")}
              disabled={isChangingLanguage}
              onClick={() => {
                setIsLanguageOpen((open) => !open);
                setIsFirmMenuOpen(false);
                setIsToolsMenuOpen(false);
                setIsMenuOpen(false);
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <ellipse cx="12" cy="12" rx="4" ry="9" />
                <path d="M3 12h18M5 6.5c4 2 10 2 14 0M5 17.5c4-2 10-2 14 0" />
              </svg>
              <span aria-hidden="true">{locale.toUpperCase()}</span>
            </button>
            {isLanguageOpen && (
              <div className="language-popover" id="language-options" role="group" aria-label={t("Språk", "Language")}>
                <p>{t("Välj språk", "Choose language")}</p>
                <button type="button" lang="sv" aria-pressed={locale === "sv"} onClick={() => chooseLanguage("sv")}>
                  <span>Svenska</span><span aria-hidden="true">{locale === "sv" ? "✓" : "SV"}</span>
                </button>
                <button type="button" lang="en" aria-pressed={locale === "en"} onClick={() => chooseLanguage("en")}>
                  <span>English</span><span aria-hidden="true">{locale === "en" ? "✓" : "EN"}</span>
                </button>
              </div>
            )}
          </div>
          <button
            ref={mobileButton}
            type="button"
            className="mobile-menu-trigger"
            aria-label={isMenuOpen ? t("Stäng meny", "Close menu") : t("Öppna meny", "Open menu")}
            aria-expanded={isMenuOpen}
            onClick={() => {
              setIsMenuOpen((open) => !open);
              setIsFirmMenuOpen(false);
              setIsToolsMenuOpen(false);
              setIsLanguageOpen(false);
            }}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
      {isMenuOpen && (
        <nav className="mobile-navigation" aria-label={t("Mobilmeny", "Mobile navigation")}>
          <div className="container mobile-navigation-inner">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className="mobile-nav-link" onClick={closeAll}>{t(item.label, item.english)}</Link>
            ))}
            <p className="mobile-nav-section">{t("Verktyg", "Tools")}</p>
            {businessTools.map((tool) => <Link key={tool.slug} href={`/verktyg/${tool.slug}`} className="mobile-nav-link mobile-tool-link" onClick={closeAll}>{t(tool.titleSv, tool.titleEn)}</Link>)}
            <p className="mobile-nav-section">{t("Uppdrag och konto", "Assignments and account")}</p>
            <HeaderAccount onNavigate={closeAll} variant="mobile" />
            <Link href="/uppdrag" className="mobile-nav-link" onClick={closeAll}>{t("Alla uppdragstyper", "All assignment types")}</Link>
            <Link href="/for-byraer" className="mobile-nav-link" onClick={closeAll}>{t("För byråer", "For accounting firms")}</Link>
            <Link href="/priser" className="mobile-nav-link" onClick={closeAll}>{t("Priser", "Pricing")}</Link>
            <Link href="/fa-offert" className="button button-primary mobile-quote" onClick={closeAll}>{t("Beskriv ditt uppdrag", "Describe your assignment")}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
