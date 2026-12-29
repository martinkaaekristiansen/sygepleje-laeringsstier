import { BLOOD_LEVELS } from './blood-routes.js';

export const CREATININE_ID = 'kreatininets-rejse';

// The blood circuit begins beside the right upper arm. Leave it at the
// aorta, before the existing route branches back towards that arm.
const blood = Object.values(BLOOD_LEVELS);
const structures = new Map(blood.flatMap((route) => route.steps.map((s) => [s.id, s])));
const errors = new Map(blood.flatMap((route) => route.choices.map((c) => [c.correct, c.wrong])));
const captions = {
  capillaries: [
    'Musklens kapillær',
    'Kreatinin dannes i muskelcellen. Nu flyder det frit i blodplasmaet i højre overarm.',
  ],
  venules: ['Venoler', 'De små venoler samler blodet fra musklens kapillærer.'],
  veins: ['Vener', 'Blodet løber fra armen tilbage mod hjertet.'],
  svc: ['Øvre hulvene', 'Vena cava superior samler blod fra bl.a. armene.'],
  right: ['Højre hjertehalvdel', 'Blodet er nået fra højre forkammer til højre hjertekammer.'],
  ra: ['Højre forkammer', 'Hulvenerne munder ud i højre forkammer.'],
  tricuspid: ['Trikuspidalklappen', 'De tre klapsejl hindrer tilbageløb til højre forkammer.'],
  rv: ['Højre hjertekammer', 'Her bliver blodet pumpet ud i det lille kredsløb.'],
  pulmonaryValve: [
    'Pulmonalklappen',
    'Klappen åbner, når trykket i højre hjertekammer bliver højt nok.',
  ],
  trunk: ['Lungearteriestammen', 'Vi følger blodet til højre lunge.'],
  pa: ['Lungearterier', 'Blodet løber væk fra hjertet og ud i lungerne.'],
  rpa: ['Højre lungearterie', 'Blodet er på vej ud til alveolerne i højre lunge.'],
  parterioles: ['Lungearterioler', 'De små kar fordeler blodet omkring alveolerne.'],
  pcapillaries: [
    'Lungekapillærer',
    'Blodet optager ilt og afgiver CO₂. Kreatinin bliver i plasmaet.',
  ],
  lungs: ['Lungerne', 'Blodet optager ilt og afgiver CO₂. Kreatinin bliver i plasmaet.'],
  pvenules: ['Lungevenoler', 'De små venoler samler det iltede blod.'],
  pv: ['Lungevener', 'Lungevenerne fører blodet tilbage til hjertet.'],
  left: ['Venstre hjertehalvdel', 'Blodet er nået fra venstre forkammer til venstre hjertekammer.'],
  la: ['Venstre forkammer', 'Her kommer blodet fra lungerne ind i hjertet igen.'],
  mitral: ['Mitralklappen', 'To klapsejl hindrer tilbageløb til venstre forkammer.'],
  lv: ['Venstre hjertekammer', 'Den kraftige muskelvæg pumper blodet ud i det store kredsløb.'],
  aorticValve: ['Aortaklappen', 'Klappen hindrer tilbageløb til venstre hjertekammer.'],
  aorta: ['Aorta', 'Vi følger hovedpulsåren ned i maven. Målet er højre nyre.'],
};

export const bloodStops = Object.fromEntries(
  Object.entries(captions).map(([id, [name, note]]) => [
    id,
    { ...structures.get(id), name, note, blood: true },
  ]),
);

