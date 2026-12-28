import { conditions } from './vision-content.js';
import { clamp, framing } from './vision-effects.js';
import { createRenderer } from './vision-renderer.js';
import { cameraFeed, immersive } from './vision-media.js';
import { layout, icon, guide, caution, explanation } from './vision-ui.js';

export function mountVision(root, { homeHref }) {
  root.className = 'vision-game';
  root.innerHTML = layout(homeHref);
  const $ = (selector) => root.querySelector(selector);
  const btn = (name) => $('[data-v="' + name + '"]');
  const dialog = $('dialog'),
    stage = $('.v-stage'),
    rail = $('.v-rail'),
    slider = $('.v-strength input'),
    variant = $('select'),
    line = $('.v-split [role=slider]');
  const abort = new AbortController();
  const on = (target, type, fn, opts = {}) =>
    target.addEventListener(type, fn, { ...opts, signal: abort.signal });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    id: 'glaucoma',
    scene: 'room',
    strength: 50,
    variant: 0,
    split: 0,
    time: 0,
    drift: [0, 0],
  };
  const settings = new Map();
  let condition,
    comparing = false,
    hidden = false,
    paused = reduced.matches;
  let renderer,
    frameId,
    noticeTimer,
    lastTime = 0,
    dirty = true,
    vr = false,
    pending = false;
  let drag = null,
    splitDrag = false,
    lag = [0, 0],
    previousScene = 'room';
  const images = { room: new Image(), pano: new Image() };
  const loaded = new Set();

  function notice(message) {
    clearTimeout(noticeTimer);
    $('.v-notice').textContent = message;
    $('.v-notice').hidden = !message;
    if (message) noticeTimer = setTimeout(() => ($('.v-notice').hidden = true), 3400);
  }
  function show(title, html) {
    notice('');
    $('.v-dialog-body').innerHTML = '<h2 id="vision-title">' + title + '</h2>' + html;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    btn('close').focus({ preventScroll: true });
  }
  function dismissTip() {
    $('.v-tip').hidden = true;
  }
  function queue() {
    dirty = true;
    if (!frameId && !document.hidden && !vr && !abort.signal.aborted)
      frameId = requestAnimationFrame(render);
  }
  function tick(t) {
    const dt = clamp((t - lastTime) / 1000, 0, 0.1);
    lastTime = t;
    if (paused) return;
    state.time += dt;
    lag = lag.map((a) => a * Math.exp(-dt * 2.7));
    state.drift = [
      0.03 * Math.sin(state.time * 0.39) + lag[0],
      0.024 * Math.sin(state.time * 0.52) + lag[1],
    ];
  }
  function render(t) {
    frameId = 0;
    if (document.hidden || vr) return;
    const source = state.scene === 'camera' ? camera.video : images[state.scene];
    const live = state.scene === 'camera',
      moving = condition.motion && !paused && !dialog.open;
    const available = live ? source.readyState >= 2 && source.videoWidth : loaded.has(state.scene);
    if (available && (dirty || t - lastTime >= (renderer.gl ? 32 : 65))) {
      if (moving) tick(t);
      else lastTime = t;
      dirty = false;
      renderer.draw(source, state);
    }
    if (live || moving) frameId = requestAnimationFrame(render);
  }
  function size() {
    const w = Math.max(1, stage.clientWidth),
      h = Math.max(1, stage.clientHeight);
    const ratio = Math.min(
      devicePixelRatio,
      Math.sqrt((renderer.gl ? (state.scene === 'camera' ? 1200000 : 2200000) : 570000) / (w * h)),
    );
    if (renderer.canvas.width !== Math.round(w * ratio))
      renderer.canvas.width = Math.round(w * ratio);
    if (renderer.canvas.height !== Math.round(h * ratio))
      renderer.canvas.height = Math.round(h * ratio);
    root.style.setProperty('--panel', $('.v-bottom').offsetHeight - 6 + 'px');
    queue();
  }
  function thumbs() {
    const { canvas } = renderer;
    canvas.width = 220;
    canvas.height = 114;
    for (const c of conditions) {
      renderer.draw(images.room, {
        ...state,
        scene: 'room',
        id: c.id,
        variant: 0,
        focus: [0.54, 0.41],
        strength: 85,
        split: 0,
        zoom: 1,
        panX: 0,
        panY: 0,
      });
      const thumb = rail.querySelector('[data-condition="' + c.id + '"] canvas');
      thumb.getContext('2d').drawImage(canvas, 0, 0);
    }
    size();
  }
  function setup(simple) {
    renderer = createRenderer($('.v-view'), simple);
    root.dataset.graphics = renderer.gl ? 'webgl' : 'canvas';
    if (renderer.gl)
      on(renderer.canvas, 'webglcontextlost', (event) => {
        event.preventDefault();
        if (vr) {
          xr.stop();
          vr = false;
        }
        renderer.dispose();
        setup(true);
        notice('Grafikken skiftede til enkel visning.');
      });
    if (loaded.has('room')) thumbs();
    else size();
  }
  function reset() {
    Object.assign(state, {
      focus: [0.5, 0.4],
      zoom: state.scene === 'room' ? 1.09 : 1,
      yaw: 0,
      pitch: 0,
      panX: 0,
      panY: 0,
    });
    lag = [0, 0];
    queue();
  }
  function pan(dx, dy) {
    if (state.scene === 'camera') return;
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (state.scene === 'pano') {
      state.yaw += (2 * dx) / (Math.min(w, h) * state.zoom);
      state.pitch = clamp(state.pitch + (2 * dy) / (Math.min(w, h) * state.zoom), -1.25, 1.25);
    } else if (loaded.has('room')) {
      const [a, b, r, u] = framing(w, h, images.room, state);
      state.panX = clamp(a - (dx / w) * r, 0, 1 - r) + r / 2 - 0.596;
      state.panY = clamp(b - (dy / h) * u, 0, 1 - u) + u / 2 - 0.335;
    }
    lag = [clamp(lag[0] + (dx / w) * 0.34, -0.1, 0.1), clamp(lag[1] + (dy / h) * 0.34, -0.1, 0.1)];
    dismissTip();
    queue();
  }
  function zoom(factor) {
    state.zoom = clamp(state.zoom * factor, 1, 3.5);
    dismissTip();
    queue();
  }
  function setFocus(x, y) {
    lag = [(state.focus[0] - x) * 0.21, (state.focus[1] - y) * 0.21];
    state.focus = [x, y];
    dismissTip();
    queue();
  }
  function visibility(hide) {
    hidden = hide;
    root.classList.toggle('v-hidden', hide);
    btn('show').hidden = !hide;
    if (hide) {
      compare(false);
      dismissTip();
      stage.focus({ preventScroll: true });
    } else btn('hide').focus({ preventScroll: true });
    size();
  }

  const camera = cameraFeed({
    ready() {
      pending = false;
      scene('camera');
      notice('Kamera aktivt. Bliv siddende i ro.');
    },
    failed(message) {
      scene(previousScene);
      show(
        'Kameraet er slukket',
        '<p>' + message + '</p><p>Du kan fortsætte i det virtuelle rum uden kamera.</p>',
      );
    },
  });
  const xr = immersive({
    getRenderer: () => renderer,
    adjust(horizontal, vertical) {
      if (horizontal) {
        const index =
          (conditions.indexOf(condition) + conditions.length + horizontal) % conditions.length;
        select(conditions[index].id);
      } else if (!condition.fixed) {
        slider.value = clamp(state.strength + 10 * vertical, 0, 100);
        strength();
      } else if (condition.options) {
        const n = condition.options.length;
        variant.selectedIndex = state.variant = (state.variant + vertical + n) % n;
      }
      const suffix = condition.fixed ? condition.options?.[state.variant] : state.strength + ' %';
      renderer.caption([condition.label, suffix].filter(Boolean).join(' · '));
    },
    frame(t, normal, eyes) {
      tick(t);
      for (const eye of eyes)
        renderer.draw(images.pano, { ...state, scene: 'pano', split: normal ? 1 : 0 }, eye);
    },
    finish(message) {
      vr = false;
      size();
      if (message) notice(message);
    },
  });
  function scene(name) {
    if (name !== 'camera') {
      camera.stop();
      pending = false;
      previousScene = name;
    }
    state.scene = name;
    const live = name === 'camera';
    if (!live) renderer.release?.(camera.video);
    btn('camera').setAttribute('aria-pressed', live);
    btn('virtual').setAttribute('aria-pressed', !live);
    btn('scenes').innerHTML = live
      ? icon('close') + 'Stop kamera'
      : icon(name) + (name === 'room' ? 'Patientstue' : 'Panorama 360°') + icon('down');
    $('.v-tip').hidden = live;
    reset();
    size();
  }
  function openCamera() {
    if (vr) return;
    if (pending || state.scene === 'camera') {
      scene(previousScene);
      notice('Kamera slukket');
      return;
    }
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      show(
        'Kamera er ikke tilgængeligt',
        '<p>Åbn spillet direkte via HTTPS i fx Safari eller Chrome. Du kan fortsætte i det virtuelle rum uden kamera.</p>',
      );
      return;
    }
    show(
      'Kamera i realtid',
      `<p class="v-note">${caution}</p><p>Ret kameraet mod dine egne omgivelser. Undgå patienter, andre personer og personlige oplysninger.</p><p>Billedet behandles på enheden. Spillet gemmer eller sender ingen kameraoptagelser og bruger ikke mikrofonen.</p><button class="v-primary" data-v="startCamera">${icon('camera')}Jeg sidder ned · Start kamera</button>`,
    );
  }
  function openVR() {
    if (vr) return;
    if (
      !renderer.gl ||
      !navigator.xr?.requestSession ||
      !window.XRWebGLLayer ||
      !loaded.has('pano')
    ) {
      show(
        'VR kræver et kompatibelt headset',
        '<p>Åbn spillet via HTTPS i en headsetbrowser med WebXR og WebGL 2. På denne enhed kan du i stedet trække rundt i panoramaet.</p>' +
          panoButton(),
      );
      return;
    }
    show(
      'Panorama i VR',
      `<p class="v-note">${caution}</p><p>Du ser panoramaet med <strong>${condition.label.toLowerCase()}</strong>. Hold controllerens vælger inde for at se uden effekt.</p><p>På en kompatibel controller kan du vippe styrepinden til siderne for at skifte synsforstyrrelse og op eller ned for at ændre styrke eller variant. Slip mellem hvert vip.</p><p>Afslut i headsettets systemmenu.</p><button class="v-primary" data-v="startVR">${icon('vr')}Jeg sidder ned · Start VR</button>`,
    );
  }
  function panoButton() {
    return loaded.has('pano')
      ? '<button data-v="pano">' + icon('pano') + 'Panorama 360°</button>'
      : '<p>Panoramaet er ikke indlæst endnu.</p>';
  }
  function strength() {
    state.strength = Number(slider.value);
    slider.style.setProperty('--value', slider.value + '%');
    $('.v-strength output').textContent = slider.value + ' %';
    queue();
  }
  function setSplit(fraction) {
    state.split = clamp(fraction);
    const pct = Math.round(state.split * 100);
    $('.v-split span:first-child').hidden = pct < 44;
    $('.v-split span:last-of-type').hidden = pct > 60;
    line.setAttribute('aria-valuenow', pct);
    line.setAttribute('aria-valuetext', pct + ' % normalt syn');
    line.style.left = 'clamp(22px, ' + pct + '%, 100% - 22px)';
    queue();
  }
  function compare(active) {
    comparing = active;
    $('.v-split').hidden = !active;
    btn('compare').setAttribute('aria-pressed', active);
    setSplit(active ? (state.id === 'stroke' && state.variant === 0 ? 0.25 : 0.5) : 0);
    if (active) {
      dismissTip();
      if (!vr && stage.clientWidth <= 900)
        notice('Normalt syn til venstre. Træk i skillelinjen for at sammenligne.');
    } else if (!pending) notice('');
  }
  function motion() {
    const label = paused ? 'Start bevægelse' : 'Sæt bevægelse på pause';
    btn('motion').hidden = !condition.motion;
    btn('motion').title = label;
    btn('motion').setAttribute('aria-label', label);
    btn('motion').innerHTML = icon(paused ? 'play' : 'pause');
    queue();
  }
  function arrows() {
    btn('prev').disabled = rail.scrollLeft < 2;
    btn('next').disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  }
  function select(id, initial = false) {
    if (condition) settings.set(state.id, [state.strength, state.variant]);
    condition = conditions.find((item) => item.id === id);
    state.id = id;
    [state.strength, state.variant] = settings.get(id) || [
      condition.fixed ? 100 : condition.motion ? 70 : 50,
      0,
    ];
    slider.value = state.strength;
    $('.v-strength').hidden = !!condition.fixed;
    $('.v-normal').hidden = id !== 'normal';
    variant.hidden = !condition.options;
    variant.innerHTML = (condition.options || [])
      .map((label) => '<option>' + label + '</option>')
      .join('');
    variant.selectedIndex = state.variant;
    btn('list').querySelector('span').textContent = condition.label;
    btn('list').setAttribute('aria-label', condition.label + ' · Vælg synsforstyrrelse');
    $('.v-split span:last-of-type').textContent = condition.label;
    btn('compare').disabled = id === 'normal';
    for (const item of rail.children)
      item.setAttribute('aria-pressed', item.dataset.condition === id);
    const active = rail.querySelector('[aria-pressed=true]');
    if (!initial) {
      const x = active.offsetLeft - rail.scrollLeft;
      if (x < 0 || x + active.offsetWidth > rail.clientWidth)
        rail.scrollLeft = active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2;
      dismissTip();
    }
    compare(id !== 'normal' && comparing);
    strength();
    motion();
    arrows();
  }
  const actions = {
    camera: openCamera,
    startCamera() {
      dialog.close();
      pending = true;
      notice('Venter på kameraadgang …');
      camera.start();
    },
    virtual() {
      if (pending || state.scene === 'camera') {
        scene(previousScene);
        notice('Kamera slukket');
      } else actions.scenes();
    },
    vr: openVR,
    startVR() {
      dialog.close();
      scene('pano');
      compare(false);
      vr = true;
      xr.start();
    },
    scenes() {
      if (state.scene === 'camera') {
        scene(previousScene);
        return;
      }
      show(
        'Vælg virtuelt rum',
        '<button data-v="room">' +
          icon('room') +
          'Patientstue med sygeplejerske</button>' +
          panoButton(),
      );
    },
    room() {
      dialog.close();
      scene('room');
    },
    pano() {
      dialog.close();
      scene('pano');
    },
    close() {
      dialog.close();
    },
    info() {
      show(condition.title || condition.label, explanation(condition));
    },
    help() {
      show('Hjælp og sikkerhed', guide(!renderer.gl));
    },
    list() {
      show(
        'Vælg synsforstyrrelse',
        '<div class="v-all">' +
          conditions
            .map(
              (c) =>
                `<button data-condition="${c.id}" aria-pressed="${c.id === state.id}">${c.title || c.label}${c.id === state.id ? icon('check') : ''}</button>`,
            )
            .join('') +
          '</div>',
      );
    },
    compare() {
      compare(!comparing);
    },
    prev() {
      rail.scrollBy({
        left: -rail.clientWidth * 0.8,
        behavior: reduced.matches ? 'auto' : 'smooth',
      });
    },
    next() {
      rail.scrollBy({
        left: rail.clientWidth * 0.8,
        behavior: reduced.matches ? 'auto' : 'smooth',
      });
    },
    plus() {
      zoom(1.25);
    },
    minus() {
      zoom(0.8);
    },
    reset,
    hide() {
      visibility(true);
    },
    show() {
      visibility(false);
    },
    motion() {
      paused = !paused;
      motion();
    },
    async full() {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await root.requestFullscreen();
      } catch {
        notice('Brug Skjul menu for en friere visning.');
      }
    },
  };
  on(root, 'click', (e) => {
    const target = e.target.closest('button');
    if (target?.dataset.condition) {
      dialog.close();
      select(target.dataset.condition);
    } else if (target?.dataset.v) actions[target.dataset.v]();
    else if (e.target === dialog) dialog.close();
  });
  on(rail, 'scroll', arrows);
  on(slider, 'input', strength);
  on(variant, 'change', () => {
    state.variant = variant.selectedIndex;
    compare(comparing);
    queue();
  });
  on(dialog, 'close', queue);
  on(reduced, 'change', () => {
    paused = reduced.matches;
    motion();
  });
  on(document, 'fullscreenchange', () => {
    const full = document.fullscreenElement === root;
    btn('full').innerHTML = icon(full ? 'exit' : 'full');
    btn('full').title = full ? 'Afslut fuld skærm' : 'Fuld skærm';
    btn('full').setAttribute('aria-label', btn('full').title);
  });
  btn('full').hidden = !document.fullscreenEnabled || !root.requestFullscreen;
  on(line, 'pointerdown', (e) => {
    notice('');
    line.setPointerCapture(e.pointerId);
    splitDrag = true;
  });
  on(line, 'lostpointercapture', () => (splitDrag = false));
  on(line, 'pointermove', (e) => {
    if (splitDrag) setSplit((e.clientX - stage.getBoundingClientRect().left) / stage.clientWidth);
  });
  on(line, 'keydown', (e) => {
    const next = { ArrowLeft: state.split - 0.05, ArrowRight: state.split + 0.05, Home: 0, End: 1 }[
      e.key
    ];
    if (next !== undefined) {
      e.preventDefault();
      e.stopPropagation();
      setSplit(next);
    }
  });
  const view = $('.v-view');
  on(view, 'pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    view.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, moved: false };
  });
  on(view, 'pointermove', (e) => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    pan(dx, dy);
    drag = { x: e.clientX, y: e.clientY, moved: true };
  });
  on(view, 'pointerup', (e) => {
    if (!e.isPrimary || !drag) return;
    if (!drag.moved) {
      const bounds = stage.getBoundingClientRect();
      if (hidden) visibility(false);
      else
        setFocus(
          (e.clientX - bounds.left) / bounds.width,
          (e.clientY - bounds.top) / bounds.height,
        );
    }
    drag = null;
  });
  on(view, 'pointercancel', () => (drag = null));
  on(document, 'keydown', (e) => {
    if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.target.matches?.('input,select'))
      return;
    if (e.key.toLowerCase() === 'h' || (e.key === 'Escape' && hidden)) {
      visibility(!hidden);
      return;
    }
    if (e.target.closest('button,a')) return;
    const move = {
      ArrowRight: [-45, 0],
      ArrowLeft: [45, 0],
      ArrowDown: [0, -45],
      ArrowUp: [0, 45],
    }[e.key];
    if (move) {
      e.preventDefault();
      pan(...move);
    }
    if (e.key === '+' || e.key === '=') zoom(1.25);
    if (e.key === '-') zoom(0.8);
  });
  function leaveCamera() {
    if (pending || state.scene === 'camera') {
      scene(previousScene);
      visibility(false);
      notice('Kameraet er slukket.');
    }
  }
  on(document, 'visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      leaveCamera();
    } else queue();
  });
  on(window, 'pagehide', () => {
    leaveCamera();
    if (vr) {
      xr.stop();
      vr = false;
    }
  });
  on(window, 'pageshow', queue);
  on(camera.video, 'resize', queue);
  reset();
  select(state.id, true);
  setup(false);
  scene('room');
  const observer = new ResizeObserver(() => {
    size();
    arrows();
  });
  observer.observe(stage);
  observer.observe(rail);
  observer.observe($('.v-bottom'));
  for (const [name, src] of Object.entries({
    room: new URL('./vision-room.webp', import.meta.url),
    pano: new URL('./vision-pano.webp', import.meta.url),
  })) {
    on(images[name], 'load', () => {
      loaded.add(name);
      if (name === 'room') thumbs();
      queue();
    });
    on(images[name], 'error', () => {
      if (name === state.scene) notice('Billedet mangler. Skift rum eller brug kameraet.');
    });
    images[name].src = src;
  }
  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(frameId);
    clearTimeout(noticeTimer);
    camera.stop();
    xr.stop();
    renderer.dispose();
  };
}
