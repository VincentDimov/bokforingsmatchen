import Link from "next/link";

const cities = [
  ["stockholm", "Stockholm"], ["goteborg", "Göteborg"], ["malmo", "Malmö"], ["uppsala", "Uppsala"],
  ["linkoping", "Linköping"], ["orebro", "Örebro"], ["vasteras", "Västerås"], ["norrkoping", "Norrköping"],
  ["jonkoping", "Jönköping"], ["lund", "Lund"], ["solna", "Solna"],
] as const;

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="footer-wordmark" aria-label="Bokföringsmatchen – startsida">
            <span className="wordmark-mark" aria-hidden="true">B</span>
            <span><strong>Bokförings</strong>matchen</span>
          </Link>
          <p>En enkel väg till trygg ekonomihjälp. Detta är en fristående lokal demowebb.</p>
          <p className="footer-small">Framtidsgatan 12, 111 22 Stockholm</p>
          <p className="footer-small">Måndag–fredag 09–17</p>
        </div>
        <div className="footer-column">
          <p className="footer-label">Tjänster</p>
          <Link href="/priskalkylator">Priskalkylator</Link>
          <Link href="/sok-byra">Sök byrå</Link>
          <Link href="/fa-offert">Få offert</Link>
          <Link href="/anslut-foretag">Anslut företag</Link>
        </div>
        <div className="footer-column">
          <p className="footer-label">Om oss</p>
          <Link href="/kunskapsbanken">Kunskapsbanken</Link>
          <a href="mailto:hej@bokforingsmatchen.local">Kontakta oss</a>
          <Link href="/priser">Priser</Link>
          <Link href="/for-manga-kunder">För många kunder</Link>
        </div>
        <div className="footer-column footer-cities">
          <p className="footer-label">Städer</p>
          <div className="city-links">
            {cities.map(([slug, name]) => <Link key={slug} href={`/redovisningsbyra/${slug}`}>{name}</Link>)}
            <Link className="footer-accent" href="/sok-byra">Alla städer →</Link>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Bokföringsmatchen. Demo med lokal mockdata.</span>
        <div>
          <Link href="/integritetspolicy">Integritetspolicy</Link>
          <Link href="/anvandningsvillkor">Användarvillkor</Link>
          <Link href="/cookies">Cookies</Link>
        </div>
      </div>
    </footer>
  );
}
