# Når kroppen svigter · Redesign af gameplay

[Spil på GitHub Pages](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/naar-kroppen-svigter/oversigt) · [Faglig indholdsmatrix](indholdsmatrix.md) · [Før/efter-billeder](skaermbilleder.md)

Udgangspunktet er main ved [`04b84d50d7a8d0854e6877b756967a98c1d9fe45`](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/tree/04b84d50d7a8d0854e6877b756967a98c1d9fe45). Arbejdsgrenen er `naar-kroppen-svigter-gameplay`.

Implementeringen ligger i commit [`e363d0d07b5c107500f24bd4573d7c7409e1c0eb`](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/e363d0d07b5c107500f24bd4573d7c7409e1c0eb).

[Verificeret merge og offentlig udgivelse](udgivelse.md)

## Det oprindelige forløb

Browsergennemgangen gennemførte alle 84 aktiviteter, inklusive 72 aktiviteter i de fire patientforløb. Hvert almindeligt patienttrin viste 16 aktive navigationsvalg på desktop. Otte faseknapper stod ved siden af spilhovednavigation og knapper til forrige og næste aktivitet. Alle 84 skærme lod brugeren gå videre uden at løse aktiviteten først. Ved begyndelsen kunne endda patientsamtalen afsluttes uden at åbne én eneste oplysning. Patientens portræt dukkede op i samtale og journal, to af skærmene i hvert patientforløb. Patienten var omtalt i flere opgaver, men der var få steder, hvor brugerens egne fund faktisk ændrede det næste trin.

De fire patientforløb havde 25 traditionelle quizzer med enkeltvalg, flervalg eller match. Den tværgående udfordring lagde 12 tilsvarende opgaver oveni. Fire laboratorier, fire årsagskæder og fire anatomiske udpegninger havde en målbar aktiv komponent. I andre opgaver var interaktionerne i høj grad nøgler til forklarende tekst. De kunne genbesøges, men afgørelsen om at læse dem havde sjældent betydning for progressionen. Brugerfladen gentog fasen, opgavenummer, opgavens navn og individuelle statusberegninger. Formuleringer som »resorption«, »synovial aktivitet« og »ridebuksesensibilitet« stod flere steder uden en kort forklaring i daglig tale.

## Missioner og ny mekanik

| Patient | Undersøgelse og forsøg | Anvendelse og afslutning |
| --- | --- | --- |
| **Hjælp Inger på benene igen** | Spørg til faldet, tiden før det og målet om toilettet. Find knogleskal, trabekelnet og osteoklast. Flyt to skydere, sammenlign under samme belastning, og følg, hvordan et brud kan give smerte. | Forklar bruddet med hendes fald som fund. Afprøv en støttet plan og justér efter svimmelhed. Inger har en aftale om næste forsøg. |
| **Få Erik tilbage i haven** | Find knæets smertekilder. Bøj det raske knæ, sammenlign brusk, og ændr brusk og ledhinde hver for sig. Følg, hvordan et signal kan dæmpes eller forstærkes. | Forklar, hvordan ledhinden og knoglen under brusken kan bidrage samtidig. Aftal en tur til haven med små trin. Justér efter det, Erik mærker på trappen. |
| **Giv Louise hverdagen tilbage** | Undersøg et fingerled og ledhinden tæt på. Se kar og immunceller. Vælg kort eller vedvarende immunaktivitet, og sammenlign tykkelse, pannus og vævsskade. | Forbind hævelse og stivhed med hendes funktion. Afprøv delvis støtte til påklædning og madlavning. Følg, hvor hun fortsat har brug for hjælp. |
| **Find årsagen til Thomas’ smerter** | Se ryggen fra flere vinkler. Find den ydre ring, den bløde kerne, nerveroden og forbindelsen til foden. Flyt diskusforandringen, og se forskel på tryk og lokal irritation. | Forklar udstrålingen, afprøv en plan med aktivitet eller hvile og følg funktionen. I et særskilt akutscenarie skal de nye blære- og føleforstyrrelser udløse akut hjælp før andre handlinger. |
| **Kan du kende forskel?** | Tolv korte patientmøder viser relevante journalfund og oplysninger i takt med undersøgelsen. Udvalgte cases åbner et anatomisk udsnit, før brugeren vurderer betydningen. | Forbind fund med forklaring, eller begrund den næste handling. Rasmus’ nye blæresymptom åbner den akutte beslutning med det samme. |