// Each row describes a destination, its learning point and a misconception
// about how to get there. This particular molecule is filtered at the tuft.
const kidney = {
  renal: [
    'Nyrearterien',
    'Blodet strømmer ind i nyren og fordeles i mindre arterier.',
    'Nyrevenen',
    'Nyrevenen fører blod væk fra nyren. Nyrearterien fører det ind.',
  ],
  afferent: [
    'Tilførende arteriole',
    'Den afferente arteriole leder blodet til et lille kapillærnet i nyrebarken.',
    'Fraførende arteriole',
    'Den efferente arteriole leder blodet væk fra glomerulus. Den afferente fører det ind.',
  ],
  glomerulus: [
    'Glomerulus',
    'Her filtreres vores lille molekyle. Blodceller og de fleste proteiner bliver i blodet.',
    'Nyrebækkenet',
    'Filtreringen sker i glomerulus, et net af kapillærer. Nyrebækkenet samler først urinen senere.',
  ],
  capsule: [
    'Bowmans kapsel',
    'Kreatinin har passeret filteret med vand og små opløste stoffer. Væsken kaldes forurin.',
    'Fraførende arteriole',
    'Blodet fortsætter i den fraførende arteriole. Det filtrerede kreatinin kommer ud i Bowmans kapsel.',
  ],
  proximal: [
    'Proksimale tubulus',
    'Her optages bl.a. vand og glukose igen. Vores kreatinin bliver i væsken.',
    'Distale tubulus',
    'Den proksimale tubulus er den første del af nyrekanalen efter kapslen.',
  ],
  loop: [
    'Henles slynge',
    'Vand forlader den nedadgående del. Salte transporteres ud af den opadgående del.',
    'Samlerøret',
    'Væsken løber gennem Henles slynge og distale tubulus, før den når samlerøret.',
  ],
  distal: [
    'Distale tubulus',
    'Her finjusterer nyren mængden af salte i væsken.',
    'Proksimale tubulus',
    'Den proksimale tubulus ligger før slyngen. Efter slyngen kommer den distale tubulus.',
  ],
  collecting: [
    'Samlerøret',
    'Her kan mere vand optages i blodet. Kreatinin følger urinen mod nyrepapillen.',
    'Tilbage i blodet',
    'Kreatinin genoptages normalt ikke i nævneværdig grad. Det fortsætter med væsken til samlerøret.',
  ],
  papilla: [
    'Nyrepapillen',
    'Her på spidsen af nyrepyramiden munder papilgangene ud.',
    'Nyrebarken',
    'Samlerørene løber ned gennem marven og forenes i papilgange ved papillen.',
  ],
  calyx: [
    'Nyrebægeret',
    'De små nyrebægre samler urin fra papillerne og mødes i større bægre.',
    'Nyrevenen',
    'Urinen drypper fra papillen ud i et lille nyrebæger. Nyrevenen fører blod.',
  ],
  pelvis: [
    'Nyrebækkenet',
    'Urinen fra nyrebægrene samles her, inden den forlader nyren.',
    'Urinblæren',
    'Urinen samles først i nyrebækkenet. Derfra skal den ned til blæren.',
  ],
  ureter: [
    'Urinlederen',
    'Muskelbølger i urinlederen skubber urinen nedad.',
    'Urinrøret',
    'Urinlederen går fra nyre til blære. Urinrøret går fra blæren ud af kroppen.',
  ],
  bladder: [
    'Urinblæren',
    'Urinen er samlet i blæren. Nu trækker blæremusklen sig sammen, og lukkemusklerne slapper af.',
    'Urinrøret',
    'Urinlederen munder i blæren, hvor urinen opbevares indtil vandladning.',
  ],
  urethra: [
    'Urinrøret',
    'Urinen løber ud af kroppen gennem urinrøret.',
    'Urinlederen',
    'Urinlederen førte urinen til blæren. Urinrøret er vejen ud af kroppen.',
  ],
};

