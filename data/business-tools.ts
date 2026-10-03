export const businessTools = [
  {
    slug: "momskalkylator",
    titleSv: "Räkna ut moms",
    titleEn: "VAT calculator",
    descriptionSv: "Räkna fram pris inklusive eller exklusive moms och se momsbeloppet för 25, 12 och 6 procent.",
    descriptionEn: "Calculate prices including or excluding VAT and see the VAT amount at 25, 12 and 6 percent.",
    icon: "%",
  },
  {
    slug: "milersattning-kalkylator",
    titleSv: "Milersättning",
    titleEn: "Mileage allowance",
    descriptionSv: "Beräkna skattefri ersättning, skattepliktig del och nettobelopp för tjänsteresor.",
    descriptionEn: "Calculate the tax-free allowance, taxable portion and net amount for business travel.",
    icon: "km",
  },
  {
    slug: "representation",
    titleSv: "Representation",
    titleEn: "Business entertainment",
    descriptionSv: "Se avdragsgill kostnad, avdragsgill moms och ej avdragsgill del för fika, måltider, event och gåvor.",
    descriptionEn: "See deductible cost, deductible VAT and non-deductible amounts for refreshments, meals, events and gifts.",
    icon: "R",
  },
  {
    slug: "lon-eller-utdelning-kalkylator",
    titleSv: "Lön eller utdelning?",
    titleEn: "Salary or dividends?",
    descriptionSv: "Jämför allt som lön, allt som utdelning och en uppskattad optimal kombination.",
    descriptionEn: "Compare taking everything as salary, everything as dividends, or an estimated optimal mix.",
    icon: "↔",
  },
  {
    slug: "utdelning",
    titleSv: "Utdelning",
    titleEn: "Dividend allowance",
    descriptionSv: "Beräkna möjlig lågbeskattad utdelning enligt 2026 års grundbelopp och utdelningsutrymme.",
    descriptionEn: "Calculate possible low-tax dividends using the 2026 base allowance and dividend capacity.",
    icon: "U",
  },
] as const;

export type BusinessToolSlug = (typeof businessTools)[number]["slug"];

export function getBusinessTool(slug: string) {
  return businessTools.find((tool) => tool.slug === slug);
}
