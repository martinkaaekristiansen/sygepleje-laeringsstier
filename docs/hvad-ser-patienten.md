# Hvad ser patienten?

[Åbn rummet på 2. semester](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/hvad-ser-patienten/udforsk) under Sygepleje, Sygdomslære eller Anatomi og fysiologi. Man kan skifte frit mellem simuleringerne. Der er ingen opgaver, tidsgrænse eller registrering af progression.

**Bliv siddende i ro.** Brug aldrig spillet til at orientere dig under gang, kørsel eller patientpleje. Undgå at filme patienter eller private oplysninger. Stop straks ved ubehag. Ved følsomhed for synsindtryk kan man vælge at se et stillbillede sammen med underviseren. Migræneaura, flydere og hallucinationer kan sættes på pause og starter stille ved systemindstillingen for reduceret bevægelse. Spillet tilføjer ingen blink. Lys i de faktiske omgivelser kan stadig variere.

## Betjening

- **Kamera AR** kræver HTTPS eller localhost og tilladelse. Enheden foretrækker bagkameraet. Billedet behandles i browseren, uden mikrofon, optagelse eller upload. Stop via knappen i billedet eller ved at vælge virtuelt rum. Kamerasporet lukkes også ved skjult fane eller navigation væk. Det starter ikke igen af sig selv.
- **Virtuelt rum** åbner uden tilladelser. Træk i billedet, brug piletaster eller zoom med plus og minus. Skift mellem stuen med sygeplejersken og et 360° panorama via rumknappen. Begge rum er fiktive, AI-genererede illustrationer. Detaljer på monitor og udstyr er kun kulisse.
- **VR** viser panoramaet på kompatible WebXR-headsets. Vælg effekt og variant før start. Hold controllerens vælger inde for at sammenligne. På controllere med XR-standardstyrepind kan man vippe til siderne for at skifte effekt og op eller ned for at ændre styrke eller vælge en fast variant. Slip mellem hvert vip. Afslut via systemmenuen. Hvis VR ikke kan starte, kan panoramaet udforskes på skærmen.
- **Synsforstyrrelser** vælges via billedrækken eller ved at trykke på navnet. I lavt landskabsformat bruges navnet. Tryk på billedet for at flytte det simulerede blikpunkt. Der indsamles ingen blikdata. **Sammenlign** viser normalt syn til venstre for den flytbare skillelinje. Brug piletaster på skillelinjen eller træk i den. **Skjul menu** eller H viser det påvirkede syn alene. Tryk i billedet eller på H for at få menuen tilbage.
- **Faglig viden** viser et klinisk eksempel, hverdagskonsekvenser, plejehensyn og kildelinks. Fagteksterne følger med ved download til offlinebrug. Eksterne kilder kræver internet.

## Fagligt grundlag og begrænsninger

Billederne er illustrative tilnærmelser til udvalgte symptomer. De kan ikke bruges til diagnostik eller måling af synsevne. Styrken angiver den grafiske effekt. Udfald kan i virkeligheden opleves som fravær af detaljer uden et tydeligt mørkt område. Simulationen tager ikke højde for individuelle forskelle i kompensation, øjenbevægelser eller samspil mellem øjnene. Plejeeksemplerne er didaktiske forslag og bør gennemgås af fagansvarlig i sammenhæng med lokale instrukser.

