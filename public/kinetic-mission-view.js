import { esc } from './ui.js';
import { atlasFrame, atlasPoints, illustration, sceneInfo } from './kinetic-anatomy.js';
import { artURL, mechanismPlate, patientIllustration } from './kinetic-art.js';
import { SOURCES } from './kinetic-content.js';
import { phaseNames } from './kinetic-mission-data.js';
import {
  experimentKey,
  guidedMove,
  missionFlow,
  missingFindings,
} from './kinetic-mission-rules.js';
import { labGuides, painStops, painTasks } from './kinetic-mission-guide.js';

const has = (list, id) => list?.includes(id) || false;
const press = (value) => `aria-pressed="${Boolean(value)}"`;
const act = (event, text, value = '', extra = '') =>
  `<button type="button" class="km-minor" data-kin="m-${event}" data-value="${esc(value)}" ${extra}>${esc(text)}</button>`;
const text = (value, style = '') => (value ? `<p class="${style}">${esc(value)}</p>` : '');
const quote = (speaker, copy) =>
  copy ? `<blockquote><strong>${esc(speaker)}</strong><p>»${esc(copy)}«</p></blockquote>` : '';
const detail = (title, body, key = '') =>
  body
    ? `<details class="km-detail" data-km-details="${esc(key || title)}"><summary>${esc(title)}</summary>${body}</details>`
    : '';
