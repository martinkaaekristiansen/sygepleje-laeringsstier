# Dødelig dosis – en klinisk mordgåde

En selvstændig, datadrevet efterforskningsplatform under **3. semester**. Første spilbare sag: **Sag 001 – Det sidste hjerteslag**. Der er ingen backend, AI ved afvikling, brugerregistrering eller eksterne dataopslag i spillet.

- [Udviklingsrapport](rapport.md)
- [Bekræftet publicering, commits og offentlig kontrol](publicering.md)
- [Faglig kvalitetssikring og kilder](faglige-kilder.md) – indeholder løsningen
- [Narrativt flowchart](narrativt-flow.md) – indeholder løsningen
- [Datastruktur og nye sager](nye-sager.md)
- [Caseskabelon](case-template.js)
- [Illustrationsoversigt](illustrationer.md) og [individuelle prompts](illustrationer.json)
- [Galleri med screenshots og illustrationer](galleri.html)
- [Browsertestens resultater](browser-results.json)
- [Performance](performance.json)

Spillets direkte adresse efter udgivelse: [Dødelig dosis](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/doedelig-dosis/sagsmapper).

Åbn `galleri.html` lokalt i browseren efter checkout/download af repositoryet. Dokumentationen er udviklingsmateriale og kopieres ikke til GitHub Pages-spillet.

## Lokal kontrol

Fra repositoryets rod:

```sh
npm ci --ignore-scripts
npm test
npm run build
node scripts/ci/run-browser.js core
node scripts/ci/run-browser.js task '{"id":"dose-investigation","group":"dose-investigation"}'
git diff --check
```

Playwright 1.56.1 skal være installeret med en kompatibel Chromium. Den eksisterende CI anvender fortsat det låste Playwright-containerimage og isolerede regressionstests. Den nye suite er registreret i den eksisterende testudvælgelse; der er ikke oprettet et ekstra deploymentworkflow.

Kør med `DOSE_SCREENSHOTS=1` for screenshots i `artifacts/dose`. Kør med `DOSE_OUTPUT` for et andet outputsted. Screenshots i denne mappe er udvalgt dokumentation, ikke build-input.

## Måling før og efter

Kør [målescriptet](measure-performance.cjs) efter øvrige browserjobs er færdige. Sæt `DOSE_BASELINE` til et separat worktree på baseline-commit `62efe8c38c552c08616a6951d80b91a002b40b2b`, med låste udviklingsafhængigheder installeret. Scriptet sammenligner tre builds og tre nye browserkontekster på hver version og skriver `performance.json`. Det ændrer ikke kildekoden.

## Spillet med clipbord

Rapporterne ovenfor dokumenterer tidligere versioner. Nu vælger spilleren ét spor ad gangen. Fundne spor kan åbnes igen uden at flytte efterforskningen. De fire ark på clipbordet samler målinger, frie noter, medicin og seks selvrettende spørgsmål. Opslag i medicinarket tæller som besøg i den eksisterende sagsmotor. Sagen er løst, når alle seks svar er korrekte.

De 24 scener og seks lægemiddelopslag har hver en kort dramatisering i en lokal MP4-fil med H.264 og AAC. Tekster og koblinger til videoerne ligger i `public/dose-interviews.js`. De fiktive ansigter er animeret med et ansigtsnet og talestyret mundbevægelse. Dansk tale er syntetiseret lokalt med indbyggede stemmer fra Supertonic 3. Materialet er til undervisning. Journalen og måleskemaerne er de præcise kilder i sagen. Klippene følger med, når aktiviteten downloades til offlinebrug.

Gamle gemte sager læses fortsat med version 1. Tidligere noter vises i blokken, og ældre sagsdata kan hentes fra Fundne spor eller Noter. Nye svar og noter ligger i det eksisterende felt `drafts`. Den tidligere tavle, hypoteser, fritekstrapport og UTH-formular indgår ikke længere i spillerens arbejdsgang.
