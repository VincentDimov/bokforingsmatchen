"use client";

import { useMemo, useState } from "react";
import { CALCULATOR_LIMITS, calculateAccountingPrice, DEFAULT_CALCULATOR_INPUT } from "@/lib/calculator";
import type { CalculatorInput } from "@/lib/calculator";
import { useLanguage } from "@/components/LanguageProvider";
import { localeTag } from "@/lib/i18n";

const quantities: { key: keyof Pick<CalculatorInput, "supplierInvoices" | "customerInvoices" | "receipts" | "payrolls">; label: string; description: string }[] = [
  { key: "supplierInvoices", label: "Leverantörsfakturor", description: "Ungefärligt antal per månad" },
  { key: "customerInvoices", label: "Kundfakturor", description: "Ungefärligt antal per månad" },
  { key: "receipts", label: "Kvitton och övriga underlag", description: "Ungefärligt antal per månad" },
  { key: "payrolls", label: "Lönebesked", description: "Antal per månad" },
];

export function PriceCalculator() {
  const { locale, t } = useLanguage();
  const [input, setInput] = useState<CalculatorInput>(DEFAULT_CALCULATOR_INPUT);
  const result = useMemo(() => calculateAccountingPrice(input), [input]);
  const quantityLabels = { supplierInvoices: t("Leverantörsfakturor", "Supplier invoices"), customerInvoices: t("Kundfakturor", "Customer invoices"), receipts: t("Kvitton och övriga underlag", "Receipts and other records"), payrolls: t("Lönebesked", "Payslips") };
  const lineLabels = {
    base: t("Digital grundbokföring", "Digital bookkeeping basics"),
    "business-type": t("Aktiebolag", "Limited company"),
    transactions: t(`Löpande underlag (${input.supplierInvoices + input.customerInvoices + input.receipts} st)`, `Ongoing records (${input.supplierInvoices + input.customerInvoices + input.receipts})`),
    payroll: t(`Löner (${input.payrolls} st)`, `Payroll (${input.payrolls})`),
    "foreign-sales": t("Underlag för utlandsförsäljning", "Foreign sales records"),
    vat: input.vatFrequency === "monthly" ? t("Momsrapport varje månad", "Monthly VAT return") : t("Momsrapport varje kvartal", "Quarterly VAT return"),
    "year-end": t("Avsättning för bokslut och deklaration", "Allowance for year-end accounts and tax return"),
    advisory: t("Månatligt rådgivningsutrymme", "Monthly financial advice"),
  };
  const formatSek = (amount: number) => new Intl.NumberFormat(localeTag(locale), { style: "currency", currency: "SEK", maximumFractionDigits: 0 }).format(amount);
  const update = <K extends keyof CalculatorInput>(key: K, value: CalculatorInput[K]) => setInput((current) => ({ ...current, [key]: value }));
  const updateQuantity = (key: typeof quantities[number]["key"], value: number) => update(key, Number.isFinite(value) ? Math.max(0, Math.min(CALCULATOR_LIMITS.maxMonthlyVolume, Math.round(value))) : 0);
  return (
    <div className="calculator-layout">
      <form className="calculator-form" onSubmit={(event) => event.preventDefault()}>
        <div><h2>{t("Berätta om arbetet", "Tell us about the work")}</h2><p>{t("Värdena är ungefärliga per månad. Prisuppskattningen uppdateras direkt när du ändrar ett val.", "Enter approximate monthly volumes. Your estimate updates as soon as you change a value.")}</p></div>
        {quantities.map(({ key }) => (
          <div className="calculator-row" key={key}>
            <label htmlFor={`calc-${key}`}>{quantityLabels[key]}<small>{key === "payrolls" ? t("Antal per månad", "Number per month") : t("Ungefärligt antal per månad", "Approximate number per month")}</small></label>
            <input id={`calc-${key}`} type="number" min="0" max={CALCULATOR_LIMITS.maxMonthlyVolume} inputMode="numeric" value={input[key]} onChange={(event) => updateQuantity(key, event.target.valueAsNumber)} />
          </div>
        ))}
        <div className="form-grid">
          <div className="field"><label className="field-label" htmlFor="calc-company">{t("Företagsform", "Business type")}</label><select id="calc-company" value={input.businessType} onChange={(event) => update("businessType", event.target.value as CalculatorInput["businessType"])}><option value="limited-company">{t("Aktiebolag", "Limited company")}</option><option value="sole-proprietor">{t("Enskild firma", "Sole trader")}</option></select></div>
          <div className="field"><label className="field-label" htmlFor="calc-vat">{t("Momsredovisning", "VAT reporting")}</label><select id="calc-vat" value={input.vatFrequency} onChange={(event) => update("vatFrequency", event.target.value as CalculatorInput["vatFrequency"])}><option value="monthly">{t("Varje månad", "Monthly")}</option><option value="quarterly">{t("Varje kvartal", "Quarterly")}</option><option value="annually">{t("En gång per år", "Annually")}</option></select></div>
        </div>
        <div className="calculator-options">
          <label className="checkbox-label"><input type="checkbox" checked={input.foreignSales} onChange={(event) => update("foreignSales", event.target.checked)} />{t("Jag har utlandsförsäljning eller EU-handel", "I have foreign sales or trade within the EU")}</label>
          <label className="checkbox-label"><input type="checkbox" checked={input.needsYearEnd} onChange={(event) => update("needsYearEnd", event.target.checked)} />{t("Jag vill räkna med bokslut och deklaration", "Include year-end accounts and tax return")}</label>
          <label className="checkbox-label"><input type="checkbox" checked={input.needsAdvisory} onChange={(event) => update("needsAdvisory", event.target.checked)} />{t("Jag vill ha löpande ekonomisk rådgivning", "Include ongoing financial advice")}</label>
        </div>
      </form>
      <aside className="calculator-result" aria-live="polite">
        <p className="eyebrow">{t("Din prisuppskattning", "Your price estimate")}</p>
        <h2>{t("Ungefärlig månadskostnad", "Estimated monthly cost")}</h2>
        <div className="price-value" data-testid="calculator-price">{formatSek(result.monthlyPrice)}<small>{t("/ mån", "/ month")}</small></div>
        <p>{t("Rimligt spann", "Expected range")}: {formatSek(result.priceRange.low)}–{formatSek(result.priceRange.high)} {t("per månad.", "per month.")}</p>
        <div className="result-breakdown">
          {result.lineItems.map((item) => <div key={item.key}><span>{lineLabels[item.key]}</span><strong>{formatSek(item.amount)}</strong></div>)}
        </div>
        <p>{t(result.disclaimer, "This is a local demo estimate. An actual quote may vary depending on your industry, software, number of records and the complexity of the work.")}</p>
      </aside>
    </div>
  );
}
