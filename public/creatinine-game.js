import {
  CREATININE_LEVELS as levels,
  bloodStops,
  renalStops,
  renalOrder,
} from './creatinine-data.js';
import {
  newJourney,
  passages,
  choosePassage,
  continueJourney,
  startAttempt,
  recordResult,
} from './journey-engine.js';
import { lockGameViewport } from './blood-viewport.js';
import { createJourneyAudio } from './journey-audio.js';
import { createBloodWorld } from './journey-3d-world.js';
import {
  bodySilhouette,
  routeButtons,
  icon,
  livesHTML,
  journeyIntro,
  journeyStart,
} from './journey-ui.js';
import { JOURNEY_GUIDE } from './journey-guide.js';
import { createCreatinineWorld } from './creatinine-world.js';
import { esc } from './ui.js';

const focus = (el) => el?.focus({ preventScroll: true });
const extraStops = {
  filter: {
    id: 'filter',
    name: 'Filtrationsbarrieren',
    note: 'Vand og kreatinin passerer fra blodet til kapslen. De røde blodceller er for store.',
  },
  toilet: { id: 'toilet', name: 'I toilettet!', note: 'Kreatinin har forladt kroppen med urinen.' },
};
function fluid(id) {
  if (id === 'filter') return 'Filtration';
  if (id === 'toilet' || renalOrder.indexOf(id) >= renalOrder.indexOf('papilla')) return 'Urin';
  if (renalOrder.indexOf(id) >= renalOrder.indexOf('capsule')) return 'Forurin';
  return 'Blodplasma';
}
const nephronRoutes = {
  renal: 'M3 19 Q14 16 24 24',
  afferent: 'M24 24 Q35 27 38 38',
  glomerulus: 'M38 38 C28 44 24 24 39 29 S50 49 34 46 S32 30 47 39',
  filter: 'M47 39 L54 42',
  capsule: 'M54 42 Q55 57 40 58',
  proximal: 'M40 58 C28 67 11 46 9 65 S40 66 40 82',
  loop: 'M40 82 L40 140 C40 160 60 160 60 140 L60 66',
  distal: 'M60 66 C60 56 73 58 73 49 C73 40 60 34 72 26 S94 29 92 44 L101 52',
  collecting: 'M101 52 L101 146',
  papilla: 'M101 146 L101 161',
};
function nephronMap(id) {
  const paths = Object.entries(nephronRoutes)
    .map(
      ([name, d], i) =>
        `<path d="${d}" ${name === id ? 'data-track=""' : ''} stroke="${i < 3 ? '#fb7774' : i === 3 ? '#ffe078' : i === 6 ? '#90d7de' : '#f5c691'}" stroke-width="${i === 9 ? 10 : 6}"/>`,
    )
    .join('');
  return `<svg viewBox="0 0 120 174" role="img" aria-label="Nefron · ${esc((renalStops[id] || extraStops[id]).name)}" data-nephron data-map-location="${id}">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 26C4 52 41 72 54 46Q61 24 40 19" fill="#72323e" stroke="#f8c393" stroke-width="5"/>
      <path d="M39 32Q49 21 29 9" stroke="#e35a60" stroke-width="4"/>
      <path d="M100 78L115 65M100 111L82 98" stroke="#d19568" stroke-width="6"/>
      ${paths}
      <g data-nephron-dot transform="translate(40 38)"><circle r="13" fill="#ffda60" opacity=".42"/><circle r="7" stroke="white" stroke-width="2.5" fill="#ffd34c"/></g>
    </g></svg>`;
}
function map(id) {
  if (Object.hasOwn(nephronRoutes, id)) return nephronMap(id);
  const pos = JOURNEY_GUIDE[id] || { x: 48, y: 84 };
  const [x, y] = {
    calyx: [49, 85],
    pelvis: [49, 85],
    ureter: [51, 96],
    bladder: [60, 105],
    urethra: [60, 112],
    toilet: [60, 123],
  }[id] || [pos.x, pos.y];
  return `<svg viewBox="0 0 120 174" role="img" aria-label="Kropskort" data-map-location="${id}">
    ${bodySilhouette}
    <path d="M55 46Q42 47 42 65V74Q54 73 55 65ZM65 46Q78 47 78 65V74Q66 73 65 65Z" fill="#95bcc0"/>
    <path d="M61 63Q51 56 56 69L65 77Q78 62 68 61Z" fill="#fa857b"/>
    <g fill="none" stroke-width="2"><path d="M27 81Q24 62 41 52L57 59L62 66" stroke="#90c4dd"/><path d="M62 66L48 58L48 66L66 66V52Q59 49 59 59V83H48" stroke="#ff8376"/></g>
    <path fill="#f58970" d="M51 79Q44 75 44 85Q46 93 51 88Q48 85 51 79M69 79Q76 75 76 85Q74 93 69 88Q72 85 69 79"/>
    <path d="M49 85Q52 99 59 105L60 112V105Q69 99 71 85" fill="none" stroke="#ffc79b" stroke-width="1.6"/>
    <ellipse cx="60" cy="105" rx="5.6" ry="4.3" fill="#ffc79b"/>
    <circle cx="${x}" cy="${y}" r="10" fill="#ffd35c" opacity=".32"/>
    <circle cx="${x}" cy="${y}" r="4.8" fill="#ffd35c" stroke="white" stroke-width="1.6"/>
  </svg>`;
}
const prompts = {
  aorta: 'Hvilket kar fører blodet ind i nyren?',
  glomerulus: 'Hvor havner det filtrerede kreatinin?',
  renal: 'Hvor går turen hen i nyren?',
  collecting: 'Hvor fortsætter urinen?',
  pelvis: 'Hvad fører urinen væk fra nyren?',
  bladder: 'Hvilken vej kommer urinen ud?',
};
const done = (run) => ['won', 'lost'].includes(run?.phase);

