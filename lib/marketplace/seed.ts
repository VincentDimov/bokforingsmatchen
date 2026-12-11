import type { CitySlug, ServiceId } from "../../data/types";
import { addDays, nextReference } from "./logic";
import {
  BUYER_ID,
  JOB_LIFETIME_DAYS,
  MAX_QUOTES_PER_JOB,
  type BudgetRange,
  type BusinessForm,
  type EmployeeRange,
  type InclusionId,
  type Job,
  type MarketplaceState,
  type Message,
  type PricingModel,
  type Quote,
  type Review,
} from "./types";

/**
 * Deterministic demo content. Texts, prices and relations never change; only
 * timestamps are placed relative to the moment of seeding so the demo jobs do
 * not expire while someone is exploring them.
 */

export const SEED_REF_START = 1001;

const hoursAgo = (nowIso: string, hours: number): string => new Date(new Date(nowIso).getTime() - hours * 36e5).toISOString();

interface SeedJobSpec {
  key: string;
  hoursAgo: number;
  city: CitySlug;
  cityName: string;
  services: ServiceId[];
  title: [string, string];
  description: [string, string];
  businessForm: BusinessForm;
  employees: EmployeeRange;
  budget: BudgetRange;
  status: Job["status"];
  followUps?: Record<string, string>;
}

interface SeedQuoteSpec {
  job: string;
  agencyId: string;
  hoursAfterJob: number;
  pricingModel: PricingModel;
  amount: number;
  hours?: number;
  included: InclusionId[];
  message: [string, string];
  status?: Quote["status"];
}

