import { ATLAS_ID } from './atlas-catalog.js';
import { CREATININE_ID } from './creatinine-data.js';
import { ROOM_ID } from './stue13-catalog.js';
import { openPodcast } from './podcast.js';
import { VISION_ID } from './vision-catalog.js';
import { AGE_ID } from './age-catalog.js';
import { KINETIC_ID } from './kinetic-catalog.js';
import { MEDICATION_ID } from './medication-catalog.js';
import { mountLazy } from './activity-loader.js';
import { DIGESTION_ID } from './digestion-data.js';
import { caseRegistry, DOSE_ID } from './dose-catalog.js';
import { OXYGEN_ID } from './oxygen-data.js';
import { backupFile, restoreFile, transferBackupStorage } from './backup.js';
import { activityRuntime } from './activity-runtime.js';
import { INTERNET_MESSAGE, keepActivitySession, pwaClick, startPwa, syncPwa } from './pwa.js';
import { CIRCULATION_ID } from './circulation-data.js';
import { BLOOD_PATH_ID, levelStepId } from './blood-routes.js';
import { chooseAnswer, restartStep } from './quiz.js';
import { ALL_SUBJECTS, hasSubject, semesterSubjects } from './subjects.js';
import { safeURL, youtubeEmbed } from './data.js';
import { visibleLearningPaths } from './catalog.js';
import { getPathProgress } from './progress.js';
import { renderHome, renderCatalog, replaceMissingCover } from './home.js';
import { pathRoute } from './learning-status.js';
import { renderLearn } from './learner.js';
import { esc, download } from './ui.js';
import { openStorage } from './storage.js';
import { builtins, emptyState, validateState } from './model.js';
function mountActivity(id, root, exportedName, options) {
  const { load, styles = [] } = activityRuntime[id];
  return mountLazy(root, load, exportedName, options, styles.map(
    (file) => new URL('./' + file, import.meta.url).href,
  ), returnToCatalog(state.paths.find((path) => path.id === id)));
}
const $ = (selector) => document.querySelector(selector);
const clone = (value) => structuredClone(value);
let store,
  state,
  learningPaths,
  revision = 0,
  view = 'home',
  semester = 1,
  subject = ALL_SUBJECTS,
  current,
  routeDetail,
  index = 0;
let inspectedAnswers = {},
  disposeGame = null,
  gameSave = Promise.resolve();
let storageError = '',
  notice = '',
  queue = Promise.resolve(),
  dirty = false,
  writeNumber = 0,
  savedNumber = 0,
  timer,
  busy = false;
let expanded = matchMedia('(min-width: 801px)').matches;

function displayStorage() {
  const el = $('#storage-status');
  if (el) {
    el.hidden = !storageError;
    el.innerHTML = storageError
      ? `<strong>Ændringerne er ikke gemt.</strong> ${esc(storageError)} <button data-action="retry-save">Prøv at gemme igen</button>`
      : '';
  }
}

function persist({ retry = false } = {}) {
  if (retry) storageError = '';
  const snapshot = clone(state),
    number = ++writeNumber;
  dirty = true;
  displayStorage();
  const job = queue.then(async () => {
    if (storageError) return false;
    try {
      snapshot.revision = revision;
      const saved = await store.save(snapshot);
      revision = saved.revision;
      state.revision = revision;
      savedNumber = number;
      dirty = savedNumber < writeNumber;
      displayStorage();
      return true;
    } catch (error) {
      storageError = error.message;
      dirty = true;
      displayStorage();
      return false;
    }
  });
  queue = job.catch(() => false);
  return job;
}
async function flushPending() {
  clearTimeout(timer);
  if (dirty) await persist();
}
window.addEventListener('beforeunload', (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && dirty) flushPending();
});

