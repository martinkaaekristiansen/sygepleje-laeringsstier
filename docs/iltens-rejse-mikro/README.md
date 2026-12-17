# Iltens rejse · fra luftvej til hæm

Udgangspunktet er main ved `3b6d446`. Spillet hører til anatomi og fysiologi på første semester. Det indlæses via aktivitetsvisningen, gemmer fremskridt under `iltens-rejse` og deler modeller, prøvesystem og lydsyntese med andre spil. Ændringerne er afgrænset til iltspillets moduler, CSS, test og dokumentation. De 58 stop, begge indgange, begge lunger, valg af udgang, tre niveauer, prøveformat og gemmeformat er bevaret. Ingen nye pakker, lydfiler eller eksterne modeller.

## Prioritering og iteration

1. **Fysiologi først.** Før fulgte alle små O₂-par faste parallelle baner mod blodet. CO₂ bevægede sig kun den modsatte vej. Nu krydser begge gasser i begge retninger med uregelmæssig bevægelse og hver sin nettoretning. Den fremhævede O₂ følger en forkortet eksempelbane. Den studerende vælger mekanisme og kan gentage animationen uden at få flere point. Det er en passiv proces. Den bruger ingen ATP.
2. **Luftveje og alveole.** Før stod lige cilier med regelmæssige mellemrum. Syv karbuer mødtes foran udvekslingsstedet. I første iteration blev der tilføjet overfladestruktur, variation i cilierne, et forbundet kapillærnet og en makrofag. Billedkontrollen viste stadig mørke huller ved alveolegangen, og en tekstboks dækkede en del af hæmoglobinet.
3. **Sammenhæng og læsbarhed.** I anden iteration blev udposningerne syet til de samme koordinater som væggen, tilstødende tværsnit rettet ind og teksten gjort smallere. Menuens løse anatomietiketter blev fjernet. Lysere markering skelner det fulgte molekyle fra de øvrige. Efter anden kontrol blev åbningerne afrundet, og kameraet drejet tættere ind langs barrieren. Lyse striber viser luftstrøm i udvalgte ledende luftveje. De går fra blå til gyldne i næsen under inspiration. De er grafiske retningsmarkører. Støv og bakterier følger fortsat slimlaget mod svælget.
4. **Ressourcer.** Genbrug af instanser til bruskringene, enklere fjerne erytrocytter, samlede tynde karforbindelser, færre unødige ændringer af lærredets størrelse og mere lokal synlighed af hovedet. En lille proceduregenereret tekstur bruges på flere slimhinder. Den eksisterende adaptive opløsning og lyd med luft, hjerte og flow er bevaret. Korte skift viser først ventetekst efter 300 ms.

## Billeder

Venstre er udgangspunktet og højre er ændringen. De rene 3D-billeder er taget i Chromium via projektets inspektør ved samme stop og kamerastyring. Billedfeltet er forskudt mod højre i denne lave visning for at give plads til styringen. Skærmbilleder af brugerfladen er taget særskilt. Tidspunktet kan afvige lidt ved bevægelse og skift af skærmstørrelse.

