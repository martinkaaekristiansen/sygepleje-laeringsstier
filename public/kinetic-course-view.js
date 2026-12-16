import { esc } from './ui.js';
import { illustration, atlasPoints } from './kinetic-anatomy.js';
import { patientIllustration } from './kinetic-art.js';
import {
  answer,
  balance,
  orderedChoices,
  results,
  roomChange,
  stages,
  stateAt,
} from './kinetic-course-model.js';
import { pictureURL, rooms } from './kinetic-course-rooms.js';

const para = (copy) => (copy ? '<p>' + esc(copy) + '</p>' : '');
const btn = (label, action, value = '', extra = '') =>
  `<button type="button" class="${action === 'quiz-next' ? 'primary' : 'ks-control'}" data-ks="${esc(action)}" data-value="${esc(value)}" ${extra}>${esc(label)}</button>`;
const pressed = (selected) => 'aria-pressed="' + Boolean(selected) + '"';
const more = (label, html) =>
  `<details class="ks-more"><summary>${esc(label)}</summary>${html}</details>`;
const pack = (...args) => args.join('/');
const numeric = (value, length) =>
  Math.min(length - 1, Math.max(0, Math.trunc(Number(value) || 0)));
const courseDetail = (stage) => 'laer-' + stages[stage];

function sectionLink(route, id, index, label, cls = '') {
  return `<a class="${cls}" href="${esc(route(id, courseDetail(index)))}">${esc(label)}</a>`;
}

function atlasCaption(section, state, compare, point) {
  const [condition, label, copy, options = {}] = section.variants[state];
  const config = { ...options, condition };
  const display = section.views?.[point] || section.scene;
  const markers = config.markers || section.markers || [];
  const figure = (title, scene, settings) =>
    `<figure>${illustration(scene, { ...settings, markers: markers.filter((id) => atlasPoints(scene, settings).some((p) => p.id === id)) })}<figcaption>${esc(title)}</figcaption></figure>`;
  return `<div class="ks-plates${compare ? ' ks-pair' : ''}">
    ${compare ? figure(section.variants[0][1], display, { ...section.variants[0][3], condition: 0, overlays: section.compareOverlays }) : ''}
    ${figure(label, display, compare ? { ...config, overlays: section.compareOverlays || config.overlays } : config)}
  </div><div class="ks-explanation" data-ks-caption aria-live="polite"><strong>${esc(label)}</strong>${para(copy)}</div>`;
}

function atlas(section, course, key) {
  const state = numeric(stateAt(course, key, 0), section.variants.length);
  const compare = stateAt(course, key + '-compare', false);
  const view = stateAt(course, key + '-view', 0);
  const fold = section.extraAtlas
    ? more(
        'Se, hvor bruddet sidder',
        illustration(section.extraAtlas, { markers: ['hofte'] }) + para(section.deep),
      )
    : '';
  return `${para(section.instruction)}
    ${
      section.views
        ? rows(
            section.views.map((scene, i) => [i, section.viewLabels[i]]),
            'view',
            view,
            'Vælg perspektiv',
          )
        : ''
    }
    <div data-ks-atlas>${atlasCaption(section, state, compare, view)}</div>
    <label class="ks-range" for="ks-range">Undersøg tilstanden
      <input id="ks-range" type="range" min="0" max="${section.variants.length - 1}" step="1" value="${state}" data-ks-range aria-valuetext="${esc(section.variants[state][1])}">
    </label><div class="ks-range-labels"><span>${esc(section.variants[0][1])}</span><span>${esc(section.variants.at(-1)[1])}</span></div>
    ${section.compare ? btn(compare ? 'Vis ét udsnit' : section.compare, 'compare', '', pressed(compare)) : ''}
    ${
      section.markers
        ? more(
            'Undersøg strukturerne',
            list(
              atlasPoints(section.scene)
                .filter(({ id }) => section.markers.includes(id))
                .map(({ label, detail }) => label + ' · ' + detail),
            ),
          )
        : ''
    }
    ${fold || (section.deep ? more('Faglig fordybelse', para(section.deep)) : '')}`;
}

function rows(items, action, selected, label) {
  return `<div class="ks-options" role="group" aria-label="${esc(label)}">${items.map(([id, name]) => btn(name, action, id, pressed(selected === id))).join('')}</div>`;
}
const list = (items) => `<ul>${items.map((value) => '<li>' + esc(value) + '</li>').join('')}</ul>`;

