# Når kroppen svigter · Interaktiv sygdomslære

Spillet følger fire fiktive patienter. Først møder du patienten og hører, hvad der betyder noget i hverdagen. Derefter kan du undersøge vævet, afprøve en model, læse kliniske fund og prøve en sygeplejeindsats. De fem faglige dele kan udforskes frit. Den sjette del er en test med ti spørgsmål. Du kan gå tilbage for at genbesøge en illustration, også midt i testen.

| Patient | Biologi og vurdering | Sygepleje og funktion |
|---|---|---|
| Inger, 78 år | Efter et opereret brud gennem højre lårbenshals undersøger du trabekler, remodellering, 11 faktorer og fire illustrative DXA-resultater. | Undersøg 37 genstande og forhold i badeværelse, køkken, stue og soveværelse. Aftal mobilisering, rehabilitering og forebyggelse med Inger. |
| Erik, 67 år | Sammenlign ledbrusk, knogle, ledhinde og røntgenfund. Bøj og stræk knæet. Undersøg, hvorfor ledforandringer og smerte ikke altid følges ad. | Tilpas arbejdsstilling, gangareal, pauser og fysisk aktivitet, så Erik kan komme tilbage til tomaterne. Vurdér risici ved NSAID. |
| Louise, 43 år | Følg immunsignaler, aktiv ledhinde, pannus og mulig ledskade. Se, hvad CRP, antistoffer og ultralyd kan fortælle i en samlet vurdering. | Afprøv greb, glasåbner, knapkrog og en plads til at sidde. Forbind medicinens formål med Louises mål om selvstændighed. |
| Thomas, 38 år | Undersøg fiberring og kerne, nerverod og lokal inflammation. Sammenlign MR-eksempler, og følg symptomerne mod ben og fod. | Vurdér smerter, følesans, kraft, mobilitet og blære- og tarmfunktion. Et akut scenarie viser, hvornår vurderingen straks skal eskaleres. |

[Åbn spillet](https://martinkaaekristiansen.github.io/sygepleje-laeringsstier/#/sti/naar-kroppen-svigter/oversigt) · [Se billedgalleriet](galleri.html) · [Se underviserfacit](underviserfacit.md) · [Se udgivelsesrapporten](udgivelse.md)

## Fagligt indhold og læringsmål

| UCN 2. semester | Anvendelse i forløbet |
|---|---|
| Forklar anatomi, fysiologi og sygdomslære | Sammenlign vævsudsnit og følg betydningen af remodellering, bruskens matrix, immunaktivitet og nerverødder. |
| Kombinér sygdomslære og farmakologi i begrundelsen for sygepleje | Inger kobler smertelindring og observation for bivirkninger med mobilisering og forebyggelse. Erik vurderer NSAID-risici. Louise skelner mellem symptomlindring og sygdomsmodificerende behandling samt ugentlig methotrexat. |
| Observer og begrund vurdering og prioritering | Undersøg symptommønstre og samlede fund, mobilitet, hverdagsfunktion, svimmelhed og neurologiske faresignaler. |
| Inddrag patienten og samarbejd om interventioner | Tilpas hjælpen til patientens mål og egenomsorg. Aftal træning, forflytning og hjælpemidler med relevante fagpersoner. |
| Reflektér over egne faglige udviklingsbehov | Førsteforsøg er adskilt fra senere rettelser. Feedback åbner den relevante illustration, og resultatet viser områder til repetition. |

Koblingen bygger på UCN’s vedhæftede udkast til semesterbeskrivelse for SPL-CSV-V26, afsnit 3, 4 og 6.4. Undervisningssimulationen dækker en afgrænset del af semesterets kliniske og teoretiske læringsmål.

## Modeller, billeder og kliniske grænser

- **Anatomi.** Alle fire patienter har en skyder med sammenlignelige udsnit. Knæbøjning, ledskade ved leddegigt og diskusprojektioner kan undersøges særskilt. Ved knoglebelastning viser pile en kvalitativ illustration af samme belastning, uden tal for styrke eller risiko.
- **Celleniveau.** Processerne er visualiseret med de realistiske atlasplader og skematiske signalspor. Sporene kan sættes på pause. Ingers model forbinder nedbrydning, dannelse, mineralisering og belastningssignaler med de samme 11 faktorer som vippen.
- **Knoglevippen.** Retninger angiver kvalitative mekanismer. Søvn, stress, calcium, D-vitamin og protein har forklaringer uden hver deres mekaniske hældning. Modsatvirkende faktorer vises samlet som flere processer. Modellen beregner ingen personlig risiko og kan ikke bruges til at vurdere medicin.
- **Billeddiagnostik.** Tre syntetiske DXA-optagelser understøtter fire fiktive T-scores. Normal- og osteopenieksemplet bruger samme udsnit for at vise, at kategorien følger målingen. Billederne har markerede måleområder. Erik har to røntgeneksempler, Louise et ultralydseksempel og Thomas to MR-eksempler. Alle er mærket som simuleringer, uden patientdata eller værdier beregnet af billederne.
- **Boligen.** Billederne bruger realistiske, lokalt lagrede rum og transparente genstandslag. Objekter kan fjernes, sættes ind, flyttes eller ændres. Lys ændres i det viste rum. Et separat førbillede og mulighed for fortrydelse støtter sammenligningen. [Se boligoversigten](bolig.md)

## Teknisk arkitektur og datamigration

Kurset indlæser den valgte patients data efter navigation. Fælles komponenter håndterer skyder, faktorvalg, cellemodeller, billedfund, rum og spørgsmål. Room-billeder bruger to WebP-størrelser, og hver side indlæser illustrationer for sin aktuelle del. Animationerne stoppes uden for skærmen og følger indstillingen om reduceret bevægelse. Spillet kører som en statisk applikation.

Den eksisterende lokale lagring får et valgfrit felt `course` pr. patient. Det lagrer position, besøgte dele, modeller, boligtilpasninger, spørgsmål og teststatus. Skrivelåsen genlæser seneste tilstand før en opdatering. Gamle noter, aktiviteter og missioner bevares i deres eksisterende felter. De kan åbnes via værktøjsmenuen eller tidligere links. Gamle gennemførelser tæller særskilt fra de fire nye tests. Et nyt forsøg arkiverer det afsluttede forsøgs resultat og trækker en ny rækkefølge af svarmuligheder. Førsteforsøget kan ikke overskrives ved en senere korrektion.

Illustrationerne ligger i repositoryet og leveres som WebP. Portrætter og atlasudsnit er genbrugt fra det publicerede spil. Nye boligscener, genstande, hjælpemidler og billeddiagnostik er genereret til denne udgivelse og illustrerer fiktive situationer. Der er ingen billeder af identificerbare patienter og ingen billeder hentet fra et klinisk register. [Se illustrationsoversigten](illustrationer.md)

[Se faglige kilder](kilder.md)
