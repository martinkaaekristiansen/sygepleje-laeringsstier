import { KINETIC_ID } from './kinetic-catalog.js';
import { MEDICATION_ID } from './medication-catalog.js';
import { mountLazy } from './activity-loader.js';
import { DIGESTION_ID } from './digestion-data.js';
import { caseRegistry, DOSE_ID } from './dose-catalog.js';
import { OXYGEN_ID } from './oxygen-data.js';
import { backupFile, restoreFile } from './backup.js';
import { CIRCULATION_ID } from './circulation-data.js';
import { BLOOD_PATH_ID, levelStepId } from './blood-routes.js';
import { chooseAnswer, restartStep } from './quiz.js';
import { ALL_SUBJECTS, semesterSubjects } from './subjects.js';
import { subjects, safeURL, youtubeEmbed } from './data.js';
import { visibleLearningPaths } from './catalog.js';
import { getPathProgress } from './progress.js';
import { renderHome, replaceMissingCover } from './home.js';
import { pathRoute } from './learning-status.js';
import { renderLearn } from './learner.js';
import { esc, download } from './ui.js';
import { openStorage } from './storage.js';
import { emptyState, validateState } from './model.js';
const sharedGameStyles = [new URL('./blood-game.css',import.meta.url).href,new URL('./journey-3d.css',import.meta.url).href,new URL('./blood-fullscreen.css',import.meta.url).href,new URL('./digestion.css',import.meta.url).href,new URL('./oxygen.css',import.meta.url).href];
const medicationStyles=[new URL('./medication.css',import.meta.url).href];
const $ = (selector) => document.querySelector(selector);
const clone = (value) => structuredClone(value);
let store,
  state,
  learningPaths,
  revision = 0,
  view = 'home',
  semester = 1,
  subject = subjects[0],
  current,
  routeDetail,
  index = 0;
let inspectedAnswers = {},
  disposeGame = null;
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

