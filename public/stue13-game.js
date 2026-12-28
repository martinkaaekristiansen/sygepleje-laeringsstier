import {
  available,
  check,
  clock,
  draft,
  finish,
  limit,
  milestones,
  next,
  resume,
  stations,
  tasks,
  vitals,
} from './stue13-engine.js';
import { drawPanel, W, H } from './stue13-panel.js';
import { createWorld } from './stue13-world.js';
import { soundscape } from './stue13-sound.js';
const icons = {
  back: 'M20 12H4m7-7-7 7 7 7',
  start: 'M4 12h16m-7-7 7 7-7 7',
  pause: 'M8 5v14m8-14v14',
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
const stationTask = { monitor: 'flow', iv: 'fluid', door: 'win', cart: 'lock', blood: 'type' };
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
    guide,
    noticeTimer;
  const sound = soundscape(),
    events = new AbortController(),
    { signal } = events;
  const find = (selector) => root.querySelector(selector);
  const has = (key) => s.done.includes(key);
  const returning = has('win') || s.done.length > 0 || s.time > 0;
  root.className = 's13';
  root.innerHTML = `
 <div class="s-intro">
  <div class="s-introbar"><a href="${homeHref}" data-home-link>${icon('back')} Læringsstier</a>${control('mute', 'Slå lyd fra', 'volume')}</div>
  <div class="s-hero">
   <div class="s-eyeline"><b></b>5. SEMESTER &nbsp; / &nbsp; ESCAPE ROOM</div>
   <h1>STUE <em>13</em><span>Kampen mod tiden</span></h1>
   <p>Kl. 02.13. Journalen er gået ned. Anna er lige blevet opereret, og hendes blodtryk styrtdykker. Hvad skete der de sidste 13 minutter?</p>
   <div class="s-actions"><button data-act="start">${has('win') ? 'Spil igen' : returning ? 'Fortsæt vagten' : 'Gå ind på stuen'}${icon('start')}</button>
   <button data-act="immersive-vr" hidden>${icon('vr')} VR</button><button data-act="immersive-ar" hidden>AR</button></div>
   <div class="s-legend">${icon('timer')} 13 min + fri øvetid <i></i> Træk for at se dig omkring</div>
  </div>
  <div class="s-fine">Fiktiv simulation under vejledning. Følg altid lokale instrukser i praksis.</div>
 </div>
 <div class="s-play" hidden>
  <div class="s-world"></div>
  <div class="s-hud">
   <div class="s-left">${control('pause', 'Pause')}<strong>STUE <b>13</b></strong></div>
   <div class="s-time">${icon('timer')}<span></span></div>
   <div class="s-right">${control('mute', 'Slå lyd fra', 'volume')}${control('hint', 'Få et hint')}</div>
   <div class="s-bottom"><button class="s-task" data-act="guide"><small></small><span></span></button>
   <button class="s-log" data-act="notes">${icon('notes')}<span>Vagtlog</span></button></div>
  </div>
  <div class="s-desk" hidden><div class="s-surface" role="dialog" aria-modal="true" tabindex="-1"><canvas width="${W * 2}" height="${H * 2}"></canvas><div class="s-keys"></div></div></div>
 </div><div class="s-toast" role="status" hidden></div>`;
  const host = find('.s-world'),
    desk = find('.s-desk'),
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
        if (!disposed && ok) find('[data-act="' + kind + '"]').hidden = false;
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
    record.stue13 = { time: s.time, done: [...s.done] };
    record.updatedAt = Date.now();
    if (has('win')) record.done = ['nattevagt'];
    return save();
  }
  function progress() {
    find('.s-time span').textContent = clock(s.time);
    find('.s-time').classList.toggle('urgent', limit - s.time < 120);
    find('.s-task small').textContent =
      'NATTEVAGT   /   ' + String(s.done.length).padStart(2, '0') + ' AF ' + milestones.length;
    find('.s-task span').textContent = tasks[next(s)]?.[1] || 'Afsluttet';
  }
  function tick() {
    const stamp = performance.now(),
      delta = (stamp - now) / 1000;
    now = stamp;
    if (!playing || paused || has('win') || document.hidden) return;
    sound.pulse(vitals(s)[0]);
    elapsed += delta;
    if (Math.floor(elapsed) === s.time) return;
    const before = s.time;
    s.time = Math.floor(elapsed);
    if (before < limit && s.time >= limit)
      toast('Øvetid · Alle spor er bevaret. Fortsæt i dit eget tempo.');
    if (before < 90 && s.time >= 90 && !has('find'))
      toast('BT 80/46 · Teamet revurderer straks. Find blødningskilden.');
    progress();
    if (s.time % 15 === 0) store();
  }
  const interval = setInterval(tick, 55);
  function complete(key) {
    if (!finish(s, key)) return;
    sound.latch();
    progress();
    store();
    if (key === 'win') sound.quiet(true);
  }
  function draw(opts) {
    surface = drawPanel(instrument, panel, s, d, { muted: sound.muted, xr: world?.inXR, ...opts });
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
    world?.changed();
  }
  function show(key, opts = {}) {
    if (key === 'hint') guide = opts.task;
    panel = key;
    d.error = '';
    desk.hidden = !key;
    paused = ['pause', 'reset'].includes(key);
    sound.quiet(paused || document.hidden || has('win'));
    find('.s-play').classList.toggle('inspecting', !!key);
    find('.s-hud').inert = host.inert = !!key;
    world?.setFocus(key === 'won' ? 'won' : key && station);
    if (key) {
      draw(opts);
      find('.s-surface').focus({ preventScroll: true });
    } else {
      station = null;
      guide = null;
    }
  }
  function visit(id) {
    if (!has('call') && id !== 'call') return show('hint', { task: 'call' });
    if (['band', 'drain'].includes(id) && !has('bed')) return show('hint', { task: 'bed' });
    station = id;
    sound.click();
    const blocked = (reason) => show('blocked', { reason });
    if (id === 'drain') {
      complete('find');
      show(has('drain') ? 'result-drain' : 'drain');
    } else if (['call', 'bed', 'band'].includes(id)) {
      complete(id);
      show(id);
    } else if (id === 'chart') show(has('chart') ? 'chart' : 'page');
    else if (id === 'cart') {
      if (has('dose')) return show('result-dose');
      if (!available(s, 'lock'))
        return blocked('Koden kræver to målinger. Find drænet og notatet i papirjournalen.');
      show(has('lock') ? 'dose' : 'lock');
    } else if (id === 'blood') {
      if (has('bags')) return show('result-bags');
      if (!has('band')) return blocked('Find patientens armbånd før du åbner prøvesvaret.');
      show(has('type') ? 'bags' : 'type');
    } else if (id === 'door') {
      if (!available(s, 'win'))
        return blocked(
          'Overflytningen er i gang. Genskab de manglende oplysninger i vagtloggen for at afslutte spillet.',
        );
      show('win');
    } else show((has(stationTask[id]) ? 'result-' : '') + stationTask[id]);
  }
  function toggle(a, i) {
    const j = a.indexOf(i);
    if (j === -1) a.push(i);
    else a.splice(j, 1);
  }
  function act(command, percent) {
    if (!command) return;
    if (command === 'start' || command.startsWith('immersive-')) {
      start(command);
      return;
    }
    sound.click();
    const [op, n] = command.split('-'),
      i = Number(n);
    d.error = '';
    switch (op) {
      case 'close':
        if (panel !== 'won') show('');
        return;
      case 'go':
        return visit(n);
      case 'guide': {
        const id = tasks[guide || next(s)]?.[0] || 'door';
        if (!world || world.inXR || host.classList.contains('simple')) return visit(id);
        show('');
        world.guideTo(id);
        toast(stations[id] + ' · Tryk på punktet');
        return;
      }
      case 'notes':
      case 'map':
      case 'pause':
      case 'reset':
        show(op);
        return;
      case 'hint':
        return show('hint', {
          task: ['drain', 'flow', 'lock', 'dose', 'fluid', 'type', 'bags', 'win'].includes(panel)
            ? panel
            : next(s),
        });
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
        return;
      case 'restart':
        s = resume();
        d = draft();
        elapsed = 0;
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
        d[n] = Math.max(0, Math.min(20, d[n] + (op === 'less' ? -1 : 1)));
        break;
      case 'slide':
        d[n] = Math.round(20 * Math.max(0, Math.min(1, percent ?? 0.5)));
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
      case 'bag':
        toggle(d.marked, i);
        break;
      case 'id':
        d.id = !d.id;
        break;
      case 'name':
        d.id = false;
        d.error = 'Navnet er ens. Tjek også patientens ID.';
        break;
      case 'check': {
        d.error = check(panel, d);
        if (d.error) {
          sound.error();
          break;
        }
        complete(panel);
        if (panel === 'lock') return show('dose');
        if (panel === 'type') return show('bags');
        if (panel === 'win') return show('won');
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
    Object.values(markers).forEach((b) => (b.hidden = false));
    toast('3D er utilgængelig. Du kan fortsætte med rummets genstandsliste.');
  }
  async function start(kind) {
    if (locked || playing) return;
    locked = true;
    sound.start();
    find('.s-play').hidden = false;
    try {
      world = createWorld(host, instrument, markers, () => ({ s, panel, paused }), {
        act,
        visit,
        press,
        lost: fallback,
        exitXR() {
          if (playing && !has('win')) show('pause');
        },
      });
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
    if (has('win')) {
      s = resume();
      elapsed = 0;
    }
    find('.s-intro').hidden = true;
    playing = true;
    now = performance.now();
    progress();
    store();
    if (!has('call') && !world?.inXR && world)
      toast('Din vejleder er hos Anna. Tryk på det røde akutkald nu.');
  }
  root.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest('button');
      if (el?.dataset.station) visit(el.dataset.station);
      else if ((el?.dataset.cmd?.startsWith('slide-') || el?.dataset.cmd === 'gauge') && e.detail)
        return;
      else if (el) act(el.dataset.act || el.dataset.cmd);
      else if (e.target === desk) act('close');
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
    const value = Math.round(20 * Math.max(0, Math.min(1, position)));
    if (vertical) {
      if (d.level !== 500 - 20 * value) act('gauge', value / 20);
      return;
    }
    if (d[slider.action.slice(6)] !== value) act(slider.action, value / 20);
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
