# Kroppen indefra

[Åbn spillet på 4. semester](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/kroppen-indefra/udforsk). I kataloget kan du hente det til offlinebrug. Det registrerer ingen point eller gennemførelser.

## Betjening

- Vælg et organsystem og tryk på **Start udforskning**. Hver bane starter ved sit anatomiske udgangspunkt.
- Brug de danske og latinske navne på knapperne **Frem** og **Tilbage**. Piletasterne til venstre og højre følger samme rute. Ved forgreninger kan du vælge vej direkte. Kredsløbet går i ring. Ved de øvrige baners yderpunkter kan du vende om.
- Åbn **Oversigt** for at hoppe til en struktur. Sygdomme står under de steder, hvor de kan undersøges. Vælg **Rask** for at sammenligne fra samme synsvinkel.
- Kig rundt ved at trække, eller brug W, A, S og D. Zoom med musehjulet eller plus og minus. Dobbelttryk, Home eller sigtekornet centrerer udsynet. Mærkeikonet viser diskrete navne på udvalgte detaljer. Informationsknappen skjuler eller viser fagtekst og praksiseksempel.
- Vælg **Baner** for at skifte organsystem. Med tilbageknappen i banemenuen kommer du til kataloget.

## VR

Åbn det direkte HTTPS-link i en WebXR-browser i headsettet. Start en bane og vælg brilleikonet **Start VR**. Se dig omkring og peg med controller eller håndsporing. Uden controller kan du fastholde blikket i cirka 1,8 sekunder. Brug **Baner** og **Oversigt** i headsettet. **Afslut VR** fører tilbage til samme sted på skærmen. Spil siddende og hold pause ved ubehag. Transport i VR sker i trin, så kameraet ikke accelererer undervejs.

## Undervisningsforslag

| Bane | Sted | Sammenlign |
| --- | --- | --- |
| Hjerte-kredsløb | Øvre hulvene, arterier og vener | Røde blodlegemer med ensartet størrelse, mikrocytter med bred central opklaring ved jernmangel og store ovale celler med en hypersegmenteret neutrofil ved megaloblastær anæmi |
| Luftveje | Alveolegang, alveolesæk og alveole | Tæt inflammatorisk ekssudat ved et eksempel på bakteriel pneumoni og tyndere skummende væske ved hydrostatisk lungeødem |
| Urinveje | Urinleder og blære | En obstruerende kalksten med lokal hævelse og udvidelse opstrøms. Ved cystitis ses en inflammeret slimhinde med små blødninger og uklar urin |
| Fordøjelse | Mavesæk og tolvfingertarm | Et sårkrater med lys bund, rød rand og tilstødende folder på hver side af pylorus |
| Fordøjelse | Terminale ileum, tyktarm og endetarm | Sammenhængende colitis fra rectum i et eksempel på pancolitis, sammenholdt med segmentvis inflammation, længdesår og brostensmønster ved Morbus Crohn |

## Faglig afgrænsning

Spillet forstørrer anatomien på flere niveauer. Mikroskopiske celleforandringer og makroskopiske slimhindefund optræder i hver deres undervisningsmodel. Størrelser, transporttider, væskemængder og afstande kan ikke måles på modellen. Der vises typiske eksempler. Symptomer og fund varierer, og vævets udseende alene kan ikke fastlægge en diagnose. Transmural inflammation ved Crohn omtales i teksten, da synsvinklen er inde i tarmen.

Praksisteksterne er oplæg til klinisk refleksion. Følg lokale instrukser i konkrete patientsituationer. Gennemgå materialet fagligt inden brug til bedømmelse.

## Test

Kør `npm test` og `npm run build`. Efter opsætning af Chromium til Playwright kan VR-kontrollen køres med `node scripts/ci/run-browser.js task '{"id":"journey-view","group":"journey-view"}'`. Den bruger Three.js med en simuleret WebXR-enhed. Afprøv også på undervisningsstedets fysiske headset med begge controllere, plads til bevægelse og den ønskede tekststørrelse.
