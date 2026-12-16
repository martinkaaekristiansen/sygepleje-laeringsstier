# Bag sygdommen – Mennesket Åge

## Udgangspunkt og placering

Arbejdet tager udgangspunkt i main på `28800a586fc2f91e9af49c532fbc7f9b91275be0`. Der var ingen Åge-aktivitet, kode, billedfiler eller gemmestruktur for spillet i den revision. GitHubs grenliste viste heller ingen matchende demensgren. I kataloget på 2. semester lå kun *Når kroppen svigter*. Derfor er arbejdet en implementering af de otte ønskede dele.

Spillets læringskort er registreret én gang på 2. semester. Det kan findes under *Alle fagområder* og under de eksisterende fagområder Sygdomslære, Anatomi og fysiologi, Farmakologi og Sygepleje. Ruten er `#/sti/bag-sygdommen/moed-aage`. Under *Min læring* kan studerende genoptage det sidst åbnede trin, se et gennemført forløb og gå direkte til testspørgsmål, der stadig har et forkert svar.

## Otte dele

1. **Mød Åge** introducerer formålet og henviser til filmene. Et fiktivt undervisningsportræt ledsager teksten, og et frivilligt notefelt gemmes lokalt.
2. **Hvad er demens, og hvorfor opstår det?** sammenligner fire demensformer, incidens, prævalens og risikofaktorer.
3. **Hvad sker der inde i hjernen?** kobler vævstab i hjernen til fire cellemekanismer. Skyderen sammenligner anatomiske billeder og et skematisk overfladeperspektiv.
4. **Hvorfor får man symptomerne?** fører fra funktionelle netværk til hverdagsobservationer og relevante sygeplejefaglige spørgsmål.
5. **Hvordan virker medicinen?** viser, hvordan acetylkolin frigives, virker og nedbrydes, og hvordan donepezil ændrer signalering og observationer.
6. **Hvad kan sygdommen føre til?** lader den studerende afprøve normal og påvirket synkning og undersøge andre komplikationer.
7. **Hvordan kan sygeplejersken hjælpe?** bruger Fundamentals of Care og klinisk beslutningstagen i tre fiktive situationer med resultat og justering.
8. **Test din viden** viser ét af 25 spørgsmål ad gangen. Hvert svar giver individuel feedback. Resultatet holder første svar og efterfølgende rettelser adskilt.

## Navigation og klik

Osteoporose blev gennemført i Chromium på mobil og desktop som reference. Patientpræsentationen, faglige overskrifter, forklaringsfelter, kontroller og startknap genbruger forløbets klasser. Sluttesten bruger den fælles svarlogik, en stabil rækkefølge af svarmuligheder og samme forklaringsstil.

| Måling | Før på main | Efter |
| --- | --- | --- |
| Åge-kort på 2. semester | 0 | 1 |
| Faglige hoveddele, inklusive patient og test | Intet Åge-forløb at måle | 8 |
| Krævede klik fra patientintro til testresultat | Intet Åge-forløb at måle | 57 |
| Obligatoriske faglige mellemopgaver | Intet Åge-forløb at måle | 0 |
| Sekundære funktioner for gennemførsel | Intet Åge-forløb at måle | 0 |
| Samtidigt synlige betjeningsmuligheder ved åbning | Intet Åge-forløb at måle | 4–12, inklusive navigation og frivillige links |
| Deaktiverede knapper på delens startskærm | Intet Åge-forløb at måle | 0 |
| Ord i delens første skærmindhold | Intet Åge-forløb at måle | 56 til 207, målt med Chromium DOM-tekst |
| Skift af illustration | Intet Åge-forløb at måle | Valg eller skyder ændrer illustration og forklaring direkte |

