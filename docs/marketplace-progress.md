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

- [ ] Fas 1 – Datalager och domän (`lib/marketplace/*`, seed, session, migrering, tjänstekatalog)
- [ ] Fas 2 – Köparflödet (`/fa-offert` utökat, `/uppdrag`, `/uppdrag/[kategori]`, `/uppdrag/[kategori]/[city]`)
- [ ] Fas 3 – Köparens konto (`/mina-uppdrag`, `/mina-uppdrag/[id]`)
- [ ] Fas 4 – Byråsidan (`/for-byraer`, `/byra/uppdrag`, `/byra/uppdrag/[id]`, `/byra/offerter`, `/byra/profil`)
- [ ] Fas 5 – Integration (header, startsida, profiler, stadssidor, sök, kunskapsbank, notiser)
- [ ] Fas 6 – SEO, juridik, tillgänglighet
- [ ] Fas 7 – Tester
- [ ] Fas 8 – Skärmdumpar och dokumentation
