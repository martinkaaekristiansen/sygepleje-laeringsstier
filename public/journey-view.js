import * as T from './three.module.min.js';
import { icon } from './journey-ui.js';

// Use the same input in all four worlds. Keyboard focus stays with the
// answer buttons; W/A/S/D are independent of arrow-key navigation.
export function bindLook(canvas, { read, change, center, drag = false }) {
  const events = new AbortController(),
    options = { signal: events.signal };
  const host = canvas.closest('.journey-game') || canvas;
  let start,
    tap,
    dragged = false;
  // A drag ending over an answer must not become a canvas pick.
  canvas.addEventListener(
    'click',
    (e) => {
      if (dragged && e.detail) e.stopImmediatePropagation();
    },
    options,
  );
  const adjust = (yaw, pitch) =>
    change(
      T.MathUtils.euclideanModulo(yaw + Math.PI, 2 * Math.PI) - Math.PI,
      T.MathUtils.clamp(pitch, -1.45, 1.45),
    );
  host.addEventListener(
    'keydown',
    (e) => {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target.closest('input,textarea,select,dialog,.blood-drawer')
      )
        return;
      const key = e.key.toLowerCase();
      const delta = { a: [0.15, 0], d: [-0.15, 0], w: [0, 0.12], s: [0, -0.12] }[key];
      if (key === 'home') center();
      else if (delta) {
        const look = read();
        if (!look) return;
        adjust(look.yaw + delta[0], look.pitch + delta[1]);
      } else return;
      e.preventDefault();
    },
    options,
  );
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      const value = read();
      if (!value) return;
      dragged = false;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: value.yaw, pitch: value.pitch };
      if (drag) canvas.setPointerCapture?.(e.pointerId);
    },
    options,
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!start || start.id !== e.pointerId) return;
      const dx = e.clientX - start.x,
        dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 4) return;
      dragged = start.moved = true;
      const gain = 2.7 / Math.max(300, Math.min(canvas.clientHeight, canvas.clientWidth));
      if (drag) adjust(start.yaw - dx * gain, start.pitch - dy * gain);
    },
    options,
  );
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (!start || start.id !== e.pointerId) return;
      if (!start.moved) {
        if (
          tap &&
          e.timeStamp - tap.time < 400 &&
          Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 27
        ) {
          center();
          tap = null;
        } else tap = { x: e.clientX, y: e.clientY, time: e.timeStamp };
      } else tap = null;
      start = null;
    },
    options,
  );
  for (const name of ['pointercancel', 'lostpointercapture'])
    canvas.addEventListener(
      name,
      () => {
        start = null;
      },
      options,
    );
  return () => events.abort();
}

const W = 1536,
  H = 1152,
  distance = 1.5,
  width = 2.35,
  height = (width * H) / W;
const visible = (el) => el && !el.closest('[hidden],[inert]') && el.getClientRects().length;
const words = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

// The selecting ray and panel are both in the local headset space. All
// camera turns and changes of biological scale therefore cancel out.
export function panelPoint(pose) {
  if (!pose) return;
  const { orientation: q, position: p } = pose.transform;
  const direction = new T.Vector3(0, 0, -1).applyQuaternion(new T.Quaternion(q.x, q.y, q.z, q.w));
  if (direction.z >= -0.001) return;
  const t = (-distance - p.z) / direction.z;
  if (t <= 0) return;
  return {
    x: (0.5 + (p.x + t * direction.x) / width) * W,
    y: (0.5 - (p.y + t * direction.y) / height) * H,
  };
}

