# Arkitektur, bedømmelse og lagring

## Opgave og tekstvisninger

Én opgave ad gangen: element, position, besvaret-progression, kategori, tekstskift, opgave, mellemregninger, facit og enhed til højre, kontrol, feedback og navigation. De tre hjælpebokse ligger på række direkte under casen. På mobil ligger overskrifterne fortsat på række, mens åbent indhold får fuld bredde. En udfoldelig lommeregner ligger ved mellemregningerne; på smalle skærme under dem. De to opgavetekster er særskilt forfattede. Fælles `{{variabel}}`-markører sikrer identiske tal og enheder. Skiftet mellem tekster udskifter kun opgave/hjælp/feedback, ikke inputfelterne: fokus, markør, mellemregninger, svar, enhed, hjælp og besvarelser bevares. En ny, hidtil uåbnet opgave starter klinisk; tidligere valg huskes ved genoptagelse.

Mellemregninger er fri tekst med matematiske symboler; de gemmes, men karakterbedømmes ikke. Ingen brugerindtastning evalueres som JavaScript eller HTML.

## Tal, enheder og afrunding

30 enheder deles af alle spørgsmål. Enhed starter blankt; facit afgør aldrig standardvalget. Tal og enhed bedømmes separat med fire faste feedbackbeskeder. Manglende tal/enhed eller ugyldig talnotation udløser validering og tæller ikke som fagligt fejl-forsøg.

Decimalparseren omsætter komma/punktum, fortegn og efterfølgende nuller til eksakte BigInt-brøker og krydsmultiplicerer. **Ingen bred tolerance** og ingen runtime-afrunding af studentens svar. `2`, `2,0` og `2.000` er samme tal; `1.999999` er forkert, når facit er 2. Tusindtalsseparatorer, enhed i talfeltet, eksponentnotation, NaN og Infinity accepteres ikke. Opgaver med afrunding angiver den eksplicit i begge tekster; kun det afsluttende resultat afrundes, half-up. Uafrundede svar tæt på et afrundet facit godkendes ikke.

Bankens formel er et lille AST med +, −, ×, / og kvadratrod. Det bruges til generisk MathML og bankvalidering, ikke til at fortolke brugerens tekst. Mosteller vises som kvadratrod; indeks vises med MathML. Formler kan rulles inde i hjælpen på en meget lille skærm, mens selve siden ikke løber vandret ud.

## Tre kumulative hjælpeniveauer

1. Formel med symbolforklaringer og enheder, uden opgavens patienttal.
2. Samme formel plus rollelabels og farvemarkering i den aktive tekst samt liste over de relevante givne tal. Begge forfattede tekster virker.
3. Ovenstående plus indsatte tal, nødvendige omregninger og forklaring. Udtrykket evalueres ikke til et afsluttende facit i hjælpen.

Alle tre niveauer kan åbnes og lukkes uafhængigt fra starten. Manuel åbning registrerer det højeste brugte niveau; at lukke boksen nulstiller ikke hjælpen. Et gyldigt forkert svar åbner det næste niveau efter det højeste brugte, højst tre. Manuel hjælp 1 efterfulgt af fejl åbner således hjælp 2. Niveauerne ændrer hverken facit eller muligheden for at prøve igen. Givne tal eller universelle omregningsfaktorer kan tilfældigvis være samme tal som slutresultatet; de er nødvendige input, ikke en udskrevet løsning. Der findes ingen særskilt facitknap i elevvisningen.

## Forsøg, fejl og repetition

Gyldige svar gemmes med original taltekst, valgt enhed, to korrekthedsflag, tid og hjælpeniveau **før** svaret. Samme svar/enhed inden for 600 ms ignoreres som utilsigtet dobbeltklik; senere gentagelser tælles. Fejl i tal, enhed eller begge opretter én post pr. spørgsmåls-ID med separate tællere, hændelser, seneste svar og højeste hjælp.

