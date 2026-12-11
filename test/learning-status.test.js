import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtins } from '../public/model.js';
import { cardDetails } from '../public/activity-cards.js';
import { activityStatus, activityRoute, learningOverview } from '../public/learning-status.js';
import {
  MEDICATION_ID,
  MEDICATION_KEY,
  MEDICATION_QUESTION_COUNT,
} from '../public/medication-catalog.js';
import { medicationBank } from '../public/medication-bank.js';
import { freshMedication } from '../public/medication-engine.js';
import { DOSE_ID, doseSaveKey } from '../public/dose-catalog.js';
import { BLOOD_LEVELS, BLOOD_PATH_ID } from '../public/blood-routes.js';
import { newJourney } from '../public/journey-engine.js';
import { DIGESTION_ID } from '../public/digestion-data.js';
import { OXYGEN_ID } from '../public/oxygen-data.js';

const path = (id) => builtins.find((p) => p.id === id);
const memory = (records) => ({ getItem: (key) => JSON.stringify(records[key] ?? null) });

test('all built-ins have individual catalog art and hooks, with a fallback for imports', () => {
  const covers = builtins.map(cardDetails);
  assert.equal(new Set(covers.map((details) => details.cover)).size, builtins.length);
  assert.ok(covers.every((details) => details.cover !== 'default' && details.alt && details.hook));
  assert.equal(
    cardDetails({ id: 'toString', steps: [{ type: 'text' }], description: 'Import' }).cover,
    'default',
  );
  assert.equal(
    cardDetails({ id: 'import', steps: [{ type: 'quiz' }], description: 'Import' }).type,
    'Quiz',
  );
});

test('medication uses ordinary answers, latest grading and active repetition separately', () => {
  const saved = freshMedication(medicationBank);
  assert.equal(MEDICATION_QUESTION_COUNT, medicationBank.questions.length);
  const first = medicationBank.questions[0].id;
  saved.questions[first].draft.work = 'Gem min kladde';
  saved.last.question = first;
  saved.updatedAt = 123;
  const store = memory({ [MEDICATION_KEY]: saved });
  const result = () => activityStatus(path(MEDICATION_ID), {}, store);
  assert.equal(result().started, true);
  assert.match(result().label, /0 af 49/);
  for (const q of medicationBank.questions) {
    saved.questions[q.id].attempts.push({ numericCorrect: true, unitCorrect: true });
  }
  saved.questions[first].attempts.push({ numericCorrect: true, unitCorrect: false });
  saved.errors[first] = { status: 'active' };
  const reviewed = medicationBank.questions[1].id;
  saved.errors[reviewed] = { status: 'mastered' };
  assert.equal(result().complete, true);
  assert.match(result().label, /48 af 49/);
  assert.equal(result().repetitions, 1);
  assert.equal(result().updatedAt, 123);
  const overview = learningOverview(builtins, {}, store);
  assert.equal(overview.review[0].level, 'repetition');
  assert.equal(overview.ongoing.length, 0);
});

test('dose resumes the saved case and legacy data remains readable without a write', () => {
  const entry = path(DOSE_ID);
  const saved = {
    schema: 1,
    version: 1,
    caseId: 'sag-001',
    revision: 0,
    status: 'active',
    visited: ['briefing'],
    updatedAt: 50,
  };
  const store = memory({ [doseSaveKey(saved.caseId)]: saved });
  const result = activityStatus(entry, {}, store);
  assert.equal(result.label, 'Igangværende efterforskning');
  assert.equal(activityRoute(entry, result), '#/sti/doedelig-dosis/sagsmapper/sag-001');
  saved.status = 'complete';
  saved.evaluation = {};
  assert.equal(activityStatus(entry, {}, store).complete, true);
  saved.version = 0;
  assert.equal(activityStatus(entry, {}, store).complete, false);
  assert.deepEqual(
    activityStatus(
      entry,
      { done: ['sagsmapper'] },
      {
        getItem() {
          throw Error('Lager blokeret');
        },
      },
    ),
    { step: entry.steps[0] },
  );
});

test('games expose their saved native run and meaningful completion units', () => {
  const blood = path(BLOOD_PATH_ID);
  const run = newJourney(BLOOD_LEVELS.hard);
  const active = activityStatus(blood, {
    bloodJourney: { active: run, stats: {} },
    last: blood.steps[0].id,
  });
  assert.equal(activityRoute(blood, active), '#/sti/blodcellens-rejse/blood-hard/fortsaet');
  assert.equal(active.context, BLOOD_LEVELS.hard.name);
  const digestion = activityStatus(path(DIGESTION_ID), {
    digestion: { results: { stanley: { phase: 'won' } } },
  });
  assert.match(digestion.label, /1 af 3 rejser/);
  const oxygen = activityStatus(path(OXYGEN_ID), {
    oxygenJourney: { active: { level: 'easy', phase: 'exam' }, assessmentDraft: {} },
  });
  assert.equal(oxygen.inSession, true);
  assert.equal(oxygen.detail, undefined);
});

test('traditional paths keep the last legacy step and only show real completion', () => {
  const course = builtins[0];
  const saved = { last: 1, done: [0], started: true, updatedAt: 31 };
  const model = activityStatus(course, saved);
  assert.equal(model.completed, 1);
  assert.equal(model.step, course.steps[1]);
  assert.ok(activityRoute(course, model).includes(encodeURIComponent(course.steps[1].id)));
  saved.done = course.steps.map((step) => step.id);
  const finished = activityStatus(course, saved);
  assert.equal(finished.complete, true);
  assert.ok(activityRoute(course, finished).includes(encodeURIComponent(course.steps[0].id)));
});
