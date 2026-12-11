import type { Locale } from "@/lib/i18n";
import type { Agency, City, Faq, Service } from "./types";

const serviceCopy: Record<Service["id"], Pick<Service, "name" | "shortName" | "description" | "priceHint">> = {
  bookkeeping: {
    name: "Ongoing bookkeeping",
    shortName: "Bookkeeping",
    description: "Keep day-to-day finances in order with ongoing entries, reconciliations and clear monthly reports.",
    priceHint: "From around SEK 990/month",
  },
  payroll: {
    name: "Payroll administration",
    shortName: "Payroll",
    description: "Reliable support with payslips, employer declarations and questions from employees.",
    priceHint: "When you want to leave payroll administration to an expert",
  },
  "annual-closing": {
    name: "Year-end closing and annual accounts",
    shortName: "Year-end closing",
    description: "Let an experienced adviser close the financial year and explain the results in good time.",
    priceHint: "Fixed price or quote",
  },
  "tax-return": {
    name: "Tax returns and VAT",
    shortName: "Tax & VAT",
    description: "Support with VAT reporting, income tax returns and documentation that is easy to follow up.",
    priceHint: "For more confident filings",
  },
  "financial-advice": {
    name: "Financial advice",
    shortName: "Advisory",
    description: "Put the figures to work with budgets, forecasts and a sounding board for your next decision.",
    priceHint: "For businesses in transition",
  },
  "company-formation": {
    name: "Starting a business",
    shortName: "Business start-up",
    description: "Get started with the right company form, sound routines and a sustainable finance process from day one.",
    priceHint: "Practical support from the start",
  },
  audit: {
    name: "Statutory audit",
    shortName: "Audit",
    description: "An authorised or approved auditor reviews the annual accounts and the management of the company.",
    priceHint: "Quoted according to company size",
  },
  "cfo-services": {
    name: "Interim finance director (CFO)",
    shortName: "CFO",
    description: "An experienced part-time finance director for management reporting, financing, budgets and board support.",
    priceHint: "Hourly or a fixed monthly fee",
  },
  cleanup: {
    name: "Bookkeeping catch-up",
    shortName: "Catch-up",
    description: "Catch up on overdue bookkeeping, reconciliations and returns before the next deadline.",
    priceHint: "Fixed price per period or hourly",
  },
  estate: {
    name: "Estate inventory",
    shortName: "Estate inventory",
    description: "Help preparing and registering the estate inventory and filing the estate's tax return.",
    priceHint: "Usually a fixed price",
  },
  "private-tax": {
    name: "Personal tax return",
    shortName: "Personal tax",
    description: "Tax return support for individuals who have sold shares or a home, let property or earned income abroad.",
    priceHint: "Fixed price per return",
  },
};

export function localizeService(service: Service, locale: Locale): Service {
  return locale === "en" ? { ...service, ...serviceCopy[service.id] } : service;
}

