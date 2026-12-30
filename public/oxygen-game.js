import {
  OXYGEN_LEVELS,
  LEARNING,
  oxygenRoute,
  oxygenQuestion,
  anatomicalName,
} from './oxygen-data.js';
import {
  newOxygenRun,
  observations,
  newOxygenProgress,
  answerOxygen,
  advanceOxygen,
  retryOxygen,
  OXYGEN_ASSESSMENT,
} from './oxygen-engine.js';
import {
  routeButtons,
  gameToolbar,
  settingsDrawer,
  statusBar,
  icon,
  journeyIntro,
  journeyStart,
  toggleIcon,
  bodySilhouette,
} from './journey-ui.js';
import { lockGameViewport } from './blood-viewport.js';
import { createCheckpointSaver, CHECKPOINT_INTERVAL } from './digestion-save.js';
import { createExamController } from './digestion-exam-controller.js';
import { createOxygenAudio } from './oxygen-audio.js';
import { shuffled } from './digestion-engine.js';
import { esc } from './ui.js';
// Time windows mirror the eased six-segment molecular path in oxygen-world.
const barrierNotes = [
  [
    'Alveoleluft',
    'Molekyler bevæger sig tilfældigt begge veje. Flere O₂ passerer ind i blodet end ud. Det kræver ingen ATP.',
  ],
  ['Alveoleepitel', 'O₂ passerer en flad type I-celle.'],
  ['Basalmembraner', 'Ofte sammenvoksede, med minimalt mellemvæv.'],
  ['Kapillærendotel', 'Ét cellelag før blodets plasma.'],
  [
    'Plasma → erytrocyt',
    'O₂ opløses i plasma. Vi følger ét molekyle gennem den røde blodcelles membran.',
  ],
];
function crossingStep(run) {
  const u = run.age / run.duration;
  const f = u * u * (3 - 2 * u);
  return f < 0.25 ? 0 : f < 0.417 ? 1 : f < 0.583 ? 2 : f < 0.75 ? 3 : 4;
}
function chapter(stage) {
  if (stage.expiration) return 'Udånding';
  if (stage.id === 'hb-binding') return 'Molekyle';
  if (['oxygen-diffusion', 'co2-diffusion', 'bicarbonate-return', 'alveolus'].includes(stage.id))
    return 'Gasudveksling';
  if (stage.blood) return stage.oxygen === 'low' ? 'Til lungerne' : 'Kredsløb';
  if (stage.region === 'arm') return 'Stofskifte';
  return 'Indånding';
}
export function mountOxygen(
  root,
  {
    record,
    initialLevel = 'easy',
    resumeSaved = false,
    save = async () => true,
    onLevel = () => {},
  },
) {
  const data = (record.oxygenJourney ??= newOxygenProgress());
  let run = data.active,
    selected = Object.hasOwn(OXYGEN_LEVELS, initialLevel) ? initialLevel : 'easy',
    world = null,
    disposed = false,
    playing = false,
    resumeAudioPending = resumeSaved,
    userPaused = false,
    drawer = false,
    loading = false,
    suspended = false,
    examActive = false,
    feedback = '',
    options = [],
    lastUI = '',
    viewSaveTimer,
    preparing = 0;
  const unlock = lockGameViewport(root),
    $ = (selector) => root.querySelector(selector);
  root.innerHTML = `<section class="oxygen-game blood3d journey-game"><canvas tabindex="0" aria-label="Iltens rejse i 3D. Træk eller swipe for at kigge. Brug svarenes knapper til at vælge."></canvas><div class="cr-shade" aria-hidden="true"></div>${gameToolbar(
    {
      back: `<a class="cr-back back" aria-label="Tilbage til læringsstier" href="#/">${icon('back')} Læringsstier</a>`,
      sound: `<button data-oxygen="pause" hidden aria-pressed="false">Pause</button><button data-oxygen="sound" aria-pressed="false">${icon('silent')}</button>`,
      settings: `<button data-oxygen="settings" aria-label="Spilindstillinger" aria-controls="oxygen-settings" aria-expanded="false">${icon('sliders')}</button>`,
      menu: `<button data-oxygen="menu" aria-label="Vælg niveau">${icon('menu')}</button>`,
    },
  )}<div class="cr-play"><div class="cr-status">
      <div class="journey-score blood3d-bottom"></div>
      <div class="cr-location"><div><div class="digest-hud"></div>
      <div class="digest-learning" hidden></div></div>
      <aside class="cr-map digest-map" data-oxygen-map></aside></div>
      </div>
      <div class="digest-panel cr-answers"></div></div><button hidden class="oxygen-repeat" data-oxygen="repeat">↻ Se igen</button><p class="digest-save" role="status"></p><div class="oxygen-announcement" hidden aria-live="polite"></div>${settingsDrawer('oxygen-settings', `<button data-oxygen="settings-close" class="secondary">Luk indstillinger</button><label><input type="checkbox" data-oxygen-setting="sound"> Lyd</label><label>Lydstyrke<input type="range" min="0" max="1" step=".05" data-oxygen-setting="volume"></label><p data-oxygen-audio-status>Lyd starter efter dit klik.</p><label>Grafik<select data-oxygen-setting="quality"><option value="auto">Automatisk</option><option value="high">Høj</option><option value="low">Lav belastning</option></select></label><label><input type="checkbox" data-oxygen-setting="motion"> Rolig baggrundsbevægelse</label><button data-oxygen="center">Centrér kamera</button><p>Træk for at kigge rundt. Hold fingeren stille for at standse rejsen. Slip for at følge ruten igen. Dobbelttryk eller brug Home for at centrere. Du kan også kigge med W, A, S og D.</p><p>Forstørret undervisningsmodel. Luftvej, celle og molekyler vises ikke i én fælles biologisk målestok.</p>`)}<p class="oxygen-loading" role="status" hidden>Klargør næste afsnit…</p></section>`;
  $('#oxygen-settings').classList.add('digest-settings');
  const panel = $('.digest-panel'),
    info = $('.digest-learning'),
    hud = $('.digest-hud'),
    canvas = $('canvas'),
    map = $('.digest-map');
  const audio = createOxygenAudio({
    time: () => run?.worldTime || 0,
    onStatus: (s) => {
      $('[data-oxygen-audio-status]').textContent = s;
      canvas.dataset.oxygenAudio = JSON.stringify(audio.snapshot());
    },
  });
  function settingsUI() {
    for (const [key, value] of Object.entries(data.settings)) {
      const el = $('[data-oxygen-setting=' + key + ']');
      if (!el) continue;
      if (el.type === 'checkbox') el.checked = key === 'motion' ? !value : value;
      else el.value = value;
    }
    toggleIcon($('[data-oxygen=sound]'), data.settings.sound);
    audio.configure(data.settings);
    world?.settings(data.settings);
  }
  function measure() {
    if (disposed) return;
    $('.journey-score').hidden = !playing || examActive;
    map.hidden = !playing || examActive;
  }
  const observer = new ResizeObserver(measure);
  for (const el of [$('.blood-game-bar'), hud, info, panel, root]) observer.observe(el);
  const checkpoint = createCheckpointSaver({
    capture() {
      if (run && playing) data.active = run;
    },
    save: () => save(),
    onResult: (ok) => {
      if (!disposed)
        $('.digest-save').textContent = ok ? '' : 'Kunne ikke gemme – prøv igen før du lukker.';
    },
  });
  function store() {
    return checkpoint.request();
  }
  const obscured = () => document.hidden && !root.querySelector('.journey-game[data-vr="active"]');
  function held() {
    return !playing || userPaused || drawer || obscured() || loading || suspended || examActive;
  }
  function sync() {
    const hold = held();
    world?.pause(hold);
    audio.pause(hold);
    panel.inert = playing && (userPaused || drawer || obscured() || loading || suspended);
    canvas.inert = hold;
    $('[data-oxygen=pause]').hidden = !playing || examActive;
    toggleIcon($('[data-oxygen=pause]'), userPaused, 'pause');
    $('[data-oxygen=pause]').setAttribute('aria-pressed', String(userPaused));
  }
  function setDrawer(open) {
    drawer = open;
    $('#oxygen-settings').hidden = !open;
    $('[data-oxygen=settings]').setAttribute('aria-expanded', String(open));
    sync();
    measure();
  }
  function focusQuestion() {
    panel.scrollTop = 0;
    const heading = panel.querySelector('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  function learning(stage) {
    if (feedback) return { title: 'Prøv igen', text: feedback, error: true };
    if (run.phase === 'animation' && run.mode === 'oxygen-diffusion') {
      const [title, text] = barrierNotes[crossingStep(run)];
      return { title, text };
    }
    if (run.phase === 'observe') return { text: observations[stage.id] };
    if (run.phase === 'question')
      return {
        text:
          stage.id === 'oxygen-diffusion'
            ? 'Iltens partialtryk i hvile ved havniveau (kPa)'
            : stage.id === 'nose'
              ? observations.nose
              : stage.id === 'pcap-oxygen'
                ? observations['pcap-oxygen']
                : '',
      };
    if (run.phase !== 'animation') return {};
    if (run.mode === 'mucociliary')
      return {
        text:
          run.age / run.duration > 0.53
            ? 'Bakterien sidder fast i slim, som cilierne flytter op mod svælget.'
            : 'Bruskringene holder luftrøret åbent. Se efter den turkise bakterie langs væggen.',
      };
    const captions = {
      'mucus-highlight': 'Slimen bevæger sig modsat indåndingsluften.',
      'hb-binding':
        'Hæmoglobin kan binde op til fire O₂. Bindingen til jern er reversibel, så ilten kan frigives igen.',
      'tissue-oxygen': LEARNING.tissue,
      metabolism: 'Mitokondrierne bruger ilt, når cellen danner ATP fra næringsstoffer.',
      'tissue-carbon': 'CO₂ diffunderer fra muskelcellen til blodet, hvor CO₂-trykket er lavere.',
      bicarbonate:
        'I røde blodceller omdannes det meste CO₂ til hydrogencarbonat (HCO₃⁻), som føres videre i plasma.',
      'bicarbonate-return': stage.note,
      'co2-diffusion': LEARNING.carbonDiffusion,
      expiration: stage.note,
      exhalation: 'Mellemgulvet slapper af og bevæger sig opad. Luften strømmer ud.',
    };
    return { text: captions[run.mode] };
  }
  function renderInfo(stage) {
    if (examActive) return;
    const point = learning(stage);
    info.hidden = !point.text || run.phase === 'retry';
    if (info.hidden) {
      info.replaceChildren();
      return;
    }
    data.learningCurrent = {
      key: stage.id,
      title: point.title || anatomicalName(stage, run.level),
      short: point.text,
      detail: point.text,
    };
    info.innerHTML = `<div>${point.title ? `<strong class="digest-point-title">${esc(point.title)}</strong>` : ''}<span class="digest-explanation">${esc(point.text)}</span></div>`;
    if (stage.id === 'oxygen-diffusion' && !point.error && run.phase === 'question')
      info.lastElementChild.insertAdjacentHTML(
        'beforeend',
        '<div class="oxygen-gradient"><span>Alveole ≈ 13,3</span><span>Venøst blod ≈ 5,3</span></div>',
      );
    info.scrollTop = 0;
    info.classList.toggle('oxygen-feedback', !!point.error);
  }
  function renderHUD(stage) {
    hud.hidden = !playing || examActive;
    const route = oxygenRoute(run),
      n = run.visited.length;
    const gas =
      run.gas === 'oxygen'
        ? run.oxygenUsed
          ? ''
          : 'O₂'
        : run.gas === 'bicarbonate'
          ? 'HCO₃⁻'
          : 'CO₂';
    const location =
      run.guidedRoute && run.phase === 'question'
        ? {
            'hb-binding': 'I den røde blodcelle',
            mucus: 'Luftrørets deling',
            trachea: 'De nedre luftveje',
            out_entry: 'Tilbage til luften',
            out_larynx: run.level === 'hard' ? 'Ved stemmelæberne' : null,
            out_pharynx: 'De øvre luftveje',
            out_sac: 'Gasudveksling',
            mainbronchus:
              run.level === 'easy'
                ? 'Luftrørets deling'
                : run.side === 'left'
                  ? 'Venstre hovedbronkie'
                  : 'Højre hovedbronkie',
          }[stage.id]
        : null;
    hud.innerHTML = `<div class="cr-kicker">${esc([chapter(stage), gas].filter(Boolean).join(' · '))}</div><h1>${esc(location || anatomicalName(stage, run.level))}</h1>`;
    $('.journey-score').innerHTML = statusBar(
      OXYGEN_LEVELS[run.level].name,
      n,
      route.length,
      run.lives,
    );
    const region = stage.region,
      x =
        region === 'arm'
          ? 24
          : region === 'heart'
            ? 59
            : region === 'lung'
              ? run.side === 'right'
                ? 44
                : 76
              : 60,
      y =
        region === 'arm'
          ? 78
          : region === 'heart'
            ? 63
            : region === 'lung'
              ? 53
              : region === 'neck'
                ? 34
                : region === 'chest'
                  ? 45
                  : 18;
    map.innerHTML = `<svg viewBox="0 0 120 170" role="img" aria-label="${esc(stage.da)}">${bodySilhouette}<path d="M56 46Q42 47 42 65V74Q54 73 56 65ZM64 46Q78 47 78 65V74Q66 73 64 65Z" fill="#95bcc0"/><path d="M60 28V46L47 56M60 46L74 56" fill="none" stroke="#e1f3ea" stroke-width="2"/><path d="M61 63Q51 56 56 69L65 77Q78 62 68 61Z" fill="#fa857b"/><circle cx="${x}" cy="${y}" r="8" fill="#ffce71" stroke="#fff5d9" stroke-width="2"/></svg>`;
  }
  function draw() {
    if (!run || !playing || examActive) return;
    const stage = oxygenRoute(run)[run.index];
    renderHUD(stage);
    renderInfo(stage);
    const announcement = $('.oxygen-announcement');
    announcement.hidden = !(run.phase === 'animation' && run.mode === 'perspective');
    if (!announcement.hidden)
      announcement.innerHTML = `<h2>Nu følger du CO₂</h2><p>Cellen har brugt ilten. Du følger nu et nyt molekyle, der dannes ved nedbrydning af næringsstoffer. O₂ bliver ikke direkte til CO₂.</p>`;
    panel.className = 'digest-panel cr-answers digest-compact';
    panel.dataset.stage = stage.id;
    const repeat = $('.oxygen-repeat');
    repeat.hidden = !(
      run.phase === 'animation' &&
      ['oxygen-diffusion', 'hb-binding', 'tissue-oxygen', 'co2-diffusion'].includes(run.mode)
    );
    panel.hidden = !['question', 'retry'].includes(run.phase);
    if (run.phase === 'question') {
      const q = oxygenQuestion(run);
      options = shuffled(q.options);
      panel.innerHTML = `<h2>${esc(q.prompt)}</h2><div class="digest-choices cr-options">${options.length === 2 ? routeButtons(options, 'data-oxygen-choice') : options.map((o, i) => `<button data-oxygen-choice="${i}">${esc(o.label)}</button>`).join('')}</div>`;
      focusQuestion();
    }
    if (run.phase === 'retry')
      panel.innerHTML =
        '<h2>To liv brugt – prøv vejvalget igen</h2><p>Din gennemførte rejse og dine point bevares.</p><button data-oxygen="retry">Prøv denne udfordring igen</button>';
    canvas.dataset.oxygenPhase = run.phase;
    audio.locate(stage);
    sync();
    measure();
  }
  const exam = createExamController({
    data,
    panel,
    assessment: OXYGEN_ASSESSMENT,
    menuLabel: 'Til niveauer og resultater',
    prepare() {
      examActive = true;
      feedback = '';
      // Resuming an exam directly from the menu must leave its centred
      // transform behind, including on narrow screens.
      panel.className = 'digest-panel cr-answers';
      panel.hidden = false;
      hud.hidden = true;
      $('.oxygen-announcement').hidden = true;
      sync();
    },
    learn(point) {
      data.learningCurrent = point;
      info.innerHTML = `<div><strong class="digest-point-title">${esc(point.title)}</strong><span class="digest-explanation">${esc(point.short)}</span></div>`;
    },
    information(show) {
      info.hidden = !show;
      measure();
    },
    stage: () => oxygenRoute(run || newOxygenRun(selected))[run?.index || 0].id,
    store: async () => {
      if (
        run?.phase === 'exam' &&
        !data.assessmentDraft &&
        data.assessments?.[run.level]?.length &&
        data.assessments[run.level].at(-1).date !== run.examBaselineDate
      ) {
        run.phase = 'won';
        const stats = data.stats[run.level];
        stats.completed = true;
        stats.best = Math.max(
          stats.best,
          Math.round((100 * run.points) / (run.points + run.errors || 1)),
        );
        stats.last = {
          date: new Date().toISOString(),
          points: run.points,
          errors: run.errors,
          examCorrect: data.assessments[run.level].at(-1).correct,
        };
        record.done ??= [];
        const id = 'oxygen-' + run.level;
        if (!record.done.includes(id)) record.done.push(id);
      }
      return store();
    },
    focusQuestion,
  });
  async function changePhase() {
    const token = ++preparing;
    loading = true;
    sync();
    // Signal preparation immediately. Only the visual notice is delayed.
    $('.oxygen-loading').hidden = false;
    try {
      await world?.prepare(run);
      if (disposed || token !== preparing) return;
      world?.settings(data.settings);
      if (run.phase === 'exam') {
        run.examBaselineDate ??= data.assessments?.[run.level]?.at(-1)?.date || null;
        examActive = true;
        exam.start(run.level);
        renderHUD(oxygenRoute(run).at(-1));
      } else draw();
      await store();
    } catch (e) {
      showError(e);
    } finally {
      if (token === preparing && !disposed) {
        loading = false;
        $('.oxygen-loading').hidden = true;
        sync();
      }
    }
  }
  function step(dt) {
    if (held() || !run) return;
    const before = [run.index, run.phase, run.mode].join(':');
    advanceOxygen(run, dt);
    if (before !== [run.index, run.phase, run.mode].join(':')) {
      feedback = '';
      void changePhase();
      return;
    }
    const key =
      run.index +
      ':' +
      run.phase +
      ':' +
      (run.mode === 'oxygen-diffusion' && run.phase === 'animation'
        ? crossingStep(run)
        : run.mode === 'mucociliary' && run.age / run.duration > 0.53);
    if (key !== lastUI) {
      lastUI = key;
      if (run.phase === 'animation' && ['mucociliary', 'oxygen-diffusion'].includes(run.mode))
        renderInfo(oxygenRoute(run)[run.index]);
    }
  }
  function showError(error) {
    if (disposed) return;
    loading = false;
    playing = false;
    sync();
    panel.hidden = false;
    panel.inert = false;
    panel.className = 'digest-panel digest-result';
    panel.innerHTML = `<h2>3D kunne ikke vises</h2><p>${esc(error.message || String(error))}</p><p>Din gemte rejse bevares. Prøv at genindlæse eller åbne i en browser med WebGL 2.</p><button data-oxygen="reload">Genindlæs</button>`;
  }
  function menu() {
    $('.oxygen-repeat').hidden = true;
    playing = false;
    examActive = false;
    userPaused = false;
    feedback = '';
    setDrawer(false);
    hud.hidden = true;
    info.hidden = true;
    map.hidden = true;
    $('.oxygen-announcement').hidden = true;
    panel.hidden = false;
    panel.inert = false;
    panel.className = 'digest-panel oxygen-menu cr-panel';
    const extra = `${data.assessmentDraft ? '<button data-oxygen="exam-resume">Fortsæt gemt sluttest</button>' : ''}${Object.entries(
      data.assessments || {},
    )
      .filter(([, a]) => a.length)
      .map(
        ([id, a]) =>
          `<p>${esc(OXYGEN_LEVELS[id].name)} · Seneste sluttest ${a.at(-1).correct}/5</p><button data-oxygen-exam="${id}">Tag en ny sluttest · ${esc(OXYGEN_LEVELS[id].name)}</button>${a.at(-1).answers.some((i) => i !== 0) ? `<button data-review-character="${id}">Repetér fejl · ${esc(OXYGEN_LEVELS[id].name)}</button>` : ''}`,
      )
      .join('')}`;
    panel.innerHTML = journeyIntro({
      game: 'oxygen',
      title: 'Iltens',
      highlight: 'rejse',
      intro: 'Følg O₂ til en muskelcelle og et nyt CO₂-molekyle tilbage til luften.',
      selected,
      options: Object.values(OXYGEN_LEVELS).map((l) => ({
        ...l,
        completed: data.stats[l.id]?.completed,
      })),
      extra: extra ? '<div class="journey-extras">' + extra + '</div>' : '',
      hint: 'Træk for at kigge rundt · To liv',
      actions: journeyStart(
        'oxygen',
        data.active && data.active.phase !== 'won' && 'Fortsæt gemt rejse',
      ),
    });
    if (world) {
      const preview = newOxygenRun(selected);
      preview.motion = data.settings.motion;
      world.setRun(preview);
      void world.prepare(preview);
    }
    for (const b of panel.querySelectorAll('[data-oxygen=start],[data-oxygen=resume]'))
      b.disabled = loading || !world;
    sync();
    measure();
  }
  async function start(resume = false, unlockSound = true) {
    if (!world || loading) return;
    if (!resume && data.active && data.active.phase !== 'won') {
      panel.className = 'digest-panel digest-result';
      panel.innerHTML =
        '<h2>Start et nyt forsøg?</h2><p>Din igangværende rejse erstattes. Gennemførte niveauer og sluttests bevares.</p><button data-oxygen="confirm-start">Start forfra</button><button data-oxygen="cancel-start">Behold min gemte rejse</button>';
      return;
    }
    if (!resume) {
      run = newOxygenRun(selected);
      data.active = run;
      const stats = (data.stats[selected] ??= { completed: false, attempts: 0, best: 0 });
      stats.attempts++;
    } else {
      run = data.active;
      selected = run.level;
    }
    run.motion = data.settings.motion;
    playing = true;
    userPaused = false;
    examActive = false;
    feedback = '';
    onLevel(run.level);
    world.setRun(run);
    if (unlockSound && data.settings.sound) void audio.unlock();
    await changePhase();
  }
  const click = async (e) => {
    const b = e.target.closest('button');
    if (!b || disposed) return;
    if (resumeAudioPending && playing && data.settings.sound) {
      resumeAudioPending = false;
      void audio.unlock();
    }
    if (b.dataset.oxygenLevel) {
      selected = b.dataset.oxygenLevel;
      onLevel(selected);
      menu();
      return;
    }
    if (b.dataset.oxygenChoice !== undefined) {
      if (held() || run.phase !== 'question') return;
      const selectedOption = options[Number(b.dataset.oxygenChoice)];
      if (!selectedOption) return;
      const result = answerOxygen(run, selectedOption.key);
      if (!result.accepted) return;
      if (result.correct) {
        feedback = '';
        audio.effect();
        await changePhase();
      } else {
        feedback = result.why;
        draw();
        await store();
      }
      return;
    }
    if (b.dataset.examAnswer !== undefined) {
      await exam.answer(Number(b.dataset.examAnswer));
      measure();
      return;
    }
    if (b.dataset.reviewCharacter) {
      examActive = true;
      playing = true;
      exam.review(b.dataset.reviewCharacter);
      measure();
      return;
    }
    if (b.dataset.oxygenExam) {
      selected = b.dataset.oxygenExam;
      playing = true;
      examActive = true;
      exam.start(selected, true);
      measure();
      return;
    }
    if (b.dataset.digest) {
      if (b.dataset.digest === 'exam-next') exam.next();
      if (b.dataset.digest === 'exam') exam.start(selected, true);
      if (b.dataset.digest === 'menu') menu();
      measure();
      return;
    }
    switch (b.dataset.oxygen) {
      case 'start':
        await start();
        break;
      case 'confirm-start':
        data.active = null;
        await start();
        break;
      case 'cancel-start':
        menu();
        break;
      case 'resume':
        await start(true);
        break;
      case 'retry':
        if (retryOxygen(run)) {
          feedback = '';
          draw();
          await store();
        }
        break;
      case 'menu':
        await store();
        menu();
        break;
      case 'settings':
        setDrawer(true);
        break;
      case 'settings-close':
        setDrawer(false);
        break;
      case 'pause':
        userPaused = !userPaused;
        sync();
        await store();
        break;
      case 'repeat':
        if (!held() && run.phase === 'animation' && !b.hidden) {
          run.age = 0;
          world.center();
          renderInfo(oxygenRoute(run)[run.index]);
          await store();
        }
        break;
      case 'center':
        world?.center();
        break;
      case 'sound':
        data.settings.sound = !data.settings.sound;
        settingsUI();
        if (data.settings.sound) void audio.unlock();
        await store();
        break;
      case 'exam-resume':
        playing = true;
        examActive = true;
        exam.start(data.assessmentDraft.character);
        measure();
        break;
      case 'reload':
        location.reload();
        break;
    }
  };
  const change = (e) => {
    const key = e.target.dataset.oxygenSetting;
    if (!key) return;
    data.settings[key] =
      e.target.type === 'checkbox'
        ? key === 'motion'
          ? !e.target.checked
          : e.target.checked
        : key === 'volume'
          ? Number(e.target.value)
          : e.target.value;
    settingsUI();
    if (key === 'sound' && data.settings.sound) void audio.unlock();
    void store();
  };
  const keydown = (e) => {
    if (e.target.matches('input,select,textarea') || drawer || userPaused || !playing) return;
    if (e.target === canvas && e.key === 'Home') {
      e.preventDefault();
      world?.center();
      return;
    }
    if (
      e.target === canvas &&
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
    ) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') run.yaw = Math.min(Math.PI, run.yaw + 0.12);
      if (e.key === 'ArrowRight') run.yaw = Math.max(-Math.PI, run.yaw - 0.12);
      if (e.key === 'ArrowUp') run.pitch = Math.min(1.25, run.pitch + 0.12);
      if (e.key === 'ArrowDown') run.pitch = Math.max(-1.25, run.pitch - 0.12);
      world?.lookChanged();
      return;
    }
    const buttons = [...panel.querySelectorAll('[data-oxygen-choice]')];
    if (!buttons.length) return;
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const i = Math.max(0, buttons.indexOf(document.activeElement));
      buttons[(i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length].focus();
    }
  };
  const visibility = () => {
      sync();
      if (document.hidden) void store();
    },
    pagehide = () => {
      suspended = true;
      sync();
      void store();
    },
    pageshow = () => {
      suspended = false;
      sync();
    };
  root.addEventListener('click', click);
  root.addEventListener('change', change);
  root.addEventListener('input', (e) => {
    if (e.target.matches('[data-oxygen-setting=volume]')) change(e);
  });
  root.addEventListener('keydown', keydown);
  document.addEventListener('visibilitychange', visibility);
  root.addEventListener('journey-view-change', visibility);
  window.addEventListener('pagehide', pagehide);
  window.addEventListener('pageshow', pageshow);
  const timer = setInterval(() => {
    if (playing && !held()) void store();
  }, CHECKPOINT_INTERVAL);
  settingsUI();
  menu();
  void import('./oxygen-world.js')
    .then(async ({ createOxygenWorld }) => {
      if (disposed) return;
      loading = true;
      $('.oxygen-loading').hidden = false;
      world = createOxygenWorld(canvas, {
        onStep: step,
        onError: showError,
        onLook: () => {
          clearTimeout(viewSaveTimer);
          viewSaveTimer = setTimeout(() => {
            if (playing) void store();
          }, 500);
        },
      });
      await world.ready;
      if (disposed) return;
      loading = false;
      $('.oxygen-loading').hidden = true;
      settingsUI();
      if (resumeSaved && data.active && data.active.phase !== 'won') await start(true, false);
      else menu();
    })
    .catch(showError);
  return () => {
    void store();
    disposed = true;
    preparing++;
    clearInterval(timer);
    clearTimeout(viewSaveTimer);
    observer.disconnect();
    exam.dispose();
    world?.dispose();
    audio.dispose();
    root.removeEventListener('click', click);
    root.removeEventListener('change', change);
    root.removeEventListener('keydown', keydown);
    document.removeEventListener('visibilitychange', visibility);
    root.removeEventListener('journey-view-change', visibility);
    window.removeEventListener('pagehide', pagehide);
    window.removeEventListener('pageshow', pageshow);
    unlock();
  };
}
