# Kvalitetskontrol

## Automatiserede brugerrejser

| Brugerrejse | Kontrol |
| --- | --- |
| Førstegangsbruger | Ingen tom genoptagelsessektion. Skiplink, dynamiske semestre og fag, otte forskellige motiver, aktivitetstyper og åbning af kendte adresser. |
| Tilbagevendende bruger | Senest påbegyndte aktivitet vises med relevant status. Traditionelt trin og Medicinregningens gemte mellemregning genåbnes. |
| Nysgerrig studerende | Valg på tværs af semester, tomtilstand, tilbage og frem, gemt fagfilter samt fallback ved billedfejl og importerede stier. |
| Repetition | Min læring åbner det konkrete trin eller sværhedsgrad samt Medicinregningens repetitionskø. Rettede svar fjernes fra listen, når aktivitetens regler siger det. |
| 3D-spiller | Åbner Blodcellens rejse, starter et spil, går tilbage til 1. semester og genoptager det gemte trin. De eksisterende 3D-regressioner dækker flere niveauer og scenarier. |
| Medicinregning | Indtastet mellemregning består efter navigation. Det ordinære svar, korrekte enheder og repetition kontrolleres særskilt. |
| Dødelig dosis | Åbner sagen, gemmer en note, forlader aktiviteten og genoptager samme sag. Eksisterende regressioner dækker spor, betingede scener, bedømmelse og bevarelse af noter og kladder. |

Scenarierne er automatiserede Playwright-tests. Der er ikke gennemført brugertests med mennesker eller målt ændringer i motivation eller læringsudbytte. Der er ikke testet på en fysisk iPhone eller i fysisk Safari.

## Tilgængelighed

Tastatur, skiplink, aktuelt navigationselement, fokusmarkering, semantik, tilgængelige billeder og enheder for fremskridt er gennemgået. Kataloget er vist ved 320, 360, 375, 390, 430, 768, 1024, 1280, 1440 og 1920 px. Mobilkontrollen ved 200 % tekststørrelse omfatter en lang titel og det kompakte genoptagelseskort. Billedets hover-effekt er deaktiveret med `prefers-reduced-motion`.

Axe 4.11.1 kørte med WCAG A/AA-tags på seks visninger i Chromium, desktop og mobil. Forside, semester med og uden indhold, Min læring, Medicinregning og en traditionel læringssti havde ingen automatiske fund. Kontrollen er en afgrænset automatisk screening. Der er ikke udført en fuld audit med fysiske hjælpemidler.

## Performance før og efter

Tre skiftevis udførte kolde indlæsninger per version og skærmstørrelse i Chromium 155 fra samme Cloud-maskine. Lokal statisk server uden komprimering, cache slået fra, 12 Mbit/s download, 4 Mbit/s upload, 35 ms forsinkelse og DPR 1. Værdierne er medianer; kB er overførte bytes inkl. ressourceheaders, afrundet. Målingen omfatter kun den første visning med tomt lokalt lager, inden for det valgte semesters indhold.

| Visning | Kald før → efter | Overført | JavaScript | CSS | Billeder | FCP | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 37 → 45 | 346 → 607 kB | 317 → 330 kB | 28 → 32 kB | 0 → 244 kB | 0,88 → 0,93 s | 0,88 → 1,02 s | 0 → 0 |
| Tablet | 37 → 45 | 346 → 607 kB | 317 → 330 kB | 28 → 32 kB | 0 → 244 kB | 0,90 → 0,95 s | 0,90 → 1,08 s | 0 → 0 |
| Mobil | 37 → 45 | 346 → 575 kB | 317 → 330 kB | 28 → 32 kB | 0 → 212 kB | 0,83 → 0,91 s | 0,83 → 1,02 s | 0 → 0 |

Billedbudgettet er højst 80 kB pr. almindelig kortfil og 150 kB pr. introduktionsfil. Den største kortfil er 58 kB og den største introduktionsfil 69 kB. Billederne står for næsten hele stigningen, og Chrome henter kun de relevante filvarianter. Første kort flyttes fra 1279 til ca. 648 px fra sidens top på desktop, og fra 1602 til ca. 611 px på 390 px mobil. LCP holder sig under 2,5 s og CLS under 0,1 i det målte miljø. Der er ikke målt feltdata fra studerende eller Lighthouse-score.


## Testresultater og browsere

- 359 Node-tests bestod. Syntakskontrol, produktionsbuild og `git diff --check` bestod.
- PR-kontrollen kørte den fulde Chromium-regression. Katalogtesten er én af 33 browserfiler med 42 planlagte scriptkørsler på tværs af core og de separate regressionsjob. [GitHub Actions](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/48743975116)
- Eksisterende browsertests besvarede og bedømte alle 49 medicinregningsopgaver på desktop og mobil. De gennemspillede også fire caseforløb i Dødelig dosis, inklusive afledende spor, og afprøvede fem lokalt gemte forløb fra tidligere versioner.
- Katalog, filtre, browserhistorik, Medicinregning og Min læring bestod i Chromium 155, Firefox ESR 153.5 og WebKit 26.0. Chromium og Firefox kørte både desktop og smal viewport. WebKit kørte desktop og emuleret iPhone 13. Chromium dækkede desuden 568 × 320 i landskab og direkte genoptagelse i alle tre 3D-spil med software-WebGL.
- En opgraderingstest oprettede data i `f461135` og skiftede dernæst til redesignet på samme origin. LocalStorage og IndexedDB-progression svarede til de oprindelige data. Udfyldte filtre, quizsvar, mellemregning, repetition, sagsnote og gemt spilpunkt kunne genåbnes.
- Tekstkontrast i den fælles brugerflade er målt til bl.a. 10,18:1 for mørk petrol på lys baggrund, 6,04:1 for dæmpet tekst på lys baggrund, 6,89:1 for hvid på petrol og 8,87:1 for mørk petrol på gul.

[De enkelte performancemålinger](maalinger.json)
