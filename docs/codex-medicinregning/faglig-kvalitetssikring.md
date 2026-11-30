# Faglig kvalitetssikring og kilder

Kontrolleret 30. november 2026. Cases er fiktive, med givne ordinationer. Produktstyrke, administrationsform, enhedsomregning og regneforudsætninger kontrolleres; regnefacit alene godkender aldrig behandling. En konkret ordination, nyrefunktion, alder, indikation, monitorering, produktvejledning og lokale instrukser kan ændre klinisk håndtering.

## Syv officielle risikogrupper

| Gruppe | Antal opgaver |
| --- | ---: |
| Diabetesmedicin (insulin og øvrige antidiabetika) | 4 |
| Blodfortyndende medicin | 4 |
| Opioider | 8 |
| Digoxin | 2 |
| Gentamicin | 1 |
| Kalium | 2 |
| Lavdosismethotrexat | 2 |

I alt 23 opgaver i grupperne; 26 øvrige. Gentamicin er tilføjet i 4.2; den oprindelige bank dækkede kun seks grupper. Andre lægemidler kan naturligvis også indebære risiko.

## Nødvendige faglige rettelser

- **3.2**: Paracetamol24mg/ml beskrives som oral suspension (Panodil Junior); matematik uændret.
- **4.2**: Gentamicin40mg/ml erstatter den ikke verificerede danske digoxin-injektionsvæske. Dosis er20.000µg i en eksplicit omregningsøvelse til et4kg spædbarn>1uge. Sammeµg→mg→ml-struktur og samme facit0,5ml. Den manglende officielle risikogruppe er nu dækket.
- **5.3**: Det overflødige antagne stamvolumen10ml fjernes; rekonstitution følger produktvejledningen. Samme1000mg, samlede100ml og facit10mg/ml.
- **6.7**: Paracetamol24mg/ml beskrives som oral suspension (Panodil Junior); matematik uændret.

## Klinisk kontrol

- Tabletberegninger kræver hele tabletter; ingen uverificeret deling er nødvendig.
- Paracetamol 24 mg/ml er oral suspension. Insulin glargin og human insulin har hver sin produktspecifikke kilde. Methotrexat ved reumatoid artritis er ugentligt, ikke dagligt.
- Gentamicin 40 mg/ml: 4.2 giver en fiktiv enkeltordination på 20.000 µg til et to måneder gammelt barn på 4 kg. µg er valgt til en eksplicit omregningsøvelse, ikke som anbefalet ordinationsnotation. 20 mg svarer til 5 mg/kg; ikke en generel behandlingsanvisning. Specialistordination, nyrefunktion og koncentrationsmåling fremhæves.
- Noradrenalin angives som noradrenalinbase, ikke tartratsalt. Insulin angives i IE. Kaliumkoncentrat gives ikke ufortyndet intravenøst. Opioidomregninger er mængdeberegninger, ikke ækvianalgetiske skift. Plasterets nominelle afgivelse adskilles fra dets samlede indhold.
- Enoxaparin: dansk EMA-produktresumé for Inhixa angiver 100 mg/ml og 1 mg/kg to gange dagligt som et indikationsafhængigt behandlingsregime. Der hævdes ikke dansk markedsføring af et bestemt Clexane-produkt.
- Ceftriaxon: ingen antagelse om at pulver + 10 ml giver præcis 10 ml stamopløsning; hele lægemiddelmængden og bekræftet samlet slutvolumen bruges.
- Ecalta: dansk EMA-produktresumé, punkt 6.6, angiver 100 mg rekonstitueret med 30 ml vand og tilsat 100 ml kompatibel infusionsvæske: samlet 130 ml. 7.3 bruger dette slutvolumen og tager dermed højde for den oplyste fremstilling.
- Fortyndinger beskriver udtrykkeligt tilsat eller samlet volumen. Procentkoncentration er m/v (g pr. 100 ml); relative dosisændringer er procent af udgangsværdien.
- Mosteller: BSA(m²) = √(højde(cm) × vægt(kg) / 3600); ingen mellemresultater afrundes.
- Sikkerhedsoplysninger vises kort efter korrekt besvarelse uden at omdanne øvelsen til en klinisk godkendelse. Den forenklede visning bevarer regneforudsætninger, men fjerner overflødige kliniske betegnelser.

