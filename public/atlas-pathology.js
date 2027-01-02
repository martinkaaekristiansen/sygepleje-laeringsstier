import * as T from './three.module.min.js';
import { cellGeometry } from './journey-3d-geometry.js';
import { V, rand, place, solid, batch } from './atlas-tissue.js';

const { sin, cos, PI } = Math;
const tau = PI * 2;
const ball = (n = 14) => new T.SphereGeometry(1, n, n - 3);
function cord(root, points, r, mat) {
  return place(
    root,
    new T.TubeGeometry(new T.CatmullRomCurve3(points), points.length * 2, r, 6),
    mat,
  );
}

// Granulocytes have a membrane, cytoplasm and one lobulated nucleus.
function leukocyte(root, position, size, lobes) {
  const cell = new T.Group();
  cell.position.copy(position);
  cell.scale.setScalar(size);
  const nucleus = solid(0x714376);
  const geo = ball(20);
  place(cell, geo, solid(0xffe6be, { transparent: true, opacity: 0.32, depthWrite: false }));
  const path = [];
  for (let i = 0; i < lobes; i++) {
    const a = (5 * i) / lobes;
    const point = V(0.51 * cos(a), 0.48 * sin(a), 0.23 * cos(i * 4));
    path.push(point);
    place(cell, geo, nucleus, point, [0.26, 0.29, 0.26]);
  }
  cord(cell, path, 0.075, nucleus);
  batch(cell, 66, ball(7), solid(0xffdfbc), (o, i) => {
    const a = i * 2.4,
      y = i / 33 - 1,
      r = Math.sqrt(1 - y * y);
    o.position.set(cos(a) * r, y, sin(a) * r).multiplyScalar(0.96);
    o.scale.setScalar(0.025 + 0.044 * rand(i));
  });
  root.add(cell);
  return cell;
}

export function bloodCells(ctx) {
  const { root, node, mode, tick } = ctx;
  const iron = mode === 'iron',
    mega = mode === 'mega',
    cap = node.kind.includes('capillary');
  const size = cap ? 1.38 : iron ? 0.42 : mega ? 0.8 : 0.59;
  const geometry = cellGeometry('low');
  const p = geometry.attributes.position;
  const pigment = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const base = new T.Color(node.oxygen === 'low' ? 0xcc152c : 0xed1c30);
  const light = new T.Color(iron ? 0xffcbc0 : 0xff7970);
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i));
    const pale = 1 - T.MathUtils.smoothstep(r, iron ? 0.49 : 0.08, iron ? 0.79 : 0.46);
    const c = base.clone().lerp(light, pale * (iron ? 0.97 : 0.41));
    if (iron) p.setZ(i, p.getZ(i) * (0.91 - 0.61 * pale));
    pigment.setXYZ(i, c.r, c.g, c.b);
  }
  geometry.setAttribute('color', pigment);
  geometry.computeVertexNormals();
  const valve = ['av-two', 'av-three', 'semilunar'].includes(node.kind);
  const n = cap ? 6 : valve ? 9 : iron ? 23 : mega ? 12 : 32;
  const stream = new T.InstancedMesh(
    geometry,
    solid(0xffffff, { vertexColors: true, roughness: 0.43 }),
    n,
  );
  stream.frustumCulled = false;
  root.add(stream);
  const neutro = mega ? leukocyte(root, V(-0.96, -0.24, -4.65), 0.91, 6) : null;
  const dummy = new T.Object3D();
  tick.push((t) => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.399 + 0.12 * sin(t * 0.4 + i);
      const s = (((i * 22) / n + t * 0.76 + 6) % 22) - 2;
      const r = cap ? 0.37 : valve ? 1.36 : 1.04 + rand(i) * 0.83;
      dummy.position.set(cos(a) * r + 0.16 * sin(s * 0.4), sin(a) * r, -s);
      dummy.rotation.set(0.45 * sin(i + t * 0.42), 0.9 * cos(i * 36 + t * 0.28), a + t * 0.15);
      const k =
        size *
        (0.87 + 0.22 * rand(i + 30)) *
        (mega ? T.MathUtils.smoothstep(s, 0.6, 2.1) : 1) *
        (valve ? T.MathUtils.smoothstep(s, 6, 9) : 1) *
        (cap ? T.MathUtils.smoothstep(s, 1.9, 3) : 1);
      const stretch = mega ? 1.32 : iron && i % 7 === 2 ? 1.8 : 1;
      dummy.scale.set(k * stretch, k / (iron ? stretch : 1), k);
      dummy.updateMatrix();
      stream.setMatrixAt(i, dummy.matrix);
    }
    stream.instanceMatrix.needsUpdate = true;
    if (neutro) {
      neutro.rotation.set(0.16 * sin(t), 0.22 * cos(0.4 * t), 0.17 * t);
      neutro.position.y = -0.42 + 0.45 * sin(0.67 * t);
    }
  });
  if (neutro) ctx.mark('Hypersegmenteret neutrofil', neutro.position);
}

