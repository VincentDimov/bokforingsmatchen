import type { InclusionId } from "../lib/marketplace/types";
import type { ServiceId } from "./types";

/** A bilingual text pair. Swedish is the source language. */
export type LocalizedText = { sv: string; en: string };

export interface FollowUpOption {
  value: string;
  label: LocalizedText;
}

export interface FollowUpQuestion {
  id: string;
  label: LocalizedText;
  options: FollowUpOption[];
}

export interface MarketplaceCategory {
  /** Swedish URL slug used by /uppdrag/[kategori]. */
  slug: string;
  serviceId: ServiceId;
  icon: string;
  name: LocalizedText;
  headline: LocalizedText;
  intro: LocalizedText;
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
  /** Scope items that are typical for the category and shown in comparisons. */
  inclusions: InclusionId[];
  priceExamples: Array<{ label: LocalizedText; price: LocalizedText }>;
  faqs: Array<{ question: LocalizedText; answer: LocalizedText }>;
  followUps: FollowUpQuestion[];
  /** A short, category-specific checklist used on city landing pages. */
  checklist: LocalizedText[];
}

const yesNo = (unknown = true): FollowUpOption[] => [
  { value: "yes", label: { sv: "Ja", en: "Yes" } },
  { value: "no", label: { sv: "Nej", en: "No" } },
  ...(unknown ? [{ value: "unknown", label: { sv: "Vet inte", en: "Not sure" } }] : []),
];

/**
 * Original copy for each finance assignment category. Prices are illustrative
 * demo ranges, not market data or offers.
 */
