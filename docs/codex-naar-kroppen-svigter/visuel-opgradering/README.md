# Visuel opgradering af Når kroppen svigter

[Spil](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/naar-kroppen-svigter/oversigt) · [Før/efter-galleri på GitHub Pages](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/visuel-opgradering/) · [Galleriets kildefil](galleri.html)

Udgangspunktet er main ved [`d1f6ffa10e9aae2bb466ff59d00f9fabe8ad7faa`](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/tree/d1f6ffa10e9aae2bb466ff59d00f9fabe8ad7faa). Udviklingsbranchen er `naar-kroppen-svigter-visuel-opgradering`. Før-billeder er browseroptagelser fra det build. Galleriet viser de samme aktiviteter efter opgraderingen ved 1440 og 390 px. For helt nye udsnit identificerer galleriet den beslægtede reference fra den oprindelige version.

## Optælling

| Enhed | Antal | Omfang |
| --- | ---: | --- |
| Eksisterende billedfamilier gennemgået | 27 | 11 redaktionelle placeringer, 11 anatomifamilier og 5 fælles procesfamilier. |
| Eksisterende redaktionelle billeder erstattet | 11 | Én kartotekforside, ét hovedbillede, fem patientforløbskort og fire patientportrætter. |
| Eksisterende interaktive billedfamilier forbedret | 16 | 11 anatomifamilier og 5 familier for smerte og farmakologi. De fire laboratorier genbruger atlaspladerne. |
| Nye anatomiudsnit | 4 | Regional skeletoversigt, tre fragilitetsfrakturer i ét udsnit og skrå samt koronal lændeprojektion. De supplerer de eksisterende side- og tværprojektioner. |
| Færdige atlasplader | 45 | Realistisk inspirerede vævsplader med fælles vævsgrundlag i hver billedserie. Tallet inkluderer normaltilstande, patologier, celleudsnit og bevægelsestilstande. |
| Nye selvstændige redaktionelle procesplader | 12 | Suppleret af fire opslag i atlas til smerte og lægemiddelmekanismer. 20 trin fordeler sig på de fem procesfamilier. |
| Animationsmønstre | 3 | Opgradering af signalvandring og visuel fokusering. Særskilt kort fremhævelse for de mekaniske og inflammatoriske vævslag. |

## Audit af udgangspunktet

| Eksisterende visning | Observation | Gennemført ændring |
| --- | --- | --- |
| Katalogkort og hovedbillede | Illustrationernes ensartede grid og tegninger havde begrænset dybde. | Et sammenhængende motiveret hovedbillede og et særskilt motiv til kataloget, med billedudsnit til smal skærm. |
| Fire sygdomskort og den tværgående udfordring | De fire små ikoner gik igen, og udfordringen havde begrænset egen identitet. | Fem særskilte omslag med hver sin kliniske eller anatomiske vinkel. |
| Inger, Erik, Louise og Thomas | De flade portrætter gav få personlige kendetegn. | Fire realistisk inspirerede, fiktive patientportrætter, ét pr. person på tværs af samtale og journal. |
| Femur og knogleceller | Trabekler lignede enkeltstående streger, og de tre celletyper havde begrænset morfologi. | Rumligt net og ændringer i forbindelse, tykkelse og porøsitet. Knogleceller placeres i forhold til knogleoverflade og matrix. |
| Knæ og bruskmatrix | Flade ledkonturer og matrixsymboler gav få holdepunkter for smertekilder og funktion. | Sammenhængende hyalinbrusk, patella, menisk, synovium og subkondral knogle. Faste vævssnit og særskilt bøjet stilling. |
| Fingerled og synovium | Inflammation var i høj grad vist gennem farve. | Lokalt fortykket, vaskulariseret væv med pannus og marginal erosion. Selvstændigt vævssnit viser det synoviale cellelag og underlagets kar. |
| Lænderyg, aksialt snit, cauda, nervefibre og ben | Hvirvlerne havde ensartede konturer. Rodpositioner og forskellen mellem rygmarv og nerverødder var svære at aflæse. | Konkret L4–L5-snit, synlig annulus/nucleus, separat conus og rødder, dermatome- og myotommarkører. Side-, tvær-, koronal- og skråprojektion forbindes gennem fælles betegnelser. |
| Smerte og alle fire lægemiddeldiagrammer | Symboler viste processen med begrænset vævskontekst. | Trin med hud, nerve, rygmarv, hjerne, brusk, knogle, membraner, cellekerne og tarm. Tekst, procesmarkører og animation angiver retning og hæmning. |