| Område | Før | Efter |
|---|---|---|
| Niveauvalg | ![Niveauvalg før](billeder/menu-foer.jpg) | ![Niveauvalg efter](billeder/menu-efter.jpg) |
| Inspiration | ![Inspiration før](billeder/start-foer.jpg) | ![Inspiration efter](billeder/start-efter.jpg) |
| Næse | ![Næse før](billeder/nose-foer.jpg) | ![Næse efter](billeder/nose-efter.jpg) |
| Trachea | ![Trachea før](billeder/trachea-foer.jpg) | ![Trachea efter](billeder/trachea-efter.jpg) |
| Bronkiole | ![Bronkiole før](billeder/bronchiole-foer.jpg) | ![Bronkiole efter](billeder/bronchiole-efter.jpg) |
| Respiratorisk bronkiole | ![Respiratorisk bronkiole før](billeder/respiratory-foer.jpg) | ![Respiratorisk bronkiole efter](billeder/respiratory-efter.jpg) |
| Alveolegang | ![Alveolegang før](billeder/duct-foer.jpg) | ![Alveolegang efter](billeder/duct-efter.jpg) |
| Alveole | ![Alveole før](billeder/alveolus-foer.jpg) | ![Alveole efter](billeder/alveolus-efter.jpg) |
| Partialtryk | ![Partialtryk før](billeder/ui-oxygen-diffusion-foer.jpg) | ![Partialtryk efter](billeder/ui-oxygen-diffusion-efter.jpg) |
| Barriere ved 5 s | ![Barriere ved 5 s før](billeder/oxygen-diffusion-foer.jpg) | ![Barriere ved 5 s efter](billeder/oxygen-diffusion-efter.jpg) |
| Binding | ![Binding før](billeder/ui-hb-binding-foer.jpg) | ![Binding efter](billeder/ui-hb-binding-efter.jpg) |
| CO₂ retur | ![CO₂ retur før](billeder/co2-diffusion-foer.jpg) | ![CO₂ retur efter](billeder/co2-diffusion-efter.jpg) |
| Alveolegang retur | ![Alveolegang retur før](billeder/out_duct-foer.jpg) | ![Alveolegang retur efter](billeder/out_duct-efter.jpg) |
| Mobil i højformat | ![Mobil i højformat før](billeder/phone-hb-binding-foer.jpg) | ![Mobil i højformat efter](billeder/phone-hb-binding-efter.jpg) |

[Se 20 sekunders klip af trachea, diffusion og hæmoglobin](rejse.mp4) · [Målinger og testdata](kontrol.json)

Klippet er samlet af 160 billeder fra spillets WebGL-lærred i Chromium ved otte billeder pr. simuleret sekund. Det viser udvalgte sekvenser uden betjeningspanel, lyd og mellemliggende rejsetid. Kameraet er sat direkte for hvert billede. Klippet kan downloades, hvis GitHub ikke afspiller det.

## Ydelse

Chromium 155 med SwiftShader på to virtuelle CPU-kerner. Begge versioner blev målt efter hinanden uden konkurrerende browsertests. Playwright indlæste først iltmodulerne fra den oprindelige main og derefter de nye i en frisk browserkontekst. Projektets inspektør brugte 900 × 560 CSS-pixel, lav kvalitet og renderfaktor 0,8. Stop i samme rækkefølge som tabellen, med højre lunge, ved 5 sekunder for trachea, diffusion, binding og vævsafgivelse. Tallene er før → efter.

| Stop | Trekanter | Tegnekald | ms pr. billede med synkron læsning | FPS i separat måling |
|---|---:|---:|---:|---:|
| Trachea | 63092 → 58916 | 33 → 23 | 266 → 281 | 1,57 → 1,69 |
| Alveole | 161664 → 49512 | 39 → 37 | 256 → 255 | 1,56 → 1,79 |
| O₂-diffusion | 170792 → 61160 | 53 → 52 | 441 → 398 | 1,08 → 1,10 |
| Hæmoglobin | 123400 → 61928 | 62 → 56 | 371 → 393 | 1,23 → 1,36 |
| Venstre ventrikel | 69992 → 69992 | 49 → 49 | 369 → 325 | 1,35 → 1,45 |
| O₂ til væv | 39772 → 24292 | 23 → 24 | 216 → 191 | 2,05 → 2,44 |

Efter tre opvarmningsbilleder blev 12 billeder målt med `renderAt` og `readPixels` på én pixel. FPS er målt separat over 15 intervaller mellem `requestAnimationFrame` med rendering og uden synkron læsning. Simulationstiden for baggrundsbevægelse rykkede 50 ms pr. billede. Den ene måling er derfor ikke den reciprokke af den anden. Den lave billedhastighed viser begrænsningen ved softwaregrafik. Der er ikke dokumenteret en bestemt FPS på almindelig hardware.

