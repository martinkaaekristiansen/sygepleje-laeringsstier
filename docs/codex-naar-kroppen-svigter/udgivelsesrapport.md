# Test, performance og udgivelse

## Omfang

| Forløb | Faglige aktiviteter |
| --- | ---: |
| Osteoporose · Inger | 20 |
| Slidgigt · Erik | 19 |
| Leddegigt · Louise | 13 |
| Diskusprolaps · Thomas | 20 |
| Kan du kende forskel? · 12 nye minicases | 12 |
| I alt | 84 |

Fire gennemgående patientcases og 12 tværgående minicases. De faglige aktiviteter omfatter 27 visuelle opgaver eller undersøgelser, herunder fire kvalitative simulationslaboratorier, fire hotspot-opgaver og fælles smerte- og behandlingsvisualiseringer. Der er fire årsagskæder, 19 beslutnings- eller plejeopgaver med et bedømt svar, fire afsluttende frittekstforklaringer og to valgfrie refleksioner om PICO og PICo. De opgaver, der er kategoriseret som patofysiologi, udgør 30 aktiviteter. Otte aktiviteter i normal anatomi og fysiologi giver grundlag for mekanismerne. Flere af de kliniske opgaver genbruger de samme mekanismer.

## Testgrundlag

- Byg med `npm run build`, kør `npm test` og `npm run test:browser:full`. Spillet ligger også i den almindelige CI-browsergruppe `kinetic`.
- Node-testene kontrollerer datatyper, unikke ID’er, alle facit, modeller, alternative sorteringer, kilder, kliniske grene, akutte beslutninger og lagring. Der er kørt 363 Node-tests i alt.
- Chromium 141 gennemførte alle 84 aktiviteter, kontrol af hjælp og akut feedback, eksport, journalåbning, browserhistorik, progression, genindlæsning, samtidige noter i to browserfaner, genoptagelse, nulstilling og responsiv visning. Træk og omplacering af årsagskort er afprøvet med mus og knapper. En særskilt Pixel 5-emulering bekræftede touchvalg og tilgængelige navne. Der er målt bredder fra 320 til 1920 px og ekstra orienteringer i landskab. Mobil er emuleret.
- En supplerende axe-core 4.10.3-kontrol fandt ingen brud i de scannede WCAG-regler på oversigten, knoglelaboratoriet, det akutte scenarie og sammenligningsværktøjet.
- Refleksion og lægemiddel- og klinikindhold er gennemgået redaktionelt med verificerede offentlige kilder. Klinisk brug, empirisk læringseffekt og formel tilgængelighedscertificering indgår ikke i denne gennemgang.
- Den offentlige kæde kører fra repositoryets pull request-kontrol til den eksisterende Pages-workflow. GitHub-referencerne viser den endelige status efter godkendte kontroller. [GitHub Actions](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions)

## Lokal måling af belastning

En måling på fingerprintet produktionsbuild, Chromium 141.0.7390.37 og lokalt statisk websted. Mobilprofil er Pixel 5-emulering med 4× CPU-neddrosling, 120 ms netværksforsinkelse og 200 kB/s download. Tallene viser observerede ressourceforespørgsler og browserens rapporterede transferstørrelser ved UI-klar tilstand. Øvrige platformassets kan blive færdige under den efterfølgende måling.

| Trin | Desktop | Emuleret mobil |
| --- | --- | --- |
| Platformens forside | ca. 0,53 s · 45 kald · 611 kB | ca. 3,20 s · 40 kald · 367 kB |
| Spillets oversigt fra forsiden | ca. 0,19 s · 7 kald · 102 kB | ca. 1,99 s · 12 kald · 314 kB |
| Åbning af knoglelaboratorium fra oversigten | ca. 0,10 s · 2 kald · 30 kB | ca. 0,91 s · 2 kald · 30 kB |
| Respons ved valg i laboratoriet, otte observationer | 6–70 ms | 37–82 ms |

De syv spilforespørgsler ved åbning af oversigten udgjorde ca. 102 kB på begge profiler. De øvrige mobile forespørgsler var allerede planlagte platformressourcer. Forsiden indlæste kun metadata til katalogintegration, ca. 3,3 kB fra det nye spil; motor, CSS, illustrationer til gennemgang og fagspecifikt indhold blev indlæst ved brug. Interaktionsmålingen går fra aktivering til to animation frames. Tallene afhænger af cache og lokal systembelastning.

## Versionsreference

Udviklingsgren `naar-kroppen-svigter`. Udgangspunktet blev opdateret under arbejdet, fordi hovedgrenen modtog en selvstændig katalogændring. Den endelige baseline før spillets kode er `264c2b30bbad2b2ceb1bfcc78cf32c4da88a9b4c`. [Baseline på GitHub](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/264c2b30bbad2b2ceb1bfcc78cf32c4da88a9b4c)

- [Direkte adresse til spillet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/naar-kroppen-svigter/oversigt)
- [Faglig indholdsmatrix med kilder](indholdsmatrix.md)
- [Underviserfacit](underviserfacit.md)
- [Visuelt galleri](galleri.md)
