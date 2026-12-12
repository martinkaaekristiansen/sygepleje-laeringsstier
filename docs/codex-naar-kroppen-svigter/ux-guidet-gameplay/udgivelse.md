# Test og udgivelse

## Lokal kvalitetssikring

- 373 Node-tests består. De nye prøver dækker rækkefølgen i kliniske valg, bevaring af en korrekt handling efter en forkert begrundelse, den vejledte løsning, to adskilte L5-forsøg og gennemførelseskrav.
- Chromium gennemfører de fire patientforløb og alle 12 minicases. Inger og Thomas gennemføres også med touch, og alle nye opgavetyper indgår i forløbet. Testene dækker browserens tilbagefunktion, ændring af valg, genindlæsning, gemt fritekst, løsningshjælp, repetition og gamle data. Den selvstændige regression af de 84 tidligere undervisningsaktiviteter består også.
- Der er målt 260 layouts for 13 udvalgte skærme med alle ti bredder fra 320 til 1.920 px i både portræt- og landskabsformat. Ingen målte skærme havde vandret rulning, og den primære handling var mindst 44 px høj. Tilsvarende 13 skærme ved 320 px passede også med 200 % tekststørrelse.
- Axe fandt ingen brud på de aktiverede WCAG 2.2 AA-regler i 39 kontroller af opgavefeltet ved 320, 390 og 1.440 px. Der er desuden afprøvet tastatur, touch, radioknapper, alternativ anatomiliste og reduced motion. Der er ikke gennemført en manuel skærmlæseraudit.
- WebKit 26.0 åbner alle fem moduler ved mobilbredde og kan indsamle patientoplysninger. Tilbage og genindlæsning med gemt begrundelse bestod også i en isoleret WebKit-test. Det fulde testforløb i WebKit blev afbrudt af et nedbrud i browserprocessen. Firefox startede ikke stabilt i testmiljøet.
- Spillets byggetrin, JavaScript-syntaks og `git diff --check` er gennemført. Der er ingen nye runtimeafhængigheder. Begge gallerier udgives som selvstændige statiske sider.

Skærmbillederne blev gennemgået i tre omgange. Første omgang gav synlig faglig hjælp og fastholdt forsøgets resultat. Næste viste overlappende billedmarkører. De fik separat plads og henvisningslinjer, og efter kontrollen med 200 % tekst kan sidens titel ombrydes på de smalleste skærme.

En separat browsergennemgang nåede afslutningen i alle fem moduler via de synlige instruktioner og den indbyggede hjælp. Gennemførelse og progression er også testet automatisk med både korrekte og forkerte svar. Det dokumenterer navigation og gennemførelse. Det vejledende femsekundersmål kræver en særskilt undersøgelse med sygeplejestuderende.

## Performance

Fem kolde Chromium-kørsler pr. skærm ved 390 px på en lokal statisk server. Tiderne måler, hvornår opgavens overskrift vises, og påvirkes af testmiljøets belastning.

| Median | Før | Efter |
|---|---:|---:|
| Ingers toiletbesøg, klar | 363 ms | 327 ms |
| Knoglelaboratorium, klar | 366 ms | 368 ms |
| Ingers toiletbesøg, overførte bytes | 595.000 | 624.791 |
| Knoglelaboratorium, overførte bytes | 628.478 | 658.269 |
| Requests ved fem tastaturjusteringer af skyderen | 5 | 0 |

Efterversionen bruger ét ekstra, lokalt JavaScript-modul til forsøgsdefinitionerne. Der blev registreret nul eksterne forespørgsler i de målte spilvisninger. Opdatering af skydere og valglister bevarer de eksisterende inputelementer. Den guidede model afslører først resultatet efter en forudsigelse. Når fri udforskning er åben, ændrer modellen sig med indstillingen.

## Udgivelse

- Udviklingscommit `665067b288d7c45b2f4e243d49b6beddea99ff9d`. [Pull request #23](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/pull/23)
- Mergecommit `e197e249653d6eb83c51fbf5fda6e91e6ed04b99` på `main`. [Mergecommit](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/e197e249653d6eb83c51fbf5fda6e91e6ed04b99)
- GitHub Actions bestod PR-valideringen med 27 godkendte jobs, inklusive den fulde regressionsmatrix. [GitHub Actions](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/48936215924)
- GitHub Pages byggede og publicerede mergecommitten med 29 godkendte jobs. [GitHub Pages](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/48938035667)
- 475 offentlige filer blev sammenlignet med release-buildet ved hjælp af SHA-256. Chromium gennemførte alle fire patientmissioner, 12 minicases og regressionen af katalog og læringsspil på den offentlige adresse. De 57 gallerifiler og galleriets link tilbage til spillet blev også verificeret.

[Åbn spillet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/naar-kroppen-svigter/oversigt) · [Se billedgalleriet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/ux-guidet-gameplay/)