const jobSpecs: SeedJobSpec[] = [
  {
    key: "konsult-sthlm",
    hoursAgo: 46,
    city: "stockholm",
    cityName: "Stockholm",
    services: ["bookkeeping"],
    title: ["Löpande bokföring för konsultbolag", "Ongoing bookkeeping for a consultancy"],
    description: [
      "Vi är sex konsulter och fakturerar cirka 40 kunder i månaden. Vi söker en byrå som tar hand om bokföring, moms och en enkel månadsrapport i Fortnox.",
      "We are six consultants invoicing around 40 clients a month. We are looking for a firm to handle bookkeeping, VAT and a simple monthly report in Fortnox.",
    ],
    businessForm: "limited-company",
    employees: "5-15",
    budget: "5k-15k",
    status: "quotes-received",
    followUps: { "bk-current": "self", "bk-invoicing": "no" },
  },
  {
    key: "lon-gbg",
    hoursAgo: 5,
    city: "goteborg",
    cityName: "Göteborg",
    services: ["payroll"],
    title: ["Lönehantering för restaurang med 12 anställda", "Payroll for a restaurant with 12 employees"],
    description: [
      "Timavlönad personal med schema och OB-tillägg. Vi har kollektivavtal och vill byta lönekonsult från nästa månad.",
      "Hourly staff on rotas with unsocial-hours pay. We have a collective agreement and want to switch payroll provider from next month.",
    ],
    businessForm: "limited-company",
    employees: "5-15",
    budget: "under-5k",
    status: "quotes-received",
    followUps: { "pay-count": "11-25", "pay-agreement": "yes" },
  },
  {
    key: "bokslut-malmo",
    hoursAgo: 26,
    city: "malmo",
    cityName: "Malmö",
    services: ["annual-closing", "tax-return"],
    title: ["Bokslut och deklaration för e-handelsbolag", "Year-end and tax return for an e-commerce company"],
    description: [
      "Räkenskapsåret slutar 31 december. Bokföringen sköter vi själva i Bokio och den är à jour. Vi behöver bokslut, årsredovisning enligt K2 och INK2.",
      "Our financial year ends on 31 December. We do our own bookkeeping in Bokio and it is up to date. We need year-end closing, K2 annual accounts and the income tax return.",
    ],
    businessForm: "limited-company",
    employees: "1-4",
    budget: "5k-15k",
    status: "open",
    followUps: { "yc-yearend": "dec", "yc-framework": "k2" },
  },
  {
    key: "revision-uppsala",
    hoursAgo: 70,
    city: "uppsala",
    cityName: "Uppsala",
    services: ["audit"],
    title: ["Revisor till teknikbolag i tillväxt", "Auditor for a growing tech company"],
    description: [
      "Bolaget har passerat gränsvärdena och behöver revisor från och med innevarande räkenskapsår. Cirka 20 anställda.",
      "The company has passed the thresholds and needs an auditor from the current financial year. Around 20 employees.",
    ],
    businessForm: "limited-company",
    employees: "16-50",
    budget: "15k-40k",
    status: "quotes-received",
    followUps: { "au-required": "yes", "au-first": "yes" },
  },
  {
    key: "cfo-sthlm",
    hoursAgo: 10,
    city: "stockholm",
    cityName: "Stockholm",
    services: ["cfo-services"],
    title: ["Ekonomichef på deltid inför kapitalrunda", "Part-time finance director ahead of a funding round"],
    description: [
      "Vi behöver hjälp med budget, likviditetsprognos och underlag till investerare under de kommande sex månaderna.",
      "We need help with budgets, a cash-flow forecast and investor materials over the next six months.",
    ],
    businessForm: "limited-company",
    employees: "5-15",
    budget: "over-40k",
    status: "open",
    followUps: { "cfo-hours": "8-20", "cfo-focus": "financing" },
  },
  {
    key: "upparbetning-linkoping",
    hoursAgo: 140,
    city: "linkoping",
    cityName: "Linköping",
    services: ["cleanup"],
    title: ["Upparbetning av åtta månaders bokföring", "Catching up on eight months of bookkeeping"],
    description: [
      "Bokföringen har legat efter sedan i våras. Kontoutdrag finns digitalt, kvittona är delvis på papper.",
      "The bookkeeping has been behind since spring. Statements are digital and the receipts are partly on paper.",
    ],
    businessForm: "sole-trader",
    employees: "0",
    budget: "5k-15k",
    status: "quotes-received",
    followUps: { "cl-months": "3-12", "cl-digital": "partly" },
  },
  {
    key: "start-lund",
    hoursAgo: 2,
    city: "lund",
    cityName: "Lund",
    services: ["company-formation", "bookkeeping"],
    title: ["Starta aktiebolag och komma igång med bokföring", "Start a limited company and set up bookkeeping"],
    description: [
      "Två grundare som ska starta ett mjukvarubolag. Vi vill ha hjälp med registrering och sedan löpande bokföring.",
      "Two founders starting a software company. We want help with registration and then ongoing bookkeeping.",
    ],
    businessForm: "limited-company",
    employees: "0",
    budget: "unspecified",
    status: "open",
    followUps: { "st-form": "ab", "st-registered": "no" },
  },
  {
    key: "bouppteckning-orebro",
    hoursAgo: 96,
    city: "orebro",
    cityName: "Örebro",
    services: ["estate"],
    title: ["Bouppteckning med fastighet", "Estate inventory including property"],
    description: [
      "Dödsboet består av en villa, två bankkonton och en mindre aktieportfölj. Tre dödsbodelägare.",
      "The estate consists of a house, two bank accounts and a small share portfolio. Three heirs.",
    ],
    businessForm: "private-person",
    employees: "unknown",
    budget: "5k-15k",
    status: "open",
    followUps: { "es-property": "yes", "es-heirs": "3-5" },
  },
  {
    key: "privat-jkpg",
    hoursAgo: 280,
    city: "jonkoping",
    cityName: "Jönköping",
    services: ["private-tax"],
    title: ["Deklaration efter bostadsförsäljning", "Tax return after selling a home"],
    description: [
      "Sålde en bostadsrätt i år och vill ha hjälp med beräkning av vinst och eventuellt uppskov.",
      "Sold a flat this year and would like help calculating the gain and any deferral.",
    ],
    businessForm: "private-person",
    employees: "unknown",
    budget: "under-5k",
    status: "quotes-received",
    followUps: { "pt-topic": "home", "pt-docs": "yes" },
  },
  {
    key: "moms-vasteras",
    hoursAgo: 20,
    city: "vasteras",
    cityName: "Västerås",
    services: ["tax-return"],
    title: ["Momsdeklarationer med EU-handel", "VAT returns with EU trade"],
    description: [
      "Vi säljer verktyg till kunder i flera EU-länder och behöver hjälp med kvartalsvisa momsdeklarationer och periodisk sammanställning.",
      "We sell tools to customers in several EU countries and need help with quarterly VAT returns and EC sales lists.",
    ],
    businessForm: "limited-company",
    employees: "1-4",
    budget: "under-5k",
    status: "open",
    followUps: { "tx-type": "vat", "tx-foreign": "yes" },
  },
];