## Fremstilling og stil

Platformens billeddokumentation beskriver genererede omslag og særskilte 3D-modeller til de interaktive spil. Opgraderingen følger samme praksis og bruger lokal billedhosting. [Platformens billeddokumentation](../../codex-laeringsstier-2-0/billeder.md)

- **Atlasprototypen.** Rolig belysning, tydelig anatomisk orientering og god kontrast ved markeringer i femur og knæ. Dens velafgrænsede vævsflader og kamera er grundlaget for opgavevisningerne.
- **Den filmiske prototype.** Varmt sidelys, dybe petroltoner og tydelige forskelle i vævsstruktur. Det gav større genkendelighed sammen med hjertemotivet på platformen. Stærkt sidelys og kraftige skygger kunne skjule bestemte vævsgrænser. Stilen bruges primært til hovedmotivet og forløbskortene.
- **Redaktionelle motiver.** ImageGen fremstillede hovedmotiv, omslag, portrætter og illustrative procesmiljøer. Manuel faglig gennemgang, farvetilpasning, emnesikker beskæring og WebP-eksport fulgte i ImageMagick. Motiver til undervisning med faste markører har en separat registreret geometri.
- **Undervisningsatlas.** Blender 4.3 og Cycles renderer reproducerbar procedurel geometri med materialestøj, varierende dybde og mindre vævsdetaljer. Hver normal/patologisk billedserie deler ortografisk kamera, lys, beskæring og grundgeometri. Årsagsspecifikke ændringer er kontrolleret i modellen. Kilden ligger i [render-plates.py](render-plates.py). Kør `blender -b -P render-plates.py -- atlas knogle-0 knogle-2` for at genskabe to plader. Produktionsfilerne er WebP i 782 × 578 px.
- **Vævspalet.** Knogle fremstår som elfenben og creme, marv som kobber og rødbrun, brusk blågrøn og perlemorsfarvet, nerver strågule, og synovium mere rødligt ved inflammation. Geometri, position, nummer, navn og relevante forklaringer bærer betydning sammen med farven.
- **Visuelle forbedringsrunder.** Første atlasgennemgang førte til tyndere trabekler, større synlige marvrum og mere dybde i knoglesnittene. Browsergennemgangen førte til større plader på bred skærm og særskilte betjeningsområder på mobil. Den faglige lændegennemgang førte til mere synlig afstand mellem rødderne og til forskellig farve for duralvæg og nerver.

## Anatomisk og faglig gennemgang

