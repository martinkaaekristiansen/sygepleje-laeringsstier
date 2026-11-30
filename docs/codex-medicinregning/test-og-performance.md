# Tests og performance

## Lokale kontroller

- **349/349 Node-tests består**: 67 nye tests og de hidtidige 282. Alle 49 facit kontrolleres med særskilt uafhængig regning samt korrekt svar, talfejl, enhedsfejl og begge fejl.
- Syntaks: 221 JavaScript-filer kontrolleret; build og `git diff --check` består.
- Ny browsertest: alle 49 opgaver gennemført på desktop 1280 × 800 og emuleret mobil 390 × 844. Alle syv elementer er åbne fra start, også element 7.
- Browseren kontrollerer bedømmelse, ugyldigt/tomt svar, blankt enhedsvalg, fælles enhedsliste, tre kumulative hjælpeniveauer, manuel hjælp før fejl, tekstskift/markering, mellemregninger, fokus og markør under skrivning, genindlæsning, navigation, overspring, opsummering, fejl uden dubletter, ordinær rettelse, repetition med/uden hjælp, mestring, genaktivering og afgrænsede nulstillinger.
- Lager: ødelagt JSON, fremtidig/gammel version, kvote, anden fane, nye spørgsmål, XSS samt bevaret Dødelig dosis og fremmed nøgle dækkes i Node/browser.
- Ti størrelser: 320 × 568, 375 × 667, 390 × 844, 430 × 932, 568 × 320, 844 × 390, 768 × 1024, 1024 × 768, 1280 × 800 og 1920 × 1080. Desuden 200 % tekstforstørrelse. Ingen vandret dokumentoverløb; tal og enhed er adskilte felter ved siden af hinanden. Lange formler rulles lokalt.
- Fire eksisterende core-browserfiler består: accept/56 quizspørgsmål, migration/backup/ødelagte data/XSS, buildets Pages-understi og gamle spil. Blod, fordøjelse og ilt åbnes på både desktop og mobil.
- To eksisterende Dødelig dosis-browserfiler består: fire komplette gennemspilninger, gemninger/eksport/noter/evidens, UX, ti størrelser og 200 % tekst. Case- og motorfiler er byteuændrede.
- Syv lokale browser-entrypoints i alt. Repositoryets normale fulde CI kører 32 forskellige browser-entrypoints fordelt på core og 23 regressionstasks; se det faktiske resultat i [udgivelsesrapporten](udgivelse.md).

[Browserresultat](screenshots/browser-results.json) · [36 screenshots](screenshots.md) · [49 uafhængige regneprøver](facit-kontrol.json).

## Performance før og efter

Samme lokale server, Pages-understi, Chromium/Playwright 1.56.1, 1280 × 800 og tre nye browserkontekster uden cache. Ingen andre browserjobs kørte under den afsluttende måling. Før er main 49f176c. Små tids- og heapforskelle er støj; dette er ikke fysisk iPhone eller offentlig netværksbenchmark. [Alle rå prøver](performance.json) og [reproducerbart målescript](measure-performance.cjs).

| Måling | Før | Efter |
| --- | ---: | ---: |
| Forsidens ressourcer (ukomprimeret bytes) | 1475096 | 333706 |
| Forsidens ressourcekald | 87 | 36 |
| Forsidens load-event, median ms | 177.7 | 94.4 |
| Forsidens JS-heap, median bytes | 4207876 | 2663480 |
| Hele produktionsartefaktet, bytes | 2849199 | 3049785 |
| Lokal build, median ms | 893.8 | 981.6 |

Forsidens indlæste ressourceindhold falder **77.4 %**. Eksisterende spilrenderere og deres styles indlæses ved åbning. Opgavebanken indlæses ikke på forsiden. Visse fælles gamle datamoduler har fortsat afhængigheder; der påstås ikke, at alle 3D-relaterede bytes er fjernet.

Fra allerede indlæst forside er Medicinregnings oversigt interaktiv efter median **40.2 ms**, og første opgave efter **84.5 ms**, inklusive testens klik. Samlet ressourceindhold er 531438 bytes og 42 kald: 197732 ekstra bytes til modulet. Ingen uvedkommende spilrenderere indlæses. Træningen har ingen vedvarende animationsløkke og ingen ekstra runtimebiblioteker.

## Begrænsninger

Testet i Chromium med emuleret mobil; fysisk iPhone/Safari er ikke testet. Lokal lagring er browserspecifik og kan slettes; ingen enhedssynkronisering. Mellemregninger bedømmes ikke automatisk. Facit findes i klientens JavaScript, så dette er ikke en sikret eksamen. Ingen rigtige patientdata eller ordinationer indgår. Faglige kilder er dokumenteret særskilt; kontrollen er ikke en klinikers personlige godkendelse.
