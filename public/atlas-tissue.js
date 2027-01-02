import * as T from './three.module.min.js';
import { smoothWallSeam, trabecularField } from './journey-myocardium.js';
import { mucosaRadius, MUCOSA_REGIONS } from './digestion-mucosa.js';
import { lumenRadius } from './digestion-anatomy.js';
import { VALVE_ANATOMY } from './journey-valves.js';

export const V = (...xyz) => new T.Vector3(...xyz);
const { sin, cos, abs, exp, pow, PI } = Math;
const tau = 2 * PI;
const { smoothstep: step, lerp } = T.MathUtils;
const bell = (x) => exp(-x * x);
const ridge = (x, n = 4) => pow(0.5 + 0.5 * cos(x), n);
export const rand = (i) => T.MathUtils.euclideanModulo(sin(i * 138.213 + 43.1) * 34674.234, 1);
export function solid(color, props = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.36, ...props });
}
export function place(root, geo, mat, point, scale) {
  const m = new T.Mesh(geo, mat);
  if (point) m.position.copy(point);
  if (scale) m.scale.fromArray(scale);
  root.add(m);
  return m;
}
export function batch(root, count, geometry, material, fn) {
  const group = new T.InstancedMesh(geometry, material, count);
  const o = new T.Object3D();
  for (let i = 0; i < count; i++) {
    const color = fn(o, i);
    if (color) group.setColorAt(i, color);
    o.updateMatrix();
    group.setMatrixAt(i, o.matrix);
  }
  root.add(group);
  return group;
}

// A common wall coordinate system (angle around the lumen, distance along
// it) keeps folds, lesions and annotations registered when switching views.
const bloodTint = new T.Color(0x94051c),
  fibrin = new T.Color(0xffedb5);
const inflamed = new T.Color(0xe13538),
  ecchymosis = new T.Color(0x780c29);
