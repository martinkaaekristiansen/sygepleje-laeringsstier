export const stages = ['patient', 'sygdom', 'aarsager', 'vaev', 'undersoegelser', 'pleje', 'test'];

export const stateAt = (course, key, fallback) => course?.explore?.[key] ?? fallback;

export function answer(course, question, choice) {
  if (!question.options[choice]) return;
  const answers = (course.answers ??= {});
  const record = (answers[question.id] ??= { first: choice, seen: [] });
  if (!record.seen.includes(choice)) record.seen.push(choice);
  record.last = choice;
}

export function results(course, questions) {
  const tried = questions.filter(({ id }) => course.answers?.[id]);
  const first = tried.filter(({ id, correct }) => course.answers[id].first === correct);
  const review = tried.filter(({ id, correct }) => course.answers[id].first !== correct);
  const corrected = review.filter(({ id, correct }) => course.answers[id].seen.includes(correct));
  return { tried, first, review, corrected, complete: tried.length === questions.length };
}

export function orderedChoices(question, seed) {
  // Stable per question and attempt, including on reload and in another tab.
  let number = seed >>> 0;
  for (const letter of question.id) number = Math.imul(number ^ letter.charCodeAt(0), 16777619);
  const choices = question.options.map((_, index) => index);
  for (let i = choices.length - 1; i > 0; i--) {
    number = (Math.imul(number, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((number / 4294967296) * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}

export function roomChange(course, room, item) {
  const rooms = (course.rooms ??= {});
  const changes = (rooms[room] ??= {});
  if (changes[item]) delete changes[item];
  else changes[item] = true;
}

export function balance(factors, active) {
  const directions = new Set(
    factors
      .filter(({ id, direction }) => active.includes(id) && direction)
      .map(({ direction }) => direction),
  );
  return directions.size > 1 ? 'sammensat' : directions.values().next().value || 'lige';
}

export function question(id, section, prompt, correct, options) {
  return { id, section, prompt, correct, options };
}