## Kilder

### stps

    {
      "id": "stps",
      "title": "Styrelsen for Patientsikkerhed – syv risikosituationslægemiddelgrupper",
      "url": "https://stps.dk/sundhedsfaglig/viola-viden-og-laering/risikoomraader/risikosituationslaegemidler",
      "checked": "Officiel gruppering; også andre lægemidler kan kræve skærpet opmærksomhed.",
      "accessed": "2026-11-30"
    }

### paracetamol

    {
      "id": "paracetamol",
      "title": "Medicin.dk – Panodil / Panodil Junior",
      "url": "https://pro.medicin.dk/medicin/praeparater/670",
      "checked": "500mg tabletter;24mg/ml oral suspension. Børnedoser er fiktive enkeltordinationer.",
      "accessed": "2026-11-30"
    }

### morphine

    {
      "id": "morphine",
      "title": "Medicin.dk – Morfin SAD",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/3091",
      "checked": "10mg/ml injektionsvæske; fortyndinger er beregningsøvelser med angivne slutvolumener.",
      "accessed": "2026-11-30"
    }

### saline

    {
      "id": "saline",
      "title": "Medicin.dk – isotoniske opløsnings- og fortyndingsvæsker",
      "url": "https://pro.medicin.dk/Laegemiddelgrupper/Grupper/315010",
      "checked": "0,9% masse/volumen svarer til9mg/ml; samlede infusionsvolumener gives i opgaverne.",
      "accessed": "2026-11-30"
    }

### gentamicin

    {
      "id": "gentamicin",
      "title": "Medicin.dk – Gentamicin Panpharma",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/9933",
      "checked": "40 mg/ml injektions-/infusionsvæske. Børnedosering 3–5 mg/kg/døgn i den konsulterede tekst. Opgave 4.2 giver 20.000 µg = 20 mg til et to måneder gammelt barn på 4 kg som en fiktiv enkeltordination, ikke en generel behandlingsanvisning.",
      "accessed": "2026-11-30"
    }

### methotrexate

    {
      "id": "methotrexate",
      "title": "Medicin.dk – Methotrexat Sandoz",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/4710",
      "checked": "2,5mg tabletter og ugentlig lavdosisbehandling ved reumatoid artritis.",
      "accessed": "2026-11-30"
    }

### methotrexate-safety

    {
      "id": "methotrexate-safety",
      "title": "Lægemiddelstyrelsen – korrekt styrke og ugentlig methotrexat",
      "url": "https://laegemiddelstyrelsen.dk/da/nyheder/2025/risiko-for-alvorlige-bivirkninger-ved-for-hoej-dosis-methotrexat-tabletter/",
      "checked": "2,5mg og10mg er forskellige styrker; de anvendte regneøvelser forudsætter2,5mg.",
      "accessed": "2026-11-30"
    }

### insulin

    {
      "id": "insulin",
      "title": "Medicin.dk – Actrapid",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/3234",
      "checked": "Humant insulin100IE/ml; fiktive ordinationer, ikke et generelt DKA-regime.",
      "accessed": "2026-11-30"
    }

### furosemide

    {
      "id": "furosemide",
      "title": "Medicin.dk – furosemid",
      "url": "https://min.medicin.dk/medicin/indholdsstoffer/489",
      "checked": "Injektions-/infusionsvæske10mg/ml; lægeordineret dosisændring i procentopgaven.",
      "accessed": "2026-11-30"
    }

