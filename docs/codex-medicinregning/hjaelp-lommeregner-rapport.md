# Udfoldelig hjælp, Vₜ og lommeregner

Opdatering 1. december 2026. Udgangspunkt er main `df3e3d73d74ff689eadfda333b1bf120d1bb9c97`. Udviklingsbranch: `medicinregning-hjaelp-lommeregner`. Gendannelsespunkt: `backup-main-foer-hjaelp-lommeregner` peger på dette udgangspunkt.

## Ændringer

- **Vₜ** erstatter A som symbol for tilsat volumen i opgave 1.3 og 7.3, formler, variabeloversigter og underviserfacit. De 49 spørgsmål, deres ID'er, facit og enheder er uændrede.
- Alle tre hjælpeniveauer findes fra start og kan åbnes/lukkes uafhængigt. De tre bokse ligger på række direkte under casen. På mobil ligger overskrifterne stadig på række; det udfoldede indhold bruger fuld bredde for at sikre læsbarhed.
- Højeste brugte hjælpeniveau registreres fortsat. At lukke boksen gør ikke en assisteret besvarelse til en besvarelse uden hjælp. Automatisk hjælp ved fejl og fejlopfølgning bevares.
- Lommeregneren foldes ud ved siden af mellemregninger på desktop, og under dem på smalle skærme. Den har +, −, ×, ÷, parenteser, procent, kvadrat og kvadratrod, komma/punktum, sletning og rydning. Enter beregner uden at indsende facit.
- Lommeregneren har ingen forbindelse til opgavens facit og overskriver ikke mellemregninger eller svar. Regneudtryk og resultat gemmes sammen med den aktuelle opgave. Den tælles ikke som et hjælpeniveau.
- Eksisterende gemninger og repetitionshistorik bevares; nye valgfrie felter tilføjes uden ændring af lagernøglen eller skemaet.

Ændrede kodefiler er `medication-bank.js`, `medication-game.js`, `medication-engine.js`, `medication-math.js` og `medication.css`. Ingen nye runtimebiblioteker, netværkskald eller ændringer i andre spil.

## Kontroller

**354/354 Node-tests består**, heraf 72 om Medicinregning. Syntaks for 221 JavaScript-filer, build og diff-check består. De nye regressioner kontrollerer Vₜ, åbning af hjælp 3 først, gemninger fra den gamle version, bevarelse af hjælpeniveau ved lukning, regnehierarki, decimalkomma, procent, kvadratrod, ugyldige udtryk og division med nul.

Browseren gennemfører alle 49 opgaver på desktop og emuleret mobil. Foldning, direkte åbning af hjælp 3, lommeregner med tastatur og knapper, genindlæsning, fejlopsamling og uændrede mellemregninger kontrolleres. Ti skærmstørrelser fra 320 til 1920 pixels og 200 % tekstforstørrelse kontrolleres med lommeregneren åben. Ingen vandret dokumentoverløb. [Browserresultat](hjaelp-lommeregner-billeder/browser-results.json).

**Offentligt udgivet og verificeret 2026-12-01T08:32:58+01:00 (dansk tid).** [Åbn Medicinregning](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/medicinregning/oversigt).

| Trin | Resultat |
| --- | --- |
| Implementeringscommit | `a5e3d04f3099d5dbdbc65c2a8e2d3cc7bee4e367` |
| Normal PR | [#16](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/pull/16) |
| Merge og offentlig kode | `f1259ea6cfdf0434781aa407ed98062c0e5c8bf8` |
| Udgivet assetversion | `assets/7273f3d2f5ff` |
| PR-CI | 26 jobs bestået · [kørsel](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/46594755994) |
| Pages inklusive main-validering | 28 jobs bestået · [kørsel](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/46596622070) |
| Offentlig browserkontrol | Bestået · [kørsel](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/46598874261) |

354 Node-tests, syntaks, build og den fulde eksisterende browserregression består på den offentliggjorte kode. Den faktiske offentlige Medicinregning er gennemført med alle 49 opgaver på desktop og emuleret mobil, inklusive ny foldbar hjælp, Vₜ, lommeregner, lagring, repetition og ti skærmstørrelser. Den offentlige platform og de tre eksisterende 3D-spil er også kontrolleret. Ingen registrerede JavaScript-fejl, fejlede ressourcekald eller eksterne runtimekald under medicinregningstesten.

Alle 135 udgivne filer er hentet med normal HTTPS-certifikatvalidering og matcher kildefilerne byte for byte. [Workflowresultater](hjaelp-lommeregner-ci-resultater.json) · [Filkontrol og SHA-256](hjaelp-lommeregner-public-assets.json).

Den offentlige browserkontrol kører read-only på en separat QA-branch med præcis den udgivne mergecommit og forventede assetversion. Lokal Chromium afviser miljøets certifikat; der er ikke anvendt deaktiveret TLS-kontrol. QA-workflowet ændrer ikke main eller produktionskode og bygger ikke webstedet igen.

Backup- og udviklingsbranches bevares. Main blev hentet og kontrolleret før merge; ingen nyere ændringer blev overskrevet. Ingen force-push. En efterfølgende dokumentationscommit indeholder kun disse verifikationsresultater og ændrer ikke den udgivne kode.


## Billeder

### 04-tre-hjaelpeniveauer-1280

![04-tre-hjaelpeniveauer-1280](hjaelp-lommeregner-billeder/04-tre-hjaelpeniveauer-1280.png)

De tre hjælpebokse under casen; åbent indhold kan foldes sammen igen.

### 04-tre-hjaelpeniveauer-390

![04-tre-hjaelpeniveauer-390](hjaelp-lommeregner-billeder/04-tre-hjaelpeniveauer-390.png)

De tre hjælpebokse under casen; åbent indhold kan foldes sammen igen.

### 08-layout-320x568-320

![08-layout-320x568-320](hjaelp-lommeregner-billeder/08-layout-320x568-320.png)

Længste opgave med alle hjælpeniveauer og lommeregner, kontrolleret i lille mobil-/landskabsformat.

### 08-layout-844x390-844

![08-layout-844x390-844](hjaelp-lommeregner-billeder/08-layout-844x390-844.png)

Længste opgave med alle hjælpeniveauer og lommeregner, kontrolleret i lille mobil-/landskabsformat.

### 09-lommeregner-1280

![09-lommeregner-1280](hjaelp-lommeregner-billeder/09-lommeregner-1280.png)

Lommeregneren ved mellemregningerne. På mobil placeres den under tekstfeltet.

### 09-lommeregner-390

![09-lommeregner-390](hjaelp-lommeregner-billeder/09-lommeregner-390.png)

Lommeregneren ved mellemregningerne. På mobil placeres den under tekstfeltet.

### 10-tilsat-volumen-1280

![10-tilsat-volumen-1280](hjaelp-lommeregner-billeder/10-tilsat-volumen-1280.png)

Vₜ betyder tilsat volumen og vises i formlen og symbolforklaringen.

### 10-tilsat-volumen-390

![10-tilsat-volumen-390](hjaelp-lommeregner-billeder/10-tilsat-volumen-390.png)

Vₜ betyder tilsat volumen og vises i formlen og symbolforklaringen.

## Begrænsninger

Mobil er testet som emuleret Chromium, ikke fysisk iPhone/Safari. Lommeregneren viser op til 14 betydende cifre; opgavens afrundingskrav gælder fortsat. Facit bedømmes fortsat med den uændrede eksakte decimalmotor. Lokal lagring er browserspecifik.