const agencyCopy: Record<string, { tagline: string; description: string }> = {
  "agency-001": {
    tagline: "Clear routines for small teams with big ambitions.",
    description: "A digitally experienced firm for consultancies and service businesses that want actionable monthly reports.",
  },
  "agency-002": {
    tagline: "Financial support with personal contact and a fixed structure.",
    description: "Nivå helps owner-managed businesses build a stable foundation for bookkeeping, VAT and year-end closing without unnecessary administration.",
  },
  "agency-003": {
    tagline: "Your local finance team, close at hand when needed.",
    description: "An accessible partner for small limited companies that want to combine digital bookkeeping with the option of speaking to a person.",
  },
  "agency-004": {
    tagline: "Calm day-to-day finances and more momentum in your business.",
    description: "A Gothenburg firm focused on regular dialogue, clear deadlines and simple digital workflows for growing companies.",
  },
  "agency-005": {
    tagline: "The right account, the right decision and the right next step.",
    description: "Kontoplan & Co supports entrepreneurs who want to understand their finances as well as they understand their business.",
  },
  "agency-006": {
    tagline: "Finances that feel simple, even as the business grows.",
    description: "A flexible accounting partner for companies operating on both sides of the Öresund and working at a fast pace.",
  },
  "agency-007": {
    tagline: "Practical accounting for driven small-business owners.",
    description: "Malmö Sifferverkstad builds sustainable financial routines from the first receipt through to completed annual accounts.",
  },
  "agency-008": {
    tagline: "Digital finance with time for thoughtful conversations.",
    description: "Lund Ledger helps knowledge-intensive small businesses make their accounts both easy to manage and useful in practice.",
  },
  "agency-009": {
    tagline: "Figures in order and questions answered on time.",
    description: "A down-to-earth firm with digital tools and a clear process for businesses that want less financial stress.",
  },
  "agency-010": {
    tagline: "Structured finances for idea-driven businesses.",
    description: "Akademi Ekonomi works with small companies that want control from the outset and better information for their decisions.",
  },
  "agency-011": {
    tagline: "Simpler workflows for businesses moving forward.",
    description: "Stångå Siffror combines ongoing accounting with practical reviews when a company’s figures change.",
  },
  "agency-012": {
    tagline: "Accounting that keeps the business connected.",
    description: "Industrikontot gives small and medium-sized companies a clear accounting process, from source documents to follow-up.",
  },
  "agency-013": {
    tagline: "The personal firm for your everyday business needs.",
    description: "Kvarteret Ekonomi helps you get started, keep VAT under control and understand what your results mean.",
  },
  "agency-014": {
    tagline: "Clear reports for a simpler life in business.",
    description: "Mälarsiffror works closely with clients through fixed routines, clear reminders and dependable financial reports.",
  },
  "agency-015": {
    tagline: "A financial partner that knows your business.",
    description: "Vätterstadens Ekonomi supports owner-managed businesses with ongoing bookkeeping and practical conversations about the next step.",
  },
  "agency-016": {
    tagline: "Practical support for stable finances.",
    description: "Småland Saldo brings order to the accounts for business owners who value clear answers and good forward planning.",
  },
  "agency-017": {
    tagline: "Digital proximity for businesses further north.",
    description: "Norrbok Ekonomi offers a digital workflow with regular reconciliations for businesses in and around Umeå.",
  },
  "agency-018": {
    tagline: "Keeping your finances on course, month by month.",
    description: "Hamnbok Ekonomi helps business owners build sustainable routines and use their reports as a practical management tool.",
  },
};

const terms: Record<string, string> = {
  Svenska: "Swedish", Finska: "Finnish", Tyska: "German", Arabiska: "Arabic", Danska: "Danish", Samiska: "Sámi",
  Konsultbolag: "Consultancies", "Digitala tjänster": "Digital services", Tillväxtbolag: "Growth companies",
  "Ägarledda bolag": "Owner-managed companies", "E-handel": "E-commerce", Företagsstart: "Business start-ups",
  "Lokala tjänsteföretag": "Local service businesses", "Fast pris": "Fixed price", Lönehantering: "Payroll administration",
  "Bygg & hantverk": "Construction & trades", Konsulter: "Consultants", Handel: "Retail and trade",
  Startup: "Start-ups", SaaS: "SaaS", "Budget & prognos": "Budgeting & forecasting",
  "Import & export": "Import & export", Tjänsteföretag: "Service businesses", "Nystartade bolag": "New companies",
  "Kreativa näringar": "Creative industries", "Enskild firma": "Sole traders", "Forskning & innovation": "Research & innovation",
  Årsredovisning: "Annual accounts", Restaurang: "Restaurants", Lön: "Payroll", Projektverksamhet: "Project-based businesses",
  Teknikbolag: "Technology companies", Prognos: "Forecasting", Tillverkning: "Manufacturing", Bygg: "Construction", Logistik: "Logistics",
  Årsbokslut: "Year-end closing", Familjeföretag: "Family businesses", Rådgivning: "Advisory", Hantverk: "Trades",
  Skogsbruk: "Forestry", Föreningar: "Associations", "Digital samverkan": "Digital collaboration", Transport: "Transport",
  "Löpande bokföring": "Ongoing bookkeeping",
  "Auktoriserad redovisningskonsult": "Authorised accounting consultant",
  "FAR-auktoriserad redovisningskonsult": "FAR-authorised accounting consultant",
  "Digital arbetsprocess": "Digital workflow",
};

function translateTerm(value: string) {
  return terms[value] ?? value;
}

