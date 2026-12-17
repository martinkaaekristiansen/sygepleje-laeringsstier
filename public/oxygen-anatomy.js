import * as T from './three.module.min.js';
import { buildExternalFace } from './digestion-face.js';
import { buildSwallowAnatomy } from './digestion-swallow.js';
import { anatomicalLabel } from './digestion-anatomy-labels.js';
import { vesselGeometry, wallMaterial, cellGeometry } from './journey-3d-geometry.js';
import { createGeometryLoader } from './journey-geometry-loader.js';
import { fitPorts, mountValveSeats } from './oxygen-heart.js';
import { chamberFeatures, chamberAnimator } from './journey-chambers.js';
import { buildMucociliaryField, airwayRadius } from './oxygen-mucociliary.js';
import { HEAD_ORIGIN, ORAL_ORIGIN, sideSign, alveolarLandmarks } from './oxygen-network.js';
import { buildBloodStream, buildCounterDiffusion } from './oxygen-flow.js';
import { respiratoryCycle } from './journey-physiology.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  material = (color, options = {}) =>
    new T.MeshStandardMaterial({ color, roughness: 0.7, ...options }),
  tube = (path, r, n = 60) => new T.TubeGeometry(path, n, r, 20, false);
function sliced(path, a, b) {
  return new T.CatmullRomCurve3(
    Array.from({ length: 65 }, (_, i) => path.getPointAt(T.MathUtils.lerp(a, b, i / 64))),
  );
}
export function openPorts(geometry, ports) {
  const p = geometry.attributes.position,
    index = geometry.index,
    kept = [],
    center = V();
  for (let i = 0; i < index.count; i += 3) {
    center.set(0, 0, 0);
    for (let j = 0; j < 3; j++) center.add(V().fromBufferAttribute(p, index.getX(i + j)));
    center.multiplyScalar(1 / 3);
    if (
      ports.some((port) => {
        const d = center.clone().sub(port.point);
        return (
          d.dot(port.outward) > -0.018 &&
          d.clone().addScaledVector(port.outward, -d.dot(port.outward)).length() <
            port.radius * 1.35
        );
      })
    )
      continue;
    kept.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
  }
  geometry.setIndex(kept);
  geometry.computeBoundingSphere();
  return geometry;
}
async function unionWall(parent, branches, radii, radius, color) {
  const points = [parent, ...branches].flatMap((c) => c.getPoints(30)),
    box = new T.Box3().setFromPoints(points).expandByScalar(Math.max(...radii.flat()) * 1.3),
    g = await vesselGeometry(
      {
        radius,
        entry: radii[0][0],
        kind: 'airway',
        radii,
        bounds: { min: box.min.toArray(), max: box.max.toArray() },
      },
      { parent, branches },
      'low',
    );
  const ports = [
    { point: parent.getPointAt(0), outward: parent.getTangentAt(0).negate(), radius: radii[0][0] },
    ...branches.map((b, i) => ({
      point: b.getPointAt(1),
      outward: b.getTangentAt(1),
      radius: radii[i + 1][1],
    })),
  ];
  openPorts(g, ports);
  return new T.Mesh(g, material(color, { side: T.BackSide }));
}
// The lips open into the vestibule outside the dental arches. The roof and
// cheeks taper only behind the molars, at the passage into the oropharynx.
function oralCavity() {
  const group = new T.Group(),
    lining = material(0xc76676, { map: tissueMap(2, 1), side: T.DoubleSide, roughness: 0.46 }),
    gums = material(0xbf5364, { roughness: 0.41 }),
    enamel = material(0xffefd7, { roughness: 0.26 }),
    sphere = new T.SphereGeometry(1, 28, 18);
  group.name = 'oral-cavity';
  function add(geometry, surface, position = [0, 0, 0], scale = [1, 1, 1]) {
    const mesh = new T.Mesh(geometry, surface);
    mesh.position.fromArray(position);
    mesh.scale.fromArray(scale);
    group.add(mesh);
    return mesh;
  }
  function ridge(points, radius, surface) {
    return add(
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => V(...p))), 32, radius, 10),
      surface,
    );
  }
  // depth, cheek width, vault height. Use broad flattened dental surfaces.
  const profile = [
    [3.06, 3.32, 2.32],
    [2, 3.26, 2.35],
    [1, 3.18, 2.27],
    [-0.4, 3.06, 2.14],
    [-1.7, 2.88, 1.98],
    [-2.25, 2.44, 1.85],
    [-2.88, 1.65, 1.54],
    [-3.63, 1.15, 1.1],
  ];
  const shell = new T.PlaneGeometry(1, 1, 64, profile.length - 1);
  const pos = shell.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [z, w, h] = profile[Math.floor(i / 65)],
      angle = ((i % 65) * Math.PI) / 32;
    pos.setXYZ(i, w * Math.cos(angle), h * Math.sin(angle), z);
  }
  shell.computeVertexNormals();
  const palate = add(shell, lining);
  // A rounded, slightly tapered crown shared by incisors, canines and molars.
  const crown = new T.BoxGeometry(2, 2, 2, 6, 6, 6);
  const v = crown.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const p = V().fromBufferAttribute(v, i),
      inner = p.clone().clampScalar(-0.66, 0.66);
    p.sub(inner).normalize().multiplyScalar(0.34).add(inner);
    v.setXYZ(i, p.x * (1 - 0.09 * p.y), p.y, p.z);
  }
  crown.computeVertexNormals();
  const teeth = new T.InstancedMesh(crown, enamel, 28),
    dummy = new T.Object3D();
  let index = 0;
  for (const jaw of [-1, 1]) {
    const row = [];
    for (const side of [-1, 1]) {
      const arc = [];
      const centers = [
        [0.37, 0.81, 0.378, 0.14],
        [1.05, 0.61, 0.33, 0.41],
        [1.62, 0.24, 0.32, 0.75],
        [2.02, -0.27, 0.31, 1.1],
        [2.21, -0.86, 0.3, 1.39],
        [2.25, -1.47, 0.32, 1.62],
        [2.15, -2.08, 0.3, 1.78],
      ];
      for (const [j, [x, z, w, angle]] of centers.entries()) {
        const y = 1.36 - 0.08 * j;
        arc.push([side * x, jaw * y, z]);
        dummy.position.set(side * x, jaw * (y - 0.24), z);
        dummy.scale.set(w * 0.98, j < 3 ? 0.48 : 0.31, j < 3 ? 0.22 : 0.34);
        dummy.rotation.set(0, side * angle, jaw < 0 ? Math.PI : 0);
        dummy.updateMatrix();
        teeth.setMatrixAt(index++, dummy.matrix);
      }
      row.push(...(side < 0 ? arc.reverse() : arc));
    }
    ridge(row, 0.45, gums);
    // Blend the gingiva into the maxilla and the floor of the mouth.
    ridge(
      row.map(([x, y, z]) => [x * 0.94, y * 1.17, z - 0.18]),
      0.55,
      gums,
    );
    add(sphere, lining, [0, jaw * 1.98, -0.36], [2.67, 0.55, 1.66]);
  }
  teeth.name = 'dental-arches';
  group.add(teeth);
  const tongueShape = new T.SphereGeometry(1, 64, 40),
    points = tongueShape.attributes.position;
  function groove(x, z) {
    return 0.095 * Math.exp(-x * x * 170) * (1 - z * z);
  }
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i);
    if (y > 0) points.setY(i, y - groove(points.getX(i), points.getZ(i)) * y);
  }
  tongueShape.computeVertexNormals();
  const tongue = add(
    tongueShape,
    material(0xd86979, { map: tissueMap(4, 3), roughness: 0.39 }),
    [0, -1.22, -1.08],
    [2.03, 0.93, 2.39],
  );
  tongue.name = 'tongue';
  const buds = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), material(0xec8e94), 240);
  for (let i = 0; i < buds.count; i++) {
    const r = 0.93 * Math.sqrt((i + 0.5) / buds.count),
      x = r * Math.cos(i * 2.4),
      z = r * Math.sin(i * 2.4);
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(x, Math.sqrt(1 - r * r) * (1 - groove(x, z)), z);
    dummy.scale.set(0.008, 0.016, 0.009);
    dummy.updateMatrix();
    buds.setMatrixAt(i, dummy.matrix);
  }
  tongue.add(buds);
  const soft = material(0xd77982, { map: tissueMap(), roughness: 0.48 });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      ridge(
        [
          [0, 1.95, -i * 0.31],
          [side * 0.64, 1.88, -i * 0.31 - 0.15],
          [side * 1.52, 1.45, -i * 0.31 - 0.13],
        ],
        0.09,
        soft,
      );
    ridge(
      [
        [0, 1.42, -2.44],
        [side * 0.79, 1.28, -2.47],
        [side * 1.38, 0.68, -2.55],
        [side * 1.5, -0.65, -2.56],
      ],
      0.24,
      soft,
    );
    add(sphere, gums, [side * 1.29, 0.02, -2.81], [0.31, 0.55, 0.36]);
  }
  add(sphere, soft, [0, 1.77, -2.37], [1.66, 0.56, 0.8]);
  add(sphere, gums, [0, 0.99, -2.39], [0.2, 0.58, 0.24]).name = 'uvula';
  return { group, tongue, palate };
}
export function buildHead(network) {
  const group = new T.Group();
  group.name = 'reused-face-mouth-pharynx';
  const face = buildExternalFace({ nasalOpenings: true });
  face.group.position.copy(ORAL_ORIGIN);
  group.add(face.group);
  // Add contour shading without moving the open mouth or nostrils.
  const skin = face.skin.geometry.attributes.position,
    colors = [];
  for (let i = 0; i < skin.count; i++) {
    const x = skin.getX(i),
      y = skin.getY(i);
    const shade = 1 - 0.39 * (x / 7.6) ** 2 - 0.25 * ((y - 3.2) / 10) ** 2;
    const blush = Math.exp(-((Math.abs(x) - 4) ** 2 + (y - 2.4) ** 2) / 3);
    colors.push(shade, shade * (1 - 0.38 * blush), shade * (1 - 0.33 * blush));
  }
  face.skin.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  face.skin.material.vertexColors = true;
  const lips = new T.Mesh(new T.TorusGeometry(1, 0.086, 10, 56), material(0x9e445a));
  lips.scale.set(3.32, 2.32, 2.8);
  lips.position.z = 3.02;
  face.group.add(lips);
  for (const sign of [-1, 1]) {
    const ear = new T.Mesh(new T.SphereGeometry(1, 14, 10), material(0xba826c));
    ear.position.set(sign * 7.12, 3, 2.18);
    ear.scale.set(0.73, 1.66, 0.47);
    face.group.add(ear);
    const glint = new T.Mesh(new T.SphereGeometry(0.081, 8, 6), material(0xffffff));
    glint.position.set(sign * 2.65 - 0.076, 7.23, 3.32);
    face.group.add(glint);
  }
  // Silhouette and temples sit behind the eye and nasal openings.
  const hair = material(0x513039);
  const contour = new T.Mesh(
    new T.SphereGeometry(1, 36, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hair,
  );
  contour.scale.set(7.85, 8.05, 1.52);
  contour.position.set(0, 5.75, 0.42);
  // A fringe only. The back of the head must leave the entire airway clear.
  face.group.add(contour);
  for (const sign of [-1, 1]) {
    const fringe = new T.Mesh(new T.SphereGeometry(1, 28, 14), hair);
    fringe.position.set(sign * 3, 11.02, 2.7);
    fringe.rotation.z = -sign * 0.35;
    fringe.scale.set(4.36, sign < 0 ? 2.23 : 1.75, 0.71);
    face.group.add(fringe);
    const temple = new T.Mesh(new T.SphereGeometry(1, 20, 12), hair);
    temple.position.set(sign * 6.37, 7.7, 2.6);
    temple.rotation.z = sign * 0.36;
    temple.scale.set(0.7, 3.8, 0.59);
    face.group.add(temple);
  }
  const oral = oralCavity();
  oral.group.position.copy(ORAL_ORIGIN);
  group.add(oral.group);
  const swallow = buildSwallowAnatomy({ continuous: true, labels: true });
  swallow.group.position.copy(HEAD_ORIGIN);
  swallow.update(0, false);
  group.add(swallow.group);
  // The cut edge of the implicit pharyngeal wall is irregular. Overlap it
  // with the laryngeal inlet so a wide vertical field of view cannot see
  // through the seam. The central lumen remains completely open.
  const inlet = new T.Mesh(
    new T.LatheGeometry(
      [
        [0.76, -0.48],
        [0.73, -0.22],
        [0.73, 0.02],
        [0.77, 0.23],
        [0.88, 0.44],
        [1.16, 0.78],
      ].map(([radius, height]) => new T.Vector2(radius, height)),
      48,
    ),
    material(0xc7828d, { side: T.DoubleSide, map: tissueMap() }),
  );
  swallow.larynx.add(inlet);
  // Vocal folds meet anteriorly and diverge posteriorly during inspiration.
  for (const fold of swallow.vocalFolds) {
    const side = Math.sign(fold.position.x);
    fold.rotation.y = -side * 0.29;
    fold.scale.x = 0.09;
    const ventricle = new T.Mesh(new T.SphereGeometry(1, 24, 16), material(0xc97484));
    ventricle.position.set(side * 0.46, -0.34, 0.08);
    ventricle.scale.set(0.22, 0.12, 0.66);
    ventricle.rotation.y = -side * 0.28;
    swallow.larynx.add(ventricle);
  }
  const nasalMaterial = material(0xcc797e, { map: tissueMap(), roughness: 0.4 });
  const septum = new T.Mesh(new T.BoxGeometry(0.065, 2.7, 4.6), nasalMaterial);
  septum.position.set(0, 95.7, -0.25);
  group.add(septum);
  septum.add(anatomicalLabel('Septum nasi', [0.04, 0, 0.8], 1.3, { priority: 65, target: septum }));
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const fold = new T.Mesh(new T.SphereGeometry(1, 20, 12), nasalMaterial);
      fold.scale.set(0.24 + 0.025 * (2 - i), 0.19 + 0.03 * (2 - i), 1.65 - 0.22 * i);
      fold.rotation.x = 0.1;
      fold.position.set(side * 0.95, 94.85 + i * 0.72, -0.4 - i * 0.12);
      group.add(fold);
      if (side === 1 && i === 1)
        fold.add(
          anatomicalLabel('Conchae nasales', [-0.25, 0.2, 0], 1.8, { priority: 80, target: fold }),
        );
    }
  let wall = null;
  const parentPoints = [
      V(0, 90, -4.7),
      ...network.parts.get('pharynx').path.getSpacedPoints(45).reverse(),
    ],
    parent = new T.CatmullRomCurve3(parentPoints),
    mouth = sliced(network.parts.get('mouth').path, 1, 0.84),
    nose = sliced(network.parts.get('nose').path, 1, 0.17),
    other = nose.clone();
  other.points = other.points.map((p) => V(-p.x, p.y, p.z));
  const ready = unionWall(
    parent,
    [mouth, nose, other],
    [
      [0.78, 1.2],
      [1.2, 1.24],
      [1.2, 0.26],
      [1.2, 0.26],
    ],
    1.2,
    0xb26b7a,
  ).then((m) => {
    wall = m;
    m.material.map = tissueMap();
    group.add(m);
    return m;
  });
  return {
    group,
    face,
    oral,
    swallow,
    ready,
    occluders: [
      face.skin,
      face.nose,
      oral.palate,
      oral.tongue,
      swallow.tongue,
      swallow.epiglottis,
      ...swallow.vocalFolds,
    ],
    get wall() {
      return wall;
    },
  };
}
// Cut non-overlapping patches from the tube grid. The first latitude
// of each open pouch reuses its exact perimeter, including across the UV
// seam. This keeps the lining closed even at grazing camera angles.
function addAlveolarBuds(part, wall) {
  const count = { respiratory: 4, duct: 8, sac: 6 }[part.kind];
  if (!count) return null;
  const group = new T.Group(),
    p = wall.attributes.position,
    cuts = new Set();
  const lining = material(0xd58c88, { side: T.DoubleSide, map: tissueMap(), roughness: 0.48 });
  const wrap = (i) => (i + 24) % 24;
  for (let i = 0; i < count; i++) {
    const row = Math.round(10 + (44 * (i + 0.5)) / count),
      col = wrap(i * 9);
    const half = part.kind === 'respiratory' ? 3 : 7;
    const edge = [],
      edgeIndices = [];
    function point(j, k) {
      edgeIndices.push(j * 25 + wrap(k));
      return V().fromBufferAttribute(p, j * 25 + wrap(k));
    }
    for (let j = row - half; j < row + half; j++) {
      edge.push(point(j, col - 2));
      for (let k = col - 2; k < col + 2; k++) cuts.add(j * 24 + wrap(k));
    }
    for (let k = col - 2; k < col + 2; k++) edge.push(point(row + half, k));
    for (let j = row + half; j > row - half; j--) edge.push(point(j, col + 2));
    for (let k = col + 2; k > col - 2; k--) edge.push(point(row - half, k));
    const base = V().fromBufferAttribute(p, row * 25 + col),
      axis = base
        .clone()
        .sub(part.path.getPointAt(row / 64))
        .normalize();
    // Round the mouth by pulling corner samples towards the centre.
    for (const rim of edge) {
      const offset = rim.clone().sub(base);
      const u =
        offset.dot(part.path.getTangentAt(row / 64)) / ((part.path.getLength() * half) / 64);
      const v =
        offset.dot(V().crossVectors(axis, part.path.getTangentAt(row / 64))) /
        (0.5 * airwayRadius(part, row / 64));
      rim.copy(base).addScaledVector(offset, 1 / Math.max(1, Math.hypot(u, v)));
    }
    edge.forEach((v, k) => {
      const index = edgeIndices[k];
      p.setXYZ(index, v.x, v.y, v.z);
      if (index % 25 === 0) p.setXYZ(index + 24, v.x, v.y, v.z);
    });
    const radius = airwayRadius(part, row / 64) * 0.52;
    const geo = new T.SphereGeometry(
      radius,
      edge.length,
      10,
      0,
      Math.PI * 2,
      Math.PI / 3,
      (Math.PI * 2) / 3,
    );
    const pos = geo.attributes.position;
    for (let k = 0; k <= edge.length; k++) {
      const rim = edge[k % edge.length],
        dir = rim.clone().sub(base);
      dir.addScaledVector(axis, -dir.dot(axis)).normalize();
      for (let j = 0; j <= 10; j++) {
        const t = j / 10,
          theta = (Math.PI * (1 + 2 * t)) / 3;
        const v = base
          .clone()
          .addScaledVector(axis, radius * (0.5 - Math.cos(theta)))
          .addScaledVector(dir, radius * Math.sin(theta))
          .lerp(rim, (1 - t) ** 8);
        pos.setXYZ(j * (edge.length + 1) + k, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    group.add(new T.Mesh(geo, lining));
  }
  const kept = [];
  for (let k = 0; k < wall.index.count; k++)
    if (!cuts.has(Math.floor(k / 6))) kept.push(wall.index.getX(k));
  wall.setIndex(kept);
  group.name = 'open-alveolar-buds-' + part.kind;
  return group;
}
export function buildAirwayPart(part) {
  const group = new T.Group();
  group.name = part.id;
  const frames = part.path.computeFrenetFrames(64, false),
    g = new T.TubeGeometry(part.path, 64, 1, 24, false),
    p = g.attributes.position,
    n = g.attributes.normal;
  for (let j = 0; j <= 64; j++) {
    const u = j / 64,
      c = part.path.getPointAt(u),
      r = airwayRadius(part, u);
    // Match the cross-section planes on both sides of each curved join.
    const tangent = part.path.getTangentAt(u),
      target = j < 32 ? part.entryNormal : part.exitNormal;
    const rotation = new T.Quaternion();
    if (target)
      rotation.setFromUnitVectors(
        tangent,
        tangent
          .clone()
          .lerp(target, Math.max(0, 1 - Math.min(j, 64 - j) / 8))
          .normalize(),
      );
    for (let i = 0; i <= 24; i++) {
      const k = j * 25 + i,
        a = (i / 24) * Math.PI * 2,
        relief =
          Math.sin(u * Math.PI) *
            r *
            (0.014 * Math.cos(a * 6 + Math.sin(u * 11)) + 0.009 * Math.sin(4 * a - u * 15)) +
          (part.kind === 'trachea' && n.getZ(k) > -0.8
            ? -0.022 * Math.cos(((u - 0.03) * Math.PI * 2) / 0.06)
            : 0);
      const v = V()
        .fromBufferAttribute(n, k)
        .applyQuaternion(rotation)
        .multiplyScalar(r + relief)
        .add(c);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  const buds = addAlveolarBuds(part, g);
  g.computeVertexNormals();
  // Smooth the UV seam while keeping the two texture coordinates distinct.
  for (let j = 0; j <= 64; j++) {
    const k = j * 25,
      normal = V()
        .fromBufferAttribute(n, k)
        .add(V().fromBufferAttribute(n, k + 24))
        .normalize();
    for (const i of [k, k + 24]) n.setXYZ(i, normal.x, normal.y, normal.z);
  }
  const translucent = ['trachea', 'bronchus'].includes(part.kind),
    wall = new T.Mesh(
      g,
      material(
        { trachea: 0xbf7987, bronchus: 0xc07478, bronchiole: 0xcb8384, terminal: 0xd08b82 }[
          part.kind
        ] || 0xe4a695,
        {
          map: tissueMap(Math.max(1, Math.round(part.path.getLength() / part.radius / 5))),
          roughness: 0.41,
          side: T.BackSide,
          transparent: translucent,
          opacity: translucent ? 0.78 : 1,
          depthWrite: !translucent,
        },
      ),
    );
  group.add(wall);
  if (buds) group.add(buds);
  const extras = new T.Group();
  group.add(extras);
  if (part.kind === 'trachea') {
    const rings = new T.InstancedMesh(
      new T.TorusGeometry(0.586, 0.038, 5, 32, Math.PI * 1.63),
      material(0xf2c4ac, { transparent: true, opacity: 0.46, depthWrite: false }),
      16,
    );
    const pose = new T.Object3D();
    for (let i = 0; i < 16; i++) {
      const u = 0.03 + i * 0.06;
      pose.position.copy(part.path.getPointAt(u));
      pose.quaternion.setFromUnitVectors(V(0, 0, 1), part.path.getTangentAt(u));
      pose.rotateZ(-0.315 * Math.PI);
      pose.scale.z = 2.8;
      pose.updateMatrix();
      rings.setMatrixAt(i, pose.matrix);
    }
    extras.add(rings);
  }
  if (part.kind === 'trachea') {
    const positions = [],
      indices = [];
    for (let row = 0; row <= 48; row++) {
      const c = part.path.getPointAt(row / 48);
      for (let col = 0; col <= 8; col++) {
        const angle = -Math.PI / 2 + (col / 8 - 0.5) * Math.PI * 0.37;
        positions.push(c.x + Math.cos(angle) * 0.569, c.y, c.z + Math.sin(angle) * 0.569);
      }
    }
    for (let row = 0; row < 48; row++)
      for (let col = 0; col < 8; col++) {
        const a = row * 9 + col,
          b = a + 9;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const membrane = new T.Mesh(
      geo,
      material(0x9e6976, {
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    );
    extras.add(membrane);
    group.add(
      anatomicalLabel(
        'Bageste membranøse væg',
        part.path
          .getPointAt(0.35)
          .add(V(0, 0, -0.56))
          .toArray(),
        1.8,
        { target: membrane, priority: 55 },
      ),
    );
  }
  if (part.kind === 'bronchus') {
    const plates = new T.InstancedMesh(
        new T.SphereGeometry(1, 8, 6),
        material(0xc8aea0, { transparent: true, opacity: 0.3, depthWrite: false }),
        24,
      ),
      d = new T.Object3D();
    for (let i = 0; i < 24; i++) {
      const u = 0.04 + (i / 24) * 0.9,
        j = Math.round(u * 64),
        a = i * 2.4,
        r = airwayRadius(part, u);
      d.position
        .copy(part.path.getPointAt(u))
        .addScaledVector(frames.normals[j], Math.cos(a) * r)
        .addScaledVector(frames.binormals[j], Math.sin(a) * r);
      d.scale.set(0.06, 0.13, 0.05);
      d.updateMatrix();
      plates.setMatrixAt(i, d.matrix);
    }
    extras.add(plates);
  }
  if (['bronchus', 'bronchiole', 'terminal', 'respiratory'].includes(part.kind))
    for (let i = 0; i < 12; i++) {
      const u = 0.06 + i * 0.075,
        ring = new T.Mesh(
          new T.TorusGeometry(airwayRadius(part, u) + 0.016, 0.012, 5, 24),
          material(0xc17f8a, { transparent: true, opacity: 0.25, depthWrite: false }),
        );
      ring.position.copy(part.path.getPointAt(u));
      ring.quaternion.setFromUnitVectors(V(0, 0, 1), part.path.getTangentAt(u));
      ring.rotateZ(-0.315 * Math.PI);
      extras.add(ring);
    }
  const field = buildMucociliaryField(part);
  if (field) group.add(field.group);
  const at = part.path.getPointAt(0.5),
    normal = frames.normals[32];
  const labels = [
    anatomicalLabel(
      part.kind === 'trachea'
        ? 'Respiratorisk epitel'
        : part.kind === 'bronchus'
          ? 'Bruskplader'
          : ['duct', 'sac'].includes(part.kind)
            ? 'Alveoleåbninger'
            : 'Glat muskulatur',
      at
        .clone()
        .addScaledVector(normal, part.radius * 0.8)
        .toArray(),
      1.5,
      { target: wall, priority: 40 },
    ),
  ];
  group.add(...labels);
  if (part.kind === 'trachea') {
    const goblets = new T.InstancedMesh(new T.SphereGeometry(0.018, 8, 6), material(0xe3c69c), 32),
      d = new T.Object3D();
    for (let i = 0; i < 32; i++) {
      const u = (i + 0.5) / 32,
        j = Math.round(u * 64),
        a = i * 2.4;
      d.position
        .copy(part.path.getPointAt(u))
        .addScaledVector(frames.normals[j], Math.cos(a) * (part.radius - 0.012))
        .addScaledVector(frames.binormals[j], Math.sin(a) * (part.radius - 0.012));
      d.scale.set(1, 1.7, 1);
      d.updateMatrix();
      goblets.setMatrixAt(i, d.matrix);
    }
    group.add(goblets);
    group.add(
      anatomicalLabel(
        'Bægerceller · slim',
        at
          .clone()
          .addScaledVector(normal, -part.radius * 0.8)
          .toArray(),
        1.8,
        { target: goblets, priority: 50 },
      ),
    );
  }
  return { group, wall, field, part };
}
// A small periodic, jittered cell field. Generate pixels once, never on a frame.
// The same pattern is stretched longitudinally on airway folds and more evenly
// across the gas exchange surface.
let epithelium;
function tissueMap(length = 1, girth = 1) {
  const size = 256;
  if (!epithelium) {
    epithelium = new Uint8Array(size * size * 4);
    const cells = 12;
    const jitter = (x, y) =>
      Math.sin(((x + cells) % cells) * 91 + ((y + cells) % cells) * 17) * 0.32;
    for (let i = 0; i < size * size; i++) {
      const x = ((i % size) * cells) / size,
        y = (Math.floor(i / size) * cells) / size;
      let first = 10,
        second = 10;
      for (let u = Math.floor(x) - 1; u <= Math.floor(x) + 1; u++)
        for (let v = Math.floor(y) - 1; v <= Math.floor(y) + 1; v++) {
          const d = (x - u - 0.5 - jitter(u, v)) ** 2 + (y - v - 0.5 - jitter(v, u + 3)) ** 2;
          if (d < first) {
            second = first;
            first = d;
          } else if (d < second) second = d;
        }
      const border = Math.exp(-22 * (second - first)),
        nucleus = Math.exp(-46 * first);
      const folds = Math.sin(
        y * Math.PI + Math.sin((x * Math.PI) / 3) + 0.5 * Math.sin(y * Math.PI * 2),
      );
      const value = 213 + 22 * folds - 38 * border - 46 * nucleus + 8 * Math.sin(i * 17);
      epithelium.set([232 + value * 0.09, value, value * 0.92 + 18, 255], i * 4);
    }
  }
  const texture = new T.DataTexture(epithelium, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(length, girth);
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// Branches join neighbouring loops around the exchange window, leaving both
// poles clear. Only the larger vessels carry individually modelled red cells.
function capillaryPlexus(a, sign, network, streams) {
  const mat = material(0xad385b, {
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    side: T.BackSide,
  });
  const polar = (row, t) => {
    const theta = 0.39 + row * 0.43 + 0.052 * Math.sin(6 * t + row) + 0.043 * Math.cos(3 * t - row);
    const r = 2.69;
    return a.center
      .clone()
      .add(
        V(
          sign * r * Math.cos(theta),
          r * Math.sin(theta) * Math.cos(t),
          r * Math.sin(theta) * Math.sin(t),
        ),
      );
  };
  const links = [];
  for (let row = 0; row < 6; row++) {
    const points = Array.from({ length: 48 }, (_, k) => polar(row, (k * Math.PI) / 24));
    const path = new T.CatmullRomCurve3(points, true);
    network.add(new T.Mesh(new T.TubeGeometry(path, 64, 0.082, 7, true), mat));
    const stream = buildBloodStream(path, 0.082, {
      kind: 'capillary',
      count: row === 0 || row === 5 ? 4 : 7,
    });
    network.add(stream.group);
    streams.push(stream);
    if (row === 5) continue;
    for (let k = 0; k < 11; k++) {
      const angle = ((k + row * 0.43) * Math.PI * 2) / 11;
      const branch = new T.CatmullRomCurve3(
        Array.from({ length: 6 }, (_, j) =>
          polar(row + j / 5, angle + 0.09 * Math.sin(j + row + k)),
        ),
      );
      // Batch the thin anastomoses into one static draw.
      const geo = new T.TubeGeometry(branch, 8, 0.044, 5);
      const p = geo.attributes.position;
      for (const index of geo.index.array) links.push(p.getX(index), p.getY(index), p.getZ(index));
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(links, 3));
  geometry.computeVertexNormals();
  network.add(new T.Mesh(geometry, mat));
}

function alveolarMacrophage(a, sign) {
  const geo = new T.SphereGeometry(0.205, 28, 18),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = V().fromBufferAttribute(p, i);
    v.multiplyScalar(
      1 + 0.12 * Math.sin(v.x * 50) * Math.sin(v.z * 40) + 0.11 * Math.cos(v.y * 42),
    );
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const cell = new T.Mesh(geo, material(0x61b7aa, { roughness: 0.36 }));
  const normal = V(1.95 * sign, -0.92, 1.08).normalize();
  cell.position.copy(a.center).addScaledVector(normal, 2.4);
  cell.add(
    anatomicalLabel('Makrofag · optager støv', [0, 0.27, 0], 1.6, { target: cell, priority: 75 }),
  );
  return cell;
}

export function buildAlveolus(side) {
  const a = alveolarLandmarks(side),
    sign = sideSign(side),
    group = new T.Group();
  group.name = side + '-alveolar-exchange';
  const inletAngle = Math.asin(0.8 / 2.6),
    outletAngle = Math.acos(2.5 / 2.6),
    geometry = new T.SphereGeometry(
      2.6,
      48,
      32,
      0,
      Math.PI * 2,
      inletAngle,
      Math.PI - inletAngle - outletAngle,
    );
  geometry.rotateZ((sign * Math.PI) / 2);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = V().fromBufferAttribute(p, i);
    const w = T.MathUtils.smoothstep(2.42 - Math.abs(v.x), 0, 0.55);
    v.multiplyScalar(
      1 + w * (0.023 * Math.sin(4 * v.y + v.x) * Math.cos(3 * v.z) + 0.012 * Math.cos(7 * v.x)),
    );
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  const wall = new T.Mesh(
    geometry,
    material(0xe4a695, {
      map: tissueMap(2, 1),
      roughness: 0.38,
      side: T.BackSide,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  wall.position.copy(a.center);
  group.add(wall);
  // The sac ends 2.2 units from the centre; bridge to the spherical inlet.
  const neck = new T.Mesh(
    new T.CylinderGeometry(0.8, 0.8, Math.sqrt(2.6 ** 2 - 0.8 ** 2) - 2.2, 24, 1, true),
    material(0xcd8783, { side: T.BackSide, map: wall.material.map }),
  );
  neck.rotation.z = Math.PI / 2;
  neck.position
    .copy(a.center)
    .addScaledVector(a.outward, -(2.2 + Math.sqrt(2.6 ** 2 - 0.8 ** 2)) / 2);
  group.add(neck);
  const rest = p.array.slice();
  const layers = [
      ['Alveoleepitel · type I', a.epithelium, 0xffad78],
      ['Tynd fælles basalregion', a.basal, 0xffe6a1],
      ['Kapillærendotel', a.endothelium, 0x68dad8],
    ],
    membranes = [];
  for (const [name, point, color] of layers) {
    const m = new T.Mesh(
      new T.CircleGeometry(Math.sqrt(0.51), 48),
      material(color, { transparent: true, opacity: 0.18, side: T.DoubleSide, depthWrite: false }),
    );
    const rim = new T.Mesh(
      new T.TorusGeometry(Math.sqrt(0.51), 0.012, 5, 48),
      material(color, { emissive: color, emissiveIntensity: 0.24 }),
    );
    m.add(rim);
    m.position.copy(point);
    m.rotation.y = Math.PI / 2;
    group.add(m);
    m.add(anatomicalLabel(name, [0, 0.65, 0], 1.9, { target: m, priority: 65 }));
    membranes.push(m);
  }
  const pneumoII = new T.InstancedMesh(new T.SphereGeometry(0.15, 12, 8), material(0xc89cce), 8),
    d = new T.Object3D();
  for (let i = 0; i < 8; i++) {
    const angle = i * 2.399 + 0.63,
      u = (i + 0.5) / 8,
      y = 2 * u - 1,
      normal = V(Math.sqrt(1 - y * y) * Math.cos(angle), y, Math.sqrt(1 - y * y) * Math.sin(angle));
    d.position.copy(a.center).addScaledVector(normal, 2.48);
    d.updateMatrix();
    pneumoII.setMatrixAt(i, d.matrix);
  }
  group.add(pneumoII);
  group.add(
    anatomicalLabel(
      'Type II · surfaktant',
      a.center
        .clone()
        .add(V(0, 2.1, 0))
        .toArray(),
      1.9,
      { target: pneumoII, priority: 75 },
    ),
  );
  const surfactant = new T.Mesh(
    geometry.clone().scale(2.56 / 2.6, 2.56 / 2.6, 2.56 / 2.6),
    material(0xb6d2c6, { transparent: true, opacity: 0.065, side: T.BackSide, depthWrite: false }),
  );
  surfactant.position.copy(a.center);
  group.add(surfactant);
  const counterDiffusion = buildCounterDiffusion(a);
  group.add(counterDiffusion.group);
  const capillaryStreams = [];
  const network = new T.Group(),
    macrophage = alveolarMacrophage(a, sign);
  group.add(network, macrophage);
  capillaryPlexus(a, sign, network, capillaryStreams);
  const neighbors = new T.InstancedMesh(
    new T.SphereGeometry(0.7, 14, 10),
    material(0xab637c, {
      map: wall.material.map,
      transparent: true,
      opacity: 0.33,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    16,
  );
  for (let i = 0; i < 16; i++) {
    const angle = i * 2.399;
    d.position
      .copy(a.center)
      .add(V(Math.cos(angle) * 4.2, Math.sin(angle) * 3.8, -1.8 - (i % 3) * 0.8));
    d.scale.setScalar(0.8 + (i % 3) * 0.12);
    d.updateMatrix();
    neighbors.setMatrixAt(i, d.matrix);
  }
  group.add(neighbors);
  let last = -Infinity;
  return {
    group,
    wall,
    membranes,
    side,
    counterDiffusion,
    capillaryStreams,
    update(time, expiration = false, { camera, lod = true, reduced = false, volume = null } = {}) {
      counterDiffusion.update(time, reduced);
      if (camera)
        for (const stream of capillaryStreams) stream.update(time, camera, { lod, reduced });
      if (time - last < 0.08 && time >= last) return;
      last = time;
      const breath = volume ?? respiratoryCycle(time).volume,
        amount = 0.035 * (breath - 0.5);
      const v = V();
      macrophage.position
        .copy(a.center)
        .addScaledVector(V(sign * 1.95, -0.92, 1.08).normalize(), 2.4 * (1 + amount));
      for (let i = 0; i < p.count; i++) {
        v.fromArray(rest, i * 3);
        const weight = T.MathUtils.smoothstep(2.4 - Math.abs(v.x), 0, 0.6);
        v.multiplyScalar(1 + amount * weight);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      p.needsUpdate = true;
      surfactant.scale.setScalar(1 + amount * 0.55);
    },
    snapshot: (time) => ({
      cilia: 0,
      typeI: true,
      typeII: 8,
      surfactant: true,
      capillaryNetwork: true,
      barrierLayers: layers.map((l) => l[0]),
      breath: respiratoryCycle(time),
    }),
  };
}
export function createBloodPartBuilder() {
  const loader = createGeometryLoader(),
    materials = new Map(),
    cellGeo = cellGeometry('low');
  function mat(kind) {
    if (!materials.has(kind)) {
      const m = wallMaterial(kind === 'capillary', 1);
      m.side = T.BackSide;
      if (kind === 'capillary') {
        m.transparent = true;
        m.opacity = 0.16;
        m.depthWrite = false;
        m.side = T.DoubleSide;
      }
      m.color.set(kind === 'vein' ? 0x8d455d : kind === 'capillary' ? 0xb7798b : 0xa34b60);
      materials.set(kind, m);
    }
    return materials.get(kind);
  }
  return {
    cellGeo,
    async chamber(def) {
      const group = new T.Group();
      group.name = def.stage.id;
      group.matrixAutoUpdate = false;
      group.matrix.copy(def.matrix);
      const geometry = await loader.chamber(def.stage, 'low');
      fitPorts(geometry, def);
      const wall = new T.Mesh(geometry, mat('chamber'));
      group.add(wall);
      const features = chamberFeatures(
          group,
          def.stage,
          { parent: def.native, branches: [] },
          geometry,
          { outletValve: def.stage.kind !== 'atrium' },
        ),
        animate = chamberAnimator(wall, def.stage),
        stream = buildBloodStream(def.native, def.stage.radius, {
          stage: def.stage,
          kind: def.stage.kind,
          count: 8,
        });
      mountValveSeats(features, def.stage);
      group.add(stream.group);
      group.add(
        anatomicalLabel(def.stage.name, def.native.getPointAt(0.5).toArray(), 2, {
          target: wall,
          priority: 65,
        }),
      );
      return {
        group,
        wall,
        features,
        stream,
        definition: def,
        update(time, reduced) {
          animate(reduced ? 0 : time);
          features.update(time, reduced);
        },
      };
    },
    vessel(part) {
      const group = new T.Group();
      group.name = part.id;
      const geometry = tube(part.path, part.radius, 64);
      const p = geometry.attributes.position;
      const v = V();
      for (let i = 0; i <= 64; i++) {
        const u = i / 64;
        const center = part.path.getPointAt(u);
        let radius = T.MathUtils.lerp(
          part.startRadius ?? part.radius,
          part.radius,
          T.MathUtils.smoothstep(u, 0, 0.26),
        );
        radius = T.MathUtils.lerp(
          radius,
          part.endRadius ?? part.radius,
          T.MathUtils.smoothstep(u, 0.74, 1),
        );
        for (let j = 0; j <= 20; j++) {
          const index = i * 21 + j;
          v.fromBufferAttribute(p, index).sub(center).setLength(radius).add(center);
          if (i === 0 || i === 64)
            v.addScaledVector(part.path.getTangentAt(u), (u ? 1 : -1) * 0.03 * radius);
          p.setXYZ(index, v.x, v.y, v.z);
        }
      }
      const wall = new T.Mesh(geometry, mat(part.kind));
      group.add(wall);
      const stream = buildBloodStream(part.path, part.radius, { kind: part.kind });
      group.add(stream.group);
      return { group, wall, part, stream };
    },
    dispose() {
      loader.dispose();
    },
  };
}
export async function buildCarina(network) {
  const j = network.junction;
  const wall = await unionWall(
      j.parent,
      j.branches,
      [
        [0.57, 0.5],
        [0.5, 0.342],
        [0.5, 0.342],
      ],
      0.57,
      0xb87380,
    ),
    group = new T.Group();
  group.add(wall);
  group.name = 'open-carina-both-main-bronchi';
  // Occlusion deepens along each branch while the central ridge stays lit.
  const positions = wall.geometry.attributes.position,
    shading = [];
  const junction = j.parent.getPointAt(1);
  for (let i = 0; i < positions.count; i++) {
    const depth = T.MathUtils.smoothstep(junction.y - positions.getY(i), 0.38, 1.97);
    shading.push(1 - 0.91 * depth, 1 - 0.96 * depth, 1 - 0.94 * depth);
  }
  wall.geometry.setAttribute('color', new T.Float32BufferAttribute(shading, 3));
  wall.material.vertexColors = true;
  wall.material.map = tissueMap();
  group.add(
    anatomicalLabel('Carina tracheae', j.parent.getPointAt(0.92).toArray(), 1.6, {
      target: wall,
      priority: 80,
    }),
  );
  return { group, wall };
}
