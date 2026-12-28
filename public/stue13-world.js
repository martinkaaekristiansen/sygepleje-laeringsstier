import * as T from './three.module.min.js';
import { buildRoom } from './stue13-room.js';
import { paint } from './stue13-model.js';
import { clock, next, tasks, vitals } from './stue13-engine.js';

// Target, pick volume and close-up viewpoint in room coordinates.
const spots = {
  call: [
    [0.55, 1.26, -2.28],
    [0.28, 0.34, 0.12],
    [-0.08, 1.53, -1.23],
  ],
  bed: [
    [0, 1.12, -1.63],
    [0.87, 0.36, 0.78],
    [-0.966, 1.64, -0.71],
  ],
  band: [
    [-0.339, 1.028, -0.913],
    [0.263, 0.24, 0.31],
    [-0.926, 1.42, -0.49],
  ],
  drain: [
    [-0.647, 0.597, -0.973],
    [0.171, 0.544, 0.43],
    [-1.42, 0.84, -0.424],
  ],
  chart: [
    [-0.036, 0.842, 0.31],
    [0.417, 0.522, 0.172],
    [-0.29, 1.09, 1.097],
  ],
  monitor: [
    [-1.045, 1.49, -1.72],
    [0.66, 0.47, 0.23],
    [-1.32, 1.61, -0.722],
  ],
  cart: [
    [1.74, 1.123, -0.216],
    [1, 0.68, 0.622],
    [0.9, 1.46, 0.75],
  ],
  iv: [
    [0.96, 1.88, -1.28],
    [0.54, 0.56, 0.27],
    [0.242, 1.654, -0.19],
  ],
  blood: [
    [-2.46, 1.19, -0.714],
    [0.85, 0.498, 0.596],
    [-1.534, 1.51, 0.188],
  ],
  door: [
    [2.565, 1.27, -2.2],
    [0.84, 1.25, 0.25],
    [1.764, 1.56, -0.88],
  ],
};
const V = (...a) => new T.Vector3(...a);
const clamp = T.MathUtils.clamp;
const down = (key, s) =>
  key === 'bed' ? s.done.includes('bed') : key === 'call' ? s.done.includes('call') : false;
