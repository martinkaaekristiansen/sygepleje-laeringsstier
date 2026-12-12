# Når kroppen svigter · Guidet gameplay

Omarbejdningen tager udgangspunkt i main på `c36f202433e44b4d62ce287b7c435448891be945`. Spillet følger fortsat Inger, Erik, Louise og Thomas gennem deres fire delmissioner. Den tværgående kliniske udfordring bruger de samme tolv minicases og de samme kliniske facit.

[Åbn spillet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/naar-kroppen-svigter/oversigt) · [Se billedgalleriet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/ux-guidet-gameplay/)

## Hvad gjorde den tidligere brugerflade vanskelig?

- Ingers toiletbesøg viste seks valgmuligheder i to grupper, en faktaboks om opioider og en inaktiv knap. Førstegangsbrugeren skulle selv regne ud, at de to grupper gjaldt forskellige valg.
- Atlas viste billedmarkører og en fuld liste med samme handlinger. Det var svært at finde den struktur, der åbnede næste trin. På smalle skærme lå nogle af markørerne oven på hinanden.
- Laboratorierne viste flere forsøg og redskaber samtidig. Brugeren kunne få et fagligt korrekt resultat og stadig mangle en bestemt kombination. Knappen og feedbacken fortalte sjældent hvilken.
- Smertestien krævede besøg ved flere stationer, der stod åbne for valg samtidig. Årsagskæden viste både kort og patientfund fra begyndelsen. Flere minicases havde samme blanding af undersøgelse, handling og begrundelse.
- Gentagne missionstitler, kilder, ældre data og uddybning tog plads omkring opgaven. En hel gengivelse af spillayoutet kunne flytte fokus efter et valg.

Chromium gennemførte alle fire patientmissioner og alle tolv minicases på det tidligere build. To af missionerne blev også gennemført med touchprofil. Galleriet viser yderligere 32 arbejdsområder i to bredder før og efter omarbejdningen.

## Fælles opgaveskabelon

En kompakt patientbjælke viser navnet og den aktuelle delmission. Spillets arbejdsområde har en opgaveoverskrift, en kort instruktion, illustration eller valg og én primær handling. Navigationslinks og faglig hjælp er dæmpet visuelt. Værktøjsmenuen samler notesbog, opslagsværk, faglige øvelser, kilder, nulstilling og læringsoversigten med tidligere data. Gemmeadvarsler står uden for menuen.

En fælles trinberegning bruger opgavens tilstand til at vælge både næste handling og forklaringen ved knappen. Hvis eleven forsøger at fortsætte for tidligt, får forklaringen fokus. Almindelig brug af vejledningen ændrer ikke registreringen af faglig hjælp. Efter tre faglige hjælpeniveauer kan en vejledt handling udfylde den aktuelle opgave. Den studerende vælger selv at fortsætte.

De centrale ændringer dækker otte opgavetyper. Det er samtale, atlas, laboratorium, smertefysiologi, årsagskæde, plejevalg, opfølgning og minicases. De er gentaget på tværs af patienterne:

| Opgave | Nyt forløb |
|---|---|
| 4 samtaler | Vis spørgsmålet og patientens svar samlet. Vis en kort opsummering, når de nødvendige oplysninger er indsamlet. |
| 4 atlasundersøgelser | Find én struktur ad gangen. Kort feedback følges af næste udsnit. Se andre udsnit eller åbn tastatur- og skærmlæserlisten efter behov. |
| 4 laboratorier | 14 guidede forsøg med et klart mål. Hvor det er relevant, kommer indstilling, forudsigelse, observation og reaktion på resultatet i rækkefølge. |
| 4 smertespor | Følg én station ad gangen. Vælg først svar, når hele sporet er fulgt. |
| 4 årsagskæder | Se forklaringen vokse, ret det sidste led, og vælg derefter patientfundet. Fagligt ækvivalente rækkefølger accepteres fortsat. |
| 4 plejevalg | Vælg handling, begrund den, og se konsekvensen. Ingers toiletbesøg var referenceprototypen. |
| 4 opfølgninger | Vælg en justering, skriv, hvad du vil følge sammen med patienten, og se resultatet. |
| 12 minicases | 11 har undersøgelse før beslutning eller koblingsopgave. Rasmus’ akutte situation åbner direkte på den kliniske handling. Thomas’ særskilte akutte situation gør det samme. |

Oversigten dækker 39 flertrinsaktiviteter. Den følger 4 aktiviteter i hver af de første 7 patientrækker og 11 minicases. De akutte opgaver er bevaret med direkte handling.

## De guidede laboratorier