export const marketplaceCategories: MarketplaceCategory[] = [
  {
    slug: "bokforing",
    serviceId: "bookkeeping",
    icon: "▤",
    name: { sv: "Löpande bokföring", en: "Ongoing bookkeeping" },
    headline: { sv: "Få offerter på löpande bokföring", en: "Get quotes for ongoing bookkeeping" },
    intro: {
      sv: "Beskriv hur många verifikationer ni har, vilket system ni använder och hur ofta ni vill ha rapporter. Upp till fem byråer kan sedan lämna ett jämförbart pris – utan att du behöver ringa runt.",
      en: "Describe your monthly volume of transactions, the software you use and how often you want reports. Up to five firms can then send a comparable price, without you having to call around.",
    },
    seoTitle: { sv: "Offert på löpande bokföring – jämför byråer", en: "Quotes for ongoing bookkeeping – compare firms" },
    seoDescription: {
      sv: "Beskriv ditt bokföringsbehov gratis och få upp till fem offerter från redovisningsbyråer. Jämför månadspris, vad som ingår och omdömen.",
      en: "Describe your bookkeeping needs for free and receive up to five quotes from accounting firms. Compare monthly prices, scope and reviews.",
    },
    inclusions: ["bookkeeping", "reconciliation", "vat-returns", "monthly-reports"],
    priceExamples: [
      { label: { sv: "Enskild firma, cirka 30 verifikationer/mån", en: "Sole trader, around 30 transactions/month" }, price: { sv: "900–1 600 kr/mån", en: "SEK 900–1,600/month" } },
      { label: { sv: "Aktiebolag, cirka 120 verifikationer/mån", en: "Limited company, around 120 transactions/month" }, price: { sv: "2 200–3 800 kr/mån", en: "SEK 2,200–3,800/month" } },
      { label: { sv: "E-handel med fler än 400 verifikationer/mån", en: "E-commerce with more than 400 transactions/month" }, price: { sv: "5 000–9 000 kr/mån", en: "SEK 5,000–9,000/month" } },
    ],
    faqs: [
      {
        question: { sv: "Vad påverkar priset mest?", en: "What affects the price the most?" },
        answer: {
          sv: "Antalet verifikationer, hur underlagen kommer in och hur mycket avstämning som behövs. Ett välfungerande bokföringsprogram och digitala kvitton sänker ofta kostnaden.",
          en: "The number of transactions, how documents arrive and how much reconciliation is needed. Good accounting software and digital receipts often reduce the cost.",
        },
      },
      {
        question: { sv: "Kan jag behålla mitt nuvarande bokföringsprogram?", en: "Can I keep my current accounting software?" },
        answer: {
          sv: "Ofta ja. Ange vilket system du använder i förfrågan, så ser byråerna direkt om de arbetar i samma program eller föreslår ett byte.",
          en: "Often, yes. State which software you use in your request so firms can see straight away whether they work in it or would suggest a change.",
        },
      },
      {
        question: { sv: "Måste jag anta någon offert?", en: "Do I have to accept a quote?" },
        answer: {
          sv: "Nej. Det är kostnadsfritt att beskriva uppdraget och du väljer själv om du vill gå vidare med någon av offerterna.",
          en: "No. Describing your assignment is free and you decide whether to proceed with any of the quotes.",
        },
      },
    ],
    followUps: [
      {
        id: "bk-current",
        label: { sv: "Hur sköts bokföringen i dag?", en: "Who handles the bookkeeping today?" },
        options: [
          { value: "self", label: { sv: "Jag bokför själv", en: "I do it myself" } },
          { value: "other-firm", label: { sv: "En annan byrå", en: "Another firm" } },
          { value: "none", label: { sv: "Ingen ännu", en: "Nobody yet" } },
        ],
      },
      { id: "bk-invoicing", label: { sv: "Behövs hjälp med kundfakturor?", en: "Do you need help with customer invoices?" }, options: yesNo() },
    ],
    checklist: [
      { sv: "Ungefärligt antal verifikationer per månad", en: "Approximate number of transactions per month" },
      { sv: "Vilket bokföringsprogram ni använder", en: "Which accounting software you use" },
      { sv: "Hur ofta ni vill ha rapporter och avstämning", en: "How often you want reports and reconciliations" },
    ],
  },
  {
    slug: "lon",
    serviceId: "payroll",
    icon: "＋",
    name: { sv: "Lönehantering", en: "Payroll" },
    headline: { sv: "Få offerter på lönehantering", en: "Get quotes for payroll services" },
    intro: {
      sv: "Berätta hur många som får lön, om ni har kollektivavtal och vilka förmåner som förekommer. Byråerna räknar sedan på ett pris per lönebesked eller ett fast månadsarvode.",
      en: "Tell firms how many people are paid, whether you have a collective agreement and which benefits apply. They then price per payslip or as a fixed monthly fee.",
    },
    seoTitle: { sv: "Offert på lönehantering – jämför lönekonsulter", en: "Payroll quotes – compare payroll specialists" },
    seoDescription: {
      sv: "Få upp till fem offerter på lönehantering. Jämför pris per lönebesked, vad som ingår och hur byråerna hanterar kollektivavtal.",
      en: "Receive up to five payroll quotes. Compare price per payslip, scope and how firms handle collective agreements.",
    },
    inclusions: ["payroll", "employer-declarations"],
    priceExamples: [
      { label: { sv: "1–3 anställda med månadslön", en: "1–3 salaried employees" }, price: { sv: "250–450 kr per lönebesked", en: "SEK 250–450 per payslip" } },
      { label: { sv: "10 anställda med kollektivavtal", en: "10 employees with a collective agreement" }, price: { sv: "3 000–5 500 kr/mån", en: "SEK 3,000–5,500/month" } },
      { label: { sv: "Timavlönade med schema och OB-tillägg", en: "Hourly staff with rotas and unsocial-hours pay" }, price: { sv: "350–600 kr per lönebesked", en: "SEK 350–600 per payslip" } },
    ],
    faqs: [
      {
        question: { sv: "Vad ingår normalt i en lönetjänst?", en: "What does a payroll service normally include?" },
        answer: {
          sv: "Vanligtvis lönebesked, arbetsgivardeklaration på individnivå, semesterberäkning och kontrolluppgifter. Pensionsrapportering och sjuklön kan ingå eller debiteras separat – det framgår av varje offert.",
          en: "Usually payslips, employer declarations, holiday pay calculations and annual statements. Pension reporting and sick pay may be included or charged separately, as each quote shows.",
        },
      },
      {
        question: { sv: "Behövs kollektivavtal för att anlita en lönekonsult?", en: "Do I need a collective agreement to hire a payroll specialist?" },
        answer: {
          sv: "Nej, men avtalet påverkar semester, tillägg och pension. Ange därför om ni har ett avtal och vilket.",
          en: "No, but an agreement affects holiday pay, supplements and pensions, so mention whether you have one and which.",
        },
      },
      {
        question: { sv: "Hur snabbt kan en byrå ta över lönerna?", en: "How quickly can a firm take over payroll?" },
        answer: {
          sv: "Ofta från nästa löneperiod, om uppgifter om anställda, skattetabeller och tidigare lönelistor finns tillgängliga.",
          en: "Often from the next pay period, provided employee details, tax tables and previous payroll reports are available.",
        },
      },
    ],
    followUps: [
      {
        id: "pay-count",
        label: { sv: "Hur många får lön per månad?", en: "How many people are paid each month?" },
        options: [
          { value: "1-3", label: { sv: "1–3", en: "1–3" } },
          { value: "4-10", label: { sv: "4–10", en: "4–10" } },
          { value: "11-25", label: { sv: "11–25", en: "11–25" } },
          { value: "over-25", label: { sv: "Fler än 25", en: "More than 25" } },
        ],
      },
      { id: "pay-agreement", label: { sv: "Har ni kollektivavtal?", en: "Do you have a collective agreement?" }, options: yesNo() },
    ],
    checklist: [
      { sv: "Antal anställda och hur de avlönas", en: "Number of employees and how they are paid" },
      { sv: "Om ni har kollektivavtal", en: "Whether you have a collective agreement" },
      { sv: "Förmåner, traktamenten och utlägg", en: "Benefits, allowances and expenses" },
    ],
  },
  {
    slug: "bokslut",
    serviceId: "annual-closing",
    icon: "✓",
    name: { sv: "Bokslut och årsredovisning", en: "Year-end closing and annual accounts" },
    headline: { sv: "Få offerter på bokslut och årsredovisning", en: "Get quotes for year-end closing and annual accounts" },
    intro: {
      sv: "Beskriv räkenskapsår, bolagsform och hur bokföringen ser ut i dag. Byråerna lämnar sedan pris på bokslut, årsredovisning och inkomstdeklaration – som paket eller var för sig.",
      en: "Describe your financial year, company form and the state of your bookkeeping. Firms then price year-end closing, annual accounts and the tax return, as a package or separately.",
    },
    seoTitle: { sv: "Offert på bokslut och årsredovisning", en: "Quotes for year-end closing and annual accounts" },
    seoDescription: {
      sv: "Jämför upp till fem offerter på bokslut och årsredovisning. Se direkt om deklarationen ingår och vad byråerna tar betalt.",
      en: "Compare up to five quotes for year-end closing and annual accounts. See instantly whether the tax return is included and what firms charge.",
    },
    inclusions: ["annual-closing", "annual-report", "income-tax-return"],
    priceExamples: [
      { label: { sv: "Enskild firma, förenklat årsbokslut", en: "Sole trader, simplified year-end" }, price: { sv: "3 500–7 000 kr", en: "SEK 3,500–7,000" } },
      { label: { sv: "Mindre aktiebolag enligt K2", en: "Small limited company under K2" }, price: { sv: "8 000–15 000 kr", en: "SEK 8,000–15,000" } },
      { label: { sv: "Aktiebolag enligt K3", en: "Limited company under K3" }, price: { sv: "Från 25 000 kr", en: "From SEK 25,000" } },
    ],
    faqs: [
      {
        question: { sv: "När ska jag be om offerter?", en: "When should I ask for quotes?" },
        answer: {
          sv: "Gärna två till tre månader före räkenskapsårets slut, så att byrån hinner planera och avstämningar kan göras i tid.",
          en: "Ideally two to three months before the financial year ends, so the firm can plan and reconciliations can be done in time.",
        },
      },
      {
        question: { sv: "Ingår inkomstdeklarationen?", en: "Is the tax return included?" },
        answer: {
          sv: "Det varierar mellan byråer. I offertjämförelsen ser du per offert om deklarationen ingår eller inte.",
          en: "It varies between firms. The quote comparison shows for each quote whether the tax return is included.",
        },
      },
      {
        question: { sv: "K2 eller K3?", en: "K2 or K3?" },
        answer: {
          sv: "Mindre företag väljer ofta K2 med förenklade regler. K3 krävs för större företag och kan passa den som vill ge en mer nyanserad bild. Byrån hjälper dig att välja.",
          en: "Smaller companies often choose K2 with simplified rules. K3 is required for larger companies and suits those who want a more detailed picture. The firm can help you choose.",
        },
      },
    ],
    followUps: [
      {
        id: "yc-yearend",
        label: { sv: "När slutar räkenskapsåret?", en: "When does the financial year end?" },
        options: [
          { value: "dec", label: { sv: "31 december", en: "31 December" } },
          { value: "other", label: { sv: "Annat datum", en: "Another date" } },
          { value: "unknown", label: { sv: "Vet inte", en: "Not sure" } },
        ],
      },
      {
        id: "yc-framework",
        label: { sv: "Vilket regelverk används?", en: "Which framework is used?" },
        options: [
          { value: "k2", label: { sv: "K2", en: "K2" } },
          { value: "k3", label: { sv: "K3", en: "K3" } },
          { value: "unknown", label: { sv: "Vet inte", en: "Not sure" } },
        ],
      },
    ],
    checklist: [
      { sv: "Datum för räkenskapsårets slut", en: "The financial year-end date" },
      { sv: "Om bokföringen är à jour", en: "Whether the bookkeeping is up to date" },
      { sv: "Om deklarationen ska ingå", en: "Whether the tax return should be included" },
    ],
  },
  {
    slug: "revision",
    serviceId: "audit",
    icon: "◈",
    name: { sv: "Revision", en: "Audit" },
    headline: { sv: "Få offerter på revision", en: "Get quotes for an audit" },
    intro: {
      sv: "Behöver bolaget en revisor, eller vill du ha en frivillig granskning? Beskriv omsättning, antal anställda och tidsplan så kan revisionsbyråer föreslå upplägg och arvode.",
      en: "Does your company need an auditor, or would you like a voluntary review? Describe turnover, headcount and timing so audit firms can propose a scope and fee.",
    },
    seoTitle: { sv: "Offert på revision – jämför revisorer", en: "Audit quotes – compare auditors" },
    seoDescription: {
      sv: "Beskriv bolaget och få upp till fem offerter från revisorer. Jämför arvode, tidsplan och erfarenhet i lugn och ro.",
      en: "Describe your company and receive up to five quotes from auditors. Compare fees, timing and experience at your own pace.",
    },
    inclusions: ["audit-report", "advisory"],
    priceExamples: [
      { label: { sv: "Litet aktiebolag, frivillig revision", en: "Small limited company, voluntary audit" }, price: { sv: "12 000–25 000 kr/år", en: "SEK 12,000–25,000/year" } },
      { label: { sv: "Bolag med 10–20 anställda", en: "Company with 10–20 employees" }, price: { sv: "30 000–60 000 kr/år", en: "SEK 30,000–60,000/year" } },
      { label: { sv: "Koncern eller komplex struktur", en: "Group or complex structure" }, price: { sv: "Offert", en: "Quoted individually" } },
    ],
    faqs: [
      {
        question: { sv: "Är revision obligatorisk för mitt bolag?", en: "Is an audit mandatory for my company?" },
        answer: {
          sv: "Det beror på bolagets storlek under de senaste räkenskapsåren. Kontrollera aktuella gränsvärden hos Bolagsverket eller fråga en revisor – ange gärna i förfrågan om du är osäker.",
          en: "It depends on the size of the company over recent financial years. Check the current thresholds with the Swedish Companies Registration Office or ask an auditor, and mention in your request if you are unsure.",
        },
      },
      {
        question: { sv: "Kan samma person sköta bokföring och revision?", en: "Can the same person do the bookkeeping and the audit?" },
        answer: {
          sv: "Nej. Revisorn ska vara oberoende och får inte granska sitt eget arbete, så bokföring och revision behöver skötas av olika personer.",
          en: "No. The auditor must be independent and may not review their own work, so bookkeeping and audit need to be handled by different people.",
        },
      },
      {
        question: { sv: "Vad behöver revisorn från oss?", en: "What will the auditor need from us?" },
        answer: {
          sv: "Bokföring, avstämningar, bokslut, styrelseprotokoll och viktiga avtal. Revisorn skickar oftast en checklista i god tid.",
          en: "Bookkeeping, reconciliations, year-end accounts, board minutes and key contracts. The auditor usually sends a checklist well in advance.",
        },
      },
    ],
    followUps: [
      {
        id: "au-required",
        label: { sv: "Är revisionen lagstadgad?", en: "Is the audit required by law?" },
        options: [
          { value: "yes", label: { sv: "Ja", en: "Yes" } },
          { value: "voluntary", label: { sv: "Nej, frivillig", en: "No, voluntary" } },
          { value: "unknown", label: { sv: "Vet inte", en: "Not sure" } },
        ],
      },
      { id: "au-first", label: { sv: "Första året med revisor?", en: "First year with an auditor?" }, options: yesNo(false) },
    ],
    checklist: [
      { sv: "Omsättning och balansomslutning", en: "Turnover and balance sheet total" },
      { sv: "Om revisionen är lagstadgad eller frivillig", en: "Whether the audit is statutory or voluntary" },
      { sv: "När årsstämman ska hållas", en: "When the annual general meeting is held" },
    ],
  },
  {
    slug: "deklaration",
    serviceId: "tax-return",
    icon: "%",
    name: { sv: "Deklaration och moms", en: "Tax returns and VAT" },
    headline: { sv: "Få offerter på deklaration och moms", en: "Get quotes for tax returns and VAT" },
    intro: {
      sv: "Gäller det momsdeklarationer, bolagets inkomstdeklaration eller en enskild firma? Ange redovisningsperiod och om ni har internationell handel, så blir offerterna jämförbara.",
      en: "Is it about VAT returns, the company's income tax return or a sole trader? State the reporting period and any international trade so the quotes are comparable.",
    },
    seoTitle: { sv: "Offert på deklaration och moms", en: "Quotes for tax returns and VAT" },
    seoDescription: {
      sv: "Få upp till fem offerter på momsdeklaration och inkomstdeklaration för företag. Jämför fasta priser och vad som ingår.",
      en: "Receive up to five quotes for VAT and income tax returns for businesses. Compare fixed prices and scope.",
    },
    inclusions: ["vat-returns", "income-tax-return"],
    priceExamples: [
      { label: { sv: "NE-bilaga för enskild firma", en: "Sole trader tax return (NE)" }, price: { sv: "2 500–5 000 kr", en: "SEK 2,500–5,000" } },
      { label: { sv: "Inkomstdeklaration för aktiebolag", en: "Limited company income tax return" }, price: { sv: "3 500–7 500 kr", en: "SEK 3,500–7,500" } },
      { label: { sv: "Momsdeklaration per kvartal", en: "Quarterly VAT return" }, price: { sv: "600–1 200 kr per period", en: "SEK 600–1,200 per period" } },
    ],
    faqs: [
      {
        question: { sv: "Vilka deklarationer kan en byrå hjälpa till med?", en: "Which returns can a firm help with?" },
        answer: {
          sv: "Moms, arbetsgivaravgifter, inkomstdeklaration för aktiebolag, handelsbolag och enskild firma samt särskilda blanketter som K10.",
          en: "VAT, employer contributions, income tax returns for limited companies, partnerships and sole traders, and special forms such as K10.",
        },
      },
      {
        question: { sv: "Vad händer om jag redan är sen?", en: "What if I am already late?" },
        answer: {
          sv: "Ange det i förfrågan. Många byråer kan prioritera uppdrag med kort deadline och hjälpa till att begära anstånd när det är möjligt.",
          en: "Say so in your request. Many firms can prioritise urgent assignments and help apply for an extension where possible.",
        },
      },
      {
        question: { sv: "Kan byrån lämna in deklarationen åt mig?", en: "Can the firm file the return for me?" },
        answer: {
          sv: "Ja, med ombudsbehörighet hos Skatteverket kan byrån lämna in digitalt för företagets räkning.",
          en: "Yes. With authorisation from the Swedish Tax Agency, the firm can file digitally on the company's behalf.",
        },
      },
    ],
    followUps: [
      {
        id: "tx-type",
        label: { sv: "Vilken deklaration gäller det?", en: "Which return is it about?" },
        options: [
          { value: "vat", label: { sv: "Moms", en: "VAT" } },
          { value: "ink2", label: { sv: "Aktiebolag", en: "Limited company" } },
          { value: "ne", label: { sv: "Enskild firma", en: "Sole trader" } },
          { value: "ink4", label: { sv: "Handelsbolag", en: "Partnership" } },
          { value: "several", label: { sv: "Flera", en: "Several" } },
        ],
      },
      { id: "tx-foreign", label: { sv: "Handel med andra länder?", en: "Trade with other countries?" }, options: yesNo() },
    ],
    checklist: [
      { sv: "Vilka deklarationer som ska lämnas", en: "Which returns need to be filed" },
      { sv: "Momsperiod: månad, kvartal eller år", en: "VAT period: monthly, quarterly or annual" },
      { sv: "Eventuella deadlines som redan passerat", en: "Any deadlines that have already passed" },
    ],
  },
  {
    slug: "cfo",
    serviceId: "cfo-services",
    icon: "◎",
    name: { sv: "Inhyrd ekonomichef (CFO)", en: "Interim finance director (CFO)" },
    headline: { sv: "Få offerter på en inhyrd ekonomichef", en: "Get quotes for an interim finance director" },
    intro: {
      sv: "När bolaget växer behövs ofta mer än bokföring: budget, likviditetsplanering, styrelserapportering och dialog med bank och investerare. Beskriv behovet så kan erfarna konsulter föreslå omfattning och arvode.",
      en: "As a company grows it often needs more than bookkeeping: budgets, cash planning, board reporting and dialogue with banks and investors. Describe your needs and experienced consultants can propose scope and fees.",
    },
    seoTitle: { sv: "Offert på CFO-tjänster och inhyrd ekonomichef", en: "Quotes for CFO services and interim finance directors" },
    seoDescription: {
      sv: "Beskriv vad bolaget behöver och få upp till fem offerter på en ekonomichef på deltid. Jämför timpris, omfattning och erfarenhet.",
      en: "Describe what your company needs and receive up to five quotes for a part-time finance director. Compare hourly rates, scope and experience.",
    },
    inclusions: ["budget-forecast", "monthly-reports", "advisory"],
    priceExamples: [
      { label: { sv: "Fyra timmar i månaden, rapportering och budget", en: "Four hours a month, reporting and budgets" }, price: { sv: "5 000–8 000 kr/mån", en: "SEK 5,000–8,000/month" } },
      { label: { sv: "En dag i veckan som tillförordnad ekonomichef", en: "One day a week as acting finance director" }, price: { sv: "25 000–40 000 kr/mån", en: "SEK 25,000–40,000/month" } },
      { label: { sv: "Projekt: finansiering eller förvärv", en: "Project: financing or acquisition" }, price: { sv: "900–1 500 kr/timme", en: "SEK 900–1,500/hour" } },
    ],
    faqs: [
      {
        question: { sv: "Vad skiljer en CFO-tjänst från vanlig redovisning?", en: "How does a CFO service differ from accounting?" },
        answer: {
          sv: "Redovisning registrerar och rapporterar det som har hänt. En CFO-tjänst blickar framåt med budget, prognoser, finansiering och beslutsunderlag.",
          en: "Accounting records and reports what has happened. A CFO service looks ahead with budgets, forecasts, financing and decision support.",
        },
      },
      {
        question: { sv: "Hur ofta är konsulten på plats?", en: "How often is the consultant on site?" },
        answer: {
          sv: "Det bestämmer ni tillsammans. Många upplägg bygger på ett fast antal timmar per månad med möjlighet att utöka vid behov.",
          en: "You decide together. Many arrangements are based on a fixed number of hours a month with the option to scale up.",
        },
      },
      {
        question: { sv: "Kan tjänsten kombineras med vår nuvarande byrå?", en: "Can it be combined with our current firm?" },
        answer: {
          sv: "Ja. Konsulten kan arbeta ovanpå den löpande bokföringen hos er befintliga byrå och använda samma underlag.",
          en: "Yes. The consultant can work on top of the bookkeeping at your existing firm and use the same records.",
        },
      },
    ],
    followUps: [
      {
        id: "cfo-hours",
        label: { sv: "Ungefärlig omfattning?", en: "Approximate scope?" },
        options: [
          { value: "under-8", label: { sv: "Under 8 timmar/mån", en: "Under 8 hours/month" } },
          { value: "8-20", label: { sv: "8–20 timmar/mån", en: "8–20 hours/month" } },
          { value: "over-20", label: { sv: "Mer än 20 timmar/mån", en: "More than 20 hours/month" } },
        ],
      },
      {
        id: "cfo-focus",
        label: { sv: "Viktigaste fokus?", en: "Main focus?" },
        options: [
          { value: "reporting", label: { sv: "Rapportering och nyckeltal", en: "Reporting and KPIs" } },
          { value: "budget", label: { sv: "Budget och prognos", en: "Budget and forecast" } },
          { value: "financing", label: { sv: "Finansiering", en: "Financing" } },
          { value: "process", label: { sv: "Processer och system", en: "Processes and systems" } },
        ],
      },
    ],
    checklist: [
      { sv: "Vilka beslut siffrorna ska stödja", en: "Which decisions the figures should support" },
      { sv: "Hur många timmar per månad ni tänker er", en: "How many hours a month you have in mind" },
      { sv: "Vem som sköter den löpande bokföringen", en: "Who handles the day-to-day bookkeeping" },
    ],
  },
  {
    slug: "bolagsbildning",
    serviceId: "company-formation",
    icon: "↗",
    name: { sv: "Starta företag", en: "Starting a business" },
    headline: { sv: "Få offerter på hjälp att starta företag", en: "Get quotes for help starting a business" },
    intro: {
      sv: "Funderar du på enskild firma eller aktiebolag? Beskriv verksamheten och tidsplanen så kan byråer hjälpa till med bolagsform, registrering, F-skatt, momsregistrering och rutiner från första dagen.",
      en: "Considering a sole trader business or a limited company? Describe your plans and timeline so firms can help with company form, registration, tax and VAT registration, and routines from day one.",
    },
    seoTitle: { sv: "Offert på bolagsbildning och företagsstart", en: "Quotes for company formation and start-up support" },
    seoDescription: {
      sv: "Få hjälp att starta företag. Beskriv dina planer och jämför upp till fem offerter på registrering, rådgivning och första årets bokföring.",
      en: "Get help starting a business. Describe your plans and compare up to five quotes for registration, advice and first-year bookkeeping.",
    },
    inclusions: ["company-registration", "system-setup", "advisory"],
    priceExamples: [
      { label: { sv: "Enskild firma med F-skatt och momsregistrering", en: "Sole trader with tax and VAT registration" }, price: { sv: "1 500–3 500 kr", en: "SEK 1,500–3,500" } },
      { label: { sv: "Aktiebolag med registrering", en: "Limited company with registration" }, price: { sv: "4 000–9 000 kr + avgifter", en: "SEK 4,000–9,000 + fees" } },
      { label: { sv: "Startpaket med program och rutiner", en: "Start-up package with software and routines" }, price: { sv: "2 000–5 000 kr", en: "SEK 2,000–5,000" } },
    ],
    faqs: [
      {
        question: { sv: "Ska jag välja enskild firma eller aktiebolag?", en: "Should I choose a sole trader business or a limited company?" },
        answer: {
          sv: "Det beror bland annat på risk, förväntad vinst, kapitalbehov och om ni är flera ägare. En byrå kan räkna på skillnaden för just din situation.",
          en: "It depends on risk, expected profit, capital needs and whether there are several owners. A firm can calculate the difference for your situation.",
        },
      },
      {
        question: { sv: "Vad kostar det att registrera ett bolag?", en: "What does registering a company cost?" },
        answer: {
          sv: "Utöver byråns arvode tillkommer myndighetsavgifter. Ett privat aktiebolag behöver dessutom ett aktiekapital på minst 25 000 kr.",
          en: "Authority fees are added to the firm's fee. A private limited company also needs share capital of at least SEK 25,000.",
        },
      },
      {
        question: { sv: "Kan byrån fortsätta med bokföringen efter starten?", en: "Can the firm continue with the bookkeeping afterwards?" },
        answer: {
          sv: "Ja, många låter samma byrå ta över den löpande bokföringen. Ange det i förfrågan om du vill ha pris på båda delarna.",
          en: "Yes, many let the same firm take over the bookkeeping. Mention it in your request if you want a price for both.",
        },
      },
    ],
    followUps: [
      {
        id: "st-form",
        label: { sv: "Planerad bolagsform?", en: "Planned company form?" },
        options: [
          { value: "ab", label: { sv: "Aktiebolag", en: "Limited company" } },
          { value: "ef", label: { sv: "Enskild firma", en: "Sole trader" } },
          { value: "hb", label: { sv: "Handelsbolag", en: "Partnership" } },
          { value: "advice", label: { sv: "Vill ha råd", en: "I would like advice" } },
        ],
      },
      { id: "st-registered", label: { sv: "Redan registrerat?", en: "Already registered?" }, options: yesNo(false) },
    ],
    checklist: [
      { sv: "Vad verksamheten ska göra och när den startar", en: "What the business will do and when it starts" },
      { sv: "Om ni är en eller flera ägare", en: "Whether there are one or several owners" },
      { sv: "Om ni vill ha hjälp med bokföringen efteråt", en: "Whether you want bookkeeping help afterwards" },
    ],
  },
  {
    slug: "bouppteckning",
    serviceId: "estate",
    icon: "§",
    name: { sv: "Bouppteckning", en: "Estate inventory" },
    headline: { sv: "Få offerter på bouppteckning", en: "Get quotes for an estate inventory" },
    intro: {
      sv: "När en närstående har gått bort ska en bouppteckning göras och registreras. Beskriv dödsboets omfattning – till exempel fastigheter, värdepapper och antal dödsbodelägare – så kan erfarna rådgivare lämna ett fast pris.",
      en: "When someone close to you has died, an estate inventory must be prepared and registered. Describe the estate, such as property, securities and the number of heirs, so experienced advisers can offer a fixed price.",
    },
    seoTitle: { sv: "Offert på bouppteckning – fast pris", en: "Estate inventory quotes – fixed prices" },
    seoDescription: {
      sv: "Beskriv dödsboet i lugn och ro och få upp till fem offerter på bouppteckning och dödsboets deklaration.",
      en: "Describe the estate at your own pace and receive up to five quotes for the estate inventory and the estate's tax return.",
    },
    inclusions: ["estate-inventory", "income-tax-return"],
    priceExamples: [
      { label: { sv: "Enklare dödsbo utan fastighet", en: "Simple estate without property" }, price: { sv: "5 000–9 000 kr", en: "SEK 5,000–9,000" } },
      { label: { sv: "Dödsbo med fastighet och värdepapper", en: "Estate with property and securities" }, price: { sv: "10 000–18 000 kr", en: "SEK 10,000–18,000" } },
      { label: { sv: "Dödsboets deklaration", en: "The estate's tax return" }, price: { sv: "3 000–6 000 kr", en: "SEK 3,000–6,000" } },
    ],
    faqs: [
      {
        question: { sv: "Hur lång tid finns för bouppteckningen?", en: "How much time is there for the inventory?" },
        answer: {
          sv: "Bouppteckningen ska normalt förrättas inom tre månader från dödsfallet och därefter lämnas in till Skatteverket. Det går att begära anstånd.",
          en: "The inventory should normally be carried out within three months of the death and then submitted to the Swedish Tax Agency. An extension can be requested.",
        },
      },
      {
        question: { sv: "Räcker det med en dödsboanmälan?", en: "Is a simplified estate notification enough?" },
        answer: {
          sv: "Om tillgångarna bara räcker till begravning och andra nödvändiga kostnader kan en dödsboanmälan göras hos kommunen i stället. En rådgivare kan hjälpa dig att bedöma det.",
          en: "If the assets only cover the funeral and other necessary costs, a notification can be made to the municipality instead. An adviser can help you assess this.",
        },
      },
      {
        question: { sv: "Vem kan vara förrättningsman?", en: "Who can act as an estate valuer?" },
        answer: {
          sv: "Två kunniga och trovärdiga personer som inte själva är dödsbodelägare. En byrå kan ta på sig uppdraget.",
          en: "Two knowledgeable and trustworthy people who are not heirs themselves. A firm can take on the role.",
        },
      },
    ],
    followUps: [
      { id: "es-property", label: { sv: "Finns fastighet eller bostadsrätt?", en: "Is there property or a flat?" }, options: yesNo() },
      {
        id: "es-heirs",
        label: { sv: "Antal dödsbodelägare", en: "Number of heirs" },
        options: [
          { value: "1-2", label: { sv: "1–2", en: "1–2" } },
          { value: "3-5", label: { sv: "3–5", en: "3–5" } },
          { value: "over-5", label: { sv: "Fler än 5", en: "More than 5" } },
        ],
      },
    ],
    checklist: [
      { sv: "Datum för dödsfallet", en: "The date of death" },
      { sv: "Tillgångar som fastighet, konton och värdepapper", en: "Assets such as property, accounts and securities" },
      { sv: "Antal dödsbodelägare", en: "The number of heirs" },
    ],
  },
  {
    slug: "upparbetning",
    serviceId: "cleanup",
    icon: "↺",
    name: { sv: "Upparbetning av bokföring", en: "Bookkeeping catch-up" },
    headline: { sv: "Få offerter på upparbetning av bokföring", en: "Get quotes for a bookkeeping catch-up" },
    intro: {
      sv: "Har bokföringen hamnat efter? Ange ungefär hur många månader det gäller, var underlagen finns och vilka deadlines som närmar sig. Byråer med erfarenhet av upparbetning lämnar pris på att komma ikapp.",
      en: "Has the bookkeeping fallen behind? State roughly how many months are affected, where the documents are and which deadlines are approaching. Firms experienced in catch-ups will price getting you back on track.",
    },
    seoTitle: { sv: "Offert på upparbetning av eftersatt bokföring", en: "Quotes for catching up on overdue bookkeeping" },
    seoDescription: {
      sv: "Kom ikapp med bokföringen. Beskriv läget och få upp till fem offerter från byråer som är vana vid upparbetning.",
      en: "Catch up with your bookkeeping. Describe the situation and receive up to five quotes from firms used to backlog work.",
    },
    inclusions: ["backlog-cleanup", "reconciliation", "vat-returns"],
    priceExamples: [
      { label: { sv: "Tre månaders eftersläpning, digitala underlag", en: "Three months behind, digital records" }, price: { sv: "4 000–9 000 kr", en: "SEK 4,000–9,000" } },
      { label: { sv: "Ett helt räkenskapsår", en: "A full financial year" }, price: { sv: "15 000–35 000 kr", en: "SEK 15,000–35,000" } },
      { label: { sv: "Pappersunderlag och saknade kvitton", en: "Paper records and missing receipts" }, price: { sv: "600–950 kr/timme", en: "SEK 600–950/hour" } },
    ],
    faqs: [
      {
        question: { sv: "Hur snabbt kan bokföringen komma ikapp?", en: "How fast can the bookkeeping catch up?" },
        answer: {
          sv: "Det beror på volym och hur underlagen ser ut. Med digitala kontoutdrag och kvitton går det ofta på några veckor.",
          en: "It depends on volume and the state of the records. With digital statements and receipts it often takes a few weeks.",
        },
      },
      {
        question: { sv: "Vad händer med förseningsavgifter?", en: "What about late-filing fees?" },
        answer: {
          sv: "Byrån kan prioritera de deklarationer som passerat eller närmar sig sin deadline och hjälpa dig att begära anstånd där det är möjligt.",
          en: "The firm can prioritise returns that are overdue or nearly due and help you request extensions where possible.",
        },
      },
      {
        question: { sv: "Måste jag ha alla kvitton?", en: "Do I need every receipt?" },
        answer: {
          sv: "Det är bäst, men saknade underlag kan ofta kompletteras med kontoutdrag och egna verifikationer. Byrån visar vad som behövs.",
          en: "It helps, but missing documents can often be supplemented with bank statements and internal vouchers. The firm will show what is needed.",
        },
      },
    ],
    followUps: [
      {
        id: "cl-months",
        label: { sv: "Hur långt efter är bokföringen?", en: "How far behind is the bookkeeping?" },
        options: [
          { value: "under-3", label: { sv: "Under 3 månader", en: "Under 3 months" } },
          { value: "3-12", label: { sv: "3–12 månader", en: "3–12 months" } },
          { value: "over-12", label: { sv: "Mer än ett år", en: "More than a year" } },
        ],
      },
      {
        id: "cl-digital",
        label: { sv: "Finns underlagen digitalt?", en: "Are the records digital?" },
        options: [
          { value: "yes", label: { sv: "Ja, det mesta", en: "Yes, mostly" } },
          { value: "partly", label: { sv: "Delvis", en: "Partly" } },
          { value: "no", label: { sv: "Mest på papper", en: "Mostly on paper" } },
        ],
      },
    ],
    checklist: [
      { sv: "Vilka perioder som saknas", en: "Which periods are missing" },
      { sv: "Var kontoutdrag och kvitton finns", en: "Where statements and receipts are kept" },
      { sv: "Deadlines som redan passerat", en: "Deadlines that have already passed" },
    ],
  },
  {
    slug: "privat-deklaration",
    serviceId: "private-tax",
    icon: "◌",
    name: { sv: "Privat deklaration", en: "Personal tax return" },
    headline: { sv: "Få offerter på hjälp med din deklaration", en: "Get quotes for help with your tax return" },
    intro: {
      sv: "Har du sålt bostad, aktier eller kryptotillgångar, hyrt ut eller haft inkomst från utlandet? Beskriv vad som hänt under året så kan rådgivare lämna fast pris på din deklaration.",
      en: "Have you sold a home, shares or crypto assets, let property or earned income abroad? Describe what happened during the year and advisers can give a fixed price for your return.",
    },
    seoTitle: { sv: "Offert på hjälp med privat deklaration", en: "Quotes for personal tax return help" },
    seoDescription: {
      sv: "Få upp till fem offerter på hjälp med privat deklaration vid bostadsförsäljning, aktieaffärer, uthyrning eller utlandsinkomst.",
      en: "Receive up to five quotes for help with a personal tax return after a home sale, share trading, letting or foreign income.",
    },
    inclusions: ["private-tax-return", "advisory"],
    priceExamples: [
      { label: { sv: "Bostadsförsäljning", en: "Home sale" }, price: { sv: "1 500–3 000 kr", en: "SEK 1,500–3,000" } },
      { label: { sv: "Aktie- och fondaffärer", en: "Share and fund trades" }, price: { sv: "1 200–3 500 kr", en: "SEK 1,200–3,500" } },
      { label: { sv: "Utlandsinkomst eller flera bilagor", en: "Foreign income or several schedules" }, price: { sv: "3 000–7 000 kr", en: "SEK 3,000–7,000" } },
    ],
    faqs: [
      {
        question: { sv: "När behöver jag hjälp med deklarationen?", en: "When do I need help with my return?" },
        answer: {
          sv: "När något utöver lön och ränta har hänt, till exempel försäljning av bostad eller värdepapper, uthyrning eller arbete i ett annat land.",
          en: "When something beyond salary and interest has happened, such as selling a home or securities, letting property or working abroad.",
        },
      },
      {
        question: { sv: "Kan rådgivaren lämna in åt mig?", en: "Can the adviser file for me?" },
        answer: {
          sv: "Ja, med fullmakt kan rådgivaren lämna in deklarationen digitalt.",
          en: "Yes. With a power of attorney, the adviser can file the return digitally.",
        },
      },
      {
        question: { sv: "Vad kostar det?", en: "What does it cost?" },
        answer: {
          sv: "Oftast ett fast pris per deklaration som beror på antalet bilagor och hur mycket underlag som behöver tas fram.",
          en: "Usually a fixed price per return, depending on the number of schedules and how much documentation is needed.",
        },
      },
    ],
    followUps: [
      {
        id: "pt-topic",
        label: { sv: "Vad gäller det?", en: "What is it about?" },
        options: [
          { value: "home", label: { sv: "Bostadsförsäljning", en: "Home sale" } },
          { value: "shares", label: { sv: "Aktier, fonder eller krypto", en: "Shares, funds or crypto" } },
          { value: "rental", label: { sv: "Uthyrning", en: "Letting" } },
          { value: "abroad", label: { sv: "Inkomst från utlandet", en: "Foreign income" } },
          { value: "several", label: { sv: "Flera av dessa", en: "Several of these" } },
        ],
      },
      {
        id: "pt-docs",
        label: { sv: "Har du underlagen samlade?", en: "Do you have the documents ready?" },
        options: [
          { value: "yes", label: { sv: "Ja", en: "Yes" } },
          { value: "partly", label: { sv: "Delvis", en: "Partly" } },
          { value: "no", label: { sv: "Nej", en: "No" } },
        ],
      },
    ],
    checklist: [
      { sv: "Vad som hänt under inkomståret", en: "What happened during the income year" },
      { sv: "Köpe- och försäljningsunderlag", en: "Purchase and sale documents" },
      { sv: "Om du vill att rådgivaren lämnar in åt dig", en: "Whether the adviser should file for you" },
    ],
  },
];

