import type { Service, ServiceId } from "./types";

/** Original service copy for the local bookkeeping-agency marketplace demo. */
export const services: Service[] = [
  {
    id: "bookkeeping",
    name: "Löpande bokföring",
    shortName: "Bokföring",
    description:
      "Få ordning på vardagsekonomin med löpande registrering, avstämning och tydliga månadsrapporter.",
    icon: "receipt",
    href: "/sok-byra?tjanst=bokforing",
    priceHint: "Från cirka 990 kr/mån",
    isPopular: true,
  },
  {
    id: "payroll",
    name: "Lönehantering",
    shortName: "Lön",
    description:
      "Trygg hjälp med lönebesked, arbetsgivardeklarationer och frågor från medarbetare.",
    icon: "calculator",
    href: "/sok-byra?tjanst=lon",
    priceHint: "När du vill slippa löneadministrationen",
    isPopular: true,
  },
  {
    id: "annual-closing",
    name: "Bokslut och årsredovisning",
    shortName: "Bokslut",
    description:
      "Låt en erfaren konsult avsluta räkenskapsåret och förklara resultatet i god tid.",
    icon: "file-check",
    href: "/sok-byra?tjanst=bokslut",
    priceHint: "Fast pris eller offert",
  },
  {
    id: "tax-return",
    name: "Deklaration och moms",
    shortName: "Skatt & moms",
    description:
      "Stöd med momsrapportering, inkomstdeklaration och underlag som är lätt att följa upp.",
    icon: "badge-percent",
    href: "/sok-byra?tjanst=deklaration",
    priceHint: "För tryggare inlämningar",
  },
  {
    id: "financial-advice",
    name: "Ekonomisk rådgivning",
    shortName: "Rådgivning",
    description:
      "Gör siffrorna användbara med budget, prognos och bollplank inför nästa beslut.",
    icon: "chart",
    href: "/sok-byra?tjanst=radgivning",
    priceHint: "För företag i förändring",
  },
  {
    id: "company-formation",
    name: "Starta företag",
    shortName: "Företagsstart",
    description:
      "Kom igång med rätt företagsform, grundrutiner och en hållbar ekonomiprocess från dag ett.",
    icon: "rocket",
    href: "/sok-byra?tjanst=starta-foretag",
    priceHint: "Praktisk hjälp från start",
  },
];

/**
 * Additional finance services used by the quote marketplace. They are not part
 * of the directory filters because the fictional agency records do not list
 * them; buyers can still describe these assignments and firms can quote.
 */
export const marketplaceServices: Service[] = [
  {
    id: "audit",
    name: "Revision",
    shortName: "Revision",
    description:
      "Granskning av årsredovisning och förvaltning av en auktoriserad eller godkänd revisor.",
    icon: "shield",
    href: "/uppdrag/revision",
    priceHint: "Offert utifrån bolagets storlek",
  },
  {
    id: "cfo-services",
    name: "Inhyrd ekonomichef (CFO)",
    shortName: "CFO",
    description:
      "Erfaren ekonomichef på deltid för styrning, finansiering, budget och rapportering till ledningen.",
    icon: "compass",
    href: "/uppdrag/cfo",
    priceHint: "Per timme eller fast månadsarvode",
  },
  {
    id: "cleanup",
    name: "Upparbetning av bokföring",
    shortName: "Upparbetning",
    description:
      "Kom ikapp med eftersatt bokföring, avstämningar och deklarationer innan nästa deadline.",
    icon: "broom",
    href: "/uppdrag/upparbetning",
    priceHint: "Fast pris per period eller timpris",
  },
  {
    id: "estate",
    name: "Bouppteckning",
    shortName: "Bouppteckning",
    description:
      "Hjälp att upprätta och registrera bouppteckning samt dödsboets deklaration.",
    icon: "scroll",
    href: "/uppdrag/bouppteckning",
    priceHint: "Oftast fast pris",
  },
  {
    id: "private-tax",
    name: "Privat deklaration",
    shortName: "Privat skatt",
    description:
      "Deklarationshjälp för privatpersoner med aktieförsäljning, bostadsförsäljning, uthyrning eller utlandsinkomster.",
    icon: "person",
    href: "/uppdrag/privat-deklaration",
    priceHint: "Fast pris per deklaration",
  },
];

/** Every service known to the site, directory services first. */
export const allServices: Service[] = [...services, ...marketplaceServices];

export const getServiceById = (id: string): Service | undefined =>
  allServices.find((service) => service.id === id);

export const serviceIds: ServiceId[] = services.map((service) => service.id);
export const allServiceIds: ServiceId[] = allServices.map((service) => service.id);
