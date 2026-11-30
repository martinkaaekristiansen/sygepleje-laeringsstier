# Bekræftet udgivelse · Medicinregning på 3. semester

Kontrolleret **2026-11-30T14:46:31+01:00** (dansk tid). **GitHub Pages-deployment og den faktiske offentlige version er verificeret.**

[Åbn Medicinregning](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/medicinregning/oversigt) · [Forsiden](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/) · [36 screenshots](screenshots.md) · [Dokumentation](README.md).

## Git og gendannelse

| Trin | Identifikation |
| --- | --- |
| Tidligere main | `49f176c9bf3fe9fbb703e68d0dbd57d79c5b8051` |
| Backupbranch | `backup-main-foer-medicinregning` → `49f176c9bf3fe9fbb703e68d0dbd57d79c5b8051` |
| Udviklingsbranch, bevaret | `medicinregning-3-semester` |
| Første implementeringscommit | `f554f38694da43d80e1620b930be4744ec0a7c2e` |
| Endelig godkendelsestestet kildecommit | `5692725473b751876a4bacc54b946f09c4960217` |
| Normal pull request | [#15](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/pull/15) |
| Merge og udgivet kode | `02fd2dbd0b1402f2663bde45434a1095b7313e80` |
| Offentlig assetversion | `assets/06a3e69eee73` |

Main blev hentet igen inden merge og indeholdt ikke nyere arbejde end udgangspunktet. Mergecommitten bevarer begge forældre; ingen force-push og ingen slettede udviklings- eller backupbranches. Efterfølgende dokumentation ændrer ingen filer i `public/`: den offentlige kode er identisk med mergecommitten.

## Kontroller i GitHub

| Kontrol | Resultat | Link |
| --- | --- | --- |
| Normal PR-CI | 26/26 jobs bestået | [Run 46426549693](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/46426549693) |
| Main-validering og GitHub Pages | 28/28 jobs bestået | [Run 46428849073](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/46428849073) |
| Faktisk offentlig browserkontrol | Bestået | [Run 46431100559](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/46431100559) |

De normale CI-kørsler bekræfter **349 Node-tests, 0 fejl**, syntaks, build og den samme assetversion. Den fulde browserregression omfatter 32 forskellige browser-entrypoints, med core og 23 regressionstasks. [Maskinlæsbare workflowresultater](ci-resultater.json).

## Offentlig kontrol

Forsiden svarer HTTP 200 og henviser til den forventede nye assetversion. Alle **135 udgivne filer** er hentet med almindelig TLS-validering og matcher kildefilerne byte for byte: JavaScript, CSS, billeder, Three.js og øvrige aktiviteters nødvendige filer. [Liste, HTTP-status og SHA-256](public-assets.json).

Den separate, read-only QA-branch checker præcis den offentliggjorte mergecommit ud og tester mod den rigtige offentlige adresse. Den ændrer ikke produktionskode, genudgiver ikke webstedet og ændrer ingen certifikatindstillinger. Main får intet nyt permanent workflow. Dette er nødvendigt, fordi lokal Chromium afviser miljøets HTTPS-certifikat; normal native HTTPS-verifikation fungerer lokalt, og browserkontrollen bruger runnerens almindelige TLS-validering.

Den offentlige browserkontrol bekræfter:

- Navigation fra forside → 3. semester → Medicinregning, syv åbne elementer og fejlopsamling.
- Alle **49 spørgsmål på desktop og 49 på emuleret mobil** med korrekt enhedsliste og bedømmelse.
- Tre kumulative hjælpeniveauer, klinisk/forenklet tekst, markerede givne tal, mellemregninger, fokus og markør under skrivning, navigation og genindlæsning.
- Unikke fejlposter, ordinær rettelse uden tab af fejl, repetition med/uden hjælp, mestring, genaktivering og nulstilling uden at røre Dødelig dosis eller anden lagring.
- Ti skærmstørrelser, 200 % tekst og ingen vandret dokumentoverløb.
- Eksisterende quiz, migration, backup, relative links og dataredning.
- De tre eksisterende læringsspil på desktop og mobil samt fire komplette Dødelig dosis-forløb og den hidtidige UX-test.
- Ingen registrerede JavaScript-fejl, fejlede ressourcekald eller eksterne runtimekald under Medicinregning.

Den første parallelle filkontrol fik et midlertidigt HTTP 503-svar. En gentaget komplet kontrol bekræftede alle 135 filer uden nødvendige genforsøg, og den offentlige browsergennemgang registrerede ingen fejlede ressourcekald. Ingen vedvarende fejl blev konstateret.

## Fagligt indhold og grænser

49 opgaver, syv emnekategorier med syv opgaver i hver og alle syv officielle STPS-risikogrupper. [Faglig kvalitetssikring med 30 kilder](faglig-kvalitetssikring.md) og [underviserfacit](underviserfacit.md) dokumenterer alle tal og nødvendige præciseringer. Alle oprindelige numeriske facit og enheder er bevaret. [Før/efter-performance og begrænsninger](test-og-performance.md).

Ingen kendte blokerende fejl i de gennemførte kontroller. Mobil er emuleret Chromium; fysisk iPhone/Safari/VoiceOver og rigtigt skærmtastatur er ikke testet. Lokal browserlagring er ikke synkroniseret eller permanent garanteret. Mellemregninger bedømmes ikke automatisk. Klientens facit kan læses i JavaScript, så modulet er træning og ikke en sikret eksamen. Beregningerne er fiktive øvelser og ikke kliniske behandlingsordinationer.
