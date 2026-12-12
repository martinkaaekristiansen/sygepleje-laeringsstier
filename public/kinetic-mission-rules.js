import { grade } from './kinetic-engine.js';
import { labGuides, painStops } from './kinetic-mission-guide.js';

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
  return labGuides[data.scene].every((goal) => labObjectiveDone(goal, { ...answer, results }));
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
  const flow = missionFlow(step, node);
  if (
    ['submit', 'advance', 'examine', 'experiment', 'ack'].includes(action) &&
    (flow.action !== action || flow.missing)
  )
    return node;
  if (action === 'guide' && !node.done && node.help >= 3) {
    const move = guidedMove(step, node);
    return move ? updateMissionNode(step, node, ...move) : node;
  }
  if (action !== 'help' && action !== 'mark') node.issue = undefined;
  switch (action) {
    case 'advance':
      if (flow.part === 'settings') node.labPart = 'prediction';
      if (flow.part === 'chain') {
        const failed = data.edges.find(([a, b]) => node.order.indexOf(a) > node.order.indexOf(b));
        if (failed) node.issue = { type: 'order', cards: failed };
        else node.part = 'basis';
      }
      if (flow.part === 'choice') {
        const valid = data.choices
          ? data.choices.some(({ id, good }) => good && id === node.selected)
          : grade(data, node.selected);
        if (!valid) node.issue = { type: 'choice' };
        else node.part = step.kind === 'review' ? 'note' : 'basis';
      }
      if (node.issue) node.errors = (node.errors || 0) + 1;
      break;
    case 'edit':
      if (step.kind === 'lab') node.labPart = undefined;
      else node.part = undefined;
      break;
    case 'ask':
    case 'inspect':
      node.evidence = add(node.evidence, value);
      node.open = value;
      if (action === 'inspect' && value === flow.target?.id) node.view = undefined;
      break;
    case 'examine':
      node.examined = data.findings.every(({ id }) => node.evidence?.includes(id));
      break;
    case 'view':
      node.view = value;
      node.open = undefined;
      break;
    case 'guide-experiment':
      node.values = value.values;
      node.prediction = value.prediction;
      node.labPart = 'prediction';
      break;
    case 'experiment': {
      const key = experimentKey(data, node.values);
      const result = data.variants[key];
      const goal = flow.goal;
      const correct = result.outcome === node.prediction;
      const reached = goal.keys ? goal.keys.includes(key) : goal.outcomes.includes(result.outcome);
      node.trial = { key, correct, reached, goal: goal.id };
      if (correct && reached) {
        node.results = add(node.results, result.outcome);
        node.trials = add(node.trials, key);
      } else if (!correct) node.errors = (node.errors || 0) + 1;
      break;
    }
    case 'ack':
      node.trial = undefined;
      node.compared = undefined;
      node.prediction = undefined;
      node.labPart = undefined;
      break;
    case 'free':
      node.free = !node.free;
      break;
    case 'lab-action': {
      const id = value.split('/')[0];
      if (!node.free && (flow.part !== 'comparison' || flow.goal.id !== id)) return { ...previous };
      if (!data.actions.some((action) => action.id === id)) return { ...previous };
      node.actions = add(node.actions, id);
      if (!node.free) node.values = flow.goal.values;
      if (id === 'bevaeg') {
        node.bent = !node.bent;
        node.moves = add(node.moves, node.bent);
        node.displayAction = id;
      } else node.displayAction = node.displayAction === id ? undefined : id;
      if (!node.free && labObjectiveDone(flow.goal, node)) node.compared = id;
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
      if (flow.part !== 'signal' || Number(value) !== flow.stop) return { ...previous };
      node.visited = add(node.visited, Number(value));
      node.signal = Number(value);
      break;
    case 'signal-guess':
      node.selected = Number(value);
      break;
    case 'guide-order':
      node.order = value;
      break;
    case 'guide-select':
      node.selected = value;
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
      } else {
        node.errors = (node.errors || 0) + 1;
        node.issue = { type: flow.part === 'basis' ? 'basis' : 'answer' };
      }
      return node;
  }
  if (action !== 'help') node.checked = false;
  return node;
}

export const missingFindings = (items, node) =>
  items.filter(({ id }) => !node.evidence?.includes(id));

