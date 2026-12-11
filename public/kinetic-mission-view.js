import { esc } from './ui.js';
import { atlasFrame, atlasPoints, illustration, sceneInfo } from './kinetic-anatomy.js';
import { artURL, mechanismPlate, patientIllustration } from './kinetic-art.js';
import { SOURCES } from './kinetic-content.js';
import { button } from './kinetic-views.js';
import { phaseNames } from './kinetic-mission-data.js';
import { experimentKey, testExperiment } from './kinetic-mission-rules.js';

const press = (value) => `aria-pressed="${Boolean(value)}"`;
const act = (event, text, value = '', extra = '') => button('m-' + event, text, value, extra);
const detail = (text, label = 'Faglig fordybelse') =>
  text ? `<details class="km-detail"><summary>${label}</summary><p>${esc(text)}</p></details>` : '';
const paragraph = (text, style = '') => (text ? `<p class="${style}">${esc(text)}</p>` : '');
const asset = (file) =>
  file.startsWith('atlas:') ? 'kinetic-atlas-' + file.slice(6) : 'kinetic-proces-' + file;
const image = (file) =>
  `<img alt="" decoding="async" src="${artURL(asset(file))}" width="156" height="115">`;
const selected = (list, id) => list?.includes(id) || false;
const notice = (text, urgent = false, id = 'km-message') =>
  text
    ? `<aside tabindex="-1" id="${id}" class="kin-annotation${urgent ? ' kin-alert' : ''}" role="${urgent ? 'alert' : 'status'}">${esc(text)}</aside>`
    : '';

function interview(mod, spec, node) {
  const replies = spec.questions.filter(({ id }) => selected(node.evidence, id));
  const open = replies.find(({ id }) => id === node.open);
  return `<div class="km-interview">${patientIllustration(mod.image, mod.patient)}<div>
    <blockquote>${esc(open?.reply || spec.opening)}</blockquote>
    <div class="km-choices" role="group" aria-label="Spørg patienten">${spec.questions
      .map(({ id, ask }) =>
        act('ask', ask + (selected(node.evidence, id) ? ' ✓' : ''), id, press(node.open === id)),
      )
      .join('')}</div>
    ${open ? notice('Nyt fund · ' + open.title) : ''}
    </div></div>`;
}

function annotatedPlate(view, node, findings) {
  const options = view.options;
  const points = atlasPoints(view.scene, options).filter(
    ({ id }) => !view.only || view.only.includes(id),
  );
  const ids = points.map(({ id }) => id);
  const focused = points.find(({ id }) => node.open === view.id + '/' + id);
  const frame = atlasFrame(options.zoom);
  const pins = points
    .map(({ id, x, y }, i) => {
      const left = ((x - frame.x) / frame.width) * 100;
      const top = ((y - frame.y) / frame.height) * 100;
      if ([left, top].some((n) => n < 0 || n > 100)) return '';
      return `<span class="kin-pin" data-kin="m-inspect" data-value="${view.id}/${id}" style="--x:${left}%;--y:${top}%" aria-hidden="true" tabindex="-1">${i + 1}</span>`;
    })
    .join('');
  const target = findings.find(({ id }) => id === node.open);
  const explanation = target?.text || focused?.detail;
  return `<div class="km-atlas"><div>
    <div class="kin-plate">${illustration(view.scene, { ...options, selected: focused?.id, markers: ids })}${pins}</div>
    <p class="km-atlas-caption">${esc(sceneInfo(view.scene).title)}</p></div><div class="km-atlas-notes">
    ${focused ? notice((target?.title || focused.label) + ' · ' + explanation) : paragraph('Tryk på et nummer på billedet, eller vælg en struktur her.', 'kin-small')}
    <div class="km-structures" role="group" aria-label="Strukturer i billedet">${points
      .map(({ id, label }, i) => {
        const key = view.id + '/' + id;
        const found = selected(node.evidence, key) && findings.some((entry) => entry.id === key);
        return act(
          'inspect',
          `${i + 1}. ${findings.find((finding) => finding.id === key)?.title || label}${found ? ' ✓' : ''}`,
          key,
          press(key === node.open),
        );
      })
      .join('')}</div></div></div>`;
}

