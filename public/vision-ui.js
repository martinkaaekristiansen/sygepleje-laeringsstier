import { conditions } from './vision-content.js';
import { esc } from './ui.js';

const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  cube: 'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10',
  camera:
    'M3 7h3l2-3h8l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  vr: 'M2 9a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v7a2 2 0 0 1-2 2h-4l-3-3h-2l-3 3H4a2 2 0 0 1-2-2ZM6 12h2m8 0h2',
  hide: 'M3 3l18 18M10 5.2A12 12 0 0 1 22 12a15 15 0 0 1-3 4m-3 2C10 21 5 17 2 12a16 16 0 0 1 4-5m3 3a3.6 3.6 0 0 0 5 5',
  show: 'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.1 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3h.01',
  full: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  exit: 'M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  compare:
    'M12 2v20M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4m2-13v10',
  down: 'M6 9l6 6 6-6',
  prev: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  check: 'M5 12l5 5L20 6',
  close: 'M6 6l12 12M6 18 18 6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  reset: 'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  room: 'M2 19V5m0 11h20v3m0-3v-4a2 2 0 0 0-2-2h-9v6M7 8a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  pano: 'M3 5q9 4 18 0v14q-9-4-18 0V5ZM4 16l5-5 5 5m0-2 3-3 4 5',
  shield: 'M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3ZM8 12l3 3 5-6',
  drag: 'M7 13V6a1.5 1.5 0 1 1 3 0v5-8a1.5 1.5 0 1 1 3 0v8-6a1.5 1.5 0 1 1 3 0v6-3a1.5 1.5 0 1 1 3 0v8q0 6-6 6h-1q-3 0-5-3l-4-6q1-3 4 0Z',
  pause: 'M9 5v14m6-14v14',
  play: 'M6 4v16l13-8Z',
  move: 'M8 6l-5 6 5 6m8-12 5 6-5 6',
};
export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
const button = (id, label, symbol = id) =>
  `<button data-v="${id}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;

export function layout(homeHref) {
  return `<div class="v-top">
  <div class="v-heading"><a href="${esc(homeHref)}" aria-label="Tilbage til 2. semester" title="Tilbage til 2. semester">${icon('back')}</a>
    <div><small>2. semester</small><h1>Hvad ser patienten?</h1></div>
  </div>
  <div role="group" aria-label="Vælg visning" class="v-modes">
    <button data-v="camera" aria-label="Kamera AR">${icon('camera')}Kamera <span>AR</span></button>
    <button data-v="virtual" aria-label="Virtuelt rum">${icon('cube')}Virtuelt rum</button>
    <button data-v="vr" aria-label="VR">${icon('vr')}VR</button>
  </div>
  <div class="v-tools">
    <button data-v="hide" aria-label="Skjul menu" title="Skjul menu (H)">${icon('hide')}<span>Skjul menu</span></button>
    ${button('full', 'Fuld skærm')}${button('help', 'Hjælp og sikkerhed')}
  </div>
 </div>
 <div class="v-stage" tabindex="0" role="group" aria-label="Synssimulering. Brug piletaster til at kigge rundt, plus og minus til zoom og H til menuen.">
  <div class="v-view"></div>
  <div class="v-scene-tools">
   <button data-v="scenes" aria-haspopup="dialog"></button>
   <button data-v="motion" hidden></button>
  </div>
  <div class="v-zoom">${button('plus', 'Zoom ind')}${button('minus', 'Zoom ud')}${button('reset', 'Nulstil udsnit og blikpunkt')}</div>
  <div class="v-split" hidden>
    <span>Normalt syn</span><span></span>
    <div role="slider" aria-label="Sammenlign syn, træk skillelinjen" aria-valuemin="0" aria-valuemax="100" tabindex="0">${icon('move')}</div>
  </div>
  <div class="v-bottom">
   <div class="v-tip">${icon('drag')}Træk for at se dig omkring</div>
   <section class="v-deck" aria-label="Synsforstyrrelser">
    <div class="v-controls">
     <button data-v="list" aria-haspopup="dialog" title="Alle synsforstyrrelser"><span aria-live="polite"></span>${icon('down')}</button>
     <div class="v-params">
      <select aria-label="Variant" hidden></select>
      <label class="v-strength">Styrke<input type="range" min="0" max="100" aria-label="Styrke"><output></output></label>
      <span class="v-normal" hidden>Vælg en synsforstyrrelse</span>
     </div>
     <div class="v-actions">
       <button data-v="compare" aria-label="Sammenlign med normalt syn" title="Sammenlign med normalt syn">${icon('compare')}Sammenlign</button>
       <button data-v="info" aria-label="Faglig viden" aria-haspopup="dialog">${icon('book')}Faglig viden</button>
     </div>
    </div>
    <div class="v-browse">
     ${button('prev', 'Vis forrige synsforstyrrelser')}
     <div class="v-rail" role="group" aria-label="Vælg synsforstyrrelse">
      ${conditions.map((c) => `<button data-condition="${c.id}" title="${c.title || c.label}"><span><canvas aria-hidden="true" width="220" height="114"></canvas>${icon('check')}</span>${c.label}</button>`).join('')}
     </div>
     ${button('next', 'Vis flere synsforstyrrelser')}
    </div>
   </section>
   <div class="v-safety">${icon('shield')}Bliv siddende. Stop ved ubehag. · Illustrativ simulering<span>– synsoplevelser er individuelle.</span></div>
  </div>
 </div>
 <div class="v-notice" role="status" hidden></div>
 <button data-v="show" aria-label="Vis menu" hidden>${icon('show')}</button>
 <dialog aria-labelledby="vision-title">${button('close', 'Luk')}<div class="v-dialog-body"></div></dialog>`;
}

export const caution =
  'Bliv siddende i ro. Brug aldrig simuleringen under gang, kørsel eller patientpleje. Stop straks ved svimmelhed, kvalme, hovedpine eller utryghed.';
const note =
  'Simuleringerne er illustrative tilnærmelser. Oplevelsen varierer fra person til person. Styrken angiver den visuelle effekt og kan ikke bruges til at vurdere eller diagnosticere synstab.';
export function explanation(c) {
  return `<p>${c.about}</p>
  <h3>I hverdagen</h3><p>${c.everyday}</p>
  <h3>I sygeplejen</h3><p>${c.care}</p>
  <p class="v-note">${note}</p>
  ${[c.source, c.model]
    .filter(Boolean)
    .map(
      ([name, url]) =>
        `<a href="${url}" rel="noopener noreferrer" target="_blank">Kilde · ${name} ↗</a>`,
    )
    .join('')}`;
}
export function guide(simple) {
  return `<p class="v-note">${caution}</p>
  <h3>Udforsk synet</h3>
  <p>Vælg et billede, eller tryk på navnet for at se hele listen. Tryk et sted i billedet for at flytte blikpunktet. Der bruges ingen øjensporing.</p>
  <p>Træk i stuen, eller brug piletasterne. Brug + og − til zoom. Skift mellem seng og panorama øverst i billedet. I kameraet kan du forsigtigt dreje telefonen, mens du sidder stille.</p>
  <h3>Sammenlign og hold pause</h3>
  <p>Træk i skillelinjen for at se billedet med og uden effekt. Ved bevægelse kan du vælge pause øverst. Tryk på billedet eller på H for at få en skjult menu tilbage.</p>
  <p>${note} Ved synsfeltsudfald viser slør og mørke, hvor information kan mangle. Patienten oplever ikke nødvendigvis en mørk plet.</p>
  <p>Stuen og sygeplejersken er fiktive. Ved pludseligt synstab eller mistanke om apopleksi skal der handles akut.</p>
  ${simple ? '<p>Enheden bruger forenklet 2D-grafik. Panorama og visse synseffekter er mindre detaljerede, og VR er ikke tilgængelig.</p>' : ''}`;
}
