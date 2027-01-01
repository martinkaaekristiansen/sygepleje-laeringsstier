// Clinical observations, physical objects and optional references are kept separate.
export const limit = 13 * 60;
export const medicineDrawer = 'Medicin til akut blødning';
export const stations = {
  call: 'Akutkald',
  bed: 'Undersøg patienten',
  band: 'ID-armbånd',
  drain: 'Lagenets kant',
  chart: 'Papirjournal',
  monitor: 'Patientmonitor',
  cart: 'RX-terminal',
  drawers: 'Røde skuffer',
  iv: 'Væskestativ',
  blood: 'Blodbank',
  left: 'Venstre skabslåge',
  right: 'Højre skabslåge',
  door: 'Dør og nødkald',
  poster: 'Opslag ved væguret',
  chartAB: 'Plakat ved gardinet',
  cupboard: 'Vægskab K7',
  light: 'Lyskasse',
  floor: 'På gulvet',
  radio: 'Radio i vindueskarmen',
};
// Hints go from a question to a location. No answers are displayed by default.
export const tasks = {
  call: ['call', 'Aktivér akutkaldet', 'Tryk på det røde akutkald ved sengens hovedgærde.'],
  bed: ['bed', 'Hvorfor fryser Anna?', 'Gå hen til sengen. Undersøg Anna efter ABCDE.'],
  band: ['band', 'Hvem er patienten?', 'Tal med Anna, og sammenhold hendes svar med armbåndet.'],
  find: ['drain', 'Hvad gemmer lagenet?', 'Følg slangen fra Annas mave til sengehesten.'],
  drain: [
    'drain',
    'Hvor står væsken?',
    'Læg målelinjen i overfladen. Der er fem intervaller pr. 100 ml.',
  ],
  chart: ['chart', 'Hvad skete der kl. 02.00?', 'Vend journalarket ved fodenden.'],
  flow: [
    'monitor',
    'Hvad får trykket til at falde?',
    'Genskab kæden på monitoren. Hvad sker der med hjertets fyldning, når Anna mister blod?',
  ],
  lock: [
    'drawers',
    'Hvor meget blod er der kommet i drænet på 13 minutter?',
    'Træk journalens måling kl. 02.00 fra drænmålingen kl. 02.13. Forskellen i ml åbner “' +
      medicineDrawer +
      '”.',
  ],
  dose: [
    'cart',
    'Hvor hurtigt må det gå?',
    'Sammenhold ordinationen på RX-terminalen med ampullens styrke og maksimale hastighed.',
  ],
  fluid: [
    'iv',
    'Hvilken vej går vandet?',
    'Prøv cellemodellen på væskestativet. Sammenlign saltindholdet udenfor med den isotone reference.',
  ],
  type: [
    'blood',
    'Hvad viser klumperne?',
    'Aflæs alle tre prøvefelter på blodbankens skærm. Klumper viser, at antigenet er til stede.',
  ],
  seal: [
    'drawers',
    'Hvor har du set dråben på prøvesvaret?',
    'Se på skuffe 04 i den røde vogn. Brug Annas bekræftede blodtype fra vagtloggen.',
  ],
  bags: [
    'drawers',
    'Hvilke røde blodlegemer passer til Anna?',
    'Åbn skuffe 04. Vurdér både AB0 og RhD, når du vælger en pose til Anna.',
  ],
  reassess: [
    'bed',
    'Hvordan har Anna det nu?',
    'Gå tilbage til Anna i sengen. Revurdér hende efter ABCDE, før du forsøger at åbne døren.',
  ],
  win: [
    'door',
    'Hvem er følgesedlen til?',
    'Tjek følgesedlen ved døren mod Annas ID i vagtloggen. Brug så nødkaldet ved døren.',
  ],
};
export const items = {
  curve: [
    'poster',
    'Blodtab',
    'Kan et vægopslag forklare faldet i trykket?',
    'Vend dig om. Se ved uret på bagvæggen.',
  ],
  key: [
    'drawers',
    'Nøgle K7',
    'Noget rasler nederst i vognen.',
    'Åbn den nederste røde skuffe, og tag nøglen.',
  ],
  tube: [
    'cupboard',
    'Prøverør',
    'Hvilken lås har samme mærke som nøglen?',
    'Vend dig om, og åbn K7 på bagvæggen. Tag det forseglede øverør.',
  ],
  legend: [
    'chartAB',
    'AB0 og RhD',
    'Hvilket opslag viser både glatte og kornede dråber?',
    'Kig på højre væg forbi det blå gardin.',
  ],
  match: [
    'left',
    'Donorkort',
    'Et kort sidder på indersiden af en blå låge.',
    'Åbn venstre låge under blodbankens skærm. Tag kortet.',
  ],
  film: [
    'drawers',
    'Folie',
    'Et gennemsigtigt ark ser tomt ud uden lys.',
    'Kig i rød skuffe 03. Tag folien.',
  ],
  osmosis: [
    'light',
    'Vandets vej',
    'Hvor kan du få lys bag folien?',
    'Læg folien på den lysende plade ved arbejdsbordet bag dig.',
  ],
  paper: [
    'floor',
    'Formelseddel',
    'En krøllet seddel er blæst hen mod papirkurven.',
    'Se ned ved papirkurven til højre for den røde vogn. Fold papiret ud.',
  ],
  vial: [
    'drawers',
    'TXA-ampul',
    'Hvilken styrke står der på etiketten?',
    'Tag ampullen fra skuffen “' + medicineDrawer + '” øverst i den røde vogn.',
  ],
};
// All drawers and both doors can be searched independently. A dash in the
// inventory would reveal what is hidden, so only collected items are listed.
export const storage = {
  sim: [medicineDrawer, 'vial'],
  two: ['02', '', 'Pakkede øvesprøjter'],
  three: ['03', 'film'],
  four: ['04', 'bags'],
  five: ['05', 'key'],
  left: ['Venstre låge', 'match'],
  right: ['Højre låge', '', 'Ekstra ruller med tape'],
  cupboard: ['K7', 'tube'],
};
export const drawers = ['sim', 'two', 'three', 'four', 'five'];
// These can help with a puzzle but never block an attempt.
export const references = {
  flow: 'curve',
  dose: 'paper',
  fluid: 'osmosis',
  type: 'legend',
  bags: 'match',
};
export const requirements = {
  call: [],
  bed: ['call'],
  band: ['bed'],
  find: ['bed'],
  drain: ['find'],
  chart: ['call'],
  flow: ['call'],
  lock: ['call'],
  dose: ['vial'],
  fluid: ['call'],
  type: ['band', 'tube'],
  seal: ['type'],
  bags: ['seal'],
  reassess: ['band', 'drain', 'chart', 'flow', 'dose', 'fluid', 'bags'],
  win: ['reassess'],
  curve: ['call'],
  key: ['call'],
  tube: ['key'],
  legend: ['call'],
  match: ['call'],
  film: ['call'],
  osmosis: ['film'],
  paper: ['call'],
  vial: ['lock'],
};
// The latch and bedside reassessment are parts of existing milestones.
const stages = { seal: 'unlocked', reassess: 'reassessed' };
export const milestones = Object.keys(tasks).filter((key) => !Object.hasOwn(stages, key));
export function has(s, key) {
  if (Object.hasOwn(stages, key)) return s[stages[key]];
  return (Object.hasOwn(items, key) ? s.items : s.done).includes(key);
}
export const units = ['0−', 'A+', 'B−', 'A−', 'AB−', '0+', 'AB+', 'B+'];
export const annaType = 'A−';
export const compatible = (donor) => donor === annaType || donor === '0−';
export function resume(raw) {
  const s = {
    done: [],
    items: [],
    searched: [],
    unlocked: false,
    reassessed: false,
    donor: '',
    radioFound: false,
    time: Number.isFinite(raw?.time) ? Math.max(0, Math.floor(raw.time)) : 0,
  };
  const old = !Array.isArray(raw?.items);
  // Keep completed work from the first edition. Only grant the objects that
  // would have been needed for milestones the player actually completed.
  function restore(key) {
    if (has(s, key)) return true;
    if (Object.hasOwn(stages, key)) {
      // Earlier saves can already contain the corresponding completed milestone.
      const field = stages[key],
        milestone = key === 'seal' ? 'bags' : 'win';
      if (raw?.[field] !== true && !(Array.isArray(raw?.done) && raw.done.includes(milestone)))
        return false;
      s[field] = requirements[key].every(restore);
      return s[field];
    }
    const item = Object.hasOwn(items, key);
    if (!(item && old)) {
      const list = item ? raw.items : raw?.done;
      if (!Array.isArray(list) || !list.includes(key)) return false;
    }
    const before = s.items.length;
    if (!requirements[key].every(restore)) {
      if (old) s.items.length = before;
      return false;
    }
    (item ? s.items : s.done).push(key);
    return true;
  }
  milestones.forEach(restore);
  s.radioFound = has(s, 'call') && raw?.radioFound === true;
  restore('seal');
  restore('reassess');
  if (has(s, 'bags') && compatible(raw?.donor)) s.donor = raw.donor;
  if (!old) for (const id of raw.items) if (Object.hasOwn(items, id)) restore(id);
  if (Array.isArray(raw?.searched) && has(s, 'call'))
    s.searched = Object.keys(storage).filter((k) => raw.searched.includes(k) && !storage[k][1]);
  return s;
}
export function next(s) {
  return milestones.find((k) => !has(s, k));
}
export function need(s, key = next(s)) {
  if (!key) return;
  const missing = requirements[key].find((k) => !has(s, k));
  return missing ? need(s, missing) : key;
}
export function available(s, key) {
  return requirements[key].every((k) => has(s, k));
}
export function finish(s, key, donor) {
  if (!available(s, key) || has(s, key)) return false;
  if (Object.hasOwn(stages, key)) {
    s[stages[key]] = true;
    return true;
  }
  if (key === 'bags') {
    if (!compatible(donor)) return false;
    s.donor = donor;
  }
  (Object.hasOwn(items, key) ? s.items : s.done).push(key);
  return true;
}
export function clock(time) {
  const left = Math.max(0, limit - time);
  return left
    ? [Math.floor(left / 60), left % 60].map((n) => String(n).padStart(2, '0')).join(':')
    : 'Øvetid';
}
export function vitals(s) {
  // Scripted observations, never a calculated effect of a drug or a blood bag.
  if (s.reassessed) return [102, '104/66', 98, 21];
  if (s.done.includes('find')) return [116, '94/58', 98, 24];
  return s.time >= 90 ? [132, '80/46', 96, 30] : [124, '86/52', 97, 26];
}
export const chain = ['Blodvolumen', 'Venøst tilbageløb', 'Slagvolumen', 'Minutvolumen'];
export const scales = { volume: 25, minutes: 30 };
export const fluids = ['0,45 %', '0,9 %', '3 %'];
export const water = ['Vælg', 'Ind', 'Ligevægt', 'Ud'];
export const groups = ['0', 'A', 'B', 'AB'];
export function draft() {
  return {
    level: 200,
    order: [],
    digits: [0, 0, 0],
    volume: 0,
    minutes: 0,
    cells: [0, 0, 0],
    wells: [],
    group: 0,
    neg: false,
    dial: 0,
    minus: false,
    donor: '',
    error: '',
    id: false,
  };
}
export function bloodType(index, negative) {
  return groups[index] + (negative ? '−' : '+');
}
export function check(key, d, s) {
  switch (key) {
    case 'drain':
      return d.level === 340
        ? ''
        : 'Se i øjenhøjde. Læg linjen ved overgangen mellem blod og luft.';
    case 'flow':
      return d.order.join() === '0,1,2,3'
        ? ''
        : 'Hvad fylder hjertet inden næste slag? Prøv igen, eller brug et hint.';
    case 'lock':
      return d.digits.join('') === '300'
        ? ''
        : 'Låst. Træk målingen kl. 02.00 i papirjournalen fra drænmålingen kl. 02.13.';
    case 'dose':
      return d.volume !== 10
        ? 'Tjek enhederne i ordinationen og styrken på ampullen.'
        : d.minutes !== 10
          ? 'Find korteste tid ved den angivne maks. hastighed.'
          : '';
    case 'fluid':
      return d.cells.join() === '1,2,3'
        ? ''
        : 'Vand søger mod flere osmotisk aktive, ikke-gennemtrængelige partikler.';
    case 'type':
      return d.wells.length !== 3
        ? 'Fordel først prøven i alle tre felter.'
        : bloodType(d.group, d.neg) === annaType
          ? ''
          : 'Klumper betyder, at det tilsvarende antigen er til stede.';
    case 'seal':
      return bloodType(d.dial, d.minus) === annaType
        ? ''
        : 'Låst. Sammenlign begge hjul med Annas prøvesvar i vagtloggen.';
    case 'bags':
      if (!d.donor) return 'Vælg én pose med erytrocytter.';
      if (compatible(d.donor)) return '';
      return s?.items.includes('match')
        ? 'Posen passer ikke. Tjek donorkortet under Fund, og prøv igen.'
        : 'Posen passer ikke. Led i stuen efter et spor om forligelighed.';
    case 'win':
      return d.id ? '' : 'Kontrollér alle cifrene mod armbåndet i vagtloggen.';
  }
}
