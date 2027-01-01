import {
  available,
  check,
  clock,
  draft,
  finish,
  limit,
  medicineDrawer,
  milestones,
  scales,
  need,
  items,
  references,
  requirements,
  storage,
  resume,
  stations,
  tasks,
  vitals,
  units,
} from './stue13-engine.js';
import { drawPanel, W, H } from './stue13-panel.js';
import { createWorld } from './stue13-world.js';
import { soundscape } from './stue13-sound.js';
import { radioHint } from './stue13-radio.js';
const icons = {
  back: 'M20 12H4m7-7-7 7 7 7',
  start: 'M4 12h16m-7-7 7 7-7 7',
  restart: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  pause: 'M8 5v14m8-14v14',
  play: 'M7 4v16l13-8z',
  radio:
    'M3 8l15-6M5 8h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3zM11 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0M15 13h4m-4 4h2',
  hint: 'M9 17c0-4-4-3-4-9a7 7 0 0 1 14 0c0 6-4 5-4 9zM10 21h4',
  notes: 'M8 5H5v16h14V5h-3M9 3h6v4H9zM9 12h6m-6 4h4',
  volume: 'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m-5 0 5-5',
  timer: 'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM10 2h4m-2 8v4l3 2M18 7l2-2',
  vr: 'M2 7q0-2 2-2h16q2 0 2 2v10q0 2-2 2h-4l-4-4-4 4H4q-2 0-2-2zM7 11h1m8 0h1',
};
function icon(id) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    icons[id] +
    '"/></svg>'
  );
}
function control(act, name, symbol = act) {
  return (
    '<button class="s-control" data-act="' +
    act +
    '" aria-label="' +
    name +
    '" title="' +
    name +
    '">' +
    icon(symbol) +
    '</button>'
  );
}
function xrButtons(prefix = '') {
  return ['vr', 'ar']
    .map(
      (mode) =>
        `<button data-act="${prefix}immersive-${mode}" data-mode="immersive-${mode}" hidden>${mode === 'vr' ? icon('vr') : ''}${mode.toUpperCase()}</button>`,
    )
    .join('');
}
// These displays identify a missing input, without telling the player where to look.
const faults = {
  band: [
    'Ubekræftet identitet',
    'Er det Annas prøve? Bekræft hendes navn og ID ved sengen, før du bruger prøven.',
    'PATIENT-ID   /   —',
  ],
  vial: [
    'Tom ampulholder',
    'Hent ampullen i skuffen “' +
      medicineDrawer +
      '” på den røde vogn, så terminalen kan aflæse styrken.',
    'STYRKE   /   — mg/ml',
  ],
  key: [
    'Øveskab K7',
    'Skabet er låst. Nogen har ridset en lille vogn i den røde maling under nøglehullet.',
    'K7    /    LÅST',
  ],
  tube: [
    'Tom prøveholder',
    'Annas prøve er væk fra bordet. I stativet ligger en lille mærkat.',
    'SIM-713    /    K7',
  ],
  type: [
    'Skuffe 04 er låst',
    'En dråbe er præget i låsen. Hjulene frigøres, når du har bestemt Annas blodtype.',
    'AB0    /    RhD    •    AFVENTER SVAR',
  ],
  film: [
    'Lyskasse',
    'Nødstrømmen holder pladen tændt. Der mangler en gennemsigtig folie på de to tapper.',
    'NaCl    /    0,9 %',
  ],
  win: [
    'Døren er låst',
    'Døren rykker sig ikke. Anna er stadig kritisk syg. Bliv hos hende, find årsagen, og stabilisér hende, før du kan åbne døren.',
    'NØDKALD AKTIVT    /    INTET SVAR',
  ],
  reassess: [
    'Døren er låst',
    'Du hører et klik i samtaleanlægget. Tjek først ved sengen, om Anna er stabil nok til, at du kan åbne døren.',
    'AFVENTER NY ABCDE',
  ],
};
const puzzles = [
  'drain',
  'flow',
  'dose',
  'lock',
  'type',
  'fluid',
  'seal',
  'bags',
  'win',
  'blocked',
];
export function mountRoom(root, { homeHref, record, save }) {
  let s = resume(record.stue13),
    d = draft(),
    panel = '',
    surface,
    world,
    playing = false,
    disposed = false,
    paused = false,
    locked = false,
    now = performance.now(),
    elapsed = s.time,
    station,
    pocket = s.radioFound,
    coveredPanel = '',
    lastRadio = '',
    lastProgress = -1,
    view = {},
    back,
    noticeTimer;
  const sound = soundscape(),
    radio = sound.radio,
    events = new AbortController(),
    { signal } = events;
  const find = (selector) => root.querySelector(selector);
  const has = (key) => s.done.includes(key);
  const returning = !has('win') && (s.done.length > 0 || s.time > 0);
  const timeLabel = returning
    ? s.time < limit
      ? clock(s.time) + ' tilbage'
      : 'Øvetid'
    : '13 min + fri øvetid';
  root.className = 's13';
  root.innerHTML = `
 <div class="s-intro">
  <div class="s-introbar"><a href="${homeHref}" data-home-link>${icon('back')} Læringsstier</a>${control('mute', 'Slå lyd fra', 'volume')}</div>
  <div class="s-hero">
   <div class="s-eyeline"><b></b>5. SEMESTER &nbsp; / &nbsp; ESCAPE ROOM</div>
   <h1>STUE <em>13</em><span>Kampen mod tiden</span></h1>
   <p>Kl. 02.13. Et lyn oplyser stuen. Døren går i baglås. “Der er noget galt …” hvisker Anna fra sengen.</p>
   <div class="s-actions"><button data-act="start">${has('win') ? 'Spil igen' : returning ? 'Fortsæt vagten' : 'Gå ind på stuen'}${icon('start')}</button>
   ${returning ? '<button data-act="new">' + icon('restart') + 'Start forfra</button>' : ''}
   ${xrButtons()}</div>
   <div class="s-legend">${icon('timer')} ${timeLabel} <i></i> ${returning ? s.done.length + ' af ' + milestones.length + ' trin gennemført' : 'Træk for at se dig omkring'}</div>
  </div>
  <div class="s-fine">Fiktivt spil. I praksis skal du straks tilkalde hjælp og følge lokale instrukser.</div>
  ${
    returning
      ? `<dialog class="s-startover" aria-labelledby="s-startover-title">
   <h2 id="s-startover-title">Start forfra?</h2>
   <p>Den gemte vagt erstattes. Du starter med 13 minutter, og dine fund og opgaver nulstilles.</p>
   <div class="s-actions"><button data-act="cancel" autofocus>Annuller</button>
   <button data-act="fresh-start">Start forfra</button>${xrButtons('fresh-')}</div>
  </dialog>`
      : ''
  }
 </div>
 <div class="s-play" hidden>
  <div class="s-world"></div>
  <div class="s-hud">
   <div class="s-left">${control('pause', 'Pause')}<strong>STUE <b>13</b></strong></div>
   <div class="s-time">${icon('timer')}<span></span></div>
   <div class="s-right">${control('mute', 'Slå lyd fra', 'volume')}${control('hint', 'Få et hint')}</div>
   <div class="s-bottom"><button class="s-task" data-act="turn"><small></small><span></span></button>
   <div class="s-pocket" hidden>
    <button data-act="listen" aria-label="Åbn radioen">${icon('radio')}<span>Radio</span></button>
    <button data-act="play" hidden></button>
    <i></i>
   </div>
   <button class="s-log" aria-label="Vagtlog og fund" data-act="notes">${icon('notes')}<span>Vagtlog</span><b hidden></b></button></div>
  </div>
  <div class="s-desk" hidden><div class="s-surface" role="dialog" aria-modal="true" tabindex="-1"><canvas width="${W * 2}" height="${H * 2}"></canvas><div class="s-keys"></div></div></div>
 </div><div class="s-toast" role="status" hidden></div>`;
  const host = find('.s-world'),
    desk = find('.s-desk'),
    player = find('.s-pocket'),
    instrument = find('.s-surface canvas'),
    keys = find('.s-keys');
  const markers = {};
  for (const [id, name] of Object.entries(stations)) {
    const mark = document.createElement('button');
    mark.className = 's-mark';
    mark.dataset.station = id;
    mark.hidden = true;
    mark.setAttribute('aria-label', name);
    mark.innerHTML = '<span>' + name + '</span>';
    host.append(mark);
    markers[id] = mark;
  }
  for (const kind of ['immersive-vr', 'immersive-ar']) {
    navigator.xr
      ?.isSessionSupported(kind)
      .then((ok) => {
        if (!disposed && ok)
          root
            .querySelectorAll('[data-mode="' + kind + '"]')
            .forEach((button) => (button.hidden = false));
      })
      .catch(() => {});
  }
  function toast(t) {
    clearTimeout(noticeTimer);
    const el = find('.s-toast');
    el.hidden = false;
    el.textContent = t;
    noticeTimer = setTimeout(() => {
      el.hidden = true;
    }, 4200);
  }
  function store() {
    if (!playing) return;
    record.stue13 = {
      time: s.time,
      done: [...s.done],
      items: [...s.items],
      searched: [...s.searched],
      unlocked: s.unlocked,
      reassessed: s.reassessed,
      donor: s.donor,
      radioFound: s.radioFound,
    };
    record.updatedAt = Date.now();
    if (has('win')) record.done = ['nattevagt'];
    return save();
  }
  function progress() {
    find('.s-time span').textContent = clock(s.time);
    find('.s-time').classList.toggle('urgent', limit - s.time < 120);
    const goal = s.reassessed
      ? 'TIL DØREN'
      : available(s, 'reassess')
        ? 'REVURDÉR ANNA'
        : 'NATTEVAGT';
    find('.s-task small').textContent =
      goal + '   /   ' + String(s.done.length).padStart(2, '0') + ' AF ' + milestones.length;
    find('.s-task span').textContent = !has('call')
      ? 'Aktivér akutkaldet'
      : world && !host.classList.contains('simple')
        ? 'Vend dig om  ↻'
        : 'Udforsk stuen';
    find('.s-log b').hidden = !s.items.length;
    find('.s-log b').textContent = s.items.length;
    if (host.classList.contains('simple'))
      for (const [id, b] of Object.entries(markers)) {
        b.hidden = !has('call')
          ? id !== 'call'
          : id === 'call' || (['band', 'drain'].includes(id) && !has('bed'));
      }
  }
  function tick() {
    const stamp = performance.now(),
      delta = (stamp - now) / 1000;
    now = stamp;
    if (!playing || paused || has('win') || document.hidden) return;
    if (pocket) refreshRadio();
    sound.pulse(vitals(s)[0]);
    if (!has('call')) return;
    elapsed += delta;
    if (Math.floor(elapsed) === s.time) return;
    const before = s.time;
    s.time = Math.floor(elapsed);
    if (before < limit && s.time >= limit)
      toast('De 13 minutter er gået. Fortsæt i øvetid med dine fund.');
    else if (before < 90 && s.time >= 90 && !has('find'))
      toast('BT 80/46 · Annas blodtryk falder. Hvad kan du have overset?');
    progress();
    if (s.time % 15 === 0) store();
  }
  const interval = setInterval(tick, 55);
  function complete(key) {
    if (!finish(s, key, d.donor)) return;
    sound.latch();
    progress();
    store();
    if (key === 'win') sound.quiet(true);
  }
  function draw(repaint = false) {
    surface = drawPanel(instrument, panel, s, d, {
      muted: sound.muted,
      radio,
      found: s.radioFound,
      pocket,
      suggested: coveredPanel ? radioHint(coveredPanel, view) : 0,
      xr: world?.inXR,
      back: !!back,
      ...view,
    });
    world?.changed();
    if (repaint) return;
    const focus = document.activeElement?.dataset?.cmd;
    keys.replaceChildren();
    for (const area of surface.areas) {
      const b = document.createElement('button');
      b.dataset.cmd = area.action;
      b.setAttribute('aria-label', area.name);
      Object.assign(b.style, {
        left: (area.x / W) * 100 + '%',
        top: (area.y / H) * 100 + '%',
        width: (area.w / W) * 100 + '%',
        height: (area.h / H) * 100 + '%',
      });
      keys.append(b);
    }
    find('.s-surface').setAttribute('aria-label', surface.text);
    if (focus) keys.querySelector('[data-cmd="' + focus + '"]')?.focus({ preventScroll: true });
  }
  function refreshRadio() {
    const state = [pocket, radio.channel, radio.status, sound.muted].join('/');
    const percent = Math.floor(radio.progress * 100);
    if (percent !== lastProgress) {
      lastProgress = percent;
      player.style.setProperty('--played', percent + '%');
      if (panel === 'radio' && lastRadio === state) draw(true);
    }
    if (lastRadio === state) return;
    lastRadio = state;
    player.hidden = !pocket;
    const n = radio.channel;
    const opener = find('.s-pocket [data-act=listen]');
    const toggle = find('.s-pocket [data-act=play]');
    opener.querySelector('span').textContent = n ? 'Kanal ' + n : 'Radio';
    opener.setAttribute('aria-label', 'Åbn radioen' + (n ? ' · Kanal ' + n : ''));
    toggle.hidden = !n;
    const on = ['playing', 'loading'].includes(radio.status);
    toggle.innerHTML = icon(sound.muted ? 'mute' : on ? 'pause' : 'play');
    toggle.title = sound.muted
      ? 'Slå lyd til'
      : on
        ? 'Sæt radioen på pause'
        : radio.status === 'error'
          ? 'Prøv igen'
          : radio.status === 'ended'
            ? 'Hør igen'
            : 'Afspil radio';
    toggle.setAttribute('aria-label', toggle.title);
    if (panel) draw();
    world?.changed();
  }
  // The receiver can cover a puzzle, clue or hint. Keep its draft, error,
  // nested return path and focus on the same station while changing channels.
  function coverWithRadio() {
    if (!panel) return visit('radio');
    if (s.radioFound) {
      pocket = true;
      refreshRadio();
    }
    coveredPanel = panel;
    panel = 'radio';
    draw();
    find('.s-surface').focus({ preventScroll: true });
  }
  function minimize() {
    if (!coveredPanel) return show('');
    panel = coveredPanel;
    coveredPanel = '';
    draw();
    find('.s-surface').focus({ preventScroll: true });
  }
  function show(key, opts = {}) {
    coveredPanel = '';
    if (key === 'call') find('.s-toast').hidden = true;
    if (['hint', 'finds'].includes(key) && puzzles.includes(panel)) back = { panel, view };
    if (!['hint', 'clue', 'finds', 'notes'].includes(key)) back = null;
    view = opts;
    panel = key;
    d.error = '';
    desk.hidden = !key;
    paused = ['pause', 'reset'].includes(key);
    sound.quiet(paused || document.hidden || has('win'));
    find('.s-play').classList.toggle('inspecting', !!key);
    find('.s-hud').inert = host.inert = !!key;
    world?.setFocus(key === 'won' ? 'won' : key && station);
    if (key) {
      draw();
      find('.s-surface').focus({ preventScroll: true });
    } else {
      station = null;
      back = null;
    }
  }
  function blocked(id) {
    const topic = { blood: 'type', light: 'fluid', cupboard: 'tube', drawers: 'seal' }[station];
    show('blocked', { reason: faults[id], task: id === 'win' ? need(s) : need(s, id), topic });
  }
  function puzzle(key) {
    if (has(key)) return show('result-' + key);
    const missing = requirements[key].find((k) => !s.items.includes(k) && !has(k));
    if (missing) return blocked(missing);
    show(key);
  }
  function take(item, slot) {
    if (available(s, item)) {
      complete(item);
      show('clue', { item, slot });
    }
  }
  function open(slot) {
    if (slot === 'four') {
      if (!has('type')) return blocked('type');
      if (!s.unlocked) return show('seal');
      sound.slide();
      return show(has('bags') ? 'result-bags' : 'bags', { slot });
    }
    if (slot === 'sim' && !has('lock')) return show('lock');
    if (slot === 'cupboard' && !s.items.includes('key')) return blocked('key');
    if (!storage[slot][1] && !s.searched.includes(slot)) {
      s.searched.push(slot);
      store();
    }
    sound.slide();
    show('tray', { slot, item: storage[slot][1] });
  }
  function visit(id) {
    if (!has('call') && id !== 'call') return show('hint', { task: 'call' });
    if (['band', 'drain'].includes(id) && !has('bed')) return show('hint', { task: 'bed' });
    back = null;
    station = id;
    sound.click();
    switch (id) {
      case 'radio':
        s.radioFound = pocket = true;
        store();
        refreshRadio();
        return show('radio');
      case 'drain':
        complete('find');
        return show(has('drain') ? 'result-drain' : 'drain');
      case 'call':
        return show(has('call') ? 'signal' : 'call');
      case 'bed':
        if (available(s, 'reassess')) {
          complete('reassess');
          return show('reassess');
        }
        complete(id);
        return show(id);
      case 'band':
        complete(id);
        return show(id);
      case 'chart':
        return show(has('chart') ? 'chart' : 'page');
      case 'cart':
        return puzzle('dose');
      case 'monitor':
        return puzzle('flow');
      case 'iv':
        return puzzle('fluid');
      case 'blood':
        return puzzle('type');
      case 'drawers':
        return show('drawers');
      case 'left':
      case 'right':
        return open(id);
      case 'poster':
        return take('curve');
      case 'chartAB':
        return take('legend');
      case 'floor':
        return s.items.includes('paper') ? take('paper') : show('crumpled');
      case 'cupboard':
        return !s.items.includes('key')
          ? blocked('key')
          : s.items.includes('tube')
            ? open(id)
            : show('cupboard');
      case 'light':
        return !s.items.includes('film')
          ? blocked('film')
          : s.items.includes('osmosis')
            ? take('osmosis')
            : show('light');
      case 'door':
        if (!available(s, 'reassess')) return blocked('win');
        if (!s.reassessed) return blocked('reassess');
        return show('win');
    }
  }
  function toggle(a, i) {
    const j = a.indexOf(i);
    if (j === -1) a.push(i);
    else a.splice(j, 1);
  }
  function resetRound() {
    radio.stop();
    pocket = false;
    refreshRadio();
    s = resume();
    d = draft();
    elapsed = 0;
  }
  function act(command, percent) {
    if (!command) return;
    if (command === 'new') return find('.s-startover').showModal();
    if (command === 'cancel') return find('.s-startover').close();
    if (command.startsWith('fresh-')) {
      find('.s-startover').close();
      return start(command.slice(6), true);
    }
    if (command === 'start' || command.startsWith('immersive-')) {
      start(command);
      return;
    }
    sound.click();
    const [op, n] = command.split('-'),
      i = Number(n);
    if (op === 'listen') return coverWithRadio();
    if (panel === 'radio' && op === 'close') return minimize();
    if (op === 'off') {
      radio.stop();
      pocket = false;
      refreshRadio();
      return minimize();
    }
    if (op === 'play' && sound.muted) return act('mute');
    if (op === 'tune' || op === 'play') {
      sound.start();
      if (op === 'tune') radio.tune(i);
      else radio.toggle();
      refreshRadio();
      return;
    }
    if (op !== 'mute') d.error = '';
    switch (op) {
      case 'close':
        if (panel === 'call') {
          now = performance.now();
          complete('call');
        }
        if (panel !== 'won') show('');
        return;
      case 'go':
        return visit(n);
      case 'turn':
        if (!has('call')) return act('guide');
        if (!world || host.classList.contains('simple')) return show('notes');
        return world.turn();
      case 'guide': {
        const k = view.task || need(s);
        const id = (items[k] || tasks[k])[0];
        if (!world || world.inXR || host.classList.contains('simple')) return visit(id);
        show('');
        world.guideTo(id);
        toast(stations[id] + ' · Tryk på punktet');
        return;
      }
      case 'take':
        return take(n, view.slot);
      case 'open':
        return open(n);
      case 'read':
        return show('clue', { item: n, review: true });
      case 'back':
        return back ? show(back.panel, back.view) : show('');
      case 'morehint':
        return show('hint', { ...view, more: true });
      case 'drawers':
      case 'finds':
      case 'notes':
      case 'map':
      case 'pause':
      case 'reset':
        show(op);
        return;
      case 'hint': {
        const reference = references[panel];
        const topic = view.topic || (puzzles.includes(panel) ? panel : null);
        if (reference && !s.items.includes(reference))
          return show('hint', { task: need(s, reference), topic });
        return show('hint', {
          task: view.task || (puzzles.includes(panel) ? panel : need(s)),
          topic,
        });
      }
      case 'home':
        if (world?.inXR) world.dispose();
        location.hash = homeHref;
        return;
      case 'mute':
        sound.toggle();
        root.querySelectorAll('[data-act=mute]').forEach((b) => {
          b.innerHTML = icon(sound.muted ? 'mute' : 'volume');
          b.title = sound.muted ? 'Slå lyd til' : 'Slå lyd fra';
          b.setAttribute('aria-label', b.title);
        });
        if (panel === 'pause') draw();
        refreshRadio();
        return;
      case 'restart':
        resetRound();
        world?.centre();
        progress();
        store();
        show('');
        return;
      case 'flip':
        complete('chart');
        show('chart');
        return;
      case 'level':
        d.level = Math.min(500, Math.max(100, d.level + (n === 'more' ? 20 : -20)));
        break;
      case 'gauge':
        d.level = 500 - 20 * Math.round(20 * (percent ?? 0.5));
        break;
      case 'chain':
        toggle(d.order, i);
        break;
      case 'up':
      case 'down':
        d.digits[i] = (d.digits[i] + (op === 'up' ? 1 : 9)) % 10;
        break;
      case 'less':
      case 'more':
        d[n] = Math.max(0, Math.min(scales[n], d[n] + (op === 'less' ? -1 : 1)));
        break;
      case 'slide':
        d[n] = Math.round(scales[n] * Math.max(0, Math.min(1, percent ?? 0.5)));
        break;
      case 'cell':
        d.cells[i] = (d.cells[i] + 1) % 4;
        break;
      case 'well':
        if (!d.wells.includes(i)) d.wells.push(i);
        break;
      case 'group':
        d.group = (d.group + 1) % 4;
        break;
      case 'rh':
        d.neg = !d.neg;
        break;
      case 'dial':
        d.dial = (d.dial + (n === 'more' ? 1 : 3)) % 4;
        break;
      case 'sign':
        d.minus = !d.minus;
        break;
      case 'bag':
        d.donor = units[i];
        break;
      case 'id':
        d.id = !d.id;
        break;
      case 'name':
        d.id = false;
        d.error = 'Navnet er ens. Tjek også patientens ID.';
        break;
      case 'rescue':
        if (panel !== 'rescue' || !d.id || !available(s, 'win')) return;
        complete('win');
        return show('won');
      case 'check': {
        d.error = check(panel, d, s);
        if (d.error) {
          sound.error();
          break;
        }
        if (panel === 'win') return show('rescue');
        complete(panel);
        if (panel === 'lock') return open('sim');
        if (panel === 'seal') return open('four');
        if (panel === 'bags') return show('result-bags', { slot: 'four' });
        return show('result-' + panel);
      }
    }
    draw();
  }
  function press(u, v) {
    const area = surface?.areas.find(
      (a) => a.x <= u * W && a.x + a.w >= u * W && a.y <= v * H && a.y + a.h >= v * H,
    );
    if (area)
      act(
        area.action,
        area.action === 'gauge' ? (v * H - area.y) / area.h : (u * W - area.x) / area.w,
      );
  }
  function fallback() {
    if (disposed) return;
    host.classList.add('simple');
    progress();
    toast('3D er utilgængelig. Du kan fortsætte med rummets genstandsliste.');
  }
  async function start(kind, fresh = false) {
    if (locked || playing) return;
    locked = true;
    sound.start();
    find('.s-play').hidden = false;
    try {
      world = createWorld(
        host,
        instrument,
        markers,
        () => ({
          s,
          panel,
          paused,
          slot: view.slot,
          lightning: sound.lightning(),
          radio: pocket ? radio : null,
        }),
        {
          act,
          visit,
          press,
          lost: fallback,
          exitXR() {
            if (playing && !has('win')) show('pause');
          },
        },
      );
    } catch (e) {
      console.warn('Stue 13', e);
      fallback();
    }
    if (world && kind !== 'start') {
      try {
        await world.enter(kind);
      } catch {
        toast('XR kunne ikke startes. Spillet fortsætter i 3D.');
      }
    }
    if (disposed) return;
    if (fresh || has('win')) resetRound();
    find('.s-intro').hidden = true;
    playing = true;
    now = performance.now();
    progress();
    refreshRadio();
    store();
    if (!has('call') && !world?.inXR && world)
      toast('Anna har det dårligt. Tryk på det røde akutkald nu.');
  }
  root.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest('button');
      if (el?.dataset.station) visit(el.dataset.station);
      else if ((el?.dataset.cmd?.startsWith('slide-') || el?.dataset.cmd === 'gauge') && e.detail)
        return;
      else if (el) act(el.dataset.act || el.dataset.cmd);
      else if (e.target === desk && panel !== 'call') act('close');
    },
    { signal },
  );
  let slider;
  function slide(e) {
    const r = keys.getBoundingClientRect();
    const vertical = slider.action === 'gauge';
    const position = vertical
      ? (((e.clientY - r.top) * H) / r.height - slider.y) / slider.h
      : (((e.clientX - r.left) * W) / r.width - slider.x) / slider.w;
    const steps = vertical ? 20 : scales[slider.action.slice(6)];
    const value = Math.round(steps * Math.max(0, Math.min(1, position)));
    if (vertical) {
      if (d.level !== 500 - 20 * value) act('gauge', value / 20);
      return;
    }
    if (d[slider.action.slice(6)] !== value) act(slider.action, value / steps);
  }
  keys.onpointerdown = (e) => {
    slider = surface.areas.find(
      (a) =>
        a.action === e.target.dataset.cmd &&
        (a.action.startsWith('slide-') || a.action === 'gauge'),
    );
    if (slider) {
      keys.setPointerCapture(e.pointerId);
      slide(e);
    }
  };
  keys.onpointermove = (e) => {
    if (slider) slide(e);
  };
  keys.onpointerup = keys.onpointercancel = () => {
    slider = null;
  };
  document.addEventListener(
    'keydown',
    (e) => {
      if (!playing || world?.inXR || has('win')) return;
      if (e.key === 'Escape') {
        act(panel ? (panel === 'reset' ? 'pause' : 'close') : 'pause');
        return;
      }
      if (panel) return;
      const move = {
        ArrowRight: [-0.12, 0],
        ArrowLeft: [0.12, 0],
        ArrowUp: [0, 0.23],
        ArrowDown: [0, -0.23],
      }[e.key];
      if (move) {
        e.preventDefault();
        world?.steer(...move);
      }
    },
    { signal },
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      now = performance.now();
      sound.quiet(document.hidden || paused || has('win'));
      if (document.hidden && playing) store();
    },
    { signal },
  );
  return () => {
    disposed = true;
    events.abort();
    clearInterval(interval);
    clearTimeout(noticeTimer);
    world?.dispose();
    sound.close();
    if (playing && record.stue13?.time !== s.time) return store();
  };
}
