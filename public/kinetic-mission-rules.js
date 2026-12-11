import { grade } from './kinetic-engine.js';

export const missionPrefix = 'mission-';
export const practicePrefix = 'mission-oev-';
const unit = (id, phase, kind, data) => ({ id: missionPrefix + id, phase, kind, data });

export function missionSteps(spec, stages, cases = []) {
  if (!spec)
    return [...cases.map((data) => unit(data.id, 0, 'case', data)), unit('slut', 0, 'end')];
  const steps = stages.map(([id, phase, kind]) =>
    unit(id, phase, kind, kind === 'interview' ? spec.questions : spec[kind]),
  );
  if (spec.acute) steps.push(unit('akut', 3, 'acute', spec.acute));
  return [...steps, unit('slut', 3, 'end', spec.end)];
}

export function missionNext(steps, state, requested) {
  const last = steps.length - 1;
  const first = steps.findIndex(({ id }, index) => index < last && !state?.nodes?.[id]?.done);
  const limit = first < 0 ? last : first;
  const index = steps.findIndex(({ id }) => id === requested);
  return steps[index < 0 ? limit : Math.min(index, limit)];
}

export function experimentKey(data, values) {
  return data.controls
    .map(({ values: settings }, i) => {
      const value = Number(values?.[i]);
      return Number.isInteger(value) && value >= 0 && value < settings.length ? value : 0;
    })
    .join('');
}

export function testExperiment(data, answer, results) {
  return (
    data.experiments.every((group) => group.some((id) => results?.includes(id))) &&
    (data.requiredActions || []).every((id) => answer?.actions?.includes(id))
  );
}

export function checkMissionStep(step, node) {
  const data = step.data;
  const evidence = node.evidence || [];
  if (step.kind === 'interview') return data.every(({ id }) => evidence.includes(id));
  if (step.kind === 'atlas') return data.findings.every(({ id }) => evidence.includes(id));
  if (step.kind === 'lab') return testExperiment(data, node, node.results);
  if (step.kind === 'signal')
    return (node.visited || []).length === 4 && node.selected === data.target;
  if (step.kind === 'chain') {
    return (
      node.basis === data.evidence &&
      grade(
        { type: 'chain', required: data.cards.map(({ id }) => id), edges: data.edges },
        node.order,
      )
    );
  }
  if (step.kind === 'plan')
    return (
      node.basis === data.evidence &&
      data.choices.some(({ id, good }) => good && id === node.selected)
    );
  if (step.kind === 'review')
    return (
      Boolean(node.reason?.trim()) &&
      data.choices.some(({ id, good }) => good && id === node.selected)
    );
  if (step.kind === 'acute')
    return data.choices.some(({ id, good }) => good && id === node.selected);
  if (step.kind === 'case') {
    if (!data.critical && !data.findings.every(({ id }) => evidence.includes(id))) return false;
    if (data.atlas && !evidence.includes(data.atlas.id + '/' + data.atlas.target)) return false;
    if (data.type !== 'matching' && !data.critical && !data.relevant.includes(node.basis))
      return false;
    return grade(data, node.selected);
  }
  return false;
}

const add = (list, value) => (list?.includes(value) ? list : [...(list || []), value]);
export function updateMissionNode(step, previous, action, value) {
  const node = { ...previous };
  const data = step.data;
  switch (action) {
    case 'ask':
    case 'inspect':
      node.evidence = add(node.evidence, value);
      node.open = value;
      break;
    case 'examine':
      node.examined = data.findings.every(({ id }) => node.evidence?.includes(id));
      break;
    case 'view':
      node.view = value;
      node.open = undefined;
      break;
    case 'experiment': {
      const key = experimentKey(data, node.values);
      const result = data.variants[key];
      node.trial = { key, correct: result.outcome === node.prediction };
      if (node.trial.correct) node.results = add(node.results, result.outcome);
      else node.errors = (node.errors || 0) + 1;
      break;
    }
    case 'lab-action': {
      const [id, settings] = value.split('/');
      if (id === 'belast' && data.variants[settings]?.outcome !== 'tab') break;
      node.actions = add(node.actions, id);
      if (id === 'bevaeg') {
        node.bent = !node.bent;
        node.displayAction = id;
      } else node.displayAction = node.displayAction === id ? undefined : id;
      break;
    }
    case 'range':
      if (
        node.displayAction === 'bevaeg' ||
        (node.displayAction === 'belast' &&
          data.variants[experimentKey(data, value)]?.outcome !== 'tab')
      )
        node.displayAction = undefined;
      node.values = value;
      node.trial = undefined;
      node.prediction = undefined;
      break;
    case 'signal':
      node.visited = add(node.visited, Number(value));
      node.signal = Number(value);
      break;
    case 'signal-guess':
      node.selected = node.signal || 0;
      break;
    case 'basis':
      node.basis = value;
      break;
    case 'add':
      node.order = add(node.order, value);
      break;
    case 'undo':
      node.order = (node.order || []).slice(0, -1);
      break;
    case 'select':
      node.selected = value;
      break;
    case 'toggle':
      node.selected = node.selected?.includes(value)
        ? node.selected.filter((id) => id !== value)
        : add(node.selected, value);
      break;
    case 'undo-match': {
      const pairs = Object.entries(node.selected || {}).slice(0, -1);
      node.selected = Object.fromEntries(pairs);
      break;
    }
    case 'match':
      node.selected = { ...node.selected, [value[0]]: value[1] };
      break;
    case 'reason':
      node.reason = value;
      break;
    case 'predict':
      node.prediction = value;
      break;
    case 'mark':
      node.manual = !node.manual;
      return node;
    case 'help':
      node.help = Math.min(3, (node.help || 0) + 1);
      break;
    case 'submit':
      node.checked = true;
      if (checkMissionStep(step, node)) {
        node.done = true;
        node.method ||= (node.help || 0) > 0 ? 'vejledt' : 'selv';
      } else node.errors = (node.errors || 0) + 1;
      return node;
  }
  if (action !== 'help') node.checked = false;
  return node;
}
