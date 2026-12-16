# Læringsstier som webapp

Læringsstier udgives på GitHub Pages med det eksisterende produktionsbuild. Den samme side åbner i browseren og i appvisning. Der er ingen konto, serverdatabase eller appbutik.

## Build og versioner

`npm run build` validerer vendor-hashes og grafen over lokale afhængigheder. HTML beholder stabile links til manifest og ikoner. JavaScript, CSS og læringsmaterialer ligger i `assets/<indholdshash>/` som før. Scope og startadresse er manifestmappens adresse. Browseren bruger den stabile startadresse som implicit manifestidentitet, også på repositoryets undermappe. Skift ikke startadressen mellem versioner.

`scripts/build-pwa.js` anvender den eksisterende modulgraf med forskellige startpunkter for grundpakken og hver aktivitet. Grundpakken følger statiske imports og inkluderer katalogets små billeder. Større katalogbilleder hentes efter behov og kan erstattes af de små offline. Aktiviteternes grafer følger også dynamiske imports, CSS, Three.js og Web Worker-moduler. Buildet kontrollerer filernes eksistens i `dist` og registrerer størrelse og SHA-256. Offentlige dokumentationsgallerier udgives særskilt fra offlineindholdet.

Buildet skriver det samme offlinekatalog til `dist/offline-catalog.json` og ind i den stabile `dist/sw.js`. Cacheversionen afhænger af katalogets verificerede udgivelsesfiler og deres indhold samt worker-koden. HTML indeholder assetfingeraftrykket, der beregnes, før workeren genereres. Workerens egen hash indgår derfor ikke i HTML-fingeraftrykket. `artifacts/build-manifest.json` viser grundpakkens og aktiviteternes ukomprimerede størrelser.

## Offline og opdateringer

- Grundpakken hentes efter sidens første rendering. Workeren gemmer udgivelsens HTML og de tilhørende filer med samme version. Serveren skal levere alle filer korrekt, før en installation kan aktiveres.
- Aktivitetsdownloads er frivillige. Gemte filer deles efter SHA-256, så eksempelvis Three.js kun skal hentes én gang. En aktivitets markør skrives efter fuldført hentning. Status kontrollerer derefter, at alle filer fortsat findes. En opdatering genbruger filer med uændret indhold. Forældede downloads markeres i kataloget.
- Når en aktivitet er åben, forbereder appen i baggrunden dens lokale afhængigheder til den aktive session. Både grafik og dynamiske moduler kan derfor stadig hentes fra sessionscachen efter en deploy. Denne midlertidige cache er særskilt fra brugerens varige valg af downloads. Den ryddes for en aktivitet, når brugeren forlader den, eller når en efterfølgende oprydning konstaterer, at fanen er lukket.
- En ny worker venter, mens den aktive worker fortsat leverer den gamle HTML og dens fingerprintede filer. Den manuelle opdatering er tilgængelig fra en side uden en aktiv læringssti. Appen afventer gemmekøen og beder brugeren lukke andre åbne Læringsstier-faner. Når den nye worker er aktiveret, genindlæser den fane, hvor brugeren valgte at opdatere. Efter den første klargøring kan den eneste aktuelle fane bede den matchende worker overtage kontrollen. Opdateringer overtager ikke faner automatisk. Lukker brugeren alle appens vinduer, kan browseren aktivere den ventende version ved næste besøg.
- Pages' standardcache suppleres med `updateViaCache: 'none'` og omvalidering, når appen får fokus eller bliver online igen. Et forkert eller delvist deployet build kan ikke overtage, hvis indholdskontrollen fejler.
- Eksterne medier indgår aldrig i downloadet. Eksterne kilder er stadig tilgængelige online.
- Browserne bestemmer lagerkvote og sletning. Brugeren kan fjerne aktivitetsdownloads under **Min læring**. Cachefjernelse kan gøre det nødvendigt at hente grundpakken online igen. Hvis nettet forsvinder, før en session er færdigklargjort, kan den mangle filer. En aktivitet, der ikke har været åbnet eller downloadet i en gammel session, kan kræve opdatering, efter at Pages har fjernet den gamle assetmappe.

## Nye aktiviteter

Indholdsbaserede quizzer og cases med den fælles renderer følger automatisk `builtins` i `public/model.js`. Registrér selvstændige renderere med aktivitetens eksisterende ID og et direkte, litteralt `import()` i `public/activity-runtime.js`. Angiv eventuel CSS og billedfamilier, hvis filnavnene konstrueres ved kørsel. Direkte `new URL('./fil', import.meta.url)` og CSS-links følges automatisk. Kør buildet og se aktivitetens størrelse i build-manifestet før udgivelse.

## Lagring og flytning

`laeringsstier-v2` har fortsat samme IndexedDB-format og revisionskontrol. Eksporten fra Min læring bruger det eksisterende backupformat og har et valgfrit felt til lokale spiltilstande for Medicinregning, Dødelig dosis, Når kroppen svigter og lydindstillinger. Ældre sikkerhedskopier kan stadig indlæses. Åges progression og de øvrige læringsaktiviteter bruger de eksisterende ID'er. Semester- og fagvalg i dybe links følger fortsat hash-navigationen.