export function mountCreatinine(
  root,
  { record, save, homeHref, onLevel, initialLevel, resumeSaved },
) {
  const unlock = lockGameViewport(root);
  const data = (record.creatinineJourney ??= { stats: {} });
  data.stats ??= {};
  let run = data.active;
  let selected = Object.hasOwn(levels, initialLevel) ? initialLevel : 'easy';
  let blood,
    world,
    disposed = false,
    travelling = false,
    ready = false,
    playing = false,
    quick = false,
    fallback = false,
    currentId,
    soundLocation,
    modal,
    delayed;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => quick || motion.matches;
  const $ = (selector) => root.querySelector(selector);
  const audio = createJourneyAudio();
  const home = `<a href="${esc(homeHref)}" class="cr-back">${icon('back')} Læringsstier</a>`;
  root.innerHTML = `<section class="creatinine-game journey-game" aria-label="Kreatininets rejse">
    <div class="cr-scenery"><canvas class="cr-blood cr-world" tabindex="0" aria-label="Kreatininets rejse i 3D. Træk for at kigge rundt."></canvas>
      <div class="cr-shade"></div>
    </div>
    <div class="cr-bar">${home}<div class="cr-tools">
      <button data-cr="sound"></button>
      <button data-cr="menu" aria-label="Spilmenu" hidden>${icon('menu')}</button>
    </div></div>
    <section class="cr-play" hidden>
      <div class="cr-status">
        <div class="cr-stats"><span data-grade></span><progress aria-label="Gennemførte valg"></progress><span data-count></span><span class="cr-lives" role="img"></span></div>
        <div class="cr-location">
          <div aria-live="polite" aria-atomic="true">
            <div class="cr-kicker" data-fluid></div><h1 tabindex="-1" data-where></h1>
            <p data-note></p>
          </div>
          <div class="cr-map"></div>
        </div>
      </div>
      <div class="cr-answers">
        <div role="status" class="cr-explain" hidden></div>
        <p data-question></p>
        <div class="cr-options"></div>
        <button data-cr="skip" hidden>Spring frem ${icon('skip')}</button>
      </div>
    </section>
    <div class="cr-panel"></div>
    <dialog aria-labelledby="cr-dialog-title"></dialog>
    <div class="cr-error" role="alert" hidden>Spillet kunne ikke gemmes. <button data-cr="retry">Prøv igen</button></div>
  </section>`;
  const game = $('.creatinine-game'),
    play = $('.cr-play'),
    panel = $('.cr-panel'),
    dialog = $('dialog'),
    choices = $('.cr-options'),
    feedback = $('.cr-explain'),
    skip = $('[data-cr=skip]'),
    sound = $('[data-cr=sound]'),
    worldCanvas = $('.cr-world');
  const route = () => levels[run.level];
  const stamp = () => `${route().name} · ${run.correct} af ${route().choices.length} valg`;
  function soundButton() {
    const enabled = audio.settings.enabled;
    sound.innerHTML = icon(enabled ? 'sound' : 'silent');
    sound.setAttribute('aria-label', enabled ? 'Slå lyd fra' : 'Slå lyd til');
    sound.setAttribute('aria-pressed', String(enabled));
  }
  soundButton();
  async function persist(retry = false) {
    data.active = run;
    record.updatedAt = Date.now();
    const saved = await save({ retry });
    if (!disposed) $('.cr-error').hidden = saved;
  }
  function stop() {
    playing = false;
    clearTimeout(delayed);
    blood?.pause(true);
    world?.pause(true);
    audio.locate(null, false);
  }
  function menu() {
    stop();
    game.dataset.mode = 'menu';
    play.hidden = true;
    panel.hidden = false;
    $('[data-cr=menu]').hidden = true;
    const ongoing = run && !done(run);
    panel.innerHTML = journeyIntro({
      game: 'cr',
      title: 'Kreatininets',
      highlight: 'rejse',
      intro: 'Følg ét molekyle fra en muskel i armen gennem nyren og hele vejen til toilettet.',
      selected,
      options: Object.values(levels).map((l) => ({ ...l, completed: data.stats[l.id]?.completed })),
      actions: journeyStart(
        'cr',
        ongoing && 'Fortsæt ' + stamp(),
        ongoing ? 'Start forfra' : 'Start rejsen',
      ),
    });
    levelInfo();
    focus($('.cr-intro h1'));
  }
  function levelInfo() {
    const l = levels[selected];
    $('.cr-level-info').textContent = l.description + ' · ' + l.choices.length + ' valg';
  }
  let marker,
    track,
    trackLength = 0;
  function onProgress(id, u) {
    if (!marker || currentId !== id || !track) return;
    const point = track.getPointAtLength(trackLength * u);
    marker.setAttribute('transform', `translate(${point.x} ${point.y})`);
  }
  function display(s) {
    if (!s) return;
    currentId = s.id;
    game.dataset.place = s.id;
    game.dataset.blood = String(!!s.blood);
    $('[data-where]').textContent = s.name;
    $('[data-note]').textContent = s.note;
    $('[data-fluid]').textContent = 'Kreatinin · ' + fluid(s.id);
    $('.cr-map').innerHTML = map(s.id);
    track = $('[data-track]');
    marker = $('[data-nephron-dot]');
    if (track) {
      trackLength = track.getTotalLength();
      onProgress(s.id, 0.5);
    }

    soundLocation = s.blood
      ? s
      : ['renal', 'afferent', 'glomerulus'].includes(s.id)
        ? { id: s.id, kind: 'arteriole' }
        : null;
    audio.locate(soundLocation, playing && !modal && !!soundLocation);
  }
  function updateScore() {
    const total = route().choices.length;
    $('[data-grade]').textContent = route().name;
    $('progress').max = total;
    $('progress').value = run.correct;
    $('[data-count]').textContent = run.correct + ' / ' + total;
    const lives = $('.cr-lives');
    lives.setAttribute('aria-label', run.lives + ' af 2 liv tilbage');
    lives.innerHTML = livesHTML(run.lives);
  }
  function location(id) {
    if (!playing || !travelling || id === currentId) return;
    // The valve meshes occupy the ends of the ventricular segment. Keep
    // names in flow order before the inlet and after the outlet.
    if (id === 'rv' && ['ra', 'pulmonaryValve', 'right'].includes(currentId)) return;
    if (id === 'lv' && ['la', 'aorticValve', 'left'].includes(currentId)) return;
    display(bloodStops[id] || renalStops[id] || extraStops[id]);
  }
  function result() {
    const won = run.phase === 'won';
    stop();
    play.hidden = true;
    panel.hidden = false;
    game.dataset.mode = won ? 'won' : 'lost';
    $('[data-cr=menu]').hidden = true;
    if (won) {
      display(extraStops.toilet);
      if (!fallback) world.show('toilet');
    }
    const next = Object.values(levels)[Object.keys(levels).indexOf(run.level) + 1];
    panel.innerHTML = `<div class="cr-result">
      <div class="cr-kicker">${stamp()} · ${run.errors === 0 ? 'Fejlfrit' : run.errors + ' fejl'}</div>
      <h1 tabindex="-1">${won ? 'I toilettet!' : 'Begge liv er brugt'}</h1>
      <p>${won ? 'Kreatinin blev filtreret fra blodet i nyren og forlod kroppen med urinen.' : esc(passages(route(), run)[run.lastSide].explanation)}</p>
      <div class="cr-buttons">
        ${won && next ? `<button class="cr-primary" data-cr="next">${icon('play')} Prøv ${next.name.toLowerCase()}</button>` : ''}
        <button class="${won && next ? 'cr-secondary' : 'cr-primary'}" data-cr="again">${icon('reset')} Spil igen</button>
        <button class="cr-secondary" data-cr="levels">Vælg niveau</button>
      </div></div>`;
    focus($('.cr-result h1'));
  }
  function arrive() {
    if (disposed || !playing || modal) return;
    travelling = false;
    skip.hidden = true;
    if (done(run)) return result();
    const l = route(),
      s = l.steps[run.index];
    display(s);
    updateScore();
    if (!fallback) world.show(s.id);
    if (s.blood && !fallback) {
      blood?.enter(s, l.steps[run.index + 1]?.blood ? l.steps[run.index + 1] : undefined);
      blood?.pause(still());
    } else blood?.pause(true);
    feedback.hidden = run.phase !== 'feedback';
    const options = passages(l, run);
    if (!feedback.hidden)
      feedback.innerHTML = `<strong>Ét liv tilbage</strong> ${esc(options[run.lastSide].explanation)}`;
    $('[data-question]').textContent = feedback.hidden
      ? prompts[s.id] || 'Hvor går rejsen hen nu?'
      : 'Prøv igen';
    choices.innerHTML = routeButtons(options);
    if (!feedback.hidden) choices.children[run.lastSide].classList.add('cr-wrong');
    focus($('[data-where]'));
  }
  async function start(level) {
    if (playing) return;
    if (level) {
      run = newJourney(levels[level]);
      data.stats[level] = startAttempt(data.stats[level]);
    }
    selected = run.level;
    onLevel(selected);
    playing = true;
    void audio.activate();
    void persist();
    if (!ready) {
      panel.innerHTML = '<p class="cr-loading" role="status">Klargør rejsen …</p>';
      await loading;
    }
    if (disposed || !playing) return;
    game.dataset.mode = 'play';
    play.hidden = false;
    panel.hidden = true;
    $('[data-cr=menu]').hidden = false;
    arrive();
  }
  function answer(side) {
    if (!playing || travelling || done(run) || modal) return;
    const l = route(),
      from = l.steps[run.index];
    run = choosePassage(l, continueJourney(run), side);
    if (done(run)) {
      data.stats[run.level] = recordResult(data.stats[run.level], l, run);
      const step = 'creatinine-' + run.level;
      if (run.phase === 'won' && !record.done.includes(step)) record.done.push(step);
    }
    const correct = run.phase === 'won' || run.phase === 'arrival',
      to = l.steps[run.index];
    // Keep an incorrect answer visible until the learner makes a new choice.
    if (run.phase === 'arrival') run = continueJourney(run);
    void persist();
    if (!correct || fallback || still()) return arrive();
    travelling = true;
    choices.replaceChildren();
    feedback.hidden = true;
    $('[data-question]').textContent = '';
    skip.hidden = false;
    updateScore();
    focus(skip);
    if (to.blood) {
      if (!blood.travel(side, true, arrive)) arrive();
    } else {
      blood.pause(true);
      world.travel(from.id, run.phase === 'won' ? 'toilet' : to.id, () => {
        if (run.phase === 'won') delayed = setTimeout(arrive, 920);
        else arrive();
      });
    }
  }
  function openMenu(replace = false) {
    modal = replace ? 'replace' : 'pause';
    blood?.pause(true);
    world?.pause(true);
    audio.locate(null, false);
    dialog.innerHTML = replace
      ? `
      <h2 id="cr-dialog-title">Start forfra?</h2>
      <p>Du erstatter det gemte spil på ${route().name.toLowerCase()}. Gennemførte niveauer bliver gemt.</p>
      <div class="cr-buttons"><button data-cr="cancel" class="cr-primary">Behold spillet</button>
        <button class="cr-secondary" data-cr="replace">Start forfra</button></div>`
      : `
      <h2 id="cr-dialog-title">Pause</h2>
      <p>${stamp()}</p>
      <button class="cr-primary" data-cr="cancel">${icon('play')} Fortsæt rejsen</button>
      <button class="cr-secondary" data-cr="center">Centrér kamera</button>
      <button class="cr-secondary" data-cr="levels">Vælg sværhedsgrad</button>
      <label class="cr-quick"><input type="checkbox" data-quick ${still() ? 'checked' : ''} ${motion.matches ? 'disabled' : ''}> Gå direkte til næste valg</label>
      <details><summary>Om spillet</summary><p>Træk eller brug W, A, S og D for at kigge rundt. Dobbelttryk eller brug Home for at centrere. Vælg næste stop med mus, touch eller piletaster og Enter. Ved to fejl starter du forfra. Dine fremskridt gemmes på enheden.</p>
      <p>Modellen skifter målestok. Det forstørrede molekyle følger én mulig rute. Det meste kreatinin i urinen kommer fra filtration. En mindre del udskilles ved sekretion i den proksimale tubulus.</p><p>Hjerteslag og vejrtrækning er simuleret. Lydindstillingen deles med Blodcellens rejse.</p></details>`;
    dialog.showModal();
  }
  function closeMenu(resume) {
    dialog.close();
    modal = null;
    if (!playing || !resume) return;
    if (travelling && (still() || currentId === 'toilet')) return arrive();
    if (!fallback) world.pause(false);
    blood?.pause(fallback || still() || !bloodStops[currentId]);
    audio.locate(soundLocation, !!soundLocation);
  }
  function click(event) {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.hasAttribute('data-passage')) return answer(Number(button.dataset.passage));
    switch (button.dataset.cr) {
      case 'center':
        blood?.center();
        closeMenu(true);
        break;
      case 'sound':
        audio.update({ enabled: !audio.settings.enabled });
        void audio.activate();
        soundButton();
        break;
      case 'start':
        if (run && !done(run)) openMenu(true);
        else void start(selected);
        break;
      case 'resume':
        void start();
        break;
      case 'again':
        void start(selected);
        break;
      case 'next':
        void start(Object.keys(levels)[Object.keys(levels).indexOf(run.level) + 1]);
        break;
      case 'menu':
        openMenu();
        break;
      case 'replace':
        closeMenu(false);
        void start(selected);
        break;
      case 'cancel':
        closeMenu(true);
        break;
      case 'levels':
        closeMenu(false);
        menu();
        break;
      case 'skip':
        if (travelling) {
          clearTimeout(delayed);
          arrive();
        }
        break;
      case 'retry':
        void persist(true);
        break;
    }
  }
  function key(event) {
    if (!playing || modal || !ready || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      openMenu();
      return;
    }
    const i = ['ArrowLeft', 'ArrowRight'].indexOf(event.key);
    if (i >= 0 && !travelling) {
      event.preventDefault();
      focus(choices.children[i]);
    }
  }
  function change(event) {
    if (event.target.name === 'cr-level') {
      selected = event.target.value;
      levelInfo();
    } else if (event.target.hasAttribute('data-quick')) quick = event.target.checked;
  }
  function useMap() {
    if (disposed) return;
    fallback = true;
    game.classList.add('cr-fallback');
    blood?.pause(true);
    world?.pause(true);
    if (playing && ready) arrive();
  }
  dialog.oncancel = (e) => {
    e.preventDefault();
    closeMenu(true);
  };
  root.addEventListener('click', click);
  root.addEventListener('change', change);
  document.addEventListener('keydown', key);
  menu();
  const loading = (async () => {
    try {
      blood = await createBloodWorld(worldCanvas, {
        beforeRender: (...args) => world?.inBlood(...args),
        onLook: () => world?.wake(),
        clock: audio.now,
        onError: useMap,
        onFrame: (f) => {
          if (f.location) location(f.location);
        },
      });
      if (disposed) {
        blood.dispose();
        return;
      }
      world = createCreatinineWorld(worldCanvas, blood, {
        motion,
        onLocation: location,
        onProgress,
      });
    } catch {
      useMap();
    }
    ready = true;
  })();
  if (resumeSaved && run && !done(run)) void start();
  return () => {
    disposed = true;
    clearTimeout(delayed);
    root.removeEventListener('click', click);
    root.removeEventListener('change', change);
    document.removeEventListener('keydown', key);
    world?.dispose();
    blood?.dispose();
    audio.dispose();
    unlock();
  };
}
