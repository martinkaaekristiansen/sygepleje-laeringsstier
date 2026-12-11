import { KINETIC_ID, KINETIC_KEY, MODULES } from './kinetic-catalog.js';
import {
  PHASES,
  CATEGORIES,
  completedRecords,
  grade,
  makeAttempt,
  openKineticStore,
  reviewQueue,
} from './kinetic-engine.js';
import { SOURCES } from './kinetic-content.js';
import { GLOSSARY } from './kinetic-mechanisms.js';
import { cardArt, overviewArt } from './kinetic-art.js';
import { button, detailFeedback, incorrectFeedback, taskMarkup } from './kinetic-views.js';
import { esc } from './ui.js';

const loaders = {
  osteoporose: () => import('./kinetic-osteoporose.js'),
  slidgigt: () => import('./kinetic-slidgigt.js'),
  leddegigt: () => import('./kinetic-leddegigt.js'),
  diskusprolaps: () => import('./kinetic-diskusprolaps.js'),
  udfordring: () => import('./kinetic-udfordring.js'),
};
const route = (id = 'oversigt', detail = '') =>
  '#/sti/' + KINETIC_ID + '/' + id + (detail ? '/' + encodeURIComponent(detail) : '');
const link = (href, label, cls = 'kin-control', extra = '') =>
  `<a class="${cls}" href="${esc(href)}" ${extra}>${esc(label)}</a>`;
const moduleFor = (id) => MODULES.find((item) => item.id === id);
const required = (list) => list.filter((item) => !item.optional);
const patientByModule = (module) => module.patient.split(',')[0];

function overview(snapshot) {
  return `<div class="kin-hero"><div class="kin-hero-copy">
    <p class="kin-kicker">Sygdomslære · Bevægeapparatets sygdomme</p>
    <h1 id="lesson-heading" tabindex="-1">Når kroppen svigter</h1>
    <p class="kin-subtitle">Fra mikroskopiske forandringer til kliniske beslutninger</p>
    <p>Mød fire patienter. Undersøg, hvad der sker i deres kroppe, og brug dine fund til at begrunde sygeplejen.</p>
    ${snapshot.last ? link(route(snapshot.last, snapshot.modules[snapshot.last]?.position), 'Fortsæt hos ' + (snapshot.last === 'udfordring' ? 'de nye patienter' : patientByModule(moduleFor(snapshot.last))), 'primary') : ''}
    </div>${overviewArt()}</div>
    <section aria-labelledby="kin-modules"><h2 id="kin-modules">Vælg et patientforløb</h2>
      <div class="kin-cardgrid">${MODULES.map((module, i) => {
        const data = snapshot.modules[module.id];
        const done = Object.values(data?.records || {}).filter(
          (record) => record.done && !record.optional,
        ).length;
        return `<article class="kin-card ${i === 4 ? 'kin-challenge' : ''}"><div class="kin-card-art">${cardArt(module.image)}</div>
          <div class="kin-card-body"><p class="kin-kicker">${esc(module.patient)} · ${module.minutes} min.</p><h3>${esc(module.name)}</h3>
          <p>${esc(module.hook)}</p>${i === 4 ? '<p class="kin-small">Brug gerne de fire forløb som forberedelse.</p>' : ''}
          ${done || data?.position ? `<p class="kin-module-progress">${data.complete ? 'Gennemført' : `${done} aktiviteter gennemført`}</p>` : ''}
          ${link(route(module.id, data?.position), data?.position ? 'Genoptag forløb' : 'Åbn forløb', 'primary', `aria-label="${data?.position ? 'Genoptag' : 'Åbn'} ${esc(module.name)}"`)}
          </div></article>`;
      }).join('')}</div></section>
    <p class="kin-simulation">Undervisningssimulation med fiktive patienter. Kliniske situationer kræver lokal vejledning og faglig vurdering.</p>`;
}

