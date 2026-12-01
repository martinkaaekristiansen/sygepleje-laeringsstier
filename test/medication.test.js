import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { medicationBank as b } from '../public/medication-bank.js';
import {
  parseDecimal,
  equalDecimal,
  calculate,
  mathHTML,
  calculatorResult,
} from '../public/medication-math.js';
import {
  freshMedication,
  openQuestion,
  openHelp,
  submitAnswer,
  activeErrors,
  elementStats,
  categoryStats,
  leaveReview,
  resetElement,
  resetRepetition,
  restoreMedication,
  bankErrors,
  judgeAnswer,
} from '../public/medication-engine.js';
import { openMedicationStore, MEDICATION_KEY } from '../public/medication-storage.js';
import { emptyState, addNewBuiltins, validateState } from '../public/model.js';
import { MEDICATION_ID } from '../public/medication-catalog.js';
// Independent calculations transcribed from the quantities, not evaluated from bank.formula.
const references = [
  [1, 1, 1000 / 500, 'tablets'],
  [1, 2, 7.5 / 10, 'ml'],
  [1, 3, (2 * 10) / (2 + 8), 'mg_per_ml'],
  [1, 4, 500 / 4, 'ml_per_h'],
  [1, 5, (0.9 * 500) / 100, 'g'],
  [1, 6, 0.125 * 1000, 'ug'],
  [1, 7, 15 * 20, 'mg'],
  [2, 1, 15 / 2.5, 'tablets'],
  [2, 2, 8 / 100, 'ml'],
  [2, 3, (4 * 10) / 20, 'mg_per_ml'],
  [2, 4, 1000 / 8, 'ml_per_h'],
  [2, 5, (5 * 250) / 100, 'g'],
  [2, 6, 1.5 * 1000, 'mg'],
  [2, 7, 1 * 80, 'mg'],
  [3, 1, (1000 / 500) * 2, 'tablets'],
  [3, 2, 360 / 24, 'ml'],
  [3, 3, (1 * 10) / (250 / 1000), 'mmol_per_l'],
  [3, 4, 100 / (30 / 60), 'ml_per_h'],
  [3, 5, (1 * 1000) / 100, 'mg_per_ml'],
  [3, 6, 50 / 1000, 'mg'],
  [3, 7, 400 * 1.8, 'mg'],
  [4, 1, (5 / 2.5) * 2, 'tablets'],
  [4, 2, 20000 / 1000 / 40, 'ml'],
  [4, 3, (1 * 20) / 10, 'ml'],
  [4, 4, Math.round((500 * 20) / (4 * 60)), 'drops_per_min'],
  [4, 5, ((80 - 60) / 80) * 100, 'percent'],
  [4, 6, (0.12 * 1000) / 60, 'ug_per_min'],
  [4, 7, (50 * 24) / 3, 'mg'],
  [5, 1, (25 / 5) * 5, 'tablets'],
  [5, 2, 70 / 100, 'ml'],
  [5, 3, 1000 / 100, 'mg_per_ml'],
  [5, 4, 1200 / (25000 / 250), 'ml_per_h'],
  [5, 5, ((30 - 24) / 24) * 100, 'percent'],
  [5, 6, (25 * 24) / 1000, 'mg'],
  [5, 7, Math.round(85 * Math.sqrt((180 * 80) / 3600)), 'mg'],
  [6, 1, (17.5 / 2.5) * 4, 'tablets'],
  [6, 2, (0.075 * 1000) / 50, 'ml'],
  [6, 3, (80 * 50) / (1 * 1000), 'ml'],
  [6, 4, 6 / (50 / 50), 'ml_per_h'],
  [6, 5, 20 / (10 / 100), 'ml'],
  [6, 6, 0.02 * 1000, 'mmol'],
  [6, 7, (15 * 18) / 24, 'ml'],
  [7, 1, ((0.125 * 1000) / 62.5) * 7, 'tablets'],
  [7, 2, 3 / 2 - 0.5, 'ml'],
  [7, 3, Number(((100 * 1000) / (30 + 100)).toFixed(2)), 'ug_per_ml'],
  [7, 4, Number(((0.08 * 75 * 60) / ((4 * 1000) / 50)).toFixed(1)), 'ml_per_h'],
  [7, 5, ((60 - 60 * 0.75 * 0.8) / 60) * 100, 'percent'],
  [7, 6, Number(((0.36 * 1000) / (60 * 80)).toFixed(3)), 'ug_per_kg_per_min'],
  [7, 7, Number(((400 * Math.sqrt((170 * 72) / 3600)) / 50).toFixed(2)), 'ml'],
];
const id = (e, n) => `medicinregning-e${String(e).padStart(2, '0')}-q${String(n).padStart(2, '0')}`;
for (const [el, n, computed, unit] of references)
  test(`Medicinregning ${el}.${n}: independent arithmetic, exact decimal and separate unit grading`, () => {
    const q = b.questions.find((q) => q.id === id(el, n));
    assert(q);
    assert.equal(Number(q.expected.value), computed);
    assert.equal(q.expected.unit, unit);
    for (const answer of [
      q.expected.value,
      q.expected.value.replace('.', ','),
      q.expected.value.includes('.') ? q.expected.value + '0' : q.expected.value + '.000',
    ])
      assert.equal(judgeAnswer(q, answer, unit, b.units).kind, 'correct');
    const wrongUnit = b.units.find((u) => u.id !== unit).id,
      wrongNumber = String(computed + 1);
    assert.equal(judgeAnswer(q, q.expected.value, wrongUnit, b.units).kind, 'unit');
    assert.equal(judgeAnswer(q, wrongNumber, unit, b.units).kind, 'numeric');
    assert.equal(judgeAnswer(q, wrongNumber, wrongUnit, b.units).kind, 'both');
    for (const invalid of ['', 'abc', '1e3', 'Infinity', 'NaN', '1,2.3', '1/2', '0x10'])
      assert.equal(judgeAnswer(q, invalid, unit, b.units).valid, false);
    assert.equal(judgeAnswer(q, q.expected.value, '', b.units).valid, false);
    assert.equal(judgeAnswer(q, q.expected.value, 'made-up-unit', b.units).valid, false);
    assert.equal(q.hints.length, 3);
    assert.deepEqual(q.hints[2].expression, q.formula);
    for (const definition of q.hints[0].definitions) {
      assert.notEqual(definition.label, definition.symbol, 'symbols need a readable explanation');
      assert(definition.unit, 'each symbolic variable needs its physical unit');
    }
    assert.equal(
      q.hints[0].definitions.find((d) => d.symbol === q.outputSymbol)?.unit,
      q.outputUnit,
      'the result symbol must carry the requested output unit',
    );
    // Both authored views expose the same referenced numeric quantities; no automatic name removal.
    for (const key of Object.keys(q.variables)) {
      assert(q.views.clinical.includes('{{' + key + '}}'));
      assert(q.views.simple.includes('{{' + key + '}}'));
    }
    const state = freshMedication(b);
    openQuestion(state, b, q.id);
    const record = state.questions[q.id];
    record.draft.answer = wrongNumber;
    record.draft.unit = unit;
    for (let i = 1; i <= 4; i++) {
      submitAnswer(state, b, q.id, { now: i * 1000 });
      assert.equal(record.draft.help, Math.min(i, 3));
    }
    assert.equal(activeErrors(state).length, 1);
    assert.equal(state.errors[q.id].wrongAttempts, 4);
    const formula = mathHTML(q.outputSymbol, q.formula, q.variables, true, q.outputUnit);
    assert(formula.includes('<math'));
    assert(!formula.includes('undefined'));
    assert(!formula.includes('Resultat:'));
  });
