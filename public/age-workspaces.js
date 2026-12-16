import { esc } from './ui.js';
import {
  cells,
  clinical,
  complications,
  dementia,
  functions,
  measures,
  risks,
  swallow,
  synapse,
  tissue,
  caseTransfer,
} from './age-content.js';
import {
  brainSection,
  brainSurface,
  cellPlate,
  picture,
  statistics,
  surfaceComparison,
  swallowPlate,
  synapsePlate,
} from './age-visuals.js';

export const para = (copy) => `<p>${esc(copy)}</p>`;
export const more = (label, content) =>
  `<details class="age-more"><summary>${esc(label)}</summary>${content}</details>`;
const options = (key, label, entries, value) =>
  `<div class="ks-options" role="group" aria-label="${esc(label)}">${entries
    .map(
      (name, i) =>
        `<button class="ks-control" type="button" data-option="${key}" data-value="${i}" aria-pressed="${value === i}">${esc(name)}</button>`,
    )
    .join('')}</div>`;
const select = (key, label, entries, value) =>
  `<label class="age-select">${esc(label)} <select data-select="${key}">${entries
    .map(
      ([name], i) => `<option value="${i}"${value === i ? ' selected' : ''}>${esc(name)}</option>`,
    )
    .join('')}</select></label>`;
const explain = ([title, copy]) =>
  `<div class="ks-explanation" data-age-feedback aria-live="polite"><strong>${esc(title)}</strong>${para(copy)}</div>`;

const exhibit = (figure, text) => `<div class="age-exhibit">${figure}<div>${text}</div></div>`;

const atlas = [
  [['tinding'], 'Markøren viser tindingelappen. Hippocampus ligger dybt på indersiden.'],
  [
    ['pande', 'tinding'],
    '1 Pandelap og 2 tindingelap. Sprognetværk ligger ofte især i venstre hjernehalvdel.',
  ],
  [['pande', 'isse'], '1 Pandelap og 2 isselap samarbejder om velkendte handlinger.'],
  [['pande'], 'Pandelappen samarbejder med netværk dybt i hjernen om følelser og adfærd.'],
  [['tinding', 'isse'], '1 Tindingelap med hippocampus dybt inde og 2 isselap.'],
  [['pande', 'isse'], '1 Pandelap og 2 isselap bidrager til at holde fokus og planlægge.'],
  [
    ['baghoved', 'tinding', 'isse'],
    '1 Baghovedets synsområder, 2 tindingelap og 3 isselap bidrager til at genkende.',
  ],
];
const dementiaNetworks = [
  [['tinding', 'isse'], 'Netværk i tindingelap og isselap kan påvirkes ved Alzheimers.'],
  [
    [],
    'De markerede forløb viser eksempler på overfladiske blodkar. Karskader kan sidde flere steder.',
  ],
  [
    ['pande', 'baghoved'],
    'Netværk for blandt andet opmærksomhed og syn kan være påvirket ved Lewy body-demens.',
  ],
  [['pande', 'tinding'], 'Pande- og tindingelapper rammes særligt ofte ved frontotemporal demens.'],
];
const vessels =
  '<path d="M37 145Q89 157 137 126T198 104Q242 112 275 85m-109 37q12-43 50-67m-84 74q35 13 40 48" stroke="#912430" stroke-width="5" fill="none" stroke-linecap="round"/>';