function compareMarkup(rows, selected) {
  return `<h1 id="lesson-heading" tabindex="-1">Sammenlign de fire sygdomme</h1>
    <div class="kin-tools" role="group" aria-label="Vælg sygdomme">${MODULES.slice(0, 4)
      .map(({ name }, i) =>
        button('compare-disease', name, i, `aria-pressed="${selected.includes(i)}"`),
      )
      .join('')}</div>
    ${
      selected.length
        ? `<div class="kin-comparison">${rows
            .map(
              ([topic, ...columns]) => `<section class="kin-panel"><h2>${esc(topic)}</h2>
      <dl>${selected.map((i) => `<div><dt>${esc(MODULES[i].name)}</dt><dd>${esc(columns[i])}</dd></div>`).join('')}</dl></section>`,
            )
            .join('')}</div>`
        : '<p>Vælg en eller flere sygdomme at sammenligne.</p>'
    }`;
}

function learningMarkup(snapshot, all) {
  const rows = (items) => {
    const records = items.map(({ module, id }) => snapshot.modules[module]?.records?.[id]);
    const done = records.filter((r) => r?.done).length;
    const first = records.filter((r) => r?.firstCorrect).length;
    const retry = records.filter((r) => r?.laterCorrect).length;
    const helped = records.filter((r) => r?.help > 0).length;
    return `<p>${done} af ${items.length} gennemført · ${first} korrekte første gang uden hjælp · ${retry} korrekte efter hjælp eller flere forsøg · ${helped} med hjælp</p>`;
  };
  const practice = reviewQueue(snapshot, all);
  const recs = [
    ...new Set(practice.map(({ module, title }) => moduleFor(module).name + ' · ' + title)),
  ].slice(0, 6);
  return `<h1 id="lesson-heading" tabindex="-1">Din læringsoversigt</h1>
    <p>Brug resultaterne til at vælge, hvad du vil øve. Gennemførelse viser, hvilke aktiviteter du har afsluttet. Fritekst sammenlignes med en vejledende forklaring.</p>
    <div class="kin-report"><section><h2>Faglige områder</h2>${Object.entries(CATEGORIES)
      .map(
        ([id, name]) =>
          `<article class="kin-panel"><h3>${esc(name)}</h3>${rows(required(all.filter((a) => a.category === id)))}</article>`,
      )
      .join('')}</section>
      <section><h2>Patientforløb</h2>${MODULES.map(
        ({ id, name }) =>
          `<article class="kin-panel"><h3>${esc(name)}</h3>${rows(required(all.filter((a) => a.module === id)))}</article>`,
      ).join('')}
      <article class="kin-panel"><h3>Det kan du repetere</h3>${
        recs.length
          ? `<ul>${recs.map((title) => `<li>${esc(title)}</li>`).join('')}</ul>`
          : '<p>Ingen besvarelser eller markeringer peger på en bestemt repetitionsopgave endnu.</p>'
      }
      ${recs.length ? link(route('oversigt', 'repetition'), 'Åbn repetition') : ''}</article></section></div>`;
}

