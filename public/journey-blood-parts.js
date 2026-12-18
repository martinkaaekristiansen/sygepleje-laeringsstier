import * as T from './three.module.min.js';
import { anatomicalLabel } from './digestion-anatomy-labels.js';
import { wallMaterial, cellGeometry } from './journey-3d-geometry.js';
import { createGeometryLoader } from './journey-geometry-loader.js';
import { fitPorts, mountValveSeats } from './oxygen-heart.js';
import { chamberFeatures, chamberAnimator } from './journey-chambers.js';
import { buildBloodStream } from './oxygen-flow.js';
const V = () => new T.Vector3();
const tube = (path, r, n) => new T.TubeGeometry(path, n, r, 20, false);
export function createBloodPartBuilder(meshQuality = 'low') {
  const loader = createGeometryLoader(),
    materials = new Map(),
    cellGeo = cellGeometry(meshQuality);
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
      const geometry = await loader.chamber(def.stage, meshQuality);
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