Den studerende veksler mellem at undersøge, manipulere, afprøve, forklare og følge op. Fra et nyt patientmøde kontrollerer opgaven, at de centrale oplysninger er fundet, før næste trin låses op. Atlaspladerne genbruges med direkte trykfelter, tastaturknapper og skalaer. Laboratorierne viser kvalitative konsekvenser. Årsagskort accepterer flere rækkefølger, når de respekterer faglige forbindelser. Et konkret patientfund indgår i forklaringen og begrundelsen for plejen. Kliniske valg fører til skrevne opfølgninger. Ingen sygdom forsvinder som belønning.

Én primær knap skifter fra undersøgelse til afprøvning eller næste trin efter behov. Patientnavn, mål og fire delmissioner står over arbejdsfeltet. Værktøjer samler noter, opslag, repetition, læringsoversigt, sygdomssammenligning og faglige øvelser. Kilder og dybere forklaringer åbnes ved det trin, de vedrører. Hjælpen starter med et lille spor og ender med faglig vejledning. Gemte missionstrin skelner mellem en selvstændig og en vejledt løsning.

De gamle svar, noter, gennemførelser og aktivitets-ID'er bliver ved med at ligge i `naar-kroppen-svigter:v1`. Missionsdata ligger i et særskilt felt i samme lokale lager. Gamle forsøg kan genåbnes fra øvelsesmenuen eller fra direkte links. Den nye undersøgelsesvej kræver sine egne indsamlede fund. Det giver både adgang til den gamle progression og et retvisende udgangspunkt for ny læring.

## Prototype og sproglig kvalitet

Den første komplette Inger-prototype blev gennemgået i en browser. Den første forbedring rettede den globale sidetoptypografis påvirkning af portræt, patienttekst og primær knap. Den næste prøve brugte touch til at vælge en præcis struktur i et område med tætte markører. Den forbedrede version giver også tydeligere håndtering af fornyet vævsvalg og kortere vej til feedback.

| Før | Efter |
| --- | --- |
| Lavenergitraumet gør knogleskørhed relevant at undersøge. | Inger brækkede hoften ved et mindre fald. Undersøg, om knogleskørhed havde svækket hoften. |
| Vælg aktivitet for resorption og dannelse. Forudsig nettoeffekten. | Flyt skyderen for de celler, der bryder knogle ned. Flyt derefter skyderen for dem, der bygger knogle op. |
| Find en innerveret smertekilde. | Brusken har ingen smerteførende nerveender. Undersøg brusken, knoglen under den og ledhinden. |
| Indstil immunaktiviteten i synovialmembranen. | Se, hvad immunforsvaret gør ved ledhinden. |
| Skift mellem sagittalt overblik og aksialt snit. | Se ryggen fra siden eller vælg diskus tæt på. |

Sproget på hovedvejen er skrevet med patientens ord og korte situationer. Fagudtryk introduceres tæt ved en konkret struktur eller handling. Den faglige gennemgang inkluderede også den oprindelige øvelsesvej, atlasbetegnelser, farmakologi, ordlisten og de tolv minicases. Se indholdsmatricen for de faglige forbindelser.

## Målt før og efter

Optællingen følger de fire patientforløbs hovedvej. Start, overgang og test af afslutning sker i en tom browserprofil. Den gamle vej gennemfører de oprindelige opgaver. Den nye gennemfører alle delmissioner. I klikmålingen tæller tastaturaktiveringer af en knap som klik. Direkte udfyldning af felter og simulering af skydertræk i testkoden tælles særskilt fra klik. Ingers måling omfatter også et hjælpespor og åbning af repetition. [Rå browserdata](browsertest.json)

