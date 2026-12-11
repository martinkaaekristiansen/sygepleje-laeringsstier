# Udgivelse og rollback

| Reference | Værdi |
| --- | --- |
| Version før redesignet | [f46113578e85cc39b769e87d0b5e643ea83cb540](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/commit/f46113578e85cc39b769e87d0b5e643ea83cb540) |
| Udviklingsbranch | [laeringsstier-2-0-design](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/tree/laeringsstier-2-0-design) |
| Udgivelsesworkflow | [Udgiv Læringsstier på GitHub Pages](https://github.com/martinkaaekristiansen/sygepleje-laeringsstier/actions/workflows/pages.yml) |
| Offentlig adresse | [Læringsstier](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/) |

Udgivelsen bruger repositoryets eksisterende PR-kontrol, validering og GitHub Pages-workflow. Build-trinnet opretter samme type adresser med versionsfingeraftryk til CSS, JavaScript og billeder. Eksisterende workflows, afhængigheder og placering på Pages er bevaret. Browserpakken indeholder en ekstra test af kataloget og genoptagelse.

En rollback kan gennemføres ved at oprette en revert af mergecommittet og føre den gennem samme workflow. Versionsreferencen ovenfor angiver det præcise udgangspunkt før redesignet. Kataloget har ikke ændret lagernøgler, så tidligere versioner kan fortsat læse de samme data på den samme Pages-adresse.
