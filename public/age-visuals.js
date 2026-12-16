import { esc } from './ui.js';

const url = (file) => new URL('./' + file, import.meta.url).href;
export const picture = (file, alt, width, height, attributes = '') =>
  `<img src="${url(file)}" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async" ${attributes}>`;

const dot = ([x, y], i) =>
  `<circle class="age-marker" cx="${x}" cy="${y}" r="12"/><text class="age-mark-number" text-anchor="middle" x="${x}" y="${y + 4}">${i + 1}</text>`;

const regions = {
  pande: [83, 91],
  isse: [206, 57],
  tinding: [145, 153],
  baghoved: [300, 103],
};
const brainFrame = (image, overlay, label, wide = false) =>
  `<div class="age-brain${wide ? ' age-brain-wide' : ''}">${image}<svg viewBox="${wide ? '0 0 344 250' : '0 0 300 392'}" role="img" aria-label="${esc(label)}">${overlay}</svg></div>`;

export function brainSurface(names, caption, traces = '') {
  return `<figure class="age-figure">${brainFrame(
    picture('age-lateral.webp', '', 344, 250),
    traces + names.map((name, i) => dot(regions[name], i)).join(''),
    caption,
    true,
  )}<figcaption>${esc(caption)}</figcaption></figure>`;
}

export function brainSection(advanced = false) {
  const structures = advanced
    ? [
        [264, 57],
        [207, 72],
        [206, 289],
        [251, 177],
      ]
    : [
        [190, 52],
        [131, 242],
        [197, 322],
        [262, 177],
      ];
  const label = '1 Hjernebark · 2 Fure · 3 Område ved hippocampus · 4 Sideventrikel';
  return `<figure class="age-figure">${brainFrame(
    picture('age-coronal-' + (advanced ? 'atrofi' : 'normal') + '.webp', '', 300, 392),
    structures.map(dot).join(''),
    advanced
      ? 'Vævssnit med tyndere bark, bredere furer, mindre hippocampus og større ventrikel. ' + label
      : 'Vævssnit med bevaret bark, furer, hippocampus og ventrikel. ' + label,
  )}<figcaption>${label}. Samme synsretning, to forskellige hjerner.</figcaption></figure>`;
}

export function surfaceComparison(advanced) {
  const sulci =
    'M146 26Q132 38 144 62T148 91M222 29Q237 47 223 73T222 96M168 125Q193 116 207 131T251 130M76 134Q101 128 112 139';
  return brainSurface(
    ['pande', 'tinding'],
    advanced
      ? 'Undervisningsmodel. Mørke streger viser, hvor furer kan blive bredere, når vævet svinder.'
      : 'Hjernens ydre. Furerne adskiller de foldede vindinger i hjernebarken.',
    advanced
      ? `<path d="${sulci}" fill="none" stroke="#26202c" stroke-width="8" stroke-linecap="round" opacity=".8"/>`
      : '',
  );
}

export function statistics(incidence) {
  const arrows = incidence
    ? '<path d="M66 64H414m-15-10 15 10-15 10"/><circle cx="127" cy="64" r="6"/><circle cx="208" cy="64" r="6"/><circle cx="316" cy="64" r="6"/>'
    : '<path d="M66 64H414M240 34v64"/><circle cx="240" cy="64" r="9"/>';
  return `<figure class="age-figure age-timeline"><svg viewBox="0 0 480 125" role="img" aria-label="${incidence ? 'Nye diagnoser hen over en periode' : 'Alle registrerede tilfælde på en bestemt dato'}"><g stroke="#0a5b66" fill="#0a5b66" stroke-width="3">${arrows}</g><g fill="#123942" font-size="21" text-anchor="middle">${incidence ? '<text x="92" y="106">Start 2025</text><text x="388" y="106">Slut 2025</text>' : '<text x="240" y="119">1. januar 2026</text>'}</g></svg></figure>`;
}