| Mål | Før | Efter |
| --- | ---: | ---: |
| Synlige navigationsvalg på et typisk patienttrin | 16 | 2–3 |
| Patientskærme fra første møde til afslutning | 72 | 33 |
| Patientskærme med konkurrerende knapper til at tjekke og gå videre | 72 | 0 |
| Synlige ord ved første visning på patientskærmene samlet | 4.895 | 2.887 |
| Vejledende LIX for almindelige opgaveinstruktioner og situationsbeskrivelser | 47 | 29 |
| Rene enkeltvalg, flervalg eller match på hovedvejen, inklusive udfordringen | 37 | 2 direkte akutte beslutninger |
| Hovedaktiviteter med aktiv undersøgelse, forsøg eller sammenhængende klinisk handling | 12 | 35 af 41 |

Den sidste linje bruger en konservativ definition. De fire signalforløb, hvor den studerende følger en fast vej før udpegningen, tælles ikke med. Afslutningssiderne tæller ikke som aktiviteter. Den gamle browsergennemgang identificerede konkurrerende veje som teoretisk uklarhed, ikke som målt tvivl hos studerende. Den nye gennemgang fandt en enkelt primær opgavehandling i de målte visninger, inklusive de trin, hvor handlingen først bliver aktiv efter fund eller et forsøg.

| Centralt forløb | Klik før | Klik efter |
| --- | ---: | ---: |
| Inger | 59 | 40 |
| Erik | 54 | 37 |
| Louise | 38 | 36 |
| Thomas | 54 | 44 |
| Kan du kende forskel? | 39 | 98 |

I udfordringen bruger de ekstra handlinger tid på at stille spørgsmål, åbne et vævsudsnit hvor relevant og anvende fundene. Den gamle rute præsenterede alle oplysninger sammen med svarene på én gang. De fire samlede patientforløb gik fra 205 til 157 klik i browsergennemgangen.

## Performance

Medianen af tre Chromium-kørsler pr. version og skærm i et lokalt produktionsbuild. Mobil var en emuleret Pixel 5 med fire gange langsommere CPU, 120 ms latenstid og 200 kB/s download. Oversigten måles fra kataloget. Laboratoriet måles, når den relevante illustration er klar. Den nye rute bruger det normale klik fra atlas, mens det tidligere laboratorium kunne åbnes direkte. Netværksaktivitet fra en foregående skærm kan fortsætte efter et skift. [Målinger](performance.json)

| Visning | Desktop før → efter | Mobil før → efter |
| --- | ---: | ---: |
| Spiloversigt og synligt hovedbillede | 159 → 115 ms | 2.875 → 3.058 ms |
| Ingers samtale og portræt | 67 → 60 ms | 852 → 1.108 ms |
| Knoglelaboratorium med illustration | 55 → 179 ms | 579 → 1.032 ms |
| Ændring af kontrol til to billedopdateringer | 2 → 17 ms | 11 → 19 ms |

Den gamle kontrol ændrede kun indstillingen, før brugeren afprøvede sin forudsigelse. I det nye laboratorium ændrer kontrollen både indstillingen og det viste væv. De realistiske WebP-plader genbruges og indlæses efter behov. Det almindelige katalog indlæser fortsat kun spillet, når det åbnes.

## Kvalitetssikring og begrænsninger

Browserregressionen gennemfører fire nye patientmissioner, tolv kliniske cases og de 84 bevarede øvelser. Den afprøver også direkte tryk i atlas, tastatur, bevægelsesindstillinger, akut feedback, gemte noter, genindlæsning, nyt og gammelt lagerformat og repetition. Den visuelle kontrol dækkede 320, 390, 768, 1440 og 1920 px. Axe fandt ingen overtrædelser i de udvalgte missionsvisninger ved 390 og 1440 px. [Tilgængelighedsmåling](tilgaengelighed.json)

Knæbøjning bruger to anatomisk registrerede stillinger. Vævsændringer er illustrative og kvalitative. De beregner ingen risiko, tid, styrke eller klinisk effekt. De øvrige kroppes smerteplader genbruger de samme fire biologiske stationer med en patientrettet opgave. Sproglig og faglig gennemgang er foretaget med de eksisterende undervisningskilder og det dokumenterede anatomiske grundlag. Browserforløb kan ikke erstatte brugertest med rigtige sygeplejestuderende. Der er endnu ingen afprøvning med studerende eller uafhængig klinisk fagfællebedømmelse.

Alle 370 Node-tests og den lokale browsergennemgang af de nye missioner og de 84 bevarede øvelser bestod. Produktionsbuild og `git diff --check` bestod.