const quoteSpecs: SeedQuoteSpec[] = [
  { job: "konsult-sthlm", agencyId: "agency-002", hoursAfterJob: 3, pricingModel: "fixed-monthly", amount: 3400, included: ["bookkeeping", "reconciliation", "vat-returns", "monthly-reports"], message: ["Vi arbetar dagligen i Fortnox och har flera konsultbolag som kunder.", "We work in Fortnox every day and have several consultancies as clients."] },
  { job: "konsult-sthlm", agencyId: "agency-003", hoursAfterJob: 7, pricingModel: "fixed-monthly", amount: 2950, included: ["bookkeeping", "reconciliation", "vat-returns"], message: ["Fast pris med månadsavstämning. Rapporter kan läggas till.", "A fixed price with monthly reconciliation. Reports can be added."] },
  { job: "konsult-sthlm", agencyId: "agency-004", hoursAfterJob: 20, pricingModel: "hourly", amount: 720, hours: 5, included: ["bookkeeping", "reconciliation", "vat-returns", "monthly-reports"], message: ["Vi debiterar löpande och uppskattar cirka fem timmar i månaden.", "We bill as we go and estimate around five hours a month."] },
  { job: "konsult-sthlm", agencyId: "agency-005", hoursAfterJob: 30, pricingModel: "fixed-monthly", amount: 3900, included: ["bookkeeping", "reconciliation", "vat-returns", "monthly-reports", "advisory"], message: ["Inklusive ett kvartalsmöte om nyckeltal och prognos.", "Including a quarterly meeting on KPIs and forecasts."] },
  { job: "lon-gbg", agencyId: "agency-004", hoursAfterJob: 2, pricingModel: "fixed-monthly", amount: 4800, included: ["payroll", "employer-declarations"], message: ["Vi har erfarenhet av restaurangavtalet och schemalagd personal.", "We are experienced with the restaurant agreement and rota-based staff."] },
  { job: "revision-uppsala", agencyId: "agency-010", hoursAfterJob: 12, pricingModel: "fixed-total", amount: 48000, included: ["audit-report", "advisory"], message: ["Arvodet avser revision av ett räkenskapsår inklusive en genomgång med styrelsen.", "The fee covers the audit of one financial year including a review with the board."] },
  { job: "revision-uppsala", agencyId: "agency-014", hoursAfterJob: 40, pricingModel: "hourly", amount: 1250, hours: 3, included: ["audit-report"], message: ["Vi föreslår löpande granskning under året för att minska arbetet vid bokslut.", "We suggest ongoing reviews during the year to reduce the year-end workload."] },
  { job: "upparbetning-linkoping", agencyId: "agency-011", hoursAfterJob: 18, pricingModel: "fixed-total", amount: 14500, included: ["backlog-cleanup", "reconciliation", "vat-returns"], message: ["Fast pris för att komma ikapp, inklusive momsdeklarationerna som saknas.", "A fixed price to catch up, including the missing VAT returns."] },
  { job: "privat-jkpg", agencyId: "agency-015", hoursAfterJob: 26, pricingModel: "fixed-total", amount: 2200, included: ["private-tax-return"], message: ["Vi går igenom köpe- och försäljningsavtal och lämnar in åt dig.", "We review the purchase and sale contracts and file on your behalf."] },
];

interface CompletedSpec {
  key: string;
  city: CitySlug;
  cityName: string;
  services: ServiceId[];
  title: [string, string];
  agencyId: string;
  amount: number;
  daysAgo: number;
  rating: Review["rating"];
  review: [string, string];
  author: [string, string];
}

const completedSpecs: CompletedSpec[] = [
  {
    key: "klar-sthlm",
    city: "stockholm",
    cityName: "Stockholm",
    services: ["bookkeeping"],
    title: ["Bokföring för designstudio", "Bookkeeping for a design studio"],
    agencyId: "agency-001",
    amount: 2400,
    daysAgo: 60,
    rating: 5,
    review: [
      "Snabba svar och tydliga månadsrapporter. Övergången från vår gamla byrå gick smidigt.",
      "Quick replies and clear monthly reports. The switch from our previous firm went smoothly.",
    ],
    author: ["Designstudio i Stockholm", "Design studio in Stockholm"],
  },
  {
    key: "klar-gbg",
    city: "goteborg",
    cityName: "Göteborg",
    services: ["payroll"],
    title: ["Lönehantering för byggföretag", "Payroll for a construction company"],
    agencyId: "agency-004",
    amount: 3600,
    daysAgo: 45,
    rating: 4,
    review: [
      "Lönerna blev rätt från första månaden. Vi hade gärna sett en tydligare checklista vid uppstarten.",
      "Payroll was correct from the first month. A clearer start-up checklist would have helped.",
    ],
    author: ["Byggföretag i Göteborg", "Construction company in Gothenburg"],
  },
  {
    key: "klar-malmo",
    city: "malmo",
    cityName: "Malmö",
    services: ["annual-closing"],
    title: ["Bokslut för handelsbolag", "Year-end for a trading partnership"],
    agencyId: "agency-007",
    amount: 9500,
    daysAgo: 30,
    rating: 5,
    review: [
      "Bokslutet var klart två veckor före deadline och allt förklarades på ett begripligt sätt.",
      "The year-end was finished two weeks before the deadline and everything was explained clearly.",
    ],
    author: ["Handelsbolag i Malmö", "Trading partnership in Malmö"],
  },
];