const cellPaths = [
  '<path d="M28 119Q69 74 144 98T220 112M29 169Q110 121 213 157m51-8q90-31 185 19m-180-53q96-65 183-1"/>',
  '<path d="M84 105Q131 85 184 104T315 104T402 92M83 125Q131 105 184 124T315 124T402 112"/>',
  '<path d="M28 151C182 94 301 94 450 140M68 185Q187 146 245 170T422 185"/>',
  '<path d="M72 74 238 95 397 65M72 74 186 174 397 65 389 177 238 95 186 174 389 177"/>',
];
const cellChange = [
  '<g fill="#fff1ab" stroke="#885c29" stroke-width="2"><circle cx="245" cy="121" r="15"/><circle cx="229" cy="132" r="10"/><circle cx="258" cy="137" r="12"/><circle cx="244" cy="145" r="10"/></g>',
  '<path d="M197 111q25-55 43 2t43 5t35 0m-99 4q16 39 38 3t20-4" stroke="#ffcf85" stroke-width="7" stroke-linecap="round" fill="none"/>',
  '<path d="M241 126l-31-39-22-9 13 14 19 36-32 19-17 1 17 9 44-16 20 24 6 25 8-24-15-32 36-16 27 3-20-13-40 8 3-31 15-24-21 10z" fill="#ffd291" stroke="#b48153" stroke-width="2"/>',
  '<path d="M72 74 238 95 397 65M72 74 186 174 389 177" fill="none" stroke="#c7e9e9" stroke-width="5"/><g fill="#d2f3e8"><circle cx="72" cy="74" r="13"/><circle cx="238" cy="95" r="13"/><circle cx="397" cy="65" r="13"/><circle cx="186" cy="174" r="13"/><circle cx="389" cy="177" r="13"/></g>',
];
const cellNormal = [
  'Åben spalte mellem celler',
  'To sammenhængende transportrør',
  'Mikroglia overvåger vævet',
  'Flere forbindelser mellem nerveceller',
];
const cellDisease = [
  'Ophobning uden for nervecellerne',
  'Uregelmæssige tau-tråde og påvirket transport',
  'Mikroglia reagerer på ændringer',
  'Færre forbindelser i netværket',
];

export function cellPlate(mechanism, diseased) {
  const last = mechanism === 3;
  const caption = (diseased ? cellDisease : cellNormal)[mechanism];
  return `<figure class="age-figure age-cell" data-mechanism="${mechanism}" data-disease="${diseased}"><svg viewBox="0 0 480 238" role="img" aria-label="${caption}">
    <defs><radialGradient id="age-tissue"><stop stop-color="#416364"/><stop offset="1" stop-color="#152e3b"/></radialGradient></defs>
    <rect width="480" height="238" rx="14" fill="url(#age-tissue)" opacity=".84"/>
    ${mechanism === 1 ? '<ellipse cx="243" cy="117" rx="205" ry="60" fill="#446d72" stroke="#89a8aa" stroke-width="4"/>' : ''}
    <g fill="none" stroke="#c7e9e9" stroke-width="${last ? 5 : 12}" stroke-linecap="round" opacity="${diseased && last ? '.13' : '.84'}">${cellPaths[mechanism]}</g>
    ${last && !diseased ? '<g fill="#d2f3e8"><circle cx="72" cy="74" r="13"/><circle cx="238" cy="95" r="13"/><circle cx="397" cy="65" r="13"/><circle cx="186" cy="174" r="13"/><circle cx="389" cy="177" r="13"/></g>' : ''}
    ${mechanism === 2 && !diseased ? '<path d="M237 71l-29-33 9 28-23 13 37-1 16 28 1-27 31-4-31-10 12-28z" fill="#c6d5a5"/>' : ''}
    ${diseased ? cellChange[mechanism] : ''}
    ${mechanism === 1 ? '<circle class="age-transport" cx="118" cy="112" r="8" fill="#fff1ab"/>' : ''}
  </svg><figcaption>${caption} · skematisk mikroskopisk udsnit</figcaption></figure>`;
}

