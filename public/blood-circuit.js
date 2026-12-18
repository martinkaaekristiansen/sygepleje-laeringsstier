import * as T from './three.module.min.js';
import { createOxygenNetwork } from './oxygen-network.js';
import { valveTransit, HEART_PERIOD } from './journey-physiology.js';

// All levels travel the same closed loop. Fractions locate teaching stops
// within real pieces of anatomy, independent of the order of answer buttons.
const course = [
  ['aorta', { ascending: 0.29, aorta: 0.29, arch: 0.73 }],
  ['arteries', { arteries: 0.42 }],
  ['arterioles', { arterioles: 0.47 }],
  ['systemic-capillary', { capillaries: 0.38 }],
  ['venules', { venules: 0.43 }],
  ['veins', { veins: 0.6 }],
  ['svc', { svc: 0.6, cava: 0.6 }],
  ['ra', { ra: 0.77 }],
  ['rv', { tricuspid: 0.015, rv: 0.49, right: 0.49, pulmonaryValve: 0.615 }],
  ['trunk', { trunk: 0.58 }],
  ['right:pa', { pa: 0.39, rpa: 0.39 }],
  ['right:parterioles', { parterioles: 0.39 }],
  ['right:pulmonary-capillary', { pcapillaries: 0.38, lungs: 0.38 }],
  ['right:pvenules', { pvenules: 0.35 }],
  ['right:pv', { pv: 0.55 }],
  ['la', { la: 0.77 }],
  ['lv', { mitral: 0.015, lv: 0.49, left: 0.49, aorticValve: 0.615 }],
];

export function createBloodCircuit() {
  const { parts, hearts } = createOxygenNetwork();
  // Follow the right branch of the pulmonary bifurcation. Align the
  // neighbouring handles with the fixed axis of the gas exchange bed.
  for (const [id, index, reference, end] of [
    ['right:pa', 1, 'trunk', 1],
    ['right:parterioles', -2, 'right:pulmonary-capillary', 0],
    ['right:pvenules', 1, 'right:pulmonary-capillary', 1],
  ]) {
    const path = parts.get(id).path;
    const control = path.points.at(index);
    const endpoint = path.points.at(index === 1 ? 0 : -1);
    const offset = control.distanceTo(endpoint) * (index === 1 ? 1 : -1);
    control.copy(endpoint).addScaledVector(parts.get(reference).path.getTangentAt(end), offset);
    path.updateArcLengths();
  }
  const stops = {},
    segments = [],
    valves = [];
  let length = 0;
  for (const [id, locations] of course) {
    const def = hearts[id] || parts.get(id);
    const path = def.path;
    const size = path.getLength();
    const segment = {
      id,
      def,
      path,
      location: locations[id] ? id : Object.keys(locations)[0],
      start: length,
      end: length + size,
      size,
      index: segments.length,
    };
    for (const [key, fraction] of Object.entries(locations)) stops[key] = length + size * fraction;
    if (id === 'rv' || id === 'lv') {
      const left = id === 'lv';
      for (const [name, kind, u, before, after] of [
        [left ? 'mitral' : 'tricuspid', left ? 'av-two' : 'av-three', 0.1, 0.026, 0.205],
        [left ? 'aorticValve' : 'pulmonaryValve', 'semilunar', 0.73, 0.63, 0.835],
      ])
        valves.push({
          id: name,
          kind,
          center: length + size * u,
          begin: length + size * before,
          end: length + size * after,
        });
    }
    segments.push(segment);
    length += size;
  }
  function locate(d) {
    const distance = T.MathUtils.euclideanModulo(d, length);
    const segment = segments.find((p) => distance < p.end) || segments[0];
    return { segment, u: (distance - segment.start) / segment.size };
  }
  function locationAt(d) {
    const { segment, u } = locate(d);
    const valve = valves.find((v) => d >= v.begin && d <= v.end);
    if (valve) return valve.id;
    if (segment.id === 'aorta' && u > 0.57) return 'arch';
    return segment.location;
  }
  function at(d) {
    const { segment, u } = locate(d);
    return segment.path.getPointAt(u);
  }
  // Break only at valve gates. After a wait the blood, valve and camera
  // enter slow motion together. Stretch the opening by exactly one beat,
  // returning to the same phase of the heart sound on the other side.
  function trip(from, to, time) {
    if (to <= from) to += length;
    const stages = [];
    let t = 0,
      d = from,
      physiology = time;
    function add(end, seconds, simulated = seconds, gate) {
      stages.push({ from: d, to: end, t, seconds, simulated, physiology, gate });
      t += seconds;
      d = end;
      physiology += simulated;
    }
    function glide(end) {
      if (end > d) add(end, Math.max(0.45, Math.min(7, (end - d) / 7.6 + 0.65)));
    }
    for (const valve of valves) {
      if (valve.center <= from || valve.center >= to) continue;
      glide(valve.begin);
      const window = valveTransit(valve, physiology);
      if (window.wait > 0) add(d, window.wait);
      add(valve.end, window.duration + HEART_PERIOD, window.duration, valve);
    }
    glide(to);
    return {
      duration: t,
      stages,
      sample(age) {
        const x = stages.find((p) => age < p.t + p.seconds) || stages.at(-1);
        const u = T.MathUtils.clamp((age - x.t) / x.seconds, 0, 1);
        return {
          distance: T.MathUtils.lerp(x.from, x.to, T.MathUtils.smoothstep(u, 0, 1)),
          time: x.physiology + u * x.simulated,
          gate: x.gate,
        };
      },
    };
  }
  return { segments, stops, valves, length, locate, locationAt, at, trip };
}

// TubeGeometry chooses a local radial frame for each curve. Match the
// nearest spokes at the cut, keeping the duplicate UV seam on both sides.
export function joinVesselRings(previous, next) {
  const count = previous.parameters.radialSegments;
  const start = previous.parameters.tubularSegments * (count + 1);
  const a = previous.attributes.position,
    b = next.attributes.position;
  const point = new T.Vector3(),
    first = new T.Vector3().fromBufferAttribute(a, start);
  let nearest = Infinity,
    shift = 0;
  for (let i = 0; i < count; i++) {
    const gap = point.fromBufferAttribute(b, i).distanceToSquared(first);
    if (gap < nearest) {
      nearest = gap;
      shift = i;
    }
  }
  for (let i = 0; i < count; i++) {
    const j = (shift + i) % count;
    point.fromBufferAttribute(a, start + i).lerp(new T.Vector3().fromBufferAttribute(b, j), 0.5);
    a.setXYZ(start + i, point.x, point.y, point.z);
    b.setXYZ(j, point.x, point.y, point.z);
  }
  a.copyAt(start + count, a, start);
  b.copyAt(count, b, 0);
}
