// One short spoken account per scene. Exact measurements remain in the original records.
export const speakers = {
  wife: ['Inger Jensen', 'Hustru'],
  daughter: ['Louise Jensen', 'Datter'],
  friend: ['Poul Madsen', 'Ven'],
  'day-nurse': ['Sara Holm', 'Sygeplejerske · dagvagt'],
  'evening-nurse': ['Mette Lund', 'Sygeplejerske · aftenvagt'],
  doctor: ['Jonas Berg', 'Læge'],
  pharmacist: ['Anders Bak', 'Klinisk farmaceut'],
};
export const interviews = {
  briefing: [
    'doctor',
    'Vi mistede Erik her til morgen. Han blev dårlig allerede i går aftes. Jeg vil gerne have din hjælp til at finde ud af, hvad vi overså.',
  ],
  wife: [
    'wife',
    'Han sagde, at fjernsynet var blevet helt gult. Jeg troede først, det var lyset. Han havde også kvalme. De havde ændret hans medicin på et tidspunkt.',
  ],
  room: [
    'day-nurse',
    'Posen ved sengen var brugt. Der var ikke noget synligt blod. Og så lå der nogle vitaminer i tasken ved siden af sengen.',
  ],
  admission: [
    'doctor',
    'Da Erik kom ind, var han forpustet og havde hævede ben. Han havde både hjertesvigt og atrieflimren. Vi satte den vanddrivende behandling op.',
  ],
  daughter: [
    'daughter',
    'Da jeg kom, stod maden næsten urørt. Far kastede op. Og så sagde han, at hjertet hoppede. Jeg sagde det til en sygeplejerske.',
  ],
  friend: [
    'friend',
    'Han var så træt, da vi talte sammen. Vitaminerne fik han af mig til jul. Inger siger, at dåsen stadig er lukket.',
  ],
  nursing: [
    'evening-nurse',
    'Om eftermiddagen var han svimmel, og pulsen var under halvtreds. Om aftenen var den faldet til under fyrre. Jeg ringede til lægen.',
  ],
  vitals: [
    'evening-nurse',
    'Se, hvordan både pulsen og blodtrykket falder i løbet af dagen. Han trak vejret hurtigere om aftenen, men temperaturen var næsten den samme.',
  ],
  fluid: [
    'day-nurse',
    'Han tabte fem kilo på to dage. Han drak kun omkring en liter i døgnet, og der kom meget mere ud, end der kom ind.',
  ],
  labs: [
    'doctor',
    'Kreatinin var mere end fordoblet på to dage. Både kalium og magnesium var under normalområdet. Det skal vi holde op mod den medicin, han fik.',
  ],
  medicines: [
    'pharmacist',
    'Her er de seks præparater på listen. To af dem blev sat på pause. Husk, at en ordination ikke fortæller os, hvad Erik faktisk fik.',
  ],
  'wife-followup': [
    'wife',
    'Digoxin, ja. Hans læge satte dosis ned for nogle måneder siden, fordi nyrerne ikke havde det så godt. Han tog den lille tablet hver morgen.',
  ],
  'day-nurse': [
    'day-nurse',
    'Jeg gav ham medicinen fra bakken klokken otte. Vi havde travlt, og jeg fik ikke tjekket styrken på hver enkelt tablet mod ordinationen.',
  ],
  'evening-nurse': [
    'evening-nurse',
    'Da jeg ringede, blev der bestilt prøver og et EKG. Jeg troede, at lægen ville se svaret. Måske ventede lægen på, at vi ringede igen.',
  ],
  doctor: [
    'doctor',
    'Vi ændrede flere ordinationer på grund af nyrerne. Dosis af digoxin stod uændret. Senere på aftenen blev der bestilt en måling af koncentrationen i blodet.',
  ],
  ecg: [
    'doctor',
    'Om aftenen slog hjertet meget langsomt med ekstra slag. Kort før klokken syv næste morgen kom der en hurtig rytme fra hjertekamrene, og så ventrikelflimren.',
  ],
  infection: [
    'doctor',
    'Infektion var en mulighed. Men Erik havde ikke feber, og de hvide blodlegemer lå inden for normalområdet. Vi fandt ikke noget tydeligt tegn på infektion.',
  ],
  bleeding: [
    'evening-nurse',
    'Vi så ikke tegn på blødning, og hans blodprocent var næsten uændret. Det udelukker selvfølgelig ikke i sig selv en akut blødning.',
  ],
  'heart-failure': [
    'day-nurse',
    'Han havde lettere ved at få vejret efter den vanddrivende behandling. Hævelserne i benene var også blevet mindre. Alligevel fik han det værre.',
  ],
  administration: [
    'pharmacist',
    'Der står to hundrede og halvtreds mikrogram digoxin ved hver registrering. Den sidste dag er der to kvitteringer. Én klokken otte og én klokken tolv.',
  ],
  dispensing: [
    'pharmacist',
    'Den lave styrke var i restordre. Der stod en stærkere tablet på samme hylde. Vi har også bekræftet, at han faktisk fik medicinen to gange den sidste dag.',
  ],
  'nurse-followup': [
    'day-nurse',
    'Nu kan jeg se det. Vi talte om én tablet, ikke om hvor mange mikrogram der var i den. Og der var kommet en ny styrke på hylden.',
  ],
  targeted: [
    'doctor',
    'Prøven viste en klart forhøjet koncentration af digoxin. Den blev taget over ti timer efter sidste dosis. Svaret kom lige efter midnat, men blev ikke kvitteret.',
  ],
  'evening-followup': [
    'evening-nurse',
    'Jeg gav besked om, at prøverne var taget. Men vi aftalte aldrig, hvem der skulle følge op på svaret, eller hvornår vi skulle ringe igen.',
  ],
  'lookup-digoxin': [
    'pharmacist',
    'Digoxin kan sænke pulsen. Nyrerne udskiller stoffet, så det kan hobe sig op, når de fungerer dårligt. Hold især øje med kvalme og ændret syn.',
  ],
  'lookup-furosemid': [
    'pharmacist',
    'Furosemid hjælper kroppen af med væske. Man kan også miste kalium og magnesium. Det kan gøre hjertet mere følsomt over for digoxin.',
  ],
  'lookup-ramipril': [
    'pharmacist',
    'Ramipril sænker blodtrykket og bruges også ved hjertesvigt. Hold øje med blodtryk og nyrefunktion. Kalium kan stige under behandlingen.',
  ],
  'lookup-apixaban': [
    'pharmacist',
    'Apixaban forebygger blodpropper ved atrieflimren. Til gengæld stiger risikoen for blødning. Se efter blod i opkast eller afføring, og følg blodprocenten.',
  ],
  'lookup-atorvastatin': [
    'pharmacist',
    'Atorvastatin sænker kolesterol. Spørg til muskelsmerter og mørk urin. Visse andre lægemidler kan øge risikoen for muskelskade.',
  ],
  'lookup-metformin': [
    'pharmacist',
    'Metformin sænker blodsukkeret og kan give mavegener. Ved akut nyresvigt kan stoffet hobe sig op og i sjældne tilfælde give alvorlig syreophobning i blodet.',
  ],
};