| Patient | Undersøgelse |
|---|---|
| Inger | Skab nettotab, find balance, og afprøv samme kvalitative belastning på rask og osteoporotisk knogle. Fri udforskning viser også nettoopbygning. |
| Erik | Bøj og stræk det raske knæ. Sammenlign ledbrusken, undersøg knoglen og ledhinden, og se Eriks knæ sammen med et raskt knæ. |
| Louise | Følg en kort reaktion fra en rask ledhinde. Brug modellen til at undersøge vedvarende betændelse, og sammenlign de to led. |
| Thomas | Undersøg mekanisk påvirkning af L5, flyt materialet mod den udtrædende L4-rod, og tilføj lokal betændelse ved L5. Sammenlign udsnit med og uden diskusforandring. Den anatomiske undersøgelse og smertestien viser forbindelsen til foden. |

Alle 14 forsøg har en ny, konkret målinstruktion. Forsøgsreglerne læser samme definition som skærmen. Resultatet bliver stående, til den studerende går videre. Forkerte forudsigelser forklares ud fra den valgte indstilling. En rigtig forudsigelse ved en anden indstilling giver feedback om, hvilket mål der stadig skal afprøves.

## Præcis feedback

Hvis Inger bliver sendt afsted alene, fortæller spillet straks, hvordan svimmelheden øger risikoen for fald. Scenariet fortsætter først, når den studerende har valgt en sikker handling. Ved korrekt handling og forkert begrundelse bliver handlingen stående, og feedbacken peger på svimmelheden ved oprejsning. Ved akut mistanke i Thomas’ og Rasmus’ forløb leder feedbacken direkte til akut lægelig vurdering.

| Tidligere | Guidet |
|---|---|
| Hvilket fund støtter dit valg? | Vælg den oplysning fra Inger, der er vigtigst for din beslutning. |
| Tag fundene med | Åbn laboratoriet. |
| Afprøv din idé | Se resultatet. |
| Afprøv også det, du endnu mangler. | Få knoglen i balance. Find en indstilling, hvor cellerne fjerner og bygger lige meget. |
| Gem din opfølgning | Gem planen for næste toiletbesøg. |

## Målinger før og efter

Kontroller er synlige knapper, links, input, billedmarkører og fold-ud-resuméer i opgavefeltet. Navigation uden for feltet tæller særskilt fra opgaven. Optællingen bruger 32 tilsvarende startskærme ved 390 px, inklusive seks forskellige patientopgavetyper, opfølgning, Thomas’ akutte forløb og tre udvalg fra den tværgående udfordring. Skjulte strukturlister, åbne værktøjsmenuer og nye mellemtrin indgår ikke i den sammenligning.

| Målepunkt | Før | Efter |
|---|---:|---:|
| Synlige kontroller på de 32 skærme | 333 | 182 |
| Ord på de 32 skærme | 2.546 | 1.821 |
| Synlige valggrupper på startskærmene | 28 | 10 |
| Deaktiverede kontroller uden programmatisk tilknyttet forklaring | 45 | 0 |
| Synlige faktabokse af typen `km-notice` eller `kin-alert` i arbejdsområdet | 6 | 0 |
| Samtidige valggrupper på Ingers første trin | 2 | 1 |
| Synlige kontroller på Ingers første trin | 12 | 6 |
| Ord på Ingers første trin | 127 | 70 |
| Primær knaps øverste kant, fra dokumenttoppen ved 390 px | 1.141 px | 730 px |

Akutte advarsler vises fortsat særskilt. Efterversionen tæller dem som kliniske advarsler. På Ingers andet og tredje trin er der henholdsvis 7 og 3 kontroller. Den korte vej fra første korrekte valg til vist konsekvens kræver 4 klik mod 3 før. Den ekstra bekræftelse giver plads til at fange et usikkert valg inden næste opgave. Hele browserturen bruger flere kontrollerede klik med vilje, blandt andet til forsøg, feedback og fejlprøver. Tallene er observationer af browserflowet. De måler hverken brugerfejl hos studerende eller tid til selvstændig forståelse.

## Gemte data

Den eksisterende lokale nøgle `naar-kroppen-svigter:v1` og aktivitets-ID’erne bevares. Udført arbejde, noter, gemte aktiviteter og hidtidig progression læses direkte. Nye valgfrie felter gemmer en opgaves aktuelle deltrin, forudsigelse, afprøvede indstillinger og vist forsøgsresultat. Tidligere færdige opgaver beholder deres status. Et påbegyndt forsøg kan kræve en ekstra afprøvning, når et tidligere resultat ikke angiver en af de placeringer, det nye forsøg sammenligner. Eksempelvis kan et gammelt L5-fund ikke alene vise, om den studerende har sammenlignet tryk med og uden lokal betændelse.

I et åbent forløb gemmes valg og begrundelse også, når den studerende retter et tidligere valg. En ændret handling valideres igen før begrundelsen. Afsluttede valg kan afprøves igen via repetition uden at ændre den afsluttede mission. For opfølgning gemmes korte udkast løbende, også når siden forlades.

[Se den faglige indholdsmatrix](indholdsmatrix.md) · [Se test og udgivelse](udgivelse.md)
