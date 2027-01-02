import * as T from './three.module.min.js';
import { dentalCrown } from './digestion-face.js';
import { toothPose } from './digestion-anatomy.js';
import { chewingPose } from './digestion-audio.js';

export const TONGUE_RADII = Object.freeze([1.45, 0.28, 1.4]);
export function chewingAnatomicalPose(time, active = true, bite = 1) {
  const closure = active ? chewingPose(time) * bite : 0;
  return {
    closure,
    jawLift: 1.2 * closure,
    tongue: [0, -1.5 + 0.78 * closure, -1.25 + (active ? Math.sin(time * 1.2) * 0.025 : 0)],
  };
}
export function chewingBolusPose(time, index, progress) {
  const closure = chewingPose(time),
    tooth = toothPose(index % 2 ? 13 : 2);
  return {
    position: [tooth.position[0], 0.55 - 0.6 * (1 - closure), tooth.position[2]],
    scale: [
      1 - progress * 0.5,
      Math.max(0.025, (1 - closure) * 0.65) * (1 - progress * 0.5),
      1 - progress * 0.5,
    ],
  };
}
// A simplified vertical mandibular excursion. All lower teeth and their gingiva
// move together. The tongue stays inside the dental arch and below the bite.
export function buildChewingAnatomy() {
  const group = new T.Group(),
    upper = new T.Group(),
    lower = new T.Group();
  group.name = 'coordinated-chewing';
  group.add(upper, lower);
  const enamel = new T.MeshStandardMaterial({ color: 0xf5e4c6, roughness: 0.5 });
  const teeth = [],
    crown = dentalCrown();
  for (let i = 0; i < 32; i++) {
    const pose = toothPose(i),
      molar = pose.type === 'molar',
      canine = pose.type === 'canine';
    const tooth = new T.Mesh(crown, enamel);
    tooth.scale.set(
      molar ? 0.31 : canine ? 0.24 : 0.235,
      molar ? 0.32 : canine ? 0.5 : 0.37,
      molar ? 0.32 : 0.13,
    );
    if (molar)
      for (let k = 0; k < 3; k++) {
        const cusp = new T.Mesh(new T.SphereGeometry(0.3, 12, 8), enamel);
        cusp.position.set((k - 1) * 0.6, 1, 0);
        tooth.add(cusp);
      }
    tooth.position.fromArray(pose.position);
    tooth.rotation.z = pose.rotation;
    tooth.rotation.y = Math.PI / 2 - ((i % 16) / 15) * Math.PI;
    tooth.userData.crownDirection = pose.crownDirection;
    (i < 16 ? upper : lower).add(tooth);
    teeth.push(tooth);
  }
  for (const [jaw, y] of [
    [upper, 1.35],
    [lower, -1.45],
  ]) {
    const arch = new T.CatmullRomCurve3(
      Array.from(
        { length: 20 },
        (_, i) =>
          new T.Vector3(
            Math.cos((i / 19) * Math.PI) * 2.35,
            y,
            -2.8 + Math.sin((i / 19) * Math.PI) * 3.3,
          ),
      ),
    );
    jaw.add(
      new T.Mesh(
        new T.TubeGeometry(arch, 48, 0.39, 12, false),
        new T.MeshStandardMaterial({ color: 0xae526b, roughness: 0.65 }),
      ),
    );
  }
  const tongue = new T.Mesh(
    new T.SphereGeometry(1, 28, 20),
    new T.MeshStandardMaterial({ color: 0xd98994, roughness: 0.55 }),
  );
  tongue.name = 'oral-tongue';
  tongue.scale.fromArray(TONGUE_RADII);
  group.add(tongue);
  // Papillae follow the animated surface of the tongue without adding a
  // separate draw call per papilla.
  const buds = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshStandardMaterial({ color: 0xf19998 }),
    195,
  );
  const dummy = new T.Object3D();
  dummy.scale.set(0.014, 0.057, 0.015);
  for (let i = 0; i < buds.count; i++) {
    const r = 0.93 * Math.sqrt((i + 0.5) / buds.count);
    dummy.position.set(r * Math.cos(i * 2.4), Math.sqrt(1 - r * r), r * Math.sin(i * 2.4));
    dummy.updateMatrix();
    buds.setMatrixAt(i, dummy.matrix);
  }
  tongue.add(buds);
  const lining = new T.MeshStandardMaterial({ color: 0xc2727d, roughness: 0.48 });
  const pad = (parent, position, scale) => {
    const mesh = new T.Mesh(new T.SphereGeometry(1, 24, 16), lining);
    mesh.position.fromArray(position);
    mesh.scale.fromArray(scale);
    parent.add(mesh);
    return mesh;
  };
  // Fill the floor under the mobile jaw, arch of the palate and lateral
  // pillars. Keep the centreline open for the bolus and the camera.
  pad(lower, [0, -2.16, -0.95], [2.74, 0.61, 2.1]);
  pad(upper, [0, 2.05, -0.89], [2.86, 0.51, 2.2]);
  for (const sign of [-1, 1]) {
    pad(upper, [sign * 1.68, 0.22, -2.95], [0.34, 0.66, 0.42]);
    const arch = new T.CatmullRomCurve3(
      [
        [0, 1.48],
        [0.92, 1.34],
        [1.68, 0.84],
        [1.93, -0.62],
      ].map(([x, y]) => new T.Vector3(sign * x, y, -2.71)),
    );
    upper.add(new T.Mesh(new T.TubeGeometry(arch, 20, 0.23, 10), lining));
  }
  pad(upper, [0, 1.76, -2.65], [1.84, 0.48, 0.58]);
  pad(upper, [0, 1.03, -2.66], [0.19, 0.51, 0.23]).name = 'uvula';
  function update(time, active = true, bite = 1) {
    const pose = chewingAnatomicalPose(time, active, bite);
    lower.position.y = pose.jawLift;
    tongue.position.fromArray(pose.tongue);
    return pose;
  }
  update(0, false);
  return { group, upper, lower, teeth, tongue, update };
}
