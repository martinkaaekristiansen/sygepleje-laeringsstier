import { KINETIC_KEY, MODULES, readKinetic } from './kinetic-catalog.js';

export const PHASES = [
  'Mød patienten',
  'Undersøg den raske krop',
  'Gå ind i den syge krop',
  'Forklar patientens symptomer',
  'Forstå behandlingen',
  'Træf kliniske beslutninger',
  'Evaluér og justér',
  'Test din forståelse',
];
export const CATEGORIES = {
  anatomi: 'Anatomi og fysiologi',
  mekanisme: 'Patofysiologi',
  fund: 'Symptomer og kliniske observationer',
  medicin: 'Farmakologi',
  beslutning: 'Klinisk beslutningstagen',
  pleje: 'Sygeplejeinterventioner',
};
export const asObject = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : {};

export function grade(activity, answer) {
  if (activity.type === 'select' || activity.type === 'hotspot')
    return activity.options.some((option) => option.id === answer && option.correct);
  if (activity.type === 'multi') {
    const variants = activity.accept || [
      activity.options.filter((option) => option.correct).map(({ id }) => id),
    ];
    return (
      Array.isArray(answer) &&
      variants.some((set) => answer.length === set.length && set.every((id) => answer.includes(id)))
    );
  }
  if (activity.type === 'matching')
    return activity.pairs.every(([key, target]) => answer?.[key] === target);
  if (activity.type === 'chain') {
    if (
      !Array.isArray(answer) ||
      answer.length !== activity.required.length ||
      new Set(answer).size !== answer.length ||
      !activity.required.every((id) => answer.includes(id))
    )
      return false;
    return activity.edges.every(
      ([before, after]) => answer.indexOf(before) < answer.indexOf(after),
    );
  }
  if (activity.type === 'lab')
    return activity.scenarios.some(
      ({ id, outcome }) => id === answer?.scenario && outcome === answer?.prediction,
    );
  if (activity.type === 'reflection') return typeof answer === 'string' && Boolean(answer.trim());
  return true;
}

export function completedRecords(data, activities) {
  return activities.filter(({ id }) => data?.records?.[id]?.done).length;
}

export function makeAttempt(previous, activity, answer, help, isReview = false) {
  const item = asObject(previous);
  const correct = Boolean(grade(activity, answer));
  const assessed = !['reflection', 'explore', 'journal'].includes(activity.type);
  const attempts = (Number.isSafeInteger(item.attempts) ? item.attempts : 0) + 1;
  const hadHelp = help > 0 || item.help > 0;
  return {
    ...item,
    answer,
    attempts,
    help: Math.max(Number(item.help) || 0, help),
    done: Boolean(item.done || correct),
    firstCorrect: assessed && (attempts === 1 ? correct && !hadHelp : item.firstCorrect === true),
    laterCorrect:
      assessed &&
      (item.laterCorrect === true ||
        (correct && (attempts > 1 || hadHelp) && item.firstCorrect !== true)),
    hadError: item.hadError === true || (assessed && !correct),
    review: assessed && (!correct || help >= 3 || (!isReview && item.review === true)),
    manual: Boolean(item.manual && !(isReview && correct && help === 0)),
    assessed,
    ...(correct && activity.type === 'select' ? { lastChoice: answer } : {}),
  };
}

export function reviewQueue(snapshot, activities, last) {
  const queue = activities.filter(({ module, id }) => {
    const record = snapshot.modules[module]?.records?.[id];
    return record?.review || record?.manual;
  });
  return [...queue.filter(({ id }) => id !== last), ...queue.filter(({ id }) => id === last)];
}

function fresh() {
  return { schema: 1, modules: {}, last: null, updatedAt: 0, resets: {} };
}
const CHECKPOINT_PREFIX = KINETIC_KEY + ':draft:';
function applyDraft(data, draft) {
  if (
    !MODULES.some(({ id }) => id === draft?.module) ||
    !Number.isFinite(draft.at) ||
    draft.at <= (data.resets[draft.module] || 0) ||
    typeof draft.text !== 'string' ||
    draft.text.length > 16000
  )
    return;
  if (
    draft.kind !== 'note' &&
    (draft.kind !== 'reflection' ||
      typeof draft.id !== 'string' ||
      !draft.id.startsWith(draft.module + '-'))
  )
    return;
  const value = (data.modules[draft.module] ??= { records: {} });
  if (draft.kind === 'reflection') {
    const record = (value.records[draft.id] ??= {});
    if ((record.draftAt || 0) <= draft.at) {
      record.draft = draft.text;
      record.draftAt = draft.at;
      if (draft.id.endsWith('-mission-opfoelgning') && typeof draft.choice === 'string')
        record.draftChoice = draft.choice;
    }
  } else if ((value.noteAt || 0) <= draft.at) {
    value.note = draft.text;
    value.noteAt = draft.at;
  }
}

