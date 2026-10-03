import type { Locale } from "@/lib/i18n";

export const knowledgeTaxonomy = [
  {
    id: "bokforing",
    label: { sv: "Bokföring", en: "Bookkeeping" },
    description: { sv: "Kontering, kostnader, intäkter och bokslut", en: "Entries, costs, income and closing" },
    subcategories: [
      ["lopande-bokforing", "Löpande bokföring", "Ongoing bookkeeping"],
      ["inkop-och-kostnader", "Inköp & kostnader", "Purchases & expenses"],
      ["forsaljning-och-intakter", "Försäljning & intäkter", "Sales & income"],
      ["tillgangar-och-avskrivningar", "Tillgångar & avskrivningar", "Assets & depreciation"],
      ["skulder-och-finansiering", "Skulder & finansiering", "Liabilities & financing"],
      ["lon-och-personal", "Lön & personal", "Payroll & staff"],
      ["moms-och-skatt", "Moms & skatt", "VAT & tax"],
      ["bokslut-och-arsredovisning", "Bokslut & årsredovisning", "Closing & annual reports"],
      ["ovrig-bokforing", "Övrig bokföring", "Other bookkeeping"],
    ],
  },
  {
    id: "ekonomistyrning",
    label: { sv: "Ekonomistyrning", en: "Financial management" },
    description: { sv: "Planering, kalkyler och verksamhetsstyrning", en: "Planning, costing and business control" },
    subcategories: [
      ["budget-och-prognos", "Budget & prognos", "Budget & forecast"],
      ["kalkylering-och-prissattning", "Kalkylering & prissättning", "Costing & pricing"],
      ["nyckeltal-och-analys", "Nyckeltal & analys", "Key figures & analysis"],
      ["finansiering-och-likviditet", "Finansiering & likviditet", "Financing & liquidity"],
      ["investeringar", "Investeringar", "Investments"],
      ["organisation-och-styrning", "Organisation & styrning", "Organisation & governance"],
    ],
  },
  {
    id: "redovisningsnormer",
    label: { sv: "Redovisningsnormer", en: "Accounting standards" },
    description: { sv: "K-regelverk, redovisningsprinciper och lagkrav", en: "K frameworks, principles and legal requirements" },
    subcategories: [
      ["k-regelverk", "K-regelverk", "K frameworks"],
      ["ifrs-och-ias", "IFRS & IAS", "IFRS & IAS"],
      ["arsredovisning", "Årsredovisning", "Annual reports"],
      ["juridik-och-regler", "Juridik & regler", "Law & regulations"],
      ["vardering-och-principer", "Värdering & principer", "Valuation & principles"],
      ["ovriga-normer", "Övriga normer", "Other standards"],
    ],
  },
  {
    id: "deklaration",
    label: { sv: "Deklaration", en: "Tax returns" },
    description: { sv: "Deklarationer, avdrag, skatter och avgifter", en: "Returns, deductions, taxes and fees" },
    subcategories: [
      ["inkomstdeklaration", "Inkomstdeklaration", "Income tax returns"],
      ["momsdeklaration", "Momsdeklaration", "VAT returns"],
      ["skatter-och-avgifter", "Skatter & avgifter", "Taxes & fees"],
      ["avdrag", "Avdrag", "Deductions"],
      ["ovrig-deklaration", "Övrig deklaration", "Other tax returns"],
    ],
  },
  {
    id: "blogg",
    label: { sv: "Blogg", en: "Blog" },
    description: { sv: "Övriga aktuella ämnen", en: "Other current topics" },
    subcategories: [
      ["spel-och-skatt", "Spel & skatt", "Gambling & tax"],
      ["ovrigt-blogg", "Övrigt", "Other"],
    ],
  },
] as const;

export type KnowledgeCategoryId = (typeof knowledgeTaxonomy)[number]["id"];

export function localizedTaxonomy(locale: Locale) {
  return knowledgeTaxonomy.map((category) => ({
    id: category.id,
    label: category.label[locale],
    description: category.description[locale],
    subcategories: category.subcategories.map(([id, sv, en]) => ({ id, label: locale === "en" ? en : sv })),
  }));
}

export function categoryLabel(categoryId: string, locale: Locale): string {
  const category = knowledgeTaxonomy.find((item) => item.id === categoryId);
  return category?.label[locale] ?? categoryId;
}

export function subcategoryLabel(categoryId: string, subcategoryId: string, locale: Locale): string {
  const category = knowledgeTaxonomy.find((item) => item.id === categoryId);
  const subcategory = category?.subcategories.find(([id]) => id === subcategoryId);
  return subcategory ? (locale === "en" ? subcategory[2] : subcategory[1]) : subcategoryId;
}
