import { bindLook, journeyView } from './journey-view.js';
import { buildAirCurrent } from './oxygen-flow.js';
import * as T from './three.module.min.js';
import { createOxygenNetwork, alveolarLandmarks, sideSign } from './oxygen-network.js';
import {
  buildHead,
  buildAirwayPart,
  buildAlveolus,
  createBloodPartBuilder,
  buildCarina,
} from './oxygen-anatomy.js';
import { buildMucociliaryField, nasalClearancePart } from './oxygen-mucociliary.js';
import {
  gasMolecule,
  buildFocusErythrocyte,
  buildCarbonCarrier,
  buildTissue,
  buildCarbonTransportForms,
} from './oxygen-molecules.js';
import { oxygenRoute } from './oxygen-data.js';
import { anatomicalLook } from './digestion-camera-frames.js';
import { digestionFieldOfView } from './digestion-route-camera.js';
import { createAnatomicalLabelLayer, anatomicalLabel } from './digestion-anatomy-labels.js';
import { renderBudget } from './digestion-performance.js';
import { respiratoryCycle } from './journey-physiology.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  smooth = (x, a = 0, b = 1) => T.MathUtils.smoothstep(x, a, b);
function pathPoint(points, t) {
  const k = T.MathUtils.clamp(t, 0, 1) * (points.length - 1),
    i = Math.min(points.length - 2, Math.floor(k));
  return points[i].clone().lerp(points[i + 1], k - i);
}
// Orbit around the departing CO₂ once it has cleared the lips or nostril.
// The final pose is also the first frame of the exterior overview.
function exhaledPose(path, distance) {
  const outside = smooth(path.at(distance).z, 5.7, 14);
  const angle = Math.PI * outside;
  const eye = path.at(distance);
  eye.x -= 3.9 * Math.sin(angle);
  const look = eye
    .clone()
    .addScaledVector(V(Math.sin(angle), 0, Math.cos(angle)), 0.55 + outside * (eye.z - 5.55));
  look.lerp(V(0, 95, 14), smooth(eye.z, 14, 24));
  return { eye, look, outside };
}
// Shared by the camera and the tracked molecule. Slow down over the
// microscopic barrier; the surrounding molecules demonstrate the net flux.
function oxygenCrossing(a, fraction) {
  return pathPoint(
    [
      a.center.clone().addScaledVector(a.outward, 0.55),
      a.epithelium.clone().addScaledVector(a.outward, -0.2),
      a.epithelium,
      a.basal,
      a.endothelium,
      a.cell.clone().addScaledVector(a.outward, -0.48),
      a.cell
        .clone()
        .addScaledVector(a.outward, -0.12)
        .add(V(0, 0, 0.01)),
    ],
    fraction,
  );
}
function collectLabels(root) {
  const out = [];
  root.traverse((o) => {
    if (o.userData.anatomicalLabel) out.push(o);
  });
  return out;
}
export function createOxygenWorld(
  canvas,
  { onStep = () => {}, onLook = () => {}, onError = () => {} } = {},
) {
  const renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(74, 1, 0.008, 450),
    network = createOxygenNetwork(),
    bloodBuilder = createBloodPartBuilder(),
    cores = new Map(),
    pending = new Map(),
    alveoli = new Map(),
    budget = renderBudget(globalThis.devicePixelRatio || 1);
  scene.background = new T.Color(0x291e32);
  scene.fog = new T.FogExp2(0x351321, 0.008);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  scene.add(new T.HemisphereLight(0xffdcc5, 0x3b2236, 1.7));
  const light = new T.PointLight(0xffdfce, 1.7, 80, 0),
    fill = new T.PointLight(0xd8eff0, 0.55, 90, 0);
  scene.add(light, fill);
  const current = buildAirCurrent();
  scene.add(current.marks);
  const head = buildHead(network);
  scene.add(head.group);
  cores.set('head', head);
  const tissue = buildTissue(network);
  scene.add(tissue.group);
  cores.set('tissue', tissue);
  const actor = new T.Group(),
    oxygen = gasMolecule('oxygen'),
    carbon = buildCarbonCarrier(),
    cell = buildFocusErythrocyte(),
    transportForms = buildCarbonTransportForms();
  // Reuse the local stream's geometry and material in the macroscopic view.
  // Keep the translucent cross section for molecular close-ups only.
  const travelling = new T.Mesh(cell.geometry, cell.membrane.material);
  travelling.name = 'circulating-erythrocyte';
  cell.group.add(travelling);
  const tissueBinding = cell.hb.sites[0].position
    .clone()
    .multiply(cell.hb.group.scale)
    .add(cell.hb.group.position)
    .multiply(cell.group.scale)
    .add(network.tissue.capillary);
  const tissueOxygenPoints = [
    tissueBinding,
    network.tissue.capillary.clone().add(V(-0.45, 0, 0)),
    network.tissue.capillary.clone().add(V(-0.55, 0, 0)),
    network.tissue.cell,
    network.tissue.mitochondrion,
  ];
  actor.add(oxygen.group, carbon.group, cell.group, transportForms.group);
  scene.add(actor);
  oxygen.group.name = 'same-player-O2';
  carbon.group.name = 'new-metabolic-carbon';
  oxygen.group.add(anatomicalLabel('O₂', [0, 0.18, 0], 1, { priority: 100 }));
  cell.group.add(
    anatomicalLabel('Erytrocyt', [0, 1.1, 0], 1.4, { target: cell.membrane, priority: 75 }),
  );
  const chest = new T.Group();
  chest.name = 'enlarged-respiratory-overview';
  // The final zoom shows a continuous conducting tree inside the chest.
  const cartilage = new T.MeshStandardMaterial({ color: 0xeac9b4, roughness: 0.6 });
  const branch = (points, radius) => {
    const line = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    chest.add(new T.Mesh(new T.TubeGeometry(line, 18, radius, 10), cartilage));
  };
  const neck = new T.Mesh(
    new T.CylinderGeometry(4.5, 6.6, 18, 24, 1, true),
    new T.MeshStandardMaterial({
      color: 0xc38a72,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  neck.position.set(0, 79, -1.7);
  chest.add(neck);
  branch(
    [
      [0, 88, -2],
      [0, 76, -2],
      [0, 64, -2],
    ],
    1.37,
  );
  const band = new T.TorusGeometry(1.38, 0.135, 5, 20, Math.PI * 1.65);
  const ivory = new T.MeshLambertMaterial({ color: 0xffe6d5 });
  for (let i = 0; i < 14; i++) {
    const ring = new T.Mesh(band, ivory);
    ring.rotation.set(Math.PI / 2, 0, -0.31 * Math.PI);
    ring.position.set(0, 84 - i * 1.4, -2);
    chest.add(ring);
  }
  for (const s of [-1, 1]) {
    branch(
      [
        [0, 64, -2],
        [s * 7, 58 + s * 1.3, 1],
        [s * 13, 49, 3],
        [s * 18, 36, 2],
      ],
      1.12,
    );
    for (const [x, y, dx, dy] of [
      [7, 58, 9, 7],
      [10, 54, 15, 0],
      [13, 49, 13, -4],
      [15, 43, 9, -8],
      [16, 41, -5, -9],
    ]) {
      const X = x + dx,
        Y = y + dy;
      branch(
        [
          [s * x, y, 2],
          [s * (x + dx * 0.52), y + dy * 0.6, 2],
          [s * X, Y, 3],
        ],
        0.64,
      );
      for (const sign of [-1, 1])
        branch(
          [
            [s * X, Y, 3],
            [s * (X + 2), Y + sign * 2, 3],
            [s * (X + 4), Y + sign * 4, 2],
          ],
          0.3,
        );
    }
  }
  const lungs = [];
  for (const sign of [-1, 1]) {
    const lung = new T.Mesh(
      new T.SphereGeometry(1, 28, 20),
      new T.MeshStandardMaterial({
        color: 0xc4697c,
        transparent: true,
        opacity: 0.37,
        depthWrite: false,
        side: T.DoubleSide,
        roughness: 0.7,
      }),
    );
    const p = lung.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      p.setX(i, p.getX(i) * (0.86 - y * 0.27) - sign * 0.17 * y);
      if (y < -0.56) p.setY(i, -0.56 + (y + 0.56) * 0.46);
    }
    lung.geometry.computeVertexNormals();
    lung.position.set(sign * 18, 46, -1);
    lung.scale.set(20, 25, 13);
    chest.add(lung);
    lungs.push(lung);
  }
  const diaphragm = new T.Mesh(
    new T.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new T.MeshStandardMaterial({ color: 0xaa8f7d, side: T.DoubleSide, roughness: 0.7 }),
  );
  diaphragm.position.set(0, 22, 0);
  diaphragm.scale.set(34, 5, 16);
  chest.add(diaphragm);
  diaphragm.add(anatomicalLabel('Diaphragma', [0, 1, 0], 2, { target: diaphragm, priority: 85 }));
  const ribs = new T.Group();
  for (let i = 0; i < 7; i++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(34 - i * 0.9, 0.12, 6, 64, Math.PI * 1.6),
      new T.MeshStandardMaterial({
        color: 0xe3c6b1,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        roughness: 0.7,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 29 + i * 5, -1);
    ring.scale.set(1, 0.48, 1);
    ribs.add(ring);
  }
  chest.add(ribs);
  scene.add(chest);
  let run = null,
    paused = true,
    disposed = false,
    raf = 0,
    last = 0,
    dirty = true,
    ready = false,
    quality = 'auto',
    lod = true,
    cull = true,
    reportAt = -Infinity,
    desiredDirection = V(0, 0, -1),
    cameraStarted = false,
    drag = null,
    returnDelay = 0,
    mucusState = null,
    hbState = null,
    carbonState = null,
    lastLabelKey = '',
    lastWidth = 0,
    lastHeight = 0;
  const labels = createAnatomicalLabelLayer(canvas, request),
    labelRoot = new T.Group();
  scene.add(labelRoot);
  const display = journeyView(renderer, () => resize());
  const resize = () => {
    if (display.active) return;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    lastWidth = r.width;
    lastHeight = r.height;
    camera.aspect = r.width / r.height;
    camera.fov = digestionFieldOfView(camera.aspect);
    camera.updateProjectionMatrix();
    const ratio =
      quality === 'low'
        ? 0.8
        : quality === 'high'
          ? Math.min(2, globalThis.devicePixelRatio || 1)
          : budget.ratio;
    if (
      canvas.dataset.renderRatio === String(ratio) &&
      canvas.width === Math.floor(r.width * ratio) &&
      canvas.height === Math.floor(r.height * ratio)
    )
      return;
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.setSize(r.width, r.height, false);
    canvas.dataset.renderRatio = String(ratio);
    labels.invalidate();
    request();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  function request() {
    dirty = true;
    if (!raf && !disposed) raf = display.request(frame);
  }
  function coreKey(stage, r) {
    const id = stage.anatomy || stage.id;
    if (['outside', 'nose', 'mouth', 'pharynx', 'larynx', 'exterior'].includes(id)) return 'head';
    if (['trachea', 'mucus'].includes(id)) return 'trachea';
    if (id === 'mainbronchus') return 'carina';
    if (
      [
        'alveolus',
        'oxygen-diffusion',
        'hb-binding',
        'pcap-oxygen',
        'pcap-carbon',
        'bicarbonate-return',
        'co2-diffusion',
      ].includes(id)
    )
      return r.side + ':alveolar';
    if (['tissue-oxygen', 'metabolism', 'perspective', 'tissue-carbon', 'bicarbonate'].includes(id))
      return 'tissue';
    if (['la', 'ra'].includes(id)) return id;
    if (['lv', 'mitral', 'aorticValve'].includes(id)) return 'lv';
    if (['rv', 'tricuspid', 'pulmonaryValve'].includes(id)) return 'rv';
    const part = network.stagePart(stage, r);
    return part?.id || null;
  }
  async function ensure(key) {
    if (!key || cores.has(key)) return cores.get(key);
    if (pending.has(key)) return pending.get(key);
    const job = (async () => {
      let core;
      if (key === 'carina') core = await buildCarina(network);
      else if (key.endsWith(':alveolar')) {
        const side = key.split(':')[0];
        core = buildAlveolus(side);
        alveoli.set(side, core);
        const cap = bloodBuilder.vessel(network.parts.get(side + ':pulmonary-capillary'));
        core.group.add(cap.group);
        core.capillary = cap;
      } else if (network.hearts[key]) core = await bloodBuilder.chamber(network.hearts[key]);
      else {
        const part = network.parts.get(key);
        if (!part) return null;
        core =
          part.kind === 'airway' ||
          ['trachea', 'bronchus', 'bronchiole', 'terminal', 'respiratory', 'duct', 'sac'].includes(
            part.kind,
          )
            ? buildAirwayPart(part)
            : bloodBuilder.vessel(part);
      }
      if (disposed) return null;
      scene.add(core.group);
      cores.set(key, core);
      lastLabelKey = '';
      request();
      return core;
    })().finally(() => pending.delete(key));
    pending.set(key, job);
    return job;
  }
  const nasalField = buildMucociliaryField(nasalClearancePart(network.parts.get('nose')));
  if (nasalField) {
    head.group.add(nasalField.group);
    head.nasalField = nasalField;
  }
  const initialReady = Promise.all([head.ready, ensure('carina')]).then(() => {
    ready = true;
    resize();
    request();
  });
  function cameraPose(r, path, distance, stage) {
    let eye = path.at(distance),
      direction = V(0, 0, -1).applyQuaternion(path.frames(distance * 10)),
      look = eye.clone().add(direction),
      id = stage.anatomy || stage.id;
    if (stage.id === 'outside') {
      eye = V(0, 95, 24);
      look = V(0, 95, 1.4);
    }
    if (stage.id === 'alveolus' && r.phase !== 'travel')
      look = oxygenCrossing(alveolarLandmarks(r.side), 0);
    if (stage.id === 'exterior' && r.phase === 'travel') {
      if (eye.z >= 5.7) return exhaledPose(path, distance);
    }
    if (stage.id === 'exterior' && r.phase !== 'travel') {
      const u = ['exam', 'won'].includes(r.phase)
        ? 1
        : r.phase === 'animation'
          ? smooth(r.age / (r.duration || 1))
          : 0;
      eye = V(0, 95, 24).lerp(V(0, 65, 81), u);
      look = V(0, 95, 1.4).lerp(V(0, 63, -1), u);
    }
    const stationaryTravel =
      r.phase === 'travel' &&
      Math.abs(path.stations[oxygenRoute(r)[r.fromIndex].id].end - path.stations[stage.id].start) <
        1e-6;
    if (r.phase !== 'travel' || stationaryTravel) {
      if (!stage.expiration && id === 'pharynx') look = V(0, 89.73, -4.7);
      if (!stage.expiration && id === 'larynx') look = V(0, 89.4, -4.7);
      if (['oxygen-diffusion', 'hb-binding', 'bicarbonate-return', 'co2-diffusion'].includes(id)) {
        const a = alveolarLandmarks(r.side);
        look = a.cell.clone();
        if (id === 'oxygen-diffusion') {
          const f = r.phase === 'animation' ? smooth(r.age / r.duration) : 0;
          look = oxygenCrossing(a, f);
          // Move alongside the molecule, never through it. Return to the
          // observer landmark before the next stage takes over.
          eye = a.center.clone().lerp(a.observer, f);
          eye.z += 0.6 * Math.sin(f * Math.PI);
          const section = smooth(f, 0.13, 0.42) * (1 - smooth(f, 0.65, 0.95));
          eye.lerp(a.basal.clone().add(V(-sideSign(r.side) * 0.045, 0.085, 0.56)), section);
        }
        if (id === 'hb-binding') {
          const blend = r.phase === 'travel' ? smooth(r.age / r.duration) : 1;
          eye = a.observer.clone().lerp(a.cell.clone().add(V(0.15, 0.08, 0.32)), blend);
          const unbound = a.cell.clone().add(V(-sideSign(r.side) * 0.12, 0, 0.01));
          const centre = a.cell.clone().add(V(0.172, 0, 0));
          const f = r.phase === 'animation' ? smooth(smooth(r.age / r.duration), 0, 0.25) : 0;
          look = a.cell.clone().lerp(unbound.lerp(centre, 0.5 + 0.5 * f), blend);
        }
        if (id === 'bicarbonate-return') {
          const plasma = a.cell.clone().add(V(-sideSign(r.side) * 0.35, 0, 0));
          look = pathPoint(
            [plasma, a.cell, a.cell, plasma],
            r.phase === 'animation' ? smooth(r.age / r.duration) : 0,
          );
        }
        if (id === 'co2-diffusion') {
          const f = r.phase === 'animation' ? smooth(r.age / r.duration) : 0;
          eye = a.observer.clone().lerp(a.center, smooth(f, 0.75, 1));
          look = pathPoint(
            [
              a.cell.clone().add(V(-sideSign(r.side) * 0.35, 0, 0)),
              a.endothelium,
              a.basal,
              a.epithelium,
              a.center.clone().addScaledVector(a.outward, -0.55),
            ],
            r.phase === 'animation' ? smooth(r.age / r.duration) : 0,
          );
        }
      }
      if (
        ['tissue-oxygen', 'metabolism', 'perspective', 'tissue-carbon', 'bicarbonate'].includes(id)
      )
        look = network.tissue.cell.clone();
      if (id === 'tissue-oxygen')
        look = pathPoint(
          tissueOxygenPoints,
          r.phase === 'animation' ? smooth(r.age / r.duration) : 0,
        );
      if (id === 'tissue-carbon')
        look = network.tissue.cell
          .clone()
          .lerp(network.tissue.capillary, r.phase === 'animation' ? smooth(r.age / r.duration) : 0);
      if (id === 'bicarbonate') look = network.tissue.capillary.clone();
    }
    if (id === 'capillaries' || id === 'pcap-carbon') {
      // Keep looking down the lumen until we actually start to pull out
      // towards the microscopic view alongside the capillary.
      const forward = id === 'capillaries' ? V(0, -1, -0.05) : V(0, 0, 1);
      const blend = r.phase === 'travel' ? smooth(r.age / r.duration, 0.7, 0.95) : 1;
      look.lerp(eye.clone().add(forward), blend);
    }
    if (r.phase === 'travel' && ['tissue-oxygen', 'bicarbonate-return'].includes(id)) {
      const tissueView = id === 'tissue-oxygen',
        a = alveolarLandmarks(r.side);
      const focus = tissueView
        ? tissueOxygenPoints[0]
        : a.cell.clone().addScaledVector(a.outward, -0.35);
      const u = smooth(r.age / r.duration, 0, 0.65);
      look = eye
        .clone()
        .add(tissueView ? V(0, -1, -0.05) : V(0, 0, 1))
        .lerp(focus, u);
    }
    if (r.phase === 'travel' && ['venules', 'metabolism'].includes(id)) {
      const focus = id === 'venules' ? network.tissue.capillary : network.tissue.mitochondrion;
      look = focus.clone().lerp(look, smooth(r.age / r.duration, 0, 0.48));
    }
    if (r.phase === 'travel' && oxygenRoute(r)[r.fromIndex]?.id === 'hb-binding') {
      const a = alveolarLandmarks(r.side);
      eye = a.cell
        .clone()
        .add(V(0.15, 0.08, 0.32))
        .lerp(eye, smooth(r.age / 0.75));
      look = a.cell
        .clone()
        .add(V(0.172, 0, 0))
        .lerp(look, smooth(r.age / r.duration, 0.02, 0.4));
    }
    // Stay centred through the steep descent. Looking ahead to a selected
    // bronchus here would turn the camera before the bifurcation is visible.
    if (eye.y <= 91.6 && eye.y >= 64.65 && Math.abs(eye.x) < 0.001 && Math.abs(eye.z + 4.7) < 0.12)
      look = eye.clone().add(stage.expiration ? V(0, 1, 0.04) : V(0, -1, -0.04));
    return { eye, look };
  }
  function setVisibility(stage, r) {
    const route = oxygenRoute(r),
      keys = new Set();
    for (let i = Math.max(0, r.index - 2); i <= Math.min(route.length - 1, r.index + 2); i++)
      keys.add(coreKey(route[i], r));

    if (['capillaries', 'tissue-oxygen', 'arterioles'].includes(stage.id)) keys.add('venules');
    if (['respiratory', 'duct'].includes(stage.anatomy || stage.id)) {
      keys.add(r.side + ':alveolar');
      keys.add(r.side + ':sac');
    }
    if (['trachea', 'mucus', 'mainbronchus'].includes(stage.anatomy || stage.id)) {
      keys.add('carina');
      keys.add('left:bronchus');
      keys.add('right:bronchus');
      keys.add('trachea');
    }
    if (
      [
        'oxygen-diffusion',
        'hb-binding',
        'pcap-oxygen',
        'pcap-carbon',
        'bicarbonate-return',
        'co2-diffusion',
      ].includes(stage.id)
    )
      keys.add(r.side + ':alveolar');
    if (
      ['tissue-oxygen', 'metabolism', 'perspective', 'tissue-carbon', 'bicarbonate'].includes(
        stage.id,
      )
    )
      keys.add('systemic-capillary');
    const overview =
      ['outside', 'exterior'].includes(stage.id) ||
      (r.phase === 'travel' && r.fromIndex === 0 && camera.position.z >= 3);
    for (const [key, core] of cores)
      core.group.visible = !cull || keys.has(key) || (overview && key === 'head');
    // A translucent membrane sorted after the vessel would otherwise
    // show through its opaque inner surface during the approach.
    if (stage.blood && !(stage.id === 'venules' && r.phase === 'travel'))
      tissue.group.visible = false;
    chest.visible = overview;
  }
  function placeActors(r, stage, path, distance) {
    const a = alveolarLandmarks(r.side),
      sign = sideSign(r.side),
      time = r.worldTime,
      mode = r.phase === 'animation' ? r.mode : '',
      fraction = r.phase === 'animation' ? smooth(r.age / (r.duration || 1)) : 0,
      id = stage.id,
      bloodContext =
        !!stage.blood ||
        [
          'oxygen-diffusion',
          'hb-binding',
          'tissue-oxygen',
          'bicarbonate-return',
          'co2-diffusion',
        ].includes(id);
    cell.group.visible = bloodContext || ['tissue-carbon', 'bicarbonate'].includes(id);
    cell.group.quaternion.identity();
    const atValve =
      ['mitral', 'tricuspid', 'aorticValve', 'pulmonaryValve', 'la', 'ra', 'lv', 'rv'].includes(
        id,
      ) ||
      (r.phase === 'travel' && r.valveDuration > 0);
    const core = cores.get(coreKey(stage, r));
    const stream = core?.stream || core?.capillary?.stream;
    const inFlow = Boolean(stage.blood);
    const size = stream ? stream.size * (core.definition?.scale || 1) : 0.2;
    travelling.visible = inFlow && !!stream;
    if (travelling.visible) {
      travelling.geometry = stream.near.geometry;
      travelling.material = stream.near.material;
      travelling.scale.setScalar(size / cell.group.scale.x);
    }
    cell.hb.group.visible = cell.rim.visible = cell.membrane.visible = !inFlow;
    // Keep the valve plane clear while waiting for the leaflets to open.
    const lead = inFlow ? size * 7 : 0.65;
    let cellPoint = path.at(distance + lead);
    if (inFlow) {
      const along = cellPoint.clone().sub(path.at(distance));
      if (atValve || along.length() < size * 4.5) cell.group.visible = false;
      const right = along.normalize().cross(V(0, 1, 0));
      if (right.lengthSq() < 0.01) right.set(1, 0, 0);
      cellPoint.addScaledVector(right.normalize(), size * 1.15);
    }
    if (['oxygen-diffusion', 'hb-binding', 'bicarbonate-return', 'co2-diffusion'].includes(id))
      cellPoint = a.cell.clone();
    if (['tissue-oxygen', 'metabolism', 'perspective', 'tissue-carbon', 'bicarbonate'].includes(id))
      cellPoint = network.tissue.capillary.clone();
    cell.group.position.copy(cellPoint);
    cell.hb.hemeLabel.visible = id === 'hb-binding' || id === 'tissue-oxygen';
    if (inFlow) {
      const tangent = path
        .at(Math.min(path.length, distance + 0.1))
        .sub(path.at(Math.max(0, distance - 0.1)))
        .normalize();
      if (tangent.lengthSq() > 0.5) cell.group.quaternion.setFromUnitVectors(V(0, 0, 1), tangent);
      cell.group.rotateY(0.52);
    }
    transportForms.group.visible = !inFlow && cell.group.visible && r.gas !== 'oxygen';
    transportForms.group.position.copy(cellPoint);
    transportForms.group.quaternion.copy(cell.group.quaternion);
    let bound = r.carrier === 'hemoglobin' ? 1 : 0,
      release = false;
    if (mode === 'hb-binding') bound = fraction;
    if (id === 'tissue-oxygen') {
      bound = 1;
      release = r.phase === 'animation' && fraction > 0.1;
    }
    if (r.gas !== 'oxygen') {
      bound = 1;
      release = !['pcap-carbon', 'bicarbonate-return', 'co2-diffusion'].includes(id);
    }
    hbState = cell.hb.update(bound, {
      releasePrimary: release,
      primaryIsPlayer: r.gas === 'oxygen',
    });
    hbState.position = cellPoint.toArray();
    hbState.valveControlled = atValve;
    cell.membrane.material.color.set(stage.oxygen === 'low' ? 0x882e46 : 0xc83b4d);
    cell.group.updateMatrixWorld(true);
    const binding = cell.hb.group.localToWorld(cell.hb.sites[0].position.clone()),
      freeInCell = a.cell.clone().add(V(-sign * 0.12, 0, 0.01)),
      plasmaPoint = cellPoint.clone().add(V(0.47, 0, 0));
    let o = path.at(Math.min(path.length, distance + 0.55)),
      scale = 0.6;
    if (id === 'outside') {
      o = V(-3, 94.7, 16);
      scale = 3;
    } else if (r.carrier === 'hemoglobin') {
      o = binding;
      scale = 0.195;
    } else if (r.carrier === 'erythrocyte-free') {
      o = freeInCell;
      scale = 0.195;
    } else if (r.carrier === 'tissue') {
      o = network.tissue.mitochondrion.clone();
      scale = 0.6;
    }
    if (id === 'alveolus' && r.phase !== 'travel') o = oxygenCrossing(a, 0);
    if (id === 'oxygen-diffusion') {
      o = oxygenCrossing(a, fraction);
      scale = T.MathUtils.lerp(0.6, 0.195, fraction) + 0.23 * Math.sin(fraction * Math.PI);
    }
    if (id === 'hb-binding') {
      o = freeInCell.clone().lerp(binding, mode === 'hb-binding' ? smooth(fraction, 0, 0.25) : 0);
      scale = 0.195;
    }
    if (id === 'tissue-oxygen') {
      o = pathPoint(tissueOxygenPoints, mode === 'tissue-oxygen' ? fraction : 0);
      scale = T.MathUtils.lerp(0.195, 0.6, mode === 'tissue-oxygen' ? fraction : 0);
    }
    if (['larynx', 'pharynx', 'out_larynx', 'out_pharynx'].includes(id)) scale = 0.5;
    if (r.phase === 'travel' && r.fromIndex === 0) {
      const u = smooth(r.age / r.duration);
      const gap = T.MathUtils.lerp(8, 0.55, u);
      o = path.at(distance + gap);
      o.x -= 3 * (1 - u);
      o.y = T.MathUtils.lerp(94.7, o.y, smooth(u, 0, 0.22));
      scale = T.MathUtils.lerp(3, scale, u);
    }
    oxygen.group.visible =
      !inFlow &&
      r.gas === 'oxygen' &&
      !r.oxygenUsed &&
      !(mode === 'metabolism' && fraction > 0.7) &&
      !(mode === 'perspective' && fraction > 0.35);
    oxygen.group.position.copy(o);
    oxygen.group.scale.setScalar(scale);
    oxygen.group.quaternion.copy(camera.quaternion);
    let carbonVisible = r.gas !== 'oxygen' || (mode === 'perspective' && fraction > 0.5),
      hydration = r.gas === 'bicarbonate' ? 1 : 0,
      carbonPoint = plasmaPoint.clone(),
      carbonScale = 0.45;
    if (mode === 'perspective') {
      carbonPoint = network.tissue.mitochondrion.clone().add(V(0.2, 0.1, 0));
      carbonScale = 0.6;
    }
    if (id === 'tissue-carbon') {
      carbonPoint = pathPoint(
        [
          network.tissue.mitochondrion,
          network.tissue.cell,
          cellPoint.clone().add(V(-0.55, 0, 0)),
          plasmaPoint,
        ],
        mode === 'tissue-carbon' ? fraction : 0,
      );
      carbonScale = T.MathUtils.lerp(0.6, 0.45, mode === 'tissue-carbon' ? fraction : 0);
    }
    if (mode === 'bicarbonate') {
      hydration = smooth(fraction, 0.22, 0.7);
      carbonPoint = pathPoint(
        [
          plasmaPoint,
          cellPoint.clone().add(V(0.14, 0, 0)),
          cellPoint.clone().add(V(0.14, 0, 0)),
          plasmaPoint,
        ],
        fraction,
      );
    }
    if (mode === 'bicarbonate-return') hydration = 1 - smooth(fraction, 0.22, 0.7);
    if (['bicarbonate-return', 'co2-diffusion'].includes(id)) {
      carbonPoint = a.cell.clone().add(V(-sign * 0.35, 0, 0));
      if (mode === 'bicarbonate-return')
        carbonPoint = pathPoint([carbonPoint, a.cell, a.cell, carbonPoint], fraction);
    }
    if (mode === 'co2-diffusion') {
      carbonPoint = pathPoint(
        [
          carbonPoint,
          a.endothelium,
          a.basal,
          a.epithelium,
          a.center.clone().addScaledVector(a.outward, -0.55),
        ],
        fraction,
      );
      carbonScale = T.MathUtils.lerp(0.45, 1, fraction);
    }
    if (r.carrier === 'alveolar-air' || stage.expiration || id === 'exterior') {
      carbonPoint = path.at(Math.min(path.length, distance + 0.55));
      carbonScale = 1;
    }
    if (id === 'exterior' && r.phase === 'travel' && path.at(distance).z >= 5.7) {
      const orbit = exhaledPose(path, distance);
      carbonPoint = orbit.look;
      carbonScale = 1 + orbit.outside * 3;
    }
    if (id === 'exterior' && r.phase !== 'travel') {
      carbonPoint = V(0, 95, 14).lerp(V(0, 97, 30), fraction);
      carbonScale = 4;
    }
    carbon.group.visible = !inFlow && carbonVisible;
    carbon.group.position.copy(carbonPoint);
    carbon.group.scale.setScalar(carbonScale);
    carbon.group.quaternion.copy(camera.quaternion);
    carbonState = carbon.update(hydration);
    tissue.update(time, id === 'metabolism' || id === 'perspective');
  }
  function render(dt = 0) {
    if (!run || disposed) return;
    const route = oxygenRoute(run),
      stage = route[run.index],
      path = network.routeFor(run),
      { distance } = path.position(run),
      pose = cameraPose(run, path, distance, stage),
      view = anatomicalLook(pose.eye, pose.look);
    camera.userData.valveView =
      stage.region === 'heart' || (run.phase === 'travel' && run.valveDuration > 0);
    camera.userData.oxygenTeachingFocus = ['hb-binding', 'oxygen-diffusion'].includes(stage.id);
    camera.position.copy(pose.eye);
    const target = view.look.clone().sub(pose.eye).normalize();
    if (!cameraStarted) {
      desiredDirection.copy(target);
      cameraStarted = true;
    } else desiredDirection.lerp(target, 1 - Math.exp(-Math.max(0.016, dt) / 0.13)).normalize();
    const corrected = anatomicalLook(
      camera.position,
      camera.position.clone().add(desiredDirection),
    );
    camera.up.copy(corrected.up);
    camera.lookAt(corrected.look);
    // Rotate in the local view, including when looking straight down the
    // trachea. Pointer deltas must never change the underlying path frame.
    canvas.dataset.look = JSON.stringify({ yaw: run.yaw, pitch: run.pitch });
    camera.rotateY(run.yaw);
    camera.rotateX(run.pitch);
    camera.updateMatrixWorld(true);
    // Lighting follows the eye through the airway, independent of answers.
    const outside = smooth(camera.position.z, 3, 10);
    const zoom = smooth(camera.position.z, 24, 67);
    scene.fog.density = T.MathUtils.lerp(0.008, 0.003, zoom);
    light.distance = 80 + zoom * 110;
    fill.distance = 90 + zoom * 110;
    light.position.copy(camera.position).add(V(0.08, 0.14, 0.12).lerp(V(0, 1, 0.4), outside));
    fill.position.copy(camera.position).add(V(2, -1, 1));
    setVisibility(stage, run);
    const time = run.worldTime;
    const airwayId = stage.anatomy || stage.id;
    current.update(
      ['nose', 'trachea', 'mucus', 'bronchus', 'bronchiole', 'terminal'].includes(airwayId)
        ? network.stagePart(stage, run)
        : null,
      time,
      stage.expiration,
      run.motion === false,
    );
    const breath =
      ['expiration', 'exhalation'].includes(run.mode) && run.phase === 'animation'
        ? 1 - smooth(run.age / run.duration)
        : respiratoryCycle(time).volume;
    diaphragm.position.y = 22 - 2 * breath;
    diaphragm.scale.y = 5 - 2 * breath;
    ribs.scale.set(1 + 0.025 * breath, 1, 1 + 0.025 * breath);
    for (const lung of lungs)
      lung.scale.set(
        20 * (1 + 0.025 * breath),
        25 * (1 + 0.02 * breath),
        13 * (1 + 0.025 * breath),
      );
    mucusState = null;
    for (const [key, core] of cores) {
      if (!core.group.visible) continue;
      if (core.field) {
        const trachea = key === 'trachea',
          origin = stage.expiration
            ? (run.expirationMucusOrigin ?? time)
            : (run.mucusOrigin ?? time),
          activeWitness =
            trachea &&
            (stage.expiration
              ? run.expirationMucusOrigin !== undefined
              : run.mucusOrigin !== undefined);
        const state = core.field.update(time, camera, {
          origin,
          activeWitness,
          emphasized: run.mode === 'mucus-highlight',
          lod,
        });
        if (trachea) mucusState = state;
      }
      // Look through the capillary only when observing gas exchange from
      // outside. While following the bloodstream the lumen must stay visible.
      const cap = core.capillary || (core.part?.kind === 'capillary' ? core : null);
      if (cap) {
        let lumen = stage.blood ? 1 : 0;
        if (run.phase === 'travel') {
          const from = route[run.fromIndex].blood ? 1 : 0;
          lumen = T.MathUtils.lerp(from, lumen, smooth(run.age / run.duration));
        }
        cap.wall.material.opacity = 0.16 + 0.84 * lumen;
      }
      if (core.definition) core.update(time, false);
      if (core.stream) core.stream.update(time, camera, { lod, reduced: run.motion === false });
      if (core.capillary?.stream)
        core.capillary.stream.update(time, camera, { lod, reduced: run.motion === false });
      if (core.side && core.membranes) {
        const f =
          run.mode === 'oxygen-diffusion' && run.phase === 'animation'
            ? smooth(run.age / run.duration)
            : -1;
        core.membranes.forEach((membrane, index) => {
          const focus = Math.max(0, 1 - Math.abs(f * 6 - 2 - index));
          membrane.material.opacity = 0.13 + 0.33 * focus;
          membrane.children[0].material.emissiveIntensity = 0.24 + focus;
        });
        core.update(time, stage.expiration, {
          camera,
          lod,
          reduced: run.motion === false,
          volume:
            run.phase === 'animation' && run.mode === 'expiration'
              ? 1 - smooth(run.age / run.duration)
              : null,
        });
      }
    }
    if (head.group.visible && head.nasalField)
      head.nasalField.update(time, camera, { activeWitness: false, lod });
    placeActors(run, stage, path, distance);
    scene.updateMatrixWorld(true);
    const key =
      [...cores]
        .filter(([, c]) => c.group.visible)
        .map(([k]) => k)
        .join('|') +
      '|' +
      stage.id +
      '|' +
      (carbon.group.visible ? 'C' : 'O');
    if (key !== lastLabelKey) {
      lastLabelKey = key;
      const anchors = collectLabels(scene);
      const cue = {
        trachea: 'Bakterie i slimlaget',
        'hb-binding': 'Hæm · Fe²⁺',
      }[stage.id];
      labels.setAnchors(
        cue ? anchors.filter((a) => a.userData.anatomicalLabel === cue).slice(0, 1) : [],
      );
    }
    labels.update(
      camera,
      [...cores.values()]
        .filter((c) => c.group.visible)
        .flatMap((c) => [
          ...(c.wall && !(c.wall.material.transparent && c.wall.material.opacity < 0.5)
            ? [c.wall]
            : []),
          ...(c.occluders || []),
        ]),
      performance.now(),
      run.phase === 'animation' && ready,
      [oxygen.group.visible ? oxygen.group : carbon.group]
        .filter((g) => g.visible)
        .map((g) => {
          const p = g.position.clone().project(camera);
          return { x: ((p.x + 1) * lastWidth) / 2, y: ((1 - p.y) * lastHeight) / 2, radius: 30 };
        }),
    );
    display.render(scene, camera);
    if (performance.now() - reportAt > 180) {
      reportAt = performance.now();
      const f = camera.getWorldDirection(V()),
        up = V(0, 1, 0).applyQuaternion(camera.quaternion),
        ref = V(0, 1, 0).addScaledVector(f, -f.y).normalize(),
        roll = T.MathUtils.radToDeg(Math.atan2(f.dot(up.clone().cross(ref)), up.dot(ref)));
      canvas.dataset.oxygenStage = stage.id;
      canvas.dataset.oxygenPhase = run.phase;
      canvas.dataset.oxygenMode = run.mode;
      canvas.dataset.worldTime = String(time);
      canvas.dataset.camera = JSON.stringify({
        position: camera.position.toArray(),
        look: camera.position.clone().add(f).toArray(),
        up: up.toArray(),
        roll,
        fov: camera.fov,
        distance,
      });
      canvas.dataset.player = JSON.stringify({
        species: run.gas,
        oxygenInstance: oxygen.group.uuid,
        carbonInstance: carbon.carbon.uuid,
        carbonIdentity: run.carbonIdentity,
        carrier: run.carrier,
        visible: run.gas === 'oxygen' ? oxygen.group.visible : carbon.group.visible,
      });
      canvas.dataset.mucus = JSON.stringify(mucusState);
      canvas.dataset.hemoglobin = JSON.stringify({
        ...hbState,
        instance: cell.hb.group.uuid,
        erythrocyte: cell.group.uuid,
      });
      canvas.dataset.carbon = JSON.stringify(carbonState);
      canvas.dataset.renderStats = JSON.stringify({
        triangles: renderer.info.render.triangles,
        drawCalls: renderer.info.render.calls,
        cores: cores.size,
        cilia: [...cores.values()]
          .filter((c) => c.group.visible)
          .reduce((s, c) => s + (c.field?.count || 0), 0),
        ratio: renderer.getPixelRatio(),
        oneRenderer: true,
      });
    }
  }
  function frame(now) {
    raf = 0;
    if (disposed) return;
    const ms = last ? Math.max(0, now - last) : 16.7,
      dt = Math.min(1, ms / 1000);
    last = now;
    try {
      if (!paused && ready && !drag) {
        if (returnDelay > 0) returnDelay -= dt;
        else if (run && (run.yaw || run.pitch)) {
          const decay = Math.exp(-dt / 0.24);
          run.yaw *= decay;
          run.pitch *= decay;
          if (Math.abs(run.yaw) + Math.abs(run.pitch) < 0.002) {
            run.yaw = run.pitch = 0;
            onLook();
          }
        }
        onStep(dt);
      }
      if (!paused || dirty) {
        dirty = false;
        render(dt);
      }
      if (quality === 'auto' && !paused && budget.sample(ms)) resize();
    } catch (e) {
      paused = true;
      onError(e);
    }
    if (!paused && !raf) raf = display.request(frame);
  }
  const down = (e) => {
    if (paused || !run || drag || !e.isPrimary || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, yaw: run.yaw, pitch: run.pitch, id: e.pointerId };
    canvas.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!drag || e.pointerId !== drag.id || paused) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    const gain = T.MathUtils.degToRad(camera.fov) / Math.max(360, lastHeight);
    run.yaw = T.MathUtils.clamp(drag.yaw - dx * gain, -Math.PI, Math.PI);
    run.pitch = T.MathUtils.clamp(drag.pitch - dy * gain, -1.25, 1.25);
    request();
  };
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    returnDelay = drag.moved ? 0.9 : 0;
    drag = null;
    onLook();
    request();
  };
  function setLook(x, y) {
    if (!run) return;
    run.yaw = x;
    run.pitch = T.MathUtils.clamp(y, -1.25, 1.25);
    returnDelay = x || y ? 1.5 : 0;
    onLook();
    request();
  }
  const detachLook = bindLook(canvas, {
    read: () => run,
    change: setLook,
    center: () => setLook(0, 0),
  });
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('lostpointercapture', end);
  return {
    network,
    scene,
    camera,
    renderer,
    ready: initialReady,
    async prepare(r) {
      run = r;
      const route = oxygenRoute(r),
        keys = new Set();
      for (let i = Math.max(0, r.index - 1); i <= Math.min(route.length - 1, r.index + 1); i++)
        keys.add(coreKey(route[i], r));
      if (
        ['tissue-oxygen', 'metabolism', 'perspective', 'tissue-carbon', 'bicarbonate'].includes(
          route[r.index].id,
        )
      )
        keys.add('systemic-capillary');
      if (['capillaries', 'tissue-oxygen', 'arterioles'].includes(route[r.index].id))
        keys.add('venules');
      if (['respiratory', 'duct'].includes(route[r.index].id)) {
        keys.add(r.side + ':alveolar');
        keys.add(r.side + ':sac');
      }
      if (['mainbronchus', 'mucus'].includes(route[r.index].id)) {
        keys.add('left:bronchus');
        keys.add('right:bronchus');
      }
      await Promise.all([...keys].map(ensure));
      dirty = true;
      request();
    },
    setRun(r) {
      run = r;
      cameraStarted = false;
      request();
    },
    pause(value) {
      if (value) drag = null;
      paused = value;
      last = 0;
      request();
    },
    settings(s) {
      quality = s.quality || 'auto';
      if (run) run.motion = s.motion !== false;
      resize();
    },
    lookChanged() {
      returnDelay = 1.5;
      onLook();
      request();
    },
    center() {
      if (run) {
        returnDelay = 0;
        run.yaw = 0;
        run.pitch = 0;
        cameraStarted = false;
        onLook();
        request();
      }
    },
    setOptimized(value) {
      lod = value;
      cull = value;
      request();
    },
    renderAt(r) {
      run = r;
      reportAt = -Infinity;
      render(0.016);
    },
    snapshot() {
      return {
        camera: JSON.parse(canvas.dataset.camera || 'null'),
        mucus: mucusState,
        hemoglobin: hbState,
        carbon: carbonState,
        stats: JSON.parse(canvas.dataset.renderStats || 'null'),
      };
    },
    dispose() {
      disposed = true;
      display.cancel(raf);
      detachLook();
      display.dispose();
      observer.disconnect();
      labels.dispose();
      bloodBuilder.dispose();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', end);
      canvas.removeEventListener('pointercancel', end);
      canvas.removeEventListener('lostpointercapture', end);
      const geometries = new Set(),
        materials = new Set(),
        textures = new Set();
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry) geometries.add(o.geometry);
        for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
          materials.add(m);
          for (const t of [...(m.userData.ownedTextures || []), ...Object.values(m)])
            if (t?.isTexture) textures.add(t);
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