Installerede apps og browserfaner kan bruge forskellige lagringsområder, især på iPhone og iPad. Eksportér fra den oprindelige browser og indlæs filen under Min læring i appen, hvis fremskridtene mangler. Sikkerhedskopien omfatter læringsdata og kan indeholde fritekst. Opbevar den et passende sted.

## Test og fejlsøgning

- Brug `npm test`, `npm run build` og `npm run test:browser:full`. Den isolerede PWA-test kan køres med `node scripts/ci/run-browser.js task '{"id":"pwa","group":"pwa"}'`. Playwrights Chromium og WebKit skal være installeret.
- Valideringsworkflowet bruger ét fælles build. PWA-testen kører i platformregressionen. Øvrige browserkørsler bruger en isoleret server uden worker-registrering. En indholdsændring, som ændringsanalysen klassificerer som ren tekst, kræver fortsat kun de eksisterende grundkontroller.
- PWA-testen skriver skærmbilleder i `artifacts/browser/pwa/`. Standalone-visningen er simuleret i Chromium. Den fysiske installation via Safari på iPhone og iPad samt Chrome på Android, Edge på Windows og Safari på macOS skal verificeres på de respektive enheder. Afprøv også delt lagring, notch og rotation, virtuelt tastatur, WebGL og lyd efter genoptagelse på fysiske enheder.
- Mangler et download, så åbn appen med internet, og se status på aktivitetskortet. Virker appen i en browser med blokeret lager, så brug en anden understøttet browser. Ved flytning af data bør der altid hentes en sikkerhedskopi først.
- Tilbagerul en defekt udgivelse med en almindelig revert via PR og den eksisterende validerings- og Pages-workflow. Det genudgivne build skal indeholde en fungerende stabil worker. Appen behandler den som en ny ventende udgivelse, når den afviger fra den aktive. Kontroller produktionsmanifest, worker, ikoner og hash-links efter et rollback.

## Verificering og ydelse for 0.16.0

Baselinen på `ce5945ec` bestod 381 Node-tests og fem fælles browsertests. De samme kontroller bestod med PWA-ændringerne. Den isolerede test i Chromium og WebKit kontrollerede manifest, Pages-scope, frakoblet forside, gennemført quiz, refleksion og genindlæsning. Chromium åbnede alle ti aktiviteter offline og kontrollerede lagerkvote, ufuldstændig hentning, slettede cachefiler, fjerning af downloads, sikkerhedskopi og versionsskift med to faner. Under versionsskiftet indlæste et åbent spil en tidligere klargjort, dynamisk afhængighed fra sessionscachen, efter den gamle assetmappe var fjernet fra serveren. De eksisterende spiltests dækker komplette forløb og gameplay i almindelig browserbrug.

Lokalt i Playwright Chromium måltes tiden, indtil semesterknapperne var i dokumentet. Tallene er medianen af fem besøg pr. profil med samme localhost-server og ingen netværksbegrænsning.

| Måling | Desktop, før → efter | Mobilvisning, før → efter |
| --- | ---: | ---: |
| Første katalogvisning | 169 → 137 ms | 138 → 189 ms |
| Gentaget katalogvisning | 206 → 85 ms | 142 → 112 ms |
| Grundpakken klar efter første navigation | 540 ms | 465 ms |
| Blodcellens rejse, software-WebGL | 0,9 → 1,3 billeder/s | 2,4 → 2,3 billeder/s |

Software-WebGL i det delte testmiljø giver meget lave og svingende billedhastigheder. Tallene kan bruges til at sammenligne dette miljø med sig selv. GPU-ydelse, lyd og genoptagelse på fysiske mobilenheder kræver separat afprøvning.

Målt ved serveren med `Cache-Control: no-store` steg de ukomprimerede svar under det første besøg fra 601 kB til 1.323 kB på desktop og fra 569 kB til 1.291 kB i mobilvisning. Det inkluderer baggrundsklargøring og worker-script. Ved gentaget besøg faldt det til ca. 174 kB i begge profiler. GitHub Pages kan genbruge HTTP-cache og komprimere tekst, så produktionsforbruget varierer med browser og netværk.

Grundpakken er ca. **629 kB** fordelt på 63 filer. Hentning af alle valgfri aktiviteter fylder ca. **6,93 MB** efter deling af fælles filer, eksklusive browserens administrationsdata og midlertidige sessioner. Størrelserne nedenfor er, før eventuelle fælles filer er gemt.

| Aktivitet | Ekstra download |
| --- | ---: |
| Medicinhåndtering og farmakologi | Indgår i grundpakken |
| Akut og kritisk sygepleje | Indgår i grundpakken |
| Blodcellens rejse | 906 kB |
| Kan du finde vej gennem kredsløbet? | 72 kB |
| Fordøjelsens vilde rejse | 1,07 MB |
| Iltens rejse | 1,04 MB |
| Dødelig dosis | 1,19 MB |
| Medicinregning | 207 kB |
| Når kroppen svigter | 4,07 MB |
| Bag sygdommen | 395 kB |