function atlas(data, node) {
  const selectedView = data.views.find(({ id }) => id === node.view) || data.views[0];
  return `<div class="km-inline" role="group" aria-label="Vælg udsnit">${data.views
    .map((v) => act('view', v.label, v.id, press(v === selectedView)))
    .join('')}</div>
    ${annotatedPlate(selectedView, node, data.findings)}`;
}

export function labFigure(data, node, values = node.values) {
  const key = experimentKey(data, values);
  const result = data.variants[key];
  const condition = result.condition;
  const view = result.scene || data.scene;
  const overlays = [
    ...(result.overlays || []),
    ...(node.displayAction === 'belast' ? ['belast'] : []),
  ];
  const resultPlate = illustration(view, { condition, overlays, motion: result.motion });
  const comparison = node.displayAction === 'belast' || node.displayAction === 'sammenlign';
  const movement = node.displayAction === 'bevaeg';
  const trial = node.trial?.key === key ? node.trial : null;
  return `<div class="km-lab-plates${comparison ? ' km-side-by-side' : ''}">
    ${comparison ? `<figure>${illustration(view, { overlays: node.displayAction === 'belast' ? ['belast'] : [] })}<figcaption>Raskt væv</figcaption></figure>` : ''}
    <figure>${movement ? illustration('knae', { motion: Boolean(node.bent) }) : resultPlate}<figcaption>${movement ? (node.bent ? 'Raskt knæ, bøjet' : 'Raskt knæ, strakt') : trial ? 'Efter forsøget' : 'Det aktuelle udsnit'}</figcaption></figure></div>
    ${movement ? paragraph('Bøjning ændrer knæets stilling. Her viser den almindelig bevægelse.', 'kin-small') : ''}
    ${node.displayAction === 'belast' ? paragraph('Samme belastning på begge udsnit. Se, hvor mange forbindelser der kan bære den videre.', 'kin-small') : ''}
    ${trial ? notice(trial.correct ? result.text : 'Sammenlign det, du gættede på, med resultatet. ' + result.text) : ''}`;
}

export function labActions(data, node, values = node.values) {
  const key = experimentKey(data, values);
  return (data.actions || [])
    .map(({ id, label }) => {
      const inactive = id === 'belast' && data.variants[key].outcome !== 'tab';
      return act(
        'lab-action',
        label,
        id + '/' + key,
        `${press(node.displayAction === id)} ${inactive ? 'disabled' : ''}`,
      );
    })
    .join('');
}

function lab(data, node) {
  return `<div class="km-lab"><div data-km-lab-figure>${labFigure(data, node)}</div><div class="km-lab-controls">
    ${data.controls
      .map(({ label, terms, values }, i) => {
        const value = Number(experimentKey(data, node.values)[i]);
        return `<label class="km-range">${esc(label)}${terms ? `<small>${esc(terms)}</small>` : ''}
        <input type="range" min="0" max="${values.length - 1}" step="1" value="${value}" data-km-range="${i}" aria-valuetext="${esc(values[value])}">
        <output data-km-output="${i}">${esc(values[value])}</output>
      </label>`;
      })
      .join('')}
    <div class="km-inline" data-km-lab-actions>${labActions(data, node)}</div>
    <fieldset class="km-choices"><legend>Hvad tror du, ændringen betyder?</legend>
      ${data.hypotheses.map(([id, label]) => act('predict', label, id, press(node.prediction === id))).join('')}
    </fieldset>
    ${(node.results?.length || 0) > 0 ? `<p class="kin-small">Du har vist ${node.results.length} reaktioner. ${testExperiment(data, node, node.results) ? 'Fundet er klar til at tage med.' : 'Afprøv også det, du endnu mangler.'}</p>` : ''}
    </div></div>`;
}

