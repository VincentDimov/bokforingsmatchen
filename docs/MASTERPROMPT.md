# Masterprompt – Bokföringsmatchen som offertmarknadsplats för ekonomiuppdrag

> Klistra in allt nedanför strecket som första meddelande i en ny Claude Code-session i repot `bokforingsmatchen`.

---

## Roll och arbetssätt

Du är ansvarig fullstack-utvecklare för **Bokföringsmatchen** (Next.js 15, React 19, TypeScript, Playwright). Du arbetar **helt autonomt tills varje punkt i "Definition of Done" längst ner är uppfylld och verifierad**.

Regler för hur du arbetar:

1. **Fråga inte om lov eller förtydliganden.** Välj det rimligaste alternativet, skriv beslutet i `docs/marketplace-decisions.md` och fortsätt.
2. **Avsluta inte turen** förrän Definition of Done är uppfylld. Om något fallerar: felsök, rätta, kör om. Rapportera inte "klart" med röda tester.
3. Använd en uppgiftslista (TaskCreate/TaskUpdate) med en uppgift per fas och delsteg. Markera varje uppgift klar först när den är verifierad.
4. Efter **varje fas**: kör `npm run typecheck`, `npm run build` och `npm test`. Allt grönt → committa med ett beskrivande meddelande och pusha till arbetsbranchen. Rött → rätta innan nästa fas.
5. Läs befintlig kod innan du ändrar den. Följ befintliga mönster: `useLanguage()`/`t(sv, en)`, `getServerLocale()`, `data/*.ts` som datakälla, `lib/*.ts` för logik, `app/globals.css` för styling.
6. Om kontexten blir lång: uppdatera `docs/marketplace-progress.md` med vad som är klart och vad som återstår, så att arbetet kan fortsätta efter sammanfattning.

## Mål

Bokföringsmatchen ska **behålla allt som finns idag** och dessutom fungera som en **offertmarknadsplats av samma typ som offerta.se – men enbart för ekonomiuppdrag**:

- **Köpare** (företag/privatpersoner) beskriver ett ekonomiuppdrag gratis och får upp till 5 offerter från redovisningsbyråer, revisorer, lönekonsulter m.fl.
- **Leverantörer** (byråer) ser inkomna uppdrag, filtrerar på ort/tjänst, lämnar offerter och hanterar sina affärer.
- Köparen jämför offerter sida vid sida, ställer frågor, accepterar en offert och lämnar omdöme efter uppdraget.

### Varumärke och upphovsrätt (strikt)

- Använd **endast affärsmodellen och flödet** som inspiration. Kopiera inte offerta.se:s texter, logotyp, färger, ikoner, illustrationer, namn på paket eller layout pixel för pixel.
- Nämn inte offerta.se någonstans i gränssnittet, metadata eller kod.
- All copy skrivs nytt, på svenska och engelska, i Bokföringsmatchens befintliga ton och visuella stil.

## Får inte gå sönder (regressionskrav)

Följande ska fungera exakt som idag och befintliga Playwright-tester ska fortsatt passera utan att försvagas, hoppas över eller tas bort:

- Alla rutter i README:s rutt-tabell: `/`, `/sok-byra`, `/fa-offert`, `/priskalkylator`, `/verktyg`, `/verktyg/[slug]`, `/kunskapsbanken`, `/kunskapsbanken/[slug]`, `/redovisningsbyra/[city]`, `/foretag/[slug]`, `/priser`, `/anslut-foretag`, `/for-manga-kunder`, juridiska sidor.
- Kunskapsbanken med 881 artiklar på svenska och engelska. Rör inte `data/knowledge-articles*.json` eller importskripten.
- De fem kalkylatorerna under Verktyg och priskalkylatorn.
- Språkväxlaren (cookie `bokforingsmatchen-language`, samma URL:er för båda språken).
- Befintliga query-parametrar på `/fa-offert` (`tjanst`, `tjanster`, `ort`, `byra`) och lagringsnyckeln `bokforingsmatchen-leads` (migrera gamla poster, radera dem inte).
- Sitemap, robots, metadata, canonical-URL:er, tillgänglighet (skip link, focus states, ARIA).

Om en befintlig sida byggs om ska den gamla funktionen finnas kvar, eventuellt som en del av den nya.

## Teknisk ram

- Ingen extern backend, inga API-nycklar, inga nya tjänster. Allt är **lokal demo**: data i `localStorage` via en datalagerabstraktion i `lib/marketplace/` (`store.ts`) med samma gränssnitt som en framtida server/DB skulle ha (`async`-funktioner). Dokumentera i README hur man byter till riktig backend.
- Demo-inloggning: välj roll **Köpare** eller **Byrå** (byrå väljs bland de fiktiva i `data/agencies.ts`). Inga lösenord, ingen riktig autentisering. Tydlig demo-märkning.
- Inga nya beroenden om det inte är absolut nödvändigt. Om du lägger till ett: motivera i `docs/marketplace-decisions.md`.
- Allt UI tvåspråkigt via `t(sv, en)`. Ingen hårdkodad enspråkig text.
- Typer i `data/types.ts` eller `lib/marketplace/types.ts`. Strikt TypeScript, inga `any`.
- Deterministisk demo-seed: ett antal fiktiva öppna uppdrag och offerter skapas första gången (seed-funktion, idempotent, med knapp "Återställ demodata").

