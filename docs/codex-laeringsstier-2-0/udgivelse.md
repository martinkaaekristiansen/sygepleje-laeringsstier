# Udgivelse og rollback

| Reference | Værdi |
| --- | --- |
| Version før redesignet | [f46113578e85cc39b769e87d0b5e643ea83cb540](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/f46113578e85cc39b769e87d0b5e643ea83cb540) |
| Udviklingsbranch | [laeringsstier-2-0-design](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/tree/laeringsstier-2-0-design) |
| Udgivelsesworkflow | [Udgiv Læringsstier på GitHub Pages](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/workflows/pages.yml) |
| Offentlig adresse | [Læringsstier](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/) |

Udgivelsen bruger repositoryets eksisterende PR-kontrol, validering og GitHub Pages-workflow. Build-trinnet opretter samme type adresser med versionsfingeraftryk til CSS, JavaScript og billeder. Eksisterende workflows, afhængigheder og placering på Pages er bevaret. Browserpakken indeholder en ekstra test af kataloget og genoptagelse.

En rollback kan gennemføres ved at oprette en revert af mergecommittet og føre den gennem samme workflow. Versionsreferencen ovenfor angiver det præcise udgangspunkt før redesignet. Kataloget har ikke ændret lagernøgler, så tidligere versioner kan fortsat læse de samme data på den samme Pages-adresse.


## Verificeret udgivelse

| Reference | Resultat |
| --- | --- |
| Designcommit | [`8689b31`](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/8689b31fb38591abb8a8817d2c8429465143e413) |
| Pull request | [#17](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/pull/17) |
| Fuld regression på pull request | [Bestået](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/48743975116) |
| Mergecommit på `main` | [`e3f46cd`](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/e3f46cd5a016f143c95a8825de98c865322e38af) |
| GitHub Actions og Pages-deployment | [Bestået](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/runs/48746338856) |
| Offentligt build | `assets/069abe9e0a1d`, 158 filer matchede det lokale build byte for byte |

Den offentlige forside, semester- og fagvalg, tilbagefunktion, Min læring og adgang til Medicinregning blev kontrolleret i Firefox over HTTPS. Chromium åbnede de otte eksisterende aktiviteter fra de publicerede filer og genoptog en mellemregning skrevet i den publicerede udgave. Udviklingsbranchen og henvisningen til den tidligere version er bevaret.

[Den offentlige side i Firefox med et gemt fagfilter](screenshots/publiceret-desktop.webp)
