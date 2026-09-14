"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

const cities = [
  ["stockholm", "Stockholm"], ["goteborg", "Göteborg"], ["malmo", "Malmö"], ["uppsala", "Uppsala"],
  ["linkoping", "Linköping"], ["orebro", "Örebro"], ["vasteras", "Västerås"], ["norrkoping", "Norrköping"],
  ["jonkoping", "Jönköping"], ["lund", "Lund"], ["solna", "Solna"],
] as const;

export function Footer() {
  const { locale, t } = useLanguage();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="footer-wordmark" aria-label={t("Bokföringsmatchen – startsida", "Bokföringsmatchen – home")}>
            <span className="wordmark-mark" aria-hidden="true">B</span>
            <span><strong>Bokförings</strong>matchen</span>
          </Link>
          <p>{t("En enkel väg till trygg ekonomihjälp. Detta är en fristående lokal demowebb.", "A simple way to find reliable accounting support. This is an independent local demo website.")}</p>
          <p className="footer-small"></p>
          <p className="footer-small">{t("Måndag–Fredag 09–17", "Monday–Friday 09:00–17:00")}</p>
        </div>
        <div className="footer-column">
          <p className="footer-label">{t("Tjänster", "Services")}</p>
          <Link href="/priskalkylator">{t("Priskalkylator", "Price calculator")}</Link>
          <Link href="/sok-byra">{t("Sök byrå", "Find an agency")}</Link>
          <Link href="/fa-offert">{t("Få offert", "Get a quote")}</Link>
          <Link href="/anslut-foretag">{t("Anslut företag", "List your agency")}</Link>
        </div>
        <div className="footer-column">
          <p className="footer-label">{t("Om oss", "About us")}</p>
          <Link href="/kunskapsbanken">{t("Kunskapsbanken", "Knowledge bank")}</Link>
          <a href="mailto:hej@bokforingsmatchen.local">{t("Kontakta oss", "Contact us")}</a>
          <Link href="/priser">{t("Priser", "Pricing")}</Link>
          <Link href="/for-manga-kunder">{t("För många kunder", "Too many clients")}</Link>
        </div>
        <div className="footer-column footer-cities">
          <p className="footer-label">{t("Städer", "Cities")}</p>
          <div className="city-links">
            {cities.map(([slug, name]) => <Link key={slug} href={`/redovisningsbyra/${slug}`}>{locale === "en" && slug === "goteborg" ? "Gothenburg" : name}</Link>)}
            <Link className="footer-accent" href="/sok-byra">{t("Alla städer", "All cities")} →</Link>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Bokföringsmatchen. {t("Demo med lokal mockdata.", "Demo with local sample data.")}</span>
        <div>
          <Link href="/integritetspolicy">{t("Integritetspolicy", "Privacy policy")}</Link>
          <Link href="/anvandningsvillkor">{t("Användarvillkor", "Terms of use")}</Link>
          <Link href="/cookies">Cookies</Link>
        </div>
      </div>
    </footer>
  );
}