function factorChooser(section, course, key) {
  const open = stateAt(course, key, section.factors[0].id);
  const active = stateAt(course, 'bone-factors', []);
  const explored = stateAt(course, key + '-seen', []);
  return (
    `<div class="ks-options ks-factors" role="group" aria-label="Vælg faktor">${section.factors
      .map(
        ({ id, label, icon }) =>
          `<button type="button" class="ks-control${active.includes(id) ? ' is-active' : ''}" data-ks="factor" data-value="${esc(id)}" ${pressed(id === open)}><span aria-hidden="true">${esc(icon || '•')}</span> ${esc(label)}${active.includes(id) ? '<span aria-label="Aktiv i modellen"> ●</span>' : explored.includes(id) ? '<span aria-label="Undersøgt"> ✓</span>' : ''}</button>`,
      )
      .join('')}</div>` +
    (section.kind === 'balance' && active.length
      ? para(active.length + ' faktorer i den valgte tilstand')
      : '')
  );
}

function factorText(section, course, key) {
  return section.factors.find(({ id }) => id === stateAt(course, key, '')) || section.factors[0];
}

function boneBalance(section, course, key) {
  const open = factorText(section, course, key);
  const active = stateAt(course, 'bone-factors', []);
  const life = numeric(stateAt(course, 'bone-life', 1), section.life.length);
  const has = active.includes(open.id);
  const direction = balance(section.factors, active);
  const tilt = active.length ? direction : section.life[life][2];
  return `<div class="ks-lab"><div>
    ${rows(
      section.life.map(([label], i) => [i, label]),
      'life',
      life,
      'Livsfase',
    )}
    ${para(section.life[life][1])}
    <figure class="ks-balance" data-tilt="${esc(tilt)}"><div class="ks-lever"><span><i class="ks-bone-cell ks-osteoblast" aria-hidden="true"></i>Opbygning<small>Anabolisme · osteoblaster</small></span><span><i class="ks-bone-cell ks-osteoclast" aria-hidden="true"></i>Nedbrydning<small>Katabolisme · osteoklaster</small></span></div><div class="ks-fulcrum"></div>
      <figcaption>${esc({ op: 'Forskydning mod opbygning', ned: 'Forskydning mod tab af knoglevæv', lige: 'Ingen direkte forskydning i det valgte eksempel', sammensat: 'Flere processer påvirkes' }[tilt])}</figcaption>
    </figure>
    ${para('Vippen viser retninger som eksempler. Når du vælger flere faktorer, kan modellen ikke beregne deres samlede kliniske virkning.')}
    </div><div><h3>Vælg en faktor</h3>${factorChooser(section, course, key)}
    <div class="ks-explanation"><strong>${esc(open.process)}</strong>${para(open.detail)}
    ${para('Aktuel tilstand: ' + (has ? open.high : open.low))}
    ${btn(has ? open.low : open.high, 'toggle-factor', open.id, pressed(has))} ${btn('Nulstil vippen', 'clear-factors')}</div></div></div>`;
}

const boneTissue = {
  ned: '<path class="ks-bone-change ks-resorb" d="M124 188Q152 198 180 179Q165 207 145 209Q132 207 124 188Z"/>',
  op: '<path class="ks-bone-change ks-matrix" d="M197 174Q242 179 289 174T394 171L385 179Q334 187 288 182T197 180Z"/>',
  mineral:
    '<path class="ks-bone-change ks-mineral" d="M210 186h20m10 4h16m10-4h18m12 4h14m13-7h17m13-1h15m-111 11h20m19 4h19m11-6h23"/>',
  belastning:
    '<path class="ks-bone-change ks-strain" d="M99 243Q128 257 171 270L241 244M275 292Q293 264 335 227L359 175M241 244Q260 217 289 181"/>',
};

