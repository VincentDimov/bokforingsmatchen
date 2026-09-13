import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "För byråer med många kunder",
  description: "Information för redovisningsbyråer som vill arbeta med tydliga matchningar och rätt förväntningar.",
};

export default function ForManyCustomersPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">För byråer</p>
          <h1>Fler förfrågningar, men rätt sorts förfrågningar</h1>
          <p>Bygg en tydlig profil och använd dina valda inriktningar för att skapa bättre förväntningar innan den första kontakten.</p>
        </div>
      </section>
      <section className="section">
        <div className="container info-grid">
          <div className="info-copy">
            <h2>Gör det lätt för rätt företag att hitta er</h2>
            <p>En konkret presentation av arbetssätt, tjänster och kapacitet hjälper företag att förstå om samarbetet passar – och hjälper er att fokusera tiden på relevanta samtal.</p>
            <ul className="check-list">
              <li>Beskriv de tjänster och branscher ni verkligen vill arbeta med.</li>
              <li>Visa språk, arbetsprocess och prisupplägg redan i profilvyn.</li>
              <li>Följ upp inkommande intresse på ett enkelt och transparent sätt.</li>
            </ul>
            <Link href="/anslut-foretag" className="button button-primary" style={{ marginTop: 26 }}>Skapa byråprofil</Link>
          </div>
          <div className="info-visual" aria-hidden="true"><div className="visual-stat"><strong>3 steg</strong><span>från tydlig profil till bättre första samtal</span></div></div>
        </div>
      </section>
    </>
  );
}
