# Underviserfacit · Medicinregning

49 fiktive træningsopgaver. Dette dokument ligger kun i repositoryets dokumentation, ikke i den normale elevvisning eller Pages-buildet. Facit findes også i lokal JavaScript og er derfor ikke hemmelige eksamensdata.

Alle 49 tal og enheder er bevaret fra den oprindelige bank. Beregninger er kontrolleret uafhængigt i 49 særskilte Node-tests og dokumenteret i [facit-kontrol.json](facit-kontrol.json). Afrunding udføres kun på slutresultatet.

## Element 1 · Grundlæggende medicinregning

| Nr. | Emne / lægemiddel | Facit | Formel og indsatte tal | Niveau / risikogruppe |
| --- | --- | --- | --- | --- |
| 1 | Faste lægemidler · Paracetamol | **2 Tabletter** | `(D / S)` → `(1000 / 500)` · eksakt | Grundlæggende medicinregning · Ikke blandt de syv STPS-grupper |
| 2 | Flydende lægemidler · Morfin | **0,75 ml** | `(D / S)` → `(7,5 / 10)` · eksakt | Grundlæggende medicinregning · Opioider |
| 3 | Fortyndinger · Morfin | **2 mg/ml** | `((S1 × V1) / (V1 + Vt))` → `((10 × 2) / (2 + 8))` · eksakt | Grundlæggende medicinregning · Opioider |
| 4 | Infusioner · Natriumchlorid | **125 ml/time** | `(V / t)` → `(500 / 4)` · eksakt | Grundlæggende medicinregning · Ikke blandt de syv STPS-grupper |
| 5 | Procentregning · Natriumchlorid | **4,5 g** | `((p / 100) × V)` → `((0,9 / 100) × 500)` · eksakt | Grundlæggende medicinregning · Ikke blandt de syv STPS-grupper |
| 6 | Enhedsomregning · Digoxin | **125 µg** | `(D × 1000)` → `(0,125 × 1000)` · eksakt | Grundlæggende medicinregning · Digoxin |
| 7 | Dosering efter vægt og overfladeareal · Paracetamol | **300 mg** | `(d × m)` → `(15 × 20)` · eksakt | Grundlæggende medicinregning · Ikke blandt de syv STPS-grupper |

## Element 2 · Grundlæggende medicinregning

| Nr. | Emne / lægemiddel | Facit | Formel og indsatte tal | Niveau / risikogruppe |
| --- | --- | --- | --- | --- |
| 1 | Faste lægemidler · Methotrexat | **6 Tabletter** | `(D / S)` → `(15 / 2,5)` · eksakt | Grundlæggende medicinregning · Lavdosismethotrexat |
| 2 | Flydende lægemidler · Insulin | **0,08 ml** | `(D / S)` → `(8 / 100)` · eksakt | Grundlæggende medicinregning · Diabetesmedicin (insulin og øvrige antidiabetika) |
| 3 | Fortyndinger · Furosemid | **2 mg/ml** | `((S1 × V1) / V2)` → `((10 × 4) / 20)` · eksakt | Grundlæggende medicinregning · Ikke blandt de syv STPS-grupper |
| 4 | Infusioner · Natriumchlorid | **125 ml/time** | `(V / t)` → `(1000 / 8)` · eksakt | Grundlæggende medicinregning · Ikke blandt de syv STPS-grupper |
| 5 | Procentregning · Glucose | **12,5 g** | `((p / 100) × V)` → `((5 / 100) × 250)` · eksakt | Grundlæggende medicinregning · Ikke blandt de syv STPS-grupper |
| 6 | Enhedsomregning · Cefuroxim | **1500 mg** | `(D × 1000)` → `(1,5 × 1000)` · eksakt | Grundlæggende medicinregning · Ikke blandt de syv STPS-grupper |
| 7 | Dosering efter vægt og overfladeareal · Enoxaparin | **80 mg** | `(d × m)` → `(1 × 80)` · eksakt | Grundlæggende medicinregning · Blodfortyndende medicin |

## Element 3 · Let øvet medicinregning

