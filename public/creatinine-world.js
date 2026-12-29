import * as T from './three.module.min.js';
import { creatinineMolecule, nephron, filter, urinaryTract, toilet } from './creatinine-anatomy.js';
import { renalOrder } from './creatinine-data.js';
const V = (...xyz) => new T.Vector3(...xyz);
const smooth = (t) => T.MathUtils.smoothstep(t, 0, 1);

// Coordinates for close-ups at different scales. Fractions are measured
// along the actual vessel/tubule centerline, not between screen positions.
//                 model   start stop  end  seconds  centre x,y   field
const shots = {
  renal: ['body', 0, 0.56, 1, 1.65, -2.13, 3.54, 8.4],
  afferent: ['micro', 0, 0.59, 1, 1.3, -3.76, 1.81, 6.7],
  glomerulus: ['micro', 0, 0.57, 0.57, 1.65, -2.36, 1.8, 5.32],
  filter: ['filter', 0, 0.5, 1, 3.5, 0, 0, 9.3],
  capsule: ['micro', 0, 0.88, 1, 1.1, -1.99, 1.74, 5.72],
  proximal: ['micro', 0, 0.46, 1, 2.45, 0.26, 1.49, 6.6],
  loop: ['micro', 0, 0.53, 1, 2.64, 0.92, -2.27, 8.76],
  distal: ['micro', 0, 0.48, 1, 2.14, 2.52, 1.43, 6.65],
  collecting: ['micro', 0, 0.51, 1, 2, 3.17, -2.21, 10.36],
  papilla: ['body', 0, 0.96, 1, 1.16, -3.38, 3.55, 5.43],
  calyx: ['body', 0, 0.74, 1, 1.18, -3.2, 3.48, 5.24],
  pelvis: ['body', 0, 0.95, 1, 1.13, -2.92, 3.4, 7.58],
  ureter: ['body', 0, 0.53, 1, 2.56, -0.63, 1.14, 14.4],
  bladder: ['body', 0, 0.76, 1, 1.77, 0, -2.43, 6.84],
  urethra: ['body', 0, 1, 1, 2.14, 0, -3.74, 7.8],
  toilet: ['toilet', 0, 1, 1, 1.18, 0, 0.58, 10.1],
};
const order = [...renalOrder, 'toilet'];
order.splice(order.indexOf('capsule'), 0, 'filter');

export function shotSequence(from, to) {
  const first = order.indexOf(from),
    last = order.indexOf(to);
  const parts = [];
  let duration = 0;
  for (let i = Math.max(first, 0); i <= last; i++) {
    const id = order[i],
      [, start, stop, end, seconds] = shots[id];
    const a = first === i ? stop : start,
      b = last === i ? stop : end;
    if (b <= a) continue;
    const length = (seconds * (b - a)) / (end - start);
    parts.push({ id, start: a, end: b, at: duration, length });
    duration += length;
  }
  return { parts, duration };
}
function glow() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const g = tile.getContext('2d'),
    gradient = g.createRadialGradient(64, 64, 1, 64, 64, 64);
  for (const [u, color] of [
    [0, '#ffec7fff'],
    [0.27, '#ffd85de5'],
    [0.43, '#ffcc5380'],
    [0.64, '#ffcb4329'],
    [1, '#ffae2900'],
  ])
    gradient.addColorStop(u, color);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  return new T.Sprite(
    new T.SpriteMaterial({ map: new T.CanvasTexture(tile), depthWrite: false, transparent: true }),
  );
}
function lights(scene) {
  scene.add(new T.HemisphereLight(0xfff2ec, 0x6790a7, 1.45));
  for (const [x, y, z, c, strength] of [
    [-5, 6, 6, 0xffe6cc, 2.2],
    [3, 3, -4, 0xa7fbff, 3.5],
    [1, -3, 3, 0xffc7ba, 0.44],
  ]) {
    const light = new T.DirectionalLight(c, strength);
    light.position.set(x, y, z);
    scene.add(light);
  }
}

