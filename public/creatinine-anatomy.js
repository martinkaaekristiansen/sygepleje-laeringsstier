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
function current(parent, path, r, speed, red = false) {
  const count = Math.ceil(path.getLength() / (r * (red ? 2.3 : 0.93)));
  return moving(
    parent,
    red ? cellGeometry('distant') : new T.SphereGeometry(1, 8, 6),
    red ? solid(0xec3548) : new T.MeshBasicMaterial({ color: 0xffe6a1 }),
    count,
    (object, i, t) => {
      const u = (i / count + (t * speed) / path.getLength()) % 1;
      path.getPointAt(u, object.position);
      object.position.x += r * 0.28 * Math.sin(i * 24);
      object.position.z += r * 0.34 * Math.cos(i * 3.4);
      object.rotation.set(0.7 * Math.sin(i + t), 0.7 * i + t, 0);
      object.scale.setScalar(red ? r * 0.61 : r * (0.09 + 0.055 * Math.cos(i * 6.86)));
    },
  );
}

// One amino tautomer, CN1CC(=O)N=C1N. The camera follows a single
// enlarged model with the same connectivity in plasma and ultrafiltrate.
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

// A tuft inside a transparent capsule, followed by one continuous tubule.
// Every viewing stop is attached to the same spline used to build its wall.
export function nephron() {
  const root = new T.Group(),
    ticks = [],
    paths = {};
  const arterial = solid(0xe54956),
    venous = solid(0x466395);
  const sheath = membrane(0xffb393, 0.46),
    fluid = membrane(0xffce73, 0.42);
  const loopWall = membrane(0xffd5a5, 0.34);
  paths.afferent = curve([
    [-7, 2.6, 0],
    [-5.7, 2.45, 0.16],
    [-4.5, 2.38, 0.36],
    [-3.27, 2.24, 0],
  ]);
  tube(root, arterial, paths.afferent, 0.235);
  const tuft = curve([
    [-3.27, 2.24, 0],
    [-2.8, 2.6, 0.15],
    [-2.5, 2.37, 0.64],
    [-2.93, 1.92, 0.71],
    [-2.37, 1.76, 0.86],
    [-1.95, 2.17, 0.77],
    [-1.59, 1.78, 0.53],
    [-1.93, 1.36, 0.62],
    [-2.34, 1.1, 0.44],
    [-2.78, 1.18, 0.32],
    [-3.22, 1.74, 0],
  ]);
  paths.glomerulus = tuft;
  tube(root, arterial, tuft, 0.165, 108);
  for (let i = 0; i < 5; i++) {
    const p = i * 0.57 - 0.96;
    const points = Array.from({ length: 36 }, (_, j) => {
      const u = j / 35,
        a = TAU * (u - 0.5);
      const x = 0.86 * Math.cos(a) - 0.11,
        y = 0.93 * Math.sin(a),
        z = 0.24 * Math.sin(3 * a + i * 0.6) - 0.21;
      return [
        -2.4 + x * Math.cos(p) + z * Math.sin(p),
        1.8 + y + 0.06 * Math.sin(2 * a),
        -x * Math.sin(p) + z * Math.cos(p),
      ];
    });
    points[0] = [-3.27, 2.24, 0];
    points[35] = [-3.22, 1.74, 0];
    tube(root, solid(i % 2 ? 0xc92842 : 0xf4615e), curve(points), 0.146, 90);
  }
  ellipsoid(root, membrane(0x8be4e3, 0.07), [-2.4, 1.8, 0], [1.41, 1.41, 1.41]);
  ellipsoid(root, solid(0xf39280, { side: T.BackSide }), [-2.4, 1.8, 0], [1.34, 1.34, 1.34]);
  const out = curve([
    [-3.22, 1.74, 0],
    [-4.7, 1.32, 0],
    [-4.94, 0.76, -1],
    [-3.6, 0.25, -1.2],
    [-2, -1, -1.2],
    [0, -0.8, -1.4],
    [2, 0.56, -1.4],
    [4.3, 1.3, -1.4],
    [11, 3.4, -1.4],
  ]);
  tube(root, solid(0xc13651), out, 0.132);
  const veins = curve([
    [0.68, 0.22, -1.62],
    [2.5, -0.35, -1.85],
    [4.5, -0.14, -1.6],
    [12, 1, -1.9],
  ]);
  tube(root, venous, veins, 0.111);
  // Hairpin capillaries beside the descending and ascending limbs.
  for (let i = 0; i < 3; i++) {
    const x = -1.24 + i * 0.76,
      y = -5.28 - i * 0.25;
    const vessel = curve([
      out.getPointAt(0.32 + 0.071 * i).toArray(),
      [x, -1.28, -1.34],
      [x + 0.26, -2.14, -1],
      [x - 0.2, -3.3, -1.12],
      [x + 0.32, y, -1.55],
      [x + 1.07, y - 0.14, -1.65],
      [x + 2.42, y, -1.46],
      [x + 2.31, -3.3, -1.21],
      [x + 2.5, -2.14, -1.25],
      [x + 2.24, -1.33, -1.32],
      veins.getPointAt(0.045 + 0.068 * i).toArray(),
    ]);
    const capillary = tube(root, solid(0xffffff, { vertexColors: true }), vessel, 0.045, 96);
    const colors = [];
    for (const uv of capillary.geometry.attributes.uv.array.filter((_, index) => index % 2 === 0)) {
      colors.push(
        ...new T.Color(0xbf3952)
          .lerp(new T.Color(0x466395), T.MathUtils.smoothstep(uv, 0.25, 0.73))
          .toArray(),
      );
    }
    capillary.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  }
  const exit = tuft.getPointAt(0.57);
  paths.capsule = curve([exit.toArray(), [-1.33, 1.97, 0.63], [-1.18, 1.86, 0.42], [-1.1, 1.8, 0]]);
  paths.proximal = curve([
    [-1.1, 1.8, 0],
    [-0.46, 1.8, 0],
    [0.15, 2.84, -0.24],
    [1.28, 2.68, -0.08],
    [1.5, 1.94, 0.24],
    [0.12, 1.51, 0.35],
    [-0.38, 0.9, 0.13],
    [0.28, 0.48, 0.12],
    [1.02, 1, 0.04],
    [1.44, 0.44, -0.15],
    [0.94, -0.32, -0.12],
    [0.48, -0.78, 0],
  ]);
  paths.loop = curve([
    [0.48, -0.78, 0],
    [0.26, -1.65, 0.18],
    [0.29, -3.81, 0.21],
    [0.53, -4.41, 0],
    [1.07, -4.54, 0.02],
    [1.49, -4.12, -0.1],
    [1.58, -2.76, -0.22],
    [1.64, -1.08, -0.13],
    [1.96, 0.14, 0],
  ]);
  paths.distal = curve([
    [1.96, 0.14, 0],
    [2.46, 1.02, -0.16],
    [2.14, 2.26, 0.04],
    [2.47, 2.87, 0.12],
    [3.14, 2.46, 0.04],
    [3.07, 1.34, 0.2],
    [3.55, 0.97, 0.2],
    [4.3, 0.52, 0],
  ]);
  paths.collecting = curve([
    [4.3, 0.52, 0],
    [4.34, -1.05, 0.06],
    [4.22, -2.72, 0.1],
    [4.26, -4.2, 0],
    [4.39, -5.98, 0],
  ]);
  const duct = curve([
    [4.1, 8, 0],
    [4.27, 1.64, 0.08],
    [4.3, 0.52, 0],
  ]);
  tube(root, sheath, duct, 0.267);
  for (const y of [2.16, -0.32, -2.3]) {
    tube(
      root,
      sheath,
      curve([
        [16, y + 2.9, -0.25],
        [6.4, y + 1.18, -0.21],
        [5.3, y + 0.94, -0.22],
        [4.31, y, 0],
      ]),
      0.18,
    );
  }
  for (const [id, r] of [
    ['proximal', 0.242],
    ['loop', 0.148],
    ['distal', 0.203],
    ['collecting', 0.266],
  ]) {
    const path = paths[id];
    tube(root, id === 'loop' ? loopWall : sheath, path, r, 120);
    tube(root, fluid, path, r * 0.71, 120);
    ticks.push(current(root, path, r, 0.92));
  }
  // Blue water droplets leaving the proximal tubule and descending limb.
  ticks.push(
    moving(root, new T.SphereGeometry(1, 9, 7), solid(0x80eaff), 42, (m, i, t) => {
      const u = (i * 0.123 + t * 0.59) % 1;
      const path = i % 2 ? paths.proximal : paths.loop;
      path.getPointAt(i % 2 ? 0.54 + (i % 17) / 39 : 0.04 + (i % 19) / 61, m.position);
      m.position.x -= u * 0.93;
      m.position.z += u * 0.35;
      m.position.y -= u * 0.2;
      m.scale.setScalar(0.05 * Math.sin(u * Math.PI));
    }),
  );
  return { root, paths, update: (t) => ticks.forEach((fn) => fn(t)) };
}