Inspektørens opstart fra navigation til klar 3D-verden tog 3,68 → 3,09 s i én måling per version. Efter de seks stop talte Three.js 96 → 91 geometrier og 6 → 8 teksturer. Dette er ressourceantal, ikke hukommelsesforbrug i bytes. Strukturen i den nye overfladetekstur er 256 × 256 RGBA-pixel med mipmaps. Modeldata frigives ved lukning som hidtil.

Ved alveolen faldt trekanttallet ca. 69 %, primært fordi små blodlegemer i baggrunden bruger en enklere model. Den synkrone tid var omtrent ens. Diffusion blev ca. 10 % hurtigere i denne måling. Trachea og hæmoglobin tog ca. 6 % længere med synkron læsning. En tidligere måling af trachea gav 297 ms. Efter den blev slimlagets dobbelte tegnearbejde reduceret og ringe og luftspor gjort enklere. Den synlige alveole kræver ekstra geometri allerede i alveolegangen for at undgå et mørkt hul. Korte måleserier og variation også i uændrede scener begrænser konklusionerne.

## Faglige valg og afgrænsning

- Som eksempel ved havniveau i hvile vises alveolært pO₂ omkring 13,3 kPa og tilstrømmende blandet venøst pO₂ omkring 5,3 kPa. Det er afrundede illustrative værdier svarende til ca. 100 og 40 mmHg. De er ikke individuelle målinger. Det er partialtrykket af opløst ilt, der driver diffusion. Antallet af synlige molekyler angiver hverken en koncentration eller forholdet mellem gasfluxene.
- Teksten følger type I-epitel, basalmembraner med minimalt mellemvæv på den tynde side, endotel, plasma og passage til erytrocytten. Type II-celler og surfaktant er bevaret. Makrofagen er en illustreret celle med forklarende etiket. Fagocytose er ikke simuleret.
- Ét hæmoglobin med fire hæmgrupper er forstørret. Ilt kan bindes reversibelt til Fe²⁺ og frigøres i vævet. Lidt O₂ transporteres opløst. Fuldt belagt hæmoglobin er et eksempel. Der er ingen beregning af mætning, pH eller hæmoglobinets affinitet. Et andet molekyle følges tilbage som CO₂.
- Flere luftvejsvalg bruger nu et nærliggende forkert trin i stedet for gentagne valg af spiserøret. To nye prøveemner handler om lige partialtryk og om øget diffusionsafstand ved væskeophobning. Flere forklaringer kommer efter svaret. Der er fortsat mange vejvalg på svært niveau.
- Spillet styrer fremdriften. Træk, berøring og piletaster ændrer blikket, så man ikke skal kunne navigere frit gennem tredimensionelt væv. Gentagelse er tilgængelig under O₂-diffusion, hæmoglobinbinding, iltafgivelse og CO₂-diffusion. Ingen eksisterende niveauer eller spiltilstande er fjernet.

## Testomfang