export const medicineAdvice = {
  digoxin: [
    'Sænker pulsen ved atrieflimren.',
    'Nedsat nyrefunktion kan give ophobning. Lavt kalium eller magnesium øger følsomheden. Se efter kvalme, synsændringer og langsom eller uregelmæssig puls.',
  ],
  furosemid: [
    'Øger udskillelsen af salt og vand ved væskeophobning.',
    'Væsketab kan sænke blodtrykket. Tab af kalium og magnesium kan øge hjertets følsomhed for digoxin.',
  ],
  ramipril: [
    'Sænker blodtrykket og aflaster hjertet ved hjertesvigt.',
    'Følg blodtryk, kreatinin og kalium. Kalium kan stige. Væskemangel kan øge risikoen for nyrepåvirkning.',
  ],
  apixaban: [
    'Forebygger blodpropper ved atrieflimren.',
    'Øger risikoen for blødning. Se efter blod i opkast, sort afføring og fald i hæmoglobin. Tjek nyrefunktionen.',
  ],
  atorvastatin: [
    'Sænker kolesterol og forebygger hjerte-kar-sygdom.',
    'Se efter muskelsmerter og mørk urin. Visse lægemidler hæmmer nedbrydningen og øger risikoen for muskelskade.',
  ],
  metformin: [
    'Sænker blodsukkeret ved type 2-diabetes.',
    'Kan give kvalme. Akut nyresvigt kan føre til ophobning og i sjældne tilfælde laktatacidose.',
  ],
};

