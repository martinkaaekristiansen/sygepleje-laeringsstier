# Udgivelsesrapport

*Bag sygdommen – Mennesket Åge* er registreret én gang på 2. semester under Alle fagområder. De eksisterende kategorier Sygdomslære, Anatomi og fysiologi, Farmakologi og Sygepleje omfatter også aktiviteten.

| Post | Resultat |
| --- | --- |
| Udgangspunkt | `28800a586fc2f91e9af49c532fbc7f9b91275be0` |
| Udviklingsgren | `demens-semester2-ux-optimering` |
| Udviklingsgrenens sidste commit | `cd0affa051c4b9e564ca4bb8148c46c333f4afa8` |
| Mergecommit på main | `fc90767734c2afcefec18e975197b08916b9bcfb` |
| Pull request | [#29](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/pull/29) |
| Fuldt PR-tjek | 24 browserjob samt plan, core og slutkontrol bestod. [GitHub Actions](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/49854152733) |
| GitHub Pages | Publiceret og verificeret i Chromium den 16. december 2026. [Udgivelseskørsel](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/49857103224) |

## Verificeret før udgivelse

- 381 Node-tests, produktionsbuild og `git diff --check` bestod. Ti vinduesbredder og 200 % tekstforstørrelse er verificeret i Chromium og Firefox. De to motorer gennemførte begge hele spillet, inklusive mobilbetjening og genoptagelse.
- Den første PR-kørsel fandt en fejl ved øjeblikkelig genindlæsning. Spillet gemmer nu svaret og positionen før næste visning. Den automatiserede test genindlæser begge steder. Det rettede forløb bestod [Åge-jobbet i den fulde regression](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/49854152733/job/153623816311).
- Kontrollen af tilgængelighed omfattede de otte startvisninger samt ni interaktive eller udfoldede visninger. Axe fandt ingen brud i de udførte regler. Spillet foretog ingen eksterne netværkskald i kontrollen.
- Alle 25 billeder i det byggede galleri blev dekodet. De ni øvrige læringsaktiviteter åbnede i smoke-testen på produktionsbuildet.
- WebKit var blokeret af manglende systembiblioteker. Der var ingen afprøvning med studerende eller manuel skærmlæsertest.
- Semester-PDF, casebeskrivelse, film og tilhørende undervisningsmateriale var utilgængelige. Matricen bruger opgavebeskrivelsens målområder og det verificerede faglige kildegrundlag.

[Projektdokumentation](README.md) · [Screenshotgalleri](galleri.html) · [Indholdsmatrix](indholdsmatrix.md) · [Faglige kilder](kilder.md) · [Underviserfacit](underviserfacit.md)

## Kontrol på den offentlige hjemmeside

Efter deploy matchede Pages-indekset produktionsbyggets aktivfingeraftryk. I en frisk Chromium-kontekst blev der valgt 2. semester. Kataloget viste ét Åge-kort. Alle otte dele åbnede, og de centrale modelvalg gav de forventede ændringer. Den afsluttende prøve viste 25 af 25 korrekte, da smoke-testen valgte facit for alle spørgsmål. Resultatet, galleriet og alle ni øvrige læringsaktiviteter blev åbnet uden ubehandlede browserfejl.

[Spillet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/bag-sygdommen/moed-aage) · [2. semester](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/?semester=2) · [Det offentlige screenshotgalleri](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/bag-sygdommen-galleri/index.html)
