"use client";

import { useMemo, useState } from "react";
import { CALCULATOR_LIMITS, calculateAccountingPrice, DEFAULT_CALCULATOR_INPUT, formatSek } from "@/lib/calculator";
import type { CalculatorInput } from "@/lib/calculator";

const quantities: { key: keyof Pick<CalculatorInput, "supplierInvoices" | "customerInvoices" | "receipts" | "payrolls">; label: string; description: string }[] = [
  { key: "supplierInvoices", label: "Leverantörsfakturor", description: "Ungefärligt antal per månad" },
  { key: "customerInvoices", label: "Kundfakturor", description: "Ungefärligt antal per månad" },
  { key: "receipts", label: "Kvitton och övriga underlag", description: "Ungefärligt antal per månad" },
  { key: "payrolls", label: "Lönebesked", description: "Antal per månad" },
];

export function PriceCalculator() {
  const [input, setInput] = useState<CalculatorInput>(DEFAULT_CALCULATOR_INPUT);
  const result = useMemo(() => calculateAccountingPrice(input), [input]);
  const update = <K extends keyof CalculatorInput>(key: K, value: CalculatorInput[K]) => setInput((current) => ({ ...current, [key]: value }));
  const updateQuantity = (key: typeof quantities[number]["key"], value: number) => update(key, Number.isFinite(value) ? Math.max(0, Math.min(CALCULATOR_LIMITS.maxMonthlyVolume, Math.round(value))) : 0);
  return (
    <div className="calculator-layout">
      <form className="calculator-form" onSubmit={(event) => event.preventDefault()}>
        <div><h2>Berätta om arbetet</h2><p>Värdena är ungefärliga per månad. Prisuppskattningen uppdateras direkt när du ändrar ett val.</p></div>
        {quantities.map(({ key, label, description }) => (
          <div className="calculator-row" key={key}>
            <label htmlFor={`calc-${key}`}>{label}<small>{description}</small></label>
            <input id={`calc-${key}`} type="number" min="0" max={CALCULATOR_LIMITS.maxMonthlyVolume} inputMode="numeric" value={input[key]} onChange={(event) => updateQuantity(key, event.target.valueAsNumber)} />
          </div>
        ))}
        <div className="form-grid">
          <div className="field"><label className="field-label" htmlFor="calc-company">Företagsform</label><select id="calc-company" value={input.businessType} onChange={(event) => update("businessType", event.target.value as CalculatorInput["businessType"])}><option value="limited-company">Aktiebolag</option><option value="sole-proprietor">Enskild firma</option></select></div>
          <div className="field"><label className="field-label" htmlFor="calc-vat">Momsredovisning</label><select id="calc-vat" value={input.vatFrequency} onChange={(event) => update("vatFrequency", event.target.value as CalculatorInput["vatFrequency"])}><option value="monthly">Varje månad</option><option value="quarterly">Varje kvartal</option><option value="annually">En gång per år</option></select></div>
        </div>
        <div className="calculator-options">
          <label className="checkbox-label"><input type="checkbox" checked={input.foreignSales} onChange={(event) => update("foreignSales", event.target.checked)} />Jag har utlandsförsäljning eller EU-handel</label>
          <label className="checkbox-label"><input type="checkbox" checked={input.needsYearEnd} onChange={(event) => update("needsYearEnd", event.target.checked)} />Jag vill räkna med bokslut och deklaration</label>
          <label className="checkbox-label"><input type="checkbox" checked={input.needsAdvisory} onChange={(event) => update("needsAdvisory", event.target.checked)} />Jag vill ha löpande ekonomisk rådgivning</label>
        </div>
      </form>
      <aside className="calculator-result" aria-live="polite">
        <p className="eyebrow">Din prisuppskattning</p>
        <h2>Ungefärlig månadskostnad</h2>
        <div className="price-value" data-testid="calculator-price">{formatSek(result.monthlyPrice)}<small>/ mån</small></div>
        <p>Rimligt spann: {formatSek(result.priceRange.low)}–{formatSek(result.priceRange.high)} per månad.</p>
        <div className="result-breakdown">
          {result.lineItems.map((item) => <div key={item.key}><span>{item.label}</span><strong>{formatSek(item.amount)}</strong></div>)}
        </div>
        <p>{result.disclaimer}</p>
      </aside>
    </div>
  );
}
