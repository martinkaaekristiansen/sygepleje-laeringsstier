import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { atlasAsset, atlasPoints } from '../public/kinetic-anatomy.js';
import { KINETIC_KEY, kineticPath, kineticStatus } from '../public/kinetic-catalog.js';
import { openKineticStore } from '../public/kinetic-engine.js';
import { cases } from '../public/kinetic-mission-cases.js';
import { missions, stages } from '../public/kinetic-mission-data.js';
import {
  checkMissionStep,
  experimentKey,
  missionNext,
  missionSteps,
  updateMissionNode,
} from '../public/kinetic-mission-rules.js';

const path = (spec, id) =>
  missionSteps(spec, stages).find(({ id: value }) => value === 'mission-' + id);
const bone = missions.osteoporose;

test('en patientmission åbner kun de trin, hvor de foregående undersøgelser er gennemført', () => {
  const steps = missionSteps(bone, stages);
  assert.equal(missionNext(steps, {}, 'mission-slut').id, 'mission-samtale');
  const node = steps[0];
  assert.equal(updateMissionNode(node, {}, 'submit').done, undefined);
  let evidence = {};
  for (const { id } of bone.questions) evidence = updateMissionNode(node, evidence, 'ask', id);
  evidence = updateMissionNode(node, evidence, 'submit');
  assert.equal(evidence.method, 'selv');
  const state = { nodes: { [node.id]: evidence } };
  assert.equal(missionNext(steps, state, 'mission-slut').id, 'mission-atlas');
  assert.equal(missionNext(steps, state, 'mission-samtale').id, 'mission-samtale');
});

test('alle krævede fund kan undersøges på eksisterende atlasplader, og forsøgsvarianterne er komplette', () => {
  for (const spec of Object.values(missions)) {
    for (const { id } of spec.atlas.findings) {
      const [view, point] = id.split('/');
      const frame = spec.atlas.views.find((item) => item.id === view);
      assert.ok(
        atlasPoints(frame.scene, frame.options).some(({ id }) => id === point),
        view + '/' + point,
      );
    }
    const lab = spec.lab;
    assert.equal(
      Object.keys(lab.variants).length,
      lab.controls.reduce((product, { values }) => product * values.length, 1),
    );
    for (const setting of Object.keys(lab.variants)) {
      assert.equal(experimentKey(lab, [...setting]), setting);
      const result = lab.variants[setting];
      assert.ok(lab.hypotheses.some(([option]) => option === result.outcome));
      const asset = atlasAsset(result.scene || lab.scene, result);
      assert.ok(existsSync(new URL('../public/' + asset + '.webp', import.meta.url)), asset);
    }
  }
});

test('laboratoriet kræver forskellige observerede resultater og en relevant sammenligning', () => {
  const lab = path(bone, 'laboratorium');
  let node = updateMissionNode(lab, {}, 'range', [1, 0]);
  node = updateMissionNode(lab, node, 'predict', 'lige');
  node = updateMissionNode(lab, node, 'experiment');
  assert.equal(node.trial.correct, false);
  assert.equal(node.results, undefined);
  node = updateMissionNode(lab, node, 'predict', 'tab');
  node = updateMissionNode(lab, node, 'experiment');
  assert.equal(checkMissionStep(lab, node), false);
  node = updateMissionNode(lab, node, 'lab-action', 'belast/10');
  node = updateMissionNode(lab, node, 'range', [0, 0]);
  node = updateMissionNode(lab, node, 'predict', 'lige');
  node = updateMissionNode(lab, node, 'experiment');
  node = updateMissionNode(lab, node, 'help');
  node = updateMissionNode(lab, node, 'submit');
  assert.equal(node.done, true);
  assert.equal(node.method, 'vejledt');
  assert.deepEqual(node.results, ['tab', 'lige']);
});

test('parallelle smerteårsager kan forbindes i flere rækkefølger og kræver en patientobservation', () => {
  const chain = path(missions.slidgigt, 'forklaring');
  for (const order of [
    ['hinde', 'brusk', 'knogle', 'smerte'],
    ['brusk', 'knogle', 'hinde', 'smerte'],
  ])
    assert.equal(checkMissionStep(chain, { basis: 'moenster', order }), true);
  assert.equal(
    checkMissionStep(chain, { basis: 'maal', order: ['hinde', 'brusk', 'knogle', 'smerte'] }),
    false,
  );
  assert.equal(
    checkMissionStep(chain, { basis: 'moenster', order: ['hinde', 'knogle', 'brusk', 'smerte'] }),
    false,
  );
});

test('faresignaler kræver akut hjælp med det samme i Thomas’ situation og i den tværgående mission', () => {
  const acute = path(missions.diskusprolaps, 'akut');
  assert.equal(checkMissionStep(acute, { selected: 'vent' }), false);
  assert.equal(checkMissionStep(acute, { selected: 'akut' }), true);
  const emergency = missionSteps(undefined, stages, cases).find(
    ({ id }) => id === 'mission-udfordring-rasmus',
  );
  assert.equal(checkMissionStep(emergency, { selected: 'urin' }), false);
  assert.equal(checkMissionStep(emergency, { selected: 'akut' }), true);
});

test('gamle noter, svar og position læses stadig, når missionens nye trin gemmes', async () => {
  const previous = {
    note: 'Gem min note',
    position: 'osteoporose-balance',
    complete: true,
    records: {
      'osteoporose-balance': {
        answer: { scenario: '10', prediction: 'tab' },
        done: true,
        manual: true,
      },
    },
  };
  const cache = new Map([
    [
      KINETIC_KEY,
      JSON.stringify({ schema: 1, last: 'osteoporose', modules: { osteoporose: previous } }),
    ],
  ]);
  const storage = { getItem: (id) => cache.get(id), setItem: (id, value) => cache.set(id, value) };
  const store = openKineticStore({ storage });
  await store.update('osteoporose', (data) => {
    data.mission = {
      position: 'mission-samtale',
      nodes: { 'mission-samtale': { evidence: ['fald'] } },
    };
  });
  const after = openKineticStore({ storage }).value.modules.osteoporose;
  assert.equal(after.position, previous.position);
  assert.equal(after.note, previous.note);
  assert.equal(after.complete, true);
  assert.deepEqual(after.records, previous.records);
  assert.equal(kineticStatus(storage, kineticPath).detail, 'mission-samtale');
});
