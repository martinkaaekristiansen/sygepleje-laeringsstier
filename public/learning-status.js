import { CREATININE_ID, CREATININE_LEVELS } from './creatinine-data.js';
import { ROOM_ID } from './stue13-catalog.js';
import { AGE_ID, TEST as AGE_TEST } from './age-catalog.js';
import { KINETIC_ID, kineticStatus } from './kinetic-catalog.js';
import { getAssessmentProgress, getPathProgress, getReviewItems } from './progress.js';
import { BLOOD_LEVELS, BLOOD_PATH_ID } from './blood-routes.js';
import { CIRCULATION_ID } from './circulation-data.js';
import { CHARACTERS, DIGESTION_ID } from './digestion-data.js';
import { caseRegistry, DOSE_ID, doseSaveKey } from './dose-catalog.js';
import { MEDICATION_ID, MEDICATION_KEY, MEDICATION_QUESTION_COUNT } from './medication-catalog.js';
import { OXYGEN_ID, OXYGEN_LEVELS } from './oxygen-data.js';

export function pathRoute(path, step, detail) {
  const fragments = ['sti', path.id, step.id];
  if (detail) fragments.push(detail);
  return '#/' + fragments.map(encodeURIComponent).join('/');
}

function read(storage, key) {
  try {
    return JSON.parse(storage?.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function medicationStatus(storage) {
  const saved = read(storage, MEDICATION_KEY);
  if (saved?.schema !== 1 || !saved.questions || !saved.errors) return {};
  const records = Object.values(saved.questions);
  const attempts = records.flatMap((item) => {
    const attempt = Array.isArray(item?.attempts) ? item.attempts.at(-1) : null;
    return attempt ? [attempt] : [];
  });
  const correct = attempts.filter(
    (a) => a.numericCorrect === true && a.unitCorrect === true,
  ).length;
  const repetitions = Object.values(saved.errors).filter(
    (error) => error?.status === 'active',
  ).length;
  const hasDraft = records.some(
    (item) => item?.draft?.answer || item?.draft?.work || item?.draft?.unit,
  );
  const started = Boolean(
    attempts.length ||
      saved.last?.question ||
      Object.keys(saved.positions || {}).length ||
      hasDraft ||
      saved.review,
  );
  return {
    started,
    complete: attempts.length === MEDICATION_QUESTION_COUNT,
    inSession: Boolean(saved.review),
    updatedAt: saved.updatedAt,
    label: `${correct} af ${MEDICATION_QUESTION_COUNT} opgaver korrekt besvaret`,
    context: repetitions ? `${repetitions} til repetition` : '',
    repetitions,
  };
}

function doseStatus(storage) {
  const saves = caseRegistry.flatMap(({ id, version }) => {
    const saved = read(storage, doseSaveKey(id));
    if (
      saved?.schema !== 1 ||
      saved.caseId !== id ||
      !(saved.revision > 0 || saved.visited?.length || saved.notes?.length)
    )
      return [];
    return [
      {
        ...saved,
        finished:
          saved.version === version && saved.status === 'complete' && Boolean(saved.evaluation),
      },
    ];
  });
  const last = saves.sort((a, b) => b.updatedAt - a.updatedAt)[0];
  return last
    ? {
        started: true,
        complete: last.finished,
        updatedAt: last.updatedAt,
        detail: last.caseId,
        label: last.finished ? 'Efterforskning afsluttet' : 'Igangværende efterforskning',
      }
    : {};
}

function gameStatus(path, record, generic) {
  const module = {
    [CREATININE_ID]: [record.creatinineJourney, CREATININE_LEVELS, 'creatinine-', 'sværhedsgrader'],
    [BLOOD_PATH_ID]: [record.bloodJourney, BLOOD_LEVELS, 'blood-', 'sværhedsgrader'],
    [OXYGEN_ID]: [record.oxygenJourney, OXYGEN_LEVELS, 'oxygen-', 'sværhedsgrader'],
    [DIGESTION_ID]: [record.digestion, CHARACTERS, 'digestion-', 'rejser'],
  }[path.id];
  const [data, levels, prefix, unit] = module;
  const digests = path.id === DIGESTION_ID;
  const active = data?.active;
  const activeId = digests ? active?.character : active?.level;
  const inSession = Boolean(activeId && !['won', 'lost'].includes(active.phase));
  const finished = Object.keys(levels).filter(
    (id) =>
      (digests ? data?.results?.[id]?.phase === 'won' : data?.stats?.[id]?.completed === true) ||
      record.done?.includes(prefix + id),
  ).length;
  const total = Object.keys(levels).length;
  const assessmentPending = Boolean(data?.reviewDraft || data?.assessmentDraft);
  const practice = Object.values(data?.assessments || {}).filter(
    (items) =>
      Array.isArray(items.at(-1)?.answers) && items.at(-1).answers.some((answer) => answer !== 0),
  ).length;
  return {
    started: Boolean(
      inSession ||
        assessmentPending ||
        finished ||
        Object.values(data?.stats || {}).some((level) => level.attempts > 0) ||
        active,
    ),
    inSession: inSession || assessmentPending,
    detail: inSession && !assessmentPending ? 'fortsaet' : undefined,
    complete: finished === total,
    label: finished
      ? `${finished} af ${total} ${unit} gennemført`
      : inSession
        ? 'Gemt spilforløb'
        : 'Påbegyndt',
    context:
      (inSession && levels[activeId]?.name) ||
      (assessmentPending ? 'Gemt test eller repetition' : ''),
    updatedAt: generic.updatedAt,
    step:
      (inSession && path.steps.find((step) => step.id === prefix + activeId)) ||
      path.steps[generic.lastIndex],
    practice: practice > 0 || Boolean(data?.reviewDraft),
  };
}

export function activityStatus(path, record = {}, storage) {
  const generic = getPathProgress(path, record);
  const step = path.steps[generic.lastIndex];
  const isGame = [CREATININE_ID, BLOOD_PATH_ID, DIGESTION_ID, OXYGEN_ID].includes(path.id);
  if (path.id === ROOM_ID) {
    const found = Array.isArray(record.stue13?.done) ? record.stue13.done.length : 0;
    return {
      ...generic, step,
      label: generic.complete ? 'Nattevagten er gennemført' : `${found} af 13 trin gennemført`,
      inSession: found > 0 && found < 13,
    };
  }
  if (path.id === AGE_ID) {
    const repetitions = Number.isInteger(record.ageReviewCount) ? record.ageReviewCount : 0;
    return {
      ...generic,
      step: generic.complete ? path.steps.find(({ id }) => id === AGE_TEST) : step,
      label: `${generic.completed} af ${generic.total} dele gennemført`,
      context: generic.complete ? '' : step.title,
      repetitions,
    };
  }
  if (path.id === KINETIC_ID) return kineticStatus(storage, path);
  if (path.id === MEDICATION_ID) return { ...medicationStatus(storage), step };
  if (path.id === DOSE_ID) return { ...doseStatus(storage), step };
  if (isGame) return gameStatus(path, record, generic);
  if (path.id === CIRCULATION_ID) {
    const { passed, total, submitted } = getAssessmentProgress(record);
    return {
      ...generic,
      step,
      detail: record.circulation?.level,
      complete: passed === total,
      label: submitted ? `${passed} af ${total} øvelser bestået` : 'Øvelser påbegyndt',
    };
  }
  return {
    ...generic,
    step,
    linear: true,
    label: `${generic.completed} af ${generic.total} trin gennemført`,
    context: generic.started && !generic.complete ? step.title.replace(/^\d+\.\s*/, '') : '',
  };
}

export function activityRoute(path, status) {
  return pathRoute(
    path,
    status.complete && !status.inSession && status.linear ? path.steps[0] : status.step,
    status.detail,
  );
}

export function learningOverview(paths, progress, storage) {
  const entries = paths.map((path) => ({
    path,
    ...activityStatus(path, progress[path.id], storage),
  }));
  const sorted = entries
    .filter((entry) => entry.started)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const review = getReviewItems(
    paths.filter((path) => path.id !== MEDICATION_ID),
    progress,
  );
  for (const entry of sorted) {
    const { path } = entry;
    if (entry.repetitions) {
      review.push({
        pathId: path.id,
        pathTitle: path.title,
        stepId: path.id === KINETIC_ID ? 'oversigt' : path.id === AGE_ID ? AGE_TEST : entry.step.id,
        level: 'repetition',
        title: `${entry.repetitions} ${entry.repetitions === 1 ? 'opgave' : 'opgaver'} klar til repetition`,
        reason: ({
          [KINETIC_ID]: 'Genbesøg svære eller markerede aktiviteter',
          [AGE_ID]: 'Genbesøg spørgsmål fra sluttesten',
          [MEDICATION_ID]: 'Træn dine fejl i Medicinregning',
        })[path.id],
      });
    }
    if (entry.practice) {
      review.push({
        pathId: path.id,
        pathTitle: path.title,
        stepId: entry.step.id,
        title: 'Repetér fejl fra sluttesten',
        reason: 'Vælg repetition i spillets menu',
      });
    }
  }
  return {
    entries,
    ongoing: sorted.filter((entry) => !entry.complete || entry.inSession),
    complete: sorted.filter((entry) => entry.complete),
    review,
  };
}
