import test from 'node:test';
import assert from 'node:assert/strict';
import { activityStatus, activityRoute } from '../public/learning-status.js';
import { builtins, emptyState, addNewBuiltins, validateState } from '../public/model.js';
import { CREATININE_ID, CREATININE_LEVELS, renalOrder } from '../public/creatinine-data.js';
import {
  newJourney,
  passages,
  choosePassage,
  continueJourney,
  validJourney,
} from '../public/journey-engine.js';
import {
  creatinineMolecule,
  renalLumen,
  renalPath,
  routePoint,
  toilet,
} from '../public/creatinine-anatomy.js';
import { Raycaster, Vector3 } from '../public/three.module.min.js';
import { shotSequence } from '../public/creatinine-world.js';
import { createBloodCircuit } from '../public/blood-circuit.js';

test('new and returning learners see the same three levels on semester 2', () => {
  const path = builtins.find((p) => p.id === CREATININE_ID);
  assert.equal(path.semester, 2);
  assert.deepEqual(path.subjects, ['Anatomi og fysiologi']);
  assert.equal(path.steps.length, 3);
  const old = emptyState();
  old.paths = old.paths.filter((p) => p.id !== CREATININE_ID);
  old.installed = old.installed.filter((id) => id !== CREATININE_ID);
  const state = addNewBuiltins(old);
  assert.deepEqual(addNewBuiltins(state).paths, [...old.paths, path]);
  const record = (state.progress[path.id] = {
    done: [],
    notes: {},
    answers: {},
    creatinineJourney: { active: newJourney(CREATININE_LEVELS.medium), stats: {} },
  });
  const status = activityStatus(path, record);
  assert.equal(activityRoute(path, status), '#/sti/kreatininets-rejse/creatinine-medium/fortsaet');
  assert.ok(validateState(state));
  record.creatinineJourney.active.sides.pop();
  assert.ok(!validateState(state));
});
test('one enlarged creatinine molecule contains C4H7N3O and follows continuous renal paths', () => {
  const counts = {};
  creatinineMolecule().traverse((o) => {
    const element = o.userData.element;
    if (element) counts[element] = (counts[element] || 0) + 1;
  });
  assert.deepEqual(counts, { C: 4, H: 7, N: 3, O: 1 });
  const anatomy = renalLumen(),
    bowl = toilet();
  assert.ok(bowl.paths.toilet.getLength() > 0);
  let distance = 0;
  for (const id of [...renalOrder.slice(0, 3), 'filter', ...renalOrder.slice(3)]) {
    const part = renalPath[id];
    assert.equal(part.start, distance);
    for (let i = 0; i < 5; i++) {
      const s = part.start + (part.size * i) / 5;
      anatomy.update(s, 0.2);
      assert.equal(routePoint(s).z, -s);
    }
    // Check enclosure at each stop even when the learner turns sideways.
    const eye = routePoint(part.start + part.size * 0.5);
    anatomy.update(-eye.z, 0);
    anatomy.root.updateMatrixWorld(true);
    const walls = anatomy.root.children.filter((c) => c.visible && c.material?.bumpMap);
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * i) / 4;
      const ray = new Raycaster(eye, new Vector3(Math.cos(angle), Math.sin(angle), 0), 0, 12);
      const hit = ray.intersectObjects(walls, false)[0];
      assert.ok(hit && hit.distance > 0.35, id + ' missing wall at ' + i);
    }
    distance = part.end;
  }
});
for (const route of Object.values(CREATININE_LEVELS))
  test(
    route.name + ': travel from the arm, through the heart and lungs, to filtration and voiding',
    () => {
      const ids = route.steps.map((s) => s.id);
      assert.equal(ids[0], 'capillaries');
      assert.equal(ids.at(-1), 'urethra');
      const stops = createBloodCircuit().stops;
      let run = newJourney(route);
      const first = choosePassage(route, run, 1 - run.sides[0]);
      assert.equal(first.lives, 1);
      assert.equal(choosePassage(route, continueJourney(first), 1 - run.sides[0]).phase, 'lost');
      const shots = [];
      for (let i = 0; i < route.choices.length; i++) {
        const from = route.steps[i],
          to = route.steps[i + 1];
        const options = passages(route, run);
        assert.notEqual(options[0].name, options[1].name);
        assert.ok(options.find((o) => !o.correct).explanation);
        assert.equal(options.find((o) => o.correct).structure.id, to.id);
        if (to.blood) {
          assert.ok(from.blood && to.kind && Number.isFinite(stops[to.id]));
          assert.ok(stops[from.id] < stops[to.id] || to.id === 'aorta');
        } else {
          const sequence = shotSequence(from.id, to.id === 'urethra' ? 'toilet' : to.id);
          assert.ok(sequence.duration > 0);
          for (const part of sequence.parts) if (part.id !== shots.at(-1)) shots.push(part.id);
        }
        run = continueJourney(choosePassage(route, run, run.sides[i]));
        assert.ok(validJourney(route, run));
      }
      assert.equal(run.phase, 'won');
      assert.deepEqual(shots, [
        'renal',
        'afferent',
        'glomerulus',
        'filter',
        'capsule',
        'proximal',
        'loop',
        'distal',
        'collecting',
        'papilla',
        'calyx',
        'pelvis',
        'ureter',
        'bladder',
        'urethra',
        'toilet',
      ]);
    },
  );