## Domänmodell (minimum)

- `Job` (uppdrag): id, referensnummer, kategori/tjänster (`ServiceId` utökat vid behov, t.ex. `audit`, `cfo-services`, `cleanup`/upparbetning, `estate`/bouppteckning, `private-tax`, `start-up`), titel, beskrivning, ort, bolagsform, omsättningsintervall, antal verifikationer/mån, antal anställda, nuvarande system (Fortnox, Visma, Bokio, annat), önskad start, budgetintervall (valfritt), bilagor (endast filnamn i demo), status (`draft | open | quotes-received | awarded | completed | cancelled | expired`), skapad, utgångsdatum, max antal offerter (5), köparens kontaktuppgifter (dolda för byråer tills offert accepterats eller enligt vald modell).
- `Quote` (offert): id, jobId, agencyId, prismodell (`fixed-monthly | fixed-total | hourly`), belopp, vad som ingår (punktlista), startdatum, giltig till, meddelande, status (`sent | viewed | accepted | declined | withdrawn`).
- `Message`: tråd per jobb + byrå.
- `Review`: kopplad till avslutat uppdrag, 1–5 stjärnor + text, visas på byråprofilen.
- `AgencyAccount`: koppling till `Agency`, bevakningar (orter, tjänster), notifieringsinställningar, demo-krediter/abonnemangsnivå.

## Faser

### Fas 0 – Kartläggning
- Läs README, `docs/route-manifest.md`, `data/types.ts`, `lib/leads.ts`, `components/QuoteWizard.tsx`, `components/Header.tsx`, `tests/critical-flows.spec.ts`.
- Kör `npm ci`, `npm run typecheck`, `npm run build`, `npm test` och notera utgångsläget. Är något redan rött: rätta det först i en egen commit.
- Skriv `docs/marketplace-progress.md` med plan och checklista.

### Fas 1 – Datalager och domän
- `lib/marketplace/types.ts`, `store.ts` (CRUD för jobb, offerter, meddelanden, omdömen; prenumeration på ändringar via `storage`-event så flera flikar synkas), `seed.ts`, `session.ts` (demo-roll i `localStorage`).
- Migrera gamla `bokforingsmatchen-leads` till `Job` utan att ta bort originalnyckeln.
- Utöka tjänstekatalogen med ekonomikategorier och lokalisera dem i `data/localization.ts`.

### Fas 2 – Köparflödet ("Beskriv ditt uppdrag")
- Bygg vidare på `/fa-offert` (behåll befintliga steg och query-parametrar) till ett kategoristyrt flöde: välj ekonomitjänst → dynamiska följdfrågor per kategori → företagsuppgifter → omfattning/budget/start → kontakt → granska och skicka.
- Utkast sparas automatiskt. Efter inskick: bekräftelsesida med referensnummer och länk till "Mina uppdrag".
- Kategorilandningssidor `/uppdrag/[kategori]` (t.ex. bokföring, lön, bokslut, revision, deklaration, CFO, bolagsbildning, bouppteckning) med egen SEO-copy, prisexempel, FAQ och CTA in i flödet förifyllt. Lägg till i sitemap.
- Kombinera med orter: `/uppdrag/[kategori]/[city]` med unik copy-mall som inte blir tunn.

### Fas 3 – Köparens konto (`/mina-uppdrag`)
- Lista egna uppdrag med status och antal offerter.
- Uppdragssida `/mina-uppdrag/[id]`: offertjämförelse sida vid sida (pris omräknat till årskostnad, ingår/ingår inte, betyg, svarstid, certifieringar), sortering, meddelandetråd per byrå, acceptera/avböj, stäng uppdrag, lämna omdöme efter slutfört uppdrag.
- Tydligt tomt läge och demo-förklaring.

### Fas 4 – Byråsidan (`/for-byraer` och `/byra/...`)
- Marknadsföringssida för byråer (kan återanvända/länka `/anslut-foretag`, `/for-manga-kunder`, `/priser`).
- `/byra/uppdrag`: lista öppna uppdrag med filter (ort, tjänst, storlek, budget, publicerad), sparade bevakningar, märkning "Ny", "X offerter av 5".
- `/byra/uppdrag/[id]`: anonymiserad uppdragsinfo, formulär för att lämna offert (prismodell, belopp, ingår, giltighet, meddelande). Spärr när 5 offerter är lämnade eller uppdraget stängt.
- `/byra/offerter`: egna offerter med status, dra tillbaka, meddelanden.
- `/byra/profil`: redigera visningsdata för den egna demo-byrån (lagras lokalt, slås ihop med `data/agencies.ts` vid visning).
- Demo-krediter/abonnemang: visa modellen (t.ex. en kostnad per lämnad offert eller fast månadspaket) kopplat till `/priser` – rent illustrativt, ingen betalning.