const defaultStops = ['Nerveenden', 'Nervefibrene', 'Rygmarven', 'Hjernen'];
function signal(data, node) {
  const index = node.signal || 0;
  const stops = data.stops || defaultStops;
  const copy = data.notes || [
    'Frie nerveender reagerer, når vævet bliver påvirket. De kaldes nociceptorer.',
    'Signaler kører mod rygmarven. Tynde Aδ-fibre leder typisk hurtigere end C-fibre.',
    'I rygmarvens baghorn kan signalet forstærkes eller dæmpes. Det kaldes modulation.',
    'Hjernen bearbejder signalet sammen med blandt andet erfaring og tryghed. Det påvirker, hvordan smerte føles.',
  ];
  return `<div class="km-lab km-signal"><div>${mechanismPlate('smerte', index)}</div><div>
    <div class="km-inline" role="group" aria-label="Følg signalets vej">${stops
      .map((stop, i) =>
        act(
          'signal',
          stop,
          String(i),
          `${press(i === index && node.visited?.includes(i))} ${i > 0 && !node.visited?.includes(i - 1) ? 'disabled' : ''}`,
        ),
      )
      .join('')}</div>
    ${paragraph(copy[index], 'kin-annotation')}
    ${node.visited?.length === 4 ? act('signal-guess', data.prompt, '', press(node.selected === index)) : paragraph('Start ved nerveenden, og følg signalet videre.', 'kin-small')}
    </div></div>`;
}

function evidencePicker(evidence, node) {
  if (!evidence.length) return '';
  return `<fieldset class="km-choices km-basis"><legend>Hvilket fund støtter dit valg?</legend>${evidence.map(({ id, title }) => act('basis', title, id, press(node.basis === id))).join('')}</fieldset>`;
}
function chain(data, node, evidence) {
  const bank = new Map(data.cards.map((card) => [card.id, card]));
  const order = (node.order || []).filter((id) => bank.has(id));
  return `<div class="km-chain" aria-label="Årsag og virkning"><ol aria-label="Din forklaring">${order.map((id) => `<li>${image(bank.get(id).art)}<span>${esc(bank.get(id).text)}</span></li>`).join('')}</ol>
    ${order.length ? act('undo', 'Tag sidste kort tilbage') : paragraph('Vælg det kort, der kommer først.', 'kin-small')}
    <div class="km-card-options" role="group" aria-label="Kort du kan placere">${data.cards
      .filter(({ id }) => !order.includes(id))
      .map(
        ({ id, art, text }) =>
          `<button type="button" class="kin-control" data-kin="m-add" data-value="${id}">${image(art)}<span>${esc(text)}</span></button>`,
      )
      .join('')}</div></div>
    ${evidencePicker(evidence, node)}`;
}

function decision(data, node, evidence, portrait) {
  return `${portrait || ''}${paragraph(data.information, 'km-notice')}
    <div class="km-choices" role="group" aria-label="Vælg en handling">${data.choices.map(({ id, label }) => act('select', label, id, press(node.selected === id))).join('')}</div>
    ${evidence ? evidencePicker(evidence, node) : ''}`;
}

function caseEvidence(data, node) {
  const open = data.findings.find(({ id }) => id === node.open);
  return `<div class="km-choices" role="group" aria-label="Tal med patienten og læs journalen">${data.findings
    .map(({ id, ask }) =>
      act('ask', ask + (selected(node.evidence, id) ? ' ✓' : ''), id, press(node.open === id)),
    )
    .join('')}</div>
    ${open ? notice(open.text) : ''}`;
}
function challenge(data, node) {
  if (!node.examined && !data.critical) return caseEvidence(data, node);
  const evidence = data.findings.filter(({ id }) => selected(node.evidence, id));
  const record = data.critical
    ? ''
    : `<details class="km-detail"><summary>Dine fund</summary><ul>${evidence.map(({ text }) => `<li>${esc(text)}</li>`).join('')}</ul></details>`;
  if (data.atlas && !node.evidence?.includes(data.atlas.id + '/' + data.atlas.target)) {
    return `${record}<h3>${esc(data.atlas.label)}</h3>${annotatedPlate(data.atlas, node, [])}`;
  }
  if (data.type === 'matching') {
    const count = Object.keys(node.selected || {}).length;
    const pair = data.pairs[count];
    const built = Object.entries(node.selected || {})
      .map(([key, target]) => `<li>${esc(key)} → ${esc(target)}</li>`)
      .join('');
    return `${record}${built ? `<ol class="km-built-matches">${built}</ol>${act('undo-match', 'Tag sidste kobling tilbage')}` : ''}
      ${pair ? `<fieldset class="km-choices"><legend>${esc(pair[0])}</legend>${data.pairs.map(([, target], i) => act('match', target, `${count}/${i}`)).join('')}</fieldset>` : ''}`;
  }
  return `${record}<div class="km-choices" role="group" aria-label="Vælg hvad du gør">${data.options.map(({ id, label }) => act(data.type === 'multi' ? 'toggle' : 'select', label, id, press(data.type === 'multi' ? selected(node.selected, id) : node.selected === id))).join('')}</div>
    ${data.critical ? '' : evidencePicker(evidence, node)}`;
}