const shade = new T.Color();
export function lesion(mode, a, s, color) {
  const noise = sin(a * 23 + sin(s * 2.9)) * cos(4.5 * s + sin(a * 7)) + 0.35 * sin(a * 52 - 8 * s);
  const fleck =
    sin(43 * a + 2 * cos(s * 3)) * cos(11 * s + sin(a * 17)) + 0.42 * sin(a * 89 - 17 * s);
  if (mode === 'gastric' || mode === 'duodenal') {
    // An eccentric excavated crater with a rolled inflamed edge,
    // a fibrinous floor and folds converging on the defect.
    const x = 2 * Math.sin((a + 0.09) * 0.5) * (mode === 'gastric' ? 3.45 : 3.85);
    const y = (s - (mode === 'gastric' ? 6.6 : 4.7)) / (mode === 'gastric' ? 1.8 : 1.28);
    const d = Math.hypot(x, y) + 0.046 * noise;
    const lip = bell((d - 1) * 4.3);
    const base = 1 - step(d, 0.52, 0.9);
    const folds = ridge(Math.atan2(y, x) * 10 + 0.35 * noise, 3) * bell((d - 1.42) * 1.5);
    color
      .lerp(bloodTint, 0.97 * bell((d - 0.84) * 1.85))
      .lerp(fibrin, base * (0.88 + 0.08 * fleck));
    color.multiplyScalar(1 + base * 0.16 * noise + 0.15 * lip);
    return 0.44 * base - 0.29 * lip - 0.16 * folds;
  }
  if (mode === 'crohn') {
    // Intersecting serpiginous longitudinal and transverse fissures with
    // islands of oedematous mucosa, separated by spared segments.
    const area =
      step(s + 0.55 * noise, 0.5, 2.4) * (1 - step(s + 0.6 * noise, 8, 10)) + step(s, 13, 16);
    const x = sin(8 * a + 0.52 * sin(1.7 * s + 3 * a) + 0.17 * noise);
    const y = cos(2.85 * s + 1.6 * sin(4 * a + s * 0.6) + 0.25 * noise);
    const valley = abs(x) * (0.3 + 0.7 * abs(y));
    const crack = 1 - step(valley, 0.06, 0.24);
    const depth = 1 - step(abs(x) + 0.1 * noise, 0.02, 0.22);
    color
      .lerp(inflamed, area * 0.65)
      .lerp(ecchymosis, crack * area)
      .lerp(fibrin, area * depth * 0.89);
    color.multiplyScalar(1 + 0.25 * area * valley);
    return area * (-0.3 - 0.47 * valley + 0.28 * depth + 0.075 * noise);
  }
  if (mode === 'uc' || mode === 'cystitis') {
    const uc = mode === 'uc';
    const patch = cos(5 * a + sin(2 * s)) * sin(s * 1.35 + cos(7 * a)) + 0.48 * noise;
    color.lerp(inflamed, uc ? 0.92 : step(patch, -1.15, 0.85) * 0.88);
    const bleed = step(fleck + 0.35 * patch, 0.55, 1.08);
    color.lerp(bloodTint, bleed).lerp(ecchymosis, step(fleck, 1, 1.32));
    const erosion = uc ? step(patch - 0.18 * fleck, 0.91, 1.21) : 0;
    color.lerp(fibrin, erosion * 0.9);
    return (uc ? -0.17 + 0.044 * fleck : -0.095 * patch) + 0.07 * erosion - 0.065 * bleed;
  }
  if (mode === 'stone') {
    const pressure = bell((s - 4) * 0.68);
    color.lerp(bloodTint, 0.8 * pressure);
    return 0.25 * (1 - step(s, 1, 3)) - 0.5 * pressure;
  }
  return 0;
}
const isColon = (id) => ['caecum', 'ascending', 'transverse', 'descending', 'sigmoid'].includes(id);
export function wallProfile(system, node, mode, side) {
  const { id, kind } = node;
  const vent = id === 'lv' || id === 'rv';
  const trab = vent ? trabecularField(id === 'lv' ? 'left' : 'right', 5) : null;
  const chamber = vent || kind === 'atrium';
  const pocket = id === 'bladder' || id === 'stomach';
  const colon = system === 'gut' && isColon(id);
  const blood = system === 'blood';
  const small = MUCOSA_REGIONS[id];
  const baseColor = new T.Color(
    blood
      ? node.oxygen === 'low'
        ? 0xad5163
        : 0xdc5456
      : system === 'air'
        ? 0xf1a196
        : system === 'renal'
          ? 0xee9885
          : small
            ? small.color
            : 0xf28d80,
  );
  const high =
    mode === 'uc' ||
    mode === 'crohn' ||
    mode === 'cystitis' ||
    mode === 'gastric' ||
    mode === 'duodenal';
  const sign = side === 'left' ? -1 : 1;
  const turn =
    {
      ascending: 0.86,
      transverse: -0.7,
      sigmoid: 1.13,
      descending: -0.34,
      duodenum: 1.2,
      arch: 1.6,
      bronchus: sign,
      mainbronchus: sign * 0.75,
      ureter: 0.35,
      stomach: -0.57,
      jejunum: -1.13,
      ileum: 0.87,
    }[id] ?? 0.36;
  const center = (s) => turn * (1 - cos(0.21 * s)) * Math.min(1, abs(s) / 7);
  const valve = !!VALVE_ANATOMY[id];
  const sample = (a, s, color) => {
    color.copy(baseColor);
    const j =
      sin(7 * a + 0.9 * s + sin(5 * a + s)) * 0.055 +
      0.031 * cos(11 * a - 1.2 * s) +
      0.018 * cos(19 * a + 0.7 * s + sin(9 * a + 2 * s));
    let r = 3.12 + j;
    if (valve) {
      const narrowing = bell((s - 4.9) / 2.3);
      r = lerp(r, 2.12, narrowing);
      if (kind !== 'semilunar') r *= 1 - narrowing * (id === 'mitral' ? 0.21 : 0.12) * sin(a) ** 2;
    } else if (chamber) {
      const bowl = bell((s - 0.6) / 6.7);
      r = 2.2 + 2.7 * bowl + 0.22 * cos(a * 3 + 0.4 * s) * bowl;
      if (trab) {
        const ridge = trab.sample(a, (s + 7) / 15);
        r -= ridge * 5.7;
        color.multiplyScalar(0.57 + 5 * ridge);
      } else if (id === 'ra') r -= 0.17 * ridge(18 * a + 1.3 * s, 3) * step(cos(a), 0, 1);
      r += j;
    } else if (blood) {
      r += 0.035 * sin(16 * a + 0.32 * s) + 0.035 * sin(a * 4 - 0.6 * s) + 0.1 * cos(s * 0.54);
      if (kind.includes('capillary')) r -= 0.8;
      if (kind === 'arteriole') r -= 0.45 + 0.32 * sin(s * 0.23);
      if (kind === 'vein') r *= 1 - 0.09 * cos(2 * a);
    } else if (pocket) {
      const gastric = id === 'stomach';
      const cavity = bell((s - 1) / (gastric ? 7.4 : 5.7));
      const folds = ridge(13 * a + 2.7 * cos(3 * a + 0.9 * s) + sin(6 * a - 0.74 * s), 2);
      r = 1.28 + (gastric ? 3.7 : 4.25) * cavity - (gastric ? 0.97 : 0.48) * folds * cavity + j;
      if (gastric) r += 0.45 * cos(a) * cavity;
      color.multiplyScalar(0.9 + 0.13 * folds);
    } else if (id === 'ureter' || id === 'urethra' || id === 'oesophagus') {
      const fold = ridge((id === 'oesophagus' ? 10 : 6) * a + 0.66 * sin(0.85 * s + a));
      r -= (id === 'ureter' ? 1.12 : 0.73) * fold;
      color.multiplyScalar(0.7 + 0.4 * fold);
    } else if (small) {
      r = mucosaRadius(id, s / 23, a) * 1.13 + j;
    } else if (colon) {
      const u = s * 0.046;
      r = lumenRadius(id, u, a) * 0.88 + j - 0.32 * ridge(a * 3 + sin(s * 0.42), 3);
      if (id === 'caecum') r += 1.02 * bell(s / 4);
    } else if (id === 'rectum' || id === 'anus') {
      r +=
        id === 'rectum'
          ? 1.33 * bell(s / 6) - 0.91 * ridge(1.65 * s + 0.97 * cos(a)) * ridge(2 * a + s * 0.72, 1)
          : -0.64 * ridge(9 * a + 0.46 * cos(s)) - 1.65 * step(s, 2, 7);
    } else if (system === 'air') {
      if (['trachea', 'mainbronchus', 'bronchus'].includes(id)) {
        const band = ridge(4.85 * s + 0.24 * cos(a * 3 + s), 2);
        const ring =
          id === 'trachea'
            ? step(sin(a), -0.91, -0.44)
            : id === 'bronchus'
              ? 0.65 + 0.34 * cos(a * 6 + s)
              : 1;
        r -= 0.29 * ring * band;
        color.lerp(shade.setHex(0xffd5be), ring * band * 0.68);
      } else if (id === 'nose') {
        r -= 1.42 * ridge(a * 6 + sin(s * 0.42)) * step(cos(a), -0.23, 0.22);
        r *= 1 - 0.26 * cos(2 * a);
      } else if (id === 'larynx') {
        const glottis = bell((s - 4.4) * 1.32);
        r -= 2.2 * glottis * ridge(2 * a + 0.19 * sin(a), 1);
        color.lerp(shade.setHex(0xfff0d8), glottis * 0.97);
      } else if (['duct', 'respiratory', 'sac'].includes(id)) {
        const pit = ridge(a * 9 + 1.3 * sin(1.73 * s), 1) * ridge(s * 3.2 + 0.65 * cos(a * 4), 1);
        r += pit * (id === 'respiratory' ? 0.55 : 1.58);
        color.multiplyScalar(1 - pit * 0.69);
      } else r -= 0.19 * ridge(a * 13 + 0.88 * sin(s + a)) + 0.15 * sin(s * 1.36);
    }
    if (mode) r += lesion(mode, a, s, color);
    color.multiplyScalar(0.97 + 0.87 * j + 0.033 * cos(19 * a - 6 * s));
    return r;
  };
  return { sample, center, high, chamber };
}

