// Persistent milestones. A simulation console is separate from ongoing clinical care.
export const limit = 13 * 60;
export const stations = {
  call: 'Akutkald',
  bed: 'Undersøg patienten',
  band: 'ID-armbånd',
  drain: 'Under lagenet',
  chart: 'Papirjournal',
  monitor: 'Patientmonitor',
  cart: 'Medicinvogn',
  iv: 'Væskestativ',
  blood: 'Blodbank',
  door: 'Overflytning',
};
export const tasks = {
  call: [
    'call',
    'Aktivér akutkaldet',
    'Tryk på det røde kald ved sengens hovedgærde. Din vejleder er allerede hos patienten.',
  ],
  bed: [
    'bed',
    'Undersøg patienten',
    'Se til patienten i sengen. Find ID og følg slangen fra maven.',
  ],
  band: ['band', 'Find patientens identitet', 'Undersøg armbåndet, og inddrag patienten.'],
  find: [
    'drain',
    'Følg slangen fra maven',
    'Løft kanten af lagenet ved sengehesten. Aflæs drænet uden at åbne det.',
  ],
  drain: [
    'drain',
    'Aflæs drænets volumen',
    'Flyt målelinjen til væskeoverfladen. Hver lille streg svarer til 20 ml. Niveauet er 340 ml.',
  ],
  chart: [
    'chart',
    'Find den sidste måling',
    'Vend arket på skrivepladen ved fodenden. Sammenlign drænet med kl. 02.00.',
  ],
  flow: [
    'monitor',
    'Genskab kredsløbets kæde',
    'Blodtab giver mindre volumen, så mindre blod løber tilbage til hjertet, som derfor pumper mindre ud pr. slag. Så falder minutvolumen ved uændret puls.',
  ],
  lock: [
    'cart',
    'Bryd koden på medicinvognen',
    'Træk journalens 40 ml fra de 340 ml i drænet. Indstil låsen på 300.',
  ],
  dose: [
    'cart',
    'Kontrollér ordinationen',
    '1 g er 1.000 mg. Del med 100 mg/ml. Ved 1 ml/min tager 10 ml mindst 10 minutter.',
  ],
  fluid: [
    'iv',
    'Undersøg vandets vej',
    'Hypoton → vand ind. Isoton → ingen nettoændring. Hyperton → vand ud. Tryk på cellerne for at skifte.',
  ],
  type: [
    'blood',
    'Aflæs blodprøven',
    'Tryk på alle tre felter. Klumper med anti-A alene viser A uden D-antigen, altså A negativ.',
  ],
  bags: [
    'blood',
    'Sortér erytrocytterne',
    'Til en A RhD-negativ modtager passer normalt A− og 0− efter AB0/RhD. Markér begge.',
  ],
  win: [
    'door',
    'Kontrollér følgesedlen ved døren',
    'Sammenlign ID på armbånd og følgeseddel. Markér det felt, der afviger. Stop og kontakt blodbanken.',
  ],
};
export const requirements = {
  call: [],
  bed: ['call'],
  band: ['bed'],
  find: ['bed'],
  drain: ['find'],
  chart: ['call'],
  flow: ['call'],
  lock: ['chart', 'drain'],
  dose: ['lock'],
  fluid: ['call'],
  type: ['band'],
  bags: ['type'],
  win: ['band', 'drain', 'chart', 'flow', 'dose', 'fluid', 'bags'],
};
export const milestones = Object.keys(tasks);
export function resume(raw) {
  const done = [];
  for (const key of milestones)
    if (
      Array.isArray(raw?.done) &&
      raw.done.includes(key) &&
      requirements[key].every((k) => done.includes(k))
    )
      done.push(key);
  return { done, time: Number.isFinite(raw?.time) ? Math.max(0, Math.floor(raw.time)) : 0 };
}
export function next(s) {
  return milestones.find((k) => !s.done.includes(k));
}
export function available(s, key) {
  return requirements[key].every((k) => s.done.includes(k));
}
export function finish(s, key) {
  if (!available(s, key) || s.done.includes(key)) return false;
  s.done.push(key);
  return true;
}
export function clock(time) {
  const left = Math.max(0, limit - time);
  return left
    ? [Math.floor(left / 60), left % 60].map((n) => String(n).padStart(2, '0')).join(':')
    : 'Øvetid';
}
export function vitals(s) {
  // Snapshots from the team, not treatment effects computed from an answer.
  if (s.done.includes('win')) return [102, '104/66', 98, 21];
  if (s.done.includes('find')) return [116, '94/58', 98, 24];
  return s.time >= 90 ? [132, '80/46', 96, 30] : [124, '86/52', 97, 26];
}
export const chain = ['Blodvolumen', 'Venøst tilbageløb', 'Slagvolumen', 'Minutvolumen'];
export const units = ['0−', 'A+', 'B−', 'A−', 'AB−', '0+'];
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
    marked: [],
    error: '',
    id: false,
  };
}
export function check(key, d) {
  switch (key) {
    case 'drain':
      return d.level === 340
        ? ''
        : 'Se i øjenhøjde. Læg linjen ved overgangen mellem blod og luft.';
    case 'flow':
      return d.order.join() === '0,1,2,3'
        ? ''
        : 'Start med blodvolumen. Hvad fylder hjertet inden næste slag?';
    case 'lock':
      return d.digits.join('') === '300' ? '' : 'Brug kun stigningen i ml fra kl. 02.00 til 02.13.';
    case 'dose':
      return d.volume !== 10
        ? 'Kontrollér g → mg. Del så dosis med styrken.'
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
        : d.group === 1 && d.neg
          ? ''
          : 'Klumper betyder, at det tilsvarende antigen er til stede.';
    case 'bags':
      return d.marked.length === 2 && [0, 3].every((i) => d.marked.includes(i))
        ? ''
        : 'Undgå erytrocytter med B- eller D-antigen. Find begge muligheder.';
    case 'win':
      return d.id ? '' : 'Se nøje på rækkefølgen af cifrene. Markér fejlen på følgesedlen.';
  }
}