export function calculus(ctx) {
  const stone = new T.Group();
  ctx.root.add(stone);
  stone.position.set(0.15, -0.06, -4.55);
  const surface = (x, y, z) =>
    1.54 +
    0.12 * sin(x * 9 + y * 7) * cos(z * 11) +
    0.13 * cos(z * 7 + y * 12) * sin(x * 15) +
    0.09 * sin(23 * y + 19 * z + 23 * x);
  const g = new T.IcosahedronGeometry(1, 21);
  const p = g.attributes.position;
  const colors = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const r = surface(x, y, z);
    p.setXYZ(i, r * x, r * y, r * z);
    const c = new T.Color(0x6a3814).lerp(
      new T.Color(0xcf9851),
      T.MathUtils.smoothstep(r, 1.32, 1.84),
    );
    colors.setXYZ(i, c.r, c.g, c.b);
  }
  g.setAttribute('color', colors);
  g.computeVertexNormals();
  place(stone, g, solid(0xffffff, { vertexColors: true, roughness: 0.65 }));
  // A rough calcium oxalate aggregate with angular bipyramidal crystals.
  batch(
    stone,
    920,
    new T.OctahedronGeometry(1),
    solid(0xffffff, { flatShading: true, roughness: 0.54 }),
    (o, i) => {
      const z = 1 - (2 * i + 1) / 920,
        r = Math.sqrt(1 - z * z),
        a = i * 2.39996,
        x = r * cos(a),
        y = r * sin(a);
      o.position.set(x, y, z).multiplyScalar(surface(x, y, z));
      o.lookAt(0, 0, 0);
      o.rotateZ(i * 0.18);
      const k = 0.043 + 0.104 * rand(i);
      o.scale.set(k, k, k * (0.71 + 0.93 * rand(i + 14)));
      return new T.Color(0x804223).lerp(new T.Color(0xffe3a8), rand(i + 584) ** 2);
    },
  );
  ctx.mark('Nyresten · Calculus ureteris', V(1, 0.6, -3.1));
}

export function flecks(ctx, count, color) {
  const geo = new T.BufferGeometry();
  const positions = [];
  for (let i = 0; i < count; i++)
    positions.push((rand(i) - 0.5) * 9, (rand(i + 309) - 0.5) * 9, 6 - 22 * rand(i + 128));
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const particles = new T.Points(
    geo,
    new T.PointsMaterial({
      color,
      size: ctx.mode === 'cystitis' ? 0.054 : 0.025,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
  );
  ctx.root.add(particles);
  ctx.tick.push((t) => {
    particles.position.y = 0.24 * cos(t * 0.5);
    particles.position.z = -0.66 * sin(t * 0.37);
  });
}

export function lungFluid(ctx) {
  const { root, mode, node, map } = ctx;
  const pus = mode === 'pneumonia';
  const airSac = node.id === 'alveolus';
  const level = airSac ? -0.51 : -0.49;
  // A meniscus with very different viscosity, cellularity and transparency.
  const height = (x, z) =>
    level +
    0.06 * sin(x * 4 + 0.64 * sin(z)) * cos(z * 5) +
    (pus
      ? 0.22 * cos(2 * x + z * 2) + 0.18 * sin(z * 2.4) + 0.07 * sin(8 * x + 7 * z)
      : 0.04 * cos(3 * z + x));
  const fluid = new T.PlaneGeometry(13, 28, 92, 140);
  fluid.rotateX(-PI / 2);
  const p = fluid.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  fluid.computeVertexNormals();
  place(
    root,
    fluid,
    solid(pus ? 0xe0b278 : 0xffcece, {
      side: T.DoubleSide,
      roughness: pus ? 0.52 : 0.16,
      map: pus ? map : null,
      transparent: !pus,
      opacity: pus ? 1 : 0.76,
    }),
  );
  if (pus) {
    const strand = solid(0xffdfa0);
    for (let i = 0; i < 26; i++) {
      const points = [];
      for (let j = 0; j <= 20; j++) {
        const x = 2.7 * cos(i) + 0.29 * sin(0.38 * j + i) + 0.37 * cos(i * 0.4 + j * 0.34),
          z = 1 - 9 * rand(i) - j * 0.13;
        points.push(V(x, height(x, z) + 0.13 + 0.09 * sin(i + j * 0.86), z));
      }
      cord(root, points, 0.014 + 0.02 * rand(i), strand);
    }
    batch(root, 460, ball(9), solid(0xffedc4), (o, i) => {
      const x = 5 * (rand(i) - 0.5),
        z = 1 - 9 * rand(i + 454);
      o.position.set(x, height(x, z) + 0.036, z);
      o.scale.setScalar(0.04 + rand(i + 24) * 0.084);
      return new T.Color(0xaa7244).lerp(new T.Color(0xfffce5), 0.47 + 0.53 * rand(i + 4));
    });
    for (let i = 0; i < 7; i++) {
      const x = 1.87 * cos(i * 2.4),
        z = -2.7 - i * 0.41;
      leukocyte(root, V(x, height(x, z) + 0.24, z), 0.23 + rand(i) * 0.11, 3 + (i % 2));
    }
    flecks(ctx, 270, 0xffd391);
    ctx.mark('Ekssudat med neutrofile', V(0.6, -0.46, -3.6));
  } else {
    const foam = solid(0xfff5ec, {
      transparent: true,
      opacity: 0.77,
      roughness: 0.16,
      depthWrite: false,
    });
    const bubbles = batch(root, 560, ball(12), foam, (o, i) => {
      const x = 5.8 * (rand(i) - 0.5),
        z = 1 - 9 * rand(i + 149);
      const k = 0.036 + 0.164 * rand(i + 22) ** 3;
      o.position.set(x, height(x, z) + k * 0.77 + 0.04 * sin(i), z);
      o.scale.setScalar(k);
    });
    ctx.tick.push((t) => (bubbles.position.y = 0.045 * sin(t * 1.6)));
    ctx.mark('Skummende ødemvæske', V(1.05, level, -3.5));
  }
}
