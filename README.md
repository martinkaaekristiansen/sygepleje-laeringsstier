# Læringsstier

Dansk, mobilvenlig læringsapp til sygeplejestuderende. Appen fungerer uden login, AI-API, analyseværktøjer eller betalte tjenester. Progression, svar og refleksioner gemmes lokalt i browseren.

## Installér og brug offline

Åbn [Læringsstier](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/) og vælg **Installér app** på forsiden.

- **iPhone og iPad.** Åbn siden i Safari. Tryk på delingsikonet, vælg **Føj til hjemmeskærm**, slå **Åbn som webapp** til, hvis det vises, og tryk på **Tilføj**.
- **Android.** Åbn siden i Chrome, og vælg **Installér app**. Du kan også vælge **Installér app** eller **Føj til startskærm** i browsermenuen.
- **Windows og macOS.** Brug installationsikonet i adresselinjen eller menuen i Chrome eller Edge. I nyere Safari på Mac kan du bruge **Arkiv → Føj til Dock**.

Efter den første klargøring med internet virker forsiden, semesterfiltrene og kataloget offline. Vælg **Download til offlinebrug** på de aktiviteter, du vil tage med. Eksterne medier kræver internet. Under **Min læring → Offlineindhold og sikkerhedskopi** kan du fjerne downloads og flytte progression mellem browseren og appen via en sikkerhedskopi. Det er især relevant ved installation på iPhone og iPad.

[Arkitektur, build, test og rollback](docs/pwa-architecture.md)

## Fri udforskning på 4. semester

[**Kroppen indefra**](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/kroppen-indefra/udforsk) samler kredsløb, luftveje, urinveje og fordøjelse i 3D og VR. Gå begge veje, læs praksiseksempler og sammenlign rask anatomi med ti sygdomsvisninger. [Betjening og undervisningsforslag](docs/kroppen-indefra.md).

## Kig rundt i de fire 3D-rejser

Blodcellens rejse, Iltens rejse, Fordøjelsens vilde rejse og Kreatininets rejse har samme betjening. Træk i 3D-billedet med en finger eller musen. Du kan også bruge W, A, S og D. Dobbelttryk, dobbeltklik eller brug Home for at se frem igen.

Åbn spillet via HTTPS i en browser med WebXR og et kompatibelt headset. Start rejsen og tryk på brilleikonet **Start VR**. Se dig omkring ved at dreje hovedet. Peg på et svar og vælg det med controlleren eller håndsporing. Uden en tilsluttet controller eller håndsporing kan du holde markøren på svaret i knap to sekunder. Vælg **Afslut VR** for at fortsætte på skærmen.

## Indhold og funktioner

- **2. semester · Kreatininets rejse** ligger under Anatomi og fysiologi. Følg et molekyle fra blodplasmaet i en muskelkapillær gennem kredsløbet, nyrens filter og urinvejene til toilettet. [Rute, betjening og test](docs/kreatininets-rejse.md).

- **2. semester · [Hvad ser patienten?](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/hvad-ser-patienten/udforsk)** giver fri adgang til 13 illustrative synsforstyrrelser med kamera, virtuel patientstue eller VR. Bliv siddende under brug. [Betjening, kilder og fysisk afprøvning](docs/hvad-ser-patienten.md).

- **1. semester: Fordøjelsens vilde rejse – fra første bid til sidste skyl**: Spilversion 3.0: Start uden for ansigtet, direkte 3D-valg, kig rundt, kropskort, synlige fordøjelsessekreter, tre næringsstofrejser, kort absorption og separat afsluttende test. [Arkitektur, faglige afgrænsninger og test](docs/fordoejelsens-vilde-rejse.md).

