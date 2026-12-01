# Medicinregning · 3. semester

Udgangspunkt: `origin/main` **49f176c9bf3fe9fbb703e68d0dbd57d79c5b8051**, hentet 30. november 2026. Udviklingsbranch: `medicinregning-3-semester`. Ingen gamle læringsaktiviteter eller deres gemte data fjernes.

[Opdatering 1. december 2026: udfoldelig hjælp, Vₜ og lommeregner](hjaelp-lommeregner-rapport.md).

## Indhold

Syv frit tilgængelige ordinære elementer med syv spørgsmål hver: **49 opgaver**. Element 1–2 er grundlæggende, 3–4 let øvede, 5–6 øvede og 7 eksamenslignende træning. Hvert element har præcis én opgave om faste lægemidler, flydende lægemidler, fortyndinger, infusioner, procentregning, enhedsomregning og vægt/overfladeareal. Kort nummer otte er **Træn dine fejl**, ikke en ottende fast opgavebank.

Opgaverne er fiktive beregningsøvelser. Modulet træner beregningsdelen af medicinhåndtering, ikke alle semesterets kliniske kompetencer. Der er ingen låste niveauer, tidspres eller opdigtet beståelsesgrænse.

- [Arkitektur, bedømmelse, hjælp og lagring](arkitektur.md)
- [Faglig kvalitetssikring, alle syv risikogrupper og 30 kilder](faglig-kvalitetssikring.md)
- [Underviserfacit for alle 49 opgaver](underviserfacit.md)
- [Maskinlæsbar uafhængig facitkontrol](facit-kontrol.json)
- [Faglige ændringer af den oprindelige bank](faglige-rettelser.json)
- [Tests og performance](test-og-performance.md)
- [Screenshots med billedforklaringer](screenshots.md)
- [Udgivelsesstatus](udgivelse.md)

## Filer

`public/medication-catalog.js` er det lille katalog under 3. semester. `medication-bank.js` indeholder versionsstyret, særskilt forfattede kliniske og forenklede tekster, variable, 30 fælles enheder, tre hjælpeniveauer, facit og kilde-ID'er. `medication-math.js` håndterer eksakte decimaltal og MathML. `medication-engine.js` håndterer forsøg, hjælp, statistik og repetition. `medication-storage.js` beskytter det afgrænsede lager. `medication-game.js` og `medication.css` viser den responsive træning.

Platformens `model.js`, `home.js` og `app.js` registrerer og åbner aktiviteten. `activity-loader.js` indlæser renderere og styles ved behov; forsinkede mounts annulleres ved navigation. De gamle 3D-spil får deres hidtidige fem styles i samme rækkefølge, når et 3D-spil åbnes. Medicinregning indlæser kun sin egen ekstra stylesheet. Eksisterende spilmekanik, spørgsmål og casefiler er uændrede.

`test/medication.test.js` rummer 72 Node-tests om Medicinregning, herunder 49 uafhængige regneprøver. `tests-browser/medication-training.cjs` dækker alle opgaver på desktop og emuleret mobil. `scripts/ci/module-graph.js` og `test-registry.js` registrerer det nye modul i den eksisterende CI. De to generelle browsertests er kun opdateret for den ekstra læringssti og for at lade det særskilte medicinmodul bruge sine egne tests.

## Udvidelse

Stabile ID'er som `medicinregning-e01-q01` adskiller spørgsmål fra visninger. Motor og visning får en bank som parameter. En lille alternativ bank testes uden at kopiere UI eller rette vurderingskode; udgivelsesvalideringen kræver særskilt de syv elementer og 49 spørgsmål. Det eksisterende platformkatalog har én beholderaktivitet; de syv elementer, deres status og repetition administreres inden i modulet.
