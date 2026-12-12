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
  missionFlow,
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

function attempt(step, node, values, prediction) {
  node = updateMissionNode(step, node, 'range', values);
  node = updateMissionNode(step, node, 'advance');
  node = updateMissionNode(step, node, 'predict', prediction);
  return updateMissionNode(step, node, 'experiment');
}

test('laboratoriet kræver guidede forsøg, en forudsigelse og samme belastning på begge udsnit', () => {
  const lab = path(bone, 'laboratorium');
  assert.equal(updateMissionNode(lab, {}, 'experiment').trial, undefined);
  let node = attempt(lab, {}, [1, 0], 'lige');
  assert.equal(node.trial.correct, false);
  assert.equal(node.results, undefined);
  node = updateMissionNode(lab, node, 'ack');
  node = attempt(lab, node, [1, 0], 'tab');
  assert.equal(checkMissionStep(lab, node), false);
  assert.equal(updateMissionNode(lab, node, 'lab-action', 'belast').actions, undefined);
  node = updateMissionNode(lab, node, 'ack');
  assert.equal(missionFlow(lab, node).goal.id, 'lige');
  node = attempt(lab, node, [0, 0], 'lige');
  node = updateMissionNode(lab, node, 'ack');
  node = updateMissionNode(lab, node, 'lab-action', 'belast');
  assert.equal(missionFlow(lab, node).part, 'comparison-result');
  assert.equal(updateMissionNode(lab, node, 'submit').done, undefined);
  node = updateMissionNode(lab, node, 'ack');
  node = updateMissionNode(lab, node, 'help');
  node = updateMissionNode(lab, node, 'submit');
  assert.equal(node.done, true);
  assert.equal(node.method, 'vejledt');
  assert.deepEqual(node.results, ['tab', 'lige']);
});

test('en præcis forudsigelse kan stadig mangle forsøgets mål', () => {
  const lab = path(missions.diskusprolaps, 'laboratorium');
  let node = attempt(lab, {}, [1, 1], 'l5');
  assert.deepEqual(node.trial, { key: '11', correct: true, reached: false, goal: 'l5' });
  assert.equal(node.results, undefined);
  node = updateMissionNode(lab, node, 'ack');
  for (const [level, irritation, prediction, goal] of [
    [1, 0, 'l5', 'l5'],
    [2, 0, 'l4', 'l4'],
    [1, 1, 'l5', 'lokal'],
  ]) {
    assert.equal(missionFlow(lab, node).goal.id, goal);
    node = attempt(lab, node, [level, irritation], prediction);
    assert.ok(node.trial.reached);
    node = updateMissionNode(lab, node, 'ack');
  }
  assert.equal(missionFlow(lab, node).goal.id, 'sammenlign');
});

test('et usikkert valg stopper ved handlingen, og forkert begrundelse bevarer en sikker plan', () => {
  const plan = path(bone, 'plan');
  assert.match(missionFlow(plan, {}).missing, /Vælg en handling/);
  let node = updateMissionNode(plan, {}, 'select', 'alene');
  node = updateMissionNode(plan, node, 'advance');
  assert.equal(node.issue.type, 'choice');
  assert.equal(missionFlow(plan, node).part, 'choice');
  assert.equal(updateMissionNode(plan, node, 'submit').done, undefined);
  node = updateMissionNode(plan, node, 'select', 'stoette');
  node = updateMissionNode(plan, node, 'advance');
  assert.equal(missionFlow(plan, node).part, 'basis');
  node = updateMissionNode(plan, node, 'basis', 'historie');
  node = updateMissionNode(plan, node, 'submit');
  assert.equal(node.issue.type, 'basis');
  assert.equal(node.selected, 'stoette');
  node = updateMissionNode(plan, node, 'edit');
  assert.equal(node.basis, 'historie');
  node = updateMissionNode(plan, node, 'advance');
  node = updateMissionNode(plan, node, 'basis', 'maal');
  assert.equal(updateMissionNode(plan, node, 'submit').method, 'selv');
});

test('guidet løsning retter ét trin ad gangen og gennemfører ikke aktiviteten', () => {
  const plan = path(bone, 'plan');
  let node = {};
  for (let i = 0; i < 3; i++) node = updateMissionNode(plan, node, 'help');
  node = updateMissionNode(plan, node, 'guide');
  assert.equal(node.selected, 'stoette');
  assert.equal(node.part, undefined);
  node = updateMissionNode(plan, node, 'advance');
  node = updateMissionNode(plan, node, 'guide');
  assert.equal(node.basis, 'maal');
  assert.equal(node.done, undefined);
  assert.equal(updateMissionNode(plan, node, 'submit').method, 'vejledt');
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
