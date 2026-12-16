import assert from 'node:assert/strict';
import test from 'node:test';
import { AGE_ID, TEST, agePath } from '../public/age-catalog.js';
import { questions } from '../public/age-questions.js';
import { examResult, finishSection, recordAnswer } from '../public/age-progress.js';
import { addNewBuiltins, emptyState, validateState } from '../public/model.js';
import { activityRoute, activityStatus, learningOverview } from '../public/learning-status.js';
import { ALL_SUBJECTS, filterPaths } from '../public/subjects.js';

const fresh = () => ({ done: [], firstAnswers: {}, answers: {}, notes: {} });
const topics = { demens: 4, symptomer: 5, hjernen: 6, medicin: 3, komplikationer: 2, sygepleje: 5 };

test('Åge installeres én gang på 2. semester og bevarer eksisterende data', () => {
  const old = emptyState();
  old.paths = old.paths.filter(({ id }) => id !== AGE_ID);
  old.installed = old.installed.filter((id) => id !== AGE_ID);
  const a = old.paths[0];
  const s = a.steps[0];
  old.progress[a.id] = {
    done: [s.id],
    last: s.id,
    notes: { [s.id]: 'Eksisterende refleksion' },
    answers: { [s.id]: { [s.questions[0].id]: s.questions[0].optionIds[0] } },
    reviewSteps: [s.id],
  };
  const migrated = addNewBuiltins(old);
  assert.ok(validateState(migrated));
  assert.deepEqual(migrated.progress, old.progress);
  assert.deepEqual(
    migrated.paths.filter(({ id }) => id !== AGE_ID),
    old.paths,
  );
  assert.deepEqual(addNewBuiltins(migrated), migrated);
  assert.equal(
    filterPaths(migrated.paths, 2, ALL_SUBJECTS).filter(({ id }) => id === AGE_ID).length,
    1,
  );
  assert.equal(
    filterPaths(migrated.paths, 1, ALL_SUBJECTS).some(({ id }) => id === AGE_ID),
    false,
  );
  assert.equal(agePath.steps.length, 8);
});

test('25 spørgsmål har stabile id’er, 4 svar, facit, feedback og en faglig del', () => {
  assert.equal(questions.length, 25);
  assert.equal(new Set(questions.map(({ id }) => id)).size, questions.length);
  const byTopic = {};
  for (const q of questions) {
    byTopic[q.section] = (byTopic[q.section] || 0) + 1;
    assert.ok(agePath.steps.some(({ id }) => id === q.section));
    assert.equal(q.options.length, 4);
    assert.ok(q.options[q.correct]);
    assert.equal(new Set(q.options.map(([, feedback]) => feedback)).size, 4);
    assert.ok(q.options.every(([option, feedback]) => option.length && feedback.length));
  }
  assert.deepEqual(byTopic, topics);
});

test('Første svar bevares, og fejl til repetition falder efter rettelse', () => {
  const record = fresh();
  const first = questions[0];
  const wrong = (first.correct + 1) % 4;
  recordAnswer(record, first, -1, questions);
  assert.equal(examResult(record, questions).tried, 0);
  recordAnswer(record, first, wrong, questions);
  assert.equal(record.ageReviewCount, 1);
  const [review] = learningOverview([agePath], {
    [AGE_ID]: { ...record, last: 'moed-aage' },
  }).review;
  assert.equal(review.stepId, TEST);
  assert.equal(review.level, 'repetition');

  recordAnswer(record, first, first.correct, questions);
  recordAnswer(record, first, wrong, questions);
  for (const q of questions.slice(1)) recordAnswer(record, q, q.correct, questions);
  const summary = examResult(record, questions);
  assert.deepEqual(summary, { tried: 25, first: 24, corrected: 1, wrong: [], complete: true });
  assert.equal(record.ageReviewCount, 0);
  assert.deepEqual(record.done, [TEST]);
  assert.equal(activityStatus(agePath, record).complete, false);

  for (const { id } of agePath.steps.slice(0, -1)) finishSection(record, id);
  const status = activityStatus(agePath, record);
  assert.ok(status.complete);
  assert.equal(activityRoute(agePath, status), '#/sti/bag-sygdommen/test');
});
