import * as T from './three.module.min.js';
import { cellGeometry } from './journey-3d-geometry.js';
const V = (...xyz) => new T.Vector3(...xyz);
const TAU = Math.PI * 2;
const up = V(0, 1, 0);

export function curve(points) {
  return new T.CatmullRomCurve3(points.map((p) => V(...p)));
}
function mesh(parent, geometry, material, position = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new T.Mesh(geometry, material);
  m.position.fromArray(position);
  m.scale.fromArray(scale);
  parent.add(m);
  return m;
}
function solid(color, options = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.36, ...options });
}
function ellipsoid(parent, material, position, scale) {
  const small = Math.max(...scale) < 0.6;
  return mesh(
    parent,
    new T.SphereGeometry(1, small ? 16 : 36, small ? 12 : 24),
    material,
    position,
    scale,
  );
}
function tube(parent, material, path, r, segments = 56) {
  return mesh(parent, new T.TubeGeometry(path, segments, r, 16), material);
}
// A bright grazing reflection lets the viewer see fluid through the near
// wall while retaining the silhouette of the capsule and the tubular lumen.
function membrane(color, opacity = 0.15) {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(color) }, strength: { value: opacity } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 n;
      void main(){
        n = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      uniform vec3 tint;
      uniform float strength;
      void main(){
        vec3 N=normalize(n);
        float rim = pow(1.0-abs(N.z),1.6);
        float glint=pow(max(0.,dot(N,normalize(vec3(-.25,.48,1.)))),25.);
        gl_FragColor=vec4(mix(tint,vec3(1.),.55*rim+.38*glint),
          min(.99,strength+.97*rim+.54*glint));
        #include <colorspace_fragment>
      }`,
  });
}
function moving(parent, geometry, material, count, update) {
  const batch = new T.InstancedMesh(geometry, material, count);
  batch.frustumCulled = false;
  parent.add(batch);
  const object = new T.Object3D();
  return (time) => {
    for (let i = 0; i < count; i++) {
      update(object, i, time);
      object.updateMatrix();
      batch.setMatrixAt(i, object.matrix);
    }
    batch.instanceMatrix.needsUpdate = true;
  };
}
export function creatinineMolecule() {
  const group = new T.Group();
  const atoms = [
    ['N', -0.74, 0.28, 0],
    ['C', -0.46, -0.68, 0],
    ['C', 0.53, -0.68, 0],
    ['N', 0.84, 0.27, 0],
    ['C', 0.05, 0.86, 0],
    ['N', 0.02, 1.77, 0],
    ['O', 1.08, -1.4, 0],
    ['C', -1.62, 0.65, 0],
    ['H', -0.77, -0.97, 0.59],
    ['H', -0.77, -0.97, -0.59],
    ['H', -0.5, 2.1, 0.07],
    ['H', 0.58, 2.09, -0.07],
    ['H', -1.68, 1.32, 0],
    ['H', -1.98, 0.39, 0.56],
    ['H', -1.98, 0.39, -0.56],
  ];
  const palette = { C: 0x364458, N: 0x3675ed, O: 0xff4036, H: 0xfff9df };
  const materials = Object.fromEntries(
    Object.entries(palette).map(([k, c]) => [k, solid(c, { roughness: 0.2 })]),
  );
  const sphere = new T.SphereGeometry(1, 24, 16),
    rod = new T.CylinderGeometry(0.076, 0.076, 1, 10);
  const pearl = solid(0xffefd2);
  const points = atoms.map(([el, x, y, z]) => {
    const atom = mesh(group, sphere, materials[el], [x + 0.26, y - 0.27, z]);
    atom.scale.setScalar(el === 'H' ? 0.205 : 0.344);
    atom.userData.element = el;
    return atom.position;
  });
  for (const [a, b, double] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4, true],
    [4, 0],
    [4, 5],
    [2, 6, true],
    [0, 7],
    [1, 8],
    [1, 9],
    [5, 10],
    [5, 11],
    [7, 12],
    [7, 13],
    [7, 14],
  ]) {
    const axis = points[b].clone().sub(points[a]);
    const length = axis.length();
    axis.normalize();
    for (const offset of double ? [-0.116, 0.116] : [0]) {
      const bond = mesh(group, rod, pearl);
      bond.position.copy(points[a]).lerp(points[b], 0.5);
      bond.scale.y = length;
      bond.quaternion.setFromUnitVectors(up, axis);
      bond.position.addScaledVector(V(axis.y, -axis.x, 0), offset);
    }
  }
  return group;
}

export function toilet() {
  const root = new T.Group();
  const porcelain = solid(0xf4ffff, { roughness: 0.19 }),
    edge = solid(0xabcdd4);
  const profile = [
    [0.03, -2],
    [0.86, -2],
    [0.91, -1.94],
    [0.82, -1.18],
    [1.22, -1.05],
    [1.67, -0.59],
    [1.79, -0.08],
    [1.76, 0.04],
    [1.51, 0.04],
    [1.46, -0.05],
    [1.33, -0.46],
    [0.96, -0.85],
    [0.39, -1.07],
    [0.28, -1.51],
    [0, -1.56],
  ];
  mesh(
    root,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      80,
    ),
    porcelain,
    [0, 0, 0],
    [1, 1, 1.2],
  );
  const seat = mesh(
    root,
    new T.TorusGeometry(1.59, 0.188, 16, 80),
    porcelain,
    [0, 0.15, 0],
    [1, 1.2, 0.54],
  );
  seat.rotation.x = Math.PI / 2;
  const lid = ellipsoid(root, porcelain, [0, 1.66, -1.95], [1.68, 1.91, 0.145]);
  lid.rotation.x = -0.14;
  const hinge = mesh(root, new T.CylinderGeometry(0.13, 0.13, 2.16, 18), edge, [0, 0.12, -1.74]);
  hinge.rotation.z = Math.PI / 2;
  ellipsoid(root, solid(0x43bcd2, { roughness: 0.14 }), [0, -0.51, 0], [1.31, 0.13, 1.58]);
  const rings = [0, 1, 2].map(() => {
    const ring = mesh(
      root,
      new T.TorusGeometry(1, 0.018, 8, 64),
      new T.MeshBasicMaterial({ transparent: true, color: 0xbffffd }),
      [0, -0.36, 0],
    );
    ring.rotation.x = Math.PI / 2;
    return ring;
  });
  const drop = ellipsoid(root, membrane(0xffdc4f, 0.55), [0, 0, 0], [0.25, 0.42, 0.25]);
  const path = curve([
    [0, 5, 0.31],
    [0, 2.5, 0.28],
    [0, 1.3, 0.21],
    [0, -0.36, 0.1],
  ]);
  const splash = moving(root, new T.SphereGeometry(1, 10, 8), solid(0xa6f5ff), 22, (o, i, t) => {
    const u = Math.min(1, t * 1.38);
    const angle = i * 2.4;
    o.position.set(
      Math.sin(angle) * u * 1.31,
      -0.34 + 4 * (0.45 + (i % 6) * 0.17) * u * (1 - u),
      Math.cos(angle) * u * 1.4,
    );
    o.scale.setScalar(0.074 * Math.sin(u * Math.PI));
  });
  return {
    root,
    paths: { toilet: path },
    update(t, empty, impact, fraction) {
      drop.visible = fraction < 1;
      path.getPointAt(fraction, drop.position);
      splash(impact);
      rings.forEach((r, i) => {
        const u = impact * 0.64 - i * 0.19;
        r.visible = u > 0 && u < 1;
        r.scale.setScalar(u * 1.2);
        r.material.opacity = 1 - u;
      });
    },
  };
}

// Lumen coordinates are local to the moving observer. Longitudinal distance
// remains continuous through the filter, tubule, pelvis and lower urinary tract.
// Each row gives the length, teaching position, travel time, radius and colour.
const sections = [
  ['renal', 15, 0.45, 2.1, 2.3, 0xbf3545],
  ['afferent', 12, 0.46, 1.8, 1.72, 0xcc4453],
  ['glomerulus', 10, 0.68, 2.1, 2.27, 0xd94759],
  ['filter', 8, 0.5, 4.0, 2.25, 0xed9b8a],
  ['capsule', 9, 0.45, 1.9, 3.8, 0xe89e94],
  ['proximal', 16, 0.48, 2.8, 1.96, 0xe3947c],
  ['loop', 18, 0.5, 3.05, 1.32, 0xc17a83],
  ['distal', 14, 0.46, 2.5, 1.78, 0xe99688],
  ['collecting', 16, 0.48, 2.4, 1.98, 0xe3aa73],
  ['papilla', 9, 0.48, 1.6, 1.62, 0xd38972],
  ['calyx', 10, 0.4, 1.9, 3.45, 0xc77673],
  ['pelvis', 11, 0.46, 2.05, 4.2, 0xdf8f87],
  ['ureter', 20, 0.49, 3.12, 1.6, 0xc75362],
  ['bladder', 18, 0.51, 3.08, 7.1, 0xdb7e79],
  ['urethra', 13, 1, 2.46, 1.74, 0xcf6a71],
  ['toilet', 1, 1, 1.28, 1, 0x71d2ce],
];
let length = 0;
export const renalPath = Object.fromEntries(
  sections.map(([id, size, stop, seconds, radius, tint]) => {
    const start = length;
    length += size;
    return [id, { id, start, end: length, size, stop, seconds, radius, color: new T.Color(tint) }];
  }),
);
const {
  renal,
  glomerulus,
  filter,
  capsule,
  proximal,
  loop,
  distal,
  collecting,
  ureter,
  bladder,
  urethra,
} = renalPath;
const lerp = T.MathUtils.lerp,
  step = T.MathUtils.smoothstep;

const between = (s, a, b, d = 1.5) => step(s, a - d, a + d) * (1 - step(s, b - d, b + d));
export function routePoint(s, point = V()) {
  const bends = 1 - 0.92 * between(s, filter.start - 2, filter.end + 2, 3);
  const twist = between(s, proximal.start, distal.end, 5);
  return point.set(
    bends *
      (1.9 * Math.sin(s * 0.223) + 0.51 * Math.sin(s * 0.48) + twist * 1.03 * Math.sin(s * 0.64)),
    bends *
      (1.23 * Math.sin(0.335 * s + 0.7) +
        twist * 1.3 * Math.sin(s * 0.44) -
        0.32 * Math.cos(s * 0.46)),
    -s,
  );
}

function wall(s, angle) {
  let r = renal.radius;
  const color = renal.color.clone();
  for (const part of Object.values(renalPath).slice(1, -1)) {
    if (part.start > s + 4) break;
    const d = part === bladder || part === urethra ? 3.5 : 2.1;
    const f = step(s, part.start - d, part.start + d);
    color.lerp(part.color, f);
    r = lerp(r, part.radius, f);
  }
  const waves =
    between(s, ureter.start, ureter.end, 2) + between(s, urethra.start, urethra.end + 10, 1.2);
  const pocket = between(s, bladder.start + 1, bladder.end - 1, 4);
  const folded = Math.pow(0.5 + 0.5 * Math.cos(angle * 6 + 0.68 * Math.sin(s * 0.81)), 3);
  r *= 1 - waves * 0.32 * folded;
  const folds =
    0.042 * Math.sin(5 * angle + 0.88 * s) +
    0.018 * Math.cos(8 * angle - 0.51 * s) +
    0.018 * Math.sin(s * 3.1 + 4 * angle);
  const rugae = 0.08 * Math.sin(12 * angle + 3 * Math.sin(s * 1.22 + 3 * angle));
  const grooves = 0.023 * Math.cos(17 * angle + 0.32 * Math.sin(1.7 * s));
  r *= 1 + folds + grooves + pocket * rugae;
  if (s > urethra.end - 4) r *= 1 - 0.52 * step(s, urethra.end - 4, urethra.end);
  color.multiplyScalar(
    (1 + 0.08 * Math.sin(11 * angle + 1.4 * s) + 0.06 * Math.cos(7 * angle - 3 * s)) *
      (1 - 0.38 * folded * waves),
  );
  return { r, color };
}

// A repeating field of rounded epithelial cells. The signed distance from
// cell boundaries also drives the bump map, so wet highlights follow them.
function epithelium() {
  const n = 256,
    bytes = new Uint8Array(n * n * 4);
  const seed = (a, b) => 0.5 + 0.5 * Math.sin(643 * Math.cos(a * 17 + b * 389));
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x * 8) / n,
        v = (y * 8) / n;
      let first = 10,
        second = 10,
        shade = 0;
      for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++)
        for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) {
          const a = (i + 8) % 8,
            b = (j + 8) % 8,
            dx = u - i - 0.25 - 0.5 * seed(a, b),
            dy = v - j - 0.25 - 0.5 * seed(b, a + 3);
          const d = dx * dx + dy * dy;
          if (d < first) {
            second = first;
            first = d;
            shade = seed(a + 1, b + 3);
          } else second = Math.min(d, second);
        }
      const edge = step(Math.sqrt(second) - Math.sqrt(first), 0, 0.105);
      const nucleus = 1 - step(first, 0.013, 0.049);
      const k = (y * n + x) * 4;
      const t = 155 + edge * 57 + shade * 29 - nucleus * 31 + seed(x, y) * 8;
      bytes[k] = t;
      bytes[k + 1] = t - nucleus * 14;
      bytes[k + 2] = t + 8;
      bytes[k + 3] = 255;
    }
  const map = new T.DataTexture(bytes, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
function lining(root) {
  const map = epithelium();
  const skin = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map,
    bumpMap: map,
    bumpScale: 0.036,
    roughness: 0.48,
  });
  const chunks = [];
  const sides = 84,
    rows = 80;
  for (let start = -12; start < urethra.end; start += 12) {
    const end = Math.min(start + 12, urethra.end);
    const geo = new T.BufferGeometry(),
      pts = [],
      idx = [],
      colors = [],
      uv = [];
    for (let j = 0; j <= rows; j++) {
      const s = lerp(start, end, j / rows),
        origin = routePoint(s);
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * TAU,
          { r, color } = wall(s, a);
        pts.push(origin.x + r * Math.cos(a), origin.y + r * Math.sin(a), origin.z);
        colors.push(color.r, color.g, color.b);
        uv.push((i / sides) * 3, s * 0.205);
        if (i && j) {
          const k = pts.length / 3 - 1,
            p = k - sides - 1;
          idx.push(p - 1, p, k, p - 1, k, k - 1);
        }
      }
    }
    geo.setIndex(idx);
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const normals = geo.attributes.normal;
    for (let j = 0; j <= rows; j++) {
      const a = j * (sides + 1),
        b = a + sides;
      const normal = V()
        .fromBufferAttribute(normals, a)
        .add(V().fromBufferAttribute(normals, b))
        .normalize();
      normals.setXYZ(a, ...normal);
      normals.setXYZ(b, ...normal);
    }
    chunks.push({ start, end, obj: mesh(root, geo, skin) });
  }
  return (s) => {
    for (const c of chunks) c.obj.visible = c.start < s + 29 && c.end > s - 25;
  };
}
function filtration(root) {
  // Fenestra, basement membrane and interdigitating podocyte foot processes.
  // Leave a real opening through every layer for the observer and molecule.
  const gate = new T.Group();
  gate.position.copy(routePoint(filter.start));
  root.add(gate);
  const rim = solid(0xf9937d),
    inner = solid(0xd9535c),
    foot = solid(0x75d9ce),
    slits = solid(0x409b9e);
  const fibre = solid(0xffdb94);
  for (let i = 0; i < 20; i++) {
    const a = (TAU * i) / 20;
    const cell = ellipsoid(
      gate,
      i % 2 ? rim : inner,
      [1.72 * Math.cos(a), 1.72 * Math.sin(a), -0.92 + Math.cos(i) * 0.07],
      [1, 0.39, 0.43],
    );
    cell.rotation.z = a;
    ellipsoid(gate, rim, [1.19 * Math.cos(a), 1.19 * Math.sin(a), -0.64], [0.145, 0.145, 0.11]);
  }
  mesh(gate, new T.TorusGeometry(0.8, 0.115, 14, 54), rim, [0, 0, -0.96]);
  for (let k = 0; k < 2; k++)
    for (let i = -9; i <= 9; i++) {
      const p = [];
      for (let j = -12; j <= 12; j++) {
        const x = j * 0.22,
          y = i * 0.27 + Math.sin(j * 0.77 + i) * 0.047;
        const gap = (i < 0 ? -1 : 1) * 0.69 * Math.exp(-x * x * 1.5);
        p.push([k ? y + gap : x, k ? x : y + gap, -3.87 + 0.047 * Math.sin(j + i * 2) + k * 0.08]);
      }
      tube(gate, fibre, curve(p), 0.036, 36);
    }
  for (let i = -6; i <= 6; i++) {
    const f = i % 2 === 0 ? 1 : -1,
      y = i * 0.39;
    const cell = ellipsoid(gate, i % 2 ? foot : slits, [f * 1.75, y, -6.78], [1.22, 0.28, 0.35]);
    cell.rotation.z = 0.065 * Math.sin(i);
    ellipsoid(gate, i % 2 ? slits : foot, [-f * 1.83, y, -6.76], [1.24, 0.21, 0.25]);
  }
  return gate;
}

function brushBorder(root) {
  const count = 1780,
    body = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), solid(0xffbd83), count);
  const dummy = new T.Object3D();
  for (let i = 0; i < count; i++) {
    const s = proximal.start + 0.65 + ((proximal.size - 1.6) * (i + 0.5)) / count;
    const a = 2.39996 * i,
      r = wall(s, a).r;
    const h = 0.14 + 0.095 * (0.5 + 0.5 * Math.cos(i * 211.12));
    const inward = V(Math.cos(a), Math.sin(a), 0);
    routePoint(s, dummy.position).addScaledVector(inward, r - h * 0.68);
    dummy.quaternion.setFromUnitVectors(up, inward);
    dummy.scale.set(0.045, h, 0.045);
    dummy.updateMatrix();
    body.setMatrixAt(i, dummy.matrix);
  }
  root.add(body);
  return body;
}

function capillaries(root) {
  const tuft = new T.Group();
  root.add(tuft);
  for (let i = 0; i < 4; i++) {
    const points = [];
    for (let j = 0; j <= 32; j++) {
      const s = capsule.start + 1 + j * 0.21;
      const a = i * 1.53 + Math.cos(j * 0.42 + i) * 0.42;
      const r = 2.88 + 0.34 * Math.sin(j * 0.58);
      points.push(routePoint(s).add(V(Math.cos(a) * r, Math.sin(a) * r, 0)));
    }
    mesh(
      tuft,
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 64, 0.5, 16),
      solid(i % 2 ? 0xa82a43 : 0xd54d54),
    );
  }
  return tuft;
}

export function renalLumen() {
  const root = new T.Group(),
    visible = lining(root);
  const barrier = filtration(root),
    brush = brushBorder(root),
    tuft = capillaries(root);
  let progress = 0;
  const cells = moving(root, cellGeometry('low'), solid(0xe82e43), 21, (o, i, t) => {
    const s = (i * 1.719 + t * 1.15) % filter.start,
      a = i * 2.39 + t * 0.27;
    routePoint(s, o.position).add(V(Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0));
    o.rotation.set(0.7 * Math.sin(t * 0.8 + i) + 0.32, 0.68 * Math.cos(i + t * 0.57), i);
    o.scale.setScalar(0.38 + 0.13 * Math.cos(i));
  });
  const drops = moving(
    root,
    new T.SphereGeometry(1, 9, 6),
    solid(0xb1f4ef, { emissive: 0x155a62 }),
    124,
    (o, i, t) => {
      const a = i * 2.399 + t * 0.1,
        s = progress + ((i * 0.793 + t * 1.67) % 22) - 5;
      const out =
        (s > proximal.start && s < loop.start + loop.size / 2) ||
        (s > collecting.start && s < collecting.end);
      const u = (i * 0.572 + t * 0.34) % 1;
      const r = (0.35 + u * (out ? 1.92 : 0.96)) * (s > filter.start && s < filter.end ? 0.33 : 1);
      routePoint(s, o.position).add(V(Math.cos(a) * r, Math.sin(a) * r, 0));
      o.scale.setScalar(
        (0.024 + 0.018 * Math.sin(i * 31)) * (1 - step(Math.abs(s - progress), 11, 17)),
      );
    },
  );
  const salts = moving(
    root,
    new T.OctahedronGeometry(1),
    solid(0xfde494, { emissive: 0x573510 }),
    48,
    (o, i, t) => {
      const s =
        loop.start + loop.size * 0.5 + ((i * 1.93 + t * 0.69) % (loop.size * 0.5 + distal.size));
      const a = i * 2.39,
        r = 0.5 + ((i * 0.592 + t * 0.4) % 1) * 1.6;
      routePoint(s, o.position).add(V(Math.cos(a) * r, Math.sin(a) * r, 0));
      o.scale.setScalar(0.068);
      o.rotation.set(a, t, a + t);
    },
  );
  return {
    root,
    update(s, time) {
      progress = s;
      visible(s);
      barrier.visible = s > glomerulus.start - 3 && s < capsule.end + 3;
      tuft.visible = s > filter.start && s < proximal.end;
      brush.visible = s > capsule.start - 4 && s < loop.end;
      cells(time);
      drops(time);
      salts(time);
    },
  };
}