| Tilstand | Valg i simuleringen og kilder |
| --- | --- |
| Synsfeltsudfald efter apopleksi | Samme halvdel af synsfeltet påvirkes på begge øjne. Højre eller venstre side vælges direkte. [NICE NG236, 1.8](https://www.nice.org.uk/guidance/ng236/chapter/Recommendations#vision) |
| Grå stær | Sløring, tab af farvemætning og mere blænding i lyse områder. [NHS](https://www.nhs.uk/conditions/cataracts/) |
| Grøn stær | Lokal, bueformet reduktion af kontrast og detaljer uden for centrum. [RNIB](https://www.rnib.org.uk/your-eyes/eye-conditions-az/glaucoma/) |
| AMD | Forvrængning og tab af detaljer centralt. [NHS](https://www.nhs.uk/conditions/age-related-macular-degeneration-amd/symptoms/) |
| Farveblindhed | Tre former for dikromasi. Matricer ved 1,0 fra [Machado, Oliveira og Fernandes (2009)](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html) anvendes i lineært RGB. [NHS](https://www.nhs.uk/conditions/colour-vision-deficiency/) |
| Visuelle hallucinationer ved psykose | Et ikke-truende eksempel med farvede, sommerfuglelignende figurer. Hverken alle psykoser eller alle synshallucinationer er ens. [NHS](https://www.nhs.uk/mental-health/conditions/psychosis/symptoms/) |
| Migræneaura | Et zigzagfelt, der roligt ændrer udbredelse. Tidsforløbet er forkortet og gentaget. [International Headache Society, ICHD-3](https://ichd-3.org/1-migraine/1-2-migraine-with-aura/) |
| Nærsynethed og langsynethed | To afstandsplaner med læsekort i forgrunden og hele omgivelserne i baggrunden. Ingen afstandsmåling eller simulering af dioptrier. [NHS om myopi](https://www.nhs.uk/conditions/short-sightedness/) og [hypermetropi](https://www.nhs.uk/conditions/long-sightedness/) |
| Tunnelsyn | Koncentrisk indsnævring med bevaret centralt udsnit. [RNIB om retinitis pigmentosa](https://www.rnib.org.uk/your-eyes/eye-conditions-az/retinitis-pigmentosa/) |
| Dobbeltsyn | Forskydning i tre retninger. [NHS](https://www.nhs.uk/symptoms/double-vision/) |
| Diabetisk retinopati | Et eksempel fra et senere symptomgivende stadie med uregelmæssige pletter og sløring. [NHS](https://www.nhs.uk/conditions/diabetic-retinopathy/) |
| Flydere | Bløde, gennemsigtige tråde, ringe og prikker med efterslæb. [NHS](https://www.nhs.uk/symptoms/floaters-and-flashes-in-the-eyes/) |

## Teknik og afprøvning

Spillet indlæses via den fælles aktivitetsindlæser. WebGL 2 behandler videobilleder og lokale WebP-billeder i samme shader. Statiske visninger gentegnes kun ved ændringer. Kamera og bevægelige effekter på skærmen sigter mod 30 billeder/s. Ved manglende eller mistet WebGL bruges Canvas 2D med lavere opløsning, fladt panoramabillede og enklere effekter. VR bruger headsettets billedrytme og hver visnings projektion og rotation. Panoramaet er monoskopisk uden parallakse ved fysisk flytning.

Kør efter installation af projektets testafhængigheder og Playwright-browsere.

```sh
npm run test:syntax
npm test
npm run build
npm run test:browser:smoke
node scripts/ci/run-browser.js task '{"id":"vision","group":"vision"}'
VISION_BROWSER=webkit node scripts/ci/run-browser.js task '{"id":"vision-webkit","group":"vision"}'
node scripts/ci/run-browser.js task '{"id":"pwa","group":"pwa"}'
```

Den syntetiske kameratest og den simulerede XR-session i Chromium dækker integrationen. WebKit på Linux giver supplerende motordækning. Følgende skal kontrolleres på fysiske enheder.

1. På iPhone i Safari og på Android i Chrome, også som installeret webapp, afprøves tilladelse, afslag, bagkamera, rotationsskift, skærmlås og tilbagevenden. Kontrollér kameraindikatoren efter stop.
2. Afprøv rammehastighed, læsbarhed, varmeudvikling og komfort på en ældre telefon i både kamera og panorama. Sammenlign farver, ansigter og tekst ved flere lysniveauer uden at flytte dig fra stolen.
3. På et WebXR-headset kontrolleres øjenvisninger, hoveddrejning, panoramaets samling, styrepind, sammenligning og afslutning. Kontrollér rolig visning og eventuelt ubehag i korte, siddende sessioner.
4. Lad en underviser og gerne personer med relevant synserfaring vurdere effekternes begrænsninger, sproget og plejeeksemplerne.
