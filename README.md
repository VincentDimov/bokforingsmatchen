# Bokföringsmatchen

En lokal, responsiv och tvåspråkig demo för att jämföra redovisningsbyråer, begära och jämföra offerter på ekonomiuppdrag, beräkna ett indikativt pris och läsa ekonomiguider. Hela webbplatsen kan växlas mellan svenska och engelska. Projektet är byggt med Next.js, React och TypeScript och fungerar helt utan externa API:er eller kontoanslutningar.

> **Demo-data:** Byråer, kontaktuppgifter, omdömen, uppdrag, offerter och prisuppgifter är fiktiva. Allt som skapas i offertflödet och på marknadsplatsen sparas endast lokalt i webbläsaren.

## Innehåll

- [Kom igång](#kom-igång)
- [Offertmarknadsplats](#offertmarknadsplats)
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

### Offertmarknadsplats

Köpare beskriver ett ekonomiuppdrag en gång och får upp till fem offerter från byråer att jämföra. Allt körs lokalt i webbläsaren.

- **Uppdragstyper:** tio kategorier (löpande bokföring, lön, bokslut, revision, deklaration, CFO-tjänster, bolagsbildning, bouppteckning, upparbetning och privat deklaration) med egna landningssidor per kategori och ort, prisexempel, FAQ och strukturerad data.
- **Köparflödet:** `/fa-offert` har kategoristyrda följdfrågor, omsättning, verifikationer, system, önskad start, budget, rubrik och bifogade filnamn. Utkast sparas automatiskt. Efter inskick visas ett referensnummer (`BM-år-löpnummer`) och uppdraget hamnar i *Mina uppdrag*.
- **Köparens konto:** jämförelsetabell med uppskattad årskostnad, betyg, svarstid och startdatum, sortering, meddelanden per byrå, acceptera/avböj (övriga väntande offerter avböjs automatiskt), stäng uppdrag, markera som slutfört och lämna omdöme som visas på byråns profil.
- **Byråsidan:** demoinloggning som byrå, uppdragstavla med filter och bevakningar, anonymiserad uppdragsvy, offertformulär (fast pris per månad, totalpris eller timpris), spärr vid fem aktiva offerter, egna offerter med meddelanden och tillbakadragning, profil- och notisinställningar samt demokrediter eller fri offertering kopplat till `/priser#marknadsplats`.
- **Integration:** headerns *Beskriv ditt uppdrag*, *Logga in (demo)* och notisklocka med räknare, startsidans kategoriväljare, fyrstegsguide, kategorikort, demosiffror och senaste omdömen, omdömen och *Begär offert från denna byrå* på profiler, offert-CTA på ortsidor och i sökningen samt kontextuell CTA i varje kunskapsbanksartikel.
- **Mer för köpare och byråer:** spara byråer med hjärtat och be om offert direkt från *Mina uppdrag*, förläng uppdrag med 14 dagar (högst två gånger), skriv ut jämförelsen, offerter som passerat giltighetsdatum kan inte accepteras, byråer kan utgå från sin senaste offert och deras lokala profiländringar syns på profilen.
- **Integritet:** köparens kontaktuppgifter visas för en byrå först när dess offert har accepterats. Demodata kan återställas och all lokal data raderas från *Mina uppdrag* och integritetspolicyn.

### Priskalkylator

- Indikativt månads- och årspris baserat på underlagsvolym, löner, momsintervall, bolagsform och tillval.
- Begränsar och normaliserar felaktiga inmatningar.
- Prisresultatet är en transparent lokal modell, inte ett verkligt erbjudande.

### Verktyg

- Headerns utfällbara meny **Verktyg** länkar till fem lokala, tvåspråkiga kalkylatorer.
- Momskalkylator för 25, 12 och 6 procent, både framåt och baklänges.
- Milersättningskalkylator med 2026 års schabloner för egen bil, förmånsbil och motorcykel.
- Representationskalkylator för fika, måltider, event och gåvor med uppdelning av kostnad och moms.
- Jämförelse mellan lön, utdelning och en uppskattad optimal kombination.
- Utdelningskalkylator med grundbelopp, sparat utrymme, löneunderlag, omkostnadsbelopp och utdelningsbara medel.
- Alla beräkningar görs lokalt i webbläsaren. Resultaten är uppskattningar och inte skatte- eller redovisningsrådgivning.

### Kunskapsbanken

- 881 artiklar: de ursprungliga 786 artiklarna samt 95 nya artiklar från `Lumion_bokforingstips_utan_forfattaruppgifter.docx`.
- Ytterligare 27 befintliga artiklar har kompletterats med relevant material från Lumion-dokumentet.
- Länkar i Word-underlagen har utelämnats; inga externa artikellänkar lagras eller visas.
- Bokföringstabeller och dokumentbilder följer respektive artikel i ursprunglig ordning.
- Sökning, successiv visning och en sticky sidomeny med kategorier, underkategorier och artikelantal.
- Varje artikel har en egen route och ingår i webbplatsens sitemap.

### Övrigt

- Responsiv header, mobilmeny och footer med en tillgänglig språkväxlare.
- FAQ-accordion, cookieinställning och juridiska informationssidor.
- Metadata, canonical URL:er för dynamiska sidor, `robots.txt` och `sitemap.xml`.
- Tillgänglighetsdetaljer som skip link, tydliga focus states och semantiska formulärkontroller.

## Svenska och engelska

Webbplatsens gränssnitt, formulär, felmeddelanden, sökfilter, byrå- och stadsdata, metadata samt hela Kunskapsbanken finns på svenska och engelska. Den svenska artikeldatan återges ordagrant enligt Word-filen och den engelska datan ligger som en separat lokal översättning. Språkvalet görs med jordglobssymbolen i headern, direkt efter knappen **Få gratis offert**. Menyn erbjuder **Svenska** och **English**, visar aktivt språk och kan användas med både mus och tangentbord.

Språken använder samma rutter. Det skapas alltså inga separata `/sv`- eller `/en`-adresser. Användaren kan därmed byta språk utan att lämna den aktuella sidan, förlora query-parametrar eller starta om ett pågående lokalt flöde.

### Så fungerar språkvalet

1. `LanguageProvider` håller det aktiva språket i klienten och gör `locale` samt översättningsfunktionen `t(svenska, engelska)` tillgängliga för interaktiva komponenter.
2. När ett språk väljs uppdateras sidans `lang`-attribut och valet sparas i den nödvändiga förstapartscookien `bokforingsmatchen-language`.
3. Cookien gäller för hela webbplatsen i ett år (`Path=/`, `Max-Age=31536000`, `SameSite=Lax`; `Secure` används över HTTPS).
4. En serveruppdatering hämtar samma route igen. Serverkomponenter läser cookien, så innehåll, metadata och dokumentets `<html lang>` återges på valt språk redan vid serverrendering.

Om cookien saknas eller innehåller ett okänt värde används svenska. Språkvalet är en nödvändig funktionscookie och används inte för analys, marknadsföring eller profilering.

### Innehållstäckning

- Alla gemensamma UI-komponenter och samtliga statiska och dynamiska sidor har svenska och engelska texter.
- Kunskapsbankens rubriker, ingresser, stycken, listor och tabelltexter finns på svenska och engelska. Slugs, kategorier, bilder och blockstruktur är gemensamma mellan språken.
- Fiktiva byråer, tjänster, ortspresentationer och vanliga frågor lokaliseras utan att namn, ID:n, kontaktuppgifter eller URL-slugs ändras.

### Testa språkväxlingen manuellt

1. Starta webbplatsen med `npm run dev` och öppna [http://localhost:3000](http://localhost:3000).
2. Tryck på jordglobssymbolen i headern och välj **English**. Kontrollera att sidinnehåll, navigation och formulärtexter växlar utan att URL:en ändras.
3. Navigera till `/kunskapsbanken`, sök efter en engelsk artikel och öppna den. Rubrik, artikeltext och tabellrubriker ska vara engelska.
4. Ladda om sidan eller stäng och öppna fliken. Engelska ska vara kvar tack vare `bokforingsmatchen-language`.
5. Välj **Svenska** igen och verifiera samma flöde i desktop- och mobilmenyn.

För att testa förstahandsbeteendet på nytt kan språk-cookien tas bort i webbläsarens utvecklarverktyg. Webbplatsen ska då återgå till svenska vid nästa fullständiga sidladdning.

## Kunskapsbanken

Kunskapsbanken innehåller 881 artiklar. Grundmaterialet med 786 artiklar kommer från `Bokforingstips_omskrivna_artiklar.docx`. En jämförelse med `Lumion_bokforingstips_utan_forfattaruppgifter.docx` gav 95 nya artiklar och meningsfulla kompletteringar i 27 befintliga artiklar. Rubriker, stycken, mellanrubriker, listor och tabeller bevaras strukturerat, medan länkar i Word-underlagen hoppas över. Samtliga artiklar finns som kompletta lokala svenska och engelska versioner med gemensamma slugs och identisk blockstruktur.

Mer information om route-täckningen finns i [docs/route-manifest.md](docs/route-manifest.md).

## Rutter

| Route | Syfte |
| --- | --- |
| `/` | Startsida med kategoriväljare, så fungerar det, tjänster, uppdragstyper, byråurval, omdömen och FAQ |
| `/sok-byra` | Sök och filtrera lokala demo-byråer |
| `/fa-offert` | Offertflödet som skapar ett uppdrag på marknadsplatsen |
| `/uppdrag` | Översikt över alla uppdragstyper |
| `/uppdrag/[kategori]` | Kategorisida med innehåll, prisexempel och FAQ (10 kategorier) |
| `/uppdrag/[kategori]/[city]` | Kategori per ort (150 sidor) |
| `/mina-uppdrag` | Köparens uppdrag (noindex) |
| `/mina-uppdrag/[id]` | Offertjämförelse, meddelanden, accept, avslut och omdöme (noindex) |
| `/logga-in` | Demoinloggning som köpare eller byrå (noindex) |
| `/for-byraer` | Så fungerar marknadsplatsen för byråer |
| `/byra/uppdrag` | Byråns uppdragstavla med filter och bevakningar (noindex) |
| `/byra/uppdrag/[id]` | Anonymiserat uppdrag och offertformulär (noindex) |
| `/byra/offerter` | Byråns offerter och meddelanden (noindex) |
| `/byra/profil` | Profil, bevakningar, notiser och plan (noindex) |
| `/priskalkylator` | Indikativ prisberäkning |
| `/verktyg` | Översikt över de fem ekonomiverktygen |
| `/verktyg/[slug]` | Moms, milersättning, representation, lön/utdelning och utdelningsutrymme |
| `/kunskapsbanken` | Sökbar artikelkatalog med kategori- och underkategorimeny |
| `/kunskapsbanken/[slug]` | Dynamisk sida för en importerad artikel |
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
data/                   Byrå-, orts-, artikel-, kategori- och gränssnittsdata
lib/                    Språkgrund, serverlocale, prisberäkning och lead-adapter
tests/                  Playwright-tester för kritiska användarflöden
docs/                   Route-manifest och projektdokumentation
```

Några centrala filer:

- `data/agencies.ts` – fiktiva byråprofiler
- `data/knowledge-articles.json` – samtliga importerade artikelblock och tabeller
- `data/knowledge-article-index.json` – lättviktsindex för sökning och filtrering
- `data/knowledge-articles.en.json` – kompletta engelska artikelblock och tabeller
- `data/knowledge-article-index.en.json` – engelskt sök- och filtreringsindex
- `data/knowledge-taxonomy.ts` – kategorier, underkategorier och lokaliserade namn
- `scripts/import-knowledge-docx.py` – reproducerbar import från Word-filen utan URL-rader
- `scripts/verify-knowledge-import.py` – ordagrann kontroll av rubriker, texter och tabellceller
- `scripts/translate-knowledge-articles.py` – reproducerbar lokal svensk–engelsk översättning
- `scripts/verify-knowledge-locales.py` – strukturkontroll mellan båda språkversionerna
- `scripts/compare-lumion-knowledge.ps1` – jämförelse mellan Lumion-dokumentet och Kunskapsbanken
- `scripts/import-lumion-knowledge.ps1` – reproducerbar import av 95 nya artiklar och 27 kompletteringar
- `data/localization.ts` – engelska varianter av tjänster, byrådata, orter, FAQ och kategorinamn
- `lib/i18n.ts` – locale-typ, cookieinställning och gemensam översättningsfunktion
- `lib/i18n-server.ts` – serverläsning av språk-cookien för SSR och metadata
- `components/LanguageProvider.tsx` – klientstate, cookie-skrivning och uppdatering av aktiv route
- `components/Header.tsx` – jordglobsknapp och tillgänglig språkvalsmeny
- `lib/calculator.ts` – den deterministiska prisberäkningsmodellen
- `lib/leads.ts` – lokal adapter för offertförfrågningar
- `data/marketplace-categories.ts` – uppdragstyper, följdfrågor, prisexempel och FAQ
- `data/marketplace-options.ts` – tvåspråkiga svarsalternativ och statusnamn
- `lib/marketplace/types.ts` – domänmodellen (Job, Quote, Message, Review, AgencyAccount)
- `lib/marketplace/logic.ts` – rena regler: statusövergångar, offertspärr, årskostnad, sortering och filter
- `lib/marketplace/store.ts` – asynkront datalager ovanpå `localStorage`, migrering och demohjälpare
- `lib/marketplace/seed.ts` – deterministisk demodata
- `lib/marketplace/session.ts` – demoinloggning som köpare eller byrå
- `components/marketplace/` – köpar-, byrå- och integrationskomponenter
- `scripts/capture-marketplace-screenshots.mjs` – skärmdumpar och layoutkontroll för marknadsplatsen
- `tests/critical-flows.spec.ts` – regressionsflöden i desktop- och mobilvy
- `tests/marketplace.spec.ts` – marknadsplatsens flöden för köpare och byrå
- `tests/marketplace-logic.spec.ts` – enhetstester av marknadsplatsens regler

### Byta till en riktig backend

Alla komponenter går via de asynkrona funktionerna i `lib/marketplace/store.ts` (`listJobs`, `createJob`, `createQuote`, `acceptQuote`, `sendMessage`, `createReview` med flera). För att använda en server:

1. Behåll funktionernas signaturer och ersätt kroppen med anrop till ett API, t.ex. `fetch("/api/jobs")`. Kasta `MarketplaceError` med samma felkoder så att gränssnittets felmeddelanden fortsätter att fungera.
2. Flytta reglerna i `lib/marketplace/logic.ts` till servern oförändrade – modulen är ren och har inga webbläsarberoenden – så att spärren på fem offerter, statusövergångar och dold kontaktinformation kontrolleras där.
3. Ersätt `lib/marketplace/session.ts` med riktig autentisering och låt servern avgöra roll och byrå.
4. Ersätt `subscribe` med en realtidskanal eller polling. Gränssnittet laddar om data när prenumerationen meddelar en ändring.
5. Migrera befintliga `localStorage`-data genom att läsa `bokforingsmatchen-marketplace` en gång och skicka uppdragen till servern.

## Data och integritet

Projektet är en lokal demo och har inga konfigurerade externa tjänster eller miljövariabler.

- Formulärdata lämnar inte webbläsaren.
- Inskickade demo-leads och intresseanmälningar sparas i lokal webbläsarlagring när den är tillgänglig.
- Marknadsplatsen sparar uppdrag, offerter, meddelanden, omdömen och byråinställningar under `bokforingsmatchen-marketplace`, demorollen under `bokforingsmatchen-session` och formulärutkast under `bokforingsmatchen-quote-draft` och sparade byråer under `bokforingsmatchen-shortlist`. Bifogade filer sparas aldrig, bara filnamnen.
- Äldre förfrågningar i `bokforingsmatchen-leads` migreras till uppdrag en gång. Nyckeln lämnas orörd och nya förfrågningar skrivs fortfarande dit. Migrerade poster noteras i `bokforingsmatchen-leads-migrated`.
- *Återställ demodata* tar bort egna uppdrag och återskapar demodatan. *Radera all lokal data* tar bort alla `bokforingsmatchen-`-nycklar men lämnar språkcookien.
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
- svensk och engelsk navigation i Kunskapsbanken
- kategorifilter, underkategorier, artikelsökning, artikelroute och tabellåtergivning
- köpare skapar ett uppdrag via en kategorisida, ser bekräftelsen och hittar uppdraget i *Mina uppdrag*
- byrå loggar in, lämnar offert och nästa byrå möter spärren vid fem offerter
- köpare jämför, skriver till en byrå, accepterar, ser övriga avböjda, slutför och lämnar omdöme som visas på profilen
- migrering av äldre förfrågningar, återställning och radering av lokal data
- språkbyte på marknadsplatsens sidor med bevarad URL och state
- enhetstester av statusövergångar, offertspärr, årskostnad, sortering, filter och seed

Om skalet har `NODE_ENV=production` startar inte `next dev`. Kör då testerna med `env -u NODE_ENV npm test`.

Skärmdumpar av marknadsplatsen på svenska och engelska i desktop- och mobilvy finns i `visuals/marketplace/`. De kan tas om med `node scripts/capture-marketplace-screenshots.mjs` mot en körande utvecklingsserver.