- **Version 0.10.3:** “Fortsæt” åbner det senest besøgte trin. **Din repetition** samler aktuelle forkerte svar, opdaterede trin og kredsløbsøvelser med direkte links, som bevarer sværhedsgraden. Rettede svar forsvinder fra repetitionsoversigten.
- Semesterknapper viser, om der er indhold, og tomme semestre giver genveje til semestre med indhold. Ved manglende 3D-understøttelse kan brugeren åbne kredsløbsøvelser uden 3D. **Faglig status** nederst på siden beskriver den fortsat afventende manuelle godkendelse; denne version ændrer ikke facit eller registrerer en faglig godkendelse.

- Valg af semester 1–7. Forsiden åbner på 1. semester og husker derefter dit semester- og fagvalg på enheden.
- Fagfiltre viser kun fag med læringsstier på det valgte semester. En sti kan tilhøre flere fag.
- **1. semester: Blodcellens rejse** — et visuelt kredsløbsspil med tre sværhedsgrader, to liv, anatomiske kar og klapper, dynamisk lyd, kropskort, funfacts og lokalt gemte resultater. Rejsen fortsætter direkte til næste valg uden ekstra fortsæt-knapper. Lyden er valgfri og bruger original syntese uden eksterne lydfiler. [Afprøvning og anatomisk model](docs/blodcellens-rejse.md).
- **1. semester: Kan du finde vej gennem kredsløbet?** — rækkefølgekort og kontekstøvelser på tre niveauer, særskilte testresultater og målrettet repetition. [Aktiviteter og beståelsesgrænser](docs/circulation-and-chambers.md).
- **3. semester: Medicinhåndtering og farmakologi** — fire trin med i alt 20 spørgsmål fra det uploadede dokument. [Kilder og udvælgelse](docs/medicinhaandtering.md).
- **5. semester: Stue 13 – Kampen mod tiden** — et klinisk 3D-escape room om postoperativ blødning, kredsløb og sikker medicin- og transfusionspraksis. [Spil, undervisernøgle, fagkilder og test](docs/stue13.md).
- **5. semester: Akut og kritisk sygepleje** — 12 trin med 36 casebaserede spørgsmål, refleksionsopgaver og vejledninger. [Kobling til semesterbeskrivelsen](docs/semester5-e26.md).
- Overblikket **Fortsæt, hvor du slap** viser påbegyndte, ufærdige stier på tværs af semestre og fag med antal gennemførte trin og procent.
- Quizzer giver feedback og forklaringer. Forkerte svar kan ændres. Når et svar er korrekt, fastholdes det; klik på forkerte muligheder viser deres forklaring. **Genstart trinnet** nulstiller kun svar og gennemførelse på det valgte trin efter bekræftelse.
- Trin kan vise tekst, billeder, video, lyd og refleksionsguider. Eksterne medier åbnes efter et klik. Eksterne billedlinks hentes, når trinnet vises.

Underviserfunktionen, kodelåsene og publicering fra appen er fjernet. Læringsstien **Fordøjelsessystemet** på 1. semester er fjernet. På 1. semester findes både **Blodcellens rejse** og **Kan du finde vej gennem kredsløbet?** under Anatomi og fysiologi. Gamle links giver ikke adgang til den fjernede sti eller en editor.

Indhold vedligeholdes nu i projektfilerne og udgives med den almindelige GitHub Pages-workflow. Der bruges ingen Cloudflare-server, publiceringskode eller GitHub-token i appen. Eventuel tidligere oprettet Cloudflare Worker og dens adgangsnøgle kan fjernes hos de respektive tjenester; sletning af projektfiler afinstallerer ikke en allerede oprettet ekstern tjeneste.

## Blodcellens rejse i 3D

**Let, Mellem og Svær** bruger nu samme Three.js/WebGL-motor gennem hele kredsløbet. De tidligere 2D-versioner og den særskilte firetrinsdemonstration er fjernet. Det gamle link `#/blodcelle-3d` åbner den almindelige læringsaktivitet. Alle ruter, svarmuligheder, trin-id'er og eksisterende gennemførelser er bevaret.

[3D-arkitektur, anatomiske valg og test](docs/blodcellens-rejse-3d.md). `npm run build:preview:3d` laver en selvstændig HTML-prøve med alle tre niveauer i `artifacts/`.

