import { airwayRadius } from './oxygen-mucociliary.js';
import * as T from './three.module.min.js';
import { cellGeometry } from './journey-3d-geometry.js';
import { bloodFlowParameter, valveOpening } from './journey-physiology.js';
import { chamberPlan, chamberField } from './journey-chambers.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const streamGeometry = { near: cellGeometry('low'), far: cellGeometry('distant') };
// Geometry and advection reuse the blood game. Two instanced LODs retain every cell.
export function buildBloodStream(path, radius, { kind = 'artery', stage = null, count = 12 } = {}) {
  const group = new T.Group(),
    mat = new T.MeshLambertMaterial({ color: kind === 'vein' ? 0xa93c56 : 0xd64c59 }),
    near = new T.InstancedMesh(streamGeometry.near, mat, count),
    far = new T.InstancedMesh(streamGeometry.far, mat, count),
    dummy = new T.Object3D(),
    frames = path.computeFrenetFrames(80, false),
    cap = kind === 'capillary',
    size = cap ? 0.078 : stage ? 0.3 : Math.min(0.3, radius * 0.28),
    plan = stage ? chamberPlan(stage) : null;
  group.name = 'reused-erythrocyte-stream';
  group.add(near, far);
  near.frustumCulled = far.frustumCulled = false;
  let last = -Infinity;
  const previousEye = V(Infinity, Infinity, Infinity);
  return {
    group,
    near,
    far,
    size,
    update(time, camera, { lod = true, reduced = false, cellColor = null, clearance = 5 } = {}) {
      // A moving camera may catch a cell even when the flow clock is slow.
      if (time - last < 0.06 && time >= last && previousEye.distanceTo(camera.position) < size)
        return;
      previousEye.copy(camera.position);
      last = time;
      const eye = group.worldToLocal(camera.position.clone());
      let nearCount = 0,
        farCount = 0;
      for (let i = 0; i < count; i++) {
        let u = bloodFlowParameter((i + 0.5) / count, time, {
          capillary: cap,
          venous: kind === 'vein',
        });
        for (const [valve, start, end, wait] of [
          [plan?.inletValve, 0.07, 0.16, 0.06],
          [plan?.inletValve && plan.exitValve, 0.68, 0.8, 0.66],
        ])
          if (valve && valveOpening(valve, time) < 0.8 && u > start && u < end) u = wait;
        const point = path.getPointAt(u),
          j = Math.round(u * 80),
          spread = stage
            ? T.MathUtils.smoothstep(u, 0.17, 0.35) * (1 - T.MathUtils.smoothstep(u, 0.48, 0.66))
            : 1,
          offset = cap ? 0 : Math.max(0, radius * (stage ? 0.12 + 0.38 * spread : 0.55) - size);
        point
          .addScaledVector(frames.normals[j], Math.cos(i * 2.399) * offset)
          .addScaledVector(frames.binormals[j], Math.sin(i * 2.399) * offset);
        const outside =
          stage &&
          chamberField(stage, point.clone().multiplyScalar(1 / stage.radius), plan) > -0.22;
        // Preserve the silhouette of each cusp from the approach and
        // through its opening. Distant cells remain visible beyond it.
        const visible =
          !outside &&
          !(stage && camera.userData.valveView && point.distanceTo(eye) < radius * 1.56) &&
          point.distanceTo(eye) >
            (camera.userData.oxygenTeachingFocus
              ? Math.max(0.75, size * clearance)
              : size * clearance);
        dummy.position.copy(point);
        dummy.quaternion.setFromUnitVectors(V(0, 0, 1), path.getTangentAt(u));
        dummy.rotateZ(reduced ? i : time * 0.12 + i);
        dummy.rotateY(0.55 * Math.sin(i * 3.8 + (reduced ? 0 : time * 0.25)));
        const distant = lod && point.distanceTo(eye) > (cap ? 1.15 : 4);
        if (visible) {
          dummy.scale.setScalar(size);
          dummy.updateMatrix();
          if (cellColor) {
            (distant ? far : near).setColorAt(distant ? farCount : nearCount, cellColor(u));
          }
          if (distant) far.setMatrixAt(farCount++, dummy.matrix);
          else near.setMatrixAt(nearCount++, dummy.matrix);
        }
      }
      if (cellColor) {
        for (const mesh of [near, far])
          if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      near.count = nearCount;
      far.count = farCount;
      near.instanceMatrix.needsUpdate = far.instanceMatrix.needsUpdate = true;
    },
    snapshot: () => ({
      count,
      biconcave: true,
      direction: 'forward-blood-flow',
      nearTriangles: near.geometry.index.count / 3,
      farTriangles: far.geometry.index.count / 3,
    }),
  };
}
// Background molecules cross the same thin barrier in opposite directions.
// A reproducible illustration, not a kinetic simulation. Superimpose
// irregular thermal motion on crossings in both directions. Counts illustrate
// the sign of the net flux only, not a ratio of O2 to CO2 exchange.
export function gasPosition(kind, i, time, reduced = false) {
  const count = kind === 'oxygen' ? 12 : 8;
  const phase = (time * 0.14 + i / count) % 1;
  const forward = (kind === 'oxygen') !== (i % 4 === 0);
  const amplitude = reduced ? 0 : Math.sin(Math.PI * phase);
  const noise = (k) =>
    amplitude *
    (0.037 * Math.sin(time * (4.7 + k) + i * 13 + k) +
      0.018 * Math.cos(time * (13.9 + k) + i * 3 + k));
  return {
    x: -0.35 + 0.7 * (forward ? phase : 1 - phase) + noise(0),
    y: Math.sin(i * 2.399 + count) * (0.23 + 0.03 * (i % 5)) + noise(2),
    z: Math.cos(i * 2.399 + count) * (0.23 + 0.03 * (i % 5)) + noise(4),
    scale: Math.min(1, phase * 10, (1 - phase) * 10),
  };
}
// Each O2 is a pair of O atoms; each CO2 has one C and two O atoms.
export function buildCounterDiffusion(landmarks) {
  const group = new T.Group(),
    oxygen = new T.InstancedMesh(
      new T.SphereGeometry(0.024, 8, 6),
      new T.MeshLambertMaterial({ color: 0xe86d73 }),
      24,
    ),
    carbonO = new T.InstancedMesh(oxygen.geometry, oxygen.material, 16),
    carbonC = new T.InstancedMesh(
      new T.SphereGeometry(0.022, 8, 6),
      new T.MeshLambertMaterial({ color: 0x433c48 }),
      8,
    ),
    d = new T.Object3D();
  group.add(oxygen, carbonO, carbonC);
  group.name = 'opposite-alveolar-gas-diffusion';
  for (const m of [oxygen, carbonO, carbonC]) m.frustumCulled = false;
  let last = -Infinity;
  return {
    group,
    update(time, reduced = false) {
      if (time - last < 0.05 && time >= last) return;
      last = time;
      for (const [kind, count] of [
        ['oxygen', 12],
        ['carbon', 8],
      ])
        for (let i = 0; i < count; i++) {
          const { x, y, z, scale } = gasPosition(kind, i, time, reduced);
          const point = landmarks.epithelium
            .clone()
            .addScaledVector(landmarks.outward, x)
            .add(V(0, y, z));
          for (let j = 0; j < 2; j++) {
            d.position.copy(point).add(V(0, (j - 0.5) * (kind === 'oxygen' ? 0.048 : 0.11), 0));
            d.scale.setScalar(scale);
            d.updateMatrix();
            (kind === 'oxygen' ? oxygen : carbonO).setMatrixAt(i * 2 + j, d.matrix);
          }
          if (kind === 'carbon') {
            d.position.copy(point);
            d.updateMatrix();
            carbonC.setMatrixAt(i, d.matrix);
          }
        }
      for (const m of [oxygen, carbonO, carbonC]) m.instanceMatrix.needsUpdate = true;
    },
    snapshot: () => ({
      oxygen: 'alveolus-to-blood',
      carbonDioxide: 'blood-to-alveolus',
      oxygenMolecules: 12,
      carbonDioxideMolecules: 8,
    }),
  };
}
// Short, translucent flow tracers in the conducting airways. These are
// visual cues, not dust. Mucus particles retain their own wall coordinates.
export function buildAirCurrent() {
  const marks = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.46, depthWrite: false }),
    38,
  );
  marks.frustumCulled = false;
  marks.name = 'inspired-air';
  const pose = new T.Object3D(),
    cold = new T.Color(0x99deff),
    warm = new T.Color(0xffdbaa),
    color = new T.Color();
  let active,
    priorExpiration,
    frames,
    last = -Infinity;
  return {
    marks,
    update(part, time, expiration, reduced) {
      marks.visible = !!part && !reduced;
      if (!marks.visible) return;
      if (active !== part) {
        active = part;
        frames = part.path.computeFrenetFrames(80, false);
      } else if (priorExpiration === expiration && time >= last && time - last < 0.04) return;
      priorExpiration = expiration;
      last = time;
      const nasal = part.kind === 'nose';
      for (let i = 0; i < marks.count; i++) {
        const phase = (time * 0.23 + i * 0.618) % 1;
        const u = expiration ? 1 - phase : phase;
        const j = Math.round(u * 80),
          angle = i * 2.39 + u * 0.85;
        const r = airwayRadius(part, u) * (0.35 + 0.065 * (i % 4));
        pose.position
          .copy(part.path.getPointAt(u))
          .addScaledVector(frames.normals[j], r * Math.cos(angle))
          .addScaledVector(frames.binormals[j], r * Math.sin(angle));
        pose.quaternion.setFromUnitVectors(V(0, 0, 1), frames.tangents[j]);
        const size = Math.sin(Math.PI * u) * 0.008;
        pose.scale.set(size, size, size * 5);
        pose.updateMatrix();
        marks.setMatrixAt(i, pose.matrix);
        marks.setColorAt(
          i,
          color.copy(cold).lerp(warm, nasal && !expiration ? Math.min(u * 1.6, 1) : 1),
        );
      }
      marks.instanceMatrix.needsUpdate = marks.instanceColor.needsUpdate = true;
    },
  };
}