function headsetPanel(host, rig, session, reference, customPanel) {
  const sheet = document.createElement('canvas');
  sheet.width = W;
  sheet.height = H;
  const ctx = sheet.getContext('2d'),
    texture = new T.CanvasTexture(sheet);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  const layer = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      fog: false,
      toneMapped: false,
    }),
  );
  layer.position.z = -distance;
  layer.renderOrder = 10000;
  rig.add(layer);
  const cursors = [0, 1, 2].map(() => {
    const cursor = new T.Mesh(
      new T.RingGeometry(0.008, 0.015, 24),
      new T.MeshBasicMaterial({
        color: 0xffdf71,
        depthTest: false,
        depthWrite: false,
        transparent: true,
        toneMapped: false,
        fog: false,
      }),
    );
    cursor.renderOrder = 10001;
    rig.add(cursor);
    return cursor;
  });
  const first = (selector) => [...host.querySelectorAll(selector)].find(visible);
  let ending = false,
    actions = [],
    key = '',
    checked = -Infinity,
    dwell = null,
    since = 0;
  function box(x, y, w, h, fill = '#021c28db', stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 24);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function text(value, x, y, w, font, color, lines = 1) {
    ctx.font = `600 ${font}px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    const parts = [''];
    for (const word of value.split(' ')) {
      const line = (parts.at(-1) + ' ' + word).trim();
      if (parts.length < lines && ctx.measureText(line).width > w) parts.push(word);
      else parts[parts.length - 1] = line;
    }
    parts.forEach((v, i) =>
      ctx.fillText(v, x, y + (i - (parts.length - 1) * 0.5) * font * 1.14, w),
    );
  }
  function button(x, y, w, h, label, click, el) {
    box(x, y, w, h, '#092732f5', '#9aefde');
    text(label, x + w / 2, y + h / 2, w - 38, 32, '#f3ffff', h > 88 ? 2 : 1);
    actions.push({ x, y, w, h, click, el });
  }
  function leave() {
    if (!ending) {
      ending = true;
      session.end().catch(() => {
        ending = false;
      });
    }
  }
  function refresh() {
    if (customPanel) {
      const { signature, draw } = customPanel();
      if (key === signature) return;
      key = signature;
      actions = [];
      dwell = null;
      ctx.clearRect(0, 0, W, H);
      draw({ box, text, button, leave, W, H });
      texture.needsUpdate = true;
      return;
    }
    if (first('.cr-intro')) {
      leave();
      return;
    }
    // Project the actual game state. No second scoring or persistence path.
    const result = first('.cr-result,.blood-result,.digest-result,.blood-confirm');
    const title =
      words(
        result?.querySelector('h1,h2') ||
          first('.cr-location h1,.digest-panel h1,.digest-panel h2'),
      ) || 'På vej';
    const status = first('.cr-stats');
    const stats = [
      words(status?.firstElementChild),
      words(status?.querySelector('[data-count],[data-progress-copy]')),
      status
        ?.querySelector('.cr-lives')
        ?.getAttribute('aria-label')
        ?.replace(' af 2 liv tilbage', ' liv'),
    ]
      .filter(Boolean)
      .join(' · ');
    const info = words(
      result?.querySelector('p') ||
        first('.cr-explain,.oxygen-announcement,.digest-feedback,.oxygen-feedback') ||
        first('.digest-learning,.blood-world-caption,[data-note]'),
    );
    const prompt = words(
      first('.digest-exam-question') ||
        first('.cr-answers > h2,[data-question],.blood-game .cr-answers > p'),
    );
    const buttons = [
      ...host.querySelectorAll(
        '.cr-options button,.cr-answers > button,.cr-result button,.blood-result button,.digest-result button,.blood-confirm button,.oxygen-repeat',
      ),
    ]
      .filter((el) => visible(el) && !el.disabled)
      .slice(0, 6);
    const signature = JSON.stringify([title, stats, info, prompt, buttons.map(words)]);
    if (signature === key && actions.slice(1).every((a) => a.el?.isConnected)) return;
    key = signature;
    actions = [];
    dwell = null;
    ctx.clearRect(0, 0, W, H);
    box(95, 48, W - 190, 225);
    text(title, W / 2, 104, W - 620, 44, '#ffe181');
    text(stats, 258, 105, 260, 28, '#9aefde');
    text(info, W / 2, 199, W - 264, 31, '#f4fcff', 3);
    button(W - 318, 70, 194, 68, 'Afslut VR', leave);
    if (prompt || buttons.length) {
      const rows = buttons.length > 3 ? 2 : 1,
        columns = Math.ceil(buttons.length / rows);
      const top = H - 62 - rows * 126;
      if (prompt) {
        box(95, top - 115, W - 190, 105);
        text(prompt, W / 2, top - 63, W - 246, 32, 'white', 2);
      }
      const span = (W - 174) / Math.max(1, columns);
      buttons.forEach((el, i) =>
        button(
          96 + (i % columns) * span,
          top + Math.floor(i / columns) * 126,
          span - 18,
          112,
          words(el),
          () => {
            if (visible(el) && !el.disabled) el.click();
          },
          el,
        ),
      );
    }
    texture.needsUpdate = true;
  }
  const hit = (p) =>
    p && actions.find((a) => p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h);
  const aim = (frame, source) =>
    panelPoint(
      source?.targetRaySpace
        ? frame.getPose(source.targetRaySpace, reference())
        : frame.getViewerPose(reference()),
    );
  function select(e) {
    const target = hit(aim(e.frame, e.inputSource));
    if (target) {
      target.click();
      checked = -Infinity;
      dwell = null;
    }
  }
  session.addEventListener('select', select);
  return {
    update(stamp, frame) {
      if (stamp - checked > 120) {
        refresh();
        checked = stamp;
      }
      const sources = Array.from(session.inputSources).filter((s) => s.targetRayMode !== 'screen');
      // Hands and controllers select with a click/pinch. A headset without
      // any input source can select by holding the gaze cursor on a button.
      if (!sources.length) sources.push(null);
      cursors.forEach((cursor, i) => {
        const point = i < sources.length && aim(frame, sources[i]);
        cursor.visible = !!point && point.x >= 0 && point.x <= W && point.y >= 0 && point.y <= H;
        if (!cursor.visible) {
          if (!i) dwell = null;
          return;
        }
        cursor.position.set(
          (point.x / W - 0.5) * width,
          (0.5 - point.y / H) * height,
          -distance + 0.002,
        );
        const target = hit(point);
        cursor.material.color.setHex(target ? 0x9aefde : 0xffdf71);
        cursor.scale.setScalar(1);
        if (!i && (!session.inputSources.length || sources[0]?.targetRayMode === 'gaze')) {
          if (dwell !== target) {
            dwell = target;
            since = stamp;
          }
          if (target) {
            cursor.scale.setScalar(1 + Math.min(1, (stamp - since) / 1800));
            if (stamp - since >= 1800) {
              target.click();
              checked = -Infinity;
              dwell = null;
            }
          }
        }
      });
    },
    dispose() {
      session.removeEventListener('select', select);
      for (const obj of [layer, ...cursors]) {
        rig.remove(obj);
        obj.material.dispose();
        obj.geometry.dispose();
      }
      texture.dispose();
    },
  };
}

// Desktop rendering is still demand driven. During an XR session Three.js
// owns the frame clock, including when the teaching animation is paused.
export function journeyView(renderer, resize, customPanel) {
  const canvas = renderer.domElement,
    host = canvas.closest('.journey-game');
  const pending = new Map(),
    rig = new T.Group(),
    eye = new T.PerspectiveCamera(75, 1, 0.008, 450);
  rig.add(eye);
  let serial = 0,
    session,
    panel,
    disposed = false,
    latest,
    button,
    notice,
    currentScene;
  function request(fn) {
    const id = ++serial;
    const job = {
      fn,
      fire: (t) => {
        if (pending.delete(id) && !disposed) fn(t);
      },
    };
    pending.set(id, job);
    if (!session) job.raf = requestAnimationFrame(job.fire);
    return id;
  }
  function cancel(id) {
    const job = pending.get(id);
    if (job?.raf) cancelAnimationFrame(job.raf);
    pending.delete(id);
  }
  function render(scene, camera) {
    latest = { scene, camera };
    if (!session) renderer.render(scene, camera);
  }
  function frame(t, xrFrame) {
    if (!session || session.visibilityState === 'hidden' || !xrFrame || disposed || !panel) return;
    for (const job of [...pending.values()]) job.fire(t);
    if (!latest || !session || disposed) return;
    const { scene, camera } = latest;
    if (currentScene !== scene) {
      scene.add(rig);
      currentScene = scene;
    }
    rig.position.copy(camera.position);
    rig.quaternion.copy(camera.quaternion);
    rig.updateMatrixWorld(true);
    panel.update(t, xrFrame);
    if (session && !disposed) renderer.render(scene, eye);
  }
  function restore() {
    renderer.setAnimationLoop(null);
    renderer.xr.enabled = false;
    session = null;
    panel?.dispose();
    panel = null;
    rig.removeFromParent();
    currentScene = null;
    if (host) {
      delete host.dataset.vr;
      if (!disposed) host.dispatchEvent(new Event('journey-view-change', { bubbles: true }));
    }
    if (!disposed) {
      for (const job of pending.values()) if (!job.raf) job.raf = requestAnimationFrame(job.fire);
      resize();
      if (latest) render(latest.scene, latest.camera);
    }
  }
  async function enter() {
    if (session || disposed || !latest) return;
    button.disabled = true;
    notice?.remove();
    let active;
    try {
      active = await navigator.xr.requestSession('immersive-vr');
      if (disposed) {
        await active.end();
        return;
      }
      session = active;
      for (const job of pending.values()) {
        cancelAnimationFrame(job.raf);
        job.raf = null;
      }
      renderer.xr.enabled = true;
      renderer.xr.setReferenceSpaceType('local');
      renderer.xr.setFramebufferScaleFactor(0.84);
      await renderer.xr.setSession(session);
      if (disposed || active !== session) {
        await active.end();
        return;
      }
      active.addEventListener('end', restore, { once: true });
      panel = headsetPanel(host, rig, session, () => renderer.xr.getReferenceSpace(), customPanel);
      host.dataset.vr = 'active';
      host.dispatchEvent(new Event('journey-view-change', { bubbles: true }));
      renderer.setAnimationLoop(frame);
    } catch {
      if (active) {
        await active.end().catch(() => {});
        if (session) restore();
      }
      if (!disposed) {
        notice?.remove();
        notice = document.createElement('div');
        notice.className = 'journey-notice';
        notice.setAttribute('role', 'status');
        notice.textContent =
          'VR kunne ikke starte. Tjek headsettet og browserens tilladelse. Du kan fortsætte her.';
        host.append(notice);
        const current = notice;
        setTimeout(() => current.remove(), 5500);
      }
    } finally {
      button.disabled = false;
    }
  }
  if (host && navigator.xr?.isSessionSupported) {
    button = document.createElement('button');
    button.type = 'button';
    button.hidden = true;
    button.setAttribute('aria-label', 'Start VR');
    button.title = 'Start VR';
    button.dataset.xr = '';
    button.innerHTML = icon('vr');
    host.querySelector('.cr-tools')?.prepend(button);
    button.addEventListener('click', enter);
    const check = () =>
      navigator.xr
        .isSessionSupported('immersive-vr')
        .then((ok) => {
          if (!disposed) button.hidden = !ok;
        })
        .catch(() => {
          button.hidden = true;
        });
    void check();
    navigator.xr.addEventListener?.('devicechange', check);
    button.cleanup = () => navigator.xr.removeEventListener?.('devicechange', check);
  }
  return {
    request,
    cancel,
    render,
    get active() {
      return !!session;
    },
    dispose() {
      disposed = true;
      if (session) {
        session.removeEventListener('end', restore);
        session.end().catch(() => {});
        restore();
      }
      for (const id of pending.keys()) cancel(id);
      button?.cleanup();
      button?.remove();
      notice?.remove();
    },
  };
}