export const sections = {
  demens: {
    intro:
      'Demens er en tilstand, hvor fx hukommelse, sprog eller overblik er påvirket så meget, at det har betydning i hverdagen. Flere sygdomme kan føre til demens. Nogle mennesker har flere sygdomsforandringer samtidig.',
    instruction: 'Vælg, hvad du vil sammenligne.',
    view(state) {
      const mode = state.demView ?? 0;
      const menu = options(
        'demView',
        'Undersøg demens',
        ['Demensformer', 'Danske tal', 'Risikofaktorer'],
        mode,
      );
      if (mode === 0) {
        const i = state.form ?? 0;
        return (
          menu +
          select('form', 'Demensform', dementia, i) +
          exhibit(
            brainSurface(...dementiaNetworks[i], i === 1 ? vessels : ''),
            explain(dementia[i]),
          )
        );
      }
      if (mode === 1) {
        const i = state.measure ?? 0;
        return (
          menu +
          options(
            'measure',
            'Vælg opgørelse',
            measures.map(([name]) => name),
            i,
          ) +
          exhibit(statistics(i === 1), explain(measures[i])) +
          para(
            'Tallene ovenfor gælder demens generelt. I en særskilt 2025-opgørelse fra danske demensudredningsenheder havde 46,5 % af de 10.486 personer med en demensdiagnose Alzheimers sygdom.',
          )
        );
      }
      const i = state.risk ?? 0;
      return (
        menu +
        select('risk', 'Risikofaktor', risks, i) +
        exhibit(
          `<figure class="age-figure age-risk"><strong>${esc(risks[i][0])}</strong>
          <span aria-hidden="true">⋯→</span>
          <figcaption>${i < 2 ? 'Forbundet med risiko for Alzheimers' : 'Forbundet med risiko for demens generelt'}</figcaption></figure>`,
          explain(risks[i]),
        ) +
        para(
          'En risikofaktor ændrer sandsynligheden for sygdom. Kun alder og arv er her beskrevet specifikt for Alzheimers. De øvrige eksempler gælder demens samlet.',
        ) +
        more(
          'Reflektér over filmene',
          para(
            'Hvilke oplysninger om Åge fra filmene kan være relevante i forhold til sygdommens risikofaktorer?',
          ),
        )
      );
    },
  },
  hjernen: {
    intro:
      'Når nerveceller og deres forbindelser svækkes, kan hele hjernen ændre sig. Se først forskellen i hjernevævet, og undersøg derefter, hvad der sker omkring og inde i nervecellerne.',
    instruction: 'Vælg et udsnit, og sammenlign tilstandene.',
    view(state) {
      const mode = state.zoom ?? 0;
      const menu = options('zoom', 'Vælg udsnit', ['Hjernen', 'Nervecellerne'], mode);
      if (mode === 1) {
        const i = state.cell ?? 0;
        const changed = state.changed ?? 0;
        return (
          menu +
          select('cell', 'Mekanisme', cells, i) +
          options(
            'changed',
            'Nervecellernes tilstand',
            ['Normal funktion', 'Ved Alzheimers'],
            changed,
          ) +
          exhibit(cellPlate(i, changed === 1), explain(cells[i])) +
          para('Forandringer på celleniveau kan med tiden påvirke hele hjernen og dens funktioner.')
        );
      }
      const value = state.atrophy ?? 0;
      const ext = state.brainView ?? 0;
      return (
        menu +
        options('brainView', 'Hjernens perspektiv', ['Tværsnit', 'Ydre anatomi'], ext) +
        `<label class="ks-range">Sammenlign vævet
          <input type="range" min="0" max="1" step="1" value="${value}" data-select="atrophy" aria-valuetext="${esc(tissue[value === 0 ? 0 : 2][0])}">
        </label><div class="ks-range-labels"><span>Uden sygdomsforandringer</span><span>Mere vævstab</span></div>
        <div data-age-range-result>${atrophyResult(ext, value)}</div>` +
        more('Tidlige forandringer', explain(tissue[1]))
      );
    },
  },
  symptomer: {
    intro:
      'Flere områder i hjernen arbejder sammen, når vi husker, genkender eller udfører en handling. Symptomer afhænger af, hvilke netværk der er påvirket, og hvad personen prøver at gøre.',
    instruction: 'Vælg en funktion, og følg den fra hjernen til hverdagen.',
    view(state) {
      const i = state.function ?? 0;
      return (
        select('function', 'Hjernens funktion', functions, i) +
        exhibit(brainSurface(...atlas[i]), explain(functions[i])) +
        more('Reflektér over filmene', para('Kan du genkende noget af dette hos Åge i filmene?'))
      );
    },
  },
  medicin: {
    intro:
      'Nerveceller bruger blandt andet acetylkolin til at sende beskeder til hinanden. Donepezil kan forlænge virkningen af det acetylkolin, der frigives.',
    instruction: 'Skift tilstand, og følg acetylkolin gennem synapsen.',
    view(state) {
      const i = state.synapse ?? 0;
      return (
        options(
          'synapse',
          'Synapsens tilstand',
          synapse.map(([name]) => name),
          i,
        ) +
        exhibit(synapsePlate(i), explain(synapse[i])) +
        para(
          'Acetylkolin virker også i hjertet og fordøjelsen. Observér fx kvalme, diarré, nedsat appetit, svimmelhed, langsom puls og ændret søvn. Sammenhold nye symptomer med patientens vanlige funktion og tidspunktet for medicinen.',
        ) +
        more(
          'Overvej en klinisk situation',
          para(
            'En fiktiv patient får kvalme og bliver svimmel efter opstart med donepezil. Hvad vil du observere, før du kontakter den ansvarlige kliniker? Tænk på puls og blodtryk, mad og væske samt anden medicin. Afprøv en lignende situation i sygeplejedelen.',
          ),
        )
      );
    },
  },
  komplikationer: {
    intro:
      'Ved fremskreden sygdom kan det blive sværere at synke, spise, drikke, bevæge sig og fortælle om ubehag. Det kan gøre personen mere sårbar over for infektioner og generel svækkelse.',
    instruction: 'Skift synketilstand, og følg fødens vej.',
    view(state) {
      const mode = state.compView ?? 0;
      const menu = options(
        'compView',
        'Undersøg komplikationer',
        ['Synkning', 'Andre komplikationer'],
        mode,
      );
      if (mode === 1) {
        const i = state.complication ?? 0;
        return (
          menu +
          select('complication', 'Komplikation', complications, i) +
          explain(complications[i]) +
          para(
            'Alzheimers kan være den bagvedliggende dødsårsag, hvis sygdommen har ført til svækkelse og komplikationer. Den umiddelbare dødsårsag kan fx være en infektion. Forløbet varierer.',
          )
        );
      }
      const i = state.swallow ?? 0;
      return (
        menu +
        options(
          'swallow',
          'Synketilstand',
          swallow.map(([name]) => name),
          i,
        ) +
        exhibit(swallowPlate(i === 1), explain(swallow[i])) +
        para(
          'Læg fx mærke til hoste, ændret stemme, madrester eller ændret vejrtrækning under eller efter et måltid. Ved mistanke om dysfagi skal synkningen vurderes nærmere efter lokale retningslinjer.',
        )
      );
    },
  },
  sygepleje: {
    intro:
      'Fundamentals of Care tager afsæt i relationen til patienten. Sygeplejersken kombinerer fysiske og psykosociale behov med måden, hun møder og støtter patienten på. Det kaldes Integration of Care. Tid, omgivelser og samarbejde påvirker mulighederne.',
    instruction:
      'Vælg en fiktiv situation. Overvej målet, og undersøg, hvad der sker efter en handling.',
    view(state) {
      const i = state.situation ?? 0;
      const scenario = clinical[i];
      const chosen = state['care' + i] ?? -1;
      const response = scenario.choices[chosen];
      return (
        options(
          'situation',
          'Vælg situation',
          clinical.map(({ title }) => title),
          i,
        ) +
        `<p class="age-process">Observer → Vurdér → Opstil et mål → Vælg en handling → Evaluér → Justér</p>
        <div class="age-case">
          <figure class="age-figure">${picture('kinetic-course-' + scenario.image + '-small.webp', '', 440, 290)}</figure>
          <div>${para(scenario.intro)}${para(scenario.assess)}<p><strong>Mål.</strong> ${esc(scenario.goal)}</p></div>
        </div>` +
        options(
          'care' + i,
          'Vælg en handling',
          scenario.choices.map(([name]) => name),
          chosen,
        ) +
        `<div data-age-feedback aria-live="polite">${
          response
            ? `<div class="ks-explanation">
          <p><strong>Evaluér.</strong> ${esc(response[1])}</p>
          <p><strong>Justér.</strong> ${esc(response[2])}</p></div>`
            : ''
        }</div>` +
        more(
          'Faglig argumentation og forskning',
          para(
            'Adskil det, du observerer, fra det, du antager. Knyt en mulig biologisk forklaring til observationerne. Tal med patienten om ønsker, og kombiner det med klinisk erfaring, den konkrete situation og relevant forskning.',
          ) +
            para(
              'I en anden klinisk kontekst kan PICO strukturere et spørgsmål om effekten af fx superviseret træning efter en knæoperation. PICO står for patientgruppe, indsats, sammenligning og udfald. PICo kan strukturere et spørgsmål om patienters oplevelse af genoptræning. PICo står for gruppe, interesse og kontekst.',
            ) +
            para(
              'Databaser indeholder forskellig litteratur. Forsøg kan belyse effekt, og interviewstudier kan belyse oplevelser. Vurdér, om studiets metode, deltagere og rammer passer til dit spørgsmål.',
            ),
        ) +
        para(caseTransfer)
      );
    },
  },
};

export function atrophyResult(view, value) {
  return exhibit(
    view ? surfaceComparison(value === 1) : brainSection(value === 1),
    explain(tissue[value === 0 ? 0 : 2]),
  );
}
