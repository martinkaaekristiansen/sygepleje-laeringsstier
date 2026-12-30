# Kreatininets rejse

Åbn [spillet på 2. semester](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/kreatininets-rejse/creatinine-easy) under Anatomi og fysiologi.

## Følg molekylet

Vælg næste stop med mus eller touch. Med tastatur vælger du side med piletasterne og bekræfter med Enter. Du har to liv. Ved en fejl får du en kort forklaring. Spillet gemmer fremskridt på enheden og kan genoptages fra kataloget eller Min læring.

- **Let** har 14 valg med danske navne.
- **Mellem** har 23 valg med hjertekamre og nefronets enkelte afsnit.
- **Svær** har 32 valg med hjerteklapper, nyrepapil, nyrebæger og latinske betegnelser.

Træk med fingeren eller musen, eller brug W, A, S og D for at kigge rundt. Dobbelttryk, dobbeltklik eller tryk på Home for at se frem igen. Med et kompatibelt VR-headset kan du vælge **Start VR** i spillet og pege på svarene.

Vælg **Spring frem** for at komme direkte til næste stop. **Spilmenu** sætter bevægelsen på pause. Spillet følger også enhedens indstilling for reduceret bevægelse. Hvis WebGL mangler, kan du fortsætte med kropskort og tekst.

## Hvilken vej følger vi?

Kreatinin dannes løbende i musklerne ved omdannelse af kreatin og kreatinfosfat. Molekylet er allerede opløst i blodplasmaet ved start i højre overarm. Det følger venerne gennem den øvre hulvene, højre hjertehalvdel, lungekredsløbet og venstre hjertehalvdel til aorta. Vi følger en gren til højre nyre.

Vi følger ét molekyle, der filtreres fra glomerulus til kapselrummet i Bowmans kapsel. En del af plasmaet fortsætter i den fraførende arteriole. En mindre del af kreatininet i urinen stammer fra tubulær sekretion. I spillet følger vi det filtrerede molekyle, mens vand og andre stoffer genoptages.

Gennem proksimale tubulus, Henles slynge og distale tubulus når molekylet samlerøret. Urinen fortsætter via papil og nyrebægre til nyrebækkenet. Urinlederen fører urinen til blæren. Ved vandladning løber den ud gennem urinrøret.

Kameraet følger molekylet indefra hele vejen gennem nyren og urinvejene. I nyren skifter kropskortet til et nefron. Den gule prik viser, hvor molekylet er. Når molekylet forlader urinrøret, ser du det falde ned i toilettet. Transporttider, farver, afstande og molekylets størrelse er tilpasset undervisning. Karforgreninger og filterets lag er forenklede.

## Test

Spillet genbruger den lokale Three.js-motor, kredsløbet, lyd, rutevalg og lagring fra de øvrige rejser. Kør `npm test` og `npm run build`. Med Playwright og Chromium kan du teste den byggede udgave med følgende kommando.

```sh
node scripts/ci/run-browser.js task '{"id":"creatinine","group":"creatinine"}'
```