export function localizeAgency(agency: Agency, locale: Locale): Agency {
  if (locale !== "en") return agency;
  const generated = agency.id.startsWith("generated-");
  const copy = generated
    ? {
        tagline: "An automatically generated profile used to verify a local route.",
        description: "This is a fictional demonstration profile. It lets the local dynamic template render a route that has no dedicated record in the sample directory.",
      }
    : agencyCopy[agency.id];
  return {
    ...agency,
    ...(copy ?? {}),
    languages: agency.languages.map(translateTerm),
    specialties: agency.specialties.map(translateTerm),
    certifications: agency.certifications.map(translateTerm),
    employeeCount: generated ? "Demo profile" : agency.employeeCount.replace("medarbetare", "team members"),
    responseTime: generated
      ? "Contact details are examples only"
      : agency.responseTime
          .replace("Svarar vanligtvis samma dag", "Usually responds the same day")
          .replace("Svarar vanligtvis inom en arbetsdag", "Usually responds within one working day")
          .replace("Svarar vanligtvis inom två arbetsdagar", "Usually responds within two working days"),
  };
}

const englishCityNames: Partial<Record<City["slug"], string>> = { goteborg: "Gothenburg" };
const englishRegions: Record<string, string> = {
  "Stockholms län": "Stockholm County", "Västra Götalands län": "Västra Götaland County", "Skåne län": "Skåne County",
  "Uppsala län": "Uppsala County", "Östergötlands län": "Östergötland County", "Örebro län": "Örebro County",
  "Västmanlands län": "Västmanland County", "Jönköpings län": "Jönköping County", "Kronobergs län": "Kronoberg County",
  "Västerbottens län": "Västerbotten County", "Gävleborgs län": "Gävleborg County",
};

export function localizeCity(city: City, locale: Locale): City {
  if (locale !== "en") return city;
  const name = englishCityNames[city.slug] ?? city.name;
  return {
    ...city,
    name,
    region: englishRegions[city.region] ?? city.region,
    intro: `Compare accounting firms in ${name} and find support that suits your company, from efficient digital bookkeeping to payroll, year-end closing and financial advice.`,
    seoTitle: `Accounting firms in ${name} | Find the right support`,
    seoDescription: `Compare local and digital accounting firms in ${name}. Review services, ways of working and price indications before getting in touch.`,
  };
}

const faqCopy: Record<string, Pick<Faq, "question" | "answer">> = {
  "how-it-works": { question: "How does finding an accounting firm here work?", answer: "Search by location, service and way of working, read the fictional demo profiles and choose whom you want to contact. This local version sends no information to external parties." },
  "is-it-free": { question: "Does it cost anything to compare firms?", answer: "No. Search, comparison and the local quote demonstration are free for visitors." },
  "digital-or-local": { question: "Can I choose a firm that works entirely online?", answer: "Yes. Many demo firms use digital routines for documents, reconciliations and meetings. Read their descriptions and ask whether the approach suits your needs." },
  "what-to-prepare": { question: "What should I prepare for an initial conversation?", answer: "An approximate number of documents, payroll runs and turnover, together with your company form and required services, is a good start. The firm can help clarify the details." },
  "quote-binding": { question: "Is a quote or price indication binding?", answer: "No. An initial price indication is an estimate. You and your chosen firm must always confirm the final scope." },
  "fixed-price": { question: "What is normally included in a fixed price?", answer: "It varies, but a fixed monthly fee is often based on an agreed volume of documents and recurring tasks. Always ask for a clear account of what is included and what may cost extra." },
  "calculator-estimate": { question: "How accurate is the calculator price?", answer: "The calculator provides a transparent local estimate based on your selections. It is not a quote, because industry, systems and complexity can affect the work." },
  "certified-meaning": { question: "What does it mean when a firm is certified?", answer: "In this demo, the label means that the fictional firm lists a relevant authorisation or quality credential. Always verify current information directly with a real provider before engaging one." },
  "stockholm-agency": { question: "Are there firms that help businesses across Stockholm?", answer: "Yes. Several demo profiles in Stockholm and Solna describe digital workflows that can work anywhere in the county." },
  "goteborg-agency": { question: "Can I find both bookkeeping and payroll support in Gothenburg?", answer: "Yes. Use the service filter to find demo firms in Gothenburg that provide both ongoing bookkeeping and payroll administration." },
  "malmo-agency": { question: "Can a firm in Malmö help with international sales?", answer: "Some fictional profiles highlight cross-border trade as a specialist area. Always describe your sales in detail, because tax and VAT treatment may vary." },
  "uppsala-agency": { question: "Is accounting support available for new businesses in Uppsala?", answer: "Yes. In the local demo results, filter by business start-up and read which firms focus on newly established businesses." },
};

export function localizeFaq(faq: Faq, locale: Locale): Faq {
  return locale === "en" && faqCopy[faq.id] ? { ...faq, ...faqCopy[faq.id] } : faq;
}
