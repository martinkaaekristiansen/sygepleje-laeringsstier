import { equalDecimal, parseDecimal, calculate } from './medication-math.js';
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const clone = (v) => structuredClone(v);
export const freshDraft = () => ({
  answer: '',
  unit: '',
  work: '',
  simple: false,
  help: 0,
  helpOpen: [false, false, false],
  calculator: { open: false, expression: '', result: '', error: '' },
  feedback: null,
});
export function freshMedication(bank) {
  return {
    schema: 1,
    bankVersion: bank.version,
    revision: 0,
    questions: Object.fromEntries(
      bank.questions.map((q) => [q.id, { draft: freshDraft(), attempts: [], maxHelp: 0 }]),
    ),
    errors: {},
    review: null,
    reviewHistory: [],
    positions: {},
    last: { element: null, question: null, view: 'overview' },
    updatedAt: 0,
  };
}
export function getQuestion(bank, id) {
  return bank.questions.find((q) => q.id === id);
}
export function currentRecord(state, id, review = false) {
  if (review) {
    if (state.review?.questionId !== id) return null;
    return state.review;
  }
  return state.questions[id];
}
export function judgeAnswer(question, answer, unit, units) {
  if (!parseDecimal(answer))
    return {
      kind: 'invalid',
      valid: false,
      message: answer.trim()
        ? 'Skriv et gyldigt tal med komma eller punktum, uden enhed i talfeltet.'
        : 'Skriv dit numeriske facit først.',
    };
  if (!unit || !units.some((u) => u.id === unit))
    return { kind: 'invalid', valid: false, message: 'Vælg en enhed før du kontrollerer svaret.' };
  const numericCorrect = equalDecimal(answer, question.expected.value),
    unitCorrect = unit === question.expected.unit;
  return {
    valid: true,
    numericCorrect,
    unitCorrect,
    kind:
      numericCorrect && unitCorrect
        ? 'correct'
        : numericCorrect
          ? 'unit'
          : unitCorrect
            ? 'numeric'
            : 'both',
    message:
      numericCorrect && unitCorrect
        ? 'Korrekt besvaret! Både dit numeriske facit og din enhed er korrekte.'
        : numericCorrect
          ? 'Din beregning er korrekt. Kontrollér din enhed.'
          : unitCorrect
            ? 'Din enhed er korrekt. Kontrollér din beregning.'
            : 'Kontrollér både din beregning og din enhed.',
  };
}
export function openQuestion(state, bank, id, { review = false, now = Date.now() } = {}) {
  const q = getQuestion(bank, id);
  if (!q) return false;
  if (review) {
    if (!state.errors[id]) return false;
    if (state.review) finishReviewSession(state, now);
    state.review = {
      questionId: id,
      sessionId: 'r-' + now + '-' + (state.reviewHistory.length + 1),
      draft: freshDraft(),
      attempts: [],
      maxHelp: 0,
      startedAt: now,
    };
  } else {
    state.positions[q.elementId] = id;
  }
  state.last = { element: review ? 'review' : q.elementId, question: id, view: 'question' };
  return true;
}
function finishReviewSession(state, now) {
  const r = state.review;
  if (!r) return;
  const last = r.attempts.at(-1);
  state.reviewHistory.push({
    ...clone(r),
    finishedAt: now,
    mastered: Boolean(last?.numericCorrect && last?.unitCorrect && last.help === 0),
  });
  state.review = null;
}
export function leaveReview(state, now = Date.now()) {
  finishReviewSession(state, now);
}
export function openHelp(state, id, { review = false, level } = {}) {
  const r = currentRecord(state, id, review);
  if (!r) return 0;
  const next =
    Number.isInteger(level) && level >= 1 && level <= 3 ? level : Math.min(3, r.draft.help + 1);
  r.draft.help = Math.max(r.draft.help, next);
  r.draft.helpOpen ??= [false, false, false];
  r.draft.helpOpen[next - 1] = true;
  r.maxHelp = Math.max(r.maxHelp, r.draft.help);
  if (state.errors[id]) state.errors[id].maxHelp = Math.max(state.errors[id].maxHelp, r.draft.help);
  return r.draft.help;
}
export function submitAnswer(state, bank, id, { review = false, now = Date.now() } = {}) {
  const question = getQuestion(bank, id),
    record = currentRecord(state, id, review);
  if (!question || !record)
    return { valid: false, kind: 'invalid', message: 'Spørgsmålet blev ikke fundet.' };
  const result = judgeAnswer(question, record.draft.answer, record.draft.unit, bank.units);
  if (!result.valid) {
    record.draft.feedback = result;
    return result;
  }
  const last = record.attempts.at(-1);
  if (
    last &&
    last.answer === record.draft.answer.trim() &&
    last.unit === record.draft.unit &&
    now - last.at >= 0 &&
    now - last.at < 600
  )
    return { ...result, duplicate: true };
  const attempt = {
    answer: record.draft.answer.trim(),
    unit: record.draft.unit,
    numericCorrect: result.numericCorrect,
    unitCorrect: result.unitCorrect,
    help: record.draft.help,
    at: now,
  };
  record.attempts.push(attempt);
  record.draft.feedback = result;
  const correct = result.kind === 'correct';
  if (!correct) {
    const error = (state.errors[id] ??= {
      questionId: id,
      category: question.category,
      elementId: question.elementId,
      wrongAttempts: 0,
      numericErrors: 0,
      unitErrors: 0,
      maxHelp: 0,
      status: 'active',
      masteredAt: null,
      lastAnswer: null,
      events: [],
    });
    error.wrongAttempts++;
    error.numericErrors += Number(!result.numericCorrect);
    error.unitErrors += Number(!result.unitCorrect);
    error.status = 'active';
    openHelp(state, id, { review });
    error.maxHelp = Math.max(error.maxHelp, record.draft.help);
    error.events.push({
      kind: 'error',
      review,
      numericCorrect: result.numericCorrect,
      unitCorrect: result.unitCorrect,
      at: now,
    });
  }
  const error = state.errors[id];
  if (error) {
    error.lastAnswer = clone(attempt);
    if (correct && review) {
      const mastered = attempt.help === 0;
      error.status = mastered ? 'mastered' : 'active';
      if (mastered) error.masteredAt = now;
      error.events.push({
        kind: mastered ? 'mastered' : 'correct-with-help',
        review: true,
        at: now,
      });
    }
  }
  return result;
}
export function activeErrors(state) {
  return Object.values(state.errors).filter((e) => e.status === 'active');
}
export function elementStats(state, bank, elementId) {
  const e = bank.elements.find((e) => e.id === elementId);
  if (!e) return null;
  const records = e.questionIds.map((id) => state.questions[id]);
  const answered = records.filter((r) => r.attempts.length).length;
  const correct = records.filter((r) => {
    const a = r.attempts.at(-1);
    return a?.numericCorrect && a.unitCorrect;
  }).length;
  const firstUnassisted = records.filter((r) => {
    const f = r.attempts[0],
      a = r.attempts.at(-1);
    return f?.numericCorrect && f.unitCorrect && f.help === 0 && a?.numericCorrect && a.unitCorrect;
  }).length;
  const afterRetries = records.filter((r) => {
    const f = r.attempts[0],
      a = r.attempts.at(-1);
    return a?.numericCorrect && a.unitCorrect && (!f.numericCorrect || !f.unitCorrect);
  }).length;
  const withHelp = records.filter((r) => {
    const a = r.attempts.at(-1);
    return a?.numericCorrect && a.unitCorrect && a.help > 0;
  }).length;
  return {
    answered,
    correct,
    firstUnassisted,
    afterRetries,
    withHelp,
    unanswered: e.questionIds.length - answered,
    total: e.questionIds.length,
    addedToErrors: e.questionIds.filter((id) =>
      state.questions[id].attempts.some((a) => !a.numericCorrect || !a.unitCorrect),
    ).length,
    status:
      answered === e.questionIds.length
        ? 'Gennemført'
        : answered ||
            state.positions?.[elementId] ||
            records.some((r) => r.draft.work || r.draft.answer || r.draft.unit || r.draft.help)
          ? 'I gang'
          : 'Ikke påbegyndt',
  };
}
export function categoryStats(state, bank) {
  return bank.categories
    .map((c) => {
      const qs = bank.questions.filter((q) => q.category === c.id),
        rs = qs.map((q) => state.questions[q.id]);
      return {
        ...c,
        answered: rs.filter((r) => r.attempts.length).length,
        wrongAttempts: rs
          .flatMap((r) => r.attempts)
          .filter((a) => !a.numericCorrect || !a.unitCorrect).length,
        active: activeErrors(state).filter((e) => e.category === c.id).length,
      };
    })
    .sort((a, b) => b.active - a.active || b.wrongAttempts - a.wrongAttempts);
}
export function resetElement(state, bank, elementId) {
  const e = bank.elements.find((e) => e.id === elementId);
  if (!e) return false;
  delete state.positions[elementId];
  for (const id of e.questionIds)
    state.questions[id] = { draft: freshDraft(), attempts: [], maxHelp: 0 };
  if (state.last.element === elementId)
    state.last = { element: null, question: null, view: 'overview' };
  return true;
}
export function resetRepetition(state) {
  state.errors = {};
  state.review = null;
  state.reviewHistory = [];
  if (state.last.element === 'review')
    state.last = { element: null, question: null, view: 'overview' };
}
export function restoreMedication(bank, raw) {
  if (object(raw) && raw.schema === 0) {
    raw = clone(raw);
    raw.schema = 1;
    raw.bankVersion ??= 1;
    raw.revision ??= 0;
    raw.errors ??= {};
    raw.review ??= null;
    raw.reviewHistory ??= [];
    raw.last ??= { element: null, question: null, view: 'overview' };
    for (const r of Object.values(raw.questions || {})) {
      r.draft = { ...freshDraft(), ...r.draft };
      r.attempts ??= [];
      r.maxHelp ??= r.draft.help;
    }
  }
  if (raw?.bankVersion > bank.version) throw Error('De gemte data kommer fra en nyere opgavebank.');
  if (
    !object(raw) ||
    raw.schema !== 1 ||
    !object(raw.questions) ||
    !object(raw.errors) ||
    !object(raw.last) ||
    !Number.isInteger(raw.revision) ||
    raw.revision < 0
  )
    throw Error('Ukendt format for gemt medicinregning.');
  const next = clone(raw),
    known = new Set(bank.questions.map((q) => q.id));
  const validDraft = (d) =>
    object(d) &&
    ['answer', 'unit', 'work'].every(
      (k) => typeof d[k] === 'string' && d[k].length <= (k === 'work' ? 20000 : 100),
    ) &&
    typeof d.simple === 'boolean' &&
    Number.isInteger(d.help) &&
    d.help >= 0 &&
    d.help <= 3;
  const validAttempt = (a) =>
    object(a) &&
    Boolean(parseDecimal(a.answer)) &&
    typeof a.unit === 'string' &&
    typeof a.numericCorrect === 'boolean' &&
    typeof a.unitCorrect === 'boolean' &&
    Number.isInteger(a.help) &&
    a.help >= 0 &&
    a.help <= 3 &&
    Number.isFinite(a.at);
  const validRecord = (r) => {
    const valid =
      object(r) &&
      validDraft(r.draft) &&
      Array.isArray(r.attempts) &&
      r.attempts.every(validAttempt) &&
      Number.isInteger(r.maxHelp) &&
      r.maxHelp >= 0 &&
      r.maxHelp <= 3;
    if (valid) {
      const d = r.draft;
      if (
        !Array.isArray(d.helpOpen) ||
        d.helpOpen.length !== 3 ||
        d.helpOpen.some((v) => typeof v !== 'boolean')
      )
        d.helpOpen = [1, 2, 3].map((level) => d.help >= level);
      const c = d.calculator;
      d.calculator = {
        open: c?.open === true,
        expression: typeof c?.expression === 'string' ? c.expression.slice(0, 200) : '',
        result: typeof c?.result === 'string' ? c.result.slice(0, 100) : '',
        error: typeof c?.error === 'string' ? c.error.slice(0, 200) : '',
      };
    }
    return valid;
  };
  for (const [id, r] of Object.entries(next.questions)) {
    if (!validRecord(r)) throw Error('En gemt besvarelse har ugyldigt format.');
    if (known.has(id)) {
      for (const a of r.attempts) {
        const result = judgeAnswer(getQuestion(bank, id), a.answer, a.unit, bank.units);
        if (!result.valid) throw Error('En gemt enhed er ugyldig.');
        a.numericCorrect = result.numericCorrect;
        a.unitCorrect = result.unitCorrect;
      }
    }
  }
  for (const q of bank.questions)
    next.questions[q.id] ??= { draft: freshDraft(), attempts: [], maxHelp: 0 };
  for (const error of Object.values(next.errors))
    if (
      !object(error) ||
      !['active', 'mastered'].includes(error.status) ||
      !['wrongAttempts', 'numericErrors', 'unitErrors'].every(
        (k) => Number.isInteger(error[k]) && error[k] >= 0,
      ) ||
      !Number.isInteger(error.maxHelp) ||
      error.maxHelp < 0 ||
      error.maxHelp > 3 ||
      !Array.isArray(error.events)
    )
      throw Error('Fejlopsamlingen kunne ikke læses.');
  if (!Array.isArray(next.reviewHistory) || next.reviewHistory.some((r) => !validRecord(r)))
    throw Error('Repetitionshistorikken kunne ikke læses.');
  if (next.review !== null && !validRecord(next.review))
    throw Error('Repetitionskladden kunne ikke læses.');
  if (next.review && !known.has(next.review.questionId)) next.review = null;
  next.positions = object(next.positions) ? next.positions : {};
  if (!['overview', 'question', 'summary', 'review'].includes(next.last.view))
    next.last = { element: null, question: null, view: 'overview' };
  return next;
}
export function bankErrors(bank, { release = false } = {}) {
  const errors = [],
    ids = new Set(),
    units = new Set(bank.units?.map((u) => u.id));
  if (release && (bank.elements?.length !== 7 || bank.questions?.length !== 49))
    errors.push('Udgivelsen skal have7 elementer og49 spørgsmål.');
  if (release && bank.categories?.length !== 7) errors.push('Syv emnekategorier kræves.');
  if (units.size !== bank.units?.length) errors.push('Enheder skal være unikke.');
  for (const q of bank.questions || []) {
    if (ids.has(q.id)) errors.push('Dublet-ID: ' + q.id);
    ids.add(q.id);
    if (!units.has(q.expected?.unit) || !parseDecimal(q.expected?.value))
      errors.push('Ugyldigt facit: ' + q.id);
    if (
      q.rounding !== null &&
      (!Number.isInteger(q.rounding?.digits) ||
        q.rounding.digits < 0 ||
        q.rounding.digits > 6 ||
        q.rounding.mode !== 'half-up')
    )
      errors.push('Ugyldig afrunding: ' + q.id);
    if (q.hints?.length !== 3) errors.push('Tre hjælpeniveauer kræves: ' + q.id);
    for (const mode of ['clinical', 'simple']) {
      if (!q.views?.[mode]?.trim()) errors.push('Tekst mangler: ' + q.id);
      for (const id of Object.keys(q.variables))
        if (!q.views[mode]?.includes('{{' + id + '}}'))
          errors.push('Markering mangler: ' + q.id + ' ' + mode + ' ' + id);
    }
    try {
      const result = calculate(q.formula, q.variables),
        rounded = q.rounding
          ? Math.round((result + Number.EPSILON) * 10 ** q.rounding.digits) /
            10 ** q.rounding.digits
          : result;
      if (
        !Number.isFinite(rounded) ||
        Math.abs(rounded - Number(q.expected.value)) > 1e-10 * Math.max(1, Math.abs(rounded))
      )
        errors.push('Beregning passer ikke med facit: ' + q.id);
    } catch {
      errors.push('Formelfejl: ' + q.id);
    }
    if (!q.sourceIds?.length) errors.push('Kilde mangler: ' + q.id);
  }
  for (const element of bank.elements || []) {
    const qs = bank.questions.filter((q) => q.elementId === element.id);
    if (
      (release && (qs.length !== 7 || new Set(qs.map((q) => q.category)).size !== 7)) ||
      new Set(element.questionIds).size !== element.questionIds.length ||
      element.questionIds.some((id) => !qs.some((q) => q.id === id))
    )
      errors.push('Elementets kategorier/spørgsmål er ufuldstændige: ' + element.id);
  }
  if (release && new Set(bank.questions.map((q) => q.riskGroup).filter(Boolean)).size !== 7)
    errors.push('Alle7 risikogrupper skal være dækket.');
  return errors;
}
