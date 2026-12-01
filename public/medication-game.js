import { medicationBank as defaultBank } from './medication-bank.js';
import {
  getQuestion,
  currentRecord,
  openQuestion,
  openHelp,
  submitAnswer,
  activeErrors,
  elementStats,
  categoryStats,
  leaveReview,
  resetElement,
  resetRepetition,
  bankErrors,
} from './medication-engine.js';
import { openMedicationStore } from './medication-storage.js';
import { mathHTML, formatNumber, calculatorResult } from './medication-math.js';
import { esc, download } from './ui.js';
const e = esc;
const button = (label, action, value = '', extra = '') =>
  `<button type="button" data-med="${action}" data-value="${e(value)}" ${extra}>${label}</button>`;
export function mountMedication(root, { bank = defaultBank, onProgress = () => {}, storage } = {}) {
  const errors = bankErrors(bank);
  if (errors.length) {
    root.textContent = 'Opgavebanken kunne ikke åbnes: ' + errors.join('; ');
    return () => {};
  }
  if (!storage) {
    try {
      storage = localStorage;
    } catch {
      storage = {
        getItem() {
          throw Error('Lager utilgængeligt');
        },
      };
    }
  }
  const store = openMedicationStore(bank, storage);
  let state = store.state,
    view = state.last.view || 'overview',
    questionId = state.last.question,
    elementId = state.last.element,
    filter = 'active',
    message = '',
    disposed = false;
  const scrolls = new Map();
  root.className = 'medication-training';
  const record = () => currentRecord(state, questionId, elementId === 'review');
  const unitLabel = (id) => bank.units.find((u) => u.id === id)?.label || '';
  const question = () => getQuestion(bank, questionId);
  const categoryLabel = (id) => bank.categories.find((c) => c.id === id)?.label || id;
  const summary = () => ({
    complete: bank.elements.every(
      (el) => elementStats(state, bank, el.id).answered === el.questionIds.length,
    ),
    activeErrors: activeErrors(state).length,
  });
  function save({ notify = false } = {}) {
    store.save();
    status();
    if (notify) onProgress(summary());
  }
  function status() {
    const el = root.querySelector('#med-save');
    if (el) {
      el.textContent = store.warning || message || 'Dine ændringer er gemt på denne enhed.';
      el.classList.toggle('med-warning', Boolean(store.warning));
    }
  }
  function remember() {
    state.last = { element: elementId, question: questionId, view };
  }
  function heading(title, sub = '') {
    return `<h1 id="med-heading" tabindex="-1">${e(title)}</h1>${sub ? `<p class="med-lead">${e(sub)}</p>` : ''}`;
  }
  function toolbar() {
    return `<div class="med-top"><a class="med-back" href="#/">← Læringsstier</a>${view === 'overview' ? '' : button('Elementoversigt', 'overview')}</div><p id="med-save" class="med-save" role="status"></p>`;
  }
  function overview() {
    return `${heading('Medicinregning', '7 emner · 49 opgaver · 3. semester')}<p>Vælg frit mellem elementerne. Du kan også starte med element 7.</p><div class="med-elements">${bank.elements
      .map((el) => {
        const s = elementStats(state, bank, el.id);
        return `<article class="med-element"><p class="med-eyebrow">Element ${el.number}</p><h2>${e(el.title)}</h2><p class="med-status">${s.status}</p><p>${s.answered} af ${s.total} besvaret · ${s.correct} korrekte</p><progress value="${s.answered}" max="${s.total}" aria-label="Element ${el.number}: ${s.answered} af ${s.total} besvaret"></progress>${button(s.answered || state.positions[el.id] ? 'Genoptag' : 'Start', 'element', el.id, 'class="primary"')}${s.answered ? button('Se opsummering', 'summary', el.id) : ''}</article>`;
      })
      .join(
        '',
      )}<article class="med-element med-review-card"><p class="med-eyebrow">Individuel repetition</p><h2>Træn dine fejl</h2><p>${activeErrors(state).length} spørgsmål klar til repetition</p><p>Repetér tidligere fejl. Korrekte svar uden hjælp markerer et spørgsmål som mestret.</p>${button('Åbn fejlopsamling', 'review', '', 'class="primary"')}${state.review ? button('Genoptag repetition', 'resume-review') : ''}</article></div><details class="med-secondary"><summary>Din træning på tværs af emner</summary>${topics()}</details><details class="med-secondary"><summary>Om træningen</summary><p>Opgaverne er fiktive regneøvelser til beregningsdelen af medicinhåndtering på 3. semester. De er ikke generelle doseringsvejledninger og vurderer ikke alle semesterets læringsmål.</p><p>Træningen understøtter at anvende og begrunde medicinhåndtering. Klinisk vurdering, farmakologi, ordination og rammedelegation kræver også andre kompetencer.</p></details>${dataTools()}`;
  }
  function topics() {
    return `<ul class="med-topics">${categoryStats(state, bank)
      .map(
        (c) =>
          `<li><strong>${e(c.label)}</strong><span>${c.answered} besvaret · ${c.wrongAttempts} fejl · ${c.active} til repetition</span></li>`,
      )
      .join('')}</ul>`;
  }
  function dataTools() {
    return `<details class="med-secondary"><summary>Dine data og nulstilling</summary><p>Data gemmes kun i denne browser. Nulstilling her ændrer ikke dine andre læringsaktiviteter.</p><div class="med-actions">${button('Eksportér træningsdata', 'export')}${store.original && store.warning ? button('Eksportér oprindelige data', 'original') : ''}${button('Nulstil repetitionshistorik', 'reset-review', '', 'class="med-destructive"')}${button('Nulstil hele Medicinregning', 'reset-all', '', 'class="med-destructive"')}</div></details>`;
  }
  function stemHTML(q, draft) {
    const text = q.views[draft.simple ? 'simple' : 'clinical'];
    return text
      .split('\n\n')
      .map(
        (p) =>
          `<p>${p
            .split(/(\{\{[^}]+\}\})/g)
            .map((s) => {
              const m = s.match(/^\{\{([^}]+)\}\}$/);
              if (!m) return e(s);
              const v = q.variables[m[1]];
              return `<span class="med-variable med-${e(v.role)}" data-variable="${e(m[1])}" ${draft.help >= 2 ? `aria-label="${e(v.label + ': ' + v.literal)}"` : ''}>${draft.help >= 2 ? `<span class="med-variable-label">${e(v.label)}: </span>` : ''}${e(v.literal)}</span>`;
            })
            .join('')}</p>`,
      )
      .join('');
  }
  function helpers(q, r) {
    const opened = r.draft.helpOpen || [1, 2, 3].map((n) => r.draft.help >= n);
    const contents = [
      q.hints[0].equations.map(([lhs, expr]) => mathHTML(lhs, expr)).join('') +
        `<dl class="med-definitions">${q.hints[0].definitions.map((v) => `<div><dt>${e(v.symbol === 'Vt' ? 'Vₜ' : v.symbol)}</dt><dd>${e(v.label)} · ${e(v.unit)}</dd></div>`).join('')}</dl>`,
      `<p>De relevante oplysninger markeres i opgaven med labels og farver.</p><dl class="med-variables">${q.hints[1].variables
        .map((id) => {
          const v = q.variables[id];
          return `<div class="med-${e(v.role)}"><dt>${e(v.label)} (${e(id === 'Vt' ? 'Vₜ' : id)})</dt><dd>${e(formatNumber(v.value))} ${e(v.unit)}</dd></div>`;
        })
        .join('')}</dl>`,
      mathHTML(q.outputSymbol, q.hints[2].expression, q.variables, true, q.outputUnit) +
        `<p>${e(q.hints[2].explanation)}</p><p>Udfør selv den sidste beregning.</p>`,
    ];
    return `<h2>Hjælp til opgaven</h2><div class="med-hint-row">${['Formlen', 'Relevante tal', 'Udregningen'].map((title, i) => `<section class="med-hint" data-hint="${i + 1}" style="--hint-column:${i + 1}"><button type="button" class="med-hint-toggle" id="med-hint-toggle-${i + 1}" data-med="help" data-value="${i + 1}" aria-expanded="${Boolean(opened[i])}" aria-controls="med-hint-content-${i + 1}"><span>Hjælp ${i + 1}</span><strong>${title}</strong><span aria-hidden="true">${opened[i] ? '−' : '+'}</span></button><div class="med-hint-content" id="med-hint-content-${i + 1}" ${opened[i] ? '' : 'hidden'}>${contents[i]}</div></section>`).join('')}</div>`;
  }
  function calculatorHTML(r) {
    const c = r.draft.calculator || { open: false, expression: '', result: '', error: '' };
    return `<aside class="med-calculator" aria-label="Lommeregner"><button type="button" id="med-calc-toggle" data-med="calc-toggle" aria-expanded="${c.open}" aria-controls="med-calc-panel">Lommeregner <span aria-hidden="true">${c.open ? '−' : '+'}</span></button><div id="med-calc-panel" ${c.open ? '' : 'hidden'}><label for="med-calc-expression">Regneudtryk<input type="text" inputmode="decimal" id="med-calc-expression" maxlength="200" autocomplete="off" value="${e(c.expression)}" aria-describedby="med-calc-result"></label><output id="med-calc-result" aria-live="polite">${e(c.error || (c.result ? 'Resultat: ' + c.result : 'Brug komma eller punktum.'))}</output><div class="med-calc-keys">${[
      ['C', 'Ryd lommeregner'],
      ['⌫', 'Slet sidste tegn'],
      ['(', 'Venstre parentes'],
      [')', 'Højre parentes'],
      ['7', '7'],
      ['8', '8'],
      ['9', '9'],
      ['÷', 'Divider'],
      ['4', '4'],
      ['5', '5'],
      ['6', '6'],
      ['×', 'Gang'],
      ['1', '1'],
      ['2', '2'],
      ['3', '3'],
      ['−', 'Minus'],
      ['0', '0'],
      [',', 'Decimaltegn'],
      ['%', 'Procent'],
      ['+', 'Plus'],
      ['√', 'Kvadratrod'],
      ['²', 'Kvadrat'],
      ['=', 'Beregn'],
    ]
      .map(([key, label]) =>
        button(
          e(key),
          'calc-key',
          key,
          `aria-label="${e(label)}" ${key === '=' ? 'class="primary med-calc-equals"' : ''}`,
        ),
      )
      .join('')}</div></div></aside>`;
  }
  function updateCalculator() {
    const c = record().draft.calculator;
    const field = root.querySelector('#med-calc-expression');
    if (field.value !== c.expression) field.value = c.expression;
    root.querySelector('#med-calc-panel').hidden = !c.open;
    root.querySelector('#med-calc-toggle').setAttribute('aria-expanded', String(c.open));
    root.querySelector('#med-calc-toggle span').textContent = c.open ? '−' : '+';
    root.querySelector('#med-calc-result').textContent =
      c.error || (c.result ? 'Resultat: ' + c.result : 'Brug komma eller punktum.');
  }
  function calculatorKey(key) {
    const c = record().draft.calculator;
    c.error = '';
    if (key === 'C') {
      c.expression = '';
      c.result = '';
    } else if (key === '⌫') {
      c.expression = c.expression.slice(0, -1);
      c.result = '';
    } else if (key === '=') {
      try {
        c.result = calculatorResult(c.expression);
      } catch (error) {
        c.result = '';
        c.error = error.message;
      }
    } else {
      if (c.result) c.expression = /^[+−×÷%²]$/.test(key) ? c.result : '';
      c.result = '';
      const token = key === '√' ? '√(' : key;
      if (c.expression.length + token.length <= 200) c.expression += token;
      else c.error = 'Udtrykket er for langt.';
    }
    save();
    updateCalculator();
  }
  function feedback(q, r) {
    const f = r.draft.feedback;
    if (!f) return '';
    return `<p class="med-feedback ${f.kind === 'correct' ? 'med-correct' : f.kind === 'invalid' ? 'med-invalid' : 'med-try'}"><strong>${f.kind === 'correct' ? '✓ ' : ''}${e(f.message)}</strong></p>${f.kind === 'correct' && q.safety[r.draft.simple ? 'simple' : 'clinical'] ? `<p class="med-safety">${e(q.safety[r.draft.simple ? 'simple' : 'clinical'])}</p>` : ''}${elementId === 'review' && f.kind === 'correct' ? `<p>${state.errors[q.id]?.status === 'mastered' ? 'Spørgsmålet er mestret og fjernet fra den aktive repetitionskø.' : 'Du svarede med hjælp. Spørgsmålet bliver i køen til en ny repetition.'}</p>` : ''}`;
  }
  function questionView() {
    const q = question(),
      r = record();
    if (!q || !r) {
      view = 'overview';
      return overview();
    }
    const review = elementId === 'review',
      el = bank.elements.find((el) => el.id === q.elementId),
      s = elementStats(state, bank, q.elementId),
      position = el.questionIds.indexOf(q.id) + 1;
    return `<div class="med-question-meta"><p class="med-eyebrow">${review ? 'Træn dine fejl · oprindeligt element ' + el.number : 'Element ' + el.number}</p><p>Spørgsmål ${position} af ${el.questionIds.length}</p><progress value="${s.answered}" max="${s.total}" aria-label="${s.answered} af ${s.total} besvaret i elementet"></progress><p id="med-progress-text" class="med-help">${s.answered} af ${s.total} besvaret i elementet</p><p class="med-category">${e(categoryLabel(q.category))}</p></div><h1 id="med-heading" class="med-question-title" tabindex="-1">${review ? 'Repetér opgaven' : 'Din regneopgave'}</h1><label class="med-toggle"><input type="checkbox" id="med-simple" ${r.draft.simple ? 'checked' : ''}>Vis kun regneopgaven</label><section id="med-stem" class="med-stem ${r.draft.help >= 2 ? 'med-marked' : ''}" aria-label="Regneopgave">${stemHTML(q, r.draft)}</section><div id="med-hints">${helpers(q, r)}</div><form id="med-answer-form"><div class="med-workspace"><div class="med-scratch"><label for="med-work">Dine mellemregninger</label><textarea id="med-work" data-med-field="work" maxlength="20000" placeholder="Skriv din formel og dine mellemregninger her...">${e(r.draft.work)}</textarea><p class="med-help">Dine mellemregninger gemmes, men bedømmes ikke automatisk.</p></div>${calculatorHTML(r)}</div><div class="med-answer-row"><label for="med-answer">Dit numeriske facit<input id="med-answer" data-med-field="answer" inputmode="decimal" type="text" autocomplete="off" maxlength="80" value="${e(r.draft.answer)}" aria-describedby="med-number-help med-feedback"></label><label for="med-unit">Enhed<select id="med-unit" data-med-field="unit"><option value="">Vælg enhed …</option>${bank.units.map((u) => `<option value="${e(u.id)}" ${r.draft.unit === u.id ? 'selected' : ''}>${e(u.label)}</option>`).join('')}</select></label></div><p id="med-number-help" class="med-help">Skriv tal uden tusindtalsseparator. Både komma og punktum kan bruges som decimaltegn.</p><button class="primary med-check" type="submit">Kontrollér svar</button></form><div id="med-feedback" aria-live="polite" aria-atomic="true">${feedback(q, r)}</div>${navigation(q, el, review)}<details class="med-secondary"><summary>Dine besvarelser i dette forsøg</summary><div id="med-attempt-history">${attemptHistory(r)}</div></details>`;
  }
  function attemptHistory(r) {
    return `<p>${r.attempts.length} gyldige forsøg. Hjælpeniveau ${r.draft.help} af 3.</p><ol>${r.attempts.map((a) => `<li>${e(a.answer)} ${e(unitLabel(a.unit))} · ${a.numericCorrect && a.unitCorrect ? 'Korrekt' : 'Prøv igen'} · hjælp ${a.help}</li>`).join('') || '<li>Intet svar kontrolleret endnu.</li>'}</ol>`;
  }
  function navigation(q, el, review) {
    if (review)
      return `<nav class="med-navigation" aria-label="Repetition">${button('Til fejlopsamlingen', 'review')}${button('Næste repetition', 'next-review', '', 'class="secondary"')}${button('Se det ordinære element', 'element', q.elementId)}</nav>`;
    const i = el.questionIds.indexOf(q.id);
    return `<nav class="med-navigation" aria-label="Spørgsmålsnavigation"><div class="med-actions">${button('← Forrige', 'previous', '', i === 0 ? 'disabled' : '')}${i + 1 < el.questionIds.length ? button(rAnswered(q.id) ? 'Næste →' : 'Næste / spring over →', 'next', '', 'class="secondary"') : button('Se opsummering', 'summary', el.id, 'class="secondary"')}</div><details><summary>Vælg spørgsmål</summary><div class="med-question-links">${el.questionIds.map((id, j) => button(`${j + 1}. ${e(categoryLabel(getQuestion(bank, id).category))}${rAnswered(id) ? ' · besvaret' : ''}`, 'question', id, `aria-current="${id === q.id ? 'step' : 'false'}"`)).join('')}</div></details></nav>`;
  }
  const rAnswered = (id) => state.questions[id].attempts.length > 0;
  function statsView() {
    const el = bank.elements.find((el) => el.id === elementId),
      s = el && elementStats(state, bank, elementId);
    if (!el) return overview();
    return `${heading('Element ' + el.number + ' · opsummering', el.title)}<p class="med-status">${s.status}</p><dl class="med-statistics">${[
      ['Besvarede spørgsmål', s.answered],
      ['Korrekt besvarede', s.correct],
      ['Korrekte i første forsøg uden hjælp', s.firstUnassisted],
      ['Korrekte efter flere forsøg', s.afterRetries],
      ['Korrekte med hjælp', s.withHelp],
      ['Ubesvarede', s.unanswered],
      ['Tilføjet fejlopsamlingen', s.addedToErrors],
    ]
      .map(([l, n]) => `<div><dt>${l}</dt><dd>${n}</dd></div>`)
      .join(
        '',
      )}</dl><p>Dette er træning. “Gennemført” betyder, at alle spørgsmål er forsøgt. Opgaver kan genåbnes, og der bruges ingen beståelsesgrænse.</p><div class="med-question-links">${el.questionIds
      .map((id, i) => {
        const r = state.questions[id],
          a = r.attempts.at(-1);
        return button(
          `${i + 1}. ${e(categoryLabel(getQuestion(bank, id).category))} · ${!a ? 'Ubesvaret' : a.numericCorrect && a.unitCorrect ? 'Korrekt' : 'Øv igen'}`,
          'question',
          id,
        );
      })
      .join(
        '',
      )}</div><div class="med-actions">${button('Træn dine fejl', 'review', '', 'class="primary"')}${button('Elementoversigt', 'overview')}${button('Nulstil dette element', 'reset-element', el.id, 'class="med-destructive"')}</div>`;
  }
  function reviewView() {
    const list = Object.values(state.errors).filter(
      (e) => filter === 'all' || e.status === (filter === 'mastered' ? 'mastered' : 'active'),
    );
    return `${heading('Træn dine fejl', activeErrors(state).length + ' spørgsmål klar til repetition')}<p>En fejl bliver husket, også når du senere svarer korrekt i det ordinære element. Et korrekt repetitionssvar uden hjælp markerer opgaven som mestret.</p><label for="med-review-filter">Vis<select id="med-review-filter"><option value="active" ${filter === 'active' ? 'selected' : ''}>Aktuelle fejl</option><option value="mastered" ${filter === 'mastered' ? 'selected' : ''}>Tidligere mestrede fejl</option><option value="all" ${filter === 'all' ? 'selected' : ''}>Hele fejlhistorikken</option></select></label>${state.review ? button('Genoptag igangværende repetition', 'resume-review', '', 'class="primary"') : ''}<div class="med-review-list">${
      list
        .map((error) => {
          const q = getQuestion(bank, error.questionId);
          if (!q) return '';
          const el = bank.elements.find((el) => el.id === q.elementId);
          return `<article><h2>Element ${el.number} · spørgsmål ${q.number}</h2><p>${e(categoryLabel(q.category))} · ${error.status === 'mastered' ? 'Mestret' : 'Klar til repetition'}</p><p>${error.wrongAttempts} forkerte forsøg · talfejl ${error.numericErrors} · enhedsfejl ${error.unitErrors} · højeste hjælp ${error.maxHelp}</p>${button(error.status === 'mastered' ? 'Træn igen' : 'Repetér', 'repeat', q.id, 'class="secondary"')}</article>`;
        })
        .join('') ||
      '<p>Der er ingen spørgsmål i dette udvalg. Fejl fra dine kommende besvarelser tilføjes automatisk.</p>'
    }</div><details class="med-secondary"><summary>Tidligere repetitionsforsøg</summary><ul>${
      state.reviewHistory
        .map((r) => {
          const q = getQuestion(bank, r.questionId);
          return `<li>${e(q ? 'Element ' + Number(q.elementId.slice(1)) + ' · spørgsmål ' + q.number : 'Tidligere spørgsmål')} · ${r.attempts.length} forsøg · ${r.mastered ? 'mestret uden hjælp' : 'kan repeteres igen'}</li>`;
        })
        .join('') || '<li>Ingen afsluttede repetitionsforsøg endnu.</li>'
    }</ul></details>${topics()}${dataTools()}`;
  }
  function render({ restore = false } = {}) {
    if (disposed) return;
    const y = scrollY;
    root.innerHTML =
      toolbar() +
      `<div class="med-content">${view === 'question' ? questionView() : view === 'summary' ? statsView() : view === 'review' ? reviewView() : overview()}</div>`;
    status();
    if (restore) scrollTo(0, y);
    else {
      root.querySelector('#med-heading')?.focus({ preventScroll: true });
      scrollTo(0, 0);
    }
  }
  function go(next) {
    scrolls.set(view + ':' + (questionId || ''), scrollY);
    view = next;
    remember();
    save();
    render();
  }
  function startElement(id) {
    const el = bank.elements.find((e) => e.id === id);
    if (!el) return;
    if (state.review) leaveReview(state);
    const saved = state.positions[id],
      qid = el.questionIds.includes(saved) ? saved : el.questionIds[0];
    startQuestion(qid);
  }
  function startQuestion(id, { review = false, resume = false } = {}) {
    const q = getQuestion(bank, id);
    if (!q) return;
    if (!resume && !openQuestion(state, bank, id, { review })) return;
    elementId = review ? 'review' : q.elementId;
    questionId = id;
    view = 'question';
    remember();
    save();
    render();
  }
  function patchQuestion() {
    const q = question(),
      r = record();
    const y = scrollY;
    root.querySelector('#med-stem').innerHTML = stemHTML(q, r.draft);
    root.querySelector('#med-stem').classList.toggle('med-marked', r.draft.help >= 2);
    root.querySelector('#med-feedback').innerHTML = feedback(q, r);
    root.querySelector('#med-hints').innerHTML = helpers(q, r);
    const el = bank.elements.find((e) => e.id === q.elementId),
      stats = elementStats(state, bank, el.id),
      bar = root.querySelector('.med-question-meta progress');
    bar.value = stats.answered;
    bar.setAttribute('aria-label', stats.answered + ' af ' + stats.total + ' besvaret i elementet');
    root.querySelector('#med-progress-text').textContent =
      stats.answered + ' af ' + stats.total + ' besvaret i elementet';
    root.querySelector('#med-attempt-history').innerHTML = attemptHistory(r);
    const next = root.querySelector('[data-med=next]');
    if (next) next.textContent = rAnswered(q.id) ? 'Næste →' : 'Næste / spring over →';
    const jump = root.querySelector(`[data-med=question][data-value="${CSS.escape(q.id)}"]`);
    if (jump)
      jump.textContent =
        q.number + '. ' + categoryLabel(q.category) + (rAnswered(q.id) ? ' · besvaret' : '');
    scrollTo(0, y);
  }
  function click(event) {
    const b = event.target.closest('[data-med]');
    if (!b || !root.contains(b)) return;
    const { med: action, value } = b.dataset;
    message = '';
    if (action === 'element') startElement(value);
    else if (action === 'question') startQuestion(value);
    else if (action === 'overview') {
      if (elementId === 'review' && state.review) leaveReview(state);
      elementId = null;
      go('overview');
    } else if (action === 'summary') {
      if (state.review) leaveReview(state);
      elementId = value;
      go('summary');
    } else if (action === 'review') {
      if (state.review) leaveReview(state);
      elementId = 'review';
      go('review');
    } else if (action === 'repeat') startQuestion(value, { review: true });
    else if (action === 'resume-review' && state.review)
      startQuestion(state.review.questionId, { review: true, resume: true });
    else if (action === 'next-review') {
      const queue = activeErrors(state),
        next = queue.find((e) => e.questionId !== questionId) || queue[0];
      if (next) startQuestion(next.questionId, { review: true });
      else {
        leaveReview(state);
        go('review');
      }
    } else if (action === 'next' || action === 'previous') {
      const el = bank.elements.find((e) => e.id === elementId),
        index = el.questionIds.indexOf(questionId) + (action === 'next' ? 1 : -1);
      if (el.questionIds[index]) startQuestion(el.questionIds[index]);
    } else if (action === 'help') {
      const r = record(),
        level = Number(value);
      r.draft.helpOpen ??= [1, 2, 3].map((n) => r.draft.help >= n);
      if (r.draft.helpOpen[level - 1]) r.draft.helpOpen[level - 1] = false;
      else openHelp(state, questionId, { review: elementId === 'review', level });
      save();
      patchQuestion();
      root.querySelector('#med-hint-toggle-' + level)?.focus({ preventScroll: true });
    } else if (action === 'calc-toggle') {
      const r = record();
      r.draft.calculator ??= { open: false, expression: '', result: '', error: '' };
      r.draft.calculator.open = !r.draft.calculator.open;
      save();
      updateCalculator();
    } else if (action === 'calc-key') {
      calculatorKey(value);
    } else if (action === 'reset-element') {
      const el = bank.elements.find((e) => e.id === value);
      if (
        confirm(
          `Nulstil element ${el.number}? De syv ordinære besvarelser, mellemregninger, forsøg og hjælp slettes. Fejlopsamling og repetitionshistorik bevares. Andre elementer og læringsaktiviteter ændres ikke.`,
        )
      ) {
        resetElement(state, bank, value);
        elementId = value;
        view = 'summary';
        remember();
        save({ notify: true });
        render();
      }
    } else if (action === 'reset-review') {
      if (
        confirm(
          'Slet fejlopsamlingen og hele repetitionshistorikken? Ordinære besvarelser og andre læringsaktiviteter bevares. Nye fejl bliver registreret igen.',
        )
      ) {
        resetRepetition(state);
        view = 'overview';
        elementId = null;
        remember();
        save({ notify: true });
        render();
      }
    } else if (action === 'reset-all') {
      if (
        confirm(
          'Nulstil hele Medicinregning? Alle49 besvarelser, mellemregninger, forsøg, fejl og repetition slettes. Dødelig dosis og andre læringsaktiviteter ændres ikke.',
        )
      ) {
        try {
          state = store.reset();
          view = 'overview';
          elementId = null;
          questionId = null;
          save({ notify: true });
          render();
        } catch {
          message = 'Browseren tillader ikke nulstilling af lageret.';
          status();
        }
      }
    } else if (action === 'export')
      download(
        { kind: 'medicinregning', bankVersion: bank.version, state },
        'medicinregning-traeningsdata.json',
      );
    else if (action === 'original')
      download({ original: store.original }, 'medicinregning-oprindelige-data.json');
  }
  function input(event) {
    const el = event.target;
    if (el.id === 'med-calc-expression') {
      const c = record().draft.calculator;
      c.expression = el.value;
      c.result = '';
      c.error = '';
      save();
      updateCalculator();
      return;
    }
    if (el.id === 'med-simple') {
      const r = record();
      r.draft.simple = el.checked;
      save();
      patchQuestion();
      return;
    }
    if (el.id === 'med-review-filter') {
      filter = el.value;
      render({ restore: true });
      root.querySelector('#med-review-filter')?.focus({ preventScroll: true });
      return;
    }
    if (el.dataset.medField) {
      const r = record();
      if (r && ['work', 'answer', 'unit'].includes(el.dataset.medField)) {
        r.draft[el.dataset.medField] = el.value;
        save();
      }
    }
  }
  function submit(event) {
    if (event.target.id !== 'med-answer-form') return;
    event.preventDefault();
    const result = submitAnswer(state, bank, questionId, { review: elementId === 'review' });
    if (result.duplicate) return;
    save({ notify: result.valid });
    patchQuestion();
  }
  function otherTab(event) {
    if (event.key === 'medicinregning:v1') {
      message = 'Medicinregning er ændret i en anden fane. Genindlæs for at hente de seneste data.';
      status();
    }
  }
  function keydown(event) {
    if (event.target.id === 'med-calc-expression' && event.key === 'Enter') {
      event.preventDefault();
      calculatorKey('=');
    }
  }
  const handlers = { click, input, change: input, submit, keydown };
  Object.entries(handlers).forEach(([key, fn]) => root.addEventListener(key, fn));
  window.addEventListener('storage', otherTab);
  if (view === 'question' && (!question() || !record())) {
    view = 'overview';
    elementId = null;
  }
  if (view === 'summary' && !bank.elements.some((e) => e.id === elementId)) view = 'overview';
  render();
  return () => {
    disposed = true;
    Object.entries(handlers).forEach(([key, fn]) => root.removeEventListener(key, fn));
    window.removeEventListener('storage', otherTab);
  };
}