## Eksisterende data

Appen bevarer IndexedDB-databasens navn, format og de stabile trin-, spørgsmåls- og svar-ID'er for de øvrige læringsstier. Besvarelser, refleksioner og progression for 3. og 5. semester bevares. Ved indholdsopdatering arkiveres den tidligere udgave med dens progression. Lokalt ændret indhold bevares som en særskilt sti. Opdaterede spørgsmål får nye besvarelser; gamle svar, noter og gennemførelser bevares i sikkerhedskopien, og ændrede trin markeres til genbesøg.

Den fjernede sti filtreres fra ved hver indlæsning, også på eksisterende enheder og efter gendannelse af gamle data. Gamle browserdata fra localStorage flyttes fortsat automatisk til IndexedDB. Tidligere kladder til øvrige stier kan fortsat ligge i browserdata, men der er ingen editor, som kan åbne eller udgive dem.

Lagring sker atomisk. Ved lagringsfejl vises en besked og **Prøv at gemme igen**. Flere faner kontrollerer versionsnummer for at undgå tavs overskrivning. Ukendte eller beskadigede data giver en gendannelsesside frem for automatisk nulstilling. Sletning af browserens webstedsdata sletter den lokale progression. Data flyttes ikke automatisk mellem enheder eller webadresser.

Progression måler gennemførte trin, ikke klinisk kompetence. Undlad personoplysninger i refleksioner. Materialet er til undervisning og erstatter ikke kliniske instrukser. Øvelsesfacit på 3. semester er ikke et officielt prøvefacit og bør gennemgås fagligt før brug til bedømmelse.

## Start lokalt

Kræver Node.js 22 eller nyere. Der kræves ingen installation af runtime-afhængigheder.

```sh
npm run dev
```

Åbn `http://localhost:3000`. Porten kan ændres med `PORT=3001 npm run dev`.

## Test og build

```sh
npm ci
npm test
npm run build
```

Build kontrollerer JavaScript-syntaks og opretter `dist/`. Filadresser indeholder et indholdshash, så browseren ikke blander gamle og nye moduler. Hash-navigation understøtter dybe links, browserhistorik og genindlæsning under GitHub Pages-undermappen.

`tests-browser/acceptance.cjs` tester fjernet underviseradgang og publicering, fjernet læringssti på nye og eksisterende enheder, alle 56 spørgsmål, svarændringer, forklaringer, genstart, refleksioner, progression, migration, dybe links og mobilvisning.

Med Playwright og Chromium installeret kan de fælles og fulde funktionelle kontroller køres mod produktionsbuildet. Testkommandoerne starter selv isolerede servere under Pages-undermappen:

```sh
npm run build
npm run test:browser:smoke
npm run test:browser
```

`tests-browser/blood-game.cjs` tester de tre spilruter, to passager, liv, genstart, vedvarende gennemførelser, mus/tastatur/touch og mobilvisning. Spilmotorens anatomiske ruter testes separat i `test/journey.test.js`.

GitHub Actions kører også browsertesten mod en undermappe svarende til GitHub Pages. Browserens testværktøjer sendes ikke med appen.

## Udgiv gratis med GitHub Pages

1. Læg ændringerne på `main`. Hvis de ligger på en separat branche, opret en pull request og vælg **Merge pull request → Confirm merge**.
2. Åbn repositoryets **Settings → Pages**. På GitHub Free skal repositoryet være offentligt.
3. Under **Build and deployment**: sæt **Source** til **GitHub Actions**.
4. Åbn **Actions → Udgiv Læringsstier på GitHub Pages**. Workflowen starter ved ændringer på `main`. Du kan også vælge **Run workflow**, vælge `main` og starte den manuelt.
5. Vent på grønne flueben ved **build**, **prepare** og **deploy**. Testvalg, fælles kontroller og relevant regression skal være bestået. Dokumentation alene udløser ingen ny deploy.
6. Åbn hjemmesiden og kontrollér ændringen. En lokal test eller en gemt workflow er ikke i sig selv en bekræftet offentlig udgivelse.

