import { esc } from './ui.js';
import { illustration, patientIllustration, sceneFor, sceneInfo } from './kinetic-anatomy.js';
import { MECHANISMS } from './kinetic-mechanisms.js';

const filteredOptions = (options, selected) => options.filter((option) => option.id === selected);
export const button = (action, label, value = '', extra = '') =>
  `<button type="button" class="kin-control" data-kin="${action}" data-value="${esc(value)}" ${extra}>${esc(label)}</button>`;
const pressed = (selected) => `aria-pressed="${Boolean(selected)}"`;
const figure = (svg, legend) =>
  `<figure class="kin-figure">${svg}${legend ? `<figcaption>${esc(legend)}</figcaption>` : ''}</figure>`;

function anatomy(a, ui, module) {
  const scale = sceneInfo(a.scene).scales;
  const slice = sceneFor(a.scene, {
    axial: ui.axial ?? (a.type === 'hotspot' && a.axial),
    level: ui.level,
  });
  const scene = sceneInfo(slice);
  const pts =
    a.type === 'hotspot'
      ? scene.points.filter(({ id }) => a.options.some((option) => option.id === id))
      : scene.points;
  const ids = pts.map(({ id }) => id);
  const point = scene.points.find(({ id }) => id === (a.type === 'hotspot' ? ui.answer : ui.point));
  const condition = ui.condition ?? a.state ?? (a.compare && !a.timeline && !a.motion ? 2 : 0);
  const current = illustration(slice, {
    condition,
    selected: point?.id,
    markers: ids,
    labels: ui.labels,
    overlays: a.overlay || [],
    motion: ui.motion,
    zoom: ui.level === 3,
  });
  const overlay = pts
    .map(
      ({ id, x, y, label }, i) =>
        `<span class="kin-pin" data-kin="${a.type === 'hotspot' ? 'set' : 'point'}" data-value="${id}" style="--x:${x / 4.6}%;--y:${y / 3.4}%" aria-hidden="true" title="${esc(label)}">${i + 1}</span>`,
    )
    .join('');
  return `<section class="kin-panel kin-anatomy">
    <div class="kin-section-head"><div><h3>${esc(scene.title)}</h3><p>${esc(scene.subtitle)}</p></div>
    ${button('labels', 'Betegnelser', '', pressed(ui.labels))}</div>
    ${
      a.zoom
        ? `<div class="kin-tools" role="group" aria-label="Fra patient til celle">${scale
            .map(([name], i) => button('zoom', name, i, pressed((ui.level ?? 0) === i)))
            .join('')}</div>
      <p class="kin-annotation">${esc(scale[ui.level ?? 0][1])}</p>`
        : ''
    }
    ${a.axial && a.type !== 'hotspot' && ui.level !== 4 ? `<div class="kin-tools" role="group" aria-label="Snitretning">${button('axial', 'Fra siden', '0', pressed(!ui.axial))}${button('axial', 'Tværsnit', '1', pressed(ui.axial))}</div>` : ''}
    ${
      a.timeline
        ? `<div class="kin-tools kin-timeline" role="group" aria-label="Illustrative vævstilstande">${a.timeline
            .map((label, i) => button('state', label, i, pressed(condition === i)))
            .join('')}</div>`
        : ''
    }
    ${a.motion ? `<div class="kin-tools">${button('motion', 'Strakt', '0', pressed(!ui.motion))}${button('motion', 'Knæbøjning', '1', pressed(ui.motion))}</div>` : ''}
    ${a.compare ? `<div class="kin-tools">${button('compare', 'Sammenlign med raskt væv', '', pressed(ui.compare))}</div>` : ''}
    <div class="kin-plates${ui.compare ? ' compared' : ''}">
      ${a.compare && ui.compare ? figure(illustration(slice, { scope: 'baseline' }), 'Rask reference') : ''}
      ${figure(`<div class="kin-plate">${current}${ui.level === 3 ? '' : overlay}</div>`, a.timeline?.[condition] || (condition > 0 ? 'Ændret væv' : 'Undersøg de markerede strukturer'))}
    </div>
    <div class="kin-tools kin-legend" role="group" aria-label="Markerede strukturer">
      ${pts.map(({ id, label }, i) => button(a.type === 'hotspot' ? 'set' : 'point', `${i + 1}. ${label}`, id, pressed(point?.id === id))).join('')}
    </div>
    ${point && a.type !== 'hotspot' ? `<p class="kin-annotation" role="status"><strong>${esc(point.label)}</strong> ${esc(point.detail)}</p>` : ''}
    ${a.compare || a.timeline ? '<small>Forenklet model med mulige vævstilstande. Væv kan udvikle sig på forskellige måder.</small>' : ''}
  </section>`;
}

