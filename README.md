# Bokföringsmatchen

En lokal, responsiv och tvåspråkig demo för att jämföra redovisningsbyråer, beräkna ett indikativt pris och hitta praktiska ekonomiguider. Hela webbplatsen kan växlas mellan svenska och engelska. Projektet är byggt med Next.js, React och TypeScript och fungerar helt utan externa API:er eller kontoanslutningar.

> **Demo-data:** Byråer, kontaktuppgifter, omdömen och prisuppgifter är fiktiva. Offertförfrågningar sparas endast lokalt i webbläsaren.

## Innehåll

- [Kom igång](#kom-igång)
- [Skript](#skript)
- [Funktioner](#funktioner)
- [Svenska och engelska](#svenska-och-engelska)
- [Kunskapsbanken](#kunskapsbanken)
- [Rutter](#rutter)
- [Projektstruktur](#projektstruktur)
- [Data och integritet](#data-och-integritet)
- [Kvalitetssäkring](#kvalitetssäkring)

## Kom igång

### Förutsättningar

- Node.js 20 eller senare rekommenderas
- npm 10 eller senare

### Installation

```bash
npm ci
```

### Starta utvecklingsservern

```bash
npm run dev
```

Öppna sedan [http://localhost:3000](http://localhost:3000).

### Produktionsläge

```bash
npm run build
npm run start
```

## Skript

| Kommando | Beskrivning |
| --- | --- |
| `npm run dev` | Startar Next.js utvecklingsserver |
| `npm run build` | Skapar och validerar produktionsbygget |
| `npm run start` | Startar det byggda produktionsläget |
| `npm run typecheck` | Kör TypeScript utan att skriva ut byggfiler |
| `npm test` | Kör Playwrights kritiska användarflöden |

För en ny miljö behöver Playwrights Chromium-binär installeras en gång:

```bash
npx playwright install chromium
```

## Funktioner

### Hitta byrå

- Fritextsökning samt filter för ort, tjänst, språk, verifiering, certifiering och fast pris.
- Lokala, fiktiva byråprofiler med tjänster, kontaktuppgifter, prisindikation och offertlänk.
- Stadslandningssidor för redovisningsbyråer.
- Säker lokal fallback för kända profilrutter, utan att visa eller återanvända källföretags uppgifter.

### Offertflöde

- Fyrastegsformulär med validering och tillgängliga felmeddelanden.
- Stöd för förifyllda tjänster, ort och vald byrå genom query-parametrar.
- Insända demo-leads sparas i `localStorage` under `bokforingsmatchen-leads`.
- Ingen information skickas till en extern server.

### Priskalkylator

- Indikativt månads- och årspris baserat på underlagsvolym, löner, momsintervall, bolagsform och tillval.
- Begränsar och normaliserar felaktiga inmatningar.
- Prisresultatet är en transparent lokal modell, inte ett verkligt erbjudande.

### Kunskapsbanken

- 55 redaktionella, originalskrivna guider.
- 786 ytterligare lokala ämnesguider från en kartläggning av publika ämnesidentifierare.
- Kompletta svenska och engelska versioner med samma stabila artikelrutter.
- Sticky sidomeny med huvudkategorier, underkategorier, artikelantal och delbara URL-filter.
- Sökning och successiv visning om 24 artiklar.
- Varje artikel har en egen lokal route, SEO-metadata, JSON-LD och relaterade guider.

### Övrigt

- Responsiv header, mobilmeny och footer med en tillgänglig språkväxlare.
- FAQ-accordion, cookieinställning och juridiska informationssidor.
- Metadata, canonical URL:er för dynamiska sidor, `robots.txt` och `sitemap.xml`.
- Tillgänglighetsdetaljer som skip link, tydliga focus states och semantiska formulärkontroller.

## Svenska och engelska

Webbplatsens gränssnitt, formulär, felmeddelanden, sökfilter, byrå- och stadsdata, metadata samt kunskapsbank finns på svenska och engelska. Språkvalet görs med jordglobssymbolen i headern, direkt efter knappen **Få gratis offert**. Menyn erbjuder **Svenska** och **English**, visar aktivt språk och kan användas med både mus och tangentbord.

Språken använder samma rutter och slugs. Det skapas alltså inga separata `/sv`- eller `/en`-adresser; `/kunskapsbanken` och en artikels befintliga URL fungerar på båda språken. Användaren kan därmed byta språk utan att lämna den aktuella sidan, förlora query-parametrar eller starta om ett pågående lokalt flöde.

### Så fungerar språkvalet

1. `LanguageProvider` håller det aktiva språket i klienten och gör `locale` samt översättningsfunktionen `t(svenska, engelska)` tillgängliga för interaktiva komponenter.
2. När ett språk väljs uppdateras sidans `lang`-attribut och valet sparas i den nödvändiga förstapartscookien `bokforingsmatchen-language`.
3. Cookien gäller för hela webbplatsen i ett år (`Path=/`, `Max-Age=31536000`, `SameSite=Lax`; `Secure` används över HTTPS).
4. En serveruppdatering hämtar samma route igen. Serverkomponenter läser cookien, så innehåll, metadata och dokumentets `<html lang>` återges på valt språk redan vid serverrendering.

Om cookien saknas eller innehåller ett okänt värde används svenska. Språkvalet är en nödvändig funktionscookie och används inte för analys, marknadsföring eller profilering.

### Innehållstäckning

- Alla gemensamma UI-komponenter och samtliga statiska och dynamiska sidor har svenska och engelska texter.
- De 55 redaktionella originalguiderna har kompletta engelska versioner, inklusive rubriker, ingresser, artikelblock, SEO-text och bildbeskrivningar.
- Samtliga 786 katalogguider har engelska ämnesrubriker samt engelska artikelmallar, sammanfattningar, metadata och bildbeskrivningar.
- Kategorier och underkategorier i Kunskapsbankens sidomeny visas på valt språk, medan interna identifierare är stabila mellan språken.
- Fiktiva byråer, tjänster, ortspresentationer och vanliga frågor lokaliseras utan att namn, ID:n, kontaktuppgifter eller URL-slugs ändras.

### Testa språkväxlingen manuellt

1. Starta webbplatsen med `npm run dev` och öppna [http://localhost:3000](http://localhost:3000).
2. Tryck på jordglobssymbolen i headern och välj **English**. Kontrollera att sidinnehåll, navigation och formulärtexter växlar utan att URL:en ändras.
3. Navigera till `/kunskapsbanken`, öppna både en redaktionell guide och en katalogguide och kontrollera rubrik, artikeltext, kategorier och metadata.
4. Ladda om sidan eller stäng och öppna fliken. Engelska ska vara kvar tack vare `bokforingsmatchen-language`.
5. Välj **Svenska** igen och verifiera samma flöde i desktop- och mobilmenyn.

För att testa förstahandsbeteendet på nytt kan språk-cookien tas bort i webbläsarens utvecklarverktyg. Webbplatsen ska då återgå till svenska vid nästa fullständiga sidladdning.

## Kunskapsbanken

Den publika [Bokföringstips-sitemapen](https://www.bokforingstips.se/sitemap.xml) som kartlades omfattade 824 URL:er och 786 artikelämnen:

| Ämnesområde | Antal |
| --- | ---: |
| Bokföring | 396 |
| Ekonomistyrning | 251 |
| Redovisningsnormer | 116 |
| Deklaration | 22 |
| Blogg | 1 |
| **Totalt** | **786** |

Endast publika ämnesidentifierare användes för att skapa det lokala indexet. Rubriker, sammanfattningar, artikeltexter och visuella element i projektet är nyskrivna och lokala; inga artikeltexter, bilder eller företagsprofiler har kopierats.

Mer information om route-täckningen finns i [docs/route-manifest.md](docs/route-manifest.md).

## Rutter

| Route | Syfte |
| --- | --- |
| `/` | Startsida med tjänster, byråurval och FAQ |
| `/sok-byra` | Sök och filtrera lokala demo-byråer |
| `/fa-offert` | Interaktivt offertflöde |
| `/priskalkylator` | Indikativ prisberäkning |
| `/kunskapsbanken` | Sökbar guidekatalog |
| `/kunskapsbanken/[slug]` | Dynamisk guideartikel |
| `/redovisningsbyra/[city]` | Dynamisk stadssida |
| `/foretag/[slug]` | Dynamisk byråprofil |
| `/priser` | Prispaket |
| `/anslut-foretag` | Anslutningsformulär för byråer |
| `/for-manga-kunder` | Information för byråer med många kunder |
| `/integritetspolicy`, `/anvandningsvillkor`, `/cookies` | Juridik och cookies |

Alla rutter ovan visar svenska eller engelska utifrån det sparade språkvalet. Språket ingår inte i URL:en.

## Projektstruktur

```text
app/                    Next.js-rutter, språkstyrd metadata och global styling
components/             Återanvändbara UI-, språk- och formulärkomponenter
data/                   Fiktiv data, svenska/engelska artiklar och ämneskatalog
lib/                    Språkgrund, serverlocale, prisberäkning och lead-adapter
tests/                  Playwright-tester för kritiska användarflöden
docs/                   Route-manifest och projektdokumentation
```

Några centrala filer:

- `data/agencies.ts` – fiktiva byråprofiler
- `data/articles.ts` – svenska redaktionella artiklar och locale-medvetna artikeluppslag
- `data/articles.en.ts` – kompletta engelska versioner av de 55 redaktionella guiderna
- `data/knowledge-topic-catalog.ts` – lokal ämneskatalog och artikelmallar för 786 guider
- `data/catalog-titles.en.ts` – engelska rubriker för samtliga katalogämnen
- `data/knowledge-taxonomy.ts` – sidomenyns kategorier och underkategorier
- `data/localization.ts` – engelska varianter av tjänster, byrådata, orter, FAQ och kategorinamn
- `lib/i18n.ts` – locale-typ, cookieinställning och gemensam översättningsfunktion
- `lib/i18n-server.ts` – serverläsning av språk-cookien för SSR och metadata
- `components/LanguageProvider.tsx` – klientstate, cookie-skrivning och uppdatering av aktiv route
- `components/Header.tsx` – jordglobsknapp och tillgänglig språkvalsmeny
- `lib/calculator.ts` – den deterministiska prisberäkningsmodellen
- `lib/leads.ts` – lokal adapter för offertförfrågningar
- `tests/critical-flows.spec.ts` – regressionsflöden i desktop- och mobilvy

## Data och integritet

Projektet är en lokal demo och har inga konfigurerade externa tjänster eller miljövariabler.

- Formulärdata lämnar inte webbläsaren.
- Inskickade demo-leads och intresseanmälningar sparas i lokal webbläsarlagring när den är tillgänglig.
- Språkvalet sparas i den nödvändiga förstapartscookien `bokforingsmatchen-language` i högst ett år. Cookien innehåller endast `sv` eller `en`, gäller för webbplatsens egen domän och används enbart för att komma ihåg visningsspråket.
- Inga externa analys- eller marknadsföringsskript tar emot språkvalet eller innehållet i lokal lagring.
- Inga riktiga företagsprofiler, logotyper eller kontaktuppgifter används.
- Prisberäkningar är vägledande exempel och ska inte användas som affärserbjudande.

## Kvalitetssäkring

Projektet är kontrollerat med:

```bash
npm run typecheck
npm run build
npm test
```

Playwright täcker de viktigaste flödena i desktop-Chromium och en emulerad iPhone 13-vy:

- primärnavigation och footerlänkar
- katalogsökning och byråprofil
- offertvalidering och lokal inskickning
- prisberäkning
- FAQ-accordion
- mobilmeny
- språkväxling, kvarstående språkval och återgång till svenska
- engelskt serverrenderat innehåll och engelska artikelversioner
- sökning av en katalogiserad kunskapsbanksartikel
- filtrering via kunskapsbankens sidomeny