function cells(section, course, key, paused) {
  const changed = section.factors && stateAt(course, key, '');
  const open = changed ? factorText(section, course, key) : null;
  const process = stateAt(course, key + '-process', open?.plate || section.processes[0][0]);
  const [, label, copy, options = {}] =
    section.processes.find(([id]) => id === process) || section.processes[0];
  return `<div class="ks-lab"><div>
    <figure class="ks-cells${paused ? ' is-paused' : ''}"><div class="ks-cell-plate">
      ${illustration(section.scene, options)}
      <svg viewBox="0 0 460 340" class="ks-cell-signal" aria-hidden="true">${section.scene === 'knoglecelle' ? boneTissue[process] || '' : ''}<path class="ks-flow ks-flow-${esc(process)}" pathLength="100" d="${esc(section.traces?.[process] || { ned: 'M129 195Q152 216 177 184', op: 'M197 174Q242 179 289 174T394 171', mineral: 'M268 152Q274 175 290 187', belastning: 'M241 244Q260 217 289 181' }[process] || '')}"/></svg>
    </div><figcaption>${esc(label)}</figcaption></figure>
    ${btn(paused ? 'Start animation' : 'Sæt animation på pause', 'pause', '', pressed(paused))}
    ${rows(
      section.processes.map(([id, label]) => [id, label]),
      'process',
      process,
      'Vælg cellulær proces',
    )}
    </div><div>${section.factors ? '<h3>Følg en faktor fra vippen</h3>' + factorChooser(section, course, key) : ''}
    <div class="ks-explanation" aria-live="polite"><strong>${esc(open?.label || label)}</strong>${para(open?.detail || copy)}</div>
    ${section.related ? more(section.related.title, atlas(section.related, course, 'related')) : ''}</div></div>`;
}

function scanTrace(picture) {
  if (picture.startsWith('knae-')) return 'M16 57Q31 54 44 59M58 54Q72 53 89 58';
  if (picture.startsWith('mr-')) return 'M48 65Q59 63 67 67';
  if (picture === 'ultralyd') return 'M29 56Q48 42 74 52Q64 68 34 64Z';
  return '';
}

function diagnosis(section, course, key) {
  const open = numeric(stateAt(course, key + '-detail', 0), section.details.length);
  const scan = numeric(stateAt(course, key + '-scan', 0), section.scans.length);
  const comparison = stateAt(course, key + '-compare', false);
  const point = stateAt(course, key + '-point', '');
  const reference = scan === 0 ? section.compareScan?.[1] || 1 : 0;
  const panels = (comparison ? [reference, scan] : [scan]).map((i) => {
    const [label, picture, value, copy, scale] = section.scans[i];
    return `<figure class="ks-scan"><div class="ks-scan-art"><img alt="${esc(label + ', simuleret undersøgelse')}" src="${pictureURL(picture)}" width="502" height="${picture.startsWith('dxa') ? 760 : 502}" decoding="async">
      ${picture.startsWith('dxa') ? '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M43 32L59 32L64 47L48 48Z M44 33H91V81H44Z"/></svg><button type="button" class="ks-pin" style="--x:55%;--y:42%" data-ks="scan-point" data-value="hals" aria-label="Undersøg lårbenshalsen">1</button><button type="button" class="ks-pin" style="--x:71%;--y:70%" data-ks="scan-point" data-value="hofte" aria-label="Undersøg hele hoften">2</button>' : `${point === 'fund' ? `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="ks-scan-mark" d="${scanTrace(picture)}"/></svg>` : ''}<button type="button" class="ks-pin" style="--x:${picture.startsWith('mr-') ? 65 : 56}%;--y:${picture.startsWith('mr-') ? 68 : 59}%" data-ks="scan-point" data-value="fund" aria-label="Markér fundet">${point === 'fund' ? '✓' : '+'}</button>`}
      </div><figcaption><strong>${esc(label)}</strong>${para(picture.startsWith('dxa') ? 'Simuleret DXA-undersøgelse til undervisning.' : 'Simuleret ' + (picture.startsWith('mr-') ? 'MR' : picture === 'ultralyd' ? 'ultralyd' : 'røntgen') + ' til undervisning.')}</figcaption>
      ${value ? '<p class="ks-score">Illustrativ T-score <strong>' + esc(value) + '</strong></p>' : ''}${para(copy)}
      ${typeof scale === 'number' ? `<div class="ks-dxa" role="img" aria-label="T-score-skala fra −4,5 til 0,5, markering ved ${esc(value)}"><span style="--mark:${(scale + 4.5) * 20}%"></span></div><div class="ks-scale-labels"><span>−4,5</span><span>−2,5</span><span>−1</span><span>0,5</span></div>` : ''}
    </figure>`;
  });
  return `<div class="ks-explanation">
    ${rows(
      section.details.map(([label], index) => [index, label]),
      'detail',
      open,
      'Undersøg symptomer og fund',
    )}${para(section.details[open][1])}</div>
    <h3>Sammenlign undersøgelsesfund</h3>
    ${rows(
      section.scans.map(([label], i) => [i, label]),
      'scan',
      scan,
      'Vælg undersøgelse',
    )}
    ${section.scans.length > 1 ? btn(comparison ? 'Vis én undersøgelse' : 'Sammenlign to undersøgelser', 'compare', '', pressed(comparison)) : ''}
    <div class="ks-plates${comparison ? ' ks-pair' : ''}">${panels.join('')}</div>
    ${point ? '<div class="ks-explanation" role="status">' + para({ hals: 'Lårbenshalsen er området mellem lårbenshovedet og den øvre del af lårbenet. Det er her, Inger fik brud i den modsatte hofte.', hofte: 'Ud over lårbenshalsen kan den samlede hofte måles. Placeringen skal være ens ved sammenligning over tid.', fund: section.highlight || 'Se på ledspalten, knoglekonturen og vævet rundt om leddet. Vurdér altid fundet sammen med symptomer og undersøgelse.' }[point]) + '</div>' : ''}
    ${para(section.diagnosisNote)}`;
}