const seedContact = (index: number) => ({
  name: `Demoköpare ${index}`,
  email: `kopare${index}@exempel.test`,
  phone: `070-000 00 ${String(index).padStart(2, "0")}`,
  companyName: `Exempelföretag ${index} AB`,
});

function baseJob(spec: { key: string; city: CitySlug; cityName: string; services: ServiceId[] }, index: number, createdAt: string): Job {
  return {
    id: `seed-${spec.key}`,
    reference: nextReference(SEED_REF_START + index, createdAt),
    buyerId: `buyer-seed-${index + 1}`,
    services: spec.services,
    title: "",
    description: "",
    city: spec.city,
    cityName: spec.cityName,
    businessForm: "limited-company",
    revenue: "unknown",
    verificationsPerMonth: "unknown",
    employees: "unknown",
    currentSystem: "unknown",
    desiredStart: "flexible",
    budget: "unspecified",
    budgetPeriod: "monthly",
    followUps: {},
    attachments: [],
    status: "open",
    createdAt,
    expiresAt: addDays(createdAt, JOB_LIFETIME_DAYS),
    maxQuotes: MAX_QUOTES_PER_JOB,
    contact: seedContact(index + 1),
    source: "seed",
  };
}

function quoteFromSpec(spec: SeedQuoteSpec, job: Job, index: number): Quote {
  const createdAt = new Date(new Date(job.createdAt).getTime() + spec.hoursAfterJob * 36e5).toISOString();
  return {
    id: `seed-quote-${index + 1}`,
    jobId: job.id,
    agencyId: spec.agencyId,
    pricingModel: spec.pricingModel,
    amount: spec.amount,
    estimatedHoursPerMonth: spec.hours,
    included: spec.included,
    extras: [],
    startDate: addDays(job.createdAt, 21).slice(0, 10),
    validUntil: addDays(job.createdAt, 45).slice(0, 10),
    message: spec.message[0],
    messageEn: spec.message[1],
    status: spec.status ?? "sent",
    createdAt,
  };
}

export function buildSeedState(nowIso: string): MarketplaceState {
  const jobs: Job[] = [];
  const quotes: Quote[] = [];
  const reviews: Review[] = [];
  const messages: Message[] = [];

  jobSpecs.forEach((spec, index) => {
    const createdAt = hoursAgo(nowIso, spec.hoursAgo);
    jobs.push({
      ...baseJob(spec, index, createdAt),
      title: spec.title[0],
      titleEn: spec.title[1],
      description: spec.description[0],
      descriptionEn: spec.description[1],
      businessForm: spec.businessForm,
      employees: spec.employees,
      budget: spec.budget,
      budgetPeriod: spec.budget === "15k-40k" || spec.services.includes("estate") || spec.services.includes("cleanup") ? "total" : "monthly",
      status: spec.status,
      followUps: spec.followUps ?? {},
      currentSystem: spec.services.includes("bookkeeping") ? "fortnox" : "unknown",
    });
  });

  quoteSpecs.forEach((spec, index) => {
    const job = jobs.find((candidate) => candidate.id === `seed-${spec.job}`);
    if (job) quotes.push(quoteFromSpec(spec, job, index));
  });

  completedSpecs.forEach((spec, offset) => {
    const index = jobSpecs.length + offset;
    const createdAt = hoursAgo(nowIso, spec.daysAgo * 24);
    const quoteId = `seed-quote-done-${offset + 1}`;
    const job: Job = {
      ...baseJob(spec, index, createdAt),
      title: spec.title[0],
      titleEn: spec.title[1],
      description: spec.title[0],
      descriptionEn: spec.title[1],
      status: "completed",
      awardedQuoteId: quoteId,
      completedAt: addDays(createdAt, 20),
    };
    jobs.push(job);
    quotes.push({
      id: quoteId,
      jobId: job.id,
      agencyId: spec.agencyId,
      pricingModel: "fixed-monthly",
      amount: spec.amount,
      included: ["bookkeeping"],
      extras: [],
      startDate: addDays(createdAt, 7).slice(0, 10),
      validUntil: addDays(createdAt, 30).slice(0, 10),
      message: "Tack för förtroendet!",
      messageEn: "Thank you for your trust!",
      status: "accepted",
      createdAt: addDays(createdAt, 1),
      respondedAt: addDays(createdAt, 3),
    });
    reviews.push({
      id: `seed-review-${offset + 1}`,
      jobId: job.id,
      agencyId: spec.agencyId,
      rating: spec.rating,
      text: spec.review[0],
      textEn: spec.review[1],
      authorLabel: spec.author[0],
      authorLabelEn: spec.author[1],
      createdAt: addDays(createdAt, 21),
    });
  });

  return {
    version: 1,
    seededAt: nowIso,
    refCounter: SEED_REF_START + jobs.length,
    jobs,
    quotes,
    messages,
    reviews,
    accounts: [],
  };
}

