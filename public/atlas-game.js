import { conditions, route, systems, exits } from './atlas-data.js';
import { createAtlasWorld } from './atlas-world.js';
import { icon } from './journey-ui.js';
import { esc } from './ui.js';

const strokes = {
  full: 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  help: 'M9 9a3 3 0 1 1 4.7 2.5c-1.5 1-1.7 1.4-1.7 2.5M12 17v.1 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  pin: 'M19 10q0 5-7 12Q5 15 5 10a7 7 0 1 1 14 0 M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm5 12 5 5 9-10',
  route: 'M4 5h.2M9 5h11M4 12h.2M9 12h11M4 19h.2M9 19h11',
  info: 'M12 11v5m0-9v.2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  label: 'M4 4h9l8 8-9 9-8-8ZM9 8.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  pulse: 'M1 12h5l4-9 4 18 3-9h6',
  focus: 'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 12h.1',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  next: 'm9 5 7 7-7 7',
  eye: 'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
};
const svg = (k) =>
  strokes[k]
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${strokes[k]}"/></svg>`
    : icon(k);
const tool = (key, title, show = false) =>
  `<button data-tool="${key}" aria-label="${title}" title="${title}">${svg(key)}${show ? `<span>${title}</span>` : ''}</button>`;
const art = (id) => `<span aria-hidden="true" class="ax-art ax-${id}"></span>`;
const help = `<h2>Sådan spiller du</h2>
<p>Vælg en bane og tryk på <b>Start udforskning</b>. Du kan blive, så længe du vil. Der er ingen opgaver eller point.</p>
<h3>Kig rundt</h3><p>Træk med musen eller en finger, eller brug W, A, S og D. Zoom med + og − eller musehjulet. Dobbelttryk eller brug Home for at se frem igen.</p>
<h3>Find vej</h3><p>Vælg et navngivet stop, eller gå tilbage og frem med venstre og højre piletast. Ved en forgrening vælger højre piletast den første vej. Åbn <b>Oversigt</b> for at hoppe til et andet sted.</p>
<h3>Undersøg vævet</h3><p>Ved udvalgte stop kan du skifte mellem rask anatomi og sygdom. Slå navne til med mærkeikonet. Skjul teksten med informationsknappen.</p>
<h3>VR</h3><p>Åbn spillet i en WebXR-browser i headsettet. Start en bane og tryk på brilleikonet. Sid ned, og hold pause ved ubehag. Peg og vælg med controller eller hånd. Uden controller kan du fastholde blikket i knap to sekunder.</p>
<p>Modellerne er forenklede undervisningseksempler. Størrelser, farver, bevægelser og afstande er tilpasset visningen. Kliniske fund kan variere.</p>`;