export const marketplaceCategorySlugs = marketplaceCategories.map((category) => category.slug);

export const getMarketplaceCategory = (slug: string): MarketplaceCategory | undefined =>
  marketplaceCategories.find((category) => category.slug === slug);

export const getCategoryForService = (serviceId: string): MarketplaceCategory | undefined =>
  marketplaceCategories.find((category) => category.serviceId === serviceId);

export const localized = (text: LocalizedText, locale: "sv" | "en"): string => text[locale];

/**
 * Maps knowledge bank categories (and a few subcategories) to the most
 * relevant marketplace category for contextual calls to action.
 */
const knowledgeSubcategoryMap: Record<string, string> = {
  "lon-och-personal": "lon",
  "moms-och-skatt": "deklaration",
  "bokslut-och-arsredovisning": "bokslut",
  "budget-och-prognos": "cfo",
  "finansiering-och-likviditet": "cfo",
  "nyckeltal-och-analys": "cfo",
  arsredovisning: "bokslut",
  "k-regelverk": "bokslut",
  inkomstdeklaration: "deklaration",
  momsdeklaration: "deklaration",
  "spel-och-skatt": "privat-deklaration",
};

const knowledgeCategoryMap: Record<string, string> = {
  bokforing: "bokforing",
  ekonomistyrning: "cfo",
  redovisningsnormer: "bokslut",
  deklaration: "deklaration",
  blogg: "bokforing",
};

export function categoryForKnowledgeArticle(category: string, subcategory: string): MarketplaceCategory {
  const slug = knowledgeSubcategoryMap[subcategory] ?? knowledgeCategoryMap[category] ?? "bokforing";
  return getMarketplaceCategory(slug) ?? marketplaceCategories[0];
}
