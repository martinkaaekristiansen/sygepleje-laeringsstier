import * as T from './three.module.min.js';
import { bindLook, journeyView } from './journey-view.js';
import { oralCavity, buildAlveolus, buildCarina } from './oxygen-anatomy.js';
import { createOxygenNetwork, alveolarLandmarks } from './oxygen-network.js';
import { renalLumen, renalPath, routePoint } from './creatinine-anatomy.js';
import { createValve, VALVE_ANATOMY } from './journey-valves.js';
import { createGeometryLoader } from './journey-geometry-loader.js';
import { chamberFeatures, chamberPlan } from './journey-chambers.js';
import { cardiacPath, mountValveSeats } from './oxygen-heart.js';
import { buildBloodStream } from './oxygen-flow.js';
import { valveOpening } from './journey-physiology.js';
import { buildDetailedFace } from './digestion-face.js';
import { buildSwallowAnatomy } from './digestion-swallow.js';
import { MUCOSA_REGIONS } from './digestion-mucosa.js';
import { buildWall, solid, place, batch, rand, V } from './atlas-tissue.js';
import { bloodCells, calculus, lungFluid, flecks } from './atlas-pathology.js';

const { PI, sin, cos } = Math;
const clamp = T.MathUtils.clamp;
function dispose(root, shared) {
  const resources = new Set();
  root.traverse((o) => {
    if (o.isInstancedMesh) resources.add(o);
    if (o.geometry) resources.add(o.geometry);
    if (!o.material) return;
    for (const m of [o.material].flat()) {
      resources.add(m);
      for (const value of Object.values(m))
        if (value?.isTexture && value !== shared) resources.add(value);
    }
  });
  for (const item of resources) item.dispose();
  root.removeFromParent();
}

// Reframe the existing anatomical meshes around a local, human-sized
// observer. One world unit is one metre to WebXR, independent of organ size.
function reframe(group, origin, target, scale) {
  const q = new T.Quaternion()
    .setFromRotationMatrix(new T.Matrix4().lookAt(origin, target, V(0, 1, 0)))
    .invert();
  group.quaternion.copy(q);
  group.scale.setScalar(scale);
  group.position.copy(origin).applyQuaternion(q).multiplyScalar(-scale);
}
function head(ctx) {
  const { root, node, mark } = ctx;
  if (node.id === 'face' || node.id === 'mouth') {
    const face = buildDetailedFace({ nasalOpenings: true });
    const oral = oralCavity();
    root.add(face.group, oral.group);
    const throat = place(
      root,
      new T.CylinderGeometry(1.34, 0.9, 6, 40, 1, true),
      solid(0x9a3e4c, { side: T.BackSide }),
      V(0, 0, -6.5),
    );
    throat.rotation.x = PI / 2;
    if (node.id === 'face') {
      // Leave both nostrils dark behind the openings.
      for (const x of [-0.45, 0.45])
        place(root, new T.SphereGeometry(0.31, 16, 10), solid(0x451521), V(x, 3.35, 2.4));
      reframe(root, V(0, 3.35, 21), V(0, 3.35, 0), 1);
      mark('Næse · Nasus', V(1, 3.72, 4.2));
      mark('Mund · Os', V(2, -1.8, 3.1));
    } else {
      reframe(root, V(0, 0.27, 2.76), V(0, 0.14, -2.36), 1.85);
      mark('Drøbel · Uvula', V(0.08, 0.81, -2.26));
      mark('Tunge · Lingua', V(0.6, -0.38, -0.7));
    }
  } else {
    const part = buildSwallowAnatomy({ labels: false });
    root.add(part.group);
    const leaf = node.id === 'epiglottis';
    reframe(
      root,
      leaf ? V(1.0, 2.28, -3.28) : V(0, 3.27, -4.49),
      leaf ? V(0, 0.92, -4.2) : V(0, -0.2, -5.22),
      2.6,
    );
    place(
      root,
      new T.CylinderGeometry(2.5, 2.35, 7, 48, 1, true),
      solid(0xcf7867, { side: T.BackSide, map: ctx.map }),
      V(0, 1.3, -4.8),
    );

    if (leaf)
      ctx.tick.push(
        (t) => (part.pivot.rotation.x = -1.42 * T.MathUtils.smoothstep(-cos(t * 1.6), -0.54, 0.46)),
      );
    mark('Strubelåg · Epiglottis', V(0, 0.7, -4.04));
    mark('Spiserør · Oesophagus', V(0.21, -0.35, -6.56));
  }
}
function renal(ctx) {
  const { root, node, tick, mark } = ctx;
  const part = renalPath[node.id];
  const s =
    part.start + part.size * (node.id === 'filter' ? 0.21 : node.id === 'glomerulus' ? 0.55 : 0.35);
  const model = renalLumen();
  root.add(model.root);
  reframe(root, routePoint(s), routePoint(s + 3.4), clamp(3.35 / part.radius, 1.02, 2.8));
  tick.push((t) => model.update(s, t));
  if (node.id === 'glomerulus')
    mark('Endotel', routePoint(renalPath.filter.start).add(V(1.02, 0.37, -0.7)));
  if (node.id === 'filter') mark('Basalmembran', routePoint(part.start).add(V(0.84, 0.24, -3.8)));
  if (node.id === 'proximal') mark('Børstesøm', routePoint(s + 3.8).add(V(1.69, 0, 0)));
}
function alveolus(ctx) {
  const { root, mode, side, tick, mark, camera } = ctx;
  const part = buildAlveolus(side);
  part.counterDiffusion.group.visible = false;
  root.add(part.group);
  const center = alveolarLandmarks(side).center;
  part.group.position.copy(center).multiplyScalar(-1.85);
  part.group.scale.setScalar(1.85);
  part.wall.material.opacity = mode === 'pneumonia' ? 0.77 : 0.43;
  if (mode) part.wall.material.color.setHex(0xf55b60);
  place(
    root,
    new T.SphereGeometry(5.5, 52, 36),
    solid(0xa04e65, { side: T.BackSide, map: ctx.map }),
  );
  tick.push((t) => part.update(t, false, { camera, lod: true }));
  if (mode) lungFluid(ctx);
  else mark('Kapillærnet', V(1.7, 0.58, -4.43));
}

