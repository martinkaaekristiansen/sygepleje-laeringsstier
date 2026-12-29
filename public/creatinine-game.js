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
import { bodySilhouette, routeButtons } from './journey-ui.js';
import { JOURNEY_GUIDE } from './journey-guide.js';
import { createCreatinineWorld } from './creatinine-world.js';
import { esc } from './ui.js';

const icons = {
  back: '<path d="m15 5-7 7 7 7"/>',
  play: '<path fill="currentColor" d="M7 4v16l13-8z"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  silent: '<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  skip: '<path d="M5 5v14l10-7zm13 0v14"/>',
  heart: '<path fill="currentColor" d="M12 20 4 12C-2 5 7 0 12 7c5-7 14-2 8 5Z"/>',
  reset: '<path d="M4 6v5h5M4 11a8 8 0 1 1 2 7"/>',
};
const icon = (id) =>
  `<svg viewBox="0 0 24 24" height="22" width="22" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${icons[id]}</svg>`;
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
function map(id) {
  const pos = JOURNEY_GUIDE[id] || { x: 48, y: 84 };
  const [x, y] = {
    renal: [54, 83],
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
  root.innerHTML = `<section class="creatinine-game" aria-label="Kreatininets rejse">
    <div class="cr-scenery" aria-hidden="true">
      <canvas class="cr-blood"></canvas><canvas class="cr-world"></canvas>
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
    bloodCanvas = $('.cr-blood'),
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
    panel.innerHTML = `<div class="cr-intro">
      <div class="cr-kicker">2. semester · Anatomi og fysiologi</div>
      <h1 tabindex="-1">Kreatininets <em>rejse</em></h1>
      <p>Følg ét molekyle fra en muskel i armen gennem nyren og hele vejen til toilettet.</p>
      <fieldset><legend>Vælg sværhedsgrad</legend>
        <div class="cr-levels">${Object.values(levels)
          .map(
            (l, i) => `<label>
          <input type="radio" name="cr-level" value="${l.id}" ${l.id === selected ? 'checked' : ''}>
          <span><svg width="20" height="19" viewBox="0 0 20 19" fill="currentColor" aria-hidden="true">${[0, 1, 2].map((j) => `<rect x="${1 + j * 6}" y="${11 - j * 4}" width="4" height="${6 + j * 4}" rx="1" opacity="${j <= i ? 1 : 0.32}"/>`).join('')}</svg>
          ${l.name}${data.stats[l.id]?.completed ? ' ✓' : ''}</span></label>`,
          )
          .join('')}</div>
        <p class="cr-level-info" aria-live="polite"></p>
      </fieldset>
      <div class="cr-buttons">
        ${ongoing ? `<button class="cr-primary" data-cr="resume">${icon('play')} Fortsæt ${stamp()}</button>` : ''}
        <button class="${ongoing ? 'cr-secondary' : 'cr-primary'}" data-cr="start">${icon(ongoing ? 'reset' : 'play')}${ongoing ? 'Start forfra' : 'Start rejsen'}</button>
      </div>
      <p class="cr-hint">To valg ad gangen · To liv</p></div>`;
    levelInfo();
    focus($('.cr-intro h1'));
  }
  function levelInfo() {
    const l = levels[selected];
    $('.cr-level-info').textContent = l.description + ' · ' + l.choices.length + ' valg';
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
    lives.innerHTML = [1, 2]
      .map((i) => `<span class="${i > run.lives ? 'cr-empty' : ''}">${icon('heart')}</span>`)
      .join('');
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
      <button class="cr-secondary" data-cr="levels">Vælg sværhedsgrad</button>
      <label class="cr-quick"><input type="checkbox" data-quick ${still() ? 'checked' : ''} ${motion.matches ? 'disabled' : ''}> Gå direkte til næste valg</label>
      <details><summary>Om spillet</summary><p>Vælg næste stop med mus, touch eller piletaster og Enter. Ved to fejl starter du forfra. Dine fremskridt gemmes på enheden.</p>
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
      world = createCreatinineWorld(worldCanvas, { motion, onError: useMap, onLocation: location });
      blood = await createBloodWorld(bloodCanvas, {
        quality: world.software ? 'low' : 'auto',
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
    blood?.dispose();
    world?.dispose();
    audio.dispose();
    unlock();
  };
}
