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
import {
  missionNext,
  missionFlow,
  missionPrefix,
  practicePrefix,
  missionSteps,
  updateMissionNode,
} from './kinetic-mission-rules.js';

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

function patientRoute(mod, data) {
  return route(
    mod.id,
    mod.id === 'udfordring' ? data?.mission?.position : data?.course?.position || 'laer-patient',
  );
}

function overview(snapshot) {
  return `<div class="kin-hero"><div class="kin-hero-copy">
    <p class="kin-kicker">Sygdomslære · Bevægeapparatets sygdomme</p>
    <h1 id="lesson-heading" tabindex="-1">Når kroppen svigter</h1>
    <p>Fire patienter har brug for din hjælp. Gå på opdagelse i deres kroppe, find årsagen til deres symptomer, og brug din viden til at hjælpe dem.</p>
    ${snapshot.last ? link(patientRoute(moduleFor(snapshot.last), snapshot.modules[snapshot.last]), 'Fortsæt hos ' + (snapshot.last === 'udfordring' ? 'de nye patienter' : patientByModule(moduleFor(snapshot.last))), 'primary') : ''}
    </div>${overviewArt()}</div>
    <section aria-labelledby="kin-modules"><h2 id="kin-modules">Vælg et patientforløb</h2>
      <div class="kin-cardgrid">${MODULES.map((module, i) => {
        const data = snapshot.modules[module.id];
        const clinical = module.id === 'udfordring';
        const underway = clinical ? data?.mission?.position : data?.course?.position;
        const complete = clinical ? data?.mission?.complete : data?.course?.complete;
        const caption = complete
          ? 'Se dit forløb'
          : underway
            ? 'Fortsæt hos ' + patientByModule(module)
            : 'Start ' + (clinical ? 'udfordringen' : 'patientforløbet');
        return `<article class="kin-card ${i === 4 ? 'kin-challenge' : ''}"><div class="kin-card-art">${cardArt(module.image)}</div>
          <div class="kin-card-body"><p class="kin-kicker">${esc(module.patient)}${i < 4 ? ' · ' + esc(module.name) : ''}</p><h3>${esc(module.mission)}</h3>
          <p>${esc(module.hook)}</p>
          ${complete ? '<p class="kin-module-progress">Forløbet er gennemført</p>' : underway ? '<p class="kin-module-progress">Du har arbejdet med dette forløb</p>' : ''}
          ${link(patientRoute(module, data), caption, 'primary', `aria-label="${esc(caption + ' · ' + module.mission)}"`)}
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

function learningMarkup(snapshot, all, definition) {
  const practice = reviewQueue(snapshot, all);
  return `<h1 id="lesson-heading" tabindex="-1">Din læringsoversigt</h1>
    <p>Her kan du se, hvor langt du er nået, og finde de trin, du vil øve igen.</p>
    <div class="kin-report">${MODULES.map((mod) => {
      const spec = definition.missions[mod.id];
      const saved = snapshot.modules[mod.id];
      const mission = saved?.mission;
      const course = saved?.course;
      const nodes = mission?.nodes || {};
      const completed = Object.values(nodes).filter(({ done }) => done);
      const done = spec
        ? definition.phaseNames
            .map((name, i) => {
              const steps = missionSteps(spec, definition.stages).filter(
                (s) => s.phase === i && s.kind !== 'end',
              );
              return `<li>${esc(name)} · ${steps.every(({ id }) => nodes[id]?.done) ? 'Klar' : 'På vej'}</li>`;
            })
            .join('')
        : `<li>${mission?.complete ? 'Klinisk udfordring gennemført' : completed.length ? 'Klinisk udfordring i gang' : 'Klinisk udfordring klar til at starte'}</li>`;
      return `<article class="kin-panel"><h2>${esc(mod.mission)}</h2>
        ${
          spec
            ? `<p>${course?.complete ? 'Afsluttende test gennemført.' : course?.position ? 'Patientforløbet er i gang.' : 'Patientforløbet er klar.'}</p>
          ${link(patientRoute(mod, saved), 'Åbn patientforløbet')}
          <details class="km-detail"><summary>Tidligere mission og øvelser</summary>`
            : ''
        }
        <ul>${done}</ul>
        ${completed.some(({ method }) => method === 'vejledt') ? '<p>Du brugte hjælp undervejs.</p>' : ''}
        ${saved?.complete && !mission?.complete ? '<p>Dit tidligere forløb er gemt som gennemført.</p>' : ''}
        ${link(route(mod.id, mission?.position || 'mission-samtale'), mission?.complete ? 'Se afslutning' : 'Åbn missionen')}
        ${spec ? '</details>' : ''}
      </article>`;
    }).join('')}</div>
    <p>${link(route('oversigt', 'repetition'), 'Åbn repetition')}</p>
    <details class="km-detail"><summary>Se tidligere øvelser og svar</summary>
      ${Object.entries(CATEGORIES)
        .map(([id, name]) => {
          const tasks = required(all.filter((a) => a.category === id));
          const done = tasks.filter(
            (a) => snapshot.modules[a.module]?.records?.[a.id]?.done,
          ).length;
          return `<p>${esc(name)} · ${done} af ${tasks.length} øvelser gennemført</p>`;
        })
        .join('')}
      ${practice.length ? '<p>Der ligger også tidligere øvelser i din repetition.</p>' : ''}
    </details>`;
}

export function mountKinetic(root, { initialModule, detail } = {}) {
  let active = true;
  let storage;
  try {
    storage = window.localStorage;
  } catch {}
  let usable = Boolean(storage);
  const mod = moduleFor(initialModule);
  const coursePage = Boolean(
    mod && mod.id !== 'udfordring' && (!detail || detail === 'laer' || detail.startsWith('laer-')),
  );
  let page = coursePage
    ? 'course'
    : mod
      ? !detail || detail.startsWith(missionPrefix)
        ? 'mission'
        : 'activity'
      : ['repetition', 'sammenlign', 'laering'].includes(detail)
        ? detail
        : 'home';
  let missionSpec,
    missionList,
    missionStep,
    missionView,
    missionNode = {},
    missionWrites = Promise.resolve(),
    labSettings,
    reviewChoice,
    practice = false;
  const missionState = () => store.value.modules[mod.id]?.mission;
  let taskList = [],
    all = [],
    comparison,
    learningDefinition,
    current,
    ui = {},
    noteTimer,
    pendingDraft,
    previousReview;
  let compareSelection = [],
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
    const tools = `<details class="km-menu"><summary>Værktøjer</summary><div>
      ${button('notes', 'Notesbog')}${button('glossary', 'Opslagsværk/ordforklaring')}
      ${link(route('oversigt', 'repetition'), 'Repetition')}${link(route('oversigt', 'laering'), 'Læringsoversigt')}
      ${link(route('oversigt', 'sammenlign'), 'Sammenlign sygdommene')}
      ${mod ? link(route(mod.id, 'fordybelse'), 'Alle faglige øvelser') : ''}
      ${page === 'course' ? link(route(mod.id, missionState()?.position || 'mission-samtale'), 'Tidligere patientmission') : ''}
      ${page === 'mission' && missionStep?.kind !== 'end' ? button('mission-context', 'Faglig fordybelse og kilder') : ''}
      ${page === 'activity' && mod ? link(route(mod.id, missionState()?.position), 'Tilbage til missionen') : ''}
      ${page === 'mission' && missionStep?.kind !== 'end' && !practice ? button('m-mark', missionNode.manual ? 'Fjern fra repetition' : 'Gem trinnet til repetition') : ''}</div></details>`;
    return `<nav class="kin-nav km-top" aria-label="Spilnavigation">
      ${page === 'home' ? '<span></span>' : link(route(), '← Patientoversigt', 'kin-nav-link')}${tools}</nav>
      <p id="kin-storage" class="kin-alert" role="status" hidden></p>`;
  }
  function exercises() {
    return `<h1 id="lesson-heading" tabindex="-1">Øvelser om ${esc(mod.name.toLowerCase())}</h1>
      <p>Vælg et emne, du vil øve. Du kan vende tilbage til din mission, når du er klar.</p>
      ${link(route(mod.id, missionState()?.position), 'Tilbage til missionen', 'primary')}
      ${Object.entries(CATEGORIES)
        .map(
          ([id, name]) =>
            `<details class="km-detail"><summary>${esc(name)}</summary><ul>${taskList
              .filter((item) => item.category === id)
              .map(
                (a) =>
                  `<li>${link(activityTarget(a), a.title, 'kin-source')}${data()?.records?.[a.id]?.done ? ' ✓' : ''}</li>`,
              )
              .join('')}</ul></details>`,
        )
        .join('')}`;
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
    return `${
      review
        ? '<h1 id="lesson-heading" tabindex="-1">Repetition</h1>'
        : `<header class="kin-activity-header"><div>
      <p class="kin-kicker">${esc(owner.patient)} · ${esc(owner.tissue)}</p><h1 id="lesson-heading" tabindex="-1">${esc(owner.name)}</h1></div>
      <div class="kin-meter"><p>${done} af ${total} obligatoriske aktiviteter gennemført</p><progress value="${done}" max="${total}" aria-label="Gennemførte aktiviteter"></progress></div></header>`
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
    const missionTitles = {
      samtale: 'Patientens fund',
      atlas: 'Undersøg kroppen',
      laboratorium: 'Forsøg med vævet',
      smerten: 'Følg smerten',
      forklaring: 'Forklar symptomerne',
      plan: 'Planlæg plejen',
      opfoelgning: 'Følg op på plejen',
      akut: 'Reagér på faresignaler',
    };
    const missionReview = MODULES.flatMap((mod) =>
      Object.entries(store.value.modules[mod.id]?.mission?.nodes || {}).flatMap(([id, node]) => {
        if (!node.help && !node.errors && !node.manual) return [];
        const name = missionTitles[id.slice(missionPrefix.length)] || 'Klinisk undersøgelse';
        return [{ mod, id, name, manual: node.manual }];
      }),
    );
    if (!current)
      return `<h1 id="lesson-heading" tabindex="-1">Repetition</h1>
      <p>Vælg et trin, du vil øve igen.</p>
      ${MODULES.slice(0, 4)
        .filter(({ id }) => store.value.modules[id]?.course?.reviewCount)
        .map(
          (mod) =>
            `<p>${link(route(mod.id, 'laer-repetition'), 'Gennemgå spørgsmål hos ' + patientByModule(mod))}</p>`,
        )
        .join('')}
      ${missionReview.length ? `<ul class="kin-review-list">${missionReview.map(({ mod, id, name, manual }) => `<li><div><strong>${esc(name)}</strong><p>${esc(mod.mission)} · ${manual ? 'Din markering' : 'Brug for hjælp eller flere forsøg'}</p></div>${link(route(mod.id, practicePrefix + id.slice(missionPrefix.length)), 'Øv igen', 'kin-control', `aria-label="Øv ${esc(name)} igen"`)}</li>`).join('')}</ul>` : ''}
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
    const toolsOpen = find('.km-menu')?.open;
    const openEntries = [...root.querySelectorAll('[data-journal][open]')].map(
      (node) => node.dataset.journal,
    );
    root.className = 'kin-game';
    const markup =
      top() +
      (page === 'home'
        ? overview(store.value)
        : page === 'course'
          ? '<section id="kin-course" class="ks-course"></section>'
          : page === 'activity'
            ? activeLayout(current)
            : page === 'mission'
              ? missionView.missionPage({
                  mod,
                  spec: missionSpec,
                  step: missionStep,
                  steps: missionList,
                  mission: missionState(),
                  node: missionNode,
                  route,
                  practice,
                })
              : page === 'exercises'
                ? exercises()
                : page === 'sammenlign'
                  ? compareMarkup(comparison, compareSelection)
                  : page === 'repetition'
                    ? reviewMarkup()
                    : learningMarkup(store.value, all, learningDefinition)) +
      `<dialog id="kin-dialog" class="kin-dialog" aria-labelledby="kin-dialog-title"></dialog>`;
    const oldWorkspace = page === 'mission' && find('.km-workspace');
    if (oldWorkspace) {
      const template = doc.createElement('template');
      template.innerHTML = markup;
      const next = template.content.querySelector('.km-workspace');
      for (const entry of next.querySelectorAll('[data-km-details]')) {
        const previous = [...oldWorkspace.querySelectorAll('details[open]')].find(
          (item) => item.dataset.kmDetails === entry.dataset.kmDetails,
        );
        if (previous) entry.open = true;
      }
      const oldPlate = oldWorkspace.querySelector('[data-km-retain]');
      const plate = next.querySelector('[data-km-retain]');
      if (plate && plate.dataset.kmRetain === oldPlate?.dataset.kmRetain)
        plate.querySelector('svg').replaceWith(oldPlate.querySelector('svg'));
      oldWorkspace.replaceWith(next);
      find('.km-progress-line').replaceWith(template.content.querySelector('.km-progress-line'));
      const mark = find('[data-kin="m-mark"]');
      const nextMark = template.content.querySelector('[data-kin="m-mark"]');
      if (mark && nextMark) mark.textContent = nextMark.textContent;
    } else root.innerHTML = markup;
    if (motionObserver)
      for (const piece of root.querySelectorAll('.kin-process-track, .kin-diagram'))
        motionObserver.observe(piece);
    updateStorageNotice();
    if (toolsOpen && original) find('.km-menu').open = true;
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
    if (focus)
      find(focus)?.focus({
        preventScroll: ![
          '#km-message',
          '#kin-feedback',
          '#kin-task-title',
          '#km-next-note',
        ].includes(focus),
      });
    if (
      ![
        '#kin-feedback',
        '#km-message',
        '#lesson-heading',
        '#kin-task-title',
        '#km-next-note',
      ].includes(focus)
    )
      window.scrollTo(0, y);
  }
  async function ready() {
    if (coursePage) {
      const courseLoaders = {
        osteoporose: () => import('./kinetic-course-osteoporose.js'),
        slidgigt: () => import('./kinetic-course-slidgigt.js'),
        leddegigt: () => import('./kinetic-course-leddegigt.js'),
        diskusprolaps: () => import('./kinetic-course-diskusprolaps.js'),
      };
      const [course, { mountCourse }, { stages }] = await Promise.all([
        courseLoaders[mod.id](),
        import('./kinetic-course-view.js'),
        import('./kinetic-course-model.js'),
      ]);
      if (!active) return;
      const requested = detail?.startsWith('laer-') ? detail : data()?.course?.position;
      const review = detail === 'laer-repetition';
      const stage = review ? 6 : Math.max(0, stages.indexOf(requested?.slice(5)));
      const address = 'laer-' + stages[stage];
      if (detail !== address) history.replaceState(null, '', route(mod.id, address));
      render();
      await mountCourse(find('#kin-course'), {
        spec: course[mod.id],
        mod,
        stage,
        route,
        store,
        signal: options.signal,
        review,
      });
      if (active) find('#lesson-heading')?.focus({ preventScroll: true });
      return;
    }
    if (page === 'mission') {
      const [definition, view] = await Promise.all([
        import('./kinetic-mission-data.js'),
        import('./kinetic-mission-view.js'),
      ]);
      if (!active) return;
      missionView = view;
      missionSpec = definition.missions[mod.id];
      const cases =
        mod.id === 'udfordring'
          ? await import('./kinetic-mission-cases.js').then((value) => value.cases)
          : [];
      if (!active) return;
      if (!missionSpec && !cases.length) {
        location.hash = route(mod.id, 'fordybelse');
        return;
      }
      missionList = missionSteps(missionSpec, definition.stages, cases);
      practice = Boolean(detail?.startsWith(practicePrefix));
      const requested = practice ? missionPrefix + detail.slice(practicePrefix.length) : detail;
      missionStep = missionNext(missionList, missionState(), requested);
      practice &&= missionStep.id === requested && missionStep.kind !== 'end';
      missionNode = practice ? {} : { ...missionState()?.nodes?.[missionStep.id] };
      labSettings = missionNode.values;
      const draft = data()?.records?.[mod.id + '-' + missionStep.id];
      if (missionStep.kind === 'review') {
        if (!practice && typeof draft?.draft === 'string') {
          missionNode.reason = draft.draft;
          if (
            (draft.draftAt || 0) >= (missionNode.choiceAt || 0) &&
            missionStep.data.choices.some(({ id }) => id === draft.draftChoice)
          )
            missionNode.selected = draft.draftChoice;
        }
        reviewChoice = missionNode.selected;
      }
      if (!practice && detail !== missionStep.id)
        window.history.replaceState(null, '', route(mod.id, missionStep.id));
      syncHistory(false);
      if (missionStep.kind === 'end')
        await store.update(mod.id, (value) => {
          value.mission = { ...value.mission, position: missionStep.id, complete: true };
          value.complete = true;
        });
    } else if (mod) {
      ({ activities: taskList } = await loaders[mod.id]());
      if (!active) return;
      if (detail === 'fordybelse') {
        page = 'exercises';
        render('#lesson-heading');
        return;
      }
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
    } else if (page === 'laering') {
      [all, learningDefinition] = await Promise.all([
        allContent(),
        import('./kinetic-mission-data.js'),
      ]);
    } else if (page === 'repetition') all = await allContent();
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
    const titles = {
      notes: 'Notesbog',
      glossary: 'Opslagsværk/ordforklaring',
      reset: 'Nulstil gemte data',
      'mission-context': 'Faglig fordybelse og kilder',
    };
    const close = button('close', 'Luk');
    dlg.innerHTML = `<div class="kin-section-head"><h2 id="kin-dialog-title">${titles[mode]}</h2>${close}</div>`;
    if (mode === 'mission-context')
      dlg.innerHTML += missionView.contextInformation(missionStep, missionSpec);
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
    if (field.hasAttribute('data-km-reason')) {
      missionNode.reason = field.value;
      paintMissing();
      if (practice) return;
      pendingDraft = {
        kind: 'reflection',
        id: mod.id + '-' + missionStep.id,
        module: mod.id,
        choice: reviewChoice,
        text: field.value,
        at: Date.now(),
      };
      clearTimeout(noteTimer);
      noteTimer = setTimeout(flush, 360);
      return;
    }
    if (field.hasAttribute('data-km-range')) {
      const i = Number(field.dataset.kmRange);
      const control = missionStep.data.controls[i];
      const value = Number(field.value);
      const setting = control.values[value];
      field.setAttribute('aria-valuetext', setting);
      find(`[data-km-output="${i}"]`).textContent = setting;
      const settings = missionStep.data.controls.map((_, index) =>
        Number(find(`[data-km-range="${index}"]`).value),
      );
      labSettings = settings;
      missionNode = updateMissionNode(missionStep, missionNode, 'range', labSettings);
      if (missionNode.free) {
        const figure = find('[data-km-lab-figure]');
        figure.innerHTML = missionView.labFigure(
          missionStep.data,
          missionNode,
          missionFlow(missionStep, missionNode),
        );
        for (const piece of figure.querySelectorAll('.kin-diagram')) motionObserver?.observe(piece);
      }
      paintMissing();
      return;
    }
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
    if (target.dataset.kmChoice) {
      void missionAction(target.dataset.kmChoice, target.value, true, {
        action: 'm-' + target.dataset.kmChoice,
        value: target.value,
      });
      return;
    }
    if (target.hasAttribute('data-km-range')) {
      void missionAction('range', labSettings, false);
      return;
    }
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
        value.complete = value.complete || moduleComplete(value, list);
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
  function paintMissing() {
    const hint = find('#km-next-note');
    if (hint)
      hint.textContent = missionNode.free
        ? ''
        : missionFlow(missionStep, missionNode).missing || '';
  }
  function syncHistory(push) {
    if (!missionStep || practice) return;
    const saved = {
      url: location.hash,
      step: missionStep.id,
      part: missionNode.part,
      labPart: missionNode.labPart,
    };
    history[push ? 'pushState' : 'replaceState']({ ...history.state, kineticPart: saved }, '');
  }
  window.addEventListener(
    'popstate',
    (event) => {
      const state = event.state?.kineticPart;
      if (
        page !== 'mission' ||
        practice ||
        !state ||
        state.url !== location.hash ||
        state.step !== missionStep?.id ||
        missionNode.done
      )
        return;
      void missionAction('history', state, true);
    },
    options,
  );

  function missionAction(action, value, repaint, focus) {
    if (!missionStep) return;
    if (action === 'match') {
      const [left, right] = value.split('/').map(Number);
      value = [missionStep.data.pairs[left][0], missionStep.data.pairs[right][1]];
    }
    const reason = missionStep.kind === 'review' ? find('#km-reason')?.value : undefined;
    const choiceAt = Date.now();
    if (missionStep.kind === 'review' && action === 'select') reviewChoice = value;
    const settings = labSettings;
    const submittedChoice =
      missionStep.kind === 'review' && action === 'submit' ? reviewChoice : undefined;
    const resetBefore = store.value.resets[mod.id] || 0;
    let blocked = false;
    const apply = (original) => {
      const current = {
        ...original,
        ...(typeof reason === 'string' ? { reason } : {}),
        ...(submittedChoice ? { selected: submittedChoice } : {}),
        ...(missionStep.kind === 'review' && action === 'select' ? { choiceAt } : {}),
        ...(missionStep.kind === 'lab' && settings && !['range', 'lab-action'].includes(action)
          ? { values: settings }
          : {}),
      };
      const flow = missionFlow(missionStep, current);
      blocked = flow.action === action && Boolean(flow.missing);
      if (blocked) return current;
      if (action === 'history') {
        // Forward history only reopens a pane whose prerequisite work still applies.
        if (value.part === 'basis' || value.part === 'note')
          return updateMissionNode(missionStep, current, 'advance');
        if (value.labPart === 'prediction')
          return updateMissionNode(missionStep, current, 'advance');
        return updateMissionNode(missionStep, current, 'edit');
      }
      return updateMissionNode(missionStep, current, action, value);
    };
    missionWrites = missionWrites.then(async () => {
      if (!active) return;
      const previous = missionNode;
      const from = missionFlow(missionStep, previous).part;
      let nextNode, redirect;
      if (practice) nextNode = apply(missionNode);
      else
        await store.update(mod.id, (valueStore, latest) => {
          if ((latest.resets[mod.id] || 0) > resetBefore) return;
          const availableStep = missionNext(missionList, valueStore.mission, missionStep.id);
          if (availableStep !== missionStep) {
            redirect = availableStep.id;
            return;
          }
          const mission = (valueStore.mission ??= { nodes: {} });
          const nodes = (mission.nodes ??= {});
          nextNode = nodes[missionStep.id] = apply(nodes[missionStep.id]);
          mission.position = missionNext(missionList, mission).id;
        });
      if (!active) return;
      if (redirect) {
        location.hash = route(mod.id, redirect);
        return;
      }
      if (!nextNode) return;
      if (missionStep.kind === 'review' && action !== 'guide')
        nextNode.reason = find('#km-reason')?.value ?? nextNode.reason;
      missionNode = nextNode;
      if (missionStep.kind === 'lab' && repaint) labSettings = missionNode.values;
      if (missionStep.kind === 'review' && action === 'guide') reviewChoice = missionNode.selected;
      if (!repaint) return;
      const to = missionFlow(missionStep, missionNode).part;
      if (blocked) {
        paintMissing();
        find('#km-next-note')?.focus();
        return;
      }
      if (
        action === 'advance' &&
        (previous.part !== missionNode.part || previous.labPart !== missionNode.labPart)
      )
        syncHistory(true);
      if (
        action === 'submit' &&
        missionNode.done &&
        !practice &&
        ['interview', 'atlas', 'lab'].includes(missionStep.kind)
      ) {
        location.hash = route(mod.id, missionList[missionList.indexOf(missionStep) + 1].id);
        return;
      }
      if (
        from === to &&
        ['select', 'toggle', 'basis', 'predict', 'signal-guess'].includes(action)
      ) {
        find('#km-message')?.remove();
        paintMissing();
        return;
      }
      let target;
      if (action === 'help') target = '#kin-hint';
      else if (missionNode.issue || action === 'experiment') target = '#km-message';
      else if (from !== to || ['match', 'add'].includes(action)) target = '#kin-task-title';
      else if (action === 'ask') target = '.km-turn';
      else if (action === 'inspect') target = '#km-message';
      render(target, focus);
    });
    return missionWrites;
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
    if (b.classList.contains('kin-pin') && event.detail > 0) {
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
    if (['notes', 'glossary', 'reset', 'mission-context'].includes(action)) {
      flush();
      panel(action, value);
      return;
    }
    if (action === 'confirm-reset') {
      flush();
      await store.reset(value === 'all' ? undefined : value);
      if (!active) return;
      if (mod && (value === 'all' || value === mod.id)) location.hash = route();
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
    if (page === 'mission' && action.startsWith('m-')) {
      await missionAction(action.slice(2), value, true, previousFocus);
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
      if (
        !['activity', 'mission', 'course'].includes(page) &&
        !current &&
        !openPanel &&
        !pendingDraft
      )
        render();
    },
    options,
  );
  return () => {
    flush();
    active = false;
    motionObserver?.disconnect();
    controller.abort();
    return store.settled();
  };
}
