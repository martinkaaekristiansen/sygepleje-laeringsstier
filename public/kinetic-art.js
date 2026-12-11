import { esc } from './ui.js';

export function artURL(file) {
  return new URL('./' + file + '.webp', import.meta.url).href;
}

const cardDescriptions = {
  knogle: 'Gennemskåret hoftenær lårbensknogle med trabekler og knoglemarv',
  knae: 'Osteoartrose i et gennemskåret knæ med ujævne ledflader',
  finger: 'Fingerled med inflammeret ledhinde og forandret knoglekant',
  ryg: 'Lændehvirvler med diskusmateriale tæt på en nerverod',
  samlet: 'En kliniker sammenligner anatomiske modeller i et undervisningslokale',
};

export function overviewArt() {
  return `<picture class="kin-home-illustration">
    <source media="(max-width: 600px)" srcset="${artURL('kinetic-hero-small')}">
    <img src="${artURL('kinetic-hero')}" width="1080" height="720" decoding="async" fetchpriority="high"
      alt="Medicinsk komposition af hoftenær knogle, knæled, fingerled og lænderyg">
  </picture>`;
}

export function cardArt(id) {
  const name = 'kinetic-kort-' + id;
  const img = `<img src="${artURL(name)}" srcset="${artURL(name + '-small')} 352w, ${artURL(name)} 704w"
    sizes="(max-width: 370px) calc(100vw - 40px), (max-width: 820px) 46vw, 290px"
    width="704" height="396" decoding="async" loading="lazy" fetchpriority="low" alt="${esc(cardDescriptions[id])}">`;
  if (id === 'samlet') return img;
  return `<picture><source media="(min-width: 371px) and (max-width: 480px)" srcset="${artURL(name + '-small')}">${img}</picture>`;
}

export function patientIllustration(image, patient) {
  return `<img class="kin-patient-image" src="${artURL('kinetic-patient-' + image)}"
    width="416" height="416" decoding="async" loading="lazy" alt="${esc('Illustreret portræt af ' + patient)}">`;
}

// The editorial plates communicate scale and tissue context. The lesson text
// carries the pharmacological claims, and no generated protein is named as an
// exact drug model. Keys refer to local, opt-in diagram layers.
const signalArt = {
  smerte: [
    ['hud', 'Frie nerveender i et snit af huden', 'Vævspåvirkning → fri nerveende', 'input'],
    [
      'transmission',
      'To nervefibre, én med myelinskeder og én uden',
      'Aδ-fiber øverst og C-fiber nederst. Signal mod CNS.',
      'direction',
    ],
    [
      'baghorn',
      'Tværsnit af rygmarv med et forstørret synapseudsnit',
      'Baghornet · signalet kan dæmpes eller forstærkes',
      'synapse',
    ],
    [
      'hjerne',
      'Gennemskåret hjerne med dybe strukturer og hjernestamme',
      'Ascenderende signaler og hjernens bearbejdning',
      '',
    ],
  ],
  knoglemedicin: [
    [
      'synapse',
      'Principsnit af forbindelsen mellem to nerveceller',
      'Lindring af smerte og feber',
      '',
    ],
    [
      'receptor',
      'Forenklet membranreceptor med et ligand i nærheden',
      'Receptoraktivering ændrer signalering',
      'receptor',
    ],
    [
      'tarm',
      'Snit af tarmvæg og tarmlumen med væske',
      'tarmens bevægelser og væske i lumen',
      'direction',
    ],
    [
      'atlas:knoglecelle',
      'Osteoklast, osteoblaster og osteocytter i et knoglesnit',
      'Nedbrydning af knogle ved osteoklaster',
      'input',
    ],
  ],
  nsaid: [
    [
      'membran',
      'Fosfolipider i to lag og et protein ved membranen',
      'Arachidonsyre kan frigives fra membranlipider',
      'input',
    ],
    [
      'membran',
      'Principsnit af en membran og et foldet enzymprotein',
      'COX-hæmning · mindre prostaglandinsyntese',
      'inhibition',
    ],
    [
      'tarm',
      'Slimhinde og lumen i en forenklet tarmillustration',
      'Prostaglandiner bidrager til beskyttelse af slimhinden',
      '',
    ],
    [
      'optagelse',
      'Hudlag, blødt væv og små blodkar',
      'Lokal indgift og optagelse i resten af kroppen',
      'direction',
    ],
  ],
  ramedicin: [
    [
      'cytokiner',
      'Kapillær og celler i inflammeret ledhinde',
      'Symptomlindring ved synovial inflammation',
      '',
    ],
    [
      'cellekerne',
      'Gennemskåret celle med kerne og cytoplasma',
      'Glukokortikoid påvirker inflammatorisk genregulering',
      'input',
    ],
    [
      'atlas:synoviumcelle-1',
      'Fortykket synovium med kar og rekrutterede immunceller',
      'Sygdomsmodifikation og klinisk monitorering',
      '',
    ],
    [
      'antistof',
      'Et symbolsk antistof ved et signalstof i væv',
      'Målrettet hæmning af et inflammatorisk signal',
      'receptor',
    ],
  ],
  rygmedicin: [
    [
      'atlas:aksial-2',
      'Aksialt L4–L5-snit med forskudt diskusmateriale og en nerverod',
      'Lokale og radikulære smertekomponenter',
      '',
    ],
    [
      'synapse',
      'Principsnit af forbindelsen mellem to nerveceller',
      'Individuel vurdering af effekt og risiko',
      '',
    ],
    [
      'receptor',
      'Forenklet receptor i en cellemembran',
      'Lægemiddelrisici ved behandling af radikulær smerte',
      '',
    ],
    [
      'atlas:ben',
      'Højre ben og en vejledende zone for sensibilitet ved L5',
      'Funktion, sensibilitet og nye neurologiske fund',
      '',
    ],
  ],
};

export function mechanismPlate(id, index) {
  const [file, alt, label, effect] = signalArt[id][index];
  const stem = file.startsWith('atlas:')
    ? 'kinetic-atlas-' + file.slice(6)
    : 'kinetic-proces-' + file;
  const direction = id === 'smerte' && index === 1;
  const overlay =
    effect === 'direction'
      ? `<svg viewBox="0 0 300 48" aria-hidden="true"><path class="kin-flow-guide" d="M22 24h248m-12-9 12 9-12 9"/><path class="kin-flow-pulse" pathLength="100" d="M22 24h248"/></svg>`
      : effect
        ? `<svg viewBox="0 0 300 48" aria-hidden="true"><path class="kin-flow-guide" d="M22 24h98M180 24h90"/><circle class="kin-process-focus" cx="150" cy="24" r="13"/>${effect === 'inhibition' ? '<path class="kin-inhibition" d="M142 32l16-16"/>' : ''}</svg>`
        : '';
  return `<figure class="kin-process-plate">
    <img src="${artURL(stem)}" width="648" height="432" decoding="async" alt="${esc(alt)}">
    ${overlay ? `<div class="kin-process-track${direction ? ' kin-nerve-track' : ''}">${overlay}</div>` : ''}
    <figcaption>${esc(label)}${id === 'smerte' ? '' : ' · Principsnit'}</figcaption>
  </figure>`;
}