function homeRoute(number = semester, filter = subject) {
  const params = new URLSearchParams();
  if (number !== 1) params.set('semester', number);
  if (filter !== ALL_SUBJECTS) params.set('fag', filter);
  return params.size ? '#/?' + params : '#/';
}
function returnToCatalog(path) {
  return path
    ? homeRoute(path.semester, path.semester === semester ? subject : ALL_SUBJECTS)
    : homeRoute();
}
function header(homeHref) {
  const active = (item) => item === view ? ' aria-current="page"' : '';
  return `<a class="skip-link" href="#main-content">Spring til indhold</a>
    <header class="site-header"><div class="site-header-inner">
      <a href="${esc(homeHref)}" data-home-link class="site-brand"${active('home')}><span class="site-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-2.6-2-5.8-2.8-9-2.1v12.7c3.2-.7 6.4.1 9 2.1 2.6-2 5.8-2.8 9-2.1V4.9C17.8 4.2 14.6 5 12 7zm0 0v12.7M6 9.3l3 .8m6 0 3-.8"/></svg></span>Læringsstier</a>
      <nav class="site-nav" aria-label="Hovednavigation">
        <a href="#/min-laering"${active('my-learning')}>Min læring</a>
      </nav>
    </div></header>`;
}
function breadcrumb(path) {
  if (!path || [ATLAS_ID, CREATININE_ID, ROOM_ID, VISION_ID, AGE_ID, BLOOD_PATH_ID, DIGESTION_ID, OXYGEN_ID].includes(path.id)) return '';
  return `<nav class="breadcrumb" aria-label="Brødkrummesti">
    <a href="${esc(returnToCatalog(path))}">Læringsstier</a><span aria-hidden="true">›</span>
    <a href="${homeRoute(path.semester, ALL_SUBJECTS)}">${path.semester}. semester</a><span aria-hidden="true">›</span>
    <span aria-current="page">${esc(path.title)}</span>
  </nav>`;
}
function learningView(path, stepIndex) {
  if (path.id === CREATININE_ID) return '<div id="creatinine-root"></div>';
  if (path.id === ROOM_ID) return '<div id="stue13-root"></div>';
  if (path.id === ATLAS_ID) return '<div id="atlas-root"></div>';
  if (path.id === VISION_ID) return '<div id="vision-root"></div>';
  if (path.id === AGE_ID) return '<div id="age-root"></div>';
  if (path.id === KINETIC_ID) return '<div id="kinetic-root"></div>';
  if (path.id === MEDICATION_ID) return '<div id="medication-root"></div>';
  if (path.id === DOSE_ID) return '<div id="dose-root"></div>';
  if (path.id === OXYGEN_ID) return '<div id="oxygen-root"></div>';
  if (path.id === DIGESTION_ID) return '<div id="digestion-root"></div>';
  if (path.id === CIRCULATION_ID) return '<div id="circulation-root"></div>';
  if (path.id === BLOOD_PATH_ID) return '<div id="blood-root"></div>';
  const record = state.progress[path.id] || { done: [], notes: {}, answers: {} };
  const step = path.steps[stepIndex],
    stored = record.answers?.[step.id] || {};
  const answers = Object.fromEntries(
    step.questions.flatMap((q, i) =>
      stored[q.id] && q.optionIds.includes(stored[q.id])
        ? [[i, q.optionIds.indexOf(stored[q.id])]]
        : [],
    ),
  );
  const uiRecord = {
    ...record,
    done: record.done.map((id) => path.steps.findIndex((s) => s.id === id)),
    notes: Object.fromEntries(path.steps.map((s, i) => [i, record.notes[s.id] || ''])),
  };
  return renderLearn({
    paths: [path],
    current: path.id,
    index: stepIndex,
    progress: { [path.id]: uiRecord },
    answers,
    expanded,
    inspected: inspectedAnswers,
  });
}
function render(focus) {
  const closing = disposeGame?.();
  if (closing) gameSave = Promise.all([gameSave, closing]);
  disposeGame = null;
  window.speechSynthesis?.cancel();
  const path = view === 'learn' ? learningPaths.find((p) => p.id === current) : null;
  const isCatalog = view === 'home' || view === 'my-learning';
  const homeHref = returnToCatalog(path);
  const content =
    isCatalog
      ? renderHome({ ...catalogState(), view, homeHref })
      : path
        ? breadcrumb(path) + learningView(path, index)
        : `<h1 tabindex="-1">Læringsstien blev ikke fundet</h1><p>Linket peger på indhold, der ikke findes på denne enhed.</p><a class="primary" href="${esc(homeHref)}">Find en læringssti</a>`;
  $('#app').innerHTML =
    ([ATLAS_ID, CREATININE_ID, ROOM_ID, VISION_ID, AGE_ID].includes(path?.id)
      ? '<a class="skip-link" href="#main-content">Spring til indhold</a>'
      : header(homeHref)) +
    `<aside id="pwa-update" class="pwa-panel" aria-live="polite" hidden></aside><div id="storage-status" class="storage-status" role="alert" hidden></div><main id="main-content"${isCatalog ? ' class="catalog-page"' : ''} tabindex="-1">${notice ? `<p class="notice" role="status">${esc(notice)}</p>` : ''}${content}</main><footer class="site-footer"><a href="${esc(homeHref)}" data-home-link>Læringsstier</a><span>Ingen konto · Dine fremskridt gemmes på din enhed</span></footer>`;
  syncPwa();
  if (view === 'learn' && current === BLOOD_PATH_ID) {
    const path = state.paths.find((p) => p.id === current);
    disposeGame = mountActivity(BLOOD_PATH_ID, $('#blood-root'), 'mountBloodGame', {
      record: recordFor(path),
      initialLevel: path.steps[index].id.replace('blood-', ''),
      resumeSaved: routeDetail === 'fortsaet',
      save: (options) => persist(options),
      exit: () => go(returnToCatalog(path)),
      onLevel: (level) => {
        index = path.steps.findIndex((s) => s.id === levelStepId(level));
        history.replaceState(null, '', pathRoute(path, path.steps[index]));
      },
    });
  }
  if (view === 'learn' && current === CIRCULATION_ID) {
    const path = state.paths.find((p) => p.id === current);
    disposeGame = mountActivity(CIRCULATION_ID, $('#circulation-root'), 'mountCirculation', {
      record: recordFor(path),
      initialActivity: path.steps[index].id.replace('circulation-', ''),
      save: () => persist(),
      onActivity: (activity, level) => {
        index = path.steps.findIndex((s) => s.id === `circulation-${activity}`);
        recordFor(path).last = path.steps[index].id;
        history.replaceState(null, '', pathRoute(path, path.steps[index]) + '/' + level);
      },
    });
  }
  if (view === 'learn' && current === DIGESTION_ID) {
    const path = state.paths.find((p) => p.id === current);
    disposeGame = mountActivity(DIGESTION_ID, $('#digestion-root'), 'mountDigestion', {
      record: recordFor(path),
      initialCharacter: path.steps[index].id.replace('digestion-', ''),
      resumeSaved: routeDetail === 'fortsaet',
      save: (options) => persist(options),
      onCharacter: (id) => {
        index = path.steps.findIndex((s) => s.id === 'digestion-' + id);
        recordFor(path).last = path.steps[index].id;
        history.replaceState(null, '', pathRoute(path, path.steps[index]));
      },
    });
  }
  if (view === 'learn' && current === OXYGEN_ID) {
    const path = state.paths.find(p => p.id === current);
    disposeGame = mountActivity(OXYGEN_ID, $('#oxygen-root'), 'mountOxygen', {
      record: recordFor(path), initialLevel: path.steps[index].id.replace('oxygen-', ''), resumeSaved: routeDetail === 'fortsaet', save: () => persist(),
      onLevel: level => { index = path.steps.findIndex(s => s.id === 'oxygen-' + level); recordFor(path).last = path.steps[index].id; history.replaceState(null, '', pathRoute(path, path.steps[index])); },
    });
  }
  displayStorage();
  if (view === 'learn' && current === DOSE_ID) {
    disposeGame = mountActivity(DOSE_ID, $('#dose-root'), 'mountDose', { initialCase: routeDetail, onReset: () => {
      const path = state.paths.find(p => p.id === DOSE_ID);
      recordFor(path).done = [];
      persist();
    }, onComplete: () => {
      const path = state.paths.find(p => p.id === DOSE_ID);
      const record = recordFor(path);
      record.done = path.steps.map(s => s.id);
      record.updatedAt = Date.now();
      persist();
    } });
  }
  if (path?.id === CREATININE_ID) {
    disposeGame = mountActivity(CREATININE_ID, $('#creatinine-root'), 'mountCreatinine', {
      record: recordFor(path),
      initialLevel: path.steps[index].id.replace('creatinine-', ''),
      resumeSaved: routeDetail === 'fortsaet',
      save: persist,
      homeHref,
      onLevel(level) {
        index = path.steps.findIndex(s => s.id === 'creatinine-' + level);
        recordFor(path).last = path.steps[index].id;
        history.replaceState(null, '', pathRoute(path, path.steps[index]));
      },
    });
  }
  if (path?.id === ROOM_ID) {
    disposeGame = mountActivity(ROOM_ID, $('#stue13-root'), 'mountRoom', {
      homeHref, record: recordFor(path), save: persist,
    });
  }
  if (path?.id === ATLAS_ID) {
    disposeGame = mountActivity(ATLAS_ID, $('#atlas-root'), 'mountAtlas', { homeHref });
  }
  if (path?.id === VISION_ID) {
    disposeGame = mountActivity(VISION_ID, $('#vision-root'), 'mountVision', { homeHref });
  }
  if (path?.id === AGE_ID) {
    disposeGame = mountActivity(
      AGE_ID, $('#age-root'), 'mountAge',
      { initialStep: path.steps[index].id, detail: routeDetail, record: recordFor(path), save: persist },
    );
  }
  if (view === 'learn' && current === KINETIC_ID) {
    disposeGame = mountActivity(
      KINETIC_ID, $('#kinetic-root'), 'mountKinetic',
      { initialModule: path.steps[index].id, detail: routeDetail },
    );
  }
  if (view === 'learn' && current === MEDICATION_ID) {
    const path=state.paths.find(p=>p.id===MEDICATION_ID);
    disposeGame=mountActivity(MEDICATION_ID, $('#medication-root'), 'mountMedication',{
      openReview: routeDetail === 'repetition',
      onProgress:summary=>{
        const record=recordFor(path);
        record.done=summary.complete?path.steps.map(s=>s.id):[];
        record.reviewSteps=summary.activeErrors?path.steps.map(s=>s.id):[];
        record.updatedAt=Date.now();
        persist();
      }
    });
  }
  $('.step-navigation')?.addEventListener('toggle', (e) => {
    expanded = e.target.open;
  });
  const target = focus ? $(focus) : null;
  if (target)
    target.focus({ preventScroll: focus.startsWith('[data-') || focus.startsWith('#feedback') });
}
function catalogState() {
  let storage;
  try { storage = localStorage; } catch {}
  return { paths: learningPaths, progress: state.progress, semester, subject, storage };
}
function setFilters(number, filter) {
  semester = number;
  subject = semesterSubjects(learningPaths, semester).includes(filter) ? filter : ALL_SUBJECTS;
}
function updateCatalog(focus) {
  const y = scrollY;
  $('#explore').outerHTML = renderCatalog(catalogState());
  syncPwa();
  for (const link of document.querySelectorAll('[data-home-link]')) link.href = homeRoute();
  if (focus) $(focus)?.focus({ preventScroll: true });
  scrollTo(0, y);
}
function chooseFilters(number, filter, focus) {
  const previous = homeRoute();
  setFilters(number, filter);
  if (previous === homeRoute()) return;
  history.pushState(null, '', homeRoute());
  updateCatalog(focus);
}
function go(hash) {
  if (location.hash === hash) void route().catch(recovery);
  else location.hash = hash;
}
function recordFor(path) {
  return (state.progress[path.id] ??= { done: [], notes: {}, answers: {} });
}
async function route({ initial = false } = {}) {
  await flushPending();
  inspectedAnswers = {};
  routeDetail = undefined;
  const previousView = view;
  const previousActivity = current;
  const isFilteredHome = location.hash.startsWith('#/?');
  let parts;
  try {
    parts = isFilteredHome ? [] : location.hash.slice(1).split('/').map(decodeURIComponent);
  } catch {
    parts = [];
  }
  if (parts[1] === 'blodcelle-3d') {
    history.replaceState(null, '', '#/sti/blodcellens-rejse/blood-easy');
    return route();
  }
  const path = learningPaths.find((p) => p.id === parts[2]);
  if (parts[1] === 'sti' && path) {
    current = path.id;
    routeDetail = parts[4];
    if (path.id === DOSE_ID && !caseRegistry.some((entry) => entry.id === routeDetail))
      routeDetail = undefined;
    index = path.steps.findIndex((s) => s.id === parts[3]);
    if (index < 0) index = getPathProgress(path, state.progress[path.id]).lastIndex;
    view = 'learn';
    setFilters(path.semester, semester === path.semester && hasSubject(path, subject) ? subject : ALL_SUBJECTS);
    if (path.id !== KINETIC_ID && path.id !== VISION_ID && path.id !== ATLAS_ID) {
      const record = recordFor(path);
      if (path.id === CIRCULATION_ID && ['easy', 'medium', 'hard'].includes(parts[4])) {
        record.circulation ??= { level: 'easy', drafts: {}, results: {}, errors: {} };
        record.circulation.level = parts[4];
      }
      record.started = true;
      record.last = path.steps[index].id;
      record.updatedAt = Date.now();
      persist();
    }

  } else if (parts[1] === 'sti') view = 'missing';
  else if (parts[1] === 'min-laering') view = 'my-learning';
  else {
    view = 'home';
    const legacy = parts[1] === 'laeringsstier' || location.hash === '#explore';
    const params = new URLSearchParams(isFilteredHome ? location.hash.slice(3) : '');
    const number = legacy ? parts[2] : params.get('semester');
    setFilters(/^[1-7]$/.test(number) ? Number(number) : 1, legacy ? parts[3] : params.get('fag'));
    if (legacy || (isFilteredHome && location.hash !== homeRoute()))
      history.replaceState(null, '', homeRoute());
    if (!initial && previousView === 'home' && !legacy && $('#explore')) {
      const active = $('#explore').contains(document.activeElement);
      updateCatalog(active ? `.semesters [data-semester="${semester}"]` : undefined);
      return;
    }
  }
  if (initial || previousView !== view || (view === 'learn' && previousActivity !== current))
    keepActivitySession(view === 'learn' ? current : undefined);
  const returning = view === 'home' && (previousView === 'learn' || previousView === 'my-learning');
  render(initial ? undefined : returning ? '#catalog-title' : view === 'learn' ? '#lesson-heading' : 'main h1');
  if (returning) $('#explore')?.scrollIntoView();
  else scrollTo(0, 0);
}
window.addEventListener('hashchange', () => {
  if (state && location.hash !== '#main-content') void route().catch(recovery);
});

