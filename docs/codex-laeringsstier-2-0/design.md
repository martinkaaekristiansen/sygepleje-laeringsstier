# Designanalyse og designsystem

## Før redesignet

Den 11. december 2026 pegede GitHub `main` på `f46113578e85cc39b769e87d0b5e643ea83cb540`, samme commit som den tidligere gennemgang. Arbejdsområdets oprindelige checkout lå ét commit bagud. Designbranchen tog udgangspunkt i den offentlige `main`, som bevarer det nyeste arbejde med talvisning og nulstilling i Medicinregning.

Det eksisterende katalog havde brugbare stabile adresser, fagfiltre udledt af data, lav vægt uden billedkald, lokale kladder og selvstændige læringsmoduler. Kataloget viste imidlertid to sammenklappelige statusområder før introduktionen, også med tomt lager. Bogmotiv og introduktion tog 465 px på desktop og 698 px på mobil. Med én generisk illustration pr. fag lignede aktiviteter med meget forskellige formål hinanden. Tidsestimater fra trintallet og 0 %-bjælker gjorde det sværere at afkode, hvad man kunne vælge. Georgia gav overskrifterne et andet udtryk end resten, og flere etiketter blev vist i 8–12 px.

## Visuelle forsøg

- **A · Medicinsk minimalisme.** Lys introduktion med blødere billedkontrast og petrolknap. Den lyse flade gav ro, men overgangen til motivet var synlig og dæmpede detaljerne på smalle skærme.
- **B · Naturvidenskabeligt læringsunivers.** Dyb petrol, tydeligt anatomisk motiv, gul introduktionsknap og et lyst katalog. Denne retning gav stærkere motivseparation og læsbar hvid tekst. Begge retninger brugte samme lokale billedfiler og havde samme størrelsesbudget.
- **Iteration 1.** Browsergennemgangen viste, at den første B-udgave var for høj, at et programmatisk fokus ved første indlæsning tegnede en kant om titlen, og at semesterfelterne brød for tidligt om på mobil. Introduktionen blev beskåret med strammere typografi, kortere tekst og mindre indvendig afstand. Fokus flyttes først ved navigation. Semesteretiketterne blev forenklet på mobil.
- **Iteration 2.** Mobilbilledet viste stadig to høje rækker før første aktivitetskort. De syv semestre blev samlet på én række med dynamiske aktivitetstal og et fuldt tilgængeligt navn pr. knap. Desktopversionens introduktion blev yderligere sænket.
- **Iteration 3.** Ved direkte navigation til et semester med få kort kunne browseren ikke rulle langt nok til at skjule hele introduktionen. Læringsstier åbner nu kataloget direkte med hovednavigationen synlig. Forsiden genbruger den samme katalogkomponent under introduktionen.

Se skærmbilleder af før, de to retninger, iterationen og resultatet i [galleriet](galleri.md).

## Fælles komponenter

| Område | Regel |
| --- | --- |
| Farver | UCN-paletten i `theme.css` er kilde. Mørk petrol #004250 bruges til tekst og identitet, petrol #00646e til primære handlinger og semester, gul #ffe673 til introduktionshandlingen, mint til progression og aktive filtre. Fladerne bruger hvid, #f1f6f9 og diskrete blågrå kanter. |
| Typografi | Systemskrift i fælles navigation og katalog. Flydende overskrifter i rem og `clamp()`, brødtekst med 1,55 linjehøjde og mere kompakte metadata omkring 13–14 px ved standardskrift. |
| Afstand og form | 16–32 px sideafstand, højst 74 rem arbejdsbredde, luft i 4–8 px intervaller, radius omkring 8 px på knapper og 14 px på kort. Skygge bruges diskret til at adskille kort fra fladen. |
| Handlinger | Petrol til katalogets primære handlinger, kontur til supplerende handlinger, tekst til navigation og den samme pil til destinationshandlinger. Et kort har ét handlingslink. |
| Navigation | Permanente navigationselementer med markeret position, brødkrummer i almindelige aktivitetsvisninger og kompakte tilbagehandlinger i 3D. Aktive semestre og fag er markeret visuelt og med `aria-pressed`. |
| Billeder | 16:9 til kort, lokale WebP-varianter og dekorativt introduktionsmotiv. Alternativ tekst på individuelle kortbilleder. Det samme motiv i en kompakt aktivitetsrække har tom alternativ tekst. |
| Feedback og fokus | Status i tekst, trintal på traditionelle stier, mint ved gennemførelse og eksisterende modulfeedback i aktiviteterne. Tastaturfokus har synlig markering med en separat farve på den mørke flade. |
| Bevægelse | 180 ms overgange på farver og en lille billedforstørrelse ved hover. Reduceret bevægelse fjerner katalogets overgange. |
| Breakpoints | Ét aktivitetskort pr. række under 600 px, to fra 600 px og tre fra 1000 px. Semesterfelterne har tilpassede etiketter på mobil og ekstra plads på mellemstore skærme. |

Valgfri udforskning følger af semester, fag og en tydelig aktivitetstype. De åbne faglige spørgsmål forbinder idéer med handlinger, og én genoptagelse reducerer arbejdet med at finde tilbage. Fremskridt vises i aktivitetens egen enhed. Kataloget beskriver ikke fremskridt som dokumentation for kompetence.