### glucose

    {
      "id": "glucose",
      "title": "Medicin.dk – Glucos Fresenius Kabi",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/202",
      "checked": "Infusionsvæske50mg/ml og100mg/ml;5% og10% masse/volumen.",
      "accessed": "2026-11-30"
    }

### cefuroxime

    {
      "id": "cefuroxime",
      "title": "Medicin.dk – Cefuroxim Fresenius Kabi",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/5988",
      "checked": "Intravenøst cefuroxim og infusion i50/100ml; opgaven angiver allerede færdigt samlet volumen og ordineret tid.",
      "accessed": "2026-11-30"
    }

### enoxaparin

    {
      "id": "enoxaparin",
      "title": "EMA – Inhixa, dansk produktinformation",
      "url": "https://www.ema.europa.eu/da/documents/product-information/inhixa-epar-product-information_da.pdf",
      "checked": "Enoxaparin100mg/ml og vægtbaseret dosering; ingen automatisk tilladelse til administration.",
      "accessed": "2026-11-30"
    }

### metformin

    {
      "id": "metformin",
      "title": "Medicin.dk – metformin",
      "url": "https://pro.medicin.dk/Laegemiddelgrupper/Grupper/35030",
      "checked": "Almindelige500mg filmovertrukne tabletter; ingen deling af depottabletter forudsættes.",
      "accessed": "2026-11-30"
    }

### potassium

    {
      "id": "potassium",
      "title": "Medicin.dk – Kaliumklorid SAD koncentrat",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/3757",
      "checked": "1mmol/ml koncentrat; skal fortyndes før intravenøs infusion.",
      "accessed": "2026-11-30"
    }

### lidocaine

    {
      "id": "lidocaine",
      "title": "Medicin.dk – Lidokain SAD",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/3760",
      "checked": "Deklareret styrke10mg/ml; procentopgaven angiver eksplicit masse/volumen.",
      "accessed": "2026-11-30"
    }

### fentanyl

    {
      "id": "fentanyl",
      "title": "Medicin.dk – Fentanyl B. Braun",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/4608",
      "checked": "Injektionsvæske50µg/ml; administration i overvåget klinisk kontekst efter ordination.",
      "accessed": "2026-11-30"
    }

### fentanyl-spc

    {
      "id": "fentanyl-spc",
      "title": "Dansk produktresumé – Fentanyl B. Braun",
      "url": "https://www.bbraun.dk/content/dam/catalog/bbraun/bbraunProductCatalog/CW_DK/da-dk/b219/smpc-fentanyl.pdf",
      "checked": "Deklareret50µg fentanyl/ml; forskel på base og citratsalt.",
      "accessed": "2026-11-30"
    }

### fentanyl-patch

    {
      "id": "fentanyl-patch",
      "title": "Medicin.dk – Fentanyl Sandoz",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/6271",
      "checked": "Nominel afgivelse25µg/time; totalindholdet i plasteret er noget andet.",
      "accessed": "2026-11-30"
    }

### fluorouracil

    {
      "id": "fluorouracil",
      "title": "Medicin.dk – Fluorouracil Accord",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/7056",
      "checked": "50mg/ml og protokolafhængig overfladebaseret behandling.",
      "accessed": "2026-11-30"
    }

### apixaban

    {
      "id": "apixaban",
      "title": "Medicin.dk – Eliquis",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/6441",
      "checked": "2,5mg og5mg tabletter. Opgaven giver en konkret5mg×2-ordination; ingen tablet deles.",
      "accessed": "2026-11-30"
    }

### digoxin

    {
      "id": "digoxin",
      "title": "Medicin.dk – Digoxin DAK",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/223",
      "checked": "62,5µg tabletter; styrkeforveksling er en kendt risiko.",
      "accessed": "2026-11-30"
    }