const list = (items) => `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
const feedback = (copy, urgent = false, id = 'km-message') =>
  copy
    ? `<aside class="km-feedback${urgent ? ' km-urgent' : ''}" id="${id}" tabindex="-1" role="${urgent ? 'alert' : 'status'}">${text(copy)}</aside>`
    : '';
const asset = (file) =>
  file.startsWith('atlas:') ? 'kinetic-atlas-' + file.slice(6) : 'kinetic-proces-' + file;
const image = (file) =>
  `<img alt="" decoding="async" src="${artURL(asset(file))}" width="156" height="115">`;

function options(action, label, rows, value, multiple = false) {
  return `<fieldset class="km-options"><legend class="km-sr">${esc(label)}</legend>
    ${rows
      .map(
        ([id, name]) => `<label class="km-option">
      <input type="${multiple ? 'checkbox' : 'radio'}" name="km-${action}" data-km-choice="${action}" value="${esc(id)}" ${(multiple ? has(value, id) : value === id) ? 'checked' : ''}>
      <span>${esc(name)}</span>
    </label>`,
      )
      .join('')}</fieldset>`;
}

function interview(patient, spec, node, complete) {
  const gathered = spec.questions.filter(({ id }) => has(node.evidence, id));
  const open = gathered.find(({ id }) => id === node.open);
  return `${open ? `<div class="km-turn" tabindex="-1">${text(open.ask, 'km-reply-to')}${quote(patient, open.reply)}</div>` : quote(patient, spec.opening)}
    ${
      complete
        ? `<h3>Det ved du nu</h3>${list(gathered.map(({ title }) => title))}`
        : `<div class="km-question-list">${missingFindings(spec.questions, node)
            .map(({ id, ask }) => act('ask', ask, id))
            .join('')}</div>
    ${gathered.length ? detail('Se det, du allerede har hørt', list(gathered.map(({ title }) => title)), 'interview') : ''}`
    }`;
}

function placePins(points, frame) {
  // Leave room around the markers at 320 px. Connect offset labels to the anatomy.
  const width = 270;
  const height = (width * frame.height) / frame.width;
  const directions = [
    0,
    Math.PI,
    Math.PI / 2,
    -Math.PI / 2,
    Math.PI / 4,
    -Math.PI / 4,
    (3 * Math.PI) / 4,
    (-3 * Math.PI) / 4,
  ];
  const positions = [];
  for (const point of points) {
    const x = (point.x - frame.x) / frame.width;
    const y = (point.y - frame.y) / frame.height;
    const candidates = [0, 24, 46, 68].flatMap((radius) =>
      directions.map((angle) => ({
        left: Math.max(22, Math.min(width - 22, x * width + radius * Math.cos(angle))),
        top: Math.max(22, Math.min(height - 22, y * height + radius * Math.sin(angle))),
      })),
    );
    const location =
      candidates.find(({ left, top }) =>
        positions.every(
          (pin) =>
            Math.hypot(left - (pin.left * width) / 100, top - (pin.top * height) / 100) >= 45,
        ),
      ) || candidates[0];
    positions.push({
      ...point,
      x: x * 100,
      y: y * 100,
      left: (location.left * 100) / width,
      top: (location.top * 100) / height,
    });
  }
  return positions;
}

function annotatedPlate(view, node, findings) {
  const configuration = view.options;
  const frame = atlasFrame(configuration.zoom);
  const points = atlasPoints(view.scene, configuration).filter(
    ({ x, y }) =>
      x >= frame.x && x <= frame.x + frame.width && y >= frame.y && y <= frame.y + frame.height,
  );
  const focused = points.find(({ id }) => node.open === view.id + '/' + id);
  const controls = placePins(points, frame).map(({ id, label, x, y, left, top }, number) => {
    const key = view.id + '/' + id;
    const name = findings.find((item) => item.id === key)?.title || label;
    const found = has(node.evidence, key);
    return { key, name, found, x, y, left, top, number: number + 1 };
  });
  const pins = controls
    .map(
      ({ key, name, found, left, top, number }) =>
        `<button type="button" class="kin-pin km-pin" data-kin="m-inspect" data-value="${esc(key)}" data-km-pin aria-label="${esc(name + (found ? ', undersøgt' : ''))}" style="--x:${left}%;--y:${top}%">${found ? '✓' : number}</button>`,
    )
    .join('');
  const lines = controls.filter(({ x, y, left, top }) => Math.hypot(x - left, y - top) > 0.1);
  const anchors = lines.length
    ? `<svg class="km-anchor-lines" aria-hidden="true" focusable="false" viewBox="0 0 100 100" preserveAspectRatio="none">
    ${lines.map(({ x, y, left, top }) => `<line x1="${x}" y1="${y}" x2="${left}" y2="${top}"/><ellipse cx="${x}" cy="${y}" rx="0.7" ry="0.9"/>`).join('')}</svg>`
    : '';
  return `<div class="km-atlas"><figure>
    <div class="kin-plate" data-km-retain="atlas-${esc(view.id)}">${illustration(view.scene, { ...configuration, selected: focused?.id })}${anchors}${pins}</div>
    <figcaption class="km-atlas-caption">${esc(sceneInfo(view.scene).title)}</figcaption></figure>
    ${detail('Vælg en struktur på en liste', `<div class="km-structures">${controls.map(({ key, name, found }) => act('inspect', name + (found ? ' ✓' : ''), key)).join('')}</div>`, 'atlas-controls')}
  </div>`;
}
function atlas(data, node, target) {
  const [lastView, lastPoint] = (node.open || '').split('/');
  const active =
    data.views.find(({ id }) => id === (node.view || target?.id.split('/')[0] || lastView)) ||
    data.views[0];
  const found = data.findings.find(({ id }) => id === node.open);
  const other = lastView && data.views.find(({ id }) => id === lastView);
  const chosen =
    other && atlasPoints(other.scene, other.options).find(({ id }) => id === lastPoint);
  return `${found || chosen ? feedback('Du fandt ' + (found?.title || chosen.label).toLocaleLowerCase('da') + '. ' + (found?.text || chosen.detail)) : ''}
    ${annotatedPlate(active, node, data.findings)}
    ${target && target.id.split('/')[0] !== active.id ? act('view', 'Vis udsnittet til opgaven', target.id.split('/')[0]) : ''}
    ${detail('Se andre udsnit', `<div class="km-inline">${data.views.map((v) => act('view', v.label, v.id, press(v === active))).join('')}</div>`, 'atlas-views')}`;
}

function plate(scene, config, label) {
  return `<figure>${illustration(scene, config)}<figcaption>${esc(label)}</figcaption></figure>`;
}
export function labFigure(data, node, flow) {
  const trial = flow.part === 'lab-result' ? node.trial : null;
  const showCurrent = node.free || trial || ['lab-wrap', 'comparison-result'].includes(flow.part);
  const key = trial?.key || experimentKey(data, showCurrent ? node.values : flow.goal?.values);
  const variant = data.variants[key];
  const comparison = showCurrent && ['belast', 'sammenlign'].includes(node.displayAction);
  const movement = node.displayAction === 'bevaeg' && (node.free || flow.goal?.id === 'bevaeg');
  const overlay = node.displayAction === 'belast' ? ['belast'] : [];
  const scene = variant.scene || data.scene;
  return `<div class="km-lab-plates${comparison ? ' km-side-by-side' : ''}">
    ${comparison ? plate(scene, { overlays: overlay }, 'Raskt væv') : ''}
    ${
      movement
        ? plate(
            'knae',
            { motion: Boolean(node.bent) },
            node.bent ? 'Raskt knæ, bøjet' : 'Raskt knæ, strakt',
          )
        : plate(
            scene,
            { condition: variant.condition, overlays: [...(variant.overlays || []), ...overlay] },
            trial
              ? 'Efter forsøget'
              : comparison
                ? 'Forandret væv'
                : showCurrent
                  ? 'Det aktuelle udsnit'
                  : 'Før forsøget',
          )
    }
  </div>`;
}
function ranges(data, node) {
  const key = experimentKey(data, node.values);
  return data.controls
    .map(({ label, terms, values }, i) => {
      const value = Number(key[i]);
      return `<label class="km-range"><span>${esc(label)} ${terms ? `<small>${esc(terms)}</small>` : ''}</span>
    <input type="range" min="0" max="${values.length - 1}" step="1" value="${value}" data-km-range="${i}" aria-valuetext="${esc(values[value])}">
    <output data-km-output="${i}">${esc(values[value])}</output></label>`;
    })
    .join('');
}
function lab(data, node, flow) {
  const key = experimentKey(data, node.values);
  let controls = '';
  if (node.free) {
    controls =
      ranges(data, node) +
      `<div class="km-inline">${data.actions.map(({ id, label }) => act('lab-action', label, id, press(node.displayAction === id))).join('')}</div>`;
  } else if (flow.part === 'settings') {
    controls = ranges(data, node);
  } else if (flow.part === 'prediction') {
    controls = `<dl class="km-settings">${data.controls.map(({ label, values }, i) => `<div><dt>${esc(label)}</dt><dd>${esc(values[Number(key[i])])}</dd></div>`).join('')}</dl>
    ${options('predict', 'Hvad tror du, der sker?', data.hypotheses, node.prediction)}${act('edit', 'Ændr indstillingen')}`;
  } else if (flow.part === 'lab-result') {
    const trial = node.trial;
    const state = data.variants[trial.key];
    controls = feedback(
      (!trial.correct
        ? 'Forudsigelsen passede ikke. '
        : !trial.reached
          ? 'Din forudsigelse passede. Prøv nu at ramme forsøgets mål. '
          : '') + state.text,
    );
  } else if (flow.part === 'comparison-result') {
    controls = feedback(
      flow.goal.id === 'bevaeg'
        ? 'Ledfladerne flytter sig, når knæet bøjes og strækkes. Begge bevægelser er almindelige for et raskt knæ.'
        : flow.goal.instruction,
    );
  } else if (flow.part === 'lab-wrap') {
    controls = feedback(data.finding);
  }
  return `<div class="km-lab"><div data-km-lab-figure>${labFigure(data, node, flow)}</div>${controls ? `<div class="km-lab-controls">${controls}</div>` : ''}</div>`;
}

const pathway = [
  'Frie nerveender reagerer, når vævet bliver påvirket. De kaldes nociceptorer.',
  'Signaler kører mod rygmarven. Tynde Aδ-fibre leder typisk hurtigere end C-fibre.',
  'I rygmarvens baghorn kan signalet forstærkes eller dæmpes. Det kaldes modulation.',
  'Hjernen bearbejder signalet sammen med blandt andet erfaring og tryghed. Det påvirker, hvordan smerte føles.',
];
function signal(data, node, flow) {
  if (flow.part === 'signal-question')
    return (
      options(
        'signal-guess',
        data.prompt,
        (data.stops || painStops).map((name, i) => [String(i), name]),
        String(node.selected ?? ''),
      ) + detail('Se hele signalets vej igen', list(data.notes || pathway), 'signal-map')
    );
  const index = flow.stop;
  return `<div class="km-lab km-signal">${mechanismPlate('smerte', index)}${text((data.notes || pathway)[index], 'km-signal-copy')}</div>`;
}

function chain(data, node, edit = true) {
  const bank = new Map(data.cards.map((card) => [card.id, card]));
  const order = (node.order || []).filter((id) => bank.has(id));
  return `<div class="km-chain" aria-label="Årsag og virkning">
    ${order.length ? `<ol aria-label="Din forklaring">${order.map((id) => `<li>${image(bank.get(id).art)}<span>${esc(bank.get(id).text)}</span></li>`).join('')}</ol>${edit ? act('undo', 'Tag sidste kort tilbage') : ''}` : ''}
    ${
      edit
        ? `<div class="km-card-options" role="group" aria-label="Vælg næste kort">${data.cards
            .filter(({ id }) => !order.includes(id))
            .map(
              ({ id, art, text }) =>
                `<button type="button" class="km-card-choice" data-kin="m-add" data-value="${esc(id)}">${image(art)}<span>${esc(text)}</span></button>`,
            )
            .join('')}</div>`
        : ''
    }
  </div>`;
}

const choiceRows = (d) => (d.choices || d.options).map(({ id, label }) => [id, label]);
const evidenceRows = (items) => items.map(({ id, title }) => [id, title]);
const labelFor = (data, node) => data.choices?.find(({ id }) => id === node.selected)?.label;
function rationale(data, node, evidence, kind) {
  const chosen = data.choices
    ? labelFor(data, node)
    : data.options
        ?.filter(({ id }) =>
          Array.isArray(node.selected) ? node.selected.includes(id) : node.selected === id,
        )
        .map(({ label }) => label)
        .join(' · ');
  return `${kind === 'chain' ? chain(data, node, false) : text(chosen, 'km-selection-summary')}${options('basis', 'Vælg én oplysning fra samtalen', evidenceRows(evidence), node.basis)}
  ${act('edit', kind === 'chain' ? 'Ændr din forklaring' : 'Ændr dit valg')}`;
}
function caseTalk(data, node) {
  const open = data.findings.find(({ id }) => id === node.open);
  return `${open ? `<div class="km-turn" tabindex="-1">${text(open.ask, 'km-reply-to')}${feedback(open.text, false, 'km-fact')}</div>` : ''}
    <div class="km-question-list">${missingFindings(data.findings, node)
      .map(({ id, ask }) => act('ask', ask, id))
      .join('')}</div>
    ${node.evidence?.length ? detail('Se patientens oplysninger', list(data.findings.filter(({ id }) => has(node.evidence, id)).map(({ text }) => text)), 'case-facts') : ''}`;
}
function matching(data, node) {
  const row = node.issue
    ? data.pairs.findIndex(([key, target]) => node.selected?.[key] !== target)
    : data.pairs.findIndex(([key]) => !node.selected?.[key]);
  const built = Object.entries(node.selected || {}).map(([key, target]) => key + ' → ' + target);
  return `${
    row >= 0
      ? `<h3>${esc(data.pairs[row][0])}</h3>${options(
          'match',
          'Kobl fundet til en forklaring',
          data.pairs.map(([, target], i) => [`${row}/${i}`, target]),
          undefined,
        )}`
      : list(built)
  }
    ${built.length && row >= 0 ? detail('Se dine koblinger', list(built), 'pairs') : ''}
    ${built.length ? act('undo-match', 'Tag sidste kobling tilbage') : ''}`;
}

function feedbackText(step, node) {
  const d = step.data;
  const issue = node.issue;
  if (!issue) return '';
  if (d.critical) return d.choices?.find(({ id }) => id === node.selected)?.response || d.feedback;
  if (issue.type === 'choice')
    return (
      d.choices?.find(({ id }) => id === node.selected)?.response ||
      'Se på de oplysninger, der ændrer, hvad du bør gøre. Vælg en anden handling.'
    );
  if (issue.type === 'basis')
    return step.kind === 'chain'
      ? 'Din rækkefølge passer. Vælg den oplysning fra patienten, som kæden forklarer.'
      : d.basisRetry ||
          'Dit valg af handling passer. Vælg den oplysning fra patienten, der er mest relevant for handlingen.';
  if (issue.type === 'order') {
    const [before, after] = issue.cards.map((id) => d.cards.find((card) => card.id === id).text);
    return `Se på rækkefølgen. »${before}« skal komme før »${after}«. Tag kort tilbage, og prøv igen.`;
  }
  if (step.kind === 'signal')
    return (
      d.retry || 'Vælg et andet sted på signalets vej. Se de fire steder igen, hvis du er i tvivl.'
    );
  if (d.pairs) {
    const wrong = d.pairs.find(([key, target]) => node.selected?.[key] !== target);
    return 'De andre koblinger bliver stående. Se igen på dette fund: ' + wrong?.[0] + '.';
  }
  return 'Se på patientens oplysninger, og prøv igen.';
}

export function contextInformation(step, spec) {
  const d = step.data;
  const depth =
    d?.detail ||
    (step.kind === 'signal'
      ? 'Ved perifer sensibilisering kan stoffer fra skadet væv gøre nerveender mere følsomme. Ved central sensibilisering kan nerveceller i centralnervesystemet reagere stærkere.'
      : '');
  const information = step.kind === 'review' ? spec?.plan.information : d?.information;
  const sourceIds = spec?.sources || d?.sources || [];
  return (
    text(information) +
    text(depth) +
    (sourceIds.length
      ? `<h3>Kilder</h3><ul>${sourceIds
          .map((id) => {
            const [name, url] = SOURCES[id];
            return `<li>${url ? `<a href="${esc(url)}">${esc(name)}</a>` : esc(name)}</li>`;
          })
          .join('')}</ul>`
      : '')
  );
}
function help(step, node) {
  if (!node.help || node.done || node.free) return '';
  const flow = missionFlow(step, node);
  const move = guidedMove(step, node);
  let tip = step.data.hints?.[node.help - 1];
  if (!tip) {
    if (flow.target)
      tip = node.help === 1 ? 'Se efter formen og placeringen i udsnittet.' : flow.target.text;
    else if (flow.part === 'settings' || flow.part === 'prediction')
      tip = 'Overvej, hvilke væv eller processer der ændres, når du flytter skyderne.';
    else if (node.help >= 2 && step.data.choices)
      tip = step.data.choices.find(({ good }) => good)?.response;
    else
      tip =
        step.data.feedback ||
        'Tænk på, hvordan patientens symptomer hænger sammen med det, du ser.';
  }
  return `<aside class="kin-hint" id="kin-hint" role="status" tabindex="-1"><strong>Faglig hjælp ${node.help} af 3</strong>${text(tip)}${node.help === 3 && move ? act('guide', 'Se løsningen på dette trin') : ''}</aside>`;
}

function result(step, node, spec) {
  const d = step.data;
  const consequence =
    d.choices?.find(({ id }) => id === node.selected)?.response ||
    d.feedback ||
    (step.kind === 'lab' ? spec?.lab.finding : '');
  return `${text(consequence, 'km-result-copy')}${d.resultQuote ? quote(d.resultQuote[0], d.resultQuote[1]) : ''}
  ${d.resultReason ? feedback(d.resultReason, false, 'km-result-reason') : ''}
  ${d.critical ? `<div class="km-acute-atlas">${illustration('cauda', { condition: 2, overlays: ['inflammation'] })}${text('Nerver til blandt andet blære og skridt ligger tæt sammen under rygmarven og kan være påvirket.')}</div>` : ''}`;
}
function assignment(step, node, spec, patient, flow) {
  const d = step.data;
  switch (flow.part) {
    case 'talk':
      return [
        'Tal med ' + patient,
        'Stil et spørgsmål. Læs svaret, før du spørger videre.',
        spec.story,
      ];
    case 'findings':
      return ['Se, hvad patienten har fortalt', ''];
    case 'atlas':
      return [
        flow.target ? 'Find ' + flow.target.title.toLocaleLowerCase('da') : 'Se dine fund',
        flow.target ? 'Tryk på en markering på billedet.' : '',
        `Du har fundet ${d.findings.length - missingFindings(d.findings, node).length} af ${d.findings.length} strukturer.`,
      ];
    case 'settings':
    case 'comparison':
      return [flow.goal.title, flow.goal.instruction];
    case 'prediction':
      return ['Hvad tror du, der sker?', 'Vælg én forudsigelse.'];
    case 'lab-result':
    case 'comparison-result':
      return ['Se resultatet', flow.goal.title];
    case 'lab-wrap':
      return ['Forklar det, du så', 'Se, hvordan forsøget hænger sammen med patientens symptomer.'];
    case 'signal':
      return [painTasks[flow.stop], ''];
    case 'signal-question':
      return [d.assessment || d.question, 'Vælg et sted på signalets vej.'];
    case 'chain':
      return [
        node.order?.length === d.cards.length
          ? 'Se din rækkefølge'
          : node.order?.length
            ? 'Hvad kan det føre til?'
            : 'Hvad sker der først?',
        d.title,
      ];
    case 'basis':
      return [
        'Hvorfor har du valgt det?',
        spec
          ? `Vælg den oplysning fra ${patient}, der er vigtigst for din beslutning.`
          : 'Vælg den oplysning, der bedst forklarer din vurdering.',
      ];
    case 'note':
      return ['Hvad vil du følge op på?', d.note];
    case 'case-talk':
      return [d.title, 'Find det, du har brug for at vide.', d.lead];
    case 'case-atlas':
      return [d.atlas.label, 'Tryk på en markering på billedet.'];
    case 'matching':
      return ['Forbind fundet med en forklaring', 'Vælg én forklaring til det viste fund.'];
    case 'choice':
      return d.critical
        ? [d.title, 'Vælg, hvad du gør først.', step.kind === 'case' ? d.lead : d.question]
        : [
            d.opening ? 'Hvad vil du gøre?' : d.title,
            'Vælg ' +
              (d.type === 'multi' ? 'de handlinger eller fund, der er relevante.' : 'én handling.'),
            d.opening ? '' : step.kind === 'case' ? d.prompt : d.question,
          ];
    default:
      return ['Se, hvad der sker', ''];
  }
}
function workingArea(step, node, spec, patient, flow, evidence) {
  const d = step.data;
  if (node.free && step.kind === 'lab') return lab(d, node, flow);
  if (node.done) return result(step, node, spec);
  if (step.kind === 'lab') return lab(d, node, flow);
  if (step.kind === 'signal') return signal(d, node, flow);
  switch (flow.part) {
    case 'talk':
    case 'findings':
      return interview(patient, spec, node, flow.part === 'findings');
    case 'atlas':
      return atlas(d, node, flow.target);
    case 'chain':
      return chain(d, node);
    case 'basis':
      return rationale(d, node, evidence, step.kind);
    case 'case-talk':
      return caseTalk(d, node);
    case 'case-atlas':
      return annotatedPlate(d.atlas, node, []);
    case 'matching':
      return matching(d, node);
    case 'note':
      return `${text(labelFor(d, node), 'km-selection-summary')}
        <label class="km-sr" for="km-reason">${esc(d.note)}</label>
        <textarea id="km-reason" rows="3" maxlength="16000" data-km-reason>${esc(node.reason || '')}</textarea>
        ${act('edit', 'Ændr din handling')}`;
    case 'choice': {
      const multiple = d.type === 'multi';
      return options(
        multiple ? 'toggle' : 'select',
        'Vælg en handling',
        choiceRows(d),
        node.selected,
        multiple,
      );
    }
    default:
      return '';
  }
}
function nextLabel(next) {
  return (
    {
      review: 'Fortsæt til næste situation',
      acute: 'Se den nye besked',
      end: 'Se din afslutning',
      case: 'Fortsæt til næste patient',
      chain: 'Saml din forklaring',
      plan: 'Vælg plejen',
    }[next?.kind] || 'Fortsæt'
  );
}

export function missionPage({ mod, spec, step, steps, mission, node, route, practice }) {
  const data = step.data;
  const index = steps.indexOf(step);
  const next = steps[index + 1];
  const patient = mod.patient.split(',')[0];
  const phase = phaseNames[step.phase];
  const evidence = spec
    ? spec.questions.filter(({ id }) => has(mission?.nodes?.['mission-samtale']?.evidence, id))
    : data?.findings?.filter(({ id }) => has(node.evidence, id)) || [];
  const flow = missionFlow(step, node);
  const progress = spec
    ? `<span>Delmission ${step.phase + 1} af 4 · ${esc(phase)}</span><progress aria-label="Gennemførte delmissioner" max="4" value="${phaseNames.filter((_, i) => steps.filter((s) => s.phase === i && s.kind !== 'end').every((s) => mission?.nodes?.[s.id]?.done)).length}"></progress>`
    : `<span>${step.kind === 'end' ? 'Udfordringen er gennemført' : `Patient ${index + 1} af ${steps.length - 1}`}</span>`;
  const header = `<div class="km-patient-head">${spec ? patientIllustration(mod.image, mod.patient) : ''}<div>
    <h1 id="lesson-heading" tabindex="-1">${esc(spec ? patient : mod.mission)}</h1>
    <div class="km-progress-line">${progress}${practice ? ' · Repetition' : ''}</div>
  </div></div>`;
  if (step.kind === 'end') {
    const priorPlan = spec?.plan.choices.find(
      ({ id }) => mission?.nodes?.['mission-plan']?.selected === id,
    );
    const reason = mission?.nodes?.['mission-opfoelgning']?.reason;
    const usedHelp = steps.some(({ id }) => mission?.nodes?.[id]?.help);
    return `${header}<article class="kin-workspace km-workspace" data-mission-step="${esc(step.id)}" data-km-part="end">
    <h2 tabindex="-1" id="kin-task-title">${spec ? 'Din mission med ' + esc(patient) + ' er afsluttet' : 'Din kliniske udfordring er afsluttet'}</h2>
    ${text(spec?.end.result || 'Du har brugt patienternes oplysninger til at forklare symptomer, prioritere plejen og reagere på faresignaler.')}
    ${quote(patient, spec?.end.quote)}${text(spec?.lab.finding)}
    ${detail('Se dine fund og aftaler', list([...evidence.map(({ title }) => title), priorPlan?.label, reason].filter(Boolean)))}
    ${text(spec?.end.practice)}${usedHelp ? `<p><a href="${route('oversigt', 'repetition')}">Øv trinene, hvor du brugte hjælp</a></p>` : ''}
    <div class="km-footer"><a class="primary" href="${route()}">Tilbage til patienterne</a></div></article>`;
  }
  const [title, instruction, situation] = assignment(step, node, spec, patient, flow);
  const labStep = step.kind === 'lab';
  const goals = labStep ? labGuides[data.scene] : [];
  const counter =
    flow.goal && !node.free
      ? 'Eksperiment ' + (goals.indexOf(flow.goal) + 1) + ' af ' + goals.length
      : '';
  const view = workingArea(step, node, spec, patient, flow, evidence);
  const selectedSituation =
    flow.part === 'choice' && data.opening
      ? quote(patient, data.opening)
      : step.kind === 'review' && flow.part === 'choice'
        ? text(
            spec.plan.choices.find(({ id }) => id === mission?.nodes?.['mission-plan']?.selected)
              ?.response,
            'km-situation',
          ) + text(situation, 'km-situation')
        : text(situation, 'km-situation');
  const nextAction =
    node.done && !node.free
      ? `<a class="primary" href="${practice ? route('oversigt', 'repetition') : route(mod.id, next.id)}">${practice ? 'Tilbage til repetition' : nextLabel(next)} <span aria-hidden="true">→</span></a>`
      : `<button type="button" class="primary" data-kin="m-${node.free ? 'free' : flow.action}" data-value="${flow.part === 'signal' ? flow.stop : flow.part === 'comparison' ? flow.goal.id : ''}" aria-describedby="km-next-note">${esc(node.free ? 'Tilbage til forsøget' : flow.label)}</button>`;
  return `${header}<article class="kin-workspace km-workspace" data-mission-step="${esc(step.id)}" data-km-part="${flow.part}">
  <header>${text(counter || (step.kind === 'plan' ? data.title : ''), 'km-step-caption')}<h2 tabindex="-1" id="kin-task-title">${esc(node.free && labStep ? 'Udforsk modellen' : title)}</h2>
  ${selectedSituation}${text(node.free ? 'Flyt skyderne, og prøv de forskellige udsnit.' : instruction, 'km-instruction')}</header>
  ${data.critical && !node.done ? feedback(data.alert, true, 'km-alert') : ''}
  <div class="km-work">${view}</div>
  ${feedback(feedbackText(step, node), Boolean(data.critical || (data.basisRetry && node.issue?.type === 'choice')))}
  ${help(step, node)}
  <div class="km-actions">
    <p id="km-next-note" class="km-next-note" role="status" tabindex="-1">${!node.done && !node.free ? esc(flow.missing || '') : ''}</p>
    <div class="km-footer">${nextAction}${!node.done && !node.free && (node.help || 0) < 3 ? act('help', 'Få faglig hjælp') : ''}</div>
    <div class="km-secondary">
      ${index > 0 && !practice ? `<a href="${route(mod.id, steps[index - 1].id)}">← Forrige opgave</a>` : ''}
      ${step.kind === 'lab' && !node.free && (flow.part === 'lab-wrap' || node.done) ? act('free', 'Udforsk modellen frit') : ''}
      ${node.done && (data.detail || data.information) ? '<button class="km-minor" type="button" data-kin="mission-context">Læs den faglige forklaring</button>' : ''}
    </div>
  </div></article>`;
}