export function mountAtlas(root, { homeHref }) {
  root.innerHTML = `<div class="atlas journey-game" tabindex="-1">
    <div class="ax-menu">
      <div class="ax-top">
        <a class="ax-back" title="Tilbage til Læringsstier" aria-label="Tilbage til Læringsstier" href="${esc(homeHref)}">${svg('back')}</a>
        <div class="ax-brand">Kroppen indefra</div><span class="ax-term">4. semester</span>
        <div class="ax-tools">${tool('help', 'Sådan spiller du', true)}${tool('vr', 'VR', true)}${tool('full', 'Fuld skærm')}</div>
      </div>
      <div class="ax-main">
        <div class="ax-hero" aria-live="polite"></div>
        <div class="ax-choice"><div class="ax-kicker">Vælg bane</div>
        <div class="ax-tabs">${systems.map((s) => `<button data-system="${s.id}">${art(s.id)}<span>${s.name}<small lang="la">${s.latin}</small></span><i>${svg('check')}</i></button>`).join('')}</div></div>
      </div>
    </div>
    <div class="ax-play" hidden>
      <canvas tabindex="0" aria-label="Anatomisk 3D-visning. Træk for at kigge rundt."></canvas>
      <div class="ax-labels" aria-hidden="true" hidden></div>
      <div class="ax-bar">
        ${tool('grid', 'Baner', true)}${tool('route', 'Oversigt', true)}
        <div class="ax-tools cr-tools">${tool('label', 'Vis navne')}${tool('info', 'Vis fagtekst')}${tool('help', 'Sådan spiller du')}${tool('full', 'Fuld skærm')}</div>
      </div>
      <div class="ax-location" aria-live="polite"></div>
      <div class="ax-cases" role="group" aria-label="Rask anatomi og sygdom"></div>
      <div class="ax-zoom">${tool('plus', 'Zoom ind')}${tool('focus', 'Se frem')}${tool('minus', 'Zoom ud')}${tool('pause', 'Sæt bevægelse på pause')}</div>
      <div class="ax-facts"></div>
      <div class="ax-nav" aria-label="Veje gennem kroppen"></div>
      <div role="status" class="ax-fallback" hidden>3D kræver WebGL 2. Du kan stadig udforske tekster og ruter.</div>
    </div>
    <dialog aria-label="Spilmenu"><div class="ax-close">${tool('close', 'Luk')}</div><div class="ax-sheet"></div></dialog>
  </div>`;
  const $ = (s) => root.querySelector(s),
    host = $('.atlas'),
    menu = $('.ax-menu'),
    play = $('.ax-play'),
    canvas = $('canvas'),
    dialog = $('dialog');
  const controller = new AbortController(),
    options = { signal: controller.signal };
  let system,
    entry = 'nose',
    side = 'right',
    index = 0,
    mode = '',
    world,
    links = [],
    stops = [],
    info = true,
    names = false,
    freeze = false,
    vrMenu = false,
    vrOffset = 0;
  let playing = false;
  const navSize = new ResizeObserver(([e]) =>
    host.style.setProperty('--nav-height', e.contentRect.height + 'px'),
  );
  navSize.observe($('.ax-nav'));
  const node = () => stops[index];
  const condition = () => conditions[mode];
  const texts = () => condition()?.slice(1) ?? [node().note, node().practice];
  const pressed = (k, value) => $(`[data-tool="${k}"]`).setAttribute('aria-pressed', String(value));
  function select(id) {
    system = systems.find((s) => s.id === id);
    for (const tab of host.querySelectorAll('[data-system]'))
      tab.setAttribute('aria-pressed', String(id === tab.dataset.system));
    $('.ax-hero').innerHTML = `<div class="ax-illustration">${art(id)}</div>
       <div class="ax-copy">
       <div class="ax-kicker">${svg('pulse')} Fri udforskning</div>
       <h1 class="${id === 'gut' ? 'ax-long' : ''}">${system.name}</h1>
       <p>${system.intro}</p>
       <div class="ax-startpoint">${svg('pin')}<span>${system.start} <em lang="la">${system.la}</em></span></div>
       <button data-start>${svg('play')} Start udforskning</button></div>`;
  }
  function showFacts() {
    const [note, practice] = texts();
    $('.ax-facts').hidden = !info;
    $('.ax-facts').innerHTML = `<p>${note}</p><p><b>I praksis</b> ${practice}</p>`;
    pressed('info', info);
    pressed('label', names);
  }
  function refresh(direction = 0) {
    stops = route(system.id, entry, side);
    links = exits(system.id, index, entry, side);
    const n = node();
    if (!n.cases.includes(mode)) mode = '';
    host.dataset.place = n.id;
    host.dataset.mode = mode || 'healthy';
    $('.ax-location').innerHTML =
      `<div>${system.name}${system.id === 'air' && index >= 5 ? ' · ' + (side === 'left' ? 'Venstre' : 'Højre') + ' lunge' : ''}</div><h1>${n.da}</h1><em lang="la">${n.la}</em>`;
    $('.ax-cases').hidden = !n.cases.length;
    $('.ax-cases').innerHTML = n.cases.length
      ? ['', ...n.cases]
          .map(
            (k) =>
              `<button data-mode="${k}" aria-pressed="${mode === k}">${conditions[k]?.[0] ?? 'Rask'}</button>`,
          )
          .join('')
      : '';
    showFacts();
    $('.ax-nav').innerHTML = links
      .map(
        ({ target, direction: d }, i) => `<button data-go="${i}" data-direction="${d}">
        ${svg(d === 1 ? 'next' : 'back')}<span><small>${d === 1 ? 'Frem' : 'Tilbage'}</small><strong>${target.da}</strong><em lang="la">${target.la}</em></span></button>`,
      )
      .join('');
    world?.show(system.id, n, mode, side, direction);
  }
  function start(id) {
    select(id);
    menu.hidden = true;
    play.hidden = false;
    playing = true;
    vrMenu = false;
    mode = '';
    entry = 'nose';
    side = 'right';
    index = 0;
    if (!world) {
      if (canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
        world = createAtlasWorld(canvas, panel);
      } else {
        $('.ax-fallback').hidden = false;
        $('.ax-zoom').hidden = true;
        $('[data-tool=label]').hidden = true;
      }
    }
    refresh();
    canvas.focus({ preventScroll: true });
  }
  function go(link) {
    if (!link) return;
    ({ index, entry, side } = link);
    refresh(link.direction);
    canvas.focus({ preventScroll: true });
  }
  function jump(i) {
    index = i;
    vrMenu = false;
    mode = '';
    if (dialog.open) dialog.close();
    refresh();
    canvas.focus({ preventScroll: true });
  }
  function change(k) {
    if (k && !node().cases.includes(k)) return;
    mode = k;
    refresh();
    $(`button[data-mode="${k}"]`)?.focus({ preventScroll: true });
  }
  function open(content) {
    $('.ax-sheet').innerHTML = content;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function overview() {
    open(`<h2>${system.name}</h2><p>Vælg et sted på banen. Sygdomme er angivet under navnet.</p>
    <div class="ax-index">${stops.map((n, i) => `<button data-jump="${i}" aria-current="${i === index}"><b>${n.da}</b><em lang="la">${n.la}</em>${n.cases.length ? `<small>${n.cases.map((k) => conditions[k][0]).join(' · ')}</small>` : ''}</button>`).join('')}</div>`);
    $('[data-jump][aria-current=true]').scrollIntoView({ block: 'nearest' });
  }
  function back() {
    if (!playing || world?.active) return;
    world?.stop();
    playing = false;
    menu.hidden = false;
    play.hidden = true;
    $('[data-start]').focus({ preventScroll: true });
  }
  function toggleInfo() {
    info = !info;
    showFacts();
    world?.labels(names);
  }
  const actions = {
    grid: back,
    info: toggleInfo,
    close: () => dialog.close(),
    route: overview,
    help: () => open(help),
    vr: () =>
      open(
        `<h2>Spil i VR</h2><p>Åbn spillet i en WebXR-browser på dit headset. Vælg en bane, tryk på <b>Start udforskning</b> og derefter på brilleikonet <b>Start VR</b>.</p><p>Sid ned. Brug controller, håndsporing eller fasthold blikket på et valg uden controller. Stop ved ubehag.</p><p data-support>Undersøger VR-understøttelse …</p>`,
      ),
    full: async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await host.requestFullscreen();
      } catch {
        open(
          '<h2>Fuld skærm</h2><p>Browseren tillader ikke fuld skærm her. Spillet kan fortsætte i vinduet.</p>',
        );
      }
    },
    label: () => {
      names = !names;
      world?.labels(names);
      pressed('label', names);
    },
    focus: () => world?.center(),
    plus: () => world?.approach(0.15),
    minus: () => world?.approach(-0.15),
    pause: () => {
      freeze = !freeze;
      world?.pause(freeze);
      const b = $('[data-tool=pause]');
      b.innerHTML = svg(freeze ? 'play' : 'pause');
      b.title = freeze ? 'Fortsæt bevægelse' : 'Sæt bevægelse på pause';
      b.setAttribute('aria-label', b.title);
    },
  };
  host.addEventListener(
    'click',
    async (e) => {
      if (e.target === dialog) {
        dialog.close();
        return;
      }
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.system) select(d.system);
      if ('start' in d) start(system.id);
      if ('go' in d) go(links[+d.go]);
      if ('jump' in d) jump(+d.jump);
      if ('mode' in d) change(d.mode);
      if (d.tool) actions[d.tool]();
      if (d.tool === 'vr') {
        const support = $('[data-support]');
        const ok = await navigator.xr?.isSessionSupported?.('immersive-vr').catch(() => false);
        support.textContent = ok
          ? 'Denne browser understøtter VR.'
          : 'Denne browser har ikke adgang til et VR-headset. Du kan spille i 3D på skærmen.';
      }
    },
    options,
  );
  document.addEventListener(
    'keydown',
    (e) => {
      if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || world?.active) return;
      if (e.key === 'Escape') back();
      if (!playing) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (!e.repeat) go(links.find((l) => l.direction === (e.key === 'ArrowRight' ? 1 : -1)));
      }
      if (['+', '-'].includes(e.key)) world?.approach(e.key === '+' ? 0.15 : -0.15);
    },
    options,
  );
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      world?.approach(-Math.sign(e.deltaY) * 0.1);
    },
    { ...options, passive: false },
  );
  host.addEventListener(
    'journey-view-change',
    () => {
      vrMenu = false;
    },
    options,
  );
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) $('[data-tool=pause]').hidden = true;
  if (!document.fullscreenEnabled)
    for (const b of host.querySelectorAll('[data-tool=full]')) b.hidden = true;
  select('blood');
  return () => {
    controller.abort();
    navSize.disconnect();
    world?.dispose();
  };

  // Render the same controls into Three's stereoscopic, ray-selectable
  // surface. Menus are paged to keep target dimensions stable in VR.
  function panel() {
    const n = node();
    const signature = [system.id, index, side, entry, mode, info, vrMenu, vrOffset].join('|');
    return {
      signature,
      draw({ box, text, button, leave, W, H }) {
        const row = (items, y, height = 92) => {
          const span = (W - 144) / items.length;
          items.forEach(([label, action], i) =>
            button(80 + i * span, y, span - 16, height, label, action),
          );
        };
        row(
          [
            [
              'Baner',
              () => {
                vrMenu = 'systems';
              },
            ],
            [
              'Oversigt',
              () => {
                vrOffset = Math.floor(index / 8) * 8;
                vrMenu = 'map';
              },
            ],
            [info ? 'Skjul tekst' : 'Vis tekst', toggleInfo],
            ['Afslut VR', leave],
          ],
          34,
          76,
        );
        if (vrMenu) {
          box(64, 144, W - 128, 838);
          text(vrMenu === 'map' ? system.name : 'Vælg bane', W / 2, 220, 1100, 46, '#9aefde');
          const items =
            vrMenu === 'map'
              ? stops
                  .slice(vrOffset, vrOffset + 8)
                  .map((s, i) => [s.da + ' · ' + s.la, () => jump(vrOffset + i)])
              : systems.map((s) => [s.name, () => start(s.id)]);
          for (let i = 0; i < items.length; i += 2) row(items.slice(i, i + 2), 285 + i * 67, 112);
          const controls = [
            [
              'Luk',
              () => {
                vrMenu = false;
              },
            ],
          ];
          if (vrMenu === 'map' && vrOffset > 0)
            controls.unshift([
              'Forrige',
              () => {
                vrOffset -= 8;
              },
            ]);
          if (vrMenu === 'map' && vrOffset + 8 < stops.length)
            controls.push([
              'Næste',
              () => {
                vrOffset += 8;
              },
            ]);
          row(controls, 853);
          return;
        }
        box(78, 128, W - 156, info ? 252 : 78);
        text(n.da + ' · ' + n.la, W / 2, 168, W - 225, 39, '#9aefde');
        if (info) {
          const [note, practice] = texts();
          text(note, W / 2, 241, W - 240, 30, 'white', 3);
          text('I praksis · ' + practice, W / 2, 327, W - 240, 29, '#ffe2ae', 3);
        }
        if (n.cases.length)
          row(
            ['', ...n.cases].map((k) => [
              (k === mode ? '✓ ' : '') + (conditions[k]?.[0] || 'Rask'),
              () => change(k),
            ]),
            H - 280,
            103,
          );
        row(
          links.map((l) => [
            (l.direction < 0 ? 'Tilbage · ' : 'Frem · ') + l.target.da + ' · ' + l.target.la,
            () => go(l),
          ]),
          H - 157,
          123,
        );
      },
    };
  }
}