De 57 klik regnes fra patientpræsentationen. Syv klik fører til næste del. Hvert af de 25 spørgsmål kræver ét svar og ét klik frem, inklusive knappen til resultatet. Tallet udelader frivillige modelvalg, faglig fordybelse og repetition. Der er intet historisk Åge-tal at fratrække. 35–45 minutter er en vejledende ramme med tid til at undersøge modellerne og læse feedback. Der foreligger ingen tidsmåling med studerende.

Den almindelige gennemgang har én primær handling. Afsnit genbesøges via den udfoldelige indholdsoversigt. Der er ingen bekræftelsestrin for at undersøge en model, gemme en note eller afgive et svar. Faglige begreber forklares i de aktiviteter, hvor de anvendes. Personportrættet tilføjer ingen biografiske oplysninger om Åge.

## Lagring, performance og visuel kvalitet

Spillet bruger platformens eksisterende IndexedDB gemmeformat til noter, aktuelle svar, første svar og færdige dele. Den eksisterende katalogmigrering tilføjer aktiviteten uden at ændre tidligere stier og data. Der var ingen tidligere Åge-ID’er eller -felter at migrere fra main. Deltagerens data forlader ikke browseren som del af spillet.

Kataloget henter metadata om Åge. De faglige moduler og typografi indlæses, når aktiviteten åbnes. Billeder anvender lokale WebP-filer og indlæses efter behov. Hele den nye billedpakke er ca. 119 kB inklusive to forsidestørrelser. Animationerne sættes på pause uden for synsfeltet og ved inaktiv fane og kan pauses på selve skærmen. Ved *reduced motion* vises en statisk model.

Lokale Chromium-målinger på en kold navigation til 2. semester viste en stigning i indlæst JavaScript på ca. 2,4 kB, fra 325.083 til 327.507 ukomprimerede byte. Den eneste Åge-modulfil på katalogruten var metadata. Katalogets samlede billedbytes varierer med lazy loading og vinduesstørrelse i de enkeltstående målinger. De lokale tidsmålinger kan derfor ikke bruges til at vurdere normal offentlig indlæsningstid.

Gennemgangen havde flere visuelle iterationer. Informationsfelter blev placeret tættere på de tilhørende illustrationer, og markører i hjernens tværsnit blev flyttet til relevante strukturer. Mobilkontrollen fandt desuden en topbjælke, der overlappede indholdet på grund af den globale headerhøjde, og en for lille berøringsflade på notelinket. Begge forhold blev rettet og genafprøvet. Fotografier og teksturer ledsager undervisningsskemaer, hvor signalstoffer, celler eller fødens vej skal kunne følges.

## Verifikation og begrænsninger

- Chromium og Firefox gennemførte alle otte dele på desktop og mobil. Testene dækkede 320, 360, 375, 390, 430, 768, 1024, 1280, 1440 og 1920 px, landskab, 200 % tekstforstørrelse, berøring, tastatur, pause, genoptagelse og første svar.
- Axe fandt ingen brud i de udførte WCAG A/AA-regler på de otte startvisninger efter rettelserne. Browsergennemgangen er automatiseret. Den omfatter ingen brugertest med studerende og ingen manuel test med en skærmlæser.
- WebKit kunne ikke starte med de installerede systembiblioteker.
- De faglige målområder er koblet til opgavebeskrivelsen. Semester-PDF’en, casebeskrivelsen, casefilmene og det tilhørende undervisningsmateriale var utilgængelige. Læringsmål og litteratur kan derfor ikke bekræftes ordret ud fra uddannelsens materiale.
- Udviklingsgrenen er `demens-semester2-ux-optimering`. Offentlig udgivelse og testresultater for CI er dokumenteret i [udgivelsesrapporten](udgivelsesrapport.md).

[Indholdsmatrix](indholdsmatrix.md) · [Kilder og billedgrundlag](kilder.md) · [Underviserfacit](underviserfacit.md) · [Screenshotgalleri](galleri.html) · [Brugervenlighedsmålinger](brugervenlighedsmaalinger.json) · [Ressourcemåling og axe-resultater](ressourcer-og-axe.json)
