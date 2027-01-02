import { ATLAS_ID } from './atlas-catalog.js';
import { CREATININE_ID, creatininePath } from './creatinine-data.js';
import { ROOM_ID, roomPath } from './stue13-catalog.js';
import { VISION_ID } from './vision-catalog.js';
import { AGE_ID } from './age-catalog.js';
import { KINETIC_ID } from './kinetic-catalog.js';
import { BLOOD_PATH_ID } from './blood-routes.js';
import { CIRCULATION_ID } from './circulation-data.js';
import { DIGESTION_ID } from './digestion-data.js';
import { DOSE_ID } from './dose-catalog.js';
import { MEDICATION_ID, MEDICATION_QUESTION_COUNT } from './medication-catalog.js';
import { OXYGEN_ID } from './oxygen-data.js';

const pathType = { type: 'Interaktiv læringssti', action: 'Start læringsstien' };
const gameType = { type: '3D-læringsspil', action: 'Start spillet' };
const quizType = { type: 'Quiz', action: 'Test din viden' };

const cards = {
  [CREATININE_ID]: {
    ...gameType,
    cover: 'creatinine',
    alt: 'En nyre i snit med blodkar, nyrebækken og urinleder',
    hook: creatininePath.description,
    metric: '3 sværhedsgrader',
  },
  [ROOM_ID]: {
    type: 'Escape room i 3D',
    action: 'Start spillet',
    cover: 'stue13',
    alt: 'En hospitalsseng i nattelys bag døren til stue 13',
    hook: roomPath.description,
    metric: '13 min · Mobil, computer og XR',
  },
  [ATLAS_ID]: {
    type: '3D- og VR-spil',
    action: 'Udforsk kroppen',
    cover: 'atlas',
    alt: 'Hjertet med kranskar og store blodkar',
    metric: '4 organsystemer · Fri udforskning',
  },
  [VISION_ID]: {
    type: 'AR/VR-spil',
    action: 'Udforsk synet',
    cover: 'vision',
    alt: 'Nærbillede af en blågrøn iris og pupil',
    hook: 'Oplev synsforstyrrelser med dit kamera eller i en virtuel patientstue.',
    metric: '13 synsforstyrrelser · Fri udforskning',
  },
  [AGE_ID]: {
    type: 'Interaktivt læringsspil',
    action: 'Start spillet',
    cover: 'age',
    alt: 'Fiktivt portræt af en ældre mand',
    hook: 'Følg Alzheimers fra hjernen og nervecellen til patientens hverdag og sygepleje.',
    metric: '8 dele · 25 spørgsmål',
  },
  [KINETIC_ID]: {
    type: 'Interaktivt læringsspil',
    action: 'Start spillet',
    cover: 'kinetic',
    alt: 'Anatomiske udsnit af lårben, knæled, fingerled og lænderyg',
    hook: 'Fire patienter. Fire sygdomme. Kan du forklare, hvad der sker inde i deres kroppe – og hvad du som sygeplejerske skal gøre?',
    metric: 'Bevægeapparatets sygdomme · 5 forløb',
  },

  [BLOOD_PATH_ID]: {
    ...gameType,
    cover: 'blood',
    alt: 'Røde blodceller i et blodkar',
    hook: 'Kan du finde vej fra hjertet til vævet og tilbage som en rød blodcelle?',
    metric: '3 sværhedsgrader',
  },
  [OXYGEN_ID]: {
    ...gameType,
    cover: 'oxygen',
    alt: 'Lungealveoler omgivet af et net af små blodkar',
    hook: 'Hvor ender ilten fra dit næste åndedrag?',
    metric: '3 sværhedsgrader',
  },
  [DIGESTION_ID]: {
    ...gameType,
    cover: 'digestion',
    alt: 'Forstørret udsnit af tyndtarmens tarmtotter',
    hook: 'Hvad bliver der af kulhydrat, fedt og protein, efter du har slugt en bid?',
    metric: '3 næringsstoffer',
  },
  [CIRCULATION_ID]: {
    type: 'Interaktive øvelser',
    action: 'Træn kredsløbet',
    cover: 'circulation',
    alt: 'Hjertet og de store blodkar i en forenklet anatomisk fremstilling',
    hook: 'Kan du bygge kredsløbet og forklare, hvor blodet skifter iltindhold?',
    metric: '2 øvelser · 3 sværhedsgrader',
  },
  [MEDICATION_ID]: {
    type: 'Træningsopgaver',
    action: 'Træn medicinregning',
    cover: 'medication',
    alt: 'Lommeregner, ampul og sprøjte på et klinisk arbejdsbord',
    hook: 'Kan du vælge enhed og regne dosis ud, når patientsikkerheden afhænger af det?',
    metric: `7 opgavesæt · ${MEDICATION_QUESTION_COUNT} opgaver`,
  },
  [DOSE_ID]: {
    type: 'Klinisk detektivspil',
    action: 'Start efterforskningen',
    cover: 'dose',
    alt: 'Tom hospitalsseng ved en slukket patientmonitor',
    hook: 'En patient er død. Hvad kan journalen, observationerne og samtalerne fortælle?',
    metric: '1 efterforskning',
  },
  'farmakologi-medicinhaandtering-3semester-v1': {
    ...quizType,
    cover: 'pharmacology',
    alt: 'En model af et lille molekyle bundet til en receptor i en cellemembran',
    hook: 'Hvordan hænger dosis, virkning og sikker medicinhåndtering sammen?',
    metric: '20 spørgsmål',
  },
  'semester5-akut-kritisk-e26-v1': {
    ...pathType,
    cover: 'acute',
    alt: 'Måling af blodtryk med en overarmsmanchet i et klinisk miljø',
    hook: 'Hvad vil du vurdere og handle på først, når en patients tilstand forværres?',
    metric: '4 kliniske temaer · 36 spørgsmål',
  },
};

export function cardDetails(path) {
  const defaultType = path.steps.every((step) => step.type === 'quiz') ? quizType : pathType;
  return {
    ...defaultType,
    hook: path.description,
    cover: 'default',
    alt: '',
    metric: `${path.steps.length} trin`,
    ...(Object.hasOwn(cards, path.id) ? cards[path.id] : {}),
  };
}

// Asset URLs are relative to the module, including in the fingerprinted Pages build.
export function coverURL(cover, small = false) {
  if (cover === 'default') return new URL('./cover-default.svg', import.meta.url).href;
  return new URL(`./cover-${cover}${small ? '-small' : ''}.webp`, import.meta.url).href;
}
