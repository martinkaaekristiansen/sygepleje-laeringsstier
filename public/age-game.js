import { agePath, TEST } from './age-catalog.js';
import { caseTransfer, introduction, references, tissue } from './age-content.js';
import { examResult, finishSection, latestAnswer, recordAnswer } from './age-progress.js';
import { questions } from './age-questions.js';
import { picture } from './age-visuals.js';
import { atrophyResult, more, para, sections } from './age-workspaces.js';
import { orderedChoices } from './kinetic-course-model.js';
import { pathRoute } from './learning-status.js';
import { esc } from './ui.js';

const steps = agePath.steps;
const home = '#/?semester=2';
const test = steps.at(-1);
const route = (step, detail) => pathRoute(agePath, step, detail);
const contents = (current) =>
  `<ol start="0">${steps
    .map(
      (step) =>
        `<li><a href="${route(step)}"${step.id === current ? ' aria-current="step"' : ''}>${esc(step.title)}</a></li>`,
    )
    .join('')}</ol>`;
const note = (value) =>
  more(
    'Frivillige faglige noter',
    `<label class="age-note">Dine observationer
  <textarea rows="3" maxlength="4000" aria-describedby="age-note-hint">${esc(value)}</textarea></label>
  <p id="age-note-hint">Gemmes på denne enhed. Undlad navne og andre personhenførbare oplysninger.</p>`,
  );
const sources = more(
  'Faglige kilder',
  `<ul>${references
    .map(([label, url]) => `<li><a href="${url}">${esc(label)}</a></li>`)
    .join('')}</ul>`,
);