export function synapsePlate(state) {
  const label = [
    'Elektrisk signal, frigivelse, binding til receptor og nedbrydning',
    'Færre signalstofmolekyler når frem til receptorerne',
    'Enzymet hæmmes. Signalstoffet bliver i spalten længere',
  ][state];
  const particles = [];
  for (let i = 0; i < (state === 0 ? 9 : 4); i++) {
    const x = 138 + (i % 5) * 43;
    const y = 106 + Math.floor(i / 5) * 27;
    particles.push(
      `<circle class="age-chemical" cx="${x}" cy="${y}" r="5" style="--delay:${i * -0.37}s"/>`,
    );
  }
  return `<figure class="age-figure"><div class="age-art age-synapse state-${state}"><svg viewBox="0 0 480 238" role="img" aria-label="${label}">
    <path class="age-impulse" d="M224 5v27m-8-7 8 8 8-8" stroke="#fff1ab" stroke-width="4" fill="none"/>
    <path class="age-receptor" d="M234 170v-15m-8-8 8 8 9-8m52 15v-15m-8-8 8 8 8-8m-129 43v-15m-8-8 8 8 8-8"/>
    <g fill="#feeb80" stroke="#694921" stroke-width="1">${particles.join('')}</g>
    <rect x="348" y="99" rx="6" width="93" height="27" fill="#36294b" stroke="#ddd3f3" stroke-width="2"/>
    <text x="394" y="117" text-anchor="middle" fill="#fff" font-size="14">${state === 2 ? 'Hæmmet' : 'Enzym'}</text>
  </svg></div><figcaption>${label}. Gule prikker viser acetylkolin. De Y-formede markører viser receptorer.</figcaption></figure>`;
}

export function swallowPlate(affected) {
  const digestive = 'M151 94Q261 83 293 122Q320 154 324 205L324 272';
  const air = 'M151 94Q258 81 289 128Q287 156 270 177L268 260';
  const route = affected ? air : digestive;
  return `<figure class="age-figure age-swallow"><svg viewBox="0 0 480 306" role="img" aria-label="${affected ? 'Materiale passerer fra munden gennem svælget og ned i luftrøret.' : 'Maden passerer fra munden gennem svælget til spiserøret bag luftrøret.'}">
    <defs><linearGradient id="age-palate" x2="1" y2="1"><stop stop-color="#f8ddd2"/><stop offset="1" stop-color="#cf9b90"/></linearGradient></defs>
    <path d="M86 287Q127 248 119 192Q82 181 94 157L108 131 103 110 75 105 103 71Q106 37 148 24Q238-5 314 39Q369 74 363 152L365 287Z" fill="url(#age-palate)" stroke="#88594d" stroke-width="2"/>
    <path d="M106 100Q159 63 221 74Q280 82 291 111Q302 135 284 158L268 184 268 279" fill="none" stroke="#014e61" stroke-width="27" stroke-linecap="round"/>
    <path d="M107 103Q193 83 245 96Q291 106 307 147Q324 184 324 279" fill="none" stroke="#8d4a3f" stroke-width="22" stroke-linecap="round"/>
    <path d="M111 109Q203 99 259 123Q272 135 266 148Q227 158 175 147Q128 142 111 109" fill="#b56663" stroke="#8d4a3f" stroke-width="2"/>
    <path d="${affected ? 'M278 154l-13-18' : 'M280 153l-26 5'}" stroke="#f6cab4" stroke-width="9" stroke-linecap="round"/>
    <path d="${route}" stroke="#fff4b1" stroke-width="4" stroke-dasharray="6 6" fill="none"/>
    <circle class="age-bolus" cx="${affected ? 268 : 324}" cy="260" r="8" fill="#fff4b1" stroke="#4d431a" stroke-width="2" style="--route:path('${route}')"/>
    <g fill="#123942" font-size="20" font-weight="650">
      <text x="144" y="61">Mundhule</text><text x="345" y="145">Svælg</text>
      <text x="155" y="242">Luftrør</text><text x="344" y="250">Spiserør</text>
    </g>
    <path d="M343 138h-28M227 236h24M343 245h-8" stroke="#123942" stroke-width="2"/>
  </svg><figcaption>${affected ? 'Aspiration · den stiplede vej ender i luftrøret.' : 'Normal synkning · den stiplede vej ender i spiserøret.'} Skematisk sidebillede.</figcaption></figure>`;
}