function place(point) {
  if (!point?.sprite) return '';
  const src = pictureURL(point.sprite);
  return `<img class="ks-prop" alt="" src="${src}" style="--x:${point.x}%;--y:${point.y}%;--size:${point.width}%;" decoding="async">`;
}

function roomPins(items, state) {
  const width = 270,
    height = 178;
  const pins = [];
  for (const [index, item] of items.entries()) {
    const point = state[item.id] && item.end?.x ? item.end : item.start;
    const origin = { x: (point.x * width) / 100, y: (point.y * height) / 100 };
    const candidates = [
      [0, 0],
      [30, 0],
      [-30, 0],
      [0, -30],
      [0, 30],
      [-28, -28],
      [28, 28],
      [28, -28],
      [-28, 28],
      [0, -49],
      [47, 0],
      [-47, 0],
    ].map(([x, y]) => ({
      x: Math.max(19, Math.min(width - 19, origin.x + x)),
      y: Math.max(19, Math.min(height - 19, origin.y + y)),
    }));
    const anchor =
      candidates.find(({ x, y }) =>
        pins.every((prior) => Math.hypot(x - prior.anchor.x, y - prior.anchor.y) >= 36),
      ) || candidates[0];
    pins.push({
      item,
      index,
      point,
      anchor,
      x: (anchor.x * 100) / width,
      y: (anchor.y * 100) / height,
    });
  }
  return pins;
}

function roomScene(room, changes, isBefore, open) {
  const state = isBefore ? {} : changes;
  const light = room.items.some(({ id, end }) => end?.light && state[id]);
  const pins = isBefore ? [] : roomPins(room.items, state);
  return `<figure class="ks-room"><div class="ks-room-stage${light ? ' is-lit' : ''}">
    <img class="ks-room-base" src="${pictureURL(room.id)}" srcset="${pictureURL(room.id + '-small')} 440w, ${pictureURL(room.id)} 760w" sizes="(max-width: 700px) 100vw, 680px" alt="${esc(room.alt)}" width="760" height="500" decoding="async">
    ${room.items
      .map((item) => {
        const point = state[item.id] ? item.end : item.start;
        return (
          place(point) +
          place(point?.extra) +
          (point?.guide ? '<span aria-hidden="true" class="ks-height-guide"></span>' : '')
        );
      })
      .join('')}
    ${
      pins.length
        ? `<svg class="ks-anchor" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pins
            .filter(({ point, x, y }) => Math.hypot(point.x - x, point.y - y) > 2)
            .map(({ point, x, y }) => `<line x1="${point.x}" y1="${point.y}" x2="${x}" y2="${y}"/>`)
            .join('')}</svg>`
        : ''
    }
    ${pins.map(({ item, index, x, y }) => `<button type="button" class="ks-pin" style="--x:${x}%;--y:${y}%" data-ks="item" data-value="${esc(item.id)}" aria-label="${esc(item.name + (state[item.id] ? ', ændret' : ''))}" ${pressed(open === item.id)}>${state[item.id] ? '✓' : index + 1}</button>`).join('')}

  </div><figcaption>${esc(isBefore ? 'Inden ændringerne' : room.name)}</figcaption></figure>`;
}