function guidance(step, node) {
  const data = step.data;
  const missing = (items) => items.find(({ id }) => !node.evidence?.includes(id));
  if (step.kind === 'interview')
    return missing(data)?.ask || 'Brug det, patienten har fortalt, når du går ind i kroppen.';
  if (step.kind === 'atlas') {
    const find = missing(data.findings);
    if (!find) return 'Du har fundet de strukturer, du skal bruge.';
    const [view, point] = find.id.split('/');
    const entry = data.views.find(({ id }) => id === view);
    const terms = atlasPoints(entry.scene, entry.options).find(({ id }) => id === point);
    return node.help === 1
      ? 'Se efter ' + find.title.toLocaleLowerCase('da') + '.'
      : `Åbn ${entry.label}, og vælg ${terms.label}. ${node.help === 3 ? find.text : ''}`;
  }
  if (step.kind === 'lab') {
    const group = data.experiments.find((ids) => !ids.some((id) => node.results?.includes(id)));
    if (!group) return 'Brug sammenligningen i laboratoriet, før du tager fundet med.';
    const [key, result] = Object.entries(data.variants).find(([, v]) => group.includes(v.outcome));
    const choices = data.controls.map(
      ({ label, values }, i) => `${label.toLowerCase()} – ${values[Number(key[i])].toLowerCase()}`,
    );
    return node.help === 1
      ? 'Prøv at flytte en skyder og se, hvad der ændrer sig.'
      : `Prøv ${choices.join(' og ')}. ${node.help === 3 ? result.text : ''}`;
  }
  if (step.kind === 'signal')
    return node.help === 1
      ? 'Start ved nerveenden, og åbn de fire steder på signalets vej.'
      : `Se på ${(data.stops || defaultStops)[data.target].toLowerCase()}. ${node.help === 3 ? data.feedback : ''}`;
  if (step.kind === 'chain') {
    const first = data.cards.find(({ id }) => !data.edges.some(([, after]) => after === id));
    return node.help === 1
      ? 'Find det kort, som beskriver, hvad der sker allerførst.'
      : `Start med: ${first.text}. ${node.help === 3 ? data.feedback : ''}`;
  }
  if (step.kind === 'case') {
    if (node.help < 3) return data.hints?.[node.help - 1] || data.feedback;
    if (!node.examined && !data.critical)
      return missing(data.findings)?.ask || 'Brug dine fund til at gå videre.';
    if (data.atlas && !node.evidence?.includes(data.atlas.id + '/' + data.atlas.target))
      return data.atlas.label;
    if (data.pairs) {
      const pair = data.pairs[Object.keys(node.selected || {}).length];
      if (pair) return pair.join(' → ');
      return 'Tag en kobling tilbage for at arbejde videre med den. ' + data.feedback;
    }
    return (
      data.options
        .filter(({ correct }) => correct)
        .map(({ label }) => label)
        .join('. ') + '.'
    );
  }
  const good = data.choices?.find(({ good }) => good);
  return node.help === 1
    ? 'Se på patientens vigtigste behov lige nu.'
    : node.help === 2
      ? good?.label
      : good?.response;
}

function nextAction(step, node, href, state) {
  const d = step.data;
  if (node.done)
    return `<a class="primary" href="${href}">${step.kind === 'review' && state.next?.kind === 'acute' ? 'Se den nye besked' : 'Fortsæt'} <span aria-hidden="true">→</span></a>`;
  if (step.kind === 'case' && !node.examined && !d.critical)
    return primary(
      'examine',
      'Brug dine fund',
      !d.findings.every(({ id }) => node.evidence?.includes(id)),
    );
  if (step.kind === 'lab' && !testExperiment(d, node, node.results))
    return primary('experiment', 'Afprøv din idé', !node.prediction);
  const labels = {
    interview: 'Gå ind i kroppen',
    atlas: 'Tag fundene med',
    lab: 'Tag resultatet med',
    signal: 'Brug det i din forklaring',
    chain: 'Tjek din forklaring',
    plan: 'Afprøv din plan',
    review: 'Gem din opfølgning',
    acute: 'Handl nu',
    case: 'Tjek din vurdering',
  };
  const requirements = {
    interview: () => d.every(({ id }) => node.evidence?.includes(id)),
    atlas: () => d.findings.every(({ id }) => node.evidence?.includes(id)),
    lab: () => true,
    chain: () => node.order?.length === d.cards.length && Boolean(node.basis),
    plan: () => Boolean(node.selected && node.basis),
    review: () => Boolean(node.selected && node.reason?.trim()),
    signal: () => node.visited?.length === 4 && node.selected !== undefined,
    case: () =>
      d.type === 'matching'
        ? Object.keys(node.selected || {}).length === d.pairs.length
        : Boolean(node.selected && (d.critical || node.basis)),
    acute: () => Boolean(node.selected),
  };
  const disabled = !requirements[step.kind]();
  return primary('submit', labels[step.kind], disabled);
}

