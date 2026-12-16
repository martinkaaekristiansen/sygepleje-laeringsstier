import { TEST } from './age-catalog.js';
import { chooseAnswer } from './quiz.js';

const answerIndex = (table, question) =>
  question.options.findIndex((_, i) => String(i) === table?.[TEST]?.[question.id]);

export const latestAnswer = (record, question) => answerIndex(record.answers, question);

export function examResult(record, questions) {
  const tried = questions.filter((question) => answerIndex(record.firstAnswers, question) >= 0);
  const first = tried.filter((q) => answerIndex(record.firstAnswers, q) === q.correct);
  const wrong = tried.filter((q) => latestAnswer(record, q) !== q.correct);
  return {
    tried: tried.length,
    first: first.length,
    corrected: tried.length - first.length - wrong.length,
    wrong,
    complete: tried.length === questions.length,
  };
}

export function recordAnswer(record, question, selected, questions) {
  if (!Number.isInteger(selected) || !question.options[selected]) return;
  const previous = latestAnswer(record, question);
  const { answer } = chooseAnswer(
    { a: question.options, correct: question.correct },
    previous,
    selected,
  );
  const first = ((record.firstAnswers ??= {})[TEST] ??= {});
  first[question.id] ??= String(answer);
  (record.answers[TEST] ??= {})[question.id] = String(answer);
  const summary = examResult(record, questions);
  record.ageReviewCount = summary.wrong.length;
  if (summary.complete && !record.done.includes(TEST)) record.done.push(TEST);
}

export function finishSection(record, id) {
  if (!record.done.includes(id)) record.done.push(id);
}