async function click(event) {
  const pwa = event.target.closest('button[data-pwa]');
  if (pwa) {
    await pwaClick(pwa);
    return;
  }
  const external = event.target.closest('a[href^="https://"],a[href^="http://"]');
  if (external && !navigator.onLine) {
    event.preventDefault();
    let feedback = external.parentElement.querySelector('.internet-message');
    if (!feedback) {
      feedback = document.createElement('span');
      feedback.className = 'internet-message';
      feedback.setAttribute('role', 'status');
      external.after(feedback);
    }
    feedback.textContent = INTERNET_MESSAGE;
    return;
  }
  const anchor = event.target.closest('a[href="#main-content"]');
  if (anchor) {
    event.preventDefault();
    const target = $(anchor.getAttribute('href'));
    if (target) {
      target.tabIndex = -1;
      target.focus();
      target.scrollIntoView();
    }
    return;
  }
  if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    if (view === 'learn' && event.target.closest('main a[href="#/"]')) {
      event.preventDefault();
      go(returnToCatalog(state.paths.find((p) => p.id === current)));
      return;
    }
    const home = event.target.closest('[data-home-link]');
    if (view === 'home' && home?.hash === location.hash) {
      event.preventDefault();
      scrollTo(0, 0);
      return;
    }
  }
  if (event.target.closest('.blood-game,.circulation-learning,.digestion-game,.dose-game,.medication-training,.kin-game,.age-game,.vision-game,.atlas,.s13,.creatinine-game')) return;
  const button = event.target.closest('button,[data-action]');
  if (!button || button.disabled) return;
  const d = button.dataset,
    a = d.action;
  if (a) event.preventDefault();
  if (d.share) return shareActivity(d.share);
  if (button.hasAttribute('data-podcast')) return openPodcast();
  if (busy) return;
  busy = true;
  try {
    await handle(d, a);
  } catch (error) {
    notice = 'Handlingen kunne ikke gennemføres: ' + error.message;
    render();
  } finally {
    busy = false;
  }
}
async function shareActivity(id) {
  const path = builtins.find((item) => item.id === id);
  if (!path) {
    alert('Denne aktivitet findes kun på din enhed og kan ikke deles med et link.');
    return;
  }
  const url = new URL(location.pathname, location.origin);
  url.hash = pathRoute(path, path.steps[0]);
  const data = { title: path.title, url: url.href };
  try {
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      await navigator.share(data);
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(data.url);
  } catch {
    window.prompt('Kopiér linket til ' + path.title, data.url);
    return;
  }
  document.querySelector('.share-status')?.remove();
  const status = document.createElement('div');
  status.className = 'share-status';
  status.setAttribute('role', 'status');
  document.body.append(status);
  status.textContent = 'Linket er kopieret';
  setTimeout(() => status.remove(), 3000);
}