| Nr. | Emne / lægemiddel | Facit | Formel og indsatte tal | Niveau / risikogruppe |
| --- | --- | --- | --- | --- |
| 1 | Faste lægemidler · Metformin | **4 Tabletter** | `((D / S) × k)` → `((1000 / 500) × 2)` · eksakt | Let øvet medicinregning · Diabetesmedicin (insulin og øvrige antidiabetika) |
| 2 | Flydende lægemidler · Paracetamol | **15 ml** | `(D / S)` → `(360 / 24)` · eksakt | Let øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 3 | Fortyndinger · Kaliumchlorid | **40 mmol/l** | `((S1 × V1) / (V2 / 1000))` → `((1 × 10) / (250 / 1000))` · eksakt | Let øvet medicinregning · Kalium |
| 4 | Infusioner · Cefuroxim | **200 ml/time** | `(V / (t / 60))` → `(100 / (30 / 60))` · eksakt | Let øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 5 | Procentregning · Lidocain | **10 mg/ml** | `((p × 1000) / 100)` → `((1 × 1000) / 100)` · eksakt | Let øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 6 | Enhedsomregning · Fentanyl | **0,05 mg** | `(D / 1000)` → `(50 / 1000)` · eksakt | Let øvet medicinregning · Opioider |
| 7 | Dosering efter vægt og overfladeareal · Fluorouracil | **720 mg** | `(d × BSA)` → `(400 × 1,8)` · eksakt | Let øvet medicinregning · Ikke blandt de syv STPS-grupper |

## Element 4 · Let øvet medicinregning

| Nr. | Emne / lægemiddel | Facit | Formel og indsatte tal | Niveau / risikogruppe |
| --- | --- | --- | --- | --- |
| 1 | Faste lægemidler · Apixaban | **4 Tabletter** | `((D / S) × k)` → `((5 / 2,5) × 2)` · eksakt | Let øvet medicinregning · Blodfortyndende medicin |
| 2 | Flydende lægemidler · Gentamicin | **0,5 ml** | `((D / 1000) / S)` → `((20000 / 1000) / 40)` · eksakt | Let øvet medicinregning · Gentamicin |
| 3 | Fortyndinger · Morfin | **2 ml** | `((S2 × V2) / S1)` → `((1 × 20) / 10)` · eksakt | Let øvet medicinregning · Opioider |
| 4 | Infusioner · Natriumchlorid | **42 Dråber/min** | `((V × k) / (t × 60))` → `((500 × 20) / (4 × 60))` · 0 decimaler | Let øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 5 | Procentregning · Furosemid | **25 %** | `(((D0 − D1) / D0) × 100)` → `(((80 − 60) / 80) × 100)` · eksakt | Let øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 6 | Enhedsomregning · Noradrenalin | **2 µg/min** | `((R × 1000) / 60)` → `((0,12 × 1000) / 60)` · eksakt | Let øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 7 | Dosering efter vægt og overfladeareal · Amoxicillin | **400 mg** | `((d × m) / k)` → `((50 × 24) / 3)` · eksakt | Let øvet medicinregning · Ikke blandt de syv STPS-grupper |

## Element 5 · Øvet medicinregning

| Nr. | Emne / lægemiddel | Facit | Formel og indsatte tal | Niveau / risikogruppe |
| --- | --- | --- | --- | --- |
| 1 | Faste lægemidler · Prednisolon | **25 Tabletter** | `((D / S) × k)` → `((25 / 5) × 5)` · eksakt | Øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 2 | Flydende lægemidler · Enoxaparin | **0,7 ml** | `(D / S)` → `(70 / 100)` · eksakt | Øvet medicinregning · Blodfortyndende medicin |
| 3 | Fortyndinger · Ceftriaxon | **10 mg/ml** | `(D / V2)` → `(1000 / 100)` · eksakt | Øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 4 | Infusioner · Heparin | **12 ml/time** | `(R / (D / V))` → `(1200 / (25000 / 250))` · eksakt | Øvet medicinregning · Blodfortyndende medicin |
| 5 | Procentregning · Insulin glargin | **25 %** | `(((D1 − D0) / D0) × 100)` → `(((30 − 24) / 24) × 100)` · eksakt | Øvet medicinregning · Diabetesmedicin (insulin og øvrige antidiabetika) |
| 6 | Enhedsomregning · Fentanyl | **0,6 mg** | `((R × t) / 1000)` → `((25 × 24) / 1000)` · eksakt | Øvet medicinregning · Opioider |
| 7 | Dosering efter vægt og overfladeareal · Oxaliplatin | **170 mg** | `(d × √(((h × m) / 3600)))` → `(85 × √(((180 × 80) / 3600)))` · 0 decimaler | Øvet medicinregning · Ikke blandt de syv STPS-grupper |

