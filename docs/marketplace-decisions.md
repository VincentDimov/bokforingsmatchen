# Offertmarknadsplats – beslutslogg

Beslut som fattats utan att fråga, med motivering. Nyast sist inom varje avsnitt.

## Arkitektur

1. **En lagringsnyckel för marknadsplatsen.** Allt (uppdrag, offerter, meddelanden, omdömen,
   byråkonton) ligger i `localStorage["bokforingsmatchen-marketplace"]` som ett versionsmärkt
   JSON-objekt. Det ger atomära skrivningar och gör att `storage`-eventet synkar alla flikar
   med en enda lyssnare.
2. **Asynkront gränssnitt.** `lib/marketplace/store.ts` exponerar enbart `async`-funktioner
   (`listJobs`, `createQuote`, `acceptQuote` …) så att implementationen kan bytas mot
   `fetch`/server actions utan att UI:t ändras.
3. **Ren domänlogik separat.** Statusövergångar, årskostnad, sortering, filter och
   offertspärr ligger i `lib/marketplace/logic.ts` utan beroenden till webbläsaren, så att
   Playwright kan testa funktionerna direkt.
4. **Inga nya beroenden.** Allt byggs med Next.js, React och befintlig CSS.
5. **Sessionen** (`bokforingsmatchen-session`) innehåller bara roll och vald demobyrå.
   Köparen på enheten har alltid id `buyer-local`.

## Köparflöde

6. **Befintliga fyra steg behålls.** `/fa-offert` har kvar stegen Behov → Företag →
   Omfattning → Kontakt eftersom befintliga tester och länkar bygger på dem. Kategoristyrda
   följdfrågor visas i steg 1 när en tjänst väljs, budget/start/system i steg 3 och en
   granskningssammanfattning visas i sista steget före knappen *Skicka förfrågan*.
7. **Bekräftelsen visas på samma sida** (samma `data-testid="quote-success"`) men innehåller
   nu referensnummer och länk till *Mina uppdrag*.
8. **Bakåtkompatibla leads.** Inskick skrivs fortfarande till `bokforingsmatchen-leads`
   (samma format som tidigare, plus valfria nya fält). Samtidigt skapas ett `Job`.
   Migreringen läser gamla poster och skapar uppdrag av dem utan att ändra originalnyckeln.
   Vilka poster som redan migrerats sparas i `bokforingsmatchen-leads-migrated` så att
   "Återställ demodata" inte återimporterar dem.
9. **Utkast** sparas automatiskt i `bokforingsmatchen-quote-draft` och rensas vid inskick.

## Marknadsplatsregler

10. **Max fem aktiva offerter per uppdrag.** Tillbakadragna offerter räknas inte.
11. **En offert per byrå och uppdrag.**
12. **Köparens kontaktuppgifter döljs** för byråer tills byråns offert accepterats.
    Byrån ser ort, bolagsform, omfattning och beskrivning.
13. **Utgång.** Uppdrag är öppna i 30 dagar. Status `expired` beräknas när de läses i stället
    för att skrivas, så demon behöver inga bakgrundsjobb.
14. **Demokrediter.** Byråer har antingen *Per offert* (1 kredit per offert, startsaldo 10)
    eller *Fri offertering* (månadspaket). Ingen betalning sker; påfyllning är en knapp.

## Demodata

15. **Deterministisk seed.** Seed-innehållet är fast. Tidsstämplar räknas relativt till
    seed-tillfället så att uppdragen inte blir utgångna i demon.
16. **Seed-uppdragen tillhör fiktiva köpare.** *Mina uppdrag* börjar därför tomt med en
    tydlig förklaring och en knapp som skapar ett exempeluppdrag med tre offerter.
17. **Radera all lokal data** tar bort alla `localStorage`-nycklar som börjar med
    `bokforingsmatchen-`. Språkcookien är nödvändig och lämnas kvar.

## SEO