function villi(ctx, at) {
  const { root, node, mode } = ctx;
  const small = MUCOSA_REGIONS[node.id];
  const cilia = !small;
  const geo = new T.SphereGeometry(1, 7, 6);
  const mat = solid(cilia ? 0xffbead : small.color, { roughness: 0.48 });
  const axis = V(0, 1, 0);
  batch(root, cilia ? 5100 : small.count * 2, geo, mat, (o, i) => {
    const a = 2.399963 * i + 0.05 * rand(i);
    const s = rand(i + 40) * 18 - 3;
    const h = (cilia ? 0.082 : small.villus * 0.61) * (0.65 + 0.45 * rand(i + 70));
    const r = cilia ? 0.016 : 0.068;
    o.position.copy(at(a, s, h * 0.45));
    o.quaternion.setFromUnitVectors(axis, V(cos(a), sin(a), 0.23 * cos(i)).normalize());
    const denuded = mode === 'crohn' && s > 1 && s < 10.23;
    o.scale.set(r, h, r * 0.88).multiplyScalar(denuded ? 0 : 1);
    return new T.Color().setScalar(0.74 + 0.46 * rand(i + 34));
  });
  if (!mode)
    ctx.mark(cilia ? 'Fimrehår · Cilia' : 'Tarmtotter · Villi intestinales', at(0.14, 4.9, 0.13));
}
function chamber(ctx, geometry) {
  const { root, node, tick, mark, camera } = ctx;
  for (const label of ctx.labels) label.el.remove();
  ctx.labels = [];
  tick.length = 0;
  for (const obj of [...root.children]) dispose(obj, ctx.map);
  const stage = { ...node, radius: 4.7 };
  const plan = chamberPlan(stage);
  const path = cardiacPath(stage);
  const surface = geometry.clone();
  place(
    root,
    surface,
    solid(0xbc5055, {
      vertexColors: true,
      side: T.BackSide,
      map: ctx.map,
      bumpMap: ctx.map,
      bumpScale: 0.035,
    }),
  );
  const features = chamberFeatures(root, stage, { parent: path }, surface);
  mountValveSeats(features, stage);
  const stream = buildBloodStream(path, stage.radius, { kind: stage.kind, stage, count: 10 });
  root.add(stream.group);
  const eye = plan.center
    .clone()
    .multiplyScalar(stage.radius)
    .add(plan.atrium ? V(-1.3, 0.73, 0.85) : V(-0.62, -2.2, -0.18));
  const target = path.getPointAt(plan.atrium ? 0.71 : 0.65);
  if (!plan.atrium) target.x -= 1.5;
  reframe(root, eye, target, 1);
  mark(
    { rv: 'Pulmonalklappen', lv: 'Aortaklappen', ra: 'Trikuspidalklappen', la: 'Mitralklappen' }[
      node.id
    ],
    path.getPointAt(0.73),
  );
  tick.push((t) => {
    features.update(t * 0.65, false);
    stream.update(t, camera, { clearance: 2 });
  });
  ctx.invalidate();
}
function circulation(ctx, at) {
  const { root, node, tick, mark, mode } = ctx;
  const { id, kind } = node;
  if (VALVE_ANATOMY[id]) {
    const v = createValve(node, 2.18);
    root.add(v.group);
    v.group.position.copy(at(0, 4.9)).lerp(at(PI, 4.9), 0.5);
    tick.push((t) => v.update(valveOpening(node, t * 0.54)));
    mark(kind === 'semilunar' ? 'Klappeflig · Valvula' : 'Klapsejl · Cuspis', V(1, 0.6, -5));
  }
  if (id === 'rv' || id === 'lv' || kind === 'atrium') {
    ctx.loadChamber(node).then((geometry) => {
      if (geometry && root.parent) chamber(ctx, geometry);
    });
    const outlet = { rv: 'pulmonaryValve', lv: 'aorticValve', ra: 'tricuspid', la: 'mitral' }[id];
    const v = createValve({ id: outlet }, 3);
    root.add(v.group);
    v.group.position.copy(at(0, 8.4)).lerp(at(PI, 8.4), 0.5);
    tick.push((t) =>
      v.update(valveOpening({ kind: outlet.endsWith('Valve') ? 'semilunar' : 'av' }, t * 0.54)),
    );
    mark(
      { rv: 'Pulmonalklappen', lv: 'Aortaklappen', ra: 'Trikuspidalklappen', la: 'Mitralklappen' }[
        id
      ],
      v.group.position.clone().add(V(1.3, 1, 0)),
    );
    if (kind !== 'atrium') mark('Muskelbjælker · Trabeculae carneae', at(0.24, 5.3, 0.03));
  }
  if (!mode && !VALVE_ANATOMY[id] && kind !== 'atrium' && !kind.includes('ventricle'))
    mark('Karvæg · Endotel', at(0.23, 5.4, 0.03));
  bloodCells(ctx);
  flecks(ctx, 270, 0xffd7bf);
}
function assemble(ctx) {
  const { system, node, mode, mark, root } = ctx;
  if (['face', 'mouth', 'pharynx', 'epiglottis'].includes(node.id)) return head(ctx);
  if (system === 'renal' && !['bladder', 'ureter', 'urethra'].includes(node.id)) return renal(ctx);
  if (node.id === 'alveolus') return alveolus(ctx);
  const at = buildWall(ctx);
  if (system === 'blood') return circulation(ctx, at);
  if (system === 'renal') {
    if (mode === 'stone') calculus(ctx);
    if (node.id === 'bladder') {
      for (const a of [-0.9, -2.24]) {
        const v = at(a, 5.5, 0.04);
        const hole = place(
          root,
          new T.SphereGeometry(1, 20, 12),
          solid(0x581627),
          v,
          [0.35, 0.105, 0.17],
        );
        hole.rotation.z = a + PI / 2;
        if (a === -0.9) mark('Urinlederens åbning', v);
      }
    }
    flecks(ctx, mode === 'cystitis' ? 1450 : 104, 0xfff6d4);
    return;
  }
  if (system === 'air') {
    if (['duct', 'sac'].includes(node.id) && mode) lungFluid(ctx);
    if (['bronchus', 'mainbronchus', 'terminal', 'bronchiole', 'nose', 'trachea'].includes(node.id))
      villi(ctx, at);
    if (node.id === 'larynx') mark('Stemmefold · Plica vocalis', at(0.25, 4.4, 0.06));
    if (node.id === 'trachea') {
      // Preserve the actual bifurcation geometry from Iltens rejse.
      buildCarina(createOxygenNetwork()).then(({ group }) => {
        if (!root.parent) return dispose(group);
        // Compress only the length to keep both branches in view.
        group.rotation.x = PI / 2;
        group.scale.set(5.2, 2.12, 5.2);
        group.position.set(0, -4.7 * 5.2, -67 * 2.12 - 3.85);
        root.add(group);
        ctx.invalidate();
        mark('Luftrørets deling · Carina', V(0, 0, -10.8));
      });
    }
    return;
  }
  if (MUCOSA_REGIONS[node.id]) villi(ctx, at);
  if (['gastric', 'duodenal'].includes(mode))
    mark('Sårkrater · Ulcus', at(-0.09, mode === 'gastric' ? 6.6 : 4.7));
  else if (mode === 'uc') mark('Overfladiske sår', at(0.28, 6, 0.05));
  else if (mode === 'crohn') mark('Brostensmønster', at(0.19, 5, 0.05));
  else if (node.id === 'stomach') mark('Maveslimhindens folder', at(0.03, 6, 0.02));
  else if (['ascending', 'transverse', 'descending', 'sigmoid'].includes(node.id))
    mark('Haustra coli', at(0.25, 5.7, 0.05));
  else if (node.id === 'oesophagus') mark('Længdefolder', at(0.12, 4, 0.02));
}

