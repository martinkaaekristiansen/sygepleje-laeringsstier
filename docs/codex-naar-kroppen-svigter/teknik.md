# Teknik, lagring og illustrationer

## Arkitektur

Katalogindgangen i `kinetic-catalog.js` tilføjer et stabilt indholds-ID via platformens almindelige installation af indbyggede stier. Det eksisterende katalog vælger semester og fag. Min læring læser en lille lokal oversigt og genoptager den seneste gemte aktivitet. Opgaveforløb bruger samme hash-navigation som platformen og kan åbnes via stabilt modul- og aktivitets-ID.

`activity-loader.js` indlæser spilmotor, styling og visningsfunktioner ved åbning. Hvert sygdomsmodul og de 12 tværcases har en datamodulfil. Når en aktivitet vises, konstrueres dens SVG fra original geometri. De store fagspecifikke opgavedata indlæses først ved åbning af det relevante forløb. Læringsoversigt og repetition læser alle moduler, når de skal sammenfatte svar.

Bedømmelse og konsekvenser er deterministiske og bruger deklarative svar, forudsætninger, forgreninger og kvalitativt definerede tilstande. En årsagskæde accepteres, hvis alle relevante kort er valgt og alle faglige før/efter-relationer er opfyldt. Forgrenede kliniske valg gemmer den seneste fagligt accepterede intervention til opfølgningen.

## Lagring

Lokal lagringsnøgle er `naar-kroppen-svigter:v1` med `schema: 1`. Modulerne gemmer position, noter, besvarelser, refleksionskladder, forsøg, højeste hjælp, første forsøg og senere korrektion, gennemførelse samt frivillige markeringer og faktiske repetitionsbehov. Browserens Web Locks API bruges, når den er tilgængelig, til at læse og opdatere den nyeste udgave under samme lås. Ændringer er afgrænset til berørte felter, og nyere tekst har forrang frem for ældre kladder. Ved blokeret browserlagring kan spillet anvendes i sessionen med synlig status. Spillet læser eller skriver ingen elevdata på serveren.

Kladder gemmes med kort forsinkelse, med flush ved lukning af dialog, sektionsskift og skjult side. Ved en øjeblikkelig genindlæsning kan en midlertidig, fanespecifik kladde gendannes, indtil den er skrevet til hovedposten. Gemte nulstillingstidspunkter beskytter mod at gamle faner genskaber slettet tekst. Et fremtidigt højere skemaversionsnummer beskyttes mod overskrivning. Ugyldigt JSON håndteres med en læsbar tom session. Nulstil bekræftes i dialogen og gælder kun det valgte forløb eller spillets egen nøgle. Platformens øvrige data ligger i egne nøgler og IndexedDB. Fritekst kan kopieres og eksporteres som UTF-8-tekst.

## Visuelle aktiver

De skematiske SVG-udsnit, de stiliserede patientfigurer og WebP-katalogforsiden er originale aktiver oprettet til projektet. SVG blev tegnet ved hjælp af styrbar geometri, gennemgået med kilderne i indholdsmatricen og rasteriseret til 704 × 396 og 352 × 198 til platformens billedpipeline. Der er ikke brugt tredjepartsbilleder, eksterne fonte eller genererede medicinske detaljer. Kode og illustrationer distribueres som del af repositoryet. Der er ikke hentet aktiver med en særlicens.

To tidlige browserprototyper afprøvede en lys arbejdsflade og en mørkere, bredere diagramflade. Den færdige visning kombinerer den lyse opgaveflade med de mørke vævssnit. De efterfølgende gennemgange behandlede blandt andet globale headerregler, større tekst, mobil fasevælger, visuel sammenligning, tastaturfokus og forklarende forgreninger.

## Tilgængelighed

Betjening bruger semantiske overskrifter, knapper, feltgrupper og dialoger. Hotspots har samme forklaring via tastaturbetjente knapper. Årsagskort kan flyttes gennem almindelige kontroller eller med træk på desktop. Visuelle tilstande har tekst og synligt fokus. Feedback er statusmarkeret og kan få fokus. Systemets indstilling for mindre bevægelse respekteres. Testen omfatter viewport- og tastaturkontrol, to faner, tekstforstørrelse og touch-emulering i den målte mobilprofil. Det er en teknisk kontrol efter relevante WCAG-principper. En fuld WCAG-audit og brugertest med hjælpemidler er ikke gennemført.
