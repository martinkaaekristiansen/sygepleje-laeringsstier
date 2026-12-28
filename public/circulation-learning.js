import { ACTIVITIES, BLOOD_LEVELS } from './circulation-data.js';
import { CIRCULATION_CONFIG as config } from './circulation-config.js';
import { newDraft, assess, saveResult, repetitionNeeds } from './circulation-engine.js';
import { orderView, moveCard } from './circulation-order.js';
import { contextView } from './circulation-context.js';
import { esc } from './ui.js';
const views = { order: orderView, context: contextView };
export function mountCirculation(root, { record, initialActivity = 'order', save, onActivity }) {
  const data = (record.circulation ??= { level: 'easy', drafts: {}, results: {}, errors: {} });
  let saveNumber = 0;
  let activity = Object.hasOwn(views, initialActivity) ? initialActivity : 'order',
    drag = null,
    disposed = false,
    saving = false;
  const key = () => `${data.level}:${activity}`,
    draft = () => (data.drafts[key()] ??= newDraft(data.level, activity)),
    store = () => {
      record.updatedAt = Date.now();
      return save();
    };
  function draw(focus) {
    drag = null;
    const d = draft(),
      result = d.result,
      stats = data.results[key()],
      title = ACTIVITIES.find((a) => a[0] === activity)[1];
    const level = BLOOD_LEVELS[data.level];
    const needs = Object.entries(repetitionNeeds(data, data.level)).sort((a, b) => b[1] - a[1]);
    const actions = `<div class="activity-actions">
      ${result && !result.passed ? '<button class="primary" data-edit>Ret besvarelsen</button>' : ''}
      ${result?.passed && activity === 'order' ? '<button class="primary" data-next>Hvor er blodcellen? →</button>' : ''}
      <button class="secondary" data-new>Start et nyt forsøg</button>
      ${needs.length ? '<button class="secondary" data-repeat>Træn mine fejl</button>' : ''}
    </div>`;
    root.innerHTML = `<section class="circulation-learning">
      <a class="circulation-back" href="#/">← Til læringsstier</a>
      <div class="circulation-hero">
        <div class="eyebrow">ANATOMI OG FYSIOLOGI · 15 MIN.</div>
        <h1 id="lesson-heading" tabindex="-1">Kan du finde vej<br>gennem kredsløbet?</h1>
        <p>Følg blodcellen fra aorta til højre overarm, videre gennem hjertet og højre lunge og tilbage til aorta.</p>
        <a href="#/sti/blodcellens-rejse/blood-${level.id}">Se ruten i Blodcellens rejse →</a>
      </div>
      <div class="circulation-controls">
        <label>Sværhedsgrad<select data-level>${Object.values(BLOOD_LEVELS)
          .map(
            (l) =>
              `<option value="${l.id}" ${level === l ? 'selected' : ''}>${l.name}${activity === 'order' ? ' · ' + l.steps.length + ' kort' : ''}</option>`,
          )
          .join('')}</select></label>
        <nav class="activity-tabs" aria-label="Aktiviteter">${ACTIVITIES.map(([id, label], i) => {
          const r = data.results[`${level.id}:${id}`];
          return `<button data-activity="${id}" aria-current="${activity === id ? 'step' : 'false'}"><b>${i + 1}</b><span>${label}<small>${r?.last?.passed ? '✓ Senest bestået' : r?.passed ? '✓ Tidligere bestået' : r ? 'Afleveret – øv videre' : 'Ikke afleveret'}</small></span></button>`;
        }).join('')}</nav>
      </div>
      <div class="circulation-work">
        <div class="activity-heading">
          <h2 tabindex="-1" id="activity-title">${title}</h2>
          <span>${activity === 'order' ? level.steps.length + ' kort' : '<span data-count aria-live="polite"></span>'} · Beståelse ${config.trainingPass} %</span>
          ${stats ? `<p class="activity-stats">${stats.attempts} forsøg · bedste resultat ${stats.best} % · senest ${new Date(stats.lastDate).toLocaleDateString('da-DK')}</p>` : ''}
        </div>
        ${
          result
            ? renderResult(result, actions)
            : `
          <form class="activity-form">${views[activity](level.id, d)}
            <button class="primary" type="submit">Kontrollér besvarelsen</button>
          </form>${actions}`
        }
        <details class="error-overview"><summary>Områder til repetition (${needs.length})</summary>
          <p>Efter to korrekte besvarelser i træk på et område afsluttes repetitionen. Tidligere fejl bevares i historikken.</p>
          <ul>${needs.map(([id, count]) => `<li>${esc(level.steps.find((n) => n.id === id)?.name || id)} · ${count} ${count === 1 ? 'fejl' : 'fejl i alt'}</li>`).join('') || '<li>Ingen aktuelle øvepunkter.</li>'}</ul>
        </details>
        <p class="circulation-save" role="status">Svar og resultater gemmes på denne enhed.</p>
      </div>
    </section>`;
    updateCount();
    if (focus) {
      const target = root.querySelector(focus);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: focus.includes('title') ? 'start' : 'nearest' });
    }
  }
  function updateCount() {
    const count = root.querySelector('[data-count]');
    if (!count) return;
    const d = draft();
    const answered = d.locations
      .flatMap((i) => Object.values(d.answers[i] || {}))
      .filter(Boolean).length;
    count.textContent = `${answered} af ${d.locations.length * 4} besvaret`;
  }
  function renderResult(r, actions) {
    const context = r.activity === 'context';
    const feedback = (item) => `<div class="${item.correct ? 'correct' : 'incorrect'}">
      <strong>${item.correct ? '✓' : '↻'} ${esc(item.expected)}</strong>
      ${item.correct ? '' : `<p>Dit svar: ${esc(item.answer)}</p>`}
    </div>`;
    const rows = [];
    // Context results contain four answers per location, with one shared explanation.
    const size = context ? 4 : 1;
    for (let i = 0; i < r.items.length; i += size) {
      const group = r.items.slice(i, i + size);
      const error = group.find((item) => !item.correct);
      rows.push(`<li>${context ? `<h3>${esc(group[0].name)}</h3>` : ''}
        ${group.map(feedback).join('')}
        ${error ? `<p>${esc(error.explanation)}</p>` : ''}</li>`);
    }
    return `<section class="assessment-result" aria-labelledby="result-title">
      <div class="result-banner ${r.passed ? 'passed' : ''}">
        <h2 id="result-title" tabindex="-1">${r.passed ? '✓ Bestået' : 'Øv videre'} · ${r.percent} %</h2>
        <p>${r.correct} af ${r.total} korrekte svar · ${r.errors} fejl · Krav: ${r.threshold} % på ${BLOOD_LEVELS[r.level].name.toLowerCase()} niveau</p>
        ${actions}
      </div>
      <h3>Gennemgå dine svar</h3>
      <ol>${rows.join('')}</ol>
      <button class="secondary" data-top>↑ Tilbage til resultatet</button>
    </section>`;
  }
  async function persistFeedback() {
    const number = ++saveNumber;
    const pending = root.querySelector('.circulation-save');
    if (pending) pending.textContent = 'Gemmer…';
    const ok = await store();
    if (!disposed && number === saveNumber) {
      const status = root.querySelector('.circulation-save');
      if (status)
        status.textContent = ok
          ? 'Gemt på denne enhed. Aflevering og faglig beståelse registreres hver for sig.'
          : 'Ikke gemt endnu. Brug »Prøv at gemme igen« øverst på siden.';
    }
  }
  // Only names change when a card moves. Keep the numbered slots, controls
  // and their option lists mounted, including during repeated keyboard moves.
  function reorder(from, to, delta = 0) {
    const d = draft();
    moveCard(d, from, to);
    const route = BLOOD_LEVELS[data.level].steps;
    for (let i = Math.min(from, to); i <= Math.max(from, to); i++) {
      const row = root.querySelector(`[data-card="${i}"]`);
      const name = route[d.answers[i]].name;
      row.querySelector('strong').textContent = name;
      row.querySelector('[data-move$=":-1"]').setAttribute('aria-label', `Flyt ${name} op`);
      row.querySelector('[data-move$=":1"]').setAttribute('aria-label', `Flyt ${name} ned`);
      const select = row.querySelector('select');
      select.value = String(i);
      select.setAttribute('aria-label', `Flyt ${name} til plads`);
    }
    const direction = to === 0 || to === d.answers.length - 1 ? -delta : delta;
    const target = root.querySelector(
      delta ? `[data-move="${to}:${direction}"]` : `[data-move-to="${to}"]`,
    );
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  }
  const click = async (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = draft();
    if (b.hasAttribute('data-top')) {
      root.querySelector('#result-title').focus();
    } else if (b.dataset.activity || b.hasAttribute('data-next')) {
      activity = b.dataset.activity || 'context';
      onActivity(activity, data.level);
      draw('#activity-title');
      await persistFeedback();
    } else if (b.dataset.move) {
      const [from, delta] = b.dataset.move.split(':').map(Number);
      reorder(from, from + delta, delta);
      await persistFeedback();
    } else if (b.hasAttribute('data-new')) {
      if (
        !d.submitted &&
        Object.values(d.answers).some(Boolean) &&
        !confirm('Start et nyt forsøg? Den aktuelle kladde erstattes. Gemte resultater bevares.')
      )
        return;
      data.drafts[key()] = newDraft(data.level, activity);
      draw('#activity-title');
      await persistFeedback();
    } else if (b.hasAttribute('data-edit')) {
      const copy = structuredClone(d);
      copy.id = crypto.randomUUID();
      copy.submitted = false;
      delete copy.result;
      data.drafts[key()] = copy;
      draw('#activity-title');
      await persistFeedback();
    } else if (b.hasAttribute('data-repeat')) {
      const previous = data.drafts[`${data.level}:context`];
      if (
        previous &&
        !previous.submitted &&
        Object.values(previous.answers).some((a) => Object.values(a).some(Boolean)) &&
        !confirm('Erstat din igangværende besvarelse i »Hvor er blodcellen?« med et nyt øveforsøg?')
      )
        return;
      activity = 'context';
      data.drafts[key()] = newDraft(data.level, activity, repetitionNeeds(data, data.level));
      onActivity(activity, data.level);
      draw('#activity-title');
      await persistFeedback();
    }
  };
  const change = async (e) => {
    const d = draft();
    if (e.target.hasAttribute('data-level')) {
      data.level = e.target.value;
      onActivity(activity, data.level);
      draw('#activity-title');
      await persistFeedback();
    } else if (e.target.dataset.moveTo !== undefined && !d.submitted) {
      const to = Number(e.target.value);
      reorder(Number(e.target.dataset.moveTo), to);
      await persistFeedback();
    } else if (e.target.dataset.context && !d.submitted) {
      const [i, key] = e.target.dataset.context.split(':');
      (d.answers[i] ??= {})[key] = e.target.value;
      e.target.nextElementSibling.textContent = e.target.value
        ? e.target.selectedOptions[0].textContent
        : '';
      updateCount();
      await persistFeedback();
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    const d = draft();
    if (d.submitted || saving) return;
    saving = true;
    d.result = assess(data.level, activity, d);
    d.submitted = true;
    saveResult(record, d.result);
    draw('#result-title');
    try {
      await persistFeedback();
    } finally {
      saving = false;
    }
  };
  const dragstart = (e) => {
    if (draft().submitted) return e.preventDefault();
    const card = e.target.closest('[data-card]');
    if (!card) return;
    drag = Number(card.dataset.card);
    e.dataTransfer?.setData('text/plain', String(drag));
  };
  const dragend = () => {
    drag = null;
    root.querySelector('.drop-target')?.classList.remove('drop-target');
  };
  const dragover = (e) => {
    const card = e.target.closest('[data-card]');
    if (drag === null || !card) return;
    e.preventDefault();
    root.querySelector('.drop-target')?.classList.remove('drop-target');
    card.classList.add('drop-target');
  };
  const drop = async (e) => {
    const target = e.target.closest('[data-card]');
    if (!target || drag === null) return;
    e.preventDefault();
    const to = Number(target.dataset.card);
    reorder(drag, to);
    dragend();
    await persistFeedback();
  };
  for (const [event, fn] of Object.entries({
    click,
    change,
    submit,
    dragstart,
    dragover,
    dragend,
    drop,
  }))
    root.addEventListener(event, fn);
  draw();
  void persistFeedback();
  return () => {
    disposed = true;
    for (const [event, fn] of Object.entries({
      click,
      change,
      submit,
      dragstart,
      dragover,
      dragend,
      drop,
    }))
      root.removeEventListener(event, fn);
  };
}
