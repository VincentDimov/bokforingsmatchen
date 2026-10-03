import type { Metadata } from "next";
import Link from "next/link";
import { businessTools } from "@/data/business-tools";
import { getServerLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerLanguage();
  return { title: t("Kostnadsfria ekonomiverktyg", "Free business finance tools"), description: t("Fem lokala kalkylatorer för moms, milersättning, representation, lön och utdelning.", "Five local calculators for VAT, mileage allowance, business entertainment, salary and dividends.") };
}

export default async function ToolsPage() {
  const { t } = await getServerLanguage();
  return <><section className="page-hero"><div className="container"><p className="eyebrow">{t("Verktyg", "Tools")}</p><h1>{t("Räkna på företagets ekonomi", "Calculate your business finances")}</h1><p>{t("Fem kostnadsfria kalkylatorer som hjälper dig att förstå belopp, skatt och avdrag. Allt räknas lokalt i webbläsaren.", "Five free calculators that help you understand amounts, taxes and deductions. Everything is calculated locally in your browser.")}</p></div></section><section className="section"><div className="container tools-grid">{businessTools.map((tool) => <Link className="tool-card" href={`/verktyg/${tool.slug}`} key={tool.slug}><span className="tool-card-icon" aria-hidden="true">{tool.icon}</span><div><h2>{t(tool.titleSv, tool.titleEn)}</h2><p>{t(tool.descriptionSv, tool.descriptionEn)}</p><span className="text-link">{t("Öppna verktyget →", "Open tool →")}</span></div></Link>)}</div></section></>;
}