async function handle(d, a) {
  notice = '';
  if (a === 'export-backup') {
    await flushPending();
    await gameSave;
    if (dirty) return;
    const latest = (await store.snapshot()).state;
    download(backupFile(latest, localStorage), 'laeringsstier-sikkerhedskopi.json');
    return;
  }
  if (a === 'retry-save') {
    await persist({ retry: true });
    return;
  }
  if (d.semester) {
    const number = Number(d.semester);
    chooseFilters(number, subject, `.semesters [data-semester="${number}"]`);
    return;
  }
  if (d.subject) {
    chooseFilters(semester, d.subject, `[data-subject="${CSS.escape(d.subject)}"]`);
    return;
  }
  if (a === 'home') {
    go(returnToCatalog(state.paths.find((p) => p.id === current)));
    return;
  }
  if (d.answer) {
    const [q, i] = d.answer.split(':').map(Number),
      path = state.paths.find((p) => p.id === current),
      step = path?.steps[index];
    const question = step?.questions[q];
    if (!question || !Number.isInteger(i) || i < 0 || i >= question.a.length) return;
    const previous = question.optionIds.indexOf(recordFor(path).answers[step.id]?.[question.id]);
    const choice = chooseAnswer(question, previous, i);
    inspectedAnswers[q] = choice.inspected;
    if (choice.answer !== previous) {
      const record = recordFor(path);
      record.firstAnswers ??= {};
      record.firstAnswers[step.id] ??= {};
      record.firstAnswers[step.id][question.id] ??= question.optionIds[choice.answer];
      record.answers[step.id] ??= {};
      record.answers[step.id][question.id] = question.optionIds[choice.answer];
      await persist();
    }
    const y = scrollY;
    render(choice.inspected !== undefined ? `#option-feedback-${q}` : `#feedback-${q}`);
    scrollTo(0, y);
    return;
  }
  if (d.step !== undefined) {
    const p = state.paths.find((p) => p.id === current);
    go(pathRoute(p, p.steps[Number(d.step)]));
    return;
  }
  if (['previous', 'complete', 'retry', 'speak', 'stop', 'media'].includes(a)) {
    const p = state.paths.find((p) => p.id === current),
      s = p?.steps[index];
    if (!s) return;
    if (a === 'previous' && index > 0) go(pathRoute(p, p.steps[index - 1]));
    if (a === 'complete') {
      const record = recordFor(p),
        all = s.questions.every((q) => record.answers[s.id]?.[q.id]);
      if (!all) return;
      if (!record.done.includes(s.id)) record.done.push(s.id);
      record.reviewSteps = (record.reviewSteps || []).filter((id) => id !== s.id);
      record.updatedAt = Date.now();
      await persist();
      if (index < p.steps.length - 1) go(pathRoute(p, p.steps[index + 1]));
      else {
        notice =
          'Alle trin er gennemgået. Kontrollér dine svar og refleksioner; gennemførte trin er ikke i sig selv dokumentation for faglig mestring.';
        render('#lesson-heading');
      }
    }
    if (a === 'retry') {
      if (
        !confirm(
          'Genstart dette trin? Trinnets svar og gennemførelse nulstilles. Dine refleksioner bevares.',
        )
      )
        return;
      inspectedAnswers = {};
      {
        const record = recordFor(p);
        restartStep(record, s.id);
        await persist();
      }
      render('#lesson-heading');
    }
    if (a === 'speak') {
      if (!window.speechSynthesis) {
        alert('Oplæsning understøttes ikke i denne browser. Læs teksten i trinnet.');
        return;
      }
      speechSynthesis.cancel();
      const speech = new SpeechSynthesisUtterance(s.text);
      speech.lang = 'da-DK';
      speechSynthesis.speak(speech);
    }
    if (a === 'stop') window.speechSynthesis?.cancel();
    if (a === 'media') {
      const url = safeURL(s.media),
        yt = youtubeEmbed(url);
      if (!url) return;
      if (!navigator.onLine) {
        $('#media').textContent = INTERNET_MESSAGE;
        return;
      }
      if (yt)
        $('#media').innerHTML =
          `<iframe title="Video til læringstrinnet" src="${yt}" allowfullscreen referrerpolicy="no-referrer"></iframe>`;
      else if (/\.(mp3|m4a|ogg|wav)(\?|$)/i.test(url))
        $('#media').innerHTML = `<audio controls src="${esc(url)}"></audio>`;
      else if (/\.(mp4|webm)(\?|$)/i.test(url))
        $('#media').innerHTML = `<video controls src="${esc(url)}"></video>`;
      else window.open(url, '_blank', 'noopener,noreferrer');
      $('#media audio, #media video')?.addEventListener('error', () => {
        if ($('#media')) $('#media').textContent = INTERNET_MESSAGE;
      }, { once: true });
    }
    return;
  }
}
$('#app').addEventListener('click', click);
$('#app').addEventListener('error', (event) => {
  replaceMissingCover(event);
  if (event.target.matches?.('.lesson-image[src^="http"]')) {
    const message = document.createElement('p');
    message.textContent = INTERNET_MESSAGE;
    event.target.replaceWith(message);
  }
}, true);
$('#app').addEventListener('change', async (event) => {
  if (event.target.id !== 'learning-backup-file') return;
  try {
    await importBackup(event.target.files[0]);
  } catch (error) {
    notice = error.message;
    render();
  } finally {
    event.target.value = '';
  }
});
$('#app').addEventListener('input', (e) => {
  if (e.target.id === 'reflection' && view === 'learn') {
    const p = state.paths.find((p) => p.id === current);
    recordFor(p).notes[p.steps[index].id] = e.target.value;
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(() => persist(), 350);
  }
});

