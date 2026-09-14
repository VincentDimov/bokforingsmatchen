import type {
  Article,
  KnowledgeCategoryId,
  KnowledgeSubcategoryId,
} from "./types";
import type { Locale } from "@/lib/i18n";

export type KnowledgeTaxonomyCategory = {
  id: KnowledgeCategoryId;
  label: string;
  description: string;
  subcategories: Array<{
    id: KnowledgeSubcategoryId;
    label: string;
  }>;
};

/**
 * Navigation labels are maintained locally. They categorise the local guide
 * catalog and do not reproduce an external publisher's taxonomy copy.
 */
export const knowledgeTaxonomy: KnowledgeTaxonomyCategory[] = [
  {
    id: "bookkeeping",
    label: "Bokföring",
    description: "Underlag, kostnader, försäljning, tillgångar och bokslut.",
    subcategories: [
      { id: "bookkeeping-records", label: "Löpande bokföring" },
      { id: "bookkeeping-purchases", label: "Inköp & kostnader" },
      { id: "bookkeeping-sales", label: "Försäljning & intäkter" },
      { id: "bookkeeping-assets", label: "Tillgångar & lager" },
      { id: "bookkeeping-finance", label: "Finansiering & eget kapital" },
      { id: "bookkeeping-closing", label: "Bokslut & avstämning" },
    ],
  },
  {
    id: "tax",
    label: "Skatt & deklaration",
    description: "Moms, avdrag och deklarationsfrågor.",
    subcategories: [
      { id: "tax-vat", label: "Moms" },
      { id: "tax-declaration", label: "Deklaration" },
      { id: "tax-deductions", label: "Skatt, avdrag & avgifter" },
    ],
  },
  {
    id: "payroll",
    label: "Lön & personal",
    description: "Löner, förmåner, resor och personalutgifter.",
    subcategories: [
      { id: "payroll-payroll", label: "Löner & arbetsgivare" },
      { id: "payroll-benefits", label: "Förmåner & ersättningar" },
      { id: "payroll-expenses", label: "Resor & personalutgifter" },
    ],
  },
  {
    id: "management",
    label: "Ekonomistyrning",
    description: "Budget, kalkyler, nyckeltal och verksamhetsstyrning.",
    subcategories: [
      { id: "management-planning", label: "Budget & uppföljning" },
      { id: "management-calculation", label: "Kalkylering & prissättning" },
      { id: "management-performance", label: "Nyckeltal & lönsamhet" },
      { id: "management-quality", label: "Kvalitet & verksamhetsstyrning" },
    ],
  },
  {
    id: "standards",
    label: "Redovisningsnormer",
    description: "Lagar, regelverk, rapporter och upplysningar.",
    subcategories: [
      { id: "standards-law", label: "Bokföringslagen & god sed" },
      { id: "standards-k1-k2", label: "K1 & K2" },
      { id: "standards-k3", label: "K3 & årsredovisning" },
      { id: "standards-reporting", label: "Rapporter & upplysningar" },
    ],
  },
  {
    id: "business",
    label: "Företagande",
    description: "Företagsstart, system, byråval och rådgivning.",
    subcategories: [
      { id: "business-start", label: "Starta & driva företag" },
      { id: "business-systems", label: "System & arbetssätt" },
      { id: "business-advice", label: "Byrå & rådgivning" },
    ],
  },
];

const englishCategoryCopy: Record<KnowledgeCategoryId, Pick<KnowledgeTaxonomyCategory, "label" | "description">> = {
  bookkeeping: { label: "Bookkeeping", description: "Documents, costs, sales, assets and year-end closing." },
  tax: { label: "Tax & filing", description: "VAT, deductions and tax-return topics." },
  payroll: { label: "Payroll & staff", description: "Payroll, benefits, travel and staff expenses." },
  management: { label: "Financial management", description: "Budgets, costing, key figures and operational control." },
  standards: { label: "Accounting standards", description: "Legislation, frameworks, reports and disclosures." },
  business: { label: "Running a business", description: "Starting a business, systems, choosing a firm and advice." },
};