/** A ready-made job with three quotes for the local buyer, used by the demo button. */
export function buildExampleJob(nowIso: string, reference: string, suffix: string): { job: Job; quotes: Quote[]; messages: Message[] } {
  const createdAt = hoursAgo(nowIso, 30);
  const job: Job = {
    ...baseJob({ key: `example-${suffix}`, city: "stockholm", cityName: "Stockholm", services: ["bookkeeping", "annual-closing"] }, 0, createdAt),
    id: `example-${suffix}`,
    reference,
    buyerId: BUYER_ID,
    title: "Exempel: bokföring och bokslut för mitt aktiebolag",
    titleEn: "Example: bookkeeping and year-end for my limited company",
    description: "Ett exempeluppdrag som visar hur offertjämförelsen fungerar. Cirka 80 verifikationer i månaden, två anställda och Fortnox.",
    descriptionEn: "An example assignment that shows how the quote comparison works. Around 80 transactions a month, two employees and Fortnox.",
    employees: "1-4",
    revenue: "1-5m",
    verificationsPerMonth: "50-150",
    currentSystem: "fortnox",
    budget: "5k-15k",
    status: "quotes-received",
    contact: { name: "Du (demo)", email: "du@exempel.test", phone: "", companyName: "Mitt Demo AB" },
    source: "example",
  };
  const specs: SeedQuoteSpec[] = [
    { job: job.id, agencyId: "agency-001", hoursAfterJob: 2, pricingModel: "fixed-monthly", amount: 2650, included: ["bookkeeping", "reconciliation", "vat-returns", "monthly-reports", "annual-closing", "annual-report"], message: ["Fast pris inklusive bokslut. Vi kan starta nästa månad.", "A fixed price including year-end. We can start next month."] },
    { job: job.id, agencyId: "agency-002", hoursAfterJob: 9, pricingModel: "fixed-monthly", amount: 2190, included: ["bookkeeping", "reconciliation", "vat-returns"], message: ["Lågt månadspris – bokslutet offereras separat i höst.", "A low monthly price – the year-end is quoted separately in the autumn."] },
    { job: job.id, agencyId: "agency-003", hoursAfterJob: 22, pricingModel: "hourly", amount: 695, hours: 4, included: ["bookkeeping", "reconciliation", "vat-returns", "annual-closing", "income-tax-return"], message: ["Löpande debitering, uppskattat fyra timmar per månad.", "Billed as we go, estimated at four hours a month."] },
  ];
  const quotes = specs.map((spec, index) => ({ ...quoteFromSpec(spec, job, index), id: `example-${suffix}-quote-${index + 1}` }));
  const messages: Message[] = [
    {
      id: `example-${suffix}-message-1`,
      jobId: job.id,
      agencyId: "agency-001",
      from: "agency",
      body: "Hej! Har ni digitala kvitton i dag, eller behöver ni hjälp att komma igång med det?",
      bodyEn: "Hello! Do you already use digital receipts, or would you like help getting started?",
      createdAt: new Date(new Date(createdAt).getTime() + 3 * 36e5).toISOString(),
      read: false,
    },
  ];
  return { job, quotes, messages };
}
