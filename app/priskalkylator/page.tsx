import type { Metadata } from "next";
import Link from "next/link";
import { PriceCalculator } from "@/components/PriceCalculator";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return {
    title: t("Priskalkylator för redovisning", "Accounting price calculator"),
    description: t(
      "Räkna på en lokal prisuppskattning för bokföring, löner, moms, bokslut och rådgivning.",
      "Calculate a local price estimate for bookkeeping, payroll, VAT, annual accounts and advisory services.",
    ),
  };
}

export default async function CalculatorPage() {
  const { t } = await getServerLanguage();
  return (
    <>
      <section className="page-hero"><div className="container"><p className="eyebrow">{t("Priskalkylator", "Price calculator")}</p><h1>{t("Vad kan redovisningen kosta?", "How much could your accounting cost?")}</h1><p>{t("Fyll i en ungefärlig arbetsmängd och få en transparent lokal uppskattning. Modellen är fristående och ersätter inte en offert.", "Enter an approximate workload to get a transparent local estimate. The model is independent and does not replace a quote.")}</p></div></section>
      <section className="section"><div className="container"><PriceCalculator /><div className="popular-cities"><p>{t("Vill du hellre beskriva behovet med ord?", "Would you rather describe your needs in your own words?")}</p><Link href="/fa-offert" className="text-link">{t("Få en kostnadsfri offertförfrågan →", "Get a free quote request →")}</Link></div></div></section>
    </>
  );
}