function readSnapshot(storage, checkpoints = []) {
  const raw = readKinetic(storage) || fresh();
  const modules = Object.fromEntries(
    MODULES.flatMap(({ id }) => {
      const data = asObject(raw.modules[id]);
      if (Object.keys(data).length === 0) return [];
      return [
        [
          id,
          {
            complete: data.complete === true,
            ...(data.mission && typeof data.mission === 'object' && !Array.isArray(data.mission)
              ? { mission: { ...data.mission, nodes: asObject(data.mission.nodes) } }
              : {}),
            ...(data.course && typeof data.course === 'object' && !Array.isArray(data.course)
              ? { course: data.course }
              : {}),
            position: typeof data.position === 'string' ? data.position : undefined,
            note: typeof data.note === 'string' ? data.note : '',
            noteAt: Number(data.noteAt) || 0,
            records: Object.fromEntries(
              Object.entries(asObject(data.records)).filter(
                ([, value]) => value && typeof value === 'object' && !Array.isArray(value),
              ),
            ),
          },
        ],
      ];
    }),
  );
  const state = {
    ...fresh(),
    modules,
    last: MODULES.some(({ id }) => id === raw.last) ? raw.last : null,
    updatedAt: Number(raw.updatedAt) || 0,
    resets: asObject(raw.resets),
  };
  try {
    for (let index = 0; index < storage?.length; index++) {
      const key = storage.key(index);
      if (!key?.startsWith(CHECKPOINT_PREFIX)) continue;
      const text = storage.getItem(key);
      checkpoints.push([key, text]);
      try {
        applyDraft(state, JSON.parse(text));
      } catch {}
    }
  } catch {}
  return state;
}

// Check the latest snapshot inside the write lock so independent edits from
// two tabs do not replace one another. Only student edits mark a session active.
export function openKineticStore({ storage, locks, notify = () => {} } = {}) {
  let snapshot = readSnapshot(storage);
  let usable = Boolean(storage);
  let queue = Promise.resolve();
  const tab = globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
  function write(change) {
    const commit = () => {
      if (usable) {
        try {
          const saved = JSON.parse(storage.getItem(KINETIC_KEY) ?? 'null');
          if (saved?.schema > 1) throw Error('Ukendt dataversion');
        } catch (error) {
          if (!(error instanceof SyntaxError)) usable = false;
        }
      }
      const checkpoints = [];
      const latest = usable ? readSnapshot(storage, checkpoints) : snapshot;
      change(latest);
      latest.updatedAt = Date.now();
      snapshot = latest;
      if (usable) {
        try {
          storage.setItem(KINETIC_KEY, JSON.stringify(latest));
          for (const [key, text] of checkpoints) {
            if (storage.getItem(key) === text) storage.removeItem(key);
          }
        } catch {
          usable = false;
        }
      }
      notify(snapshot, usable);
    };
    queue = queue.then(() =>
      locks?.request ? locks.request(KINETIC_KEY, commit).catch(commit) : commit(),
    );
    return queue;
  }
  function update(module, change, active = true) {
    return write((data) => {
      const current = (data.modules[module] ??= { records: {} });
      change(current, data);
      if (active) data.last = module;
    });
  }
  // On immediate reload the asynchronous lock may be released before the
  // main write. A tab-specific checkpoint keeps pending text recoverable.
  function saveDraft(draft) {
    if (usable) {
      try {
        const raw = storage.getItem(KINETIC_KEY);
        let schema;
        try {
          schema = JSON.parse(raw)?.schema;
        } catch {}
        if (!(schema > 1)) {
          const field = draft.kind === 'note' ? 'note' : draft.id;
          storage.setItem(
            CHECKPOINT_PREFIX + draft.module + ':' + field + ':' + tab,
            JSON.stringify(draft),
          );
        }
      } catch {}
    }
    return write((data) => applyDraft(data, draft));
  }
  return {
    get value() {
      return snapshot;
    },
    refresh() {
      if (usable) snapshot = readSnapshot(storage);
      return snapshot;
    },
    update,
    saveDraft,
    settled: () => queue,
    reset: (module) =>
      write((data) => {
        const now = Date.now();
        if (!module) {
          Object.assign(data, fresh());
          data.resets = Object.fromEntries(MODULES.map(({ id }) => [id, now]));
        } else {
          delete data.modules[module];
          data.resets[module] = now;
          if (data.last === module) data.last = null;
        }
      }),
  };
}