export function labObjectiveDone(goal, node) {
  if (goal.keys) return goal.keys.some((key) => node.trials?.includes(key));
  if (goal.outcomes) return goal.outcomes.some((id) => node.results?.includes(id));
  if (goal.id === 'bevaeg' && node.moves) return node.moves.length === 2;
  return node.actions?.includes(goal.id);
}

export function labObjective(data, node) {
  const goals = labGuides[data.scene];
  return (
    goals.find(({ id }) => id === (node.trial?.goal || node.compared)) ||
    goals.find((g) => !labObjectiveDone(g, node))
  );
}

const asking = (node) => !node.examined;
const atlasMissing = (data, node) =>
  data.atlas && !node.evidence?.includes(data.atlas.id + '/' + data.atlas.target);
const clearly = (action, label, missing = '') => ({ action, label, missing });

export function missionFlow(step, node) {
  const d = step.data;
  if (node.done) return { part: 'result' };
  switch (step.kind) {
    case 'interview': {
      const remaining = missingFindings(d, node);
      return remaining.length
        ? {
            part: 'talk',
            ...clearly('submit', 'Gå ind i kroppen', remaining[0].ask + ' for at fortsætte.'),
          }
        : { part: 'findings', ...clearly('submit', 'Gå ind i kroppen') };
    }
    case 'atlas': {
      const target = missingFindings(d.findings, node)[0];
      return {
        part: 'atlas',
        target,
        ...clearly(
          'submit',
          'Åbn laboratoriet',
          target ? 'Undersøg ' + target.title.toLocaleLowerCase('da') + ' på billedet.' : '',
        ),
      };
    }
    case 'lab': {
      const goal = labObjective(d, node);
      if (!goal) return { part: 'lab-wrap', ...clearly('submit', 'Følg smerten') };
      if (node.compared === goal.id)
        return { part: 'comparison-result', goal, ...clearly('ack', 'Fortsæt til næste del') };
      if (node.trial?.goal === goal.id)
        return {
          part: 'lab-result',
          goal,
          ...clearly(
            'ack',
            node.trial.correct && node.trial.reached ? 'Fortsæt forsøget' : 'Prøv igen',
          ),
        };
      if (goal.outcomes) {
        if (node.labPart === 'prediction')
          return {
            part: 'prediction',
            goal,
            ...clearly(
              'experiment',
              'Se resultatet',
              !node.prediction ? 'Vælg, hvad du tror, der sker.' : '',
            ),
          };
        return { part: 'settings', goal, ...clearly('advance', 'Vælg din forudsigelse') };
      }
      const label = goal.id === 'bevaeg' && node.bent ? 'Stræk knæet' : goal.label;
      return { part: 'comparison', goal, ...clearly('lab-action', label) };
    }
    case 'signal': {
      const stop = painStops.findIndex((_, i) => !node.visited?.includes(i));
      return stop < 0
        ? {
            part: 'signal-question',
            ...clearly(
              'submit',
              'Tjek dit svar',
              node.selected === undefined ? 'Vælg et sted på signalets vej.' : '',
            ),
          }
        : {
            part: 'signal',
            stop,
            ...clearly(
              'signal',
              [
                'Følg signalet ind i nerven',
                'Fortsæt til rygmarven',
                'Fortsæt til hjernen',
                'Vælg et sted på signalets vej',
              ][stop],
            ),
          };
    }
    case 'chain':
      return node.part === 'basis'
        ? {
            part: 'basis',
            ...clearly(
              'submit',
              'Tjek din forklaring',
              !node.basis ? 'Vælg en oplysning fra samtalen.' : '',
            ),
          }
        : {
            part: 'chain',
            ...clearly(
              'advance',
              'Vælg oplysningen fra samtalen',
              node.order?.length === d.cards.length
                ? ''
                : 'Vælg ' + (node.order?.length ? 'det næste kort.' : 'det første kort.'),
            ),
          };
    case 'plan':
      return node.part === 'basis'
        ? {
            part: 'basis',
            ...clearly(
              'submit',
              'Afprøv min plan',
              !node.basis ? 'Vælg en oplysning for at afprøve planen.' : '',
            ),
          }
        : {
            part: 'choice',
            ...clearly(
              'advance',
              'Fortsæt',
              !node.selected ? 'Vælg en handling for at fortsætte.' : '',
            ),
          };
    case 'review':
      return node.part === 'note'
        ? {
            part: 'note',
            ...clearly(
              'submit',
              d.saveLabel || 'Gem det, du vil følge',
              !node.reason?.trim() ? 'Skriv, hvad du vil følge ved næste kontakt.' : '',
            ),
          }
        : {
            part: 'choice',
            ...clearly('advance', 'Fortsæt', !node.selected ? 'Vælg, hvad du vil gøre nu.' : ''),
          };
    case 'case':
      if (d.critical)
        return {
          part: 'choice',
          ...clearly('submit', 'Handl nu', !node.selected ? 'Vælg en handling med det samme.' : ''),
        };
      if (asking(node))
        return {
          part: 'case-talk',
          ...clearly(
            'examine',
            'Vurdér oplysningerne',
            missingFindings(d.findings, node)[0]?.ask || '',
          ),
        };
      if (atlasMissing(d, node))
        return {
          part: 'case-atlas',
          ...clearly('advance', 'Vurdér fundet', d.atlas.label + ' på billedet.'),
        };
      if (d.type === 'matching') {
        return {
          part: 'matching',
          ...clearly(
            'submit',
            'Tjek koblingerne',
            Object.keys(node.selected || {}).length < d.pairs.length
              ? 'Vælg forklaringen til dette fund.'
              : '',
          ),
        };
      }
      return node.part === 'basis'
        ? {
            part: 'basis',
            ...clearly(
              'submit',
              'Tjek din vurdering',
              !node.basis ? 'Vælg en oplysning, der understøtter din vurdering.' : '',
            ),
          }
        : {
            part: 'choice',
            ...clearly(
              'advance',
              'Vælg din begrundelse',
              (d.type === 'multi' ? !node.selected?.length : !node.selected)
                ? 'Vælg det, du vil undersøge eller gøre.'
                : '',
            ),
          };
    case 'acute':
      return {
        part: 'choice',
        ...clearly('submit', 'Handl nu', !node.selected ? 'Vælg en handling med det samme.' : ''),
      };
    default:
      return { part: 'end' };
  }
}

