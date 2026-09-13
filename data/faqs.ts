import type { CitySlug, Faq, FaqCategory, ServiceId } from "./types";

/** Original FAQ content for the local demo's accordions and SEO sections. */
export const faqs: Faq[] = [
  {
    id: "how-it-works",
    question: "Hur fungerar det att hitta en redovisningsbyrå här?",
    answer:
      "Du kan söka på ort, tjänst och arbetssätt, läsa om de fiktiva demo-byråerna och välja vilka du vill kontakta. I den här lokala versionen skickas inga uppgifter till externa aktörer.",
    category: "general",
  },
  {
    id: "is-it-free",
    question: "Kostar det något att jämföra byråer?",
    answer:
      "Nej. Sökningen, jämförelsen och den lokala offertdemonstrationen är kostnadsfria för den som använder dem.",
    category: "general",
  },
  {
    id: "digital-or-local",
    question: "Kan jag välja en byrå som arbetar helt digitalt?",
    answer:
      "Ja. Många av demo-byråerna har digitala rutiner för underlag, avstämning och möten. Titta på beskrivningen och fråga om deras arbetssätt passar dina behov.",
    category: "general",
  },
  {
    id: "what-to-prepare",
    question: "Vad är bra att förbereda inför ett första samtal?",
    answer:
      "En ungefärlig bild av antal underlag, löner, omsättning, företagsform och de tjänster du behöver räcker långt. Byrån kan sedan hjälpa dig att förtydliga detaljerna.",
    category: "quote",
  },
  {
    id: "quote-binding",
    question: "Är en offert eller prisindikation bindande?",
    answer:
      "Nej. En första prisindikation är just en uppskattning. Det slutliga upplägget behöver alltid bekräftas mellan dig och den byrå du väljer.",
    category: "quote",
  },
  {
    id: "fixed-price",
    question: "Vad ingår vanligtvis i ett fast pris?",
    answer:
      "Det varierar, men en fast månadskostnad utgår ofta från en överenskommen mängd underlag och återkommande arbetsuppgifter. Be alltid om en tydlig beskrivning av vad som ingår och vad som kan tillkomma.",
    category: "pricing",
  },
  {
    id: "calculator-estimate",
    question: "Hur exakt är priset i kalkylatorn?",
    answer:
      "Kalkylatorn ger en transparent lokal uppskattning utifrån de val du gör. Den ersätter inte en offert, eftersom bransch, system och komplexitet kan påverka arbetet.",
    category: "pricing",
  },
  {
    id: "certified-meaning",
    question: "Vad betyder att en byrå är certifierad?",
    answer:
      "I demon visar märkningen att den fiktiva byrån har angett en relevant auktorisation eller kvalitetssäkring. Kontrollera alltid aktuella uppgifter direkt med en verklig leverantör innan du anlitar någon.",
    category: "general",
  },
  {
    id: "stockholm-agency",
    question: "Finns det byråer som hjälper företag i hela Stockholm?",
    answer:
      "Ja. Flera demo-profiler i Stockholm och Solna beskriver digitala arbetssätt som kan fungera oavsett var i länet företaget finns.",
    category: "city",
    city: "stockholm",
  },
  {
    id: "goteborg-agency",
    question: "Kan jag hitta hjälp med både bokföring och lön i Göteborg?",
    answer:
      "Ja. Använd tjänstefiltret för att se demo-byråer i Göteborg som erbjuder både löpande bokföring och lönehantering.",
    category: "city",
    city: "goteborg",
    service: "payroll",
  },
  {
    id: "malmo-agency",
    question: "Kan en byrå i Malmö hjälpa till med utlandsförsäljning?",
    answer:
      "Vissa fiktiva profiler lyfter handel över landsgränser som ett specialområde. Beskriv alltid din försäljning i detalj när du ber om hjälp, eftersom skatte- och momsfrågor kan variera.",
    category: "city",
    city: "malmo",
    service: "tax-return",
  },
  {
    id: "uppsala-agency",
    question: "Finns redovisningshjälp för nystartade företag i Uppsala?",
    answer:
      "Ja. I de lokala demo-resultaten kan du filtrera på företagsstart och läsa vilka byråer som riktar sig till nystartade företag.",
    category: "city",
    city: "uppsala",
    service: "company-formation",
  },
];

export const getFaqsByCategory = (category: FaqCategory): Faq[] =>
  faqs.filter((faq) => faq.category === category);

/** City pages get shared FAQs plus city-specific questions when they exist. */
export const getFaqsForCity = (city: CitySlug | string): Faq[] =>
  faqs.filter((faq) => !faq.city || faq.city === city);

export const getFaqsForService = (service: ServiceId): Faq[] =>
  faqs.filter((faq) => !faq.service || faq.service === service);