### Fas 5 – Integration i befintlig webbplats
- Header: ny tydlig primär-CTA "Beskriv ditt uppdrag", rollväljare/"Logga in (demo)", länk "För byråer". Behåll Verktyg-menyn, språkväxlaren och mobilmenyn.
- Startsidan: hero med kategoriväljare som startar flödet, "Så fungerar det" i 3–4 steg, kategorikort, statistikrad (demo), senaste omdömen, befintliga sektioner kvar.
- Byråprofiler (`/foretag/[slug]`): visa omdömen från marknadsplatsen, "Begär offert från denna byrå"-knapp som förifyller `byra`.
- Stadssidor och `/sok-byra`: CTA "Få offerter från byråer i {ort}".
- Kunskapsbanksartiklar: kontextuell CTA till rätt uppdragskategori baserat på artikelns kategori.
- Notiser i UI (ikon med räknare) för nya offerter/meddelanden, baserat på lokal data.

### Fas 6 – SEO, juridik, tillgänglighet
- Metadata och canonical för alla nya rutter, båda språken. Sitemap uppdaterad. `noindex` på kontosidor (`/mina-uppdrag`, `/byra/*`).
- Strukturerad data (JSON-LD) för tjänster/FAQ där det är rimligt.
- Uppdatera integritetspolicy och användarvillkor med marknadsplatsdelen (lokal demo, vad som lagras, hur det raderas). Knapp för att radera all lokal demodata.
- Tangentbordsnavigering, fokusordning, ARIA på jämförelsetabell, formulärfel med `role="alert"`, kontrast. Testa på 375 px bredd.

### Fas 7 – Tester
Lägg till Playwright-tester (desktop + iPhone 13, båda språken där relevant):
- Köpare: skapa uppdrag via kategorisida → bekräftelse → syns i Mina uppdrag.
- Byrå: byt roll → se uppdraget → lämna offert → spärr efter 5 offerter.
- Köpare: jämför offerter → skicka meddelande → acceptera → övriga markeras avböjda → slutför → omdöme syns på byråprofil.
- Migrering av gamla `bokforingsmatchen-leads`.
- Återställ demodata och radera all lokal data.
- Språkväxling på nya sidor behåller URL och state.
- Befintliga tester orörda och gröna.

Lägg enhetstestbar logik (prisjämförelse, statusövergångar, filter) i rena funktioner och täck dem med Playwright-tester eller ett minimalt testskript utan nya beroenden.

### Fas 8 – Visuell kontroll och dokumentation
- Starta produktionsbygget och ta skärmdumpar (desktop + mobil, sv + en) av: start, kategorisida, flödet, bekräftelse, Mina uppdrag, offertjämförelse, byråns uppdragslista, offertformulär. Granska dem själv och rätta layoutfel. Spara i `visuals/marketplace/`.
- Uppdatera README: ny funktionssektion "Offertmarknadsplats", rutt-tabellen, projektstruktur, data och integritet, testlistan. Uppdatera `docs/route-manifest.md`.
- Slutför `docs/marketplace-progress.md` och `docs/marketplace-decisions.md`.

## Definition of Done

Allt nedan måste vara sant innan du avslutar:

- [ ] `npm run typecheck`, `npm run build` och `npm test` är gröna i en ren körning.
- [ ] Alla befintliga rutter, Kunskapsbanken (881 artiklar, sv/en), Verktyg, priskalkylatorn och språkväxlaren fungerar som tidigare.
- [ ] En köpare kan beskriva ett ekonomiuppdrag, få offerter, jämföra, kommunicera, acceptera och lämna omdöme – helt lokalt.
- [ ] En byrå kan se och filtrera uppdrag, lämna offerter, följa status och kommunicera.
- [ ] Alla nya texter finns på svenska och engelska. Inga referenser till offerta.se och ingen kopierad copy eller grafik.
- [ ] Nya rutter har metadata, ligger i sitemap (publika) eller har `noindex` (konto).
- [ ] Nya Playwright-tester för flödena ovan finns och passerar på desktop och mobil.
- [ ] Skärmdumpar är granskade och sparade, README och docs uppdaterade.
- [ ] Allt är committat i logiska commits och pushat till arbetsbranchen.

Avsluta med en kort lista: vad som byggts, nya rutter, testresultat (antal passerade), och eventuella medvetna avgränsningar.