function chainOrder(data) {
  const cards = [...data.cards];
  const order = [];
  while (cards.length) {
    const index = cards.findIndex(
      ({ id }) => !data.edges.some(([a, b]) => b === id && !order.includes(a)),
    );
    if (index < 0) break;
    order.push(cards.splice(index, 1)[0].id);
  }
  return order;
}

export function guidedMove(step, node) {
  const flow = missionFlow(step, node);
  const d = step.data;
  switch (flow.part) {
    case 'talk':
      return ['ask', missingFindings(d, node)[0].id];
    case 'atlas':
      return flow.target && ['inspect', flow.target.id];
    case 'case-talk': {
      const next = missingFindings(d.findings, node)[0];
      return next && ['ask', next.id];
    }
    case 'case-atlas':
      return ['inspect', d.atlas.id + '/' + d.atlas.target];
    case 'settings':
    case 'prediction': {
      const { outcomes, keys } = flow.goal;
      const [key, state] = Object.entries(d.variants).find(([key, result]) =>
        keys ? keys.includes(key) : outcomes.includes(result.outcome),
      );
      return ['guide-experiment', { values: [...key].map(Number), prediction: state.outcome }];
    }
    case 'comparison':
      return ['lab-action', flow.goal.id];
    case 'signal':
      return ['signal', String(flow.stop)];
    case 'signal-question':
      return ['signal-guess', String(d.target)];
    case 'chain':
      return ['guide-order', chainOrder(d)];
    case 'basis':
      return ['basis', d.evidence || d.relevant[0]];
    case 'note':
      return [
        'reason',
        'Jeg vil følge ændringen fra første møde og aftale opfølgningen med patienten.',
      ];
    case 'matching': {
      const fix = d.pairs.find(([key, target]) => node.selected?.[key] !== target);
      return fix && ['match', fix];
    }
    case 'choice':
      return d.choices
        ? ['select', d.choices.find(({ good }) => good).id]
        : d.type === 'multi'
          ? ['guide-select', d.options.filter(({ correct }) => correct).map(({ id }) => id)]
          : ['select', d.options.find(({ correct }) => correct).id];
    default:
      return undefined;
  }
}
