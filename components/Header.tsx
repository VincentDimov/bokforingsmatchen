"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navigation = [
  { href: "/sok-byra", label: "Sök byrå" },
  { href: "/priskalkylator", label: "Priskalkylator" },
  { href: "/kunskapsbanken", label: "Kunskapsbanken" },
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
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFirmMenuOpen, setIsFirmMenuOpen] = useState(false);
  const closeAll = () => {
    setIsMenuOpen(false);
    setIsFirmMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link className="brand-link" href="/" aria-label="Bokföringsmatchen – startsida" onClick={closeAll}>
          <Wordmark />
        </Link>
        <div className="header-actions">
          <nav className="desktop-navigation" aria-label="Huvudmeny">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname === item.href ? "nav-link active" : "nav-link"}
              >
                {item.label}
              </Link>
            ))}
            <div className="firm-menu">
              <button
                type="button"
                className="nav-link nav-menu-button"
                aria-haspopup="true"
                aria-expanded={isFirmMenuOpen}
                onClick={() => setIsFirmMenuOpen((open) => !open)}
              >
                För byråer <span aria-hidden="true" className={isFirmMenuOpen ? "chevron open" : "chevron"}>⌄</span>
              </button>
              {isFirmMenuOpen && (
                <div className="firm-popover" aria-label="För byråer">
                  <Link href="/anslut-foretag" onClick={closeAll}>Anslut din byrå</Link>
                  <Link href="/for-manga-kunder" onClick={closeAll}>För många kunder</Link>
                  <Link href="/priser" onClick={closeAll}>Priser för byråer</Link>
                </div>
              )}
            </div>
          </nav>
          <Link className="button button-primary header-cta" href="/fa-offert" onClick={closeAll}>
            Få gratis offert
          </Link>
          <button
            type="button"
            className="mobile-menu-trigger"
            aria-label={isMenuOpen ? "Stäng meny" : "Öppna meny"}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
      {isMenuOpen && (
        <nav className="mobile-navigation" aria-label="Mobilmeny">
          <div className="container mobile-navigation-inner">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className="mobile-nav-link" onClick={closeAll}>{item.label}</Link>
            ))}
            <Link href="/anslut-foretag" className="mobile-nav-link" onClick={closeAll}>För byråer</Link>
            <Link href="/priser" className="mobile-nav-link" onClick={closeAll}>Priser</Link>
            <Link href="/fa-offert" className="button button-primary mobile-quote" onClick={closeAll}>Få gratis offert</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