// Cross-section of the filtration barrier. The three layers are deliberately
// exaggerated. No red cell ever enters the capsular space.
export function filter() {
  const root = new T.Group(),
    ticks = [];
  const blood = solid(0xf2384c);
  const lining = solid(0xeb8277),
    feet = solid(0x9cdad8);
  const basal = solid(0xffcc8b, { transparent: true, opacity: 0.7 });
  for (let i = -16; i <= 16; i++) {
    const x = (i + 0.5) * 0.8;
    ellipsoid(root, lining, [x, 0.42, 0], [0.345, 0.19, 0.52]);
    ellipsoid(root, feet, [x, -0.32, 0], [0.31, 0.27, 0.39]);
    if (i % 4 === 0) {
      tube(
        root,
        feet,
        curve([
          [x, -0.36, 0],
          [x - 0.07, -0.82, -0.66],
          [x + 1, -1.2, -1.6],
        ]),
        0.18,
      );
    }
  }
  tube(
    root,
    basal,
    curve([
      [-14, 0.055, 0],
      [0, 0.055, 0],
      [14, 0.055, 0],
    ]),
    0.15,
  );
  ticks.push(
    moving(root, cellGeometry('low'), blood, 14, (o, i, t) => {
      const x = ((i * 3.476 + t * 1.35) % 17) - 8.5;
      o.position.set(x, 1.7 + (i % 3) * 0.74 + 0.13 * Math.cos(i + t), -1.25 * (i % 3));
      o.scale.setScalar(0.78);
      o.rotation.set(0.48 + i * 1.21, 0.4 * Math.sin(t + i), 0.13 * t + i);
    }),
  );
  ticks.push(
    moving(root, new T.SphereGeometry(1, 10, 8), solid(0x8bfffc), 96, (o, i, t) => {
      const u = (i * 0.718 + t * 0.31) % 1;
      o.position.set(
        ((i % 19) - 9) * 0.8 + 0.12 * Math.sin(6 * u + i) * Math.abs(2 * u - 1),
        3.4 - 6.8 * u,
        0.2 * Math.cos(i),
      );
      o.scale.setScalar(0.04 + (0.027 * (i % 4)) / 3);
    }),
  );
  return {
    root,
    paths: {
      filter: curve([
        [0, 2.12, 0.52],
        [0, 0.5, 0.5],
        [0, -0.35, 0.45],
        [0, -2.34, 0.47],
      ]),
    },
    update: (t) => ticks.forEach((fn) => fn(t)),
  };
}