export function buildWall(ctx) {
  const { root, mode, node, map } = ctx;
  const { center, sample, high, chamber } = wallProfile(ctx.system, node, mode, ctx.side);
  const cols = high ? 288 : chamber ? 160 : 120,
    rows = high ? 348 : 210;
  const g = new T.PlaneGeometry(1, 1, cols, rows);
  const { position: p, uv } = g.attributes;
  const colors = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const c = new T.Color();
  // Plane indices are reversed to light the internal faces.
  const index = g.index.array;
  for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
  const at = (a, s, inset = 0) => {
    const r = sample(a, s, c) - inset;
    return V(center(s) + r * cos(a), r * sin(a), -s);
  };
  for (let j = 0; j <= rows; j++) {
    const u = j / rows;
    const s = high
      ? u < 0.1
        ? -19 + u * 170
        : u < 0.87
          ? -2 + (u - 0.1) * 18
          : 11.86 + (u - 0.87) * 105
      : -15 + 40 * u;
    for (let i = 0; i <= cols; i++) {
      const k = j * (cols + 1) + i;
      const v = at((tau * i) / cols, s);
      p.setXYZ(k, v.x, v.y, v.z);
      uv.setXY(k, (2 * i) / cols, s * 0.11);
      colors.setXYZ(k, c.r, c.g, c.b);
    }
  }
  g.setAttribute('color', colors);
  smoothWallSeam(g, rows, cols);
  const mat = solid(0xffffff, {
    vertexColors: true,
    map,
    bumpMap: map,
    bumpScale: 0.035,
    roughness: mode === 'uc' ? 0.41 : 0.33,
    side: T.DoubleSide,
  });
  place(root, g, mat).name = 'lumen-' + node.id;
  return at;
}