### noradrenaline

    {
      "id": "noradrenaline",
      "title": "Dansk indlægsseddel – Noradrenalin Fresenius Kabi",
      "url": "https://indlaegssedler.pipeksport.dk/indlaegssedler/indlaegsseddel/314233",
      "checked": "1mg noradrenalinbase/ml svarer til2mg tartrat/ml. Alle opgaver regner konsekvent på base.",
      "accessed": "2026-11-30"
    }

### amoxicillin

    {
      "id": "amoxicillin",
      "title": "Sundhed.dk / Medicin.dk – amoxicillin",
      "url": "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5088",
      "checked": "Vægtbaseret børnedosering fordelt på enkeltdoser; den konkrete ordination er givet i opgaven.",
      "accessed": "2026-11-30"
    }

### prednisolone

    {
      "id": "prednisolone",
      "title": "Medicin.dk – Prednisolon EQL Pharma",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/2582",
      "checked": "5mg tabletter; alle regneøvelsens tabletantal er hele tabletter.",
      "accessed": "2026-11-30"
    }

### ceftriaxone

    {
      "id": "ceftriaxone",
      "title": "Lægemiddelstyrelsen – ceftriaxon godkendt lægemiddelform",
      "url": "https://laegemiddelstyrelsen.dk/da/godkendelse/godkendelse-af-medicin/laegemidler-godkendt-med-et-sammendrag-af-risikostyringsplanen/?letter=C&subletter=e-h",
      "checked": "1g pulver til injektions-/infusionsvæske. Ingen antagelse om volumen efter tilsætning af et bestemt antal ml vand.",
      "accessed": "2026-11-30"
    }

### heparin

    {
      "id": "heparin",
      "title": "Medicin.dk – Heparin Leo",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/169",
      "checked": "UFH, styrker op til5.000IE/ml; regneøvelsen giver en færdig infusion med samlet volumen250ml.",
      "accessed": "2026-11-30"
    }

### oxaliplatin

    {
      "id": "oxaliplatin",
      "title": "Medicin.dk – Oxaliplatin Accord",
      "url": "https://pro.medicin.dk/Medicin/Praeparater/7217",
      "checked": "85mg/m² er en anvendt protokoldosis. Opgaven isolerer BSA-beregningen.",
      "accessed": "2026-11-30"
    }

### anidulafungin

    {
      "id": "anidulafungin",
      "title": "EMA – Ecalta, dansk produktresumé, pkt.6.6",
      "url": "https://www.ema.europa.eu/da/documents/product-information/ecalta-epar-product-information_da.pdf",
      "checked": "100mg+30ml vand til injektion; hele stamopløsningen i100ml kompatibel væske giver samlet130ml. Tabellen bekræfter dette specifikt.",
      "accessed": "2026-11-30"
    }

### mosteller

    {
      "id": "mosteller",
      "title": "Mosteller – Simplified calculation of body-surface area",
      "url": "https://pubmed.ncbi.nlm.nih.gov/3657876/",
      "checked": "NEJM1987;317:1098. Formel: BSA=√(højde[cm]×vægt[kg]/3600).",
      "accessed": "2026-11-30"
    }

### insulin-glargine

    {
      "id": "insulin-glargine",
      "title": "EMA – Lantus, dansk produktinformation",
      "url": "https://www.ema.europa.eu/da/documents/product-information/lantus-epar-product-information_da.pdf",
      "checked": "Insulin glargin til basalbehandling; dosis individuelt lægeordineret. Procentopgaven er en ændring fra24IE til30IE.",
      "accessed": "2026-11-30"
    }

## Grænser

Kilderne er kontrolleret i den tilgængelige aktuelle danske/EMA-tekst. Dette er en dokumenteret teknisk og faglig kvalitetssikring, ikke en personlig klinisk godkendelse fra en farmaceut eller underviser. Kontroller igen ved produktændringer; ingen kildeopslag sker ved afvikling. De øvrige fiktive doser er givne regneforudsætninger og må ikke bruges som individuelle ordinationer.