// Front section of the right kidney, with branching calyces and renal
// pyramids. Bend the medial border inward to form the hilum.
function kidney(parent, side) {
  const outer = solid(0xc54551),
    inner = solid(0xff937d);
  function shell(r, z, material, cut) {
    const geometry = new T.SphereGeometry(1, 72, 48);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        depth = p.getZ(i);
      const notch = 0.435 * Math.exp(-y * y * 6) * Math.max(0, side * x + 0.2) ** 2;
      p.setXYZ(
        i,
        1.67 * r * (x - side * (notch - 0.24 * y * y)),
        2.35 * r * y,
        (cut ? Math.min(0.04, depth) : depth) * r * 1.17,
      );
    }
    geometry.computeVertexNormals();
    mesh(parent, geometry, material, [-side * 3.1, 3.54, z]);
  }
  shell(1, 0, outer, side === 1);
  if (side === -1) return;
  shell(0.88, 0.09, inner, true);
  const pyramid = solid(0xc04b4e);
  const stria = solid(0xe86a61);
  const collecting = solid(0xffd692);
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.68,
      c = Math.cos(a),
      s = Math.sin(a);
    const base = V(-3.1 - 1.11 * c, 3.54 + 1.62 * s, 0.17);
    const tip = V(-3.1 - 0.21 * c, 3.54 + 0.63 * s, 0.31);
    const axis = tip.clone().sub(base);
    const cone = mesh(parent, new T.ConeGeometry(0.396, axis.length(), 30), pyramid);
    cone.position.copy(base).lerp(tip, 0.5);
    cone.quaternion.setFromUnitVectors(up, axis.normalize());
    for (const k of [-0.21, 0, 0.21]) {
      const line = base.clone().add(V(k * s, k * c, 0.34));
      tube(
        parent,
        stria,
        curve([line.toArray(), line.clone().lerp(tip, 0.41).toArray(), tip.toArray()]),
        0.014,
        8,
      );
    }
    const start = base.clone().lerp(tip, 0.8);
    const branch = curve([
      start.toArray(),
      tip.toArray(),
      [-2.93, 3.53 + 0.43 * s, 0.38],
      [-2.5, 3.48, 0.46],
    ]);
    tube(parent, collecting, branch, 0.111, 18);
    ellipsoid(parent, collecting, start.toArray(), [0.17, 0.145, 0.16]);
  }
  ellipsoid(parent, collecting, [-2.51, 3.45, 0.46], [0.55, 0.4, 0.24]);
}