const primary = (event, text, disabled) =>
  `<button type="button" class="kin-control primary" data-kin="m-${event}" data-value="" ${disabled ? 'disabled' : ''}>${esc(text)}</button>`;

export function missionPage({ mod, spec, step, steps, mission, node, route, legacy, practice }) {
  const stage = step.kind;
  const data = step.data;
  const index = steps.indexOf(step);
  const next = steps[index + 1];
  const evidence = (spec?.questions || []).filter(({ id }) =>
    mission?.nodes?.['mission-samtale']?.evidence?.includes(id),
  );
  const patient = mod.patient.split(',')[0];
  const progress = spec
    ? `<ol class="km-progress" aria-label="Dine delmissioner">${phaseNames
        .map((name, i) => {
          const done = steps
            .filter((s) => s.phase === i && s.kind !== 'end')
            .every((s) => mission?.nodes?.[s.id]?.done);
          return `<li ${i === step.phase ? 'aria-current="step"' : ''}><span aria-hidden="true">${done ? '✓' : i + 1}</span><span>${name}</span></li>`;
        })
        .join('')}</ol>`
    : `<p class="km-case-progress">${stage === 'end' ? 'Klinisk udfordring afsluttet' : `Patient ${index + 1} af ${steps.length - 1}`}</p>`;
  const header = `<header class="km-patient-head">${spec ? patientIllustration(mod.image, mod.patient) : ''}<div>
    <p class="kin-kicker">${esc(spec ? mod.patient + ' · ' + mod.name : 'Klinisk udfordring')}</p>
    <h1 id="lesson-heading" tabindex="-1">${esc(mod.mission)}</h1>
    ${paragraph(mod.hook, 'km-purpose')}${practice ? '<p class="kin-kicker">Repetition</p>' : ''}</div></header>${progress}`;
  if (stage === 'end') {
    const helped = steps.filter(({ id }) => mission?.nodes?.[id]?.help > 0).length;
    const reason = mission?.nodes?.['mission-opfoelgning']?.reason;
    const plan = spec?.plan.choices.find(
      ({ id }) => id === mission?.nodes?.['mission-plan']?.selected,
    );
    return `${header}<article class="kin-workspace km-workspace" data-mission-step="${esc(step.id)}"><h2 id="kin-task-title" tabindex="-1">${spec ? 'Din mission med ' + esc(patient) + ' er afsluttet' : 'Din kliniske udfordring er afsluttet'}</h2>
      ${paragraph(spec?.end.result || 'Du har brugt patienternes oplysninger til at forklare deres symptomer og prioritere plejen. Du har også øvet dig i at handle, når oplysningerne er usikre eller tegnene er akutte.')}
      ${spec ? `<blockquote>${esc(spec.end.quote)}</blockquote>` : ''}
      ${evidence.length ? `<details class="km-detail"><summary>Se de fund, du brugte</summary><ul>${evidence.map(({ title }) => `<li>${esc(title)}</li>`).join('')}</ul></details>` : ''}
      ${paragraph(spec?.lab.finding)}${plan ? paragraph('Din plejeplan · ' + plan.label) : ''}${reason ? paragraph('Du vil følge · ' + reason) : ''}
      ${paragraph(spec?.end.practice)}${helped ? `<p>Du brugte hjælp på ${helped} trin. <a href="${route('oversigt', 'repetition')}">Øv trinene igen</a>.</p>` : ''}
      <div class="km-footer"><a class="primary" href="${route()}">Tilbage til patienterne</a></div></article>`;
  }
  const title = stage === 'interview' ? `Tal med ${patient}` : data.title;
  const prompt =
    stage === 'interview'
      ? spec.story
      : stage === 'case'
        ? node.examined && !data.critical
          ? data.prompt
          : data.lead
        : data.question;
  const view =
    stage === 'interview'
      ? interview(mod, spec, node)
      : stage === 'atlas'
        ? atlas(data, node)
        : stage === 'lab'
          ? lab(data, node)
          : stage === 'signal'
            ? signal(data, node)
            : stage === 'chain'
              ? chain(data, node, evidence)
              : stage === 'case'
                ? challenge(data, node)
                : decision(data, node, stage === 'plan' ? evidence : null);
  const outcome = data?.choices?.find(({ id }) => id === node.selected);
  const feedback = node.checked
    ? node.done
      ? data.feedback || outcome?.response || (stage === 'lab' ? spec.lab.finding : '')
      : outcome?.response ||
        (data.critical ? data.feedback : data.retry) ||
        'Se på dine fund, og prøv igen. Du kan også få hjælp.'
    : '';
  const planContext =
    stage === 'review'
      ? spec.plan.choices.find(({ id }) => id === mission?.nodes?.['mission-plan']?.selected)
          ?.response
      : '';
  const note =
    stage === 'review'
      ? `<label class="kin-field km-reason" for="km-reason">${esc(data.note)}</label><textarea id="km-reason" rows="3" maxlength="16000" data-km-reason>${esc(node.reason || '')}</textarea>`
      : '';
  const sourceIds = spec?.sources || data.sources || [];
  const depth =
    data.detail ||
    (stage === 'signal'
      ? 'Ved perifer sensibilisering kan stoffer fra skadet væv sænke nerveendens tærskel. Ved central sensibilisering kan nerveceller i centralnervesystemet reagere stærkere. Smerte afhænger af flere forhold.'
      : '');
  return `${header}<article class="kin-workspace km-workspace" data-mission-step="${esc(step.id)}">
    <header>${spec ? '' : `<p class="km-phase-name">${node.examined || data.critical ? 'Vurdér og handl' : 'Undersøg patienten'}</p>`}<h2 id="kin-task-title" tabindex="-1">${esc(title)}</h2>${paragraph(prompt)}</header>
    ${data.critical ? notice(data.alert, true, 'km-alert') : ''}${paragraph(planContext, 'kin-annotation')}${view}${note}${(stage === 'acute' || (stage === 'case' && data.critical)) && node.done ? `<div class="km-acute-atlas">${illustration('cauda', { condition: 2, overlays: ['inflammation'] })}${paragraph('Flere rødder ligger tæt sammen under rygmarven. Nerverne til blandt andet blære og skridt kan være påvirket.')}</div>` : ''}
    ${feedback ? notice(feedback, Boolean(data.critical && !node.done)) : ''}
    ${node.help ? `<aside class="kin-hint" id="kin-hint" role="status" tabindex="-1"><strong>Hjælp ${node.help} af 3</strong>${paragraph(guidance(step, node))}</aside>` : ''}
    <div class="km-footer">${nextAction(step, node, practice ? route('oversigt', 'repetition') : route(mod.id, next.id), { next: practice ? undefined : next })}
    ${act('help', 'Få hjælp', '', node.help >= 3 ? 'disabled' : '')}</div>
    <div class="km-secondary">${index > 0 && !practice ? `<a href="${route(mod.id, steps[index - 1].id)}">← Tilbage ét trin</a>` : ''}
    ${depth ? detail(depth) : ''}
    ${
      sourceIds.length
        ? `<details class="km-detail"><summary>Kilder</summary><ul>${sourceIds
            .map((id) => {
              const [name, url] = SOURCES[id];
              return `<li>${url ? `<a href="${esc(url)}">${esc(name)}</a>` : esc(name)}</li>`;
            })
            .join('')}</ul></details>`
        : ''
    }
    ${legacy ? `<details class="km-detail"><summary>Gemte data fra det tidligere forløb</summary><p>Dine svar og noter ligger stadig i spillet.</p><a href="${route(mod.id, legacy)}">Genåbn dit faglige trin</a></details>` : ''}</div>
    </article>`;
}