export function mountAge(root, { initialStep, detail, record, save }) {
  // The catalogue is lightweight. Steps rendered here always use the current course definition.
  const part = Math.max(
    0,
    steps.findIndex(({ id }) => initialStep === id),
  );
  const step = steps[part];
  const exam = step.id === TEST;
  const section = sections[step.id];
  const values = {};
  const observer = new IntersectionObserver(
    ([entry]) => {
      entry.target.classList.toggle('age-visible', entry.isIntersecting);
    },
    { threshold: 0.1 },
  );
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let feedbackReady = false;
  let responseVersion = 0;
  let advancing = false;
  const query = (selector) => root.querySelector(selector);
  const persist = () => {
    record.updatedAt = Date.now();
    return save();
  };
  const course = exam ? (record.ageExam ??= {}) : null;
  const reviewing = exam && detail === 'repetition';
  const review = reviewing
    ? (course.review ??= { ids: examResult(record, questions).wrong.map(({ id }) => id), index: 0 })
    : null;
  const bank = review
    ? review.ids.flatMap((id) => questions.filter((question) => question.id === id))
    : questions;
  let position = exam ? Math.min(bank.length, Math.max(0, review?.index ?? course.index ?? 0)) : 0;

  const title = `<h1 id="lesson-heading" tabindex="-1">${esc(step.title)}</h1>`;
  const prev = part > 0 ? `<a href="${route(steps[part - 1])}">← Forrige del</a>` : '';
  const next = steps[part + 1];
  const advance = (label) =>
    `<a class="primary" data-age-continue href="${route(next)}">${label}</a>`;
  const introductionView = () => `<section class="ks-intro">
    <figure>${picture('age-patient.webp', 'Portræt af en ældre mand', 960, 640, 'class="kin-patient-image"')}
    <figcaption>Fiktivt portræt til undervisning</figcaption></figure>
    <div>${title}${introduction.map(para).join('')}${advance('Start undersøgelsen')}${note(record.notes['moed-aage'] || '')}</div>
  </section>`;
  const moduleView = () => `<article class="ks-lesson">
    <header class="ks-heading">${title}${para(section.intro)}${para(section.instruction)}</header>
    <div data-age-workspace></div><p class="ks-sr" role="status" data-age-announcement></p>
    ${['symptomer', 'sygepleje'].includes(step.id) ? `<p><a class="age-optional-link" href="${route(steps[0])}">Åbn dine frivillige noter hos Åge</a></p>` : ''}
    <div class="ks-navigation">${prev}${advance(next.id === TEST ? 'Start testen' : 'Fortsæt')}</div>
    ${step.id === 'sygepleje' ? sources : ''}
  </article>`;

  root.innerHTML = `<div class="ks-course age-game${paused ? ' age-paused' : ''}" data-age-step="${step.id}">
    <header class="age-top">
      <div><p class="ks-eyebrow">${esc(agePath.title)}</p><p>Del ${part} af 7</p>
        <progress value="${part + 1}" max="8" aria-label="Aktuel del i forløbet"></progress></div>
      <a href="${home}">Tilbage til oversigt</a>
      ${more('Indhold', contents(step.id))}
    </header>
    ${
      exam
        ? `<article class="ks-lesson">${title}<div data-age-exam></div></article>`
        : section
          ? moduleView()
          : introductionView()
    }
  </div>`;

  const drawWorkspace = (source) => {
    observer.disconnect();
    const workspace = query('[data-age-workspace]');
    workspace.innerHTML =
      section.view(values) +
      (workspaceHasAnimation()
        ? `<button type="button" class="ks-control age-motion" data-age-motion>${paused ? 'Afspil animation' : 'Sæt animation på pause'}</button>`
        : '');
    if (source) {
      query('[data-age-announcement]').textContent = query('[data-age-feedback]')?.innerText || '';
      query(
        source.matches('[data-select]')
          ? `[data-select="${source.dataset.select}"]`
          : `[data-option="${source.dataset.option}"][data-value="${source.dataset.value}"]`,
      )?.focus({ preventScroll: true });
    }
    const animated = query('.age-cell,.age-synapse,.age-swallow');
    if (animated) observer.observe(animated);
  };
  const workspaceHasAnimation = () =>
    step.id === 'medicin' ||
    (step.id === 'hjernen' && values.zoom === 1 && values.cell === 1) ||
    (step.id === 'komplikationer' && !values.compView);

  function resultView() {
    const summary = examResult(record, questions);
    const revisits = [...new Set(summary.wrong.map(({ section }) => section))];
    return `<h2 tabindex="-1" data-age-exam-focus>${summary.complete ? 'Du har gennemført testen' : 'Dine fremskridt'}</h2>
      <p class="ks-result"><strong>${summary.first} af ${summary.complete ? questions.length : summary.tried}</strong> korrekte ved første forsøg.</p>
      ${summary.corrected ? para(summary.corrected + ' svar rettet efter første forsøg.') : ''}
      ${revisits.length ? para('Anbefalet repetition · ' + revisits.map((id) => steps.find((s) => s.id === id).title).join(' · ')) : ''}
      ${para(caseTransfer)}
      <div class="age-result-actions">
        ${summary.wrong.length ? `<a class="primary" href="${route(test, 'repetition')}">Repetér dine fejl</a>` : ''}
        ${more('Genbesøg fagligt indhold', contents(TEST))}
        <a href="${home}">Tilbage til læringsstier</a>
      </div>`;
  }

  function drawExam(focus = false) {
    const question = bank[position];
    const current = question ? latestAnswer(record, question) : -1;
    feedbackReady = Boolean(question && (review ? review.choice !== undefined : current >= 0));
    query('[data-age-exam]').innerHTML = !question
      ? resultView()
      : `<p class="ks-eyebrow">${review ? 'Repetition' : 'Spørgsmål'} ${position + 1} af ${bank.length}</p>
      <h2 tabindex="-1" data-age-exam-focus>${esc(question.prompt)}</h2>
      <p>Vælg ét svar for at få feedback.</p>
      <div class="age-answers" role="group" aria-label="Svarmuligheder">${orderedChoices(
        question,
        11,
      )
        .map(
          (i) =>
            `<button type="button" class="ks-control" data-age-answer="${i}" aria-pressed="false">${esc(question.options[i][0])}</button>`,
        )
        .join('')}
      </div>
      <div data-age-answer-feedback role="status"></div>
      <div class="ks-navigation">${prev}<button class="primary" data-age-next type="button" hidden>${position + 1 < bank.length ? 'Næste spørgsmål' : 'Se dit resultat'}</button></div>`;
    if (feedbackReady) drawFeedback(review ? review.choice : current);
    if (focus) query('[data-age-exam-focus]').focus();
  }

  function drawFeedback(choice) {
    const question = bank[position];
    if (!question?.options[choice]) return;
    const right = choice === question.correct;
    root.querySelectorAll('[data-age-answer]').forEach((button) => {
      button.setAttribute('aria-pressed', Number(button.dataset.ageAnswer) === choice);
    });
    query('[data-age-answer-feedback]').innerHTML =
      `<div class="ks-explanation"><strong>${right ? 'Korrekt' : 'Ikke helt'}</strong>${para(question.options[choice][1])}
      <a href="${route(steps.find(({ id }) => id === question.section))}">Genbesøg den relevante del</a></div>`;
    query('[data-age-next]').hidden = false;
  }

  if (section) drawWorkspace();
  if (exam) drawExam();
  if (document.activeElement === document.body || document.activeElement?.id === 'main-content')
    query('#lesson-heading').focus({ preventScroll: true });

  const events = new AbortController();
  const listen = { signal: events.signal };
  document.addEventListener(
    'visibilitychange',
    () => {
      root.firstElementChild.classList.toggle('age-background', document.hidden);
    },
    listen,
  );
  root.addEventListener(
    'click',
    async (event) => {
      const action = event.target.closest('button,a');
      if (!action) return;
      const d = action.dataset;
      if ('ageContinue' in d) {
        finishSection(record, step.id);
        persist();
      }
      if ('option' in d) {
        values[d.option] = Number(d.value);
        drawWorkspace(action);
      }
      if ('ageMotion' in d) {
        paused = !paused;
        root.firstElementChild.classList.toggle('age-paused', paused);
        action.textContent = paused ? 'Afspil animation' : 'Sæt animation på pause';
      }
      if ('ageAnswer' in d && !advancing) {
        const question = bank[position];
        const inspected = Number(d.ageAnswer);
        const version = ++responseVersion;
        feedbackReady = false;
        recordAnswer(record, question, inspected, questions);
        if (review) review.choice = inspected;
        await persist();
        if (events.signal.aborted || version !== responseVersion) return;
        feedbackReady = true;
        drawFeedback(inspected);
      }
      if ('ageNext' in d && feedbackReady) {
        advancing = true;
        feedbackReady = false;
        position += 1;
        if (review) {
          review.index = position;
          delete review.choice;
          if (position === bank.length) delete course.review;
        } else {
          course.index = position;
        }
        await persist();
        if (events.signal.aborted) return;
        advancing = false;
        if (review && position === bank.length) {
          history.replaceState(null, '', route(test));
          query('[data-age-exam]').innerHTML = resultView();
          query('[data-age-exam-focus]').focus();
        } else {
          drawExam(true);
        }
      }
    },
    listen,
  );

  root.addEventListener(
    'change',
    (event) => {
      const key = event.target.dataset.select;
      if (event.target instanceof HTMLSelectElement && key) {
        values[key] = Number(event.target.value);
        drawWorkspace(event.target);
      }
    },
    listen,
  );

  root.addEventListener(
    'input',
    (event) => {
      if (event.target.dataset.select === 'atrophy') {
        const value = Number(event.target.value);
        values.atrophy = value;
        event.target.setAttribute('aria-valuetext', tissue[value === 0 ? 0 : 2][0]);
        const pane = query('[data-age-range-result]');
        pane.innerHTML = atrophyResult(values.brainView, value);
        query('[data-age-announcement]').textContent = tissue[value === 0 ? 0 : 2][1];
      }
      if (event.target.matches('textarea')) {
        record.notes['moed-aage'] = event.target.value;
        persist();
      }
    },
    listen,
  );

  if (review) persist();
  return () => {
    observer.disconnect();
    events.abort();
  };
}
