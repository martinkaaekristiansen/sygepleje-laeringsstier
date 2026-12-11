# Læringsstier 2.0

Læringsstier er et gratis, lokalt læringsunivers for sygeplejestuderende. Forsiden samler introduktion, et eventuelt genoptagelseskort og kataloget. Studerende kan vælge mellem 3D-spil, klinisk efterforskning, quiz og træningsopgaver ud fra motiv, faglig titel og en kort faglig indgang.

- [Designanalyse og designsystem](design.md)
- [Billeder og oprindelse](billeder.md)
- [Screenshotgalleri](galleri.md)
- [Test, tilgængelighed og performance](kvalitet.md)
- [Udgivelse og rollback](udgivelse.md)
- [Den offentlige hjemmeside](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/)

## Katalog og navigation

**Forside** åbner introduktionen og viser højst én igangværende aktivitet. **Læringsstier** åbner kataloget direkte ved semestervælgeren. **Min læring** har sin egen oversigt over igangværende og gennemførte aktiviteter samt opgaver til repetition.

De syv semestres status udledes af de gemte katalogdata. Fagfiltrene viser fag på det valgte semester. Semester- og fagvalg ligger i browserhistorikken og gemmes med den eksisterende nøgle `learning-filters`. Fra aktiviteterne fører kataloglinket tilbage til aktivitetens semester, med det valgte fagfilter når det passer til semestret. 3D-spillene bruger deres eksisterende kompakte betjening.

De eksisterende stier under `#/sti/…`, den oprindelige 3D-genvej og `#explore` kan stadig åbnes. Kataloget har valgfri semester og fag i adressen, f.eks. `#/laeringsstier/3/Medicinregning`. `#/min-laering` åbner Min læring. Genoptagelse af et gemt 3D-spil, et sagsforløb eller medicinregningens repetition bruger en valgfri del efter den eksisterende sti. Aktiviteterne bruger deres egne gemte tilstande.

## Progression og lokale data

| Aktivitet | Status i kataloget og Min læring | Genoptagelse |
| --- | --- | --- |
| Traditionelle stier og quiz | Gennemgåede trin, forkerte svar og opdaterede trin, der bør læses igen | Seneste trin eller det konkrete repetitionstrin |
| Blodcellens rejse og Iltens rejse | Gennemførte sværhedsgrader og gemt spilforløb | Gemt spilpunkt via spillets eksisterende genoptagelse |
| Fordøjelsens vilde rejse | Gennemførte rejser og gemt spilforløb | Gemt spilpunkt. Gemt sluttest og repetition åbnes fra spilmenuen |
| Kredsløbsøvelser | Beståede øvelser på tværs af sværhedsgrader og eksisterende repetitionsbehov | Seneste øvelse og sværhedsgrad |
| Dødelig dosis | Igangværende eller afsluttet efterforskning | Gemt sagsforløb med noterne og de spor, der allerede er fundet |
| Medicinregning | Korrekte ordinære besvarelser og aktive repetitionsopgaver. Gennemført betyder, at alle 49 opgaver er besvaret | Sidste opgavesæt eller spørgsmål. Repetitionslink åbner køen eller en aktiv repetitionskladde |

Kataloget læser de eksisterende IndexedDB-poster og de to modulers eksisterende localStorage-nøgler. Der er ingen ny lagernøgle eller datamigration. Casefiler, spørgsmålsbanker, bedømmelse og 3D-renderere indlæses via de eksisterende aktiviteter. Kataloget skriver ingen kopier af spilstatus. Modulerne gemmer fortsat kladder, spil, svar, noter og hjælp efter deres eksisterende regler.

## Nye aktiviteter

Giv en indbygget aktivitet en post med type, handling, motiv, billedbeskrivelse, fagligt spørgsmål og relevante metadata i `public/activity-cards.js`. Tilføj et lokalt WebP i 704 × 396 og 352 × 198. Importerede stier og stier uden en særskilt kartotekspost får en neutral illustration, deres egen beskrivelse og deres trintal. En billedfejl bruger samme fallback.