function housing(section, course, key) {
  const room = rooms[numeric(stateAt(course, key + '-room', 0), rooms.length)];
  const open = stateAt(course, key + '-' + room.id + '-item', '');
  const item = room.items.find(({ id }) => id === open);
  const changes = course.rooms?.[room.id] || {};
  const before = stateAt(course, key + '-before', false);
  const count = Object.values(changes).filter(Boolean).length;
  return `<p>Vælg et rum, og tryk på en markering. Du kan vælge genstanden fra listen under billedet.</p>
    ${rows(
      rooms.map(({ name }, i) => [i, name]),
      'room',
      rooms.indexOf(room),
      'Vælg rum',
    )}
    <div class="ks-plates${before ? ' ks-pair' : ''}">${before ? roomScene(room, changes, true) : ''}${roomScene(room, changes, false, open)}</div>
    ${item ? `<div class="ks-explanation" role="status"><strong>${esc(item.name)}</strong>${para(item.detail)}${btn(changes[item.id] ? 'Fortryd ændringen' : item.next, 'room-change', item.id)}</div>` : ''}
    <div class="ks-options">${btn(before ? 'Luk førbilledet' : 'Sammenlign før og efter', 'before', '', pressed(before))}
      ${count ? btn('Nulstil rummet', 'room-reset') : ''}</div>
    ${more(
      'Vælg en genstand på listen',
      rows(
        room.items.map(({ id, name }) => [id, name]),
        'item',
        open,
        'Genstande i ' + room.name,
      ),
    )}
    ${section.care ? more('Aftal hjælpen med Inger', section.care.map(para).join('')) : ''}`;
}

function factorModel(section, course, key) {
  const open = factorText(section, course, key);
  const [scene, options] = open.visual || [section.scene, { condition: 0 }];
  return `<div class="ks-lab"><figure>${illustration(scene, options)}<figcaption>${esc(open.process)}</figcaption></figure>
    <div><h3>Vælg en faktor</h3>${factorChooser(section, course, key)}<div class="ks-explanation" role="status"><strong>${esc(open.label)}</strong>${para(open.detail)}</div></div></div>`;
}

function care(section, course, key) {
  const focus = stateAt(course, key + '-care', section.actions[0].id);
  const item = section.actions.find(({ id }) => id === focus) || section.actions[0];
  const selected = stateAt(course, key + '-choices', []);
  const enabled = selected.includes(item.id);
  const anatomy = item.scene || section.scene;
  const mark =
    anatomy && atlasPoints(anatomy).some(({ id }) => id === item.focus) ? [item.focus] : [];
  const picture = item.picture
    ? `<div class="ks-room-stage"><img class="ks-care-image" alt="${esc(item.label)}" src="${pictureURL(item.picture)}" srcset="${pictureURL(item.picture + '-small')} 440w, ${pictureURL(item.picture)} 760w" sizes="(max-width: 700px) 100vw, 560px" width="760" height="500" decoding="async">
      ${enabled ? place({ sprite: item.prop, x: item.x, y: item.y, width: item.size }) : ''}
      <button type="button" class="ks-pin" style="--x:${item.x}%;--y:${item.y - 7}%" data-ks="care-change" data-value="${esc(item.id)}" aria-label="${esc(enabled ? 'Fortryd ændringen på billedet' : item.action + ' på billedet')}" ${pressed(enabled)}>${enabled ? '✓' : '+'}</button></div>`
    : illustration(anatomy, {
        ...(enabled ? item.improved : item.baseline),
        markers: enabled ? mark : [],
      });
  return `<div class="ks-lab"><figure>${picture}
    <figcaption>${esc(enabled ? item.effect : item.label)}</figcaption></figure>
    <div><h3>${esc(section.actionTitle || 'Vælg et sted at hjælpe')}</h3>${rows(
      section.actions.map(({ id, label }) => [id, label]),
      'care',
      item.id,
      'Vælg et forhold',
    )}
    <div class="ks-explanation"><strong>${esc(item.label)}</strong>${para(item.detail)}
      ${item.action ? btn(enabled ? 'Fortryd valget' : item.action, 'care-change', item.id, pressed(enabled)) : ''}
      ${enabled ? para(item.effect) : ''}
    </div></div></div>
    ${section.alert ? `<aside class="ks-alert"><h3>${esc(section.alert[0])}</h3>${para(section.alert[1])}${btn('Se de påvirkede nerver', 'acute', '', pressed(stateAt(course, 'acute', false)))}${stateAt(course, 'acute', false) ? illustration('cauda', { condition: 2, overlays: ['inflammation'] }) + para(section.alert[2]) : ''}</aside>` : ''}
    ${section.care ? more('Faglig fordybelse', section.care.map(para).join('')) : ''}`;
}