export function createWorld(host, panel, markers, read, actions) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  const canvas = renderer.domElement;
  host.prepend(canvas);
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info');
  const software =
    !!info && /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  let lastRender = -Infinity,
    dirty = true,
    previousHR = 0,
    count = 0;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 1, 0.022, 30);
  const world = new T.Group();
  scene.add(world);
  const room = buildRoom(world),
    ray = new T.Raycaster(),
    picks = [],
    pins = {},
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const texture = paint(96, 96, (c) => {
    c.lineWidth = 5;
    c.strokeStyle = '#fff';
    c.fillStyle = '#061522a0';
    c.beginPath();
    c.arc(48, 48, 38, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(48, 48, 12, 0, Math.PI * 2);
    c.fill();
  });
  const invisible = new T.MeshBasicMaterial({ visible: false });
  for (const [id, [pos, size]] of Object.entries(spots)) {
    const box = new T.Mesh(new T.BoxGeometry(...size), invisible);
    box.name = id;
    box.position.set(...pos);
    world.add(box);
    picks.push(box);
    const pin = new T.Sprite(
      new T.SpriteMaterial({
        map: texture,
        depthTest: false,
        depthWrite: false,
        transparent: true,
      }),
    );
    pin.position.copy(box.position);
    pin.scale.setScalar(0.156);
    pin.renderOrder = 10;
    world.add(pin);
    pins[id] = pin;
  }
  const sight = V(),
    eye = V(),
    aim = V(),
    look = V(),
    temp = V(),
    up = V(0, 1, 0);
  let width,
    height,
    ratio = software ? 0.68 : 1,
    angle = 0,
    pitch = 0,
    previous = 0,
    focus = null,
    drag = null,
    mode = '',
    session,
    disposed = false,
    live = true,
    slow = 0;
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height || mode) return;
    camera.aspect = width / height;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.65, Math.sqrt(2350000 / (width * height))) * ratio,
    );
    renderer.setSize(width, height, false);
    frame();
  }
  function frame() {
    dirty = true;
    if (!width || !height) return;
    const wide = width > 760 && camera.aspect > 1.17;
    const target =
      focus === 'won'
        ? [
            [2.34, 1.26, -3],
            [2.25, 1.4, -0.78],
          ]
        : focus && spots[focus];
    camera.fov = target ? (wide ? 42 : 55) : clamp(89 / camera.aspect, 51, 70);
    if (target) {
      eye.set(...target.at(-1));
      aim.set(...target[0]);
      // Shift the composition to the left of the notebook.
      if (wide)
        aim.addScaledVector(
          temp.copy(aim).sub(eye).cross(up).normalize(),
          eye.distanceTo(aim) * 0.183 * camera.aspect,
        );
      else if (height > width)
        aim.y -= eye.distanceTo(aim) * Math.min(0.36, (Math.min(width - 12, 490) * 0.63) / height);
    } else {
      eye.set(-1.11, 1.68, 2.71);
      aim.set(-0.18, 1.13, -1.2);
      temp.copy(aim).sub(eye).applyAxisAngle(up, angle);
      temp.y += pitch;
      aim.copy(eye).add(temp);
    }
    camera.updateProjectionMatrix();
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(host);
  resize();
  camera.position.copy(eye);
  look.copy(aim);
  function setFocus(key) {
    if (key === focus) return;
    focus = key;
    if (!mode) frame();
  }
  function steer(dx, dy) {
    angle = clamp(angle + dx, -0.99, 1.27);
    pitch = clamp(pitch + dy, -1.34, 1.7);
    frame();
  }
  function centre() {
    angle = pitch = 0;
    frame();
  }
  function guideTo(id) {
    // Turn toward a clue without collecting it for the player.
    if (!spots[id]) return;
    const [x, y, z] = spots[id][0];
    angle = Math.atan2(0.93, 3.91) - Math.atan2(x + 1.11, 2.71 - z);
    pitch = 0.55 + ((y - 1.68) * 4.02) / Math.hypot(x + 1.11, 2.71 - z);
    frame();
  }
  function cast() {
    const { s } = read();
    const hits = ray.intersectObjects(picks, false);
    return hits.find((h) => visible(h.object.name, s))?.object.name;
  }
  function visible(id, s) {
    return !s.done.includes('call')
      ? id === 'call'
      : !down(id, s) && (!['band', 'drain'].includes(id) || s.done.includes('bed'));
  }
  function pointing(e) {
    ray.setFromCamera({ x: (e.clientX / width) * 2 - 1, y: 1 - (e.clientY / height) * 2 }, camera);
    return cast();
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || read().panel) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, moved: false };
  };
  canvas.onpointermove = (e) => {
    if (!drag) {
      canvas.style.cursor = pointing(e) ? 'pointer' : 'grab';
      return;
    }
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    drag = { x: e.clientX, y: e.clientY, moved: true };
    steer(dx / height, (dy * 4) / height);
  };
  canvas.onpointerup = (e) => {
    if (drag && !drag.moved) {
      const id = pointing(e);
      if (id) actions.visit(id);
    }
    drag = null;
  };
  canvas.onpointercancel = () => {
    drag = null;
  };
  const hud = paint(960, 110, () => {});
  const instruments = new T.CanvasTexture(panel);
  instruments.colorSpace = T.SRGBColorSpace;
  function surface(map, w, h) {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false }),
    );
    scene.add(m);
    m.visible = false;
    m.renderOrder = 20;
    return m;
  }
  const display = surface(instruments, 0.84, 1.058),
    bar = surface(hud, 1.15, 0.132);
  let lastHud = '',
    recenter = true;
  function updateVR(now) {
    const { s, panel } = now;
    const xrCam = renderer.xr.getCamera();
    if (!display.visible && panel) recenter = true;
    display.visible = !!panel;
    bar.visible = !panel;
    if (recenter || !panel) {
      const layer = panel ? display : bar;
      layer.position.copy(xrCam.position);
      layer.quaternion.copy(xrCam.quaternion);
      if (panel) {
        const mobile = mode === 'immersive-ar';
        const aspect = width / height;
        const scale = mobile ? Math.min(0.68, aspect * 0.87) : 1;
        layer.scale.setScalar(scale);
        layer.translateZ(-1.35);
      } else {
        bar.scale.setScalar(mode === 'immersive-ar' ? 0.53 : 1);
        layer.translateZ(-1.36);
        layer.translateY(mode === 'immersive-ar' ? 0.315 : 0.483);
      }
      recenter = false;
    }
    const text = clock(s.time) + '   /   ' + (tasks[next(s)]?.[1] || 'Afsluttet');
    if (lastHud !== text) {
      const c = hud.image.getContext('2d');
      c.fillStyle = '#081921';
      c.fillRect(0, 0, 960, 110);
      c.fillStyle = '#a5fff0';
      c.font = 'bold 34px Arial';
      c.fillText(text, 25, 66, 663);
      c.fillStyle = '#fff';
      c.fillText('Spor    |    Ⅱ', 728, 66, 209);
      hud.needsUpdate = true;
      lastHud = text;
    }
  }
  const controllers = [0, 1].map((i) => {
    const ctrl = renderer.xr.getController(i);
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints([V(), V(0, 0, -1)]),
      new T.LineBasicMaterial({
        color: 0x81fff0,
        depthTest: false,
        transparent: true,
        opacity: 0.76,
      }),
    );
    line.renderOrder = 22;
    ctrl.add(line);
    scene.add(ctrl);
    ctrl.addEventListener('select', () => {
      ray.setFromXRController(ctrl);
      if (read().panel) {
        const hit = ray.intersectObject(display, false)[0];
        if (hit) actions.press(hit.uv.x, 1 - hit.uv.y);
        else recenter = true;
      } else {
        const hit = ray.intersectObject(bar, false)[0];
        if (hit) actions.act(hit.uv.x > 0.9 ? 'pause' : 'notes');
        else {
          const id = cast();
          if (id) actions.visit(id);
          else actions.act('map');
        }
      }
    });
    return { ctrl, line };
  });
  function restore() {
    mode = '';
    session = null;
    renderer.xr.enabled = false;
    host.parentElement?.classList.remove('xr');
    world.position.set(0, 0, 0);
    world.scale.setScalar(1);
    world.traverse((o) => {
      if (o.isPointLight && o.userData.original) {
        Object.assign(o, o.userData.original);
        delete o.userData.original;
      }
    });
    room.shell.visible = true;
    display.visible = bar.visible = false;
    controllers.forEach(({ line }) => (line.visible = false));
    if (!disposed) {
      resize();
      camera.position.copy(eye);
      look.copy(aim);
      actions.exitXR();
    }
  }
  async function enter(kind) {
    const active = await navigator.xr.requestSession(kind, { optionalFeatures: ['local-floor'] });
    if (disposed) {
      await active.end();
      return;
    }
    session = active;
    mode = kind;
    host.parentElement.classList.add('xr');
    const ar = mode === 'immersive-ar',
      scale = ar ? 0.205 : 1;
    world.scale.setScalar(scale);
    world.position.set(ar ? 0 : 0.7, ar ? -0.39 : -1.62, ar ? -1.31 : -2.27);
    room.shell.visible = !ar;
    // Preserve the photometry of the miniature when using passthrough.
    if (ar)
      world.traverse((o) => {
        if (o.isPointLight) {
          o.userData.original = { intensity: o.intensity, distance: o.distance };
          o.intensity *= scale ** 2;
          o.distance *= scale;
        }
      });
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    camera.position.set(0, 0, 0);
    camera.quaternion.identity();
    active.addEventListener(
      'end',
      () =>
        queueMicrotask(() => {
          if (mode) restore();
        }),
      { once: true },
    );
    try {
      await renderer.xr.setSession(active);
      recenter = true;
    } catch (e) {
      await active.end().catch(() => {});
      if (mode) restore();
      throw e;
    }
  }
  function tick(ms) {
    if (!live || disposed) return;
    const now = read(),
      { s, panel, paused } = now;
    const step = Math.min(250, ms - previous);
    previous = ms;
    if (paused && !mode) return;
    if (!mode) {
      if (!software && ratio > 0.6) {
        slow = step > 45 ? slow + 1 : Math.max(0, slow - 1);
        if (slow >= 12) {
          ratio *= 0.76;
          slow = 0;
          resize();
        }
      }
      const a = reduced || step <= 0 ? 1 : 1 - Math.exp(-step * 0.012);
      camera.position.lerp(eye, a);
      look.lerp(aim, a);
      camera.lookAt(look);
      camera.updateMatrixWorld();
    } else {
      updateVR(now);
      for (const { ctrl, line } of controllers) {
        line.visible = ctrl.visible;
        if (ctrl.visible) {
          ray.setFromXRController(ctrl);
          line.scale.z =
            ray.intersectObjects(panel ? [display] : [bar, ...picks], false)[0]?.distance || 2.4;
        }
      }
    }
    const task = tasks[next(s)]?.[0];
    for (const [id, pin] of Object.entries(pins)) {
      const show = !panel && visible(id, s),
        mark = markers[id];
      pin.visible = !!mode && show;
      if (mode) {
        pin.material.color.set(id === task ? 0x70ffe7 : 0xffffff);
        continue;
      }
      sight.copy(pin.position).project(camera);
      const x = ((sight.x + 1) * width) / 2,
        y = ((1 - sight.y) * height) / 2;
      mark.hidden = !show || sight.z > 1 || x < 8 || x > width - 8 || y < 55 || y > height - 79;
      if (id === task)
        host.parentElement.dataset.side = mark.hidden && show ? (x < 0 ? 'left' : 'right') : '';
      if (!mark.hidden) {
        mark.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
        mark.classList.toggle('target', id === task);
      }
    }
    const hr = vitals(s)[0];
    if (hr !== previousHR || count !== s.done.length) {
      dirty = true;
      previousHR = hr;
      count = s.done.length;
    }
    const moving = look.distanceToSquared(aim) + camera.position.distanceToSquared(eye) > 0.00001;
    if (!mode && !dirty && !moving) {
      if (reduced && room.rain.image && room.rain.userData.drawn) return;
      if (ms - lastRender < (software ? 360 : panel ? 50 : 16)) return;
    }
    if (room.rain.image) room.rain.userData.drawn = true;
    dirty = false;
    lastRender = ms;
    room.update(ms * 0.001, s, reduced);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(tick);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    live = false;
    actions.lost();
  });
  return {
    setFocus,
    centre,
    steer,
    guideTo,
    enter,
    get inXR() {
      return !!mode;
    },
    changed() {
      instruments.needsUpdate = true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      watcher.disconnect();
      renderer.setAnimationLoop(null);
      session?.end().catch(() => {});
      const resources = new Set();
      scene.traverse((o) => {
        if (o.material) {
          resources.add(o.material);
          if (o.material.map) resources.add(o.material.map);
        }
        if (o.geometry) resources.add(o.geometry);
      });
      resources.forEach((o) => o.dispose());
      renderer.dispose();
    },
  };
}