async function importBackup(file) {
  if (!file) return;
  if (file.size > 50 * 1024 * 1024) throw Error('Filen er for stor.');
  const data = JSON.parse(await file.text());
  const replacement = restoreFile(data);
  if (!store) throw Error('Browserens lokale lagring skal være tilgængelig først.');
  if (
    confirm(
      'Gendan alle data fra sikkerhedskopien? Hent først dine aktuelle data, hvis du vil bevare begge udgaver.',
    )
  ) {
    await transferBackupStorage(data, localStorage, () => store.save(replacement, { replace: true }));
    location.reload();
  }
}
async function recovery(error) {
  let raw = error.raw,
    backup = error.backup;
  if (raw === undefined && store) {
    try {
      const snapshot = await store.snapshot();
      raw = snapshot.state;
      backup = snapshot.backup;
    } catch {}
  }
  let gameStorage;
  try { gameStorage = window.localStorage; } catch {}
  const exportData = validateState(raw)
    ? backupFile(raw, gameStorage)
    : { format: 'laeringsstier-recovery', version: 1, raw: raw ?? null, backup: backup ?? null };
  const hasData = raw != null || backup != null;
  $('#app').innerHTML =
    `<main class="recovery"><h1>Dine lokale data kræver opmærksomhed</h1><p role="alert">${esc(error.message)}</p><p>Data er ikke nulstillet. ${hasData ? 'Hent en kopi, før du gendanner eller starter forfra.' : 'Der kunne ikke læses data. Kontrollér browserens adgang til lokal lagring og prøv igen.'}</p><div class="toolbar">${hasData ? '<button id="raw-backup">Hent de oprindelige data</button>' : ''}<button id="reload">Prøv igen</button>${backup && validateState(backup) ? '<button id="recover-backup">Gendan forrige indholdsudgave</button>' : ''}<label class="secondary file-button">Indlæs sikkerhedskopi<input type="file" id="recover-file" accept="application/json"></label>${store && hasData ? '<button id="reset" disabled>Start forfra på denne enhed</button>' : ''}</div></main>`;
  if ($('#raw-backup'))
    $('#raw-backup').onclick = () => {
      download(exportData, 'laeringsstier-oprindelige-data.json');
      if ($('#reset')) $('#reset').disabled = false;
    };
  $('#reload').onclick = () => location.reload();
  async function replace(replacement) {
    try {
      await store.save(replacement, { replace: true });
      location.reload();
    } catch (e) {
      alert(e.message);
    }
  }
  if ($('#reset'))
    $('#reset').onclick = () => {
      if (
        confirm(
          'Kontrollér, at den hentede fil er gemt. Start derefter med de indbyggede læringsstier uden progression?',
        )
      )
        replace(emptyState());
    };
  if ($('#recover-backup'))
    $('#recover-backup').onclick = () => {
      if (confirm('Gendan den forrige indholdsudgave? Nyere ændringer vil ikke være med.'))
        replace(backup);
    };
  $('#recover-file').onchange = async (e) => {
    try {
      await importBackup(e.target.files[0]);
    } catch (e) {
      alert(e.message);
    }
  };
}
try {
  store = await openStorage();
  state = await store.load();
  learningPaths = visibleLearningPaths(state.paths);
  revision = state.revision;
  await route({ initial: true });
  startPwa({
    inActivity: () => view === 'learn' || busy,
    flush: async () => {
      await flushPending();
      await Promise.all([queue, gameSave]);
      return !dirty;
    },
  });
} catch (error) {
  await recovery(error);
}