function quiz(spec, course, mod, route) {
  const result = results(course, spec.questions);
  const key = stateAt(course, 'exam-position', 0);
  const open = stateAt(course, 'exam-review', false);
  const bank = open ? result.review : spec.questions;
  const question = bank[numeric(key, bank.length)];
  if (key === 'result' || !question || !bank.length) {
    return `<h2 tabindex="-1" id="ks-focus">${result.complete ? 'Du har afsluttet forløbet med' : 'Dine svar indtil videre hos'} ${esc(mod.patient.split(',')[0])}</h2>
      ${para(spec.summary)}
      <p class="ks-result"><strong>${result.first.length} af ${spec.questions.length}</strong> korrekte ved første forsøg.</p>
      ${result.corrected.length ? para(result.corrected.length + ' spørgsmål rettet korrekt efter feedback.') : ''}
      ${result.first.length ? '<h3>Det lykkedes ved første forsøg</h3>' + list([...new Set(result.first.map((q) => spec.sections[q.section].title))]) : ''}
      ${result.review.length ? '<h3>Øv dig videre her</h3><ul>' + [...new Set(result.review.map((q) => q.section))].map((i) => '<li>' + sectionLink(route, mod.id, i + 1, spec.sections[i].title) + '</li>').join('') + '</ul>' + btn('Gennemgå spørgsmål med fejl i første forsøg', 'quiz-review') : ''}
      <div class="ks-options">${btn('Tag testen igen', 'quiz-reset')} <a class="primary" href="${esc(route())}">Vælg en ny patient</a></div>`;
  }
  const record = course.answers?.[question.id];
  const chosen = record?.last;
  return `<p class="ks-eyebrow">${esc(open ? 'Repetition' : 'Spørgsmål')} ${numeric(key, bank.length) + 1} af ${bank.length}</p>
    <h2 tabindex="-1" id="ks-focus">${esc(question.prompt)}</h2>
    <form data-ks-form data-question="${esc(question.id)}" data-seed="${course.seed || 1}"><fieldset><legend class="ks-sr">Vælg ét svar</legend>
     ${orderedChoices(question, course.seed || 1)
       .map(
         (i) =>
           `<label class="ks-radio"><input type="radio" name="ks-answer" value="${i}" ${chosen === i ? 'checked' : ''}><span>${esc(question.options[i][0])}</span></label>`,
       )
       .join('')}
    </fieldset><button type="submit" class="${record ? 'ks-control' : 'primary'}">${record ? 'Tjek dit svar igen' : 'Tjek dit svar'}</button>
    <p data-ks-needed role="status"></p></form>
    ${
      record
        ? `<div class="ks-explanation" id="ks-answer-feedback" tabindex="-1" role="status"><strong>${chosen === question.correct ? 'Korrekt' : 'Ikke helt'}</strong>${para(question.options[chosen]?.[1])}${sectionLink(route, mod.id, question.section + 1, 'Genbesøg den relevante del')}</div>
    <div class="ks-options">${btn(key + 1 < bank.length ? 'Næste spørgsmål' : 'Se dit resultat', 'quiz-next')}</div>`
        : ''
    }`;
}

const views = {
  atlas,
  balance: boneBalance,
  cells,
  diagnosis,
  rooms: housing,
  factors: factorModel,
  care,
};
function markup(spec, course, mod, stage, route, paused) {
  const section = spec.sections[stage - 1];
  const test = stage === 6;
  const patient = mod.patient.split(',')[0];
  if (!stage)
    return `<section class="ks-intro">
    ${patientIllustration(mod.image, mod.patient)}<div><p class="ks-eyebrow">${esc(mod.name)} · Patientforløb</p>
    <h1 id="lesson-heading" tabindex="-1">Mød ${esc(mod.patient)}</h1>${spec.story.map(para).join('')}
    <blockquote>»${esc(spec.quote)}«</blockquote><h2>Din opgave</h2>${para(spec.goal)}
    <p>Udforsk modellerne i dit eget tempo. Til sidst kan du besvare ti spørgsmål.</p>
    ${sectionLink(route, mod.id, 1, 'Start undersøgelsen', 'primary')}</div></section>`;
  return `<article class="ks-lesson">
    <header class="ks-heading"><p class="ks-eyebrow">${esc(patient)} · Del ${stage} af 6</p>
      <progress aria-label="Aktuel del af patientforløbet" max="6" value="${stage}"></progress>
      <h1 id="lesson-heading" tabindex="-1">${esc(test ? 'Test din viden om ' + mod.name.toLowerCase() : section.title)}</h1>
      ${test ? '' : para(section.intro)}
    </header>
    <div class="ks-body">${test ? quiz(spec, course, mod, route) : views[section.kind](section, course, (section.kind === 'atlas' ? 'atlas-' : 'part-') + stage, paused)}</div>
    <footer class="ks-navigation">
      ${sectionLink(route, mod.id, stage - 1, '← Forrige del')}${test ? '' : sectionLink(route, mod.id, stage + 1, stage === 5 ? 'Start testen' : 'Fortsæt', 'primary')}
    </footer>
  </article>`;
}