export function createAtlasWorld(canvas, panel) {
  const host = canvas.closest('.atlas');
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const camera = new T.PerspectiveCamera(76, 1, 0.024, 100);
  const scene = new T.Scene();
  let dirty = true;
  const invalidate = () => {
    dirty = true;
  };
  const loader = createGeometryLoader();
  const meshes = new Map();
  function loadChamber(node) {
    if (!meshes.has(node.id)) {
      const job = loader.chamber({ ...node, radius: 4.7 }, 'low').catch(() => null);
      meshes.set(node.id, job);
    }
    return meshes.get(node.id);
  }
  const texture = new T.TextureLoader().load(
    new URL('./atlas-tissue.webp', import.meta.url).href,
    invalidate,
  );
  texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping;
  let ctx,
    frame,
    clock = 0,
    transition = 0,
    startTime = 0,
    last = 0;
  let yaw = 0,
    pitch = 0,
    zoom = 1,
    marked = false,
    paused = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = host.querySelector('.ax-labels');
  const key = new T.PointLight(0xfff1de, 2.4, 11, 0),
    fill = new T.PointLight(0xffb7ac, 1.65, 14, 0);
  const sky = new T.HemisphereLight(0xffede5, 0xbf8996, 0.8);
  scene.add(key, fill, sky);
  const view = journeyView(renderer, resize, panel);
  function resize() {
    if (view.active || !canvas.clientWidth) return;
    invalidate();
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        1.55,
        Math.sqrt(2350000 / (canvas.clientWidth * canvas.clientHeight)),
      ),
    );
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.fov = clamp(76 / Math.sqrt(camera.aspect), 70, 103);
    camera.updateProjectionMatrix();
  }
  const obs = new ResizeObserver(resize);
  obs.observe(canvas);
  function center() {
    invalidate();
    yaw = pitch = 0;
    zoom = 1;
  }
  const unbind = bindLook(canvas, {
    read: () => ({ yaw, pitch }),
    change: (a, b) => {
      invalidate();
      yaw = a;
      pitch = b;
    },
    center,
    drag: true,
  });
  function approach(change) {
    invalidate();
    zoom = clamp(zoom + change, 0.8, 1.85);
  }
  const occlusions = [...host.querySelectorAll('.ax-zoom,.ax-cases,.ax-location,.ax-facts')];
  function positionLabels() {
    layer.hidden = !marked || view.active;
    if (layer.hidden) return;
    const boxes = [...occlusions, ...host.querySelectorAll('.ax-nav button')]
      .filter((o) => !o.hidden)
      .map((o) => o.getBoundingClientRect());
    for (const { point, el } of ctx.labels) {
      const p = ctx.root.localToWorld(point.clone()).project(camera);
      el.hidden = p.z > 1 || p.z < 0 || Math.abs(p.x) > 0.83 || Math.abs(p.y) > 0.58;
      if (el.hidden) continue;
      el.style.left = 50 + p.x * 50 + '%';
      el.style.top = 50 - p.y * 50 + '%';
      el.classList.toggle('ax-flip', p.x > 0.25);
      const b = el.getBoundingClientRect();
      if (
        b.left < 4 ||
        b.right > canvas.clientWidth - 4 ||
        boxes.some(
          (r) =>
            b.top < r.bottom + 5 &&
            b.left < r.right + 5 &&
            b.right > r.left - 5 &&
            b.bottom > r.top - 5,
        )
      )
        el.hidden = true;
      else boxes.push(b);
    }
  }
  function loop(t) {
    frame = view.request(loop);
    if (!ctx || (!view.active && (document.hidden || host.querySelector('dialog[open]')))) return;
    if (
      !dirty &&
      !view.active &&
      (paused || reduced.matches || !ctx.tick.length) &&
      (reduced.matches || t - startTime > 600)
    )
      return;
    if (!view.active && !dirty && t - startTime > 600 && t - last < 1000 / 40) return;
    dirty = false;
    if (!paused && !reduced.matches) clock += Math.min(0.05, (t - last) / 1000);
    last = t;
    for (const animate of ctx.tick) animate(clock);
    const anim =
      view.active || reduced.matches
        ? 0
        : transition * (1 - clamp((t - startTime) / 510, 0, 1)) ** 3;
    camera.position.set(0, 0, anim);
    camera.rotation.set(pitch + ctx.tilt, ctx.turn + yaw, 0, 'YXZ');
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    view.render(scene, camera);
    positionLabels();
  }
  function show(system, node, mode, side, direction = 0) {
    const same = ctx?.node.id === node.id && ctx.system === system;
    if (ctx) dispose(ctx.root, texture);
    layer.replaceChildren();
    if (!same) center();
    transition = direction * (node.id === 'face' ? 4 : 1.55);
    startTime = performance.now();
    const outside = node.id === 'face';
    const root = new T.Group();
    scene.add(root);
    const color = outside ? 0x081a29 : system === 'blood' ? 0x310817 : 0x42131e;
    scene.background = new T.Color(color);
    scene.fog = outside ? null : new T.FogExp2(color, 0.079);
    sky.intensity = outside ? 1.87 : 0.71;
    key.position.set(-0.94, 1.14, outside ? -9 : -0.8);
    key.distance = outside ? 23 : 11;
    fill.position.set(1, -0.4, outside ? -12 : node.id === 'trachea' ? -8.8 : -5.75);
    fill.intensity = outside ? 0.58 : 1.6;
    invalidate();
    ctx = {
      loadChamber,
      invalidate,
      root,
      system,
      node,
      side,
      mode,
      map: texture,
      camera,
      tick: [],
      labels: [],
      tilt: node.cases.includes('edema') ? -0.16 : node.id === 'ureter' ? -0.07 : 0,
      turn: node.id === 'duodenum' ? -0.43 : node.id === 'stomach' ? -0.29 : 0,
      mark(label, point) {
        const el = document.createElement('span');
        el.textContent = label;
        layer.append(el);
        this.labels.push({ point, el });
      },
    };
    ctx.mark = ctx.mark.bind(ctx);
    assemble(ctx);
    if (!frame) frame = view.request(loop);
  }
  resize();
  return {
    show,
    approach,
    center,
    labels: (value) => {
      marked = value;
      invalidate();
    },
    pause: (value) => {
      paused = value;
      invalidate();
    },
    get active() {
      return view.active;
    },
    stop() {
      view.cancel(frame);
      frame = null;
      if (ctx) dispose(ctx.root, texture);
      ctx = null;
      layer.replaceChildren();
    },
    dispose() {
      this.stop();
      loader.dispose();
      for (const job of meshes.values()) job.then((g) => g?.dispose());
      obs.disconnect();
      unbind();
      view.dispose();
      texture.dispose();
      renderer.dispose();
    },
  };
}
