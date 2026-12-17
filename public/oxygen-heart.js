import * as T from './three.module.min.js';
import { chamberPlan } from './journey-chambers.js';
import { VALVE_ANATOMY, leafletPoint } from './journey-valves.js';

const V = (...xyz) => new T.Vector3(...xyz);
const smooth = T.MathUtils.smoothstep;

// The chamber wall is generated around straight ports. The original guided
// spline bows away from their central axes, enough to bury a leaflet in muscle.
export function cardiacPath(stage) {
  const plan = chamberPlan(stage);
  const points = plan.parent.getSpacedPoints(128);
  for (const [i, point] of points.entries()) {
    const u = i / 128;
    const port = plan.ports[u < 0.5 ? 0 : 1];
    const axis = port.b.clone().sub(port.a).normalize();
    const base = port.a.clone().multiplyScalar(stage.radius);
    const projection = point.clone().sub(base).projectOnVector(axis).add(base);
    const straight = u < 0.5 ? 1 - smooth(u, 0.2, 0.37) : smooth(u, 0.52, 0.67);
    point.lerp(projection, straight);
  }
  return new T.CatmullRomCurve3(points);
}

// Trim only the artificial extensions of the marching-tetrahedra mesh.
// Leave an overlapping lip where the vessel joins the chamber.
export function fitPorts(geometry, def) {
  const positions = geometry.attributes.position;
  const r = def.stage.radius;
  const point = V(),
    delta = V(),
    radial = V();
  for (const u of [0, 1]) {
    const center = def.native.getPointAt(u),
      axis = def.native.getTangentAt(u).multiplyScalar(u ? 1 : -1);
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i);
      delta.subVectors(point, center);
      const along = axis.dot(delta);
      radial.copy(delta).addScaledVector(axis, -along);
      if (radial.lengthSq() > r * r * 0.52 ** 2) continue;
      if (along > r * 0.075) point.addScaledVector(axis, r * 0.075 - along);
      // Leave space for the bulging sinuses of the semilunar roots,
      // including when the ventricular wall contracts.
      if (u && def.stage.kind !== 'atrium') {
        const depth = -along / r;
        const flare = smooth(depth, 1.14, 1.53) * (1 - smooth(depth, 2.1, 2.52));
        point.addScaledVector(radial, flare * 0.22);
      }
      positions.setXYZ(i, point.x, point.y, point.z);
    }
  }
  positions.needsUpdate = true;
  geometry.computeBoundingSphere();
}

// Join the ventricular inlet to the actual scalloped/saddle-shaped hinges.
// The semilunar valve already includes a sinus root. Blend its two rims
// into the outflow tract instead of passing a second wall through the cusps.
export function mountValveSeats(features, stage) {
  const { inletValve, exitValve } = chamberPlan(stage);
  if (!inletValve) return;
  for (const { id } of [inletValve, exitValve]) {
    const valve = features.group.getObjectByName(id),
      d = VALVE_ANATOMY[id];
    const semi = d.type === 'semilunar';
    const positions = [],
      indices = [],
      uv = [],
      tint = [];
    const segments = 24 * d.names.length;
    for (const direction of [1, -1]) {
      const offset = positions.length / 3;
      for (let j = 0; j <= 5; j++) {
        const t = j / 5;
        for (let i = 0; i <= segments; i++) {
          const k = Math.min(d.names.length - 1, Math.floor(i / 24));
          const u = i / 24 - k;
          const a = T.MathUtils.lerp(d.angles[k], d.angles[k + 1], u);
          const edge = semi
            ? V(Math.cos(a), Math.sin(a), direction === 1 ? 0.28 : -1.07)
            : leafletPoint(id, k, u, 0, 0);
          const flare = semi ? 1.43 : 1.26;
          const point = edge
            .clone()
            .lerp(V(Math.cos(a) * flare, Math.sin(a) * flare, edge.z), smooth(t, 0, 1));
          point.z += direction * t * (semi ? 0.58 : 0.49);
          positions.push(...point.toArray());
          uv.push(i / segments, t);
          const shade = (1 - 0.77 * t) * (0.91 + 0.09 * Math.cos(23 * a + 2 * t));
          tint.push(shade, shade * (1 - 0.7 * t), shade * (1 - 0.6 * t));
          if (i && j) {
            const b = offset + j * (segments + 1) + i,
              c = b - segments - 1;
            indices.push(b - 1, c - 1, b, b, c - 1, c);
          }
        }
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const seat = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({
        color: semi ? 0xb36868 : 0xb45f61,
        vertexColors: true,
        roughness: 0.65,
        side: T.DoubleSide,
      }),
    );
    seat.name = 'valve-seat-' + id;
    valve.add(seat);
    for (const leaflet of valve.children.filter((c) => c.name.startsWith('leaflet-'))) {
      // A subtle gradient makes the individual margins legible in diastole.
      const p = leaflet.geometry.attributes.uv,
        colors = [];
      for (let i = 0; i < p.count; i++) {
        const v = p.getY(i),
          u = p.getX(i);
        const shade = 0.58 + 0.38 * Math.sin(Math.PI * v) ** 0.6 + 0.04 * Math.sin(u * 19);
        colors.push(shade, shade * 0.95, shade * 0.96);
      }
      leaflet.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      leaflet.material.vertexColors = true;
    }
  }
}