const englishSubcategoryCopy: Record<KnowledgeSubcategoryId, string> = {
  "bookkeeping-records": "Ongoing bookkeeping",
  "bookkeeping-purchases": "Purchases & costs",
  "bookkeeping-sales": "Sales & revenue",
  "bookkeeping-assets": "Assets & inventory",
  "bookkeeping-finance": "Financing & equity",
  "bookkeeping-closing": "Year-end closing & reconciliation",
  "tax-vat": "VAT",
  "tax-declaration": "Tax returns",
  "tax-deductions": "Tax, deductions & charges",
  "payroll-payroll": "Payroll & employers",
  "payroll-benefits": "Benefits & reimbursements",
  "payroll-expenses": "Travel & staff expenses",
  "management-planning": "Budgeting & follow-up",
  "management-calculation": "Costing & pricing",
  "management-performance": "Key figures & profitability",
  "management-quality": "Quality & operational control",
  "standards-law": "Bookkeeping Act & good practice",
  "standards-k1-k2": "K1 & K2",
  "standards-k3": "K3 & annual accounts",
  "standards-reporting": "Reports & disclosures",
  "business-start": "Starting & running a business",
  "business-systems": "Systems & workflows",
  "business-advice": "Accounting firms & advice",
};

export function getKnowledgeTaxonomy(locale: Locale = "sv"): KnowledgeTaxonomyCategory[] {
  if (locale === "sv") return knowledgeTaxonomy;
  return knowledgeTaxonomy.map((category) => ({
    ...category,
    ...englishCategoryCopy[category.id],
    subcategories: category.subcategories.map((subcategory) => ({
      ...subcategory,
      label: englishSubcategoryCopy[subcategory.id],
    })),
  }));
}

const matches = (slug: string, pattern: RegExp) => pattern.test(slug);

const payrollPattern =
  /(lon|personal|anstalld|forman|pension|semester|sjuk|traktamente|reserakning|arbetsgivare|arbetsmarknads|friskvard|fackforening|jubileum|gavor-till-anstallda|avgangsvederlag|bilersattning|drivmedelsersattning)/;

const taxPattern =
  /(moms|skatt|deklaration|avdragsgill|avdrag|skattekonto|punktskatt|marginalbeskattning|vinstmarginal|rot|rut|gron-teknik|f-skatt|kontrollavgift-skatteverket|forseningsavgift-skatteverket)/;

function resolveCategory(article: Article): KnowledgeCategoryId {
  const slug = article.slug.toLowerCase();

  if (article.sourceSection === "ekonomistyrning") return "management";
  if (article.sourceSection === "redovisningsnormer") return "standards";
  if (article.sourceSection === "deklaration") return "tax";
  if (article.sourceSection === "blogg") return "business";

  if (matches(slug, payrollPattern) || article.category === "Lön") return "payroll";
  if (matches(slug, taxPattern) || article.category === "Skatt & moms") return "tax";

  if (article.sourceSection === "bokforing" || article.category === "Bokföring") {
    return "bookkeeping";
  }

  if (article.category === "Företagande") {
    return matches(
      slug,
      /(budget|likviditet|prognos|nyckeltal|prissattning|marginal|ekonomirutin|uppfoljning|resultat|kapital|kalkyl)/,
    )
      ? "management"
      : "business";
  }

  if (article.category === "Redovisningstips") {
    return matches(
      slug,
      /(arsbokslut|arsredovisning|bokslut|periodisering|redovisningsprincip|koncernredovisning|verifikation)/,
    )
      ? "standards"
      : "business";
  }

  return "business";
}