function catalogRoute(number, filter = ALL_SUBJECTS) {
  return `#/laeringsstier/${number}${filter === ALL_SUBJECTS ? '' : '/' + encodeURIComponent(filter)}`;
}
function returnToCatalog(path) {
  if (!path) return '#/laeringsstier';
  return catalogRoute(path.semester, path.semester === semester ? subject : ALL_SUBJECTS);
}
function header(path) {
  const active = (item) => item === view ? ' aria-current="page"' : '';
  return `<a class="skip-link" href="#main-content">Spring til indhold</a>
    <header class="site-header"><div class="site-header-inner">
      <a href="#/" class="site-brand"><span class="site-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-2.6-2-5.8-2.8-9-2.1v12.7c3.2-.7 6.4.1 9 2.1 2.6-2 5.8-2.8 9-2.1V4.9C17.8 4.2 14.6 5 12 7zm0 0v12.7M6 9.3l3 .8m6 0 3-.8"/></svg></span>Læringsstier</a>
      <nav class="site-nav" aria-label="Hovednavigation">
        <a href="#/"${active('home')}>Forside</a>
        <a href="${returnToCatalog(path)}"${active('catalog') || (path ? ' aria-current="location"' : '')}>Læringsstier</a>
        <a href="#/min-laering"${active('my-learning')}>Min læring</a>
      </nav>
    </div></header>`;
}
function breadcrumb(path) {
  if (!path || [BLOOD_PATH_ID, DIGESTION_ID, OXYGEN_ID].includes(path.id)) return '';
  return `<nav class="breadcrumb" aria-label="Brødkrummesti">
    <a href="${returnToCatalog(path)}">Læringsstier</a><span aria-hidden="true">›</span>
    <a href="${catalogRoute(path.semester)}">${path.semester}. semester</a><span aria-hidden="true">›</span>
    <span aria-current="page">${esc(path.title)}</span>
  </nav>`;
}
function learningView(path, stepIndex) {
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
  disposeGame?.();
  disposeGame = null;
  window.speechSynthesis?.cancel();
  const path = view === 'learn' ? learningPaths.find((p) => p.id === current) : null;
  const isCatalog = ['home', 'catalog', 'my-learning'].includes(view);
  let storage;
  try { storage = localStorage; } catch {}
  const content =
    isCatalog
      ? renderHome({ paths: learningPaths, progress: state.progress, semester, subject, storage, view })
      : path
        ? breadcrumb(path) + learningView(path, index)
        : '<h1 tabindex="-1">Læringsstien blev ikke fundet</h1><p>Linket peger på indhold, der ikke findes på denne enhed.</p><a class="primary" href="#/laeringsstier">Find en læringssti</a>';
  $('#app').innerHTML =
    header(path) +
    `<div id="storage-status" class="storage-status" role="alert" hidden></div><main id="main-content"${isCatalog ? ' class="catalog-page"' : ''} tabindex="-1">${notice ? `<p class="notice" role="status">${esc(notice)}</p>` : ''}${content}</main><footer class="site-footer"><a href="#/">Læringsstier</a><span>Ingen konto · Dine fremskridt gemmes på din enhed</span></footer>`;
  if (view === 'learn' && current === BLOOD_PATH_ID) {
    const path = state.paths.find((p) => p.id === current);
    disposeGame = mountLazy($('#blood-root'), () => import('./blood-game.js'), 'mountBloodGame', {
      record: recordFor(path),
      initialLevel: path.steps[index].id.replace('blood-', ''),
      resumeSaved: routeDetail === 'fortsaet',
      save: (options) => persist(options),
      exit: () => go(returnToCatalog(path)),
      onLevel: (level) => {
        index = path.steps.findIndex((s) => s.id === levelStepId(level));
        history.replaceState(null, '', pathRoute(path, path.steps[index]));
      },
    }, sharedGameStyles);
  }
  if (view === 'learn' && current === CIRCULATION_ID) {
    const path = state.paths.find((p) => p.id === current);
    disposeGame = mountLazy($('#circulation-root'), () => import('./circulation-learning.js'), 'mountCirculation', {
      record: recordFor(path),
      initialActivity: path.steps[index].id.replace('circulation-', ''),
      save: () => persist(),
      onActivity: (activity, level) => {
        index = path.steps.findIndex((s) => s.id === `circulation-${activity}`);
        recordFor(path).last = path.steps[index].id;
        history.replaceState(null, '', pathRoute(path, path.steps[index]) + '/' + level);
      },
    }, sharedGameStyles);
  }
  if (view === 'learn' && current === DIGESTION_ID) {
    const path = state.paths.find((p) => p.id === current);
    disposeGame = mountLazy($('#digestion-root'), () => import('./digestion-game.js'), 'mountDigestion', {
      record: recordFor(path),
      initialCharacter: path.steps[index].id.replace('digestion-', ''),
      resumeSaved: routeDetail === 'fortsaet',
      save: (options) => persist(options),
      onCharacter: (id) => {
        index = path.steps.findIndex((s) => s.id === 'digestion-' + id);
        recordFor(path).last = path.steps[index].id;
        history.replaceState(null, '', pathRoute(path, path.steps[index]));
      },
    }, sharedGameStyles);
  }
  if (view === 'learn' && current === OXYGEN_ID) {
    const path = state.paths.find(p => p.id === current);
    disposeGame = mountLazy($('#oxygen-root'), () => import('./oxygen-game.js'), 'mountOxygen', {
      record: recordFor(path), initialLevel: path.steps[index].id.replace('oxygen-', ''), resumeSaved: routeDetail === 'fortsaet', save: () => persist(),
      onLevel: level => { index = path.steps.findIndex(s => s.id === 'oxygen-' + level); recordFor(path).last = path.steps[index].id; history.replaceState(null, '', pathRoute(path, path.steps[index])); },
    }, sharedGameStyles);
  }
  displayStorage();
  if (view === 'learn' && current === DOSE_ID) {
    const root = $('#dose-root');
    import('./dose-game.js').then(({ mountDose }) => {
      if (!root.isConnected) return;
      disposeGame = mountDose(root, { initialCase: routeDetail, onReset: () => {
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
    }).catch(error => {
      if (root.isConnected) root.textContent = 'Spillet kunne ikke indlæses. Genindlæs siden. ' + error.message;
    });
  }
  if (view === 'learn' && current === KINETIC_ID) {
    disposeGame = mountLazy(
      $('#kinetic-root'), () => import('./kinetic-game.js'), 'mountKinetic',
      { initialModule: path.steps[index].id, detail: routeDetail },
      [new URL('./kinetic.css', import.meta.url).href],
    );
  }
  if (view === 'learn' && current === MEDICATION_ID) {
    const path=state.paths.find(p=>p.id===MEDICATION_ID);
    disposeGame=mountLazy($('#medication-root'),()=>import('./medication-game.js'),'mountMedication',{
      openReview: routeDetail === 'repetition',
      onProgress:summary=>{
        const record=recordFor(path);
        record.done=summary.complete?path.steps.map(s=>s.id):[];
        record.reviewSteps=summary.activeErrors?path.steps.map(s=>s.id):[];
        record.updatedAt=Date.now();
        persist();
      }
    },medicationStyles);
  }
  $('.step-navigation')?.addEventListener('toggle', (e) => {
    expanded = e.target.open;
  });
  const target = focus ? $(focus) : null;
  if (target)
    target.focus({ preventScroll: focus.startsWith('[data-') || focus.startsWith('#feedback') });
}
function rememberFilters() {
  try {
    localStorage.setItem('learning-filters', JSON.stringify({ semester, subject }));
  } catch {}
}
function chooseFilters(number, filter, focus) {
  const old = { semester, subject };
  const wasHome = view === 'home';
  semester = number;
  subject = semesterSubjects(learningPaths, semester).includes(filter) ? filter : ALL_SUBJECTS;
  if (old.semester !== semester || old.subject !== subject) {
    history.replaceState({ ...history.state, filters: old }, '');
    history.pushState({ filters: { semester, subject } }, '', catalogRoute(semester, subject));
    view = 'catalog';
    rememberFilters();
  }
  render(focus);
  if (wasHome && view === 'catalog') scrollTo(0, 0);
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
  let parts;
  try {
    parts = location.hash.slice(1).split('/').map(decodeURIComponent);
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
    const record = recordFor(path);
    if (path.id === CIRCULATION_ID && ['easy', 'medium', 'hard'].includes(parts[4])) {
      record.circulation ??= { level: 'easy', drafts: {}, results: {}, errors: {} };
      record.circulation.level = parts[4];
    }
    if (path.id !== KINETIC_ID) {
      record.started = true;
      record.last = path.steps[index].id;
      record.updatedAt = Date.now();
      persist();
    }

  } else if (parts[1] === 'sti') view = 'missing';
  else {
    view = parts[1] === 'laeringsstier' || location.hash === '#explore' ? 'catalog' :
      parts[1] === 'min-laering' ? 'my-learning' : 'home';
    const stored = history.state?.filters;
    const requested = view === 'catalog' && /^[1-7]$/.test(parts[2]) ? Number(parts[2]) : undefined;
    if (requested) {
      semester = requested;
      subject = parts[3] || ALL_SUBJECTS;
    } else if (Number.isInteger(stored?.semester) && stored.semester >= 1 && stored.semester <= 7) {
      ({ semester, subject } = stored);
    }
    if (!semesterSubjects(learningPaths, semester).includes(subject)) subject = ALL_SUBJECTS;
    rememberFilters();
  }
  render(initial ? undefined : view === 'catalog' ? '#catalog-title' : view === 'learn' ? '#lesson-heading' : 'main h1');
  scrollTo(0, 0);
}
window.addEventListener('hashchange', () => {
  if (state && location.hash !== '#main-content') void route().catch(recovery);
});

async function click(event) {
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
  if (view === 'learn' && event.target.closest('main a[href="#/"]') && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    go(returnToCatalog(state.paths.find((p) => p.id === current)));
    return;
  }
  if (event.target.closest('.blood-game,.circulation-learning,.digestion-game,.dose-game,.medication-training,.kin-game')) return;
  const button = event.target.closest('button,[data-action]');
  if (!button || button.disabled) return;
  const d = button.dataset,
    a = d.action;
  if (a) event.preventDefault();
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
async function handle(d, a) {
  notice = '';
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
      if (yt)
        $('#media').innerHTML =
          `<iframe title="Video til læringstrinnet" src="${yt}" allowfullscreen referrerpolicy="no-referrer"></iframe>`;
      else if (/\.(mp3|m4a|ogg|wav)(\?|$)/i.test(url))
        $('#media').innerHTML = `<audio controls src="${esc(url)}"></audio>`;
      else if (/\.(mp4|webm)(\?|$)/i.test(url))
        $('#media').innerHTML = `<video controls src="${esc(url)}"></video>`;
      else window.open(url, '_blank', 'noopener,noreferrer');
    }
    return;
  }
}
$('#app').addEventListener('click', click);
$('#app').addEventListener('error', replaceMissingCover, true);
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
  const replacement = restoreFile(JSON.parse(await file.text()));
  if (!store) throw Error('Browserens lokale lagring skal være tilgængelig først.');
  if (
    confirm(
      'Gendan alle data fra sikkerhedskopien? Hent først dine aktuelle data, hvis du vil bevare begge udgaver.',
    )
  ) {
    await store.save(replacement, { replace: true });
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
  const exportData = validateState(raw)
    ? backupFile(raw)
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
  try {
    const filters = JSON.parse(localStorage.getItem('learning-filters'));
    if (Number.isInteger(filters?.semester) && filters.semester >= 1 && filters.semester <= 7) {
      semester = filters.semester;
      subject = typeof filters.subject === 'string' ? filters.subject : subjects[0];
    }
  } catch {}
  await route({ initial: true });
} catch (error) {
  await recovery(error);
}