export function mountKinetic(root, { initialModule, detail } = {}) {
  let active = true;
  let storage;
  try {
    storage = window.localStorage;
  } catch {}
  let usable = Boolean(storage);
  const mod = moduleFor(initialModule);
  let page = mod
    ? 'activity'
    : ['repetition', 'sammenlign', 'laering'].includes(detail)
      ? detail
      : 'home';
  let taskList = [],
    all = [],
    comparison,
    current,
    ui = {},
    noteTimer,
    pendingDraft,
    previousReview;
  let compareSelection = [0, 1, 2, 3],
    openPanel,
    actionNotice = '';
  const store = openKineticStore({
    storage,
    locks: navigator.locks,
    notify: (_, saved) => {
      usable = saved;
      updateStorageNotice();
    },
  });
  const doc = root.ownerDocument;
  const controller = new AbortController();
  const motionObserver =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries)
              entry.target.classList.toggle('kin-motion-visible', entry.isIntersecting);
          },
          { threshold: 0.1 },
        )
      : null;
  const options = { signal: controller.signal };
  const find = (selector) => root.querySelector(selector);
  const data = () => store.value.modules[mod?.id || current?.module];
  const activityTarget = (item) => route(item.module, item.id);
  const allContent = () =>
    Promise.all(Object.values(loaders).map((load) => load())).then((items) =>
      items.flatMap((item) => item.activities),
    );
  const moduleComplete = (moduleData, list) =>
    completedRecords(moduleData, required(list)) === required(list).length;
  const freshUI = (activity) => ({
    text:
      page === 'repetition'
        ? ''
        : (store.value.modules[activity.module]?.records?.[activity.id]?.draft ??
          (activity.type === 'reflection'
            ? store.value.modules[activity.module]?.records?.[activity.id]?.answer
            : '') ??
          ''),
  });

  function updateStorageNotice() {
    const status = find('#kin-storage');
    if (status) {
      status.hidden = usable;
      status.textContent = usable
        ? ''
        : 'Browseren kunne ikke gemme lokalt. Ændringer kan gå tabt, når siden lukkes.';
    }
  }
  function feedbackSource(a) {
    return `<details class="kin-reference"><summary>Faglige kilder</summary><ul>${a.sources
      .map((id) => {
        const [name, url] = SOURCES[id];
        return `<li>${url ? link(url, name, 'kin-source') : esc(name)}</li>`;
      })
      .join('')}</ul></details>`;
  }
  function top() {
    return `<nav class="kin-nav" aria-label="Spilnavigation">
      ${link(route(), 'Oversigt', 'kin-nav-link', `aria-current="${page === 'home' ? 'page' : 'false'}"`)}
      ${page === 'activity' && mod ? link(route(mod.id, current?.id), mod.name, 'kin-nav-link', 'aria-current="page"') : ''}
      ${link(route('oversigt', 'repetition'), 'Repetition', 'kin-nav-link', `aria-current="${page === 'repetition' ? 'page' : 'false'}"`)}
      ${link(route('oversigt', 'laering'), 'Læringsoversigt', 'kin-nav-link', `aria-current="${page === 'laering' ? 'page' : 'false'}"`)}
      ${button('notes', 'Notesbog')}${button('glossary', 'Opslagsværk')}</nav>
      <p id="kin-storage" class="kin-alert" role="status" hidden></p>`;
  }
  function activeLayout(a) {
    const owner = moduleFor(a.module);
    const list = mod ? taskList : all.filter((item) => item.module === a.module);
    const index = list.indexOf(a);
    const done = completedRecords(data(), required(list));
    const total = required(list).length;
    const record = data()?.records?.[a.id];
    const help = ui.help || 0;
    const hints = [
      a.hints?.[0] || 'Vend tilbage til det spørgsmål eller det fund, du undersøger.',
      a.hints?.[1] ||
        'Kobl observationen til den struktur, mekanisme eller funktion, opgaven handler om.',
      a.feedback,
    ];
    const review = page === 'repetition';
    const phases =
      !review && a.module !== 'udfordring'
        ? PHASES.map((name, i) => {
            const matches = list.filter((item) => item.phase === i);
            const target =
              matches.find((item) => !data()?.records?.[item.id]?.done && !item.optional) ||
              matches[0];
            const phaseDone = required(matches).every((item) => data()?.records?.[item.id]?.done);
            return {
              i,
              label: `${i + 1}. ${name}${phaseDone ? ' ✓' : ''}`,
              target: activityTarget(target),
            };
          })
        : [];
    return `${
      review
        ? '<h1 id="lesson-heading" tabindex="-1">Repetition</h1>'
        : `<header class="kin-activity-header"><div>
      <p class="kin-kicker">${esc(owner.patient)} · ${esc(owner.tissue)}</p><h1 id="lesson-heading" tabindex="-1">${esc(owner.name)}</h1></div>
      <div class="kin-meter"><p>${done} af ${total} obligatoriske aktiviteter gennemført</p><progress value="${done}" max="${total}" aria-label="Gennemførte aktiviteter"></progress></div></header>`
    }
    ${
      phases.length
        ? `<nav class="kin-phases" aria-label="Faser i ${esc(owner.name)}">${phases
            .map(({ i, label, target }) =>
              link(target, label, 'kin-phase', a.phase === i ? 'aria-current="step"' : ''),
            )
            .join('')}</nav>
      <label class="kin-field kin-mobile-phases">Vælg fase<select data-kin-field="phase">${phases
        .map(
          ({ i, label, target }) =>
            `<option value="${esc(target)}"${a.phase === i ? ' selected' : ''}>${esc(label)}</option>`,
        )
        .join('')}</select></label>`
        : ''
    }
    ${!review && a.module === 'udfordring' ? link(route('oversigt', 'sammenlign'), 'Sammenlign sygdommene') : ''}
    <article class="kin-workspace">
      <header class="kin-task-header"><p class="kin-kicker">${
        review
          ? esc(owner.name) + ' · Repetition'
          : a.module === 'udfordring'
            ? 'Minicase ' + (index + 1) + ' af ' + list.length
            : esc(PHASES[a.phase]) +
              ' · Opgave ' +
              list.filter((item, i) => i <= index && item.phase === a.phase).length +
              ' af ' +
              list.filter((item) => item.phase === a.phase).length
      }
      ${a.optional ? ' · Valgfri' : ''}</p>
      <h2 tabindex="-1" id="kin-task-title">${esc(a.title)}</h2>
      <p>${esc(a.prompt)}</p></header>
      <div class="kin-task-body">${taskMarkup(a, ui, owner, data())}</div>
      ${detailFeedback(a, ui)}
      ${help ? `<aside class="kin-hint" role="status" tabindex="-1" id="kin-hint"><strong>Hjælp ${help} af 3</strong><p>${esc(hints[help - 1])}</p></aside>` : ''}
      <div class="kin-tools kin-task-tools">${button('help', help === 3 ? 'Hjælp vist' : 'Vis hjælp', '', help === 3 ? 'disabled' : '')}
      ${button('mark', record?.manual ? 'Fjern frivillig markering' : 'Markér til repetition', '', `aria-pressed="${Boolean(record?.manual)}"`)}
      ${review ? link(route('oversigt', 'sammenlign'), 'Sammenlign sygdommene') : ''}
      ${ui.feedback || record?.done ? feedbackSource(a) : ''}</div>
      ${record?.done && !ui.feedback && !review ? '<p class="kin-small">Tidligere gennemført. Du kan afprøve opgaven igen.</p>' : ''}
      ${actionNotice ? `<p class="kin-small" role="status">${esc(actionNotice)}</p>` : ''}
    </article>
    <nav class="kin-bottom" aria-label="Aktivitetsnavigation">${
      review
        ? button('next-review', 'Næste i repetition')
        : (index > 0
            ? link(activityTarget(list[index - 1]), '← Forrige aktivitet')
            : link(route(), '← Alle forløb')) +
          (index + 1 < list.length
            ? link(activityTarget(list[index + 1]), 'Næste aktivitet →', 'primary')
            : link(route('oversigt', 'laering'), 'Se læringsoversigt →', 'primary'))
    }</nav>`;
  }
  function reviewMarkup() {
    const queue = reviewQueue(store.value, all, previousReview);
    if (!current)
      return `<h1 id="lesson-heading" tabindex="-1">Repetition</h1>
      <p>Her kan du genbesøge opgaver, du har markeret, besvaret forkert eller brugt meget hjælp til.</p>
      ${
        queue.length
          ? `<ul class="kin-review-list">${queue
              .map((a) => {
                const rec = store.value.modules[a.module].records[a.id];
                return `<li><div><strong>${esc(a.title)}</strong><p>${esc(moduleFor(a.module).name)} · ${[
                  rec.review && (rec.hadError ? 'Tidligere fejl' : 'Omfattende hjælp'),
                  rec.manual && 'Egen markering',
                ]
                  .filter(Boolean)
                  .join(
                    ' · ',
                  )}</p></div>${button('review-item', 'Øv', a.id, `aria-label="Øv ${esc(a.title)}"`)}</li>`;
              })
              .join('')}</ul>`
          : '<p>Der er ingen opgaver i din repetitionsliste.</p>'
      }
      ${link(route('oversigt', 'sammenlign'), 'Sammenlign sygdommene')}`;
    return activeLayout(current);
  }
  function render(focus, original) {
    if (!active) return;
    motionObserver?.disconnect();
    const y = window.scrollY;
    const openEntries = [...root.querySelectorAll('[data-journal][open]')].map(
      (node) => node.dataset.journal,
    );
    root.className = 'kin-game';
    root.innerHTML =
      top() +
      (page === 'home'
        ? overview(store.value)
        : page === 'activity'
          ? activeLayout(current)
          : page === 'sammenlign'
            ? compareMarkup(comparison, compareSelection)
            : page === 'repetition'
              ? reviewMarkup()
              : learningMarkup(store.value, all)) +
      `<dialog id="kin-dialog" class="kin-dialog" aria-labelledby="kin-dialog-title"></dialog>`;
    if (motionObserver)
      for (const piece of root.querySelectorAll('.kin-process-track, .kin-diagram'))
        motionObserver.observe(piece);
    updateStorageNotice();
    for (const entry of root.querySelectorAll('[data-journal]'))
      entry.open = openEntries.includes(entry.dataset.journal);
    if (original) {
      const match = [...root.querySelectorAll('[data-kin]')].find(
        (item) =>
          item.dataset.kin === original.action &&
          item.dataset.value === original.value &&
          item.getAttribute('tabindex') !== '-1' &&
          !item.disabled,
      );
      const fallback =
        original.action === 'add'
          ? find('[data-kin="add"], [data-kin="submit"]')
          : ['up', 'down', 'remove'].includes(original.action)
            ? find('[data-kin="remove"], [data-kin="add"]')
            : null;
      (match || fallback)?.focus({ preventScroll: true });
    }
    if (focus) find(focus)?.focus({ preventScroll: focus !== '#kin-feedback' });
    if (focus !== '#kin-feedback') window.scrollTo(0, y);
  }
  async function ready() {
    if (mod) {
      ({ activities: taskList } = await loaders[mod.id]());
      if (!active) return;
      current =
        taskList.find(({ id }) => id === detail) ||
        taskList.find(({ id }) => id === store.value.modules[mod.id]?.position) ||
        taskList[0];
      ui = freshUI(current);
      if (detail !== current.id) window.history.replaceState(null, '', activityTarget(current));
      store.update(mod.id, (value) => {
        value.position = current.id;
      });
    } else if (page === 'sammenlign') {
      ({ comparison } = await loaders.udfordring());
    } else if (page === 'repetition' || page === 'laering') all = await allContent();
    render('#lesson-heading');
  }
  void ready().catch(() => {
    if (active) root.textContent = 'Spillet kunne ikke indlæses. Genindlæs siden.';
  });

  function flush() {
    clearTimeout(noteTimer);
    const draft = pendingDraft;
    pendingDraft = undefined;
    if (!draft) return;
    return store.saveDraft(draft);
  }
  function panel(mode, selected) {
    let dlg = find('#kin-dialog');
    if (!dlg) return;
    if (!dlg.open) {
      openPanel = mode;
      dlg.showModal();
    }
    const noteModule =
      moduleFor(selected) ||
      mod ||
      moduleFor(current?.module) ||
      moduleFor(store.value.last) ||
      MODULES[0];
    const titles = { notes: 'Notesbog', glossary: 'Opslagsværk', reset: 'Nulstil gemte data' };
    const close = button('close', 'Luk');
    dlg.innerHTML = `<div class="kin-section-head"><h2 id="kin-dialog-title">${titles[mode]}</h2>${close}</div>`;
    if (mode === 'glossary')
      dlg.innerHTML += `<dl class="kin-glossary">${Object.entries(GLOSSARY)
        .map(([term, text]) => `<div><dt>${esc(term)}</dt><dd>${esc(text)}</dd></div>`)
        .join('')}</dl>`;
    if (mode === 'notes')
      dlg.innerHTML += `<label class="kin-field">Patientforløb<select data-kin-field="note-module">${MODULES.map(
        ({ name, id }) =>
          `<option value="${id}"${noteModule.id === id ? ' selected' : ''}>${esc(name)}</option>`,
      ).join('')}</select></label>
        <label class="kin-field" for="kin-own-note">Dine lokale noter</label><textarea id="kin-own-note" data-kin-note="note" data-module="${noteModule.id}" rows="5" maxlength="16000">${esc(store.value.modules[noteModule.id]?.note || '')}</textarea>
        <div class="kin-tools">${button('reset', 'Nulstil dette forløb', noteModule.id)}${button('reset', 'Nulstil hele spillet', 'all')}</div>`;
    if (mode === 'reset')
      dlg.innerHTML += `<p>${selected === 'all' ? 'Slet noter, besvarelser og progression for alle fem forløb?' : 'Slet noter, besvarelser og progression for ' + esc(noteModule.name) + '?'}</p>
        <div class="kin-tools">${button('notes', 'Annullér', noteModule.id)}${button('confirm-reset', 'Slet gemte data', selected)}</div>`;
    dlg.querySelector('button')?.focus();
  }
  function setDraft(event) {
    const field = event.target;
    const kind = field.dataset.kinNote;
    if (!kind) return;
    if (kind === 'reflection') {
      ui.text = field.value;
      if (page === 'repetition') return;
    }
    pendingDraft = {
      kind,
      id: current?.id,
      module: field.dataset.module || current?.module,
      text: field.value,
      at: Date.now(),
    };
    clearTimeout(noteTimer);
    noteTimer = setTimeout(flush, 360);
  }
  function onChange(event) {
    const target = event.target;
    const kind = target.dataset.kinField;
    if (kind === 'phase') {
      window.location.hash = target.value;
      return;
    }
    if (kind === 'note-module')
      return void Promise.resolve(flush()).then(() => panel('notes', target.value));
    if (kind === 'match') {
      const key = current.pairs[Number(target.dataset.index)][0];
      const terms = current.pairs
        .map(([, value]) => value)
        .sort((a, b) => a.localeCompare(b, 'da'));
      ui.answer = { ...ui.answer, [key]: target.value === '' ? '' : terms[Number(target.value)] };
    }
    if (kind === 'lab') {
      ui.controls ??= current.controls.map(() => 0);
      ui.controls[Number(target.dataset.index)] = Number(target.value);
    }
  }
  function stepReview(id) {
    const queue = reviewQueue(store.value, all, current?.id ?? previousReview);
    previousReview = current?.id ?? previousReview;
    current = (id && queue.find((a) => a.id === id)) || queue[0];
    ui = current ? freshUI(current) : {};
    render(current ? '#kin-task-title' : '#lesson-heading');
  }
  function canSubmit(a, answer) {
    if (a.type === 'select' || a.type === 'hotspot') return Boolean(answer);
    if (['matching', 'multi', 'chain'].includes(a.type))
      return Object.values(answer || {}).some(Boolean);
    return a.type !== 'reflection' || Boolean(answer?.trim());
  }
  async function submit() {
    const a = current;
    if (!a || ui.pending) return;
    flush();
    let answer = ui.answer;
    if (a.type === 'lab')
      answer = {
        scenario: (ui.controls || a.controls.map(() => 0)).join(''),
        prediction: ui.prediction,
      };
    if (a.type === 'reflection') answer = ui.text;
    if (!canSubmit(a, answer)) {
      actionNotice =
        a.type === 'reflection'
          ? 'Skriv din egen forklaring, før du gemmer.'
          : 'Vælg eller placér mindst ét svar, før du tjekker.';
      render(undefined, { action: 'submit', value: '' });
      return;
    }
    actionNotice = '';
    ui.pending = true;
    const correct = Boolean(grade(a, answer));
    const review = page === 'repetition';
    const list = review ? all.filter(({ module }) => module === a.module) : taskList;
    await store.update(
      a.module,
      (value) => {
        const previous = value.records[a.id];
        const record = makeAttempt(previous, a, answer, ui.help || 0, review);
        value.records[a.id] = { ...record, optional: Boolean(a.optional) };
        if (review && !correct && previous?.done) value.records[a.id].answer = previous.answer;
        value.complete = moduleComplete(value, list);
      },
      !review,
    );
    if (!active || current !== a) return;
    ui.pending = false;
    if (a.type === 'lab') ui.result = answer;
    ui.feedback = { correct, message: correct ? a.feedback : incorrectFeedback(a, answer) };
    render('#kin-feedback');
  }
  function updateChain(action, value, target) {
    const ordered = [...(ui.answer || [])];
    const from = ordered.indexOf(value);
    if (action === 'add' && from < 0) ordered.push(value);
    if (action === 'remove' && from >= 0) ordered.splice(from, 1);
    if (action === 'drop' && target !== value) {
      if (from >= 0) ordered.splice(from, 1);
      const index = target ? ordered.indexOf(target) : ordered.length;
      if (index >= 0) ordered.splice(index, 0, value);
    }
    if (action === 'up' || action === 'down') {
      const next = from + (action === 'up' ? -1 : 1);
      if (from >= 0 && next >= 0 && next < ordered.length) {
        ordered.splice(from, 1);
        ordered.splice(next, 0, value);
      }
    }
    ui.answer = ordered;
  }
  function exportText() {
    const file = new Blob([ui.text || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const anchor = Object.assign(doc.createElement('a'), {
      href: url,
      download: current.id + '.txt',
    });
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function click(event) {
    let b = event.target.closest('[data-kin]');
    if (!b || b.disabled) return;
    if (b.classList.contains('kin-pin')) {
      let distance = Infinity;
      for (const pin of b.parentElement.querySelectorAll('.kin-pin')) {
        const box = pin.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const squared = dx * dx + dy * dy;
        if (squared < distance) {
          b = pin;
          distance = squared;
        }
      }
    }
    const { kin: action, value } = b.dataset;
    const previousFocus = { action, value };
    if (action === 'close') {
      flush();
      find('#kin-dialog').close();
      openPanel = undefined;
      return;
    }
    if (['notes', 'glossary', 'reset'].includes(action)) {
      flush();
      panel(action, value);
      return;
    }
    if (action === 'confirm-reset') {
      flush();
      await store.reset(value === 'all' ? undefined : value);
      if (!active) return;
      if (page === 'activity' && (value === 'all' || value === mod.id)) location.hash = route();
      else {
        current = page === 'repetition' ? undefined : current;
        render('#lesson-heading');
      }
      return;
    }
    if (action === 'compare-disease') {
      const i = Number(value);
      compareSelection = compareSelection.includes(i)
        ? compareSelection.filter((item) => item !== i)
        : [...compareSelection, i].sort();
      render(undefined, previousFocus);
      return;
    }
    if (action === 'review-item' || action === 'next-review') {
      flush();
      stepReview(value);
      return;
    }
    if (!current || ui.pending) return;
    if (action === 'submit') {
      await submit();
      return;
    }
    if (action === 'copy') {
      try {
        await navigator.clipboard.writeText(ui.text || '');
        actionNotice = 'Din forklaring er kopieret.';
      } catch {
        actionNotice = 'Kopiering er utilgængelig. Du kan eksportere din forklaring som tekst.';
      }
    }
    if (action === 'export') {
      exportText();
      return;
    }
    if (action === 'set') ui.answer = value;
    if (action === 'toggle')
      ui.answer = ui.answer?.includes(value)
        ? ui.answer.filter((id) => id !== value)
        : [...(ui.answer || []), value];
    if (action === 'predict') ui.prediction = value;
    if (action === 'point') ui.point = value;
    if (action === 'zoom') {
      ui.level = Number(value);
      ui.point = undefined;
    }
    if (action === 'axial') {
      ui.axial = value === '1';
      ui.oblique = value === '2';
      ui.coronal = value === '3';
      ui.point = undefined;
    }
    if (action === 'state') ui.condition = Number(value);
    if (action === 'detail') {
      ui.micro = value === '1';
      ui.point = undefined;
    }
    if (action === 'motion') ui.motion = value === '1';
    if (['labels', 'compare', 'magnify'].includes(action)) ui[action] = !ui[action];
    if (action === 'mechanism') ui.mechanism = Number(value);
    if (['add', 'up', 'down', 'remove'].includes(action)) updateChain(action, value);
    if (action === 'help') {
      ui.help = Math.min(3, (ui.help || 0) + 1);
      const level = ui.help;
      const task = current;
      await store.update(
        task.module,
        (data) => {
          const record = (data.records[task.id] ??= {});
          record.help = Math.max(record.help || 0, level);
          if (level === 3) record.review = true;
        },
        false,
      );
      render('#kin-hint');
      return;
    }
    if (action === 'mark') {
      const task = current;
      await store.update(
        task.module,
        (data) => {
          const record = (data.records[task.id] ??= {});
          record.manual = !record.manual;
        },
        false,
      );
    }
    render(undefined, previousFocus);
  }
  root.addEventListener('click', click, options);
  root.addEventListener('input', setDraft, options);
  root.addEventListener('change', onChange, options);
  root.addEventListener(
    'close',
    () => {
      flush();
      openPanel = undefined;
    },
    { ...options, capture: true },
  );
  root.addEventListener(
    'dragstart',
    (event) => {
      const card = event.target.closest('[draggable]');
      if (card && current?.type === 'chain')
        event.dataTransfer.setData('text/plain', card.dataset.chainId || card.dataset.value);
    },
    options,
  );
  root.addEventListener(
    'dragover',
    (event) => {
      if (current?.type === 'chain' && event.target.closest('[data-drop]')) event.preventDefault();
    },
    options,
  );
  root.addEventListener(
    'drop',
    (event) => {
      if (current?.type !== 'chain' || !event.target.closest('[data-drop]')) return;
      event.preventDefault();
      const id = event.dataTransfer.getData('text/plain');
      if (current.cards.some(([card]) => card === id)) {
        updateChain('drop', id, event.target.closest('[data-chain-id]')?.dataset.chainId);
        render();
      }
    },
    options,
  );
  window.addEventListener('pagehide', flush, options);
  doc.addEventListener(
    'visibilitychange',
    () => {
      if (doc.hidden) flush();
    },
    options,
  );
  window.addEventListener(
    'storage',
    (event) => {
      if (event.key !== KINETIC_KEY && event.key !== null) return;
      store.refresh();
      if (page !== 'activity' && !current && !openPanel && !pendingDraft) render();
    },
    options,
  );
  return () => {
    flush();
    active = false;
    motionObserver?.disconnect();
    controller.abort();
  };
}