Adresse efter vellykket udgivelse:

**https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/**

Ved 404: kontrollér Pages-kilden og seneste deploy. Ved en rød workflow: åbn kørslen og læs fejlen i det røde trin. Manglende Pages-indstillinger kan skyldes manglende administratoradgang eller et privat repository på gratisabonnementet.

## Projektstruktur

- `public/app.js`: navigation, elevhandlinger og lagringsstatus.
- `public/home.js`, `public/learner.js`, `public/quiz.js`: forside, trin og quizfeedback.
- `public/pharmacology.js`, `public/semester5.js`: de to indbyggede læringsstier.
- `public/model.js`, `public/storage.js`: datavalidering, migration, stabile ID'er og lokal lagring. Kompatibilitet med tidligere gemte kladder og indhold bevares.
- `public/progress.js`, `public/subjects.js`: progression og fagfiltre.
- `public/theme.css`, `public/style.css`: UCN-farver, mobilvisning og tastaturfokus.

UCN-farverne følger den leverede oversigt: brand blå mørk `#004250`, brand blå `#00646E`, turkis `#0096A0`, turkis lys `#A5DCCD`, brand blå lys `#BED6DB`, grå `#E7EBED` og sidebaggrund `#F1F6F9`. Primære knapper er sorte med hvid tekst. Gul lys `#FFE673` bruges som sekundær accent. Status formidles også med tekst, og reduceret bevægelse respekteres.

## Kvalitetsrettelser i 0.10.0

- Ved fejl i den lokale lagring kan gendannelsessiden tilbyde at hente de oprindelige data eller indlæse en sikkerhedskopi.
- Forsiden viser fortsat gennemgåede stier, hvis svar eller opdateret indhold bør genbesøges. Første quizsvar holdes adskilt fra svar rettet efter feedback. Beståelse i kredsløbsøvelser beregnes separat.
- Repetition tager hensyn til nye korrekte svar; historiske fejl slettes ikke.
- Kammergeometri beregnes i en module worker i webappen. Den selvstændige offline HTML-prøve bruger synkron beregning, da dens data-URL-moduler ikke kan deles med en worker.
- Animation og lyd bruger fælles hjerte- og respirationsfaser. Pause/reduceret bevægelse stopper unødvendige renderframes. Automatisk grafikkvalitet sænker også kammermeshens detaljegrad.
- Playwright og Prettier er låst i `package-lock.json`. Three.js r180 er lokalt inkluderet; `vendor-manifest.json` dokumenterer licens, oprindelse og SHA-256. Build afviser utilsigtede ændringer i vendor-filerne.
- GitHub Actions stopper ved enhver fejl i browser-testpipelines og gemmer diagnostik ved fejl.

[Faglig gennemgang og åbne godkendelsespunkter](docs/content-review.md) · [Ændringer og afprøvning](docs/quality-0100.md).

## CI, regression og historisk dokumentation

Små kendte tekstrettelser får alle Node-tests, build og fælles platform-/spilkontrol. Spilændringer får relevante regressioner ud fra indirekte afhængigheder; lagring, fælles kernemoduler, build, workflow og ukendte ændringer får fuld funktionel regression. Alle tre spil indgår. PR-kontroller og natlige/manuelle regressioner har ingen udgivelsesrettigheder. Kun Pages-workflowen på `main` kan udgive.

Se [den samlede optimeringsrapport](docs/codex-platform-optimering/10-afsluttende-rapport.md), [testvalg og caching](docs/codex-platform-optimering/05-ci-cd-optimering.md) og [arkiveringsplanen](docs/codex-platform-optimering/06-arkiveringsplan.md). Historiske screenshots og videoer er bevaret. Store testartifacts ligger i `artifacts/` lokalt eller som tidsbegrænsede Actions-artifacts; bevidst faglig dokumentation under `docs/` er fortsat versionsstyret.