18. **Indexering.** Rotlayouten har redan `robots: noindex` för hela demon. Publika nya sidor
    följer samma mönster som befintliga sidor (canonical, metadata, sitemap). Kontosidor
    (`/mina-uppdrag`, `/byra/*`, `/logga-in`) får dessutom egen `noindex, nofollow` och
    ligger inte i sitemap.

## Integration (fas 5)

19. **Headerns CTA heter "Beskriv ditt uppdrag".** Länken "Få gratis offert →" finns kvar i
    startsidans så-fungerar-det-panel, så befintliga länkar och tester fortsätter att fungera.
20. **Konto och notiser i headern.** Gäster ser "Logga in (demo)". Inloggade ser en klocka med
    räknare som leder till *Mina uppdrag* eller byråkontot. Länken är en ikonknapp med
    tillgängligt namn ("Mina uppdrag, 4 nya händelser") för att headern ska rymmas på båda
    språken. Den engelska headern växlar till menyknappen under 1 240 px.
21. **Gäster rör inte datalagret.** Headern och startsidans omdömen läser inte och skriver inte
    marknadsplatsdata för besökare utan session. Startsidan visar seedens omdömen tills lokal
    data finns. Ett vanligt besök fyller alltså inte webbläsarens lagring.
22. **"Begär offert från denna byrå"** ersätter profilens "Be om offert" och leder till
    `/fa-offert?byra=<slug>`. Omdömen visas i en egen sektion `#omdomen` på profilen.
23. **Kontextuell CTA i artiklar** läggs sist i artikeln (syns även i mobil) och som en länk i
    sidomenyn. Uppdragstypen väljs från artikelns kategori och underkategori.
24. **Byrån väljer själv vad som ingår** i offerten. Inget förbockas eftersom uppdraget laddas
    asynkront och offerten ska spegla byråns faktiska åtagande. Typiska poster sorteras först.

## SEO och juridik (fas 6)

25. **`robots.txt` lämnas orörd.** Kontosidor stängs med `noindex` i metadata i stället för
    `Disallow`, så att sökmotorer kan läsa noindex-signalen.
26. **Integritetspolicyn och villkoren** har egna avsnitt `#marknadsplats`. Knapparna för
    återställning och radering finns både i *Mina uppdrag* och i integritetspolicyn.

## Tester (fas 7)

27. **Enhetstester i Playwright.** Inga nya beroenden: de rena reglerna testas i Playwright-
    runnern utan webbläsarsida, med seeden som testdata.
28. **Hydreringssäkra bekräftelser i testerna.** Knappar som öppnar en inline-bekräftelse
    klickas om tills bekräftelsen syns, eftersom ett klick före hydrering annars kan försvinna
    när många tester körs parallellt.

## Vidareutveckling

29. **Offertens giltighet gäller.** En väntande offert vars giltighetsdatum har passerat kan inte
    accepteras (kontrolleras både i gränssnittet och i datalagret, felkod `quote-expired`).
    Köparen kan fortfarande avböja den eller be om en ny via meddelanden.
30. **Förlängning.** Köparen kan förlänga ett öppet uppdrag med 14 dagar, högst två gånger. Ett
    utgånget uppdrag öppnas då igen med 14 dagar räknat från idag.
31. **Utskrift** använder webbläsarens utskrift och en print-stilmall som döljer navigation,
    knappar och meddelanden. Ingen PDF-generator behövs.
32. **Offertmall för byråer.** Byrån kan fylla formuläret från sin senaste offert på ett annat
    uppdrag. Datum fylls inte i från mallen eftersom de alltid ska vara aktuella.
33. **Lokala profiländringar syns på den publika profilen** efter hydrering, med en markering om
    att texten är ändrad i den här webbläsaren. Servern renderar fortfarande originaltexten.
34. **Sparade byråer** lagras som profil-slugs under `bokforingsmatchen-shortlist` (högst 12)
    och raderas med *Radera all lokal data*. Spara-knappen ligger bredvid kortlänken, inte i den,
    så att interaktiva element inte nästlas.
