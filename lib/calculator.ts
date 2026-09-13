import type {
  BusinessType,
  CalculatorInput,
  CalculatorLineItem,
  CalculatorResult,
  VatFrequency,
} from "../data/types";

export type {
  BusinessType,
  CalculatorInput,
  CalculatorLineItem,
  CalculatorResult,
  VatFrequency,
} from "../data/types";

/** Default values for the controlled calculator form. All volumes are monthly. */
export const DEFAULT_CALCULATOR_INPUT: CalculatorInput = {
  supplierInvoices: 10,
  customerInvoices: 10,
  receipts: 15,
  payrolls: 0,
  foreignSales: false,
  vatFrequency: "quarterly",
  businessType: "limited-company",
  needsYearEnd: true,
  needsAdvisory: false,
};

export const CALCULATOR_LIMITS = {
  maxMonthlyVolume: 5000,
} as const;

const VAT_OPTIONS: Record<VatFrequency, { label: string; amount: number }> = {
  monthly: { label: "Momsrapport varje månad", amount: 240 },
  quarterly: { label: "Momsrapport varje kvartal", amount: 90 },
  annually: { label: "Momsrapport en gång per år", amount: 0 },
};

const BUSINESS_TYPE_OPTIONS: Record<BusinessType, { label: string; amount: number }> = {
  "sole-proprietor": { label: "Enskild firma", amount: 0 },
  "limited-company": { label: "Aktiebolag", amount: 160 },
};

const toQuantity = (value: unknown, fallback: number): number => {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;

  return Math.min(
    CALCULATOR_LIMITS.maxMonthlyVolume,
    Math.max(0, Math.round(parsed)),
  );
};

const isVatFrequency = (value: unknown): value is VatFrequency =>
  value === "monthly" || value === "quarterly" || value === "annually";

const isBusinessType = (value: unknown): value is BusinessType =>
  value === "sole-proprietor" || value === "limited-company";

const roundToNearestTen = (amount: number): number => Math.round(amount / 10) * 10;

/**
 * Makes the calculation safe to call from a form while fields are temporarily
 * empty or malformed. Values are rounded to whole, non-negative monthly units.
 */
export const normalizeCalculatorInput = (
  input: Partial<CalculatorInput> = {},
): CalculatorInput => ({
  supplierInvoices: toQuantity(
    input.supplierInvoices,
    DEFAULT_CALCULATOR_INPUT.supplierInvoices,
  ),
  customerInvoices: toQuantity(
    input.customerInvoices,
    DEFAULT_CALCULATOR_INPUT.customerInvoices,
  ),
  receipts: toQuantity(input.receipts, DEFAULT_CALCULATOR_INPUT.receipts),
  payrolls: toQuantity(input.payrolls, DEFAULT_CALCULATOR_INPUT.payrolls),
  foreignSales: input.foreignSales ?? DEFAULT_CALCULATOR_INPUT.foreignSales,
  vatFrequency: isVatFrequency(input.vatFrequency)
    ? input.vatFrequency
    : DEFAULT_CALCULATOR_INPUT.vatFrequency,
  businessType: isBusinessType(input.businessType)
    ? input.businessType
    : DEFAULT_CALCULATOR_INPUT.businessType,
  needsYearEnd: input.needsYearEnd ?? DEFAULT_CALCULATOR_INPUT.needsYearEnd,
  needsAdvisory: input.needsAdvisory ?? DEFAULT_CALCULATOR_INPUT.needsAdvisory,
});

/**
 * A transparent local estimate, intentionally not a copied production pricing
 * model. It is deterministic and has no network or account dependency.
 */
export const calculateAccountingPrice = (
  input: Partial<CalculatorInput> = {},
): CalculatorResult => {
  const values = normalizeCalculatorInput(input);
  const transactionCount =
    values.supplierInvoices + values.customerInvoices + values.receipts;
  const transactionAmount =
    values.supplierInvoices * 13 +
    values.customerInvoices * 10 +
    values.receipts * 7;
  const vat = VAT_OPTIONS[values.vatFrequency];
  const businessType = BUSINESS_TYPE_OPTIONS[values.businessType];

  const lineItems: CalculatorLineItem[] = [
    { key: "base", label: "Digital grundbokföring", amount: 890 },
    ...(businessType.amount > 0
      ? [
          {
            key: "business-type" as const,
            label: businessType.label,
            amount: businessType.amount,
          },
        ]
      : []),
    ...(transactionAmount > 0
      ? [
          {
            key: "transactions" as const,
            label: `Löpande underlag (${transactionCount} st)`,
            amount: transactionAmount,
          },
        ]
      : []),
    ...(values.payrolls > 0
      ? [
          {
            key: "payroll" as const,
            label: `Löner (${values.payrolls} st)`,
            amount: values.payrolls * 175,
          },
        ]
      : []),
    ...(values.foreignSales
      ? [
          {
            key: "foreign-sales" as const,
            label: "Underlag för utlandsförsäljning",
            amount: 390,
          },
        ]
      : []),
    ...(vat.amount > 0
      ? [{ key: "vat" as const, label: vat.label, amount: vat.amount }]
      : []),
    ...(values.needsYearEnd
      ? [
          {
            key: "year-end" as const,
            label: "Avsättning för bokslut och deklaration",
            amount: 180,
          },
        ]
      : []),
    ...(values.needsAdvisory
      ? [
          {
            key: "advisory" as const,
            label: "Månatligt rådgivningsutrymme",
            amount: 350,
          },
        ]
      : []),
  ];

  const monthlyPrice = roundToNearestTen(
    Math.max(790, lineItems.reduce((sum, item) => sum + item.amount, 0)),
  );

  return {
    input: values,
    monthlyPrice,
    annualPrice: monthlyPrice * 12,
    priceRange: {
      low: roundToNearestTen(Math.max(790, monthlyPrice * 0.88)),
      high: roundToNearestTen(monthlyPrice * 1.12),
    },
    lineItems,
    included: [
      "Digital insamling av underlag",
      "Löpande avstämning av bank och kort",
      "Tillgång till månadens ekonomiöversikt",
    ],
    disclaimer:
      "Detta är en lokal demo-uppskattning. En faktisk offert kan påverkas av bransch, system, antal underlag och hur komplext arbetet är.",
  };
};

export const formatSek = (amount: number): string =>
  new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
    maximumFractionDigits: 0,
  }).format(amount);
