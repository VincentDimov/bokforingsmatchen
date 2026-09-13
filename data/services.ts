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

export const getServiceById = (id: string): Service | undefined =>
  services.find((service) => service.id === id);

export const serviceIds: ServiceId[] = services.map((service) => service.id);