export async function mountCourse(root, { spec, mod, stage, route, store, signal, review }) {
  const moduleId = mod.id;
  const section = spec.sections[stage - 1];
  const part = 'part-' + stage;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let writing = Promise.resolve();
  let gallery;
  const current = () => store.value.modules[moduleId]?.course || {};
  const observer = new IntersectionObserver(([entry]) =>
    gallery?.classList.toggle('ks-visible', entry.isIntersecting),
  );
  const draw = (source, focus) => {
    const y = window.scrollY;
    const previousLever = root.querySelector('.ks-lever');
    const oldTransform = previousLever && getComputedStyle(previousLever).transform;
    const wasOpen = [...root.querySelectorAll('details')].map((element) => element.open);
    root.innerHTML = markup(spec, current(), mod, stage, route, paused);
    [...root.querySelectorAll('details')].forEach((element, index) => {
      element.open = Boolean(wasOpen[index]);
    });
    const lever = root.querySelector('.ks-lever');
    if (lever && oldTransform && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const currentTransform = getComputedStyle(lever).transform;
      if (currentTransform !== oldTransform)
        lever.animate([{ transform: oldTransform }, { transform: currentTransform }], {
          duration: 360,
          easing: 'ease-out',
        });
    }
    observer.disconnect();
    gallery = root.querySelector('.ks-cells');
    if (gallery) observer.observe(gallery);
    if (source) {
      const match = [...root.querySelectorAll('[data-ks]')].find(
        (item) =>
          item.dataset.ks === source.dataset.ks && item.dataset.value === source.dataset.value,
      );
      match?.focus({ preventScroll: true });
    }
    if (focus) root.querySelector(focus)?.focus();
    else window.scrollTo(0, y);
  };
  const change = (mutate, source, focus) => {
    writing = writing.then(async () => {
      await store.update(moduleId, (data) => {
        if (!data.course) return;
        const course = data.course;
        mutate(course, (course.explore ??= {}));
        const result = results(course, spec.questions);
        if (result.complete) course.complete = true;
        course.reviewCount = result.review.length - result.corrected.length;
      });
      if (!signal.aborted) draw(source, focus);
    });
  };
  const set = (key, value, source) =>
    change((_, fields) => {
      fields[key] = value;
    }, source);
  const activeRoom = () => rooms[numeric(stateAt(current(), part + '-room', 0), rooms.length)];
  root.addEventListener(
    'click',
    (event) => {
      const source = event.target.closest('[data-ks]');
      if (!source) return;
      const { ks, value } = source.dataset;
      const room = section?.kind === 'rooms' ? activeRoom() : null;
      const fields = {
        life: ['bone-life', Number(value)],
        process: [part + '-process', value],
        detail: [part + '-detail', Number(value)],
        'scan-point': [part + '-point', value],
        view: [(section?.kind === 'atlas' ? 'atlas-' + stage : 'related') + '-view', Number(value)],
        room: [part + '-room', Number(value)],
        item: [part + '-' + room?.id + '-item', value],
        care: [part + '-care', value],
      };
      if (fields[ks]) {
        set(...fields[ks], source);
        return;
      }
      if (ks === 'pause') {
        paused = !paused;
        draw(source);
        return;
      }
      if (ks === 'quiz-next' || ks === 'quiz-review' || ks === 'quiz-reset') {
        change(
          (course, fields) => {
            const review = fields['exam-review'];
            const result = results(course, spec.questions);
            if (ks === 'quiz-reset') {
              if (result.complete)
                (course.attempts ??= []).push({
                  first: result.first.length,
                  corrected: result.corrected.length,
                  completedAt: Date.now(),
                });
              course.answers = {};
              course.seed = Math.floor(Math.random() * 4294967296);
            }
            const next = Number(fields['exam-position'] || 0) + 1;
            fields['exam-position'] =
              ks === 'quiz-next'
                ? next < (review ? result.review.length : spec.questions.length)
                  ? next
                  : 'result'
                : 0;
            if (
              ks === 'quiz-next' &&
              review &&
              fields['exam-position'] === 'result' &&
              !result.complete
            )
              fields['exam-position'] = result.tried.length;
            fields['exam-review'] =
              ks === 'quiz-review' ||
              (ks === 'quiz-next' &&
                Boolean(review) &&
                fields['exam-position'] !== 'result' &&
                next < result.review.length);
          },
          null,
          '#ks-focus',
        );
        return;
      }
      change((course, fields) => {
        if (ks === 'compare') {
          const key =
            section.kind === 'diagnosis'
              ? part
              : section.kind === 'atlas'
                ? 'atlas-' + stage
                : 'related';
          fields[key + '-compare'] = !fields[key + '-compare'];
          const detail = section.kind === 'atlas' ? section : section.related;
          if (detail && fields[key + '-compare'] && !fields[key]) {
            fields[key] = detail.compareState ?? 1;
          }
        } else if (ks === 'scan') {
          fields[part + '-scan'] = Number(value);
          fields[part + '-compare'] = false;
          fields[part + '-point'] = '';
        } else if (ks === 'factor') {
          fields[part] = value;
          fields[part + '-seen'] = [...new Set([...(fields[part + '-seen'] || []), value])];
          delete fields[part + '-process'];
        } else if (ks === 'toggle-factor' || ks === 'care-change') {
          const key = ks === 'toggle-factor' ? 'bone-factors' : part + '-choices';
          const chosen = fields[key] || [];
          fields[key] = chosen.includes(value)
            ? chosen.filter((id) => id !== value)
            : [...chosen, value];
        } else if (ks === 'clear-factors') fields['bone-factors'] = [];
        else if (ks === 'room-change') roomChange(course, room.id, value);
        else if (ks === 'room-reset' && course.rooms) delete course.rooms[room.id];
        else if (ks === 'before') fields[part + '-before'] = !fields[part + '-before'];
        else if (ks === 'acute') fields.acute = !fields.acute;
      }, source);
    },
    { signal },
  );
  root.addEventListener(
    'input',
    (event) => {
      if (!event.target.matches('[data-ks-range]')) return;
      const detail = section.kind === 'atlas' ? section : section.related;
      const sectionKey = section.kind === 'atlas' ? 'atlas-' + stage : 'related';
      const value = Number(event.target.value);
      event.target.setAttribute('aria-valuetext', detail.variants[value][1]);
      root.querySelector('[data-ks-atlas]').innerHTML = atlasCaption(
        detail,
        value,
        stateAt(current(), sectionKey + '-compare', false),
        stateAt(current(), sectionKey + '-view', 0),
      );
    },
    { signal },
  );
  root.addEventListener(
    'change',
    (event) => {
      if (event.target.matches('[data-ks-range]')) {
        const key = section.kind === 'atlas' ? 'atlas-' + stage : 'related';
        const value = Number(event.target.value);
        // Keep the native slider mounted while the write lock is acquired.
        writing = writing.then(() =>
          store.update(moduleId, (data) => {
            if (data.course) (data.course.explore ??= {})[key] = value;
          }),
        );
      }
    },
    { signal },
  );
  root.addEventListener(
    'submit',
    (event) => {
      if (!event.target.matches('[data-ks-form]')) return;
      event.preventDefault();
      const radio = event.target.elements['ks-answer'].value;
      const { question, seed } = event.target.dataset;
      if (radio === '') {
        event.target.querySelector('[data-ks-needed]').textContent =
          'Vælg ét svar for at se feedback.';
        return;
      }
      change(
        (course, fields) => {
          if ((course.seed || 1) !== Number(seed)) return;
          const item = spec.questions.find(({ id }) => id === question);
          if (item) answer(course, item, Number(radio));
        },
        null,
        '#ks-answer-feedback',
      );
    },
    { signal },
  );
  window.addEventListener(
    'storage',
    () => {
      if (!root.matches(':focus-within')) draw();
    },
    { signal },
  );
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  await store.update(moduleId, (data) => {
    const course = (data.course ??= { seed: Math.floor(Math.random() * 4294967296) });
    course.position = courseDetail(stage);
    course.visited = [...new Set([...(course.visited || []), stage])];
    if (review && results(course, spec.questions).review.length) {
      const fields = (course.explore ??= {});
      fields['exam-review'] = true;
      fields['exam-position'] = 0;
    }
  });
  if (!signal.aborted) draw();
}
