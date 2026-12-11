# Verificeret udgivelse af patientmissionerne

[Spil på GitHub Pages](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/naar-kroppen-svigter/oversigt) · [Gameplay-rapport](README.md) · [Før/efter-billeder](skaermbilleder.md)

Patientmissionerne er merget til main og publiceret på den offentlige GitHub Pages-adresse. Alle fire patientmissioner og de tolv cases i den tværgående udfordring blev gennemført i Chromium på det offentlige websted. Kataloget og starttestene for blodkredsløb, fordøjelse og ilttransport bestod på desktop og mobil. De publicerede filer blev sammenlignet med produktionsbuildet. Alle 417 kontrollerede filer matchede.

| Reference | Resultat |
| --- | --- |
| Version før redesign | [04b84d50d7a8d0854e6877b756967a98c1d9fe45](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/04b84d50d7a8d0854e6877b756967a98c1d9fe45) |
| Implementering | [e363d0d07b5c107500f24bd4573d7c7409e1c0eb](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/e363d0d07b5c107500f24bd4573d7c7409e1c0eb) |
| Hoved på den bevarede udviklingsgren | [d1a58a91bce91a5334f6e740df501e518e71e35b](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/d1a58a91bce91a5334f6e740df501e518e71e35b) |
| Merge til main | [f69b923d25724a9c47dcc0f6621b644d1f07819b](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/f69b923d25724a9c47dcc0f6621b644d1f07819b) |
| Pull request | [#21 · merget](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/pull/21) |
| Fuld regression | [Bestået](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/48858135717) |
| GitHub Pages | [Publiceret og efterprøvet i browser](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/48860309954) |

Første Pages-forsøg standsede på blodkredsløbets anatomitest. Den samme test bestod ved genkørsel i det eksisterende GitHub-workflow og i den lokale browser. Den genkørte udgivelse bruger det samme merge-commit.

Alle 370 Node-tests bestod lokalt. Det samme gjorde de nye missioner i Chromium og WebKit samt den oprindelige gennemgang af 84 bevarede aktiviteter i Chromium. Den særskilte browseraudit fandt 2–3 samtidige navigationsvalg på de nye patientskærme, mod 16 før.