function mechanism(a, ui) {
  const steps = MECHANISMS[a.mechanism];
  const index = ui.mechanism ?? 0;
  const pain = a.mechanism === 'smerte';
  return `<section class="kin-panel kin-signal">
    <svg viewBox="0 0 480 105" role="img" aria-label="${pain ? 'Signal fra væv via rygmarv til hjernen' : 'Fire trin i den farmakologiske gennemgang'}">
      <path d="M56 52H424" stroke="#719a9f" stroke-width="3" stroke-dasharray="7 7"/>
      ${steps.map((_, i) => `<g class="${i === index ? 'selected' : ''}"><circle cx="${56 + i * 122}" cy="52" r="22"/><text x="${56 + i * 122}" y="57" text-anchor="middle">${i + 1}</text></g>`).join('')}
      ${pain ? '<path d="M46 23l5-12 5 9 10-10m109 10q8-11 17 0m107 0v-12m-5 5h10m103 3q-2-9 5-10q7-4 12 4q13-2 12 6" fill="none" stroke="#a9d8d1" stroke-width="2"/>' : ''}
    </svg>
    <div class="kin-tools" role="group" aria-label="Vælg procestrin">${steps.map(([label], i) => button('mechanism', label, i, pressed(index === i))).join('')}</div>
    <p class="kin-annotation" role="status"><strong>${esc(steps[index][0])}</strong> ${esc(steps[index][1])}</p>
  </section>`;
}

function lab(a, ui, module) {
  const setting = ui.controls || a.controls.map(() => 0);
  const result = ui.result && a.scenarios.find(({ id }) => id === ui.result.scenario);
  const scene = sceneFor(module.image, { axial: module.image === 'ryg' });
  return `<div class="kin-lab-grid"><div>
    <div class="kin-lab-inputs">${a.controls
      .map(
        ([name, values], i) => `<label class="kin-field">${esc(name)}
      <select data-kin-field="lab" data-index="${i}">${values
        .map(
          (label, j) =>
            `<option value="${j}"${setting[i] === j ? ' selected' : ''}>${esc(label)}</option>`,
        )
        .join('')}</select></label>`,
      )
      .join('')}</div>
    <fieldset class="kin-choices"><legend>Din forudsigelse</legend>
      ${a.outcomes.map(([id, label]) => button('predict', label, id, pressed(ui.prediction === id))).join('')}
    </fieldset>
    ${button('submit', 'Afprøv min forudsigelse', '', ui.prediction ? '' : 'disabled')}
    </div><div>
    ${figure(
      illustration(scene, { condition: result?.state ?? 0, overlays: result?.overlays || [] }),
      result ? 'Udsnit efter afprøvning' : 'Reference · resultatet vises efter forudsigelsen',
    )}
    ${result ? `<p class="kin-annotation">${esc(result.text)}</p>` : ''}</div>
  </div>`;
}

function chain(a, ui) {
  const ordered = ui.answer || [];
  const cards = new Map(a.cards);
  const available = a.cards.filter(([id]) => !ordered.includes(id));
  return `<div class="kin-chain"><section><h3>Kortbank</h3><div class="kin-stack">${
    available
      .map(
        ([id, label]) =>
          `<button type="button" class="kin-control" data-kin="add" data-value="${id}" draggable="true">${esc(label)} <span aria-hidden="true">＋</span></button>`,
      )
      .join('') || '<p>Alle kort er placeret.</p>'
  }</div>
    </section><section class="kin-drop" data-drop="chain"><h3>Dit forløb</h3><p class="kin-small">Vælg kort, eller træk dem hertil. Brug pilene til at ændre rækkefølgen. Udelad kort, der ikke passer.</p>
    <ol class="kin-chain-order">${ordered
      .map(
        (
          id,
          i,
        ) => `<li draggable="true" data-chain-id="${id}"><span>${esc(cards.get(id))}</span><div class="kin-tools">
    ${button('up', '↑', id, `aria-label="Flyt ${esc(cards.get(id))} op" ${i ? '' : 'disabled'}`)}
    ${button('down', '↓', id, `aria-label="Flyt ${esc(cards.get(id))} ned" ${i + 1 < ordered.length ? '' : 'disabled'}`)}
    ${button('remove', 'Fjern', id, `aria-label="Fjern ${esc(cards.get(id))}"`)}
    </div></li>`,
      )
      .join('')}</ol>
    ${ordered.length ? '' : '<p class="kin-empty-slot">Vælg det første kort</p>'}</section></div>`;
}

function matches(a, ui) {
  const terms = a.pairs.map(([, value]) => value).sort((a, b) => a.localeCompare(b, 'da'));
  return `<div class="kin-matches">${a.pairs
    .map(
      ([key], i) => `<label class="kin-field">${esc(key)}
    <select data-kin-field="match" data-index="${i}"><option value="">Vælg sammenhæng</option>
      ${terms.map((value, j) => `<option value="${j}"${ui.answer?.[key] === value ? ' selected' : ''}>${esc(value)}</option>`).join('')}
    </select></label>`,
    )
    .join('')}</div>`;
}