test('Medicinregning release contract: 49 questions, 7×7 categories and all7 official risk groups', () => {
  assert.deepEqual(bankErrors(b, { release: true }), []);
  assert.equal(b.questions.length, 49);
  assert.equal(b.elements.length, 7);
  assert.equal(new Set(b.questions.map((q) => q.id)).size, 49);
  assert.deepEqual([...new Set(b.questions.map((q) => q.riskGroup).filter(Boolean))].sort(), [
    'anticoagulants',
    'diabetes',
    'digoxin',
    'gentamicin',
    'methotrexate',
    'opioids',
    'potassium',
  ]);
  assert.equal(b.questions.filter((q) => q.riskGroup).length, 23);
  assert(b.units.length >= 29);
  for (const e of b.elements) {
    assert.equal(e.questionIds.length, 7);
    assert.deepEqual(
      b.questions.filter((q) => q.elementId === e.id).map((q) => q.category),
      b.categories.map((c) => c.id),
    );
  }
});
test('Medicinregning exact decimals reject near misses; no broad floating-point tolerance', () => {
  assert(equalDecimal('0,750', '0.75'));
  assert(equalDecimal('000.7500', '.75'));
  assert(equalDecimal('-0', '0'));
  assert(!equalDecimal('0.75000000001', '0.75'));
  assert(!equalDecimal('769.230769', '769.23'));
  assert(!parseDecimal('1.000,00'));
  for (const q of b.questions.filter((q) => q.rounding)) {
    assert.equal(q.rounding.mode, 'half-up');
    const raw = calculate(q.formula, q.variables);
    if (raw !== Number(q.expected.value))
      assert.equal(judgeAnswer(q, String(raw), q.expected.unit, b.units).kind, 'numeric');
  }
});
function setup(index = 0) {
  const s = freshMedication(b),
    q = b.questions[index];
  openQuestion(s, b, q.id);
  return { s, q, r: s.questions[q.id] };
}
test('Medicinregning invalid submissions never add attempts, hints or errors', () => {
  const { s, q, r } = setup();
  for (const [a, u] of [
    ['', ''],
    ['banana', 'mg'],
    ['2', ''],
  ]) {
    r.draft.answer = a;
    r.draft.unit = u;
    submitAnswer(s, b, q.id);
  }
  assert.equal(r.attempts.length, 0);
  assert.equal(r.draft.help, 0);
  assert.equal(activeErrors(s).length, 0);
});
test('Medicinregning double submission is idempotent while later retries remain possible', () => {
  const { s, q, r } = setup();
  r.draft.answer = '99';
  r.draft.unit = 'tablets';
  submitAnswer(s, b, q.id, { now: 1000 });
  assert(submitAnswer(s, b, q.id, { now: 1010 }).duplicate);
  assert.equal(r.attempts.length, 1);
  submitAnswer(s, b, q.id, { now: 2000 });
  assert.equal(r.attempts.length, 2);
  assert.equal(r.draft.help, 2);
});
test('Medicinregning manual help is cumulative and next wrong answer opens next unopened level', () => {
  const { s, q, r } = setup();
  openHelp(s, q.id);
  assert.equal(r.draft.help, 1);
  r.draft.answer = '99';
  r.draft.unit = 'tablets';
  submitAnswer(s, b, q.id, { now: 1000 });
  assert.equal(r.draft.help, 2);
  openHelp(s, q.id);
  openHelp(s, q.id);
  assert.equal(r.draft.help, 3);
});
test('Medicinregning help alone is never recorded as an error', () => {
  const { s, q, r } = setup();
  openHelp(s, q.id);
  r.draft.answer = '2';
  r.draft.unit = 'tablets';
  submitAnswer(s, b, q.id);
  assert.equal(activeErrors(s).length, 0);
  assert.equal(elementStats(s, b, q.elementId).withHelp, 1);
});
test('Medicinregning error history survives ordinary correction, mastery, assisted repetition and reactivation', () => {
  const { s, q, r } = setup();
  r.draft.answer = '99';
  r.draft.unit = 'mg';
  submitAnswer(s, b, q.id, { now: 1000 });
  r.draft.answer = '2';
  r.draft.unit = 'tablets';
  submitAnswer(s, b, q.id, { now: 2000 });
  assert.equal(activeErrors(s).length, 1);
  assert.equal(s.errors[q.id].numericErrors, 1);
  assert.equal(s.errors[q.id].unitErrors, 1);
  openQuestion(s, b, q.id, { review: true, now: 3000 });
  let review = s.review;
  assert.deepEqual(review.draft, {
    answer: '',
    unit: '',
    work: '',
    simple: false,
    help: 0,
    helpOpen: [false, false, false],
    calculator: { open: false, expression: '', result: '', error: '' },
    feedback: null,
  });
  openHelp(s, q.id, { review: true });
  review.draft.answer = '2';
  review.draft.unit = 'tablets';
  submitAnswer(s, b, q.id, { review: true, now: 4000 });
  assert.equal(s.errors[q.id].status, 'active');
  openQuestion(s, b, q.id, { review: true, now: 5000 });
  assert.equal(s.reviewHistory.length, 1);
  s.review.draft.answer = '2';
  s.review.draft.unit = 'tablets';
  submitAnswer(s, b, q.id, { review: true, now: 6000 });
  assert.equal(activeErrors(s).length, 0);
  assert.equal(s.errors[q.id].status, 'mastered');
  leaveReview(s, 7000);
  assert.equal(s.reviewHistory.length, 2);
  assert(s.reviewHistory.at(-1).mastered);
  r.draft.answer = '3';
  submitAnswer(s, b, q.id, { now: 8000 });
  assert.equal(activeErrors(s).length, 1);
  assert.equal(Object.keys(s.errors).length, 1);
  assert.equal(s.errors[q.id].events.filter((e) => e.kind === 'mastered').length, 1);
  assert.equal(r.attempts.length, 3);
});
test('Medicinregning navigation preserves drafts, help, chosen unit, feedback and per-element position', () => {
  const { s, q, r } = setup();
  r.draft = {
    answer: '1,5',
    unit: 'ml',
    work: 'D/S = 3/2',
    simple: true,
    help: 2,
    feedback: { kind: 'unit', message: 'Bevar' },
  };
  const snapshot = structuredClone(r);
  openQuestion(s, b, b.questions[1].id);
  assert.equal(s.questions[b.questions[1].id].draft.simple, false);
  openQuestion(s, b, q.id);
  assert.deepEqual(r, snapshot);
  assert.equal(s.positions[q.elementId], q.id);
});
test('Medicinregning summary is training, not a fabricated pass mark; error metrics are separate', () => {
  const { s, q, r } = setup();
  r.draft.answer = '99';
  r.draft.unit = 'tablets';
  submitAnswer(s, b, q.id, { now: 1000 });
  r.draft.answer = '2';
  submitAnswer(s, b, q.id, { now: 2000 });
  const stats = elementStats(s, b, 'e01');
  assert.equal(stats.answered, 1);
  assert.equal(stats.correct, 1);
  assert.equal(stats.firstUnassisted, 0);
  assert.equal(stats.afterRetries, 1);
  assert.equal(stats.withHelp, 1);
  assert.equal(stats.unanswered, 6);
  assert.equal(stats.addedToErrors, 1);
  assert.equal(stats.status, 'I gang');
  assert(!('passed' in stats));
  assert.equal(categoryStats(s, b)[0].id, q.category);
});
test('Medicinregning element reset is isolated and leaves repetition history', () => {
  const { s, q, r } = setup();
  r.draft.answer = '9';
  r.draft.unit = 'mg';
  submitAnswer(s, b, q.id);
  const other = b.questions[7].id;
  s.questions[other].draft.work = 'Bevar dette';
  resetElement(s, b, 'e01');
  assert.equal(s.questions[q.id].attempts.length, 0);
  assert.equal(s.questions[other].draft.work, 'Bevar dette');
  assert.equal(activeErrors(s).length, 1);
  assert.equal(elementStats(s, b, 'e01').status, 'Ikke påbegyndt');
  resetRepetition(s);
  assert.equal(activeErrors(s).length, 0);
  assert.equal(s.questions[other].draft.work, 'Bevar dette');
});
const memory = (initial) => {
  const map = new Map(Object.entries(initial || {}));
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
};
test('Medicinregning autosave/reload retains ordinary and current repetition; unrelated keys remain byte-identical', () => {
  const oldDose = '{"caseId":"sag-001","notes":["bevar"]}',
    store = memory({ 'doedelig-dosis:v1:sag-001': oldDose, 'learning-filters': 'unchanged' });
  let a = openMedicationStore(b, store);
  let q = b.questions[0];
  openQuestion(a.state, b, q.id);
  a.state.questions[q.id].draft.work = '10 × 2 ÷ 4';
  a.state.questions[q.id].draft.answer = '9';
  a.state.questions[q.id].draft.unit = 'tablets';
  submitAnswer(a.state, b, q.id);
  openQuestion(a.state, b, q.id, { review: true });
  a.state.review.draft.work = 'Ny selvstændig mellemregning';
  a.state.review.draft.answer = '2';
  a.save();
  const restored = openMedicationStore(b, store);
  assert.equal(restored.state.review.draft.work, 'Ny selvstændig mellemregning');
  assert.equal(restored.state.questions[q.id].draft.work, '10 × 2 ÷ 4');
  assert.equal(restored.state.errors[q.id].wrongAttempts, 1);
  restored.reset();
  assert.equal(store.getItem('doedelig-dosis:v1:sag-001'), oldDose);
  assert.equal(store.getItem('learning-filters'), 'unchanged');
});
test('Medicinregning corrupted/newer saves are preserved and cannot be overwritten', () => {
  for (const value of [
    '{bad',
    JSON.stringify({ ...freshMedication(b), schema: 99 }),
    JSON.stringify({ ...freshMedication(b), bankVersion: 99 }),
  ]) {
    const s = memory({ [MEDICATION_KEY]: value });
    const store = openMedicationStore(b, s);
    assert(store.warning);
    assert.equal(store.save(), false);
    assert.equal(s.getItem(MEDICATION_KEY), value);
  }
});
test('Medicinregning v0 compatibility adds defaults without dropping work', () => {
  const s = freshMedication(b);
  s.schema = 0;
  delete s.positions;
  delete s.reviewHistory;
  delete s.questions[b.questions[0].id].draft.simple;
  s.questions[b.questions[0].id].draft.work = 'Ældre arbejde';
  const restored = restoreMedication(b, s);
  assert.equal(restored.schema, 1);
  assert.equal(restored.questions[b.questions[0].id].draft.work, 'Ældre arbejde');
  assert.equal(restored.questions[b.questions[0].id].draft.simple, false);
});
test('Medicinregning quota failures and two-tab conflicts are visible and isolated', () => {
  const s = memory();
  const a = openMedicationStore(b, s),
    other = openMedicationStore(b, s);
  assert(a.save());
  assert(!other.save());
  assert.match(other.warning, /anden fane/);
  const denied = openMedicationStore(b, {
    getItem: () => null,
    setItem() {
      throw Error('quota');
    },
  });
  assert(!denied.save());
  assert.match(denied.warning, /kunne ikke gemmes/);
});
test('Medicinregning validator rejects broken quantities, answers, duplicate IDs and missing views', () => {
  for (const mutate of [
    (b) => b.questions.push(b.questions[0]),
    (b) => (b.questions[0].expected.value = 'NaN'),
    (b) => (b.questions[0].expected.unit = 'fake'),
    (b) => b.questions[0].hints.pop(),
    (b) => (b.questions[0].views.simple = ''),
    (b) => (b.questions[0].formula = ['/', 999, 1]),
    (b) => (b.questions[0].rounding = { digits: -1, mode: 'half-up' }),
  ]) {
    const broken = structuredClone(b);
    mutate(broken);
    assert(bankErrors(broken, { release: true }).length);
  }
});
test('Medicinregning engine supports a different bank without question-ID branches', () => {
  const alt = structuredClone(b);
  alt.id = 'fixture';
  alt.questions = [{ ...alt.questions[0], id: 'alternative-dose', elementId: 'new-element' }];
  alt.elements = [
    { id: 'new-element', number: 1, title: 'Ekstra', questionIds: ['alternative-dose'] },
  ];
  alt.categories = [alt.categories[0]];
  assert.deepEqual(bankErrors(alt), []);
  const s = freshMedication(alt);
  openQuestion(s, alt, 'alternative-dose');
  s.questions['alternative-dose'].draft.answer = '2';
  s.questions['alternative-dose'].draft.unit = 'tablets';
  assert.equal(submitAnswer(s, alt, 'alternative-dose').kind, 'correct');
});
test('Medicinregning joins3rd semester without replacing old content or progress', () => {
  const current = emptyState();
  assert(validateState(current));
  const p = current.paths.find((p) => p.id === MEDICATION_ID);
  assert.equal(p.semester, 3);
  const old = structuredClone(current);
  old.paths = old.paths.filter((p) => p.id !== MEDICATION_ID);
  old.installed = old.installed.filter((id) => id !== MEDICATION_ID);
  old.progress['doedelig-dosis'] = {
    done: ['sagsmapper'],
    notes: { sagsmapper: 'bevar' },
    answers: {},
  };
  const upgraded = addNewBuiltins(old);
  assert.deepEqual(upgraded.progress, old.progress);
  for (const path of old.paths)
    assert.deepEqual(
      upgraded.paths.find((p) => p.id === path.id),
      path,
    );
  assert(upgraded.paths.some((p) => p.id === MEDICATION_ID));
});
test('Medicinregning leaves the approved clinical mystery and its engine byte-identical', () => {
  const baseline = JSON.parse(readFileSync('test/fixtures/dose-ux/narrative-baseline.json'));
  for (const [file, key] of [
    ['public/dose-case-001.js', 'caseSHA256'],
    ['public/dose-engine.js', 'engineSHA256'],
  ])
    assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'), baseline[key]);
});