## Element 6 · Øvet medicinregning

| Nr. | Emne / lægemiddel | Facit | Formel og indsatte tal | Niveau / risikogruppe |
| --- | --- | --- | --- | --- |
| 1 | Faste lægemidler · Methotrexat | **28 Tabletter** | `((D / S) × k)` → `((17,5 / 2,5) × 4)` · eksakt | Øvet medicinregning · Lavdosismethotrexat |
| 2 | Flydende lægemidler · Fentanyl | **1,5 ml** | `((D × 1000) / S)` → `((0,075 × 1000) / 50)` · eksakt | Øvet medicinregning · Opioider |
| 3 | Fortyndinger · Noradrenalin | **4 ml** | `((S2 × V2) / (S1 × 1000))` → `((80 × 50) / (1 × 1000))` · eksakt | Øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 4 | Infusioner · Insulin | **6 ml/time** | `(R / (D / V))` → `(6 / (50 / 50))` · eksakt | Øvet medicinregning · Diabetesmedicin (insulin og øvrige antidiabetika) |
| 5 | Procentregning · Glucose | **200 ml** | `(D / (p / 100))` → `(20 / (10 / 100))` · eksakt | Øvet medicinregning · Ikke blandt de syv STPS-grupper |
| 6 | Enhedsomregning · Kaliumchlorid | **20 mmol** | `(D × 1000)` → `(0,02 × 1000)` · eksakt | Øvet medicinregning · Kalium |
| 7 | Dosering efter vægt og overfladeareal · Paracetamol | **11,25 ml** | `((d × m) / S)` → `((15 × 18) / 24)` · eksakt | Øvet medicinregning · Ikke blandt de syv STPS-grupper |

## Element 7 · Eksamenslignende træning

| Nr. | Emne / lægemiddel | Facit | Formel og indsatte tal | Niveau / risikogruppe |
| --- | --- | --- | --- | --- |
| 1 | Faste lægemidler · Digoxin | **14 Tabletter** | `(((D × 1000) / S) × k)` → `(((0,125 × 1000) / 62,5) × 7)` · eksakt | Eksamenslignende træning · Digoxin |
| 2 | Flydende lægemidler · Morfin | **1 ml** | `((D / S) − Va)` → `((3 / 2) − 0,5)` · eksakt | Eksamenslignende træning · Opioider |
| 3 | Fortyndinger · Anidulafungin | **769,23 µg/ml** | `((D × 1000) / (V1 + Vt))` → `((100 × 1000) / (30 + 100))` · 2 decimaler | Eksamenslignende træning · Ikke blandt de syv STPS-grupper |
| 4 | Infusioner · Noradrenalin | **4,5 ml/time** | `((d × m × 60) / ((D × 1000) / V))` → `((0,08 × 75 × 60) / ((4 × 1000) / 50))` · 1 decimaler | Eksamenslignende træning · Ikke blandt de syv STPS-grupper |
| 5 | Procentregning · Morfin | **40 %** | `(((D0 − (D0 × (1 − (p1 / 100)) × (1 − (p2 / 100)))) / D0) × 100)` → `(((60 − (60 × (1 − (25 / 100)) × (1 − (20 / 100)))) / 60) × 100)` · eksakt | Eksamenslignende træning · Opioider |
| 6 | Enhedsomregning · Noradrenalin | **0,075 µg/kg/min** | `((R × 1000) / (60 × m))` → `((0,36 × 1000) / (60 × 80))` · 3 decimaler | Eksamenslignende træning · Ikke blandt de syv STPS-grupper |
| 7 | Dosering efter vægt og overfladeareal · Fluorouracil | **14,75 ml** | `((d × √(((h × m) / 3600))) / S)` → `((400 × √(((170 × 72) / 3600))) / 50)` · 2 decimaler | Eksamenslignende træning · Ikke blandt de syv STPS-grupper |
