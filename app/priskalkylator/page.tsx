import type { Metadata } from "next";
import Link from "next/link";
import { PriceCalculator } from "@/components/PriceCalculator";

export const metadata: Metadata = {
  title: "Priskalkylator för redovisning",
  description: "Räkna på en lokal prisuppskattning för bokföring, löner, moms, bokslut och rådgivning.",
};

export default function CalculatorPage() {
  return (
    <>
      <section className="page-hero"><div className="container"><p className="eyebrow">Priskalkylator</p><h1>Vad kan redovisningen kosta?</h1><p>Fyll i en ungefärlig arbetsmängd och få en transparent lokal uppskattning. Modellen är fristående och ersätter inte en offert.</p></div></section>
      <section className="section"><div className="container"><PriceCalculator /><div className="popular-cities"><p>Vill du hellre beskriva behovet med ord?</p><Link href="/fa-offert" className="text-link">Få en kostnadsfri offertförfrågan →</Link></div></div></section>
    </>
  );
}