- `npm test` bestod med 384 af 384 tests. Nye tests dækker nettoretning og modgående bevægelse for begge gasser, retningsskift og reduceret bevægelse for luftstrøm samt tætte samlinger ved udposninger i begge lunger. `npm run test:syntax` kontrollerede 270 JavaScript-filer. `npm run build` producerede 325 kildefiler og 7.982.442 bytes i Pages-artefaktet.
- Før og efter blev to bestemte kombinationer gennemført i Chromium med Playwright fra menu til sluttest. Svært niveau på computer gik via næse, højre lunge og mund. Mellem på emuleret touch gik via mund, venstre lunge og næse. Begge nåede 58 stop og 5/5 med automatiske korrekte svar. Testuret var sat til 8×. De øvrige kombinationer er dækket af logiktests. Resultaterne dokumenterer gennemførlighed, ikke læringsudbytte. Spillets egen inspektør blev også brugt til at undersøge alle 58 stop ved faste positioner.
- `oxygen-physiology`, `oxygen-visibility`, `oxygen-state`, `oxygen-audio` og `oxygen-layout` bestod. 64 projektioner af molekyler i begge lunger og forskellige skærmformater blev kontrolleret. 27 layouttilfælde dækkede ni størrelser fra 320 × 568 til 1280 × 800, herunder 568 × 320 i landskab. Gentagelse af diffusion blev desuden aktiveret i browseren. Lydtesten kontrollerer tilstand og indstillinger. Lydens subjektive kvalitet er ikke vurderet.
- `oxygen-build` bestod på den byggede underside. `smoke-games` ramte først 90 sekunders timeout i blodspillet under samtidige softwaregrafiktests. Ved isoleret gentagelse bestod blod-, fordøjelses- og iltspillet på både computer og mobilvisning. Der blev ikke ændret i de andre spil eller CI.
- De to fulde gennemspilninger og regressionskontrollen ligger før sidste optimering af bruskringe, luftspor og slimlag. Derefter blev build, syntaks, alle 384 tests og en visuel kontrol af de berørte områder gentaget. Den fulde browserpakke for alle aktiviteter er ikke kørt.

## Samlet kvalitetsvurdering

Skøn på en skala fra 1 til 10 baseret på gennemspilninger, billeder og målinger. Der er ingen brugerundersøgelse bag tallene.

| Kategori | Før | Efter | Begrundelse |
|---|---:|---:|---|
| Grafik | 4 | 6 | Fra glatte flader til tekstur, farvevariation og karforbindelser. Ansigtet og flere tunneller er fortsat tydeligt stiliserede. |
| Anatomi | 6 | 7 | Sammenhængende alveoleåbninger og makrofag. Forgreningerne og kapillærnettet er forenklede. |
| Fysiologi | 6 | 8 | Begge retninger, nettoflux, tryk, passiv passage og reversibel binding er nu adskilt. |
| Visuel sammenhæng | 5 | 7 | Bedre samlinger og kamera ved barrieren. Små skel mellem tværsnit er stadig synlige. |
| Narrativ sammenhæng | 7 | 8 | Proces og foregående stop følger rejsen. Udånding har egne forklaringer. |
| Gameplay | 6 | 7 | Centrale processer kan gentages uden tab af point. Spillets tempo styres primært af systemet. |
| Intuitiv navigation | 6 | 7 | Klar introduktion, mere kontekst og færre etiketter. Centrering er fortsat i indstillingerne. |
| Didaktik | 6 | 8 | Lagvis passage og anvendelsesspørgsmål. De korteste forklaringer kan kræve gentagelse. |
| Engagement | 5 | 6 | Flere bevægelige detaljer og mulighed for at udforske. Ingen observation af studerende endnu. |
| Mobiloplevelse | 6 | 7 | Layoutkontrol og touchforløb bestået. Mindste formater kan kræve rulning. |
| Ydelse | 5 | 6 | Markant mindre geometri ved gasudveksling. Softwaregrafik er fortsat langsom. |
| Teknisk kvalitet | 7 | 8 | Mere genbrug, målrettede tests og uændret gemmeformat. De største 3D-moduler er stadig omfattende. |

**Samlet skøn er 6 før og 7 efter.** Næste prioritet er test med førsteårsstuderende på fysiske iOS- og Android-enheder. Bed dem forklare, hvad der sker ved ens partialtryk, og hvorfor CO₂ på hjemvejen er et andet molekyle. Mål samtidig billedhastighed, varmeudvikling og hukommelse på de enheder. Dernæst bør ansigt, forgreninger og overgangen til hjerteklapper have en særskilt modelgennemgang. Lad en underviser gennemgå fagligheden før brug i undervisningen.