function resolveSubcategory(
  slug: string,
  category: KnowledgeCategoryId,
): KnowledgeSubcategoryId {
  switch (category) {
    case "bookkeeping":
      if (matches(slug, /(inkop|utgift|kostnad|leverantor|hyra|reklam|representation|frakt|porto|telefon|bredband|it-tjanster|forsakring|el-och-varme|fakturakop|utlagg|advokat|bankavgift)/)) {
        return "bookkeeping-purchases";
      }
      if (matches(slug, /(forsaljning|intakt|kund|faktura|inbetalning|rabatt|provision|reklamation|kreditfaktura|google-adsense|adwords|trepart)/)) {
        return "bookkeeping-sales";
      }
      if (matches(slug, /(tillgang|inventar|maskin|byggnad|lager|mark|programvara|dator|fordon|bil|anlaggning|avskriv|nedskriv|uppskriv|biologisk|immateriell|materiell|konstverk)/)) {
        return "bookkeeping-assets";
      }
      if (matches(slug, /(eget-kapital|aktie|emission|skuld|(^|-)lan(-|$)|obligation|deposition|kredit|ranta|bank|valuta|finansiell|avrakning|koncernbidrag|andelar|kapital|checkrakning|derivat|leasing)/)) {
        return "bookkeeping-finance";
      }
      if (matches(slug, /(bokslut|periodiser|upplupen|forutbetald|ars-|resultat|avstamning|rakenskapsar|principer|vardering|forvaltningsfast|omvarderings|effektivrant|sakrings)/)) {
        return "bookkeeping-closing";
      }
      return "bookkeeping-records";

    case "tax":
      if (matches(slug, /(moms|rot|rut|gron-teknik|omvand-skattskyldighet|utlandsk-moms|marginalbeskattning|vinstmarginal)/)) {
        return "tax-vat";
      }
      if (matches(slug, /(deklaration|(^|-)ink$|ink-|narings|smahus|bostadsratt|vardepapper|stiftelse|ideell-forening|handelsbolag|aktiebolag)/)) {
        return "tax-declaration";
      }
      return "tax-deductions";

    case "payroll":
      if (matches(slug, /(forman|ersattning|bilersattning|drivmedelsersattning|presentkort|gavor|bonus|gratifikation|styrelsearvode|tantiem|lonebidrag|loneforskott|nettolone|bruttolone)/)) {
        return "payroll-benefits";
      }
      if (matches(slug, /(resa|traktamente|resekostnad|reserakning|arbetsklader|friskvard|personalvard|personalrepresentation|personalfest|kaffe|julbord|utlagg)/)) {
        return "payroll-expenses";
      }
      return "payroll-payroll";

    case "management":
      if (matches(slug, /(kvalitet|deming|kaizen|diagram|duglighet|fel|tillforlitlighet|process|acceptans|sigma|taguchi|juran|shewhart)/)) {
        return "management-quality";
      }
      if (matches(slug, /(lonsamhet|nyckeltal|matt|resultat|rantabilitet|effektivitet|produktivitet|omsattningstillvaxt|kapitalomsattning)/)) {
        return "management-performance";
      }
      if (matches(slug, /(kalkyl|kostnad|pris|bidrag|marginal|nollpunkt|omkostnad|kapacitet|internpris|tacknings|sjalvkostnad|investering|nuvarde|diskontering|rantesats)/)) {
        return "management-calculation";
      }
      return "management-planning";

    case "standards":
      if (matches(slug, /(bfl|bokforingslagen|bokforingsskyldighet|god-redovisningssed|arkivering|lopande-bokforing)/)) {
        return "standards-law";
      }
      if (matches(slug, /(^|-)k1(-|$)|(^|-)k2(-|$)/)) {
        return "standards-k1-k2";
      }
      if (matches(slug, /(^|-)k3(-|$)|arl|arsredovis|forvaltningsberatt|delarsrapport|kassaflodesanalys/)) {
        return "standards-k3";
      }
      return "standards-reporting";

    case "business":
      if (matches(slug, /(starta|bolagsbildning|ombilda|avveckling|foretag|enskild|aktiebolag|handelsbolag|affarsplan|affarside)/)) {
        return "business-start";
      }
      if (matches(slug, /(system|program|digital|bankavstamning|underlag|verifikation|kvitto|fakturametod|kontantmetod|bokforingsteknik|samla-ekonomin)/)) {
        return "business-systems";
      }
      return "business-advice";
  }
}

export function withKnowledgeTaxonomy(article: Article): Article {
  const knowledgeCategory = resolveCategory(article);
  return {
    ...article,
    knowledgeCategory,
    knowledgeSubcategory: resolveSubcategory(article.slug.toLowerCase(), knowledgeCategory),
  };
}

export function getKnowledgeCategoryLabel(id: KnowledgeCategoryId, locale: Locale = "sv"): string {
  if (locale === "en") return englishCategoryCopy[id]?.label ?? "Guides";
  return knowledgeTaxonomy.find((category) => category.id === id)?.label ?? "Guider";
}

export function getKnowledgeSubcategoryLabel(
  id: KnowledgeSubcategoryId,
  locale: Locale = "sv",
): string {
  if (locale === "en") return englishSubcategoryCopy[id] ?? "All guides";
  for (const category of knowledgeTaxonomy) {
    const subcategory = category.subcategories.find((item) => item.id === id);
    if (subcategory) return subcategory.label;
  }

  return "Alla guider";
}
