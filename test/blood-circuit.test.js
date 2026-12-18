import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import { createBloodCircuit, joinVesselRings } from '../public/blood-circuit.js';
import { BLOOD_LEVELS } from '../public/blood-routes.js';
import { valveOpening } from '../public/journey-physiology.js';

const circuit = createBloodCircuit();

test('blood returns to the aorta without seams or reversed vascular ports', () => {
  const { segments } = circuit;
  assert.equal(segments.length, 17);
  for (const [i, segment] of segments.entries()) {
    const before = segments.at(i - 1);
    const label = before.id + ' → ' + segment.id;
    assert.ok(before.path.getPointAt(1).distanceTo(segment.path.getPointAt(0)) < 1e-5, label);
    assert.ok(before.path.getTangentAt(1).dot(segment.path.getTangentAt(0)) > 0.99999, label);
    if (!before.def.stage && !segment.def.stage)
      assert.equal(
        before.def.endRadius ?? before.def.radius,
        segment.def.startRadius ?? segment.def.radius,
        label,
      );
  }
});

for (const route of Object.values(BLOOD_LEVELS)) {
  test(route.name + ' crosses all four open valves once in one circuit', () => {
    const stops = route.steps.map((s) => circuit.stops[s.id]);
    assert.ok(stops.every(Number.isFinite));
    assert.equal(stops[0], stops.at(-1));
    let distance = 0,
      clock = 0.6;
    const passed = [];
    for (let i = 1; i < stops.length; i++) {
      const trip = circuit.trip(stops[i - 1], stops[i], clock);
      let d = stops[i - 1];
      for (const phase of trip.stages) {
        assert.equal(phase.from, d);
        assert.ok(phase.to >= phase.from);
        distance += phase.to - phase.from;
        d = phase.to;
        if (!phase.gate) continue;
        passed.push(phase.gate.id);
        assert.ok(phase.from < phase.gate.center && phase.to > phase.gate.center);
        for (let k = 0; k < 20; k++) {
          const sample = trip.sample(phase.t + ((k + 0.5) * phase.seconds) / 20);
          assert.equal(valveOpening(phase.gate, sample.time), 1);
        }
      }
      const end = trip.sample(trip.duration);
      assert.ok(circuit.at(end.distance).distanceTo(circuit.at(stops[i])) < 1e-5);
      clock = end.time;
    }
    assert.ok(Math.abs(distance - circuit.length) < 1e-5);
    assert.deepEqual(passed, ['tricuspid', 'pulmonaryValve', 'mitral', 'aorticValve']);
  });
}

test('vessel surfaces share all twenty rim vertices even with rotated frames', () => {
  for (const [i, s] of circuit.segments.entries()) {
    const prior = circuit.segments.at(i - 1);
    if (s.def.stage || prior.def.stage) continue;
    const radius = s.def.startRadius ?? s.def.radius;
    const a = new T.TubeGeometry(prior.path, 64, radius, 20);
    const b = new T.TubeGeometry(s.path, 64, radius, 20);
    joinVesselRings(a, b);
    const rim = (g, start) =>
      new Set(
        Array.from({ length: 21 }, (_, j) => {
          const v = new T.Vector3().fromBufferAttribute(g.attributes.position, start + j);
          assert.ok(v.distanceTo(s.path.getPointAt(0)) > 0.99 * radius);
          return v.toArray().join(',');
        }),
      );
    assert.equal(rim(a, 64 * 21).size, 20);
    assert.deepEqual(rim(a, 64 * 21), rim(b, 0));
  }
});
