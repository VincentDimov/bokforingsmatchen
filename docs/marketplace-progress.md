# Offertmarknadsplats – framdrift

Arbetsbranch: `feature/offertmarknadsplats`

## Utgångsläge (fas 0)

- `npm run typecheck` och `npm run build` var gröna.
- `npm test`: 20 av 22 gröna. Språktestet letade efter en äldre engelsk artikeltitel
  ("Book VAT report …") medan den engelska datan heter "Accounting for VAT report …".
  Rättat i en egen commit utan att försvaga påståendena.
- Miljönotering: om skalet har `NODE_ENV=production` kraschar `next dev` (CSS-loadern
  laddas inte). Kör testerna med `NODE_ENV` borttagen, t.ex. `env -u NODE_ENV npm test`.

## Plan och checklista

- [x] Fas 1 – Datalager och domän (`lib/marketplace/*`, seed, session, migrering, tjänstekatalog)
- [x] Fas 2 – Köparflödet (`/fa-offert` utökat, `/uppdrag`, `/uppdrag/[kategori]`, `/uppdrag/[kategori]/[city]`)
- [x] Fas 3 – Köparens konto (`/mina-uppdrag`, `/mina-uppdrag/[id]`)
- [x] Fas 4 – Byråsidan (`/for-byraer`, `/byra/uppdrag`, `/byra/uppdrag/[id]`, `/byra/offerter`, `/byra/profil`, `/priser#marknadsplats`)
- [x] Fas 5 – Integration (header, startsida, profiler, stadssidor, sök, kunskapsbank, notiser)
- [x] Fas 6 – SEO, juridik, tillgänglighet
- [x] Fas 7 – Tester
- [x] Fas 8 – Skärmdumpar och dokumentation

## Resultat

- `npm run typecheck` och `npm run build` gröna.
- `npm test`: 54 av 54 gröna (desktop-Chromium och iPhone 13): 22 befintliga regressionstester,
  12 nya marknadsplatsflöden och 20 enhetstester av reglerna.
- 36 skärmdumpar i `visuals/marketplace/` (9 vyer × desktop/mobil × svenska/engelska).
  Skriptet `scripts/capture-marketplace-screenshots.mjs` kontrollerar samtidigt att ingen sida
  har horisontell scroll vid 375 px, att varje sida har exakt en `h1` och att alla formulärfält
  har en etikett. Inga fel hittades.

## Fynd vid granskningen av skärmdumparna (åtgärdade)

- Engelska headern blev för bred vid 1 121–1 440 px och nådde ordmärket. Kontolänken är nu
  en ikonknapp med tillgängligt namn, navigationen har mindre mellanrum och den engelska
  headern växlar till menyknappen under 1 240 px.
- Ankaret `#omdomen` hamnade under den klistrade headern – `scroll-margin-top` tillagt.
- Byråvyns räknare skrev "1 offerter av 5"; nu "1 av 5 offerter" som på köparsidan.
- Verktygsmenyn täckte startsidans rubrik efter att headern fått fler knappar; menyn är smalare.

## Vidareutveckling

- Utgångna offerter kan inte accepteras; köparen kan förlänga uppdrag (14 dagar, högst två gånger).
- Utskrift av offertjämförelsen.
- Byråer kan fylla offertformuläret från sin senaste offert.
- Lokala profiländringar syns på den publika profilen.
- Sparade byråer (hjärta på kort och profiler) med direkt offertförfrågan i *Mina uppdrag*.
- `npm test`: 62 av 62 gröna.

## Kända begränsningar

- All data finns i en webbläsare. Köpare och byrå delar samma lagring, så demon visar båda
  rollerna på samma enhet; inget synkas mellan enheter.
- Demoinloggningen har inga lösenord och skyddar ingenting.
- Krediter och abonnemang är illustrativa; ingen betalning sker.
- Bifogade filer sparas inte, bara filnamnen.
- Byråns lokala profiländringar av slogan och beskrivning visas på den publika profilen först efter
  att sidan laddats i webbläsaren; servern och sökmotorer ser originaltexten.
- Ingen e-post eller push skickas; notiser är en räknare i headern.