// A transparent foreground shares the full-screen viewport with the original
// blood game. It keeps the molecule legible even as the scale changes by orders
// of magnitude. The renal scenes replace the blood backdrop at the aorta.
export function createCreatinineWorld(canvas, { motion, onLocation, onError }) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.autoClear = false;
  const scene = new T.Scene(),
    foreground = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  const player = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 600);
  player.position.z = 300;
  lights(scene);
  lights(foreground);
  const models = { micro: nephron(), filter: filter(), body: urinaryTract(), toilet: toilet() };
  for (const m of Object.values(models)) scene.add(m.root);
  const actor = creatinineMolecule(),
    halo = glow();
  foreground.add(actor, halo);
  const pathDots = Array.from({ length: 11 }, () => {
    const dot = new T.Mesh(
      new T.SphereGeometry(1, 8, 6),
      new T.MeshBasicMaterial({ color: 0xffec8d }),
    );
    foreground.add(dot);
    return dot;
  });
  const point = V(),
    target = V(),
    offset = V(),
    aim = V();
  let active = null,
    flight = null,
    last = null,
    paused = true,
    raf,
    disposed = false,
    age = 0,
    impact = 0;
  const gl = renderer.getContext();
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const software =
    ext && /SwiftShader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  let width = 1,
    height = 1;
  function fit(camera, h) {
    camera.top = h * 0.5;
    camera.bottom = -camera.top;
    camera.right = (camera.top * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(
      Math.min(1.7, devicePixelRatio, Math.sqrt((software ? 290000 : 1550000) / (width * height))),
    );
    renderer.setSize(width, height, false);
    fit(player, height);
    wake();
  }
  function enter(id) {
    if (active === id) return;
    active = id;
    canvas.dataset.scene = id;
    for (const [name, m] of Object.entries(models)) m.root.visible = name === shots[id]?.[0];
    if (flight) onLocation(id);
  }
  function draw(dt) {
    const shot = shots[active];
    const t = motion.matches ? 0 : age;
    const size = Math.min(height, width);
    let radius = Math.min(84, size * 0.12);
    point.set(Math.sin(t * 0.81) * 0.04, Math.sin(t * 1.25) * 0.017, 0);
    renderer.clear();
    pathDots.forEach((d) => (d.visible = false));
    if (shot) {
      const [model, , stop, , , , , span] = shot;
      const m = models[model],
        path = m.paths[active];
      const u = flight ? flight.u : stop;
      path.getPointAt(u, point);
      const empty = active === 'urethra' ? smooth(u) : 0;
      if (active === 'toilet' && u === 1) impact += dt;
      m.update(t, empty, impact, u);
      const focus = model === 'filter' ? 0 : model === 'toilet' ? 0 : 0.22;
      aim.set(shot[5], shot[6], 0).lerp(point, focus);
      const field = span * Math.max(1, (0.74 * height) / width);
      const blend = dt > 0 && flight && flight.previous === model ? 1 - Math.exp(-dt * 5.2) : 1;
      target.lerp(aim, blend);
      fit(camera, T.MathUtils.lerp(camera.top * 2, field, blend));
      const yaw =
        (model === 'toilet' ? 0.36 : 0.105) + (motion.matches ? 0 : Math.sin(t * 0.38) * 0.071);
      const pitch = model === 'toilet' ? 0.55 : 0.11;
      offset.set(Math.sin(yaw), pitch, Math.cos(yaw)).normalize().multiplyScalar(36);
      camera.position.copy(target).add(offset);
      camera.lookAt(target);
      camera.updateMatrixWorld(true);
      renderer.render(scene, camera);
      point.project(camera);
      radius = Math.min(46, Math.max(23, size * 0.063));
      // Zoom the molecule down at the pore and enlarge it again in the capsule.
      if (model === 'filter') radius *= 0.34 + 0.46 * smooth(Math.abs(u - 0.5) * 3);
      if (active === 'toilet') radius *= 0.6;
      if (flight) {
        flight.previous = model;
        const spacing = (field * 0.017) / path.getLength();
        pathDots.forEach((dot, i) => {
          const s = u - spacing * (i + 3);
          if (s <= 0) return;
          dot.visible = true;
          path.getPointAt(s, dot.position).project(camera);
          dot.position.set((dot.position.x * width) / 2, (dot.position.y * height) / 2, -0.25);
          dot.scale.setScalar(radius * (0.084 - i * 0.007));
        });
      }
    }
    const x = (point.x * width) / 2,
      y = (point.y * height) / 2;
    actor.position.set(x, y, 0);
    actor.rotation.set(
      0.16 * Math.sin(0.85 * t),
      Math.sin(t * 0.76) * 0.68,
      0.22 * Math.sin(t * 0.61) - 0.48,
    );
    actor.scale.setScalar(radius / 2.26);
    halo.position.set(x, y, -radius - 1);
    halo.scale.setScalar(radius * (4.03 + 0.22 * Math.sin(t * 3)));
    renderer.clearDepth();
    renderer.render(foreground, player);
  }
  function tick(now) {
    raf = 0;
    if (disposed || document.hidden || paused) return;
    const dt = last === null ? 0 : Math.min(software ? 0.42 : 0.2, (now - last) / 1000);
    last = now;
    age += dt;
    let done;
    if (flight) {
      flight.age = motion.matches ? flight.duration : Math.min(flight.duration, flight.age + dt);
      const part = flight.parts.find((p) => p.at + p.length > flight.age) || flight.parts.at(-1);
      enter(part.id);
      const f = T.MathUtils.clamp((flight.age - part.at) / part.length, 0, 1);
      flight.u = T.MathUtils.lerp(part.start, part.end, f);
      if (flight.age >= flight.duration) {
        done = flight.done;
        flight = null;
      }
    }
    draw(dt);
    done?.();
    if (!motion.matches && !paused && !disposed && !raf) raf = requestAnimationFrame(tick);
  }
  function wake() {
    last = null;
    if (!disposed && !paused && !raf && !document.hidden) raf = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  motion.addEventListener('change', wake);
  canvas.addEventListener('webglcontextlost', onError);
  resize();
  return {
    software,
    show(id) {
      flight = null;
      if (id !== 'toilet') impact = 0;
      enter(shots[id] ? id : 'plasma');
      paused = false;
      wake();
    },
    travel(from, to, done) {
      flight = { ...shotSequence(from, to), age: 0, done };
      wake();
    },
    pause(value) {
      paused = value;
      if (!paused) wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      motion.removeEventListener('change', wake);
      canvas.removeEventListener('webglcontextlost', onError);
      const items = new Set();
      for (const tree of [scene, foreground])
        tree.traverse((o) => {
          if (o.isInstancedMesh) items.add(o);
          if (o.geometry) items.add(o.geometry);
          if (o.material) items.add(o.material);
          if (o.material?.map) items.add(o.material.map);
        });
      items.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