const caseCards = (points) =>
  `<div class="kin-journal">${points
    .map(
      ([label, body]) =>
        `<details data-journal="${esc(label)}"><summary>${esc(label)}</summary><p>${esc(body)}</p></details>`,
    )
    .join('')}</div>`;

export function taskMarkup(a, ui, module, data) {
  if (a.type === 'lab') return lab(a, ui, module);
  const branch =
    a.branches?.[
      data?.records?.[a.branchFrom]?.lastChoice || data?.records?.[a.branchFrom]?.answer
    ];
  const story = branch
    ? `<p class="kin-annotation"><strong>Nye observationer</strong> ${esc(branch)}</p>`
    : a.branches
      ? '<p class="kin-annotation">Du kan evaluere de fælles observationer her eller først afprøve et valg i forrige fase.</p>'
      : '';
  let body = '';
  if (a.phase === 0 && a.type === 'explore' && a.module !== 'udfordring')
    return `<div class="kin-patient-panel">${patientIllustration(module.image, module.patient)}
      ${caseCards(a.points)}</div>${button('submit', 'Afslut samtalen')}`;
  if (a.scene) body += anatomy(a, ui, module);
  if (a.mechanism) body += mechanism(a, ui);
  if (a.points?.length) body += caseCards(a.points);
  if (a.type === 'select' || a.type === 'multi')
    body += `<fieldset class="kin-choices"><legend>${a.type === 'multi' ? 'Vælg de relevante svar' : 'Vælg et svar'}</legend>
    ${a.options.map(({ id, label }) => button(a.type === 'select' ? 'set' : 'toggle', label, id, pressed(a.type === 'select' ? ui.answer === id : ui.answer?.includes(id)))).join('')}</fieldset>`;
  if (a.type === 'matching') body += matches(a, ui);
  if (a.type === 'chain') body += chain(a, ui);
  if (a.type === 'reflection')
    body += `<label class="kin-field" for="kin-explanation">Din faglige forklaring</label>
    <textarea id="kin-explanation" data-kin-note="reflection" rows="5" maxlength="16000" spellcheck="true" placeholder="Skriv med egne ord …">${esc(ui.text || '')}</textarea>
    <p class="kin-small">Sammenlign bagefter med den vejledende forklaring. Din tekst bruges til selvevaluering.</p>`;
  const label =
    a.type === 'reflection'
      ? 'Gem og åbn vejledende forklaring'
      : ['explore', 'journal'].includes(a.type)
        ? 'Afslut undersøgelsen'
        : 'Tjek mit svar';
  return story + body + button('submit', label, '', ui.pending ? 'disabled' : '');
}

export function detailFeedback(a, ui) {
  if (!ui.feedback) return '';
  const { correct, message } = ui.feedback;
  const cards = new Map(a.cards || []);
  const relations =
    correct && a.type === 'chain'
      ? `<ul class="kin-relations">${a.edges
          .map(
            ([before, after]) =>
              `<li>${esc(cards.get(before))} <span aria-label="kan føre til">→</span> ${esc(cards.get(after))}</li>`,
          )
          .join('')}</ul>`
      : '';
  return `<aside class="kin-feedback ${correct ? 'passed' : a.critical ? 'urgent' : 'try-again'}" tabindex="-1" id="kin-feedback" aria-live="polite">
    <strong>${correct ? (a.type === 'reflection' ? 'Vejledende faglig forklaring' : 'Faglig forklaring') : a.critical ? 'Reagér akut' : 'Se på din begrundelse'}</strong>
    <p>${esc(message)}</p>
    ${relations}
    ${
      correct && a.checklist
        ? `<ul>${a.checklist.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
    <div class="kin-tools">${button('copy', 'Kopiér egen forklaring')}${button('export', 'Eksportér som tekst')}</div>`
        : ''
    }
  </aside>`;
}

export function incorrectFeedback(a, answer) {
  if (a.critical) return a.feedback;
  if (['select', 'hotspot'].includes(a.type))
    return (
      filteredOptions(a.options, answer)[0]?.why ||
      `Overvej, hvordan dit valg hænger sammen med det fund, opgaven spørger til. ${a.hints?.[0] ?? ''}`
    );
  if (a.type === 'multi')
    return `Se igen på hvert valg, og vurder, om det er relevant i denne situation. ${a.hints?.[0] ?? ''}`;
  if (a.type === 'matching') return `Nogle forbindelser passer endnu ikke. ${a.hints?.[0] ?? ''}`;
  if (a.type === 'chain')
    return `Undersøg, om hvert kort er nødvendigt, og hvilke processer der må komme før andre. ${a.hints?.[0] ?? ''}`;
  return 'Sammenlign din forudsigelse med den viste reaktion, og prøv en ny kombination.';
}
