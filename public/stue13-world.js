import * as T from './three.module.min.js';
import { buildRoom } from './stue13-room.js';
import { paint } from './stue13-model.js';
import { radioIcon } from './stue13-tuner.js';
import { available, clock, milestones, vitals } from './stue13-engine.js';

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
  drawers: [
    [1.68, 0.608, -0.083],
    [0.83, 0.8, 0.39],
    [0.84, 1.21, 1.182],
  ],
  left: [
    [-2.265, 0.48, -0.242],
    [0.412, 0.692, 0.366],
    [-1.28, 1.052, 0.748],
  ],
  right: [
    [-1.81, 0.48, -0.598],
    [0.382, 0.692, 0.336],
    [-1.25, 1.095, 0.59],
  ],
  poster: [
    [-1.96, 1.56, 2.77],
    [0.99, 0.91, 0.089],
    [-1.833, 1.586, 1.187],
  ],
  chartAB: [
    [3.16, 1.62, 1.31],
    [0.123, 0.928, 1.009],
    [1.488, 1.554, 1.41],
  ],
  cupboard: [
    [-0.555, 1.56, 2.376],
    [0.834, 0.871, 0.228],
    [-0.706, 1.51, 0.91],
  ],
  light: [
    [0.597, 1.435, 2.55],
    [1.047, 0.973, 0.182],
    [0.427, 1.45, 0.95],
  ],
  floor: [
    [1.64, 0.086, 1.54],
    [0.383, 0.265, 0.368],
    [1.186, 0.524, 1.121],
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
  radio: [
    [-3.03, 0.988, 0.53],
    [0.26, 0.33, 0.54],
    [-2.095, 1.245, 0.823],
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
  key === 'bed'
    ? s.done.includes('bed') && !available(s, 'reassess')
    : key === 'call' && s.done.includes('call');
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
    const parent = ['poster', 'light', 'cupboard'].includes(id) ? room.rear : world;
    parent.add(box);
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
    parent.add(pin);
    pins[id] = pin;
  }
  const sight = V(),
    eye = V(),
    aim = V(),
    orientation = new T.Quaternion(),
    basis = new T.Matrix4(),
    temp = V(),
    up = V(0, 1, 0);
  let width,
    height,
    ratio = software ? 0.68 : 1,
    angle = 0,
    highlighted = null,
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
  // The starting viewpoint is by the wall. Step clear of the worktop as
  // the player turns around, keeping both walls in reach on a narrow phone.
  const forward = Math.atan2(0.93, 3.91);
  function setEye(yaw) {
    const shift = T.MathUtils.smoothstep(-Math.cos(yaw), -0.74, -0.04);
    eye.set(-1.11 + 0.49 * shift, 1.68, 2.183 - 1.328 * shift);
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
    camera.fov = target ? (wide ? 42 : 55) : clamp(101 / camera.aspect, 55, 74);
    if (target) {
      eye.set(...target.at(-1));
      aim.set(...target[0]);
      if (focus === 'radio' && camera.aspect < 0.75) {
        // Fit the whole receiver above the controls on tall phones.
        eye.lerp(aim, 1 - Math.min(1.65, 0.75 / camera.aspect));
      }
      // Shift the composition to the left of the notebook.
      if (wide)
        aim.addScaledVector(
          temp.copy(aim).sub(eye).cross(up).normalize(),
          eye.distanceTo(aim) * 0.183 * camera.aspect,
        );
      else if (height > width)
        aim.y -= eye.distanceTo(aim) * Math.min(0.36, (Math.min(width - 12, 490) * 0.63) / height);
    } else {
      const yaw = angle - forward;
      setEye(yaw);
      aim.copy(eye).add(temp.set(-4.02 * Math.sin(yaw), pitch - 0.55, -4.02 * Math.cos(yaw)));
    }
    orientation.setFromRotationMatrix(basis.lookAt(eye, aim, up));
    camera.updateProjectionMatrix();
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(host);
  resize();
  camera.position.copy(eye);
  camera.quaternion.copy(orientation);
  function setFocus(key) {
    if (key === focus) return;
    focus = key;
    if (key) highlighted = null;
    if (!mode) frame();
  }
  function steer(dx, dy) {
    angle += dx;
    pitch = clamp(pitch + dy, -4.64, 2.65);
    highlighted = null;
    frame();
  }
  function centre() {
    highlighted = null;
    angle = pitch = 0;
    frame();
  }
  function turn() {
    highlighted = null;
    angle = Math.cos(angle - forward) > 0 ? Math.PI + forward : 0;
    pitch = 0;
    frame();
  }
  function guideTo(id) {
    if (!spots[id]) return;
    const [x, y, z] = spots[id][0];
    setEye(z > 1 ? Math.PI : 0);
    const yaw = Math.atan2(eye.x - x, eye.z - z);
    angle = forward + yaw;
    pitch = 0.55 + ((y - eye.y) * 4.02) / Math.hypot(x - eye.x, eye.z - z);
    highlighted = id;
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
      : !(id === 'floor' && s.items.includes('paper')) &&
          !down(id, s) &&
          (!['band', 'drain'].includes(id) || s.done.includes('bed'));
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
    steer(dx / Math.min(height, width * 0.91), (dy * 5) / height);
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
    const { s, panel, radio } = now;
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
    const text =
      clock(s.time) +
      '   /   ' +
      (!s.done.includes('call')
        ? 'Aktivér akutkaldet'
        : s.reassessed
          ? 'Dør og nødkald'
          : available(s, 'reassess')
            ? 'Revurdér Anna'
            : 'Nattevagt   ' + s.done.length + ' af ' + milestones.length);
    const stamp = text + (radio ? radio.status + radio.channel : '');
    if (lastHud !== stamp) {
      const c = hud.image.getContext('2d');
      c.fillStyle = '#081921';
      c.fillRect(0, 0, 960, 110);
      c.fillStyle = '#a5fff0';
      c.font = 'bold 34px Arial';
      c.fillText(text, 25, 66, radio ? 458 : 663);
      if (radio) {
        c.fillStyle = '#173947';
        c.beginPath();
        c.roundRect(501, 16, 191, 78, 22);
        c.fill();
        radioIcon(c, 518, 33, 42);
        c.fillStyle = '#fff';
        c.fillText(
          radio.channel ? (radio.status === 'playing' ? '▶︎ ' : 'Ⅱ ') + radio.channel : 'Radio',
          580,
          68,
          97,
        );
      }
      c.fillStyle = '#fff';
      c.fillText('Spor    |    Ⅱ', 728, 66, 209);
      hud.needsUpdate = true;
      lastHud = stamp;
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
        if (hit)
          actions.act(
            hit.uv.x > 0.9
              ? 'pause'
              : read().radio && hit.uv.x >= 0.52 && hit.uv.x <= 0.73
                ? 'listen'
                : 'notes',
          );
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
    room.rear.position.set(0, 0, 0);
    room.rear.rotation.y = 0;
    room.rear.scale.setScalar(1);
    display.visible = bar.visible = false;
    controllers.forEach(({ line }) => (line.visible = false));
    if (!disposed) {
      resize();
      camera.position.copy(eye);
      camera.quaternion.copy(orientation);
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
    world.position.set(ar ? 0 : 0.7, ar ? -0.39 : -1.62, ar ? -1.31 : -1.84);
    room.shell.visible = !ar;
    if (ar) {
      // Fold the rear wall down to a low, front-facing display in the open
      // miniature. Its targets and lights share the same transformation.
      room.rear.position.set(-0.48, -0.45, 3.8);
      room.rear.rotation.y = Math.PI;
      room.rear.scale.setScalar(0.49);
    }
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
      camera.quaternion.slerp(orientation, a);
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
    const task = !s.done.includes('call')
      ? 'call'
      : highlighted || (s.reassessed ? 'door' : available(s, 'reassess') ? 'bed' : null);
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
    const moving =
      1 - Math.abs(camera.quaternion.dot(orientation)) + camera.position.distanceToSquared(eye) >
      0.00001;
    if (!mode && !dirty && !moving) {
      if (reduced && room.rain.image && room.rain.userData.drawn) return;
      if (ms - lastRender < (software ? 360 : panel ? 50 : 16)) return;
    }
    if (room.rain.image) room.rain.userData.drawn = true;
    dirty = false;
    lastRender = ms;
    room.update(ms * 0.001, s, reduced, now.slot, reduced || mode ? 0 : now.lightning, now.radio);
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
    turn,
    guideTo,
    enter,
    get inXR() {
      return !!mode;
    },
    changed() {
      dirty = true;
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