- **Knogler.** Det kvalitative tab er primært afbildet i trabeklernes forbindelser og tykkelse samt skorpens porer. Store osteoklaster med flere kerner vises ved resorptionslakunen. Osteoblaster ligger langs en knogleoverflade ved osteoid, og osteocytter ligger i matrix. [OpenStax · Bone Structure](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-3-bone-structure), [OpenStax · Bone Formation and Development](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-4-bone-formation-and-development)
- **Slidgigt.** Brusk, synovium og subkondral knogle afgrænses som selvstændige væv. Normal ledbrusk er uden nociceptiv innervation. Synovial og subkondral påvirkning fremhæves separat. Osteofytter sidder ved ledfladens rand. Synovial irritation og matrixdegeneration kan vises som selvstændige bidrag. [OpenStax · Synovial Joints](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-4-synovial-joints), [Osteoarthritis · Nature Reviews Disease Primers](https://doi.org/10.1038/s41572-019-0100-7)
- **Leddegigt.** Kar og rekrutterede celler vises i det tykkere synovium. Invasivt væv og erosion er afbildet ved ledfladens kant. Vævsforklaringerne følger de eksisterende trin om cytokiner, pannus og sygdomsmodifikation. [Rheumatoid arthritis · Nature Reviews Disease Primers](https://doi.org/10.1038/nrdp.2018.1), [NICE NG100](https://www.nice.org.uk/guidance/ng100)
- **Lænderyg.** I aksialt snit er patientens højre til venstre på billedet. Den udtrædende L4-rod ligger lateralt, og den passerende L5-rod ligger i recessen. L1–L2 angiver det typiske niveau for conus. De længere sakrale rødder fortsætter forbi conus som selvstændige rødder. Oversigten over benet giver typiske L5/S1-fund med plads til variation. [OpenStax · Vertebral Column](https://openstax.org/books/anatomy-and-physiology-2e/pages/7-3-the-vertebral-column), [OpenStax · Central Nervous System](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system), [GIRFT · Cauda Equina Pathway](https://gettingitrightfirsttime.co.uk/pathway-supports-clinicians-to-diagnose-and-treat-cauda-equina-syndrome/)
- **Smerte og farmakologi.** Aδ- og C-fibre adskilles med myelin og tekst. Baghorn og ascenderende bearbejdning er separate trin. Medicinpladerne viser virkningssted og retning med symbolske molekylære modeller. De oprindelige beskrivelser af effekt, usikkerhed, bivirkninger og observationer ligger i de tilknyttede opgaver. [OpenStax · The Action Potential](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-4-the-action-potential), [IASP · Terminology](https://www.iasp-pain.org/resources/terminology/), [Eksisterende fagligt grundlag](../fagligt-grundlag.md)

### Afgrænsning

Skeletpladen er regional og dækker de væsentligste områder for Ingers forløb. Ben- og lændesnit viser typiske relationer og forenklede projektioner. Celleplader illustrerer morfologi og rumlige forhold uden histologisk skalaangivelse. Redaktionsmotiver til kort og forside kan forenkle formen for at indramme et fagligt tema. De interaktive atlasplader er reference ved de konkrete anatomispørgsmål. Vævssnit, molekyler og kliniske billeder er pædagogiske illustrationer. Lægemiddeldiagrammerne anvender symbolske receptorer og proteiner, og de kvalitative modeller leverer illustrative tilstande. Gennemgangen er kildebaseret. Der er endnu ingen uafhængig klinisk fagfællebedømmelse eller afprøvning med studerende.

## Ydelse

Målt i Chromium 141 med særskilt kold browserkontekst for før og efter. Tre kørsler pr. skærm og version. Mobil emulerer Pixel 5 med fire gange langsommere CPU, 120 ms latenstid og 200 kB/s download. Målingen bruger produktionens statiske build via den lokale testserver. Præsentationstid inkluderer den synlige hovedillustration eller atlasplade. Tallene er medianer i testmiljøet. Katalogbilleder, som browseren henter i nærheden af et skift, kan påvirke trafikmængden for begge versioner. [Målinger](performance.json)

| Trin | Desktop før → efter | Mobil før → efter |
| --- | ---: | ---: |
| Spiloversigt kan betjenes | 151 → 160 ms | 994 → 1.503 ms |
| Oversigt inkl. hovedbillede | 204 → 213 ms | 1.073 → 2.033 ms |
| Overført ved oversigt | 104 → 317 kB | 104 → 215 kB |
| Første atlasplade klar | 118 → 150 ms | 994 → 987 ms |
| Laboratoriet inkl. illustration | 103 → 104 ms | 407 → 622 ms |
| Laboratoriets valg til to billedopdateringer | 29 → 28 ms | 36 → 42 ms |

Hovedbilledet er det prioriterede billede. På de almindelige smalle mobillayouts bruger de fire sygdomskort de mindre billedfiler. Øvrige kort og patientportrætter indlæses efter synlighed, og atlasplader hentes ved de relevante opgaver og visuelle tilstande. Billeder ligger lokalt i buildets indholdsfingeraftryk, så en publiceret ændring får en ny URL. Proces- og fremhævelsesanimationer kører kortvarigt, stopper uden for synsfeltet og respekterer systemets valg om reduceret bevægelse. Det separate galleri bruger billedindlæsning efter behov.

## Test og udgivelse

- Galleriet dækker 44 visninger med før/efter-optagelser ved 1440 og 390 px. Det kan desuden åbnes ved 320 og 1920 px. Stilprototyperne ligger efter billedparrene.
- Visualiseringstestene kontrollerer 73 lokale spilbilleder, variantgeometri, billeddekodning, sammenligning, zoom, projektionsskift og tastaturbetjening. Testen i browseren trykker på en konkret anatomisk markør på mobil og kontrollerer normal og reduceret bevægelse.
- Spilregressionen gennemfører alle 84 aktiviteter i de fem moduler. Den afprøver også journal, lokal lagring og flerfaneforløb, repetition, eksport, kritisk feedback, nulstilling og layout fra 320 til 1920 px. Kataloget og de øvrige læringsaktiviteter dækkes af platformens regressionsworkflow.
- Udgivelsen bruger samme build-, regressions- og Pages-workflow som platformen. Galleriet kopieres til `visuel-opgradering/` i det statiske build. Særskilte ændringer i galleriets HTML og billeder udløser udgivelse. Øvrig dokumentation følger det eksisterende lette workflow.