// Literal asset paths let the offline build discover and verify each local interview.
export const videoFiles = {
  briefing: () => fetch(new URL('./dose-briefing.mp4', import.meta.url)),
  wife: () => fetch(new URL('./dose-wife.mp4', import.meta.url)),
  room: () => fetch(new URL('./dose-room.mp4', import.meta.url)),
  admission: () => fetch(new URL('./dose-admission.mp4', import.meta.url)),
  daughter: () => fetch(new URL('./dose-daughter.mp4', import.meta.url)),
  friend: () => fetch(new URL('./dose-friend.mp4', import.meta.url)),
  nursing: () => fetch(new URL('./dose-nursing.mp4', import.meta.url)),
  vitals: () => fetch(new URL('./dose-vitals.mp4', import.meta.url)),
  fluid: () => fetch(new URL('./dose-fluid.mp4', import.meta.url)),
  labs: () => fetch(new URL('./dose-labs.mp4', import.meta.url)),
  medicines: () => fetch(new URL('./dose-medicines.mp4', import.meta.url)),
  'wife-followup': () => fetch(new URL('./dose-wife-followup.mp4', import.meta.url)),
  'day-nurse': () => fetch(new URL('./dose-day-nurse.mp4', import.meta.url)),
  'evening-nurse': () => fetch(new URL('./dose-evening-nurse.mp4', import.meta.url)),
  doctor: () => fetch(new URL('./dose-doctor.mp4', import.meta.url)),
  ecg: () => fetch(new URL('./dose-ecg.mp4', import.meta.url)),
  infection: () => fetch(new URL('./dose-infection.mp4', import.meta.url)),
  bleeding: () => fetch(new URL('./dose-bleeding.mp4', import.meta.url)),
  'heart-failure': () => fetch(new URL('./dose-heart-failure.mp4', import.meta.url)),
  administration: () => fetch(new URL('./dose-administration.mp4', import.meta.url)),
  dispensing: () => fetch(new URL('./dose-dispensing.mp4', import.meta.url)),
  'nurse-followup': () => fetch(new URL('./dose-nurse-followup.mp4', import.meta.url)),
  targeted: () => fetch(new URL('./dose-targeted.mp4', import.meta.url)),
  'evening-followup': () => fetch(new URL('./dose-evening-followup.mp4', import.meta.url)),
  'lookup-digoxin': () => fetch(new URL('./dose-lookup-digoxin.mp4', import.meta.url)),
  'lookup-furosemid': () => fetch(new URL('./dose-lookup-furosemid.mp4', import.meta.url)),
  'lookup-ramipril': () => fetch(new URL('./dose-lookup-ramipril.mp4', import.meta.url)),
  'lookup-apixaban': () => fetch(new URL('./dose-lookup-apixaban.mp4', import.meta.url)),
  'lookup-atorvastatin': () => fetch(new URL('./dose-lookup-atorvastatin.mp4', import.meta.url)),
  'lookup-metformin': () => fetch(new URL('./dose-lookup-metformin.mp4', import.meta.url)),
};