export const renalStops = Object.fromEntries(
  Object.entries(kidney).map(([id, [name, note]]) => [id, { id, name, note }]),
);
export const renalOrder = Object.keys(renalStops);
const latin = {
  svc: 'Vena cava superior',
  ra: 'Atrium dextrum',
  tricuspid: 'Valva tricuspidalis',
  rv: 'Ventriculus dexter',
  pulmonaryValve: 'Valva trunci pulmonalis',
  trunk: 'Truncus pulmonalis',
  rpa: 'A. pulmonalis dextra',
  pv: 'Venae pulmonales',
  la: 'Atrium sinistrum',
  mitral: 'Valva mitralis',
  lv: 'Ventriculus sinister',
  aorticValve: 'Valva aortae',
  renal: 'A. renalis',
  afferent: 'Vas afferens',
  proximal: 'Tubulus proximalis',
  distal: 'Tubulus distalis',
  collecting: 'Ductus colligens',
  papilla: 'Papilla renalis',
  calyx: 'Calix renalis minor',
  pelvis: 'Pelvis renalis',
  ureter: 'Ureter',
  bladder: 'Vesica urinaria',
  urethra: 'Urethra',
};
const wrongLatin = {
  svc: 'Vena cava inferior',
  ra: 'Atrium sinistrum',
  tricuspid: 'Valva mitralis',
  rv: 'Ventriculus sinister',
  pulmonaryValve: 'Valva aortae',
  trunk: 'Aorta ascendens',
  pv: 'Vena cava superior',
  la: 'Atrium dextrum',
  mitral: 'Valva tricuspidalis',
  lv: 'Ventriculus dexter',
  aorticValve: 'Valva trunci pulmonalis',
  renal: 'V. renalis',
  afferent: 'Vas efferens',
  proximal: 'Tubulus distalis',
  distal: 'Tubulus proximalis',
  papilla: 'Cortex renalis',
  calyx: 'V. renalis',
  pelvis: 'Vesica urinaria',
  ureter: 'Urethra',
  bladder: 'Urethra',
  urethra: 'Ureter',
};
function makeLevel(id, description, bloodIds, skip) {
  const ids = [...bloodIds.split(' '), ...renalOrder.filter((key) => !skip.includes(key))];
  const steps = ids.map((key) => {
    const stop = bloodStops[key] || renalStops[key];
    const label = id === 'hard' && latin[key];
    if (label) return { ...stop, name: label, note: stop.name + ' · ' + stop.note };
    if (id === 'easy' && key === 'proximal')
      return {
        ...stop,
        name: 'Nyrekanalen',
        note: 'Vand og næringsstoffer optages igen. Kreatinin følger væsken gennem nyrekanalen.',
      };
    if (id === 'easy' && key === 'glomerulus')
      return {
        ...stop,
        name: 'Nyrens filter',
        note: 'Her i glomerulus filtreres kreatinin fra blodet. Blodcellerne bliver i karret.',
      };
    return stop;
  });
  const choices = ids.slice(1).map((key) => {
    const wrong = errors.get(key) || { name: kidney[key][2], explanation: kidney[key][3] };
    let name = (id === 'hard' && wrongLatin[key]) || wrong.name.split(' (')[0];
    if (id !== 'hard')
      name =
        {
          svc: 'Nedre hulvene',
          ra: 'Venstre forkammer',
          rv: 'Venstre hjertekammer',
          la: 'Højre forkammer',
          lv: 'Højre hjertekammer',
          pv: 'Øvre hulvene',
          aorta: 'Hulvenen',
        }[key] || name;
    if (id === 'easy' && key === 'proximal') name = 'Urinlederen';
    if (id === 'easy' && key === 'veins') name = 'Arterier';
    const explanation =
      id === 'easy' && key === 'veins'
        ? 'Blodet går fra kapillæren via små venoler til vener, der fører det mod hjertet.'
        : wrong.explanation;
    return { correct: key, wrong: { name, explanation } };
  });
  return { id, name: BLOOD_LEVELS[id].name, description, steps, choices };
}
export const CREATININE_LEVELS = {
  easy: makeLevel('easy', 'Overblik på dansk', 'capillaries veins right lungs left aorta', [
    'afferent',
    'loop',
    'distal',
    'papilla',
    'calyx',
  ]),
  medium: makeLevel(
    'medium',
    'Hjertekamre og nefron',
    'capillaries venules veins svc ra rv pa pcapillaries pv la lv aorta',
    ['papilla', 'calyx'],
  ),
  hard: makeLevel(
    'hard',
    'Hjerteklapper, nyrepapiller og latin',
    'capillaries venules veins svc ra tricuspid rv pulmonaryValve trunk rpa parterioles pcapillaries pvenules pv la mitral lv aorticValve aorta',
    [],
  ),
};

export const creatininePath = {
  id: CREATININE_ID,
  title: 'Kreatininets rejse',
  semester: 2,
  subject: 'Anatomi og fysiologi',
  subjects: ['Anatomi og fysiologi'],
  description:
    'Kan du føre et kreatininmolekyle fra en muskel i armen gennem nyren og hele vejen til toilettet?',
  steps: Object.values(CREATININE_LEVELS).map((l) => ({
    id: 'creatinine-' + l.id,
    title: l.name + ' · Kreatininets rejse',
    type: 'game',
    text: l.description,
    questions: [],
  })),
};