Et korrekt ordinært svar bevarer tidligere fejl i repetitionskøen. Manuel hjælp uden fejl opretter ikke en fejlpost. Ny repetition starter tomt: mellemregninger, svar, enhed og hjælp nulstilles kun for repetitionsforsøget. Den ordinære besvarelse bevares. Korrekt repetition uden hjælp markerer mestret og fjerner fra den aktive kø; med hjælp bliver spørgsmålet i køen. En senere fejl genaktiverer posten uden dublet eller tab af historik. Filtre viser aktive, mestrede eller alle. Afsluttede repetitionsforsøg bevares, og en afbrudt igangværende repetition kan genoptages efter genindlæsning.

Opsummeringen tæller besvaret, aktuelt korrekt, korrekt i første forsøg uden hjælp, korrekt efter flere forsøg, korrekt med hjælp, ubesvaret og tilføjet fejlopsamlingen. Tællinger kan overlappe; der fremstilles ikke en eksamenskarakter. “Gennemført” betyder, at alle syv er forsøgt, ikke at alle er mestret.

## Lager, migrering og nulstilling

Kun **`medicinregning:v1`** bruges til modulets data. Skema 1 og bankversion 1 indeholder spørgsmålskladder, åbne/lukkede hjælpebokse, lommeregnerens udtryk og resultat, forsøg, maksimale hjælpeniveauer, fejlposter, repetitionshistorik, igangværende repetition, position pr. element, seneste visning og revision. Hvert input og valg gemmes straks. Platformens egen progression opdateres kun for den nye aktivitet og sender aldrig facit til en server.

Restore validerer typer, kendte spørgsmål og enheder og genberegner korrekthedsflag fra gemte gyldige forsøg. Nye bankspørgsmål får standardværdier. Skema 0 kan løftes uden at miste mellemregninger. Ukendt fremtidig version eller ødelagt JSON overskrives ikke: originalen bevares, og UI advarer og tilbyder eksport/nulstilling. Lagerblokering og kvotefejl giver synlig advarsel. Revision beskytter mod at en anden fane stiltiende overskriver nyere data; genindlæsning kræves ved konflikt.

Nulstilling har udtrykkelig bekræftelse og tre afgrænsninger:

- Element: kun de syv ordinære kladder/forsøg/hjælp og position. Fejl og repetitionshistorik bevares.
- Repetition: fejlopsamling og repetitionshistorik slettes; ordinære besvarelser bevares.
- Hele Medicinregning: kun modulets ene nøgle slettes/genoprettes. Dødelig dosis og andre aktiviteter røres ikke.

Eksport giver en lokal JSON-fil; ingen konto, synkronisering, backend, eksterne runtimekald, AI eller ekstra bibliotek er tilføjet. Gemning er browserspecifik og kan slettes af browseren; eksport er den tilgængelige sikkerhedskopi.

## Lommeregner og notation, opdateret 1. december 2026

Tilsat volumen hedder **Vₜ** (Vt i data og tekstbaseret formel) i begge berørte opgaver og alle deres formler, symbolforklaringer og markerede variable. Facit og enheder er uændrede.

Lommeregneren er uafhængig af bedømmelsesmotoren. Den understøtter komma/punktum, regningsarternes hierarki, parenteser, procent, kvadrat og kvadratrod. En afgrænset parser håndterer kun regneudtryk, uden eval/Function eller adgang til facit. Resultatet vises med op til 14 betydende cifre; opgavens afrundingskrav gælder fortsat. Enter i lommeregneren beregner, men indsender ikke et svar. Mellemregninger og facitfelt overskrives ikke. Brug af lommeregneren tælles ikke som et hjælpeniveau.

Skema og lagernøgle bevares. Gamle v1-besvarelser får standardværdier for de nye valgfrie felter. Tidligere synlig hjælp genåbnes første gang; forsøg, mellemregninger, point/progression og fejl bevares. En ny repetition får en tom lommeregner og lukkede hjælpebokse.