test('Medicinregning uses Vt consistently for added volume without changing any expected answer', () => {
  const questions = b.questions.filter((q) => q.variables.Vt);
  assert.equal(questions.length, 2);
  for (const q of questions) {
    assert(!Object.hasOwn(q.variables, 'A'));
    assert(q.hints[0].definitions.some((d) => d.symbol === 'Vt' && /tilsat/i.test(d.label)));
    assert(!JSON.stringify(q.formula).includes('"A"'));
    assert(q.views.clinical.includes('{{Vt}}') && q.views.simple.includes('{{Vt}}'));
  }
  assert.match(mathHTML('V2', ['+', 'V1', 'Vt']), /<msub><mi>V<\/mi><mi>t<\/mi><\/msub>/);
});
test('Medicinregning any hint can be opened first; folding it never erases help usage or grants unassisted mastery', () => {
  const { s, q, r } = setup();
  openHelp(s, q.id, { level: 3 });
  assert.deepEqual(r.draft.helpOpen, [false, false, true]);
  assert.equal(r.draft.help, 3);
  r.draft.helpOpen[2] = false;
  openHelp(s, q.id, { level: 1 });
  assert.equal(r.draft.help, 3);
  assert.equal(r.maxHelp, 3);
  r.draft.answer = '99';
  r.draft.unit = 'tablets';
  submitAnswer(s, b, q.id, { now: 1000 });
  assert(r.draft.helpOpen[2]);
  openQuestion(s, b, q.id, { review: true });
  openHelp(s, q.id, { review: true, level: 3 });
  s.review.draft.helpOpen = [false, false, false];
  s.review.draft.answer = q.expected.value;
  s.review.draft.unit = q.expected.unit;
  submitAnswer(s, b, q.id, { review: true, now: 2000 });
  assert.equal(s.errors[q.id].status, 'active');
});
test('Medicinregning old saves gain optional panels and calculator without losing any attempts or work', () => {
  const { s, q, r } = setup();
  r.draft.work = 'Bevar 10 / 2';
  r.draft.answer = '9';
  r.draft.unit = 'mg';
  submitAnswer(s, b, q.id, { now: 1000 });
  delete r.draft.helpOpen;
  delete r.draft.calculator;
  const migrated = restoreMedication(b, s).questions[q.id];
  assert.deepEqual(migrated.draft.helpOpen, [true, false, false]);
  assert.equal(migrated.draft.calculator.open, false);
  assert.equal(migrated.attempts.length, 1);
  assert.equal(migrated.draft.work, 'Bevar 10 / 2');
  migrated.draft.helpOpen = [false, false, false];
  migrated.draft.calculator = { open: true, expression: '7,5/10', result: '0,75', error: '' };
  s.questions[q.id] = migrated;
  const again = restoreMedication(b, s).questions[q.id];
  assert.deepEqual(again, migrated);
});
test('Medicinregning calculator handles precedence, decimal commas, roots, percent and repeated results', () => {
  for (const [expression, expected] of [
    ['7,5/10', '0,75'],
    ['2+3×4', '14'],
    ['(2+3)×4', '20'],
    ['√(180×80/3600)', '2'],
    ['100×10%', '10'],
    ['5²', '25'],
    ['-3²', '-9'],
    ['0,1+0.2', '0,3'],
    ['1e-3*1000', '1'],
    ['2÷-4', '-0,5'],
  ])
    assert.equal(calculatorResult(expression), expected);
  const result = calculatorResult('7,5/10');
  assert.equal(calculatorResult(result + '×2'), '1,5');
});
test('Medicinregning calculator rejects malformed arithmetic, division by zero and JavaScript', () => {
  for (const expression of [
    '',
    '1/0',
    '√(-1)',
    '1..2',
    '(2+3',
    '2+3)',
    '2**3',
    '1e309',
    'globalThis.injected=1',
    'Math.sqrt(4)',
    '(()=>1)()',
    '9'.repeat(201),
  ])
    assert.throws(() => calculatorResult(expression));
  assert.equal(globalThis.injected, undefined);
});