export function urinaryTract() {
  const root = new T.Group(),
    paths = {},
    ticks = [];
  const artery = solid(0xd93848),
    vein = solid(0x34659a),
    walls = membrane(0xffc096, 0.59);
  for (let side of [-1, 1]) {
    kidney(root, side);
    const u = curve([
      side === 1 ? [-2.53, 3.45, 0.52] : [3.05, 3.46, 0],
      [-1.95 * side, 3.15, 0.42],
      [-1.58 * side, 2.51, 0.32],
      [-1.48 * side, 1, 0.22],
      [-1.68 * side, -0.77, 0],
      [-1.31 * side, -1.98, -0.28],
      [-0.62 * side, -2.62, -0.22],
    ]);
    tube(root, walls, u, 0.148);
    tube(root, membrane(0xffc74a, 0.5), u, 0.094);
    ticks.push(current(root, u, 0.128, 1.85));
    const peristalsis = ellipsoid(root, membrane(0xffc584, 0.66), [0, 0, 0], [0.2, 0.43, 0.2]);
    ticks.push((t) => {
      const k = (t * 0.35 + 0.23 * side + 1) % 1;
      u.getPointAt(k, peristalsis.position);
      peristalsis.quaternion.setFromUnitVectors(up, u.getTangentAt(k));
    });
    if (side === 1) paths.ureter = u;
    const a = curve([
      [0.26, 4.25, -0.68],
      [-1.16 * side, 4.14, -0.3],
      [-1.84 * side, 3.93, 0.44],
      [-2.72 * side, 4.15, 0.04],
    ]);
    tube(root, artery, a, 0.155);
    if (side === 1) paths.renal = a;
    tube(
      root,
      vein,
      curve([
        [-0.28, 3.54, -0.66],
        [-0.8 * side, 3.51, -0.14],
        [-1.48 * side, 3.69, 0.06],
        [-2.85 * side, 3.78, 0.02],
      ]),
      0.16,
    );
  }
  tube(
    root,
    artery,
    curve([
      [0.37, 16, -0.52],
      [0.26, 4.25, -0.68],
      [0.21, 2.45, -1],
      [0.17, 0.03, -1],
    ]),
    0.246,
  );
  tube(
    root,
    vein,
    curve([
      [-0.34, 16, -0.58],
      [-0.28, 4, -0.54],
      [-0.28, 2.2, -1],
      [-0.26, 0.03, -1],
    ]),
    0.267,
  );
  for (const [x, mat] of [
    [0.17, artery],
    [-0.26, vein],
  ])
    for (let sign of [1, -1]) {
      tube(
        root,
        mat,
        curve([
          [x, 0.03, -1],
          [x + sign * 0.49, -0.47, -1.1],
          [x + sign * 2.7, -2.51, -1.1],
          [x + sign * 3.4, -5.7, -1.4],
          [x + sign * 3.75, -12, -1.4],
        ]),
        0.126,
      );
    }
  paths.papilla = curve([
    [-4.34, 3.58, 0.65],
    [-3.96, 3.55, 0.66],
    [-3.51, 3.54, 0.59],
  ]);
  paths.calyx = curve([
    [-3.51, 3.54, 0.59],
    [-3.31, 3.53, 0.52],
    [-3.05, 3.54, 0.5],
  ]);
  paths.pelvis = curve([
    [-3.05, 3.54, 0.5],
    [-2.84, 3.5, 0.51],
    [-2.53, 3.45, 0.52],
  ]);
  const bladder = new T.Group();
  root.add(bladder);
  bladder.position.set(0, -2.66, 0);
  const lining = ellipsoid(
    bladder,
    solid(0xd8585a, { side: T.BackSide }),
    [0, 0, 0],
    [1.39, 1.14, 1],
  );
  const wall = ellipsoid(bladder, membrane(0xff967c, 0.19), [0, 0, 0], [1.5, 1.24, 1.08]);
  const urine = ellipsoid(
    bladder,
    solid(0xffbd36, { transparent: true, opacity: 0.76 }),
    [0, -0.01, 0],
    [1.36, 1.12, 0.99],
  );
  for (const part of [lining, wall, urine]) {
    const p = part.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      p.setX(i, p.getX(i) * (1 + y * 0.26));
      if (part === urine) p.setY(i, Math.min(0.47, y));
    }
    part.geometry.computeVertexNormals();
  }
  const neck = curve([
    [0, -3.3, 0],
    [0, -3.8, 0],
    [0, -4.5, 0.15],
    [0, -5, 0.34],
  ]);
  tube(root, walls, neck, 0.19);
  for (const y of [-3.88, -4.12]) {
    mesh(root, new T.TorusGeometry(0.23, 0.075, 10, 26), solid(0xd25856), [0, y, 0.09]).rotation.x =
      Math.PI / 2;
  }
  paths.bladder = curve([
    [-0.62, -2.62, -0.22],
    [-0.33, -2.94, 0.39],
    [0.37, -2.64, 0.52],
    [0, -3.15, 0.35],
  ]);
  paths.urethra = curve([
    [0, -3.15, 0.35],
    [0, -3.79, 0],
    [0, -4.5, 0.15],
    [0, -5, 0.34],
  ]);
  return {
    root,
    paths,
    update(t, empty) {
      ticks.forEach((fn) => fn(t));
      bladder.scale.set(1 - empty * 0.27, 1 - empty * 0.22, 1);
      bladder.position.y = -2.66 - empty * 0.22;
      urine.scale.y = 1.12 * (1 - 0.83 * empty);
      urine.position.y = -0.01 - 0.83 * empty;
      urine.visible = empty < 0.98;
    },
  };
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
