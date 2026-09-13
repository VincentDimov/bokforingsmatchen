import type { City, CitySlug } from "./types";

/**
 * City landing-page copy is written for this local demo, not sourced from a
 * production marketplace.  Agency records reference these city slugs.
 */
export const cities: City[] = [
  {
    slug: "stockholm",
    name: "Stockholm",
    region: "Stockholms län",
    intro:
      "Hitta en redovisningsbyrå i Stockholm som passar ditt arbetssätt, från snabb digital bokföring till kvalificerad rådgivning.",
    seoTitle: "Redovisningsbyrå i Stockholm | Hitta rätt hjälp",
    seoDescription:
      "Jämför lokala och digitala redovisningsbyråer i Stockholm. Se tjänster, arbetssätt och prisindikationer innan du tar kontakt.",
    nearbyCities: ["solna", "uppsala", "vasteras"],
    popular: true,
  },
  {
    slug: "goteborg",
    name: "Göteborg",
    region: "Västra Götalands län",
    intro:
      "Jämför redovisningsbyråer i Göteborg och hitta stöd som frigör tid för kunder, team och nästa affärsidé.",
    seoTitle: "Redovisningsbyrå i Göteborg | Jämför byråer",
    seoDescription:
      "Hitta en redovisningsbyrå i Göteborg för bokföring, lön, bokslut eller ekonomisk rådgivning.",
    nearbyCities: ["helsingborg", "jonkoping", "malmo"],
    popular: true,
  },
  {
    slug: "malmo",
    name: "Malmö",
    region: "Skåne län",
    intro:
      "Välj en redovisningspartner i Malmö som förstår både den dagliga administrationen och planerna för ditt företag.",
    seoTitle: "Redovisningsbyrå i Malmö | Hitta en partner",
    seoDescription:
      "Se redovisningsbyråer i Malmö och jämför hjälp med bokföring, moms, löner och årsbokslut.",
    nearbyCities: ["lund", "helsingborg", "vaxjo"],
    popular: true,
  },
  {
    slug: "uppsala",
    name: "Uppsala",
    region: "Uppsala län",
    intro:
      "Här hittar du redovisningsbyråer i Uppsala för små och växande företag, med tydliga arbetssätt och nära kontakt.",
    seoTitle: "Redovisningsbyrå i Uppsala | Bokföring och rådgivning",
    seoDescription:
      "Jämför redovisningsbyråer i Uppsala och få hjälp med bokföring, lön, bokslut och deklaration.",
    nearbyCities: ["stockholm", "vasteras", "gavle"],
    popular: true,
  },
  {
    slug: "linkoping",
    name: "Linköping",
    region: "Östergötlands län",
    intro:
      "Hitta en redovisningsbyrå i Linköping som kan göra ekonomin tydlig, oavsett om du vill arbeta helt digitalt eller lokalt.",
    seoTitle: "Redovisningsbyrå i Linköping | Jämför redovisning",
    seoDescription:
      "Hitta hjälp med bokföring, löner och rådgivning från redovisningsbyråer i Linköping.",
    nearbyCities: ["norrkoping", "jonkoping", "orebro"],
    popular: true,
  },
  {
    slug: "orebro",
    name: "Örebro",
    region: "Örebro län",
    intro:
      "Jämför redovisningsbyråer i Örebro och hitta ett upplägg som passar volymen, branschen och dina mål.",
    seoTitle: "Redovisningsbyrå i Örebro | Hitta rätt byrå",
    seoDescription:
      "Se byråer i Örebro för löpande bokföring, bokslut, lön och ekonomisk rådgivning.",
    nearbyCities: ["vasteras", "linkoping", "stockholm"],
    popular: true,
  },
  {
    slug: "vasteras",
    name: "Västerås",
    region: "Västmanlands län",
    intro:
      "Hitta en redovisningsbyrå i Västerås som kombinerar enkla rutiner med en kontaktperson som lär känna ditt företag.",
    seoTitle: "Redovisningsbyrå i Västerås | Bokföring för företag",
    seoDescription:
      "Jämför redovisningsbyråer i Västerås och få hjälp med bokföring, löner, moms och bokslut.",
    nearbyCities: ["orebro", "uppsala", "stockholm"],
    popular: true,
  },
  {
    slug: "norrkoping",
    name: "Norrköping",
    region: "Östergötlands län",
    intro:
      "Sök bland redovisningsbyråer i Norrköping och välj den hjälp som passar hur du vill driva företaget.",
    seoTitle: "Redovisningsbyrå i Norrköping | Hitta ekonomihjälp",
    seoDescription:
      "Hitta en redovisningsbyrå i Norrköping för bokföring, löner, deklaration och rådgivning.",
    nearbyCities: ["linkoping", "jonkoping", "orebro"],
    popular: true,
  },
  {
    slug: "jonkoping",
    name: "Jönköping",
    region: "Jönköpings län",
    intro:
      "Jämför redovisningsbyråer i Jönköping för vardagsekonomi, långsiktig planering och mer tid till verksamheten.",
    seoTitle: "Redovisningsbyrå i Jönköping | Jämför hjälp",
    seoDescription:
      "Se redovisningsbyråer i Jönköping och hitta rätt stöd inom bokföring, lön och rådgivning.",
    nearbyCities: ["linkoping", "norrkoping", "vaxjo"],
    popular: true,
  },
  {
    slug: "lund",
    name: "Lund",
    region: "Skåne län",
    intro:
      "Hitta en redovisningsbyrå i Lund som möter dig där du är, från företagsstart till en mer avancerad ekonomifunktion.",
    seoTitle: "Redovisningsbyrå i Lund | Hitta redovisningshjälp",
    seoDescription:
      "Jämför byråer i Lund för bokföring, lön, moms och rådgivning för mindre företag.",
    nearbyCities: ["malmo", "helsingborg", "vaxjo"],
    popular: true,
  },
  {
    slug: "solna",
    name: "Solna",
    region: "Stockholms län",
    intro:
      "Välj bland redovisningsbyråer i Solna med digitala processer, fast pris och möjlighet till personlig rådgivning.",
    seoTitle: "Redovisningsbyrå i Solna | Hitta ekonomihjälp",
    seoDescription:
      "Hitta en redovisningsbyrå i Solna för bokföring, lön, bokslut och löpande ekonomistöd.",
    nearbyCities: ["stockholm", "uppsala", "vasteras"],
    popular: true,
  },
  {
    slug: "helsingborg",
    name: "Helsingborg",
    region: "Skåne län",
    intro:
      "Jämför redovisningsbyråer i Helsingborg och skapa en tryggare ekonomi med arbetssätt som passar din vardag.",
    seoTitle: "Redovisningsbyrå i Helsingborg | Jämför byråer",
    seoDescription:
      "Se lokala och digitala redovisningsbyråer i Helsingborg för bokföring, lön och bokslut.",
    nearbyCities: ["malmo", "lund", "vaxjo"],
  },
  {
    slug: "vaxjo",
    name: "Växjö",
    region: "Kronobergs län",
    intro:
      "Hitta en redovisningsbyrå i Växjö som gör det enkelt att följa siffrorna och planera nästa steg.",
    seoTitle: "Redovisningsbyrå i Växjö | Bokföringshjälp",
    seoDescription:
      "Jämför redovisningsbyråer i Växjö för bokföring, deklaration, lönehantering och rådgivning.",
    nearbyCities: ["jonkoping", "malmo", "lund"],
  },
  {
    slug: "umea",
    name: "Umeå",
    region: "Västerbottens län",
    intro:
      "Sök efter en redovisningsbyrå i Umeå som kan hjälpa dig med ekonomin, på plats eller helt digitalt.",
    seoTitle: "Redovisningsbyrå i Umeå | Hitta bokföringshjälp",
    seoDescription:
      "Hitta redovisningsbyråer i Umeå för bokföring, lön och rådgivning anpassad till ditt företag.",
    nearbyCities: ["gavle", "uppsala", "stockholm"],
  },
  {
    slug: "gavle",
    name: "Gävle",
    region: "Gävleborgs län",
    intro:
      "Jämför redovisningsbyråer i Gävle och hitta stöd för både vardagsrutiner och företagets kommande beslut.",
    seoTitle: "Redovisningsbyrå i Gävle | Hitta rätt byrå",
    seoDescription:
      "Se redovisningsbyråer i Gävle för bokföring, lön, moms och ekonomisk rådgivning.",
    nearbyCities: ["uppsala", "stockholm", "umea"],
  },
];

export const citySlugs: CitySlug[] = cities.map((city) => city.slug);

export const popularCities = cities.filter((city) => city.popular);

export const getCityBySlug = (slug: string): City | undefined =>
  cities.find((city) => city.slug === slug.toLowerCase());

export const getRelatedCities = (slug: string): City[] => {
  const city = getCityBySlug(slug);
  if (!city) return [];

  return city.nearbyCities
    .map((nearbySlug) => getCityBySlug(nearbySlug))
    .filter((nearbyCity): nearbyCity is City => Boolean(nearbyCity));
};
