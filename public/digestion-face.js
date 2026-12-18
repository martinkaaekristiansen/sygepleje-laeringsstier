import * as T from './three.module.min.js';

// Oral-local coordinates. The mouth is a real hole aligned with the persistent
// lumen and lip ring; no disc or closed head mesh blocks the camera's entry.
export function buildExternalFace({ nasalOpenings = false } = {}) {
  const group = new T.Group();
  group.name = 'external-face-with-open-mouth';
  const shape = new T.Shape();
  shape.absellipse(0, 3.2, 7.2, 9.6, 0, Math.PI * 2, false);
  const mouth = new T.Path();
  mouth.absellipse(0, 0, 3.3, 2.3, 0, Math.PI * 2, true);
  shape.holes.push(mouth);
  if (nasalOpenings)
    for (const side of [-1, 1]) {
      const nostril = new T.Path();
      nostril.absellipse(side * 0.45, 3.35, 0.3, 0.24, 0, Math.PI * 2, true);
      shape.holes.push(nostril);
    }
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: 0.55,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.18,
    bevelThickness: 0.2,
    curveSegments: 48,
  });
  const skin = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      color: 0xc89c83,
      roughness: 0.65,
    }),
  );
  skin.position.z = 2.25;
  group.add(skin);
  function oval(position, scale, color) {
    const m = new T.Mesh(
      new T.SphereGeometry(1, 20, 14),
      new T.MeshStandardMaterial({ color, roughness: 0.5 }),
    );
    m.position.fromArray(position);
    m.scale.fromArray(scale);
    group.add(m);
    return m;
  }
  const nose = oval([0, 4.1, 3.15], [0.9, 1.6, 1.35], 0xd6ab92);
  if (nasalOpenings) {
    nose.geometry.dispose();
    nose.geometry = new T.SphereGeometry(1, 48, 32);
    const p = nose.geometry.attributes.position,
      index = nose.geometry.index,
      kept = [];
    for (let i = 0; i < index.count; i += 3) {
      const center = new T.Vector3();
      for (let j = 0; j < 3; j++)
        center.add(new T.Vector3().fromBufferAttribute(p, index.getX(i + j)));
      center
        .multiplyScalar(1 / 3)
        .multiply(nose.scale)
        .add(nose.position);
      if (
        [-1, 1].some(
          (side) => ((center.x - side * 0.45) / 0.34) ** 2 + ((center.y - 3.35) / 0.28) ** 2 < 1.3,
        )
      )
        continue;
      kept.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
    }
    nose.geometry.setIndex(kept);
    nose.geometry.computeVertexNormals();
  }
  for (const side of [-1, 1]) {
    if (!nasalOpenings) oval([side * 0.45, 3.35, 4.2], [0.23, 0.15, 0.12], 0x3a2023);
    oval([side * 2.65, 7.15, 2.95], [1.0, 0.53, 0.3], 0xf2e8df);
    oval([side * 2.65, 7.15, 3.23], [0.29, 0.34, 0.1], 0x493528);
    oval([side * 2.65, 8.25, 2.95], [1.1, 0.15, 0.2], 0x6c493c);
  }
  group.userData.kind = 'head-with-patent-oral-opening';
  return { group, nose, skin };
}

const material = (color) => new T.MeshStandardMaterial({ color, roughness: 0.7 });
export function buildDetailedFace(options) {
  const face = buildExternalFace(options);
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

  return { ...face, lips };
}
export function dentalCrown() {
  // A rounded, slightly tapered crown shared by incisors, canines and molars.
  const crown = new T.BoxGeometry(2, 2, 2, 6, 6, 6);
  const v = crown.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(v, i),
      inner = p.clone().clampScalar(-0.66, 0.66);
    p.sub(inner).normalize().multiplyScalar(0.34).add(inner);
    v.setXYZ(i, p.x * (1 - 0.09 * p.y), p.y, p.z);
  }
  crown.computeVertexNormals();

  return crown;
}
