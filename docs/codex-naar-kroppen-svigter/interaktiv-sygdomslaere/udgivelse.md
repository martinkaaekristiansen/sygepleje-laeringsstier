# Kvalitetssikring og udgivelse

Udviklingsbranchen er `naar-kroppen-svigter-interaktiv-sygdomslaere`. Arbejdet tager udgangspunkt i main på [3f44f8967b4ee982b14f0f775266fae9352cde6d](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/3f44f8967b4ee982b14f0f775266fae9352cde6d). Oprindelige missioner og bogmærker kan stadig bruges. [Om forløbene og læringsmålene](README.md)

## Ændringer

- De fire patienter åbner med portræt, case og opgave. Den tidligere styrede rute er fortsat tilgængelig via værktøjsmenuen. De nye forløb giver fri adgang til modellerne og en særskilt test med individuel feedback, rettelser og repetition.
- De fire hovedmodeller har en tilstandsskyder. Beslægtede visninger viser knæet i bevægelse, ledhinden ved leddegigt og nervens forbindelse til benet. Inger kan sammenligne normal og forandret knogle under samme illustrative belastning.
- Fire procesvisualiseringer har tilsammen 14 tilstande. Inger kan koble fire af dem til 11 knoglefaktorer. De øvrige forløb har tilsammen 18 faktorer om knæ, leddegigt og diskus. Søvn, stress og sammensatte mekanismer er forklaret uden mekaniske vægte eller numeriske risikotal.
- Der er 36 nye visuelle motiver. Det omfatter otte rum og miljøer, tyve genstande og hjælpemidler samt otte billeddiagnostiske illustrationer. De sidste otte bruges i ni undervisningseksempler. Eksemplerne er syntetiske, og DXA-værdierne er illustrative måleresultater.
- I Ingers bolig kan 37 genstande og forhold ændres. Førbilledet kan vises ved siden af det ændrede rum. Markering af sengehøjde viser, hvor en individuel justering kan afprøves. Den tegner ingen ny seng.
- Testene har 40 spørgsmål og 160 forskellige tilbagemeldinger. Resultatet skelner mellem førsteforsøg og senere rettelser. Der er ingen beståelsesgrænse.
- Ingers brud er konsekvent på højre side. DXA-eksemplerne bruger den modsatte hofte. Thomas’ faresignaler kræver akut lægelig vurdering med det samme. Forklaringer, referencer og facit er samlet særskilt. [Faglige kilder](kilder.md) · [Facit](underviserfacit.md)

## Test og tilgængelighed

| Kontrol | Resultat |
|---|---|
| Node | 378 tests bestået, inklusive databevaring, lokal lagring og individuel feedback. |
| Chromium | Fire nye forløb fra patient til resultat. Alle svarmuligheder, boligændringer, tastatur, touch, genoptagelse og tilbagefunktion afprøvet. Også 84 eksisterende aktiviteter, fire tidligere missioner og 12 tværgående cases. |
| WebKit | Fire fokuserede gennemgange ved 390 px med skyder, sammenligning og svarfeedback. Lokal WPE-udgave. |
| Firefox | Miljøets Firefox kunne ikke køre testen stabilt. Browserloggen viser fejl i sandkassen (skrivebeskyttet UID-mapping) og grafiklaget. |
| Layout | 200 visninger ved bredder fra 320 til 1920 px, i høj- og bredformat. Ingen vandret overflow. |
| Tilgængelighed | Ved 320 px kørt axe på ti centrale visninger ved 100 og 200 % tekststørrelse uden rapporterede fund. Kontroller, alternativ genstandsliste og test afprøvet med tastatur. Reduced motion blev afprøvet. |
| Build | Produktionsbuild med Pages-understi, billedgalleri, lokale moduler og WebP. |

I første GitHub-kørsel kunne boligtesten vælge en genstand før skiftet til næste rum. Testen venter nu på det aktive rum, før den betjener en markering. Alle efterfølgende obligatoriske kontroller blev gennemført på den rettede revision. Berøringskontrol af alle fire skydere og tests samt en genoptagelsestest med to åbne browserfaner blev også gennemført.

I første visuelle iteration viste mobilbillederne en konflikt mellem spillets overskrifter og webstedets fælles headerstile. Overskriftens bredde og placering blev rettet og afprøvet ved 390 og 1440 px. Næste gennemgang med 320 px og 200 % tekst viste behov for kortere ombrydning i knoglevippen og tydeligere markeringer. Begge dele blev rettet og kontrolleret igen. Ekstra gennemgang af vævsbillederne førte til særskilte signalspor og vævsmarkeringer ved dannelse, nedbrydning og mineralisering. [Skærmbilleder af den nye version](galleri.html)

Browsergennemgangen er automatiseret. Brugertest med sygeplejestuderende, manuel skærmlæsertest og klinisk fagfællebedømmelse indgik ikke. Anatomimodellerne viser kvalitative eksempler. Markeringer og T-scores er lavet til undervisning.

## Performance

Fem kolde indlæsninger pr. side i Chromium via en lokal produktionsbuild. Median fra navigation til synlig kursusoverskrift. Data omfatter de indlæste ressourcer til hele webstedet på den pågældende side, målt af browseren før netværkskomprimering på en ekstern server.

| Visning | Mobil 390 px | Desktop 1440 px |
|---|---:|---:|
| Mød Inger | 284 ms · 638 kB | 219 ms · 638 kB |
| Celler og væv | 213 ms · 650 kB | 218 ms · 650 kB |
| Faldforebyggelse | 220 ms · 658 kB | 210 ms · 678 kB |

Øvrige patienters kursusdata og billeder fra de andre rum blev ikke hentet ved de målte visninger. Tallene er lokale og siger ikke, hvordan en mobilforbindelse vil opføre sig. Illustrationerne leveres fra samme websted. Der er ingen eksterne billedkald, nye afhængigheder eller løbende driftstjenester.

## Udgivelse

Offentlig udgivelse verificeret 2026-12-16 10:12 UTC. Browseren gennemførte alle fire patientforløb, den tidligere tværgående kliniske udfordring og kontroller af de eksisterende spil på både mobil og desktop. Medicinregning og Dødelig dosis blev også åbnet og afprøvet. Galleriet indlæste alle 41 billeder. Den offentlige produktionsbuild og patientmodulerne matchede de lokalt byggede filer.

Under første Pages-kørsel ramte en eksisterende 3D-browsertest for Blodcellens rejse tidsgrænsen. Genkørslen på samme mergecommit bestod. Udgivelsen afventede den ordinære godkendelse af alle kontroller. Den første offentlige browsergennemgang ramte tidsgrænsen ved patientoversigten lige efter deploy. Genkørslen gennemførte alle forløb på samme build.

| Udgivelsestrin | Resultat |
|---|---|
| Implementering | [4a269d9efa7a](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/4a269d9efa7a1768379094e1e78c52ddf3fcdcf7) |
| Seneste udviklingscommit | [0ed9a15b443a](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/0ed9a15b443aedd6d59faa82b25945a551a0d138) |
| Pull request | [#27](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/pull/27) |
| Merge til main | [33f7002220b9](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/33f7002220b99a49477265021f46820345080c3e) |
| GitHub Actions før merge | 27 beståede jobs, inklusive fuld regression og den obligatoriske gate. [Kørsel](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/49765515765) |
| GitHub Pages | 29 beståede jobs, inklusive regressionskontrol og deploy. [Kørsel](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/49768142577) |

- [Åbn spillet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/naar-kroppen-svigter/oversigt)
- [Se billedgalleriet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/interaktiv-sygdomslaere/)
- [Underviserfacit](underviserfacit.md)
