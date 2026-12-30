import { bindLook, journeyView } from './journey-view.js';
import * as T from './three.module.min.js';
import { createBloodCircuit, joinVesselRings } from './blood-circuit.js';
import { exchangeBed } from './blood-exchange.js';
import { createBloodPartBuilder } from './journey-blood-parts.js';
import { visualAnatomy } from './journey-3d-anatomy.js';
import { createValve } from './journey-valves.js';
import { valveOpening } from './journey-physiology.js';
import { anatomicalCameraFrames } from './digestion-camera-frames.js';

const V = (...xyz) => new T.Vector3(...xyz);
const smooth = T.MathUtils.smoothstep;
const forward = V(0, 0, -1);
const anchors = [
  { x: 26, y: 77 },
  { x: 74, y: 77 },
];

function disposeTree(tree) {
  const resources = new Set();
  tree.traverse((o) => {
    if (o.isInstancedMesh) resources.add(o);
    if (o.geometry) resources.add(o.geometry);
    if (o.material) {
      resources.add(o.material);
      for (const map of o.material.userData.ownedTextures || []) resources.add(map);
    }
  });
  for (const item of resources) item.dispose();
}

// Each part owns a permanent world transform. Only nearby parts draw, even
// on easy, where one answer can cover several vessels and a heart valve.
export async function createBloodWorld(
  canvas,
  {
    clock = () => performance.now() / 1000,
    onReady = () => {},
    onFrame = () => {},
    onError = () => {},
    quality = 'auto',
    beforeRender,
    onLook,
  } = {},
) {
  let renderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    throw Error(
      '3D kræver WebGL 2. Aktivér hardwareacceleration, eller prøv en nyere browser. Dine gemte resultater bevares.',
    );
  }
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(74, 1, 0.012, 110);
  // Keep the chamber surface stable on resize. Adaptive quality adjusts
  // the drawing buffer independently of the anatomy.
  const meshQuality = quality === 'low' ? 'low' : 'high';
  const circuit = createBloodCircuit(),
    builder = createBloodPartBuilder(meshQuality),
    parts = circuit.segments;
  const frames = anatomicalCameraFrames((d) => circuit.at(d / 10), circuit.length * 10, 4096);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = renderer.getContext(),
    debug = gl.getExtension('WEBGL_debug_renderer_info');
  const software =
    debug && /SwiftShader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  const basic =
    matchMedia('(max-width:700px)').matches || navigator.hardwareConcurrency <= 4 || software;
  let lowResolution = quality === 'low' || (quality === 'auto' && basic);
  let disposed = false,
    paused = true,
    ready = false,
    focus = false,
    focusAmount = 0,
    dirty = true;
  let stage,
    next,
    distance = 0,
    flight = null,
    raf = 0,
    last = null,
    time = clock(),
    age = 0,
    fps = 60,
    report = -Infinity,
    slow = 0;
  canvas.dataset.engine = 'three.js r180';
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  scene.background = new T.Color(0x290914);
  scene.fog = new T.FogExp2(0x380d1d, 0.064);
  const key = new T.PointLight(0xffdcc9, 2.1, 14, 0),
    fill = new T.PointLight(0xffc7cf, 0.72, 12, 0);
  scene.add(new T.HemisphereLight(0xffddd2, 0x552637, 1.28), key, fill);
  const circuitRoot = new T.Group();
  circuitRoot.name = 'continuous-blood-circuit';
  scene.add(circuitRoot);
  const high = new T.Color(0xe3545a),
    lowOxygen = new T.Color(0xa73551);
  const venous = createValve({ id: 'venousValve', kind: 'venous' }, 1.22);
  venous.update(0.96);
  const build = async (part) => {
    const { def, id } = part;
    const core = def.stage ? await builder.chamber(def) : builder.vessel(def);
    if (disposed) {
      disposeTree(core.group);
      return;
    }
    part.core = core;
    core.group.visible = false;
    circuitRoot.add(core.group);
    if (id === 'veins') {
      venous.group.position.copy(part.path.getPointAt(0.7));
      venous.group.quaternion.setFromUnitVectors(forward, part.path.getTangentAt(0.7));
      core.group.add(venous.group);
    }
    if (def.kind === 'capillary') {
      const pulmonary = id.startsWith('right:');
      const color = new T.Color();
      core.exchange = exchangeBed(core, pulmonary);
      core.cellColor = (u) =>
        color
          .copy(pulmonary ? lowOxygen : high)
          .lerp(pulmonary ? high : lowOxygen, smooth(u, 0.12, 0.88));
    }
    if (!def.stage) {
      const map = core.wall.material.map;
      map.repeat.set(3, 1);
      core.wall.material.bumpMap.repeat.copy(map.repeat);
    }
    const oxygenated =
      part.end <= circuit.stops.capillaries || part.start >= circuit.stops.pcapillaries;
    if (!core.exchange) core.stream.near.material.color.copy(oxygenated ? high : lowOxygen);
    else core.stream.near.material.color.set(0xffffff);
  };
  try {
    await Promise.all(parts.map(build));
  } catch (e) {
    disposed = true;
    builder.dispose();
    disposeTree(scene);
    renderer.dispose();
    throw e;
  }
  for (const part of parts) {
    const previous = parts.at(part.index - 1);
    if (!part.def.stage && !previous.def.stage) {
      joinVesselRings(previous.core.wall.geometry, part.core.wall.geometry);
    }
  }
  canvas.dataset.circuitParts = String(parts.length);
  const display = journeyView(renderer, resize);
  let yaw = 0,
    pitch = 0;
  function setLook(x, y) {
    yaw = x;
    pitch = y;
    canvas.dataset.look = JSON.stringify({ yaw, pitch });
    onLook?.();
    wake();
  }
  const center = () => setLook(0, 0);
  const detachLook = bindLook(canvas, {
    drag: true,
    read: () => ({ yaw, pitch }),
    change: setLook,
    center,
  });
  function resize() {
    if (display.active) return;
    if (disposed) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(
      lowResolution
        ? Math.min(1, 900 / width, Math.sqrt((software ? 255000 : 640000) / (width * height)))
        : Math.min(devicePixelRatio, 1.45),
    );
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    wake();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const lost = (e) => {
    e.preventDefault();
    paused = true;
    onError(
      'Forbindelsen til grafikkortet blev afbrudt. Genindlæs spillet. Dine gemte resultater bevares.',
    );
  };
  canvas.addEventListener('webglcontextlost', lost);

  function draw(dt) {
    const { segment, u } = circuit.locate(distance);
    const { id, def } = segment;
    const d = segment.start + u * segment.size;
    const chamber = !!def.stage;
    const eye = circuit.at(d);
    const ventricle = id === 'rv' || id === 'lv';
    const radius = chamber ? def.stage.radius * def.scale : def.radius;
    const look = forward.clone().applyQuaternion(frames(d * 10));
    const aim =
      focus && !flight && ['ra', 'rv', 'la', 'lv', 'right', 'left'].includes(stage.id) ? 1 : 0;
    focusAmount = motion.matches || paused ? aim : T.MathUtils.damp(focusAmount, aim, 6, dt);
    if (chamber) {
      // Look ahead through the chamber, but align with the lumen at both ports.
      const a = ventricle ? 0.21 : 0.12;
      const amount =
        smooth(u, a, a + 0.12) * (1 - smooth(u, ventricle ? 0.5 : 0.65, ventricle ? 0.6 : 0.88));
      const target = segment.path.getPointAt(Math.min(1, u + 0.18));
      look.lerp(target.sub(eye).normalize(), amount).normalize();
      if (focusAmount > 0.001) {
        const rear = segment.path
          .getPointAt(ventricle ? 0.18 : 0.28)
          .sub(eye)
          .normalize();
        look.applyQuaternion(
          new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(look, rear), focusAmount),
        );
      }
    }
    const cap = def.kind === 'capillary';
    if (cap) {
      const offset = V(1, 0.1, 0.1).cross(look).normalize();
      look
        .addScaledVector(offset, 0.3 * smooth(u, 0.1, 0.34) * (1 - smooth(u, 0.55, 0.88)))
        .normalize();
    }
    camera.position.copy(eye);
    const blend = chamber
      ? 1
      : Math.max(
          parts.at(segment.index - 1).def.stage ? 1 - smooth(u * segment.size, 0, 5) : 0,
          parts[(segment.index + 1) % parts.length].def.stage
            ? 1 - smooth((1 - u) * segment.size, 0, 5)
            : 0,
        );
    const fov = camera.aspect < 0.75 ? 99 + 7 * blend : 77 + 19 * blend;
    camera.fov =
      motion.matches || !flight ? fov : T.MathUtils.lerp(camera.fov, fov, 1 - Math.exp(-dt * 5));
    camera.updateProjectionMatrix();
    camera.quaternion.copy(frames(d * 10));
    const aimed = new T.Quaternion().setFromUnitVectors(
      forward.clone().applyQuaternion(camera.quaternion),
      look,
    );
    camera.quaternion.premultiply(aimed);
    const heading = camera.quaternion.clone();
    camera.rotateY(yaw);
    camera.rotateX(pitch);
    camera.updateMatrixWorld(true);
    camera.userData.valveView = chamber;
    key.position.copy(eye).add(V(0.08, 0.14, 0.12));
    fill.position.copy(eye).addScaledVector(look, radius * 1.6);
    scene.fog.density = 0.06 / Math.max(0.7, radius);
    const visible = [];
    for (const p of parts) {
      const { core } = p;
      // Wrap the visibility interval through the aortic root as well.
      const ahead = T.MathUtils.euclideanModulo(p.start - d, circuit.length);
      const behind = T.MathUtils.euclideanModulo(d - p.end, circuit.length);
      const show =
        p === segment ||
        ahead < Math.max(6, radius * 3) ||
        behind < (focus || yaw || pitch || display.active ? 10 : 2);
      core.group.visible = show;
      if (!show) continue;
      visible.push(p.id);
      core.update?.(time, motion.matches);
      core.exchange?.(time);
      core.stream.update(time, camera, {
        reduced: motion.matches,
        clearance: 8,
        cellColor: core.cellColor,
      });
    }
    const valve = circuit.valves.find((v) => v.id === stage.id);
    // Normalised coordinate in the valve approach. At .73 the camera is
    // exactly in the plane of the corresponding leaflet attachment.
    const relative = valve?.center - distance;
    const cameraU = valve ? T.MathUtils.clamp(0.73 - relative / segment.size, 0, 1) : u;
    Object.assign(canvas.dataset, {
      cameraU: cameraU.toFixed(5),
      distance: d.toFixed(5),
      fov: camera.fov.toFixed(2),
      circuitSegment: id,
      visibleParts: visible.join(','),
      cameraPosition: JSON.stringify(eye.toArray()),
      valveOpening: String(valve ? (motion.matches ? 1 : valveOpening(valve, time)) : 0),
    });
    if (beforeRender?.(scene, camera, heading, time) !== false) display.render(scene, camera);
  }
  function enter(s, following) {
    if (disposed) return;
    if (stage?.id !== s.id) center();
    stage = visualAnatomy(s, following);
    next = following;
    distance = circuit.stops[s.id];
    age = 0;
    flight = null;
    ready = false;
    report = -Infinity;
    const valve = circuitRoot.getObjectByName(s.id)?.userData;
    Object.assign(canvas.dataset, {
      stage: s.id,
      shape: stage.shape,
      valve: valve?.leafletCount ? s.id : '',
      chordae: String(valve?.chordae || 0),
      leaflets: String(valve?.leafletCount || 0),
      pulmonary: String(stage.profile.pulmonary),
    });
    wake();
  }
  function tick(stamp) {
    raf = 0;
    if (disposed || (document.hidden && !display.active) || !stage) return;
    const elapsed = last === null ? 0 : (stamp - last) / 1000,
      dt = Math.min(0.25, elapsed);
    last = stamp;
    let done;
    if (!paused) {
      age += dt;
      if (flight) {
        flight.age = motion.matches ? flight.duration : Math.min(flight.duration, flight.age + dt);
        const sample = flight.sample(flight.age);
        time = sample.time;
        distance = sample.distance;
        if (flight.age >= flight.duration) {
          done = flight.done;
          flight = null;
        }
      } else {
        time = motion.matches ? 0 : clock();
        if (!ready) {
          ready = true;
          onReady();
        }
      }
    }
    if (dirty || !paused) {
      dirty = false;
      draw(dt);
      if (elapsed > 0 && !paused && !motion.matches) {
        fps = 0.86 * fps + 0.14 * Math.min(60, 1 / elapsed);
        if (quality === 'auto' && !lowResolution && fps < 27 && ++slow > 50) {
          lowResolution = true;
          resize();
        }
      }
      if (stamp - report > 120 || paused || motion.matches || done) {
        report = stamp;
        canvas.dataset.meshQuality = meshQuality;
        onFrame({
          ready,
          age,
          anchors,
          location: flight?.ok ? circuit.locationAt(distance) : null,
          fps: motion.matches || paused ? 0 : fps,
          quality: lowResolution ? 'Let' : 'Høj',
          triangles: renderer.info.render.triangles,
          drawCalls: renderer.info.render.calls,
        });
      }
    }
    done?.();
    if (!raf && !disposed && (dirty || (!paused && (!motion.matches || flight))))
      raf = display.request(tick);
  }
  function wake() {
    dirty = true;
    last = null;
    if (!disposed && !raf && (!document.hidden || display.active)) raf = display.request(tick);
  }
  document.addEventListener('visibilitychange', wake);
  motion.addEventListener('change', wake);
  resize();
  return {
    enter,
    renderer,
    display,
    center,
    look: () => ({ yaw, pitch }),
    pause(value) {
      paused = value;
      wake();
    },
    pick(x, y) {
      if (!ready || paused || flight) return -1;
      const buttons = canvas.parentElement.querySelectorAll('[data-passage]');
      for (const b of buttons) {
        const box = b.getBoundingClientRect();
        if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)
          return Number(b.dataset.passage);
      }
      return -1;
    },
    travel(side, ok, done) {
      if (!ready || paused || flight || !next) return false;
      ready = false;
      center();
      const start = time;
      const trip = ok
        ? circuit.trip(distance, circuit.stops[next.id], start)
        : {
            duration: 0.6,
            sample: (age) => ({ time: start + age, distance: distance }),
          };
      flight = { ...trip, age: 0, done, ok };
      wake();
      return true;
    },
    resumeChoice() {
      ready = true;
      wake();
    },
    focusAnatomy(value) {
      focus = value;
      wake();
    },
    dispose() {
      disposed = true;
      display.cancel(raf);
      detachLook();
      display.dispose();
      observer.disconnect();
      builder.dispose();
      document.removeEventListener('visibilitychange', wake);
      motion.removeEventListener('change', wake);
      canvas.removeEventListener('webglcontextlost', lost);
      disposeTree(scene);
      builder.cellGeo.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
