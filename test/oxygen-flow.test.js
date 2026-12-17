import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import { createOxygenNetwork, alveolarLandmarks } from '../public/oxygen-network.js';
import { buildAirwayPart } from '../public/oxygen-anatomy.js';
import {
  buildBloodStream,
  buildCounterDiffusion,
  gasPosition,
  buildAirCurrent,
} from '../public/oxygen-flow.js';
import { cellGeometry } from '../public/journey-3d-geometry.js';
import { nasalClearancePart, mucusParticleAt } from '../public/oxygen-mucociliary.js';
import { gasMolecule, buildHemoglobin } from '../public/oxygen-molecules.js';
import { newOxygenProgress, validOxygenProgress, newOxygenRun } from '../public/oxygen-engine.js';
const n = createOxygenNetwork();
test('nasal mucus follows the posterior route toward pharynx rather than the nostrils', () => {
  const part = nasalClearancePart(n.parts.get('nose'));
  const start = mucusParticleAt(part, 0, { initialU: 0.7 }),
    later = mucusParticleAt(part, 5, { initialU: 0.7 }),
    pharynx = n.parts.get('nose').path.getPointAt(1);
  assert(later.point.distanceTo(pharynx) < start.point.distanceTo(pharynx));
  assert.equal(part.ciliaRange[0], 0.35);
});
test('open alveolar buds begin in respiratory bronchioles, not terminal bronchioles; no distal cilia or cartilage', () => {
  for (const kind of ['terminal', 'respiratory', 'duct', 'sac']) {
    const c = buildAirwayPart(n.parts.get('right:' + kind)),
      buds = c.group.getObjectByName('open-alveolar-buds-' + kind);
    assert.equal(!!buds, kind !== 'terminal');
    if (buds) assert(buds.children.every((m) => m.geometry.parameters.thetaStart > 0));
    if (kind !== 'terminal') assert.equal(c.field, null);
  }
});
test('biconcave RBC LOD preserves outline with fewer triangles and shares the existing shape equation', () => {
  const near = cellGeometry('low'),
    far = cellGeometry('distant');
  for (const g of [near, far]) {
    g.computeBoundingBox();
    assert(Math.abs(g.boundingBox.max.x - 1) < 1e-5);
    assert(Math.abs(g.boundingBox.min.x + 1) < 1e-5);
    assert(g.boundingBox.max.z < 0.35 && g.boundingBox.max.z > 0.1);
  }
  assert(far.index.count < near.index.count / 4);
  const stream = buildBloodStream(n.parts.get('systemic-capillary').path, 0.52, {
    kind: 'capillary',
  });
  assert.equal(stream.near.count, stream.far.count);
  const camera = new T.PerspectiveCamera();
  camera.position.set(-34, 16, 9);
  stream.group.updateMatrixWorld();
  stream.update(5, camera);
  assert(stream.snapshot().biconcave);
});
test('net alveolar background diffusion carries O2 to blood and CO2 to air', () => {
  for (const side of ['left', 'right']) {
    const c = buildCounterDiffusion(alveolarLandmarks(side));
    c.update(3);
    const s = c.snapshot();
    assert.equal(s.oxygen, 'alveolus-to-blood');
    assert.equal(s.carbonDioxide, 'blood-to-alveolus');
    assert.equal(c.group.children.length, 3);
    assert(c.group.children.every((m) => m.isInstancedMesh));
  }
});
test('oxygen double bonds stay atom-sized and dissociation leaves three other occupied hemes intact', () => {
  const o = gasMolecule();
  for (const m of o.group.children.filter((c) => !c.userData.element))
    assert(m.geometry.parameters.height < 0.2);
  const hb = buildHemoglobin();
  assert.equal(hb.update(1, { releasePrimary: true }).bound, 3);
  assert.equal(hb.sites.filter((s) => s.oxygen.visible).length, 3);
});
test('malformed optional checkpoints, review answers and assessment records are rejected without throwing', () => {
  const d = newOxygenProgress();
  d.active = newOxygenRun();
  for (const change of [
    { assessments: [] },
    { assessments: { easy: [null] } },
    { assessmentDraft: 5 },
    { reviewDraft: 3 },
    { active: { ...d.active, mode: 'missing' } },
    { active: { ...d.active, mucusOrigin: -1 } },
    { active: { ...d.active, phase: 'question', index: 28 } },
  ])
    assert.equal(validOxygenProgress({ ...structuredClone(d), ...change }), false);
});
test('minor CO2 transport binds globin rather than heme iron, with most illustrative carbon in plasma bicarbonate', async () => {
  const { buildCarbonTransportForms } = await import('../public/oxygen-molecules.js');
  const f = buildCarbonTransportForms(),
    s = f.snapshot();
  assert(s.bicarbonate > s.dissolved + s.globinBound);
  assert.equal(s.boundToHemeIron, false);
  assert(f.group.children.every((m) => m.isInstancedMesh));
  assert.equal(
    f.group.children.reduce((n, m) => n + m.count, 0),
    49,
  );
});
test('thermal motion, bidirectional crossings and opposite net gas fluxes', () => {
  for (const [kind, count, direction] of [
    ['oxygen', 12, 1],
    ['carbon', 8, -1],
  ]) {
    let outward = 0;
    for (let i = 0; i < count; i++) {
      const start = (1 - i / count) / 0.14;
      const sample = (u) => gasPosition(kind, i, start + u / 0.14);
      const a = sample(0.08),
        b = sample(0.92);
      assert(a.x * b.x < 0);
      if (a.x < b.x) outward++;
      assert.notEqual(sample(0.2).y, sample(0.4).y);
      assert.equal(gasPosition(kind, i, start, true).y, gasPosition(kind, i, start + 0.2, true).y);
    }
    assert(outward > 0 && outward < count);
    assert.equal(Math.sign(2 * outward - count), direction);
  }
});
test('flow markers reverse on expiration and respect reduced motion', () => {
  const { marks, update } = buildAirCurrent(),
    part = n.parts.get('trachea');
  const getY = (expiration) => {
    update(part, 0.5, expiration, false);
    const m = new T.Matrix4();
    marks.getMatrixAt(0, m);
    return m.elements[13];
  };
  assert(getY(false) > getY(true));
  update(part, 0.6, false, true);
  assert(!marks.visible);
  update(null, 0.7, false, false);
  assert(!marks.visible);
});
test('the first latitude of every alveolar bud joins the airway wall exactly', () => {
  for (const side of ['left', 'right'])
    for (const kind of ['respiratory', 'duct', 'sac']) {
      const { group, wall } = buildAirwayPart(n.parts.get(side + ':' + kind));
      const vertices = new Set();
      const point = (p, i) => [p.getX(i), p.getY(i), p.getZ(i)].join(',');
      for (const i of wall.geometry.index.array)
        vertices.add(point(wall.geometry.attributes.position, i));
      for (const { geometry } of group.getObjectByName('open-alveolar-buds-' + kind).children)
        for (let i = 0; i <= geometry.parameters.widthSegments; i++)
          assert(vertices.has(point(geometry.attributes.position, i)));
    }
});
