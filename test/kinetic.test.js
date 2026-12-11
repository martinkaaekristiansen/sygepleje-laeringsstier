import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  KINETIC_ID,
  KINETIC_KEY,
  MODULES,
  kineticPath,
  kineticStatus,
} from '../public/kinetic-catalog.js';
import {
  CATEGORIES,
  PHASES,
  grade,
  makeAttempt,
  openKineticStore,
  reviewQueue,
} from '../public/kinetic-engine.js';
import {
  atlasAsset,
  atlasPoints,
  sceneFor,
  sceneInfo,
  illustration,
} from '../public/kinetic-anatomy.js';
import {
  cardArt,
  overviewArt,
  mechanismPlate,
  patientIllustration,
} from '../public/kinetic-art.js';
import { MECHANISMS } from '../public/kinetic-mechanisms.js';
import { SOURCES } from '../public/kinetic-content.js';
import { builtins } from '../public/model.js';
import { activities as bone } from '../public/kinetic-osteoporose.js';
import { activities as knee } from '../public/kinetic-slidgigt.js';
import { activities as joint } from '../public/kinetic-leddegigt.js';
import { activities as disc } from '../public/kinetic-diskusprolaps.js';
import { activities as challenge, comparison } from '../public/kinetic-udfordring.js';

const lists = [bone, knee, joint, disc, challenge];
const all = lists.flat();
const byId = (id) => all.find((a) => a.id === id);
const memory = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
};
const valid = (a) => {
  if (a.type === 'select' || a.type === 'hotspot') return a.options.find((item) => item.correct).id;
  if (a.type === 'multi')
    return a.accept?.[0] || a.options.filter((item) => item.correct).map(({ id }) => id);
  if (a.type === 'matching') return Object.fromEntries(a.pairs);
  if (a.type === 'chain') return a.required;
  if (a.type === 'lab') return { scenario: a.scenarios[0].id, prediction: a.scenarios[0].outcome };
  if (a.type === 'reflection') return 'En egen faglig forklaring.';
};

test('katalog, otte faser, faglig dækning og komplette kilde-ID’er', () => {
  assert.equal(lists.length, 5);
  assert.equal(new Set(all.map(({ id }) => id)).size, all.length);
  assert.ok(builtins.some(({ id, semester }) => id === KINETIC_ID && semester === 2));
  assert.equal(challenge.length, 12);
  for (const [index, list] of lists.entries()) {
    assert.ok(list.every((a) => a.module === MODULES[index].id));
    if (index !== 4) {
      assert.deepEqual(
        [...new Set(list.map(({ phase }) => phase))],
        PHASES.map((_, i) => i),
      );
      assert.ok(list.some((a) => a.type === 'lab') && list.some((a) => a.type === 'hotspot'));
      assert.equal(list.at(-1).type, 'reflection');
    }
    for (const a of list) {
      assert.ok(
        [a.title, a.prompt, a.feedback].every((text) => typeof text === 'string' && text) &&
          CATEGORIES[a.category],
        a.id,
      );
      assert.ok(
        [
          'select',
          'multi',
          'matching',
          'chain',
          'reflection',
          'explore',
          'hotspot',
          'lab',
          'journal',
        ].includes(a.type),
        a.id,
      );
      if (a.type === 'journal') assert.ok(a.points.length >= 3, a.id);
      assert.ok(a.sources.length && a.sources.every((id) => SOURCES[id]), a.id);
      assert.ok(grade(a, valid(a)), a.id);
      if (['chain', 'lab', 'matching', 'select', 'multi', 'hotspot', 'reflection'].includes(a.type))
        assert.ok(!grade(a, null), a.id);
      if (a.hints) assert.ok(a.hints.every(Boolean), a.id);
      if (a.branchFrom) {
        const task = byId(a.branchFrom);
        assert.equal(task.module, a.module);
        for (const option of task.options.filter(({ correct }) => correct))
          assert.ok(a.branches[option.id], a.id);
      }
    }
  }
  assert.ok(comparison.every((row) => row.length === 5));
  assert.ok(all.filter((a) => a.type !== 'select').length > all.length / 2);
});
test('alle løsninger, modeller, strukturnøgler og alternative årsagsforløb fører til konsistente resultater', () => {
  for (const a of all) {
    for (const option of a.options || []) {
      if (['select', 'hotspot'].includes(a.type))
        assert.equal(Boolean(grade(a, option.id)), option.correct, a.id);
      if (a.type === 'hotspot') {
        const scene = sceneFor(a.scene, { axial: a.axial });
        assert.ok(
          sceneInfo(scene).points.some((p) => p.id === option.id),
          a.id,
        );
        assert.ok(illustration(scene, { markers: [option.id] }).includes('kin-svg-marker'));
      }
    }
    for (const accepted of a.accept || []) {
      assert.ok(grade(a, accepted), a.id);
      assert.ok(grade(a, [...accepted].reverse()), a.id);
    }
    if (a.type === 'chain') {
      const index = a.module === 'leddegigt' ? 2 : 1;
      const alternative = [...a.required];
      [alternative[index], alternative[index + 1]] = [alternative[index + 1], alternative[index]];
      assert.ok(grade(a, alternative), a.id);
      assert.ok(!grade(a, [...a.required].reverse()), a.id);
      assert.ok(!grade(a, [...a.required.slice(1), a.required[1]]), a.id);
    }
    const combinations = a.controls?.reduce((product, [, items]) => product * items.length, 1);
    if (combinations) assert.equal(combinations, a.scenarios.length);
    for (const entry of a.scenarios || []) {
      assert.ok(entry.text);
      for (const [outcome] of a.outcomes)
        assert.equal(
          Boolean(grade(a, { scenario: entry.id, prediction: outcome })),
          entry.outcome === outcome,
          a.id,
        );
    }
  }
  for (const id of ['diskusprolaps-akut', 'udfordring-rasmus']) {
    assert.ok(byId(id).critical);
    assert.equal(byId(id).options.filter(({ correct }) => correct).length, 1);
    assert.match(byId(id).feedback, /akut lægelig vurdering/);
  }
  for (const id of ['knogle', 'knae', 'finger', 'ryg']) {
    const micro = sceneFor(id, { level: 4 });
    assert.notEqual(micro, id);
    assert.equal(sceneInfo(id).scales.length, 5);
    assert.ok(illustration(micro).includes('role="img"'));
  }
});
test('forsøg, hjælp, første svar, user-markering og repetition har selvstændige felter', () => {
  const question = byId('diskusprolaps-akut');
  let record = makeAttempt({}, question, 'vent', 1);
  assert.equal(record.attempts, 1);
  assert.equal(record.review, true);
  record = makeAttempt(record, question, 'akut', 1);
  assert.deepEqual(
    [record.firstCorrect, record.laterCorrect, record.done, record.hadError, record.review],
    [false, true, true, true, true],
  );
  record.manual = true;
  record = makeAttempt(record, question, 'akut', 0, true);
  assert.deepEqual([record.manual, record.review, record.help], [false, false, 1]);
  const first = makeAttempt({}, question, 'akut', 0);
  assert.ok(first.firstCorrect);
  const reflective = makeAttempt({}, bone.at(-1), 'Min forklaring', 0);
  assert.ok(reflective.done);
  assert.equal(reflective.assessed, false);
  const snapshot = {
    modules: {
      diskusprolaps: { records: { [question.id]: { manual: true } } },
      udfordring: { records: { 'udfordring-rasmus': { review: true } } },
    },
  };
  assert.deepEqual(
    reviewQueue(snapshot, all, question.id).map(({ id }) => id),
    ['udfordring-rasmus', question.id],
  );
});
test('versionsbeskyttelse, korruption, faneændringer og nulstilling isoleres fra platformen', async () => {
  const storage = memory({ existing: 'bevar', [KINETIC_KEY]: '{bad' });
  const one = openKineticStore({ storage }),
    two = openKineticStore({ storage });
  await Promise.all([
    one.update('osteoporose', (data) => {
      data.position = bone[0].id;
      data.note = 'bevar Inger';
    }),
    two.update('slidgigt', (data) => {
      data.position = knee[0].id;
      data.complete = true;
    }),
  ]);
  assert.equal(one.refresh().modules.slidgigt.complete, true);
  assert.equal(two.refresh().modules.osteoporose.note, 'bevar Inger');
  assert.equal(kineticStatus(storage, kineticPath).detail, undefined);
  assert.equal(two.refresh().modules.slidgigt.position, knee[0].id);
  await one.reset('slidgigt');
  assert.equal(two.refresh().modules.slidgigt, undefined);
  assert.equal(two.value.modules.osteoporose.note, 'bevar Inger');
  await one.reset();
  assert.equal(storage.getItem('existing'), 'bevar');
  const future = JSON.stringify({ schema: 3, notes: 'future' });
  storage.setItem(KINETIC_KEY, future);
  await openKineticStore({ storage }).update('osteoporose', (data) => {
    data.note = 'Local';
  });
  assert.equal(storage.getItem(KINETIC_KEY), future);
});

test('alle variantbilleder, redaktionelle motiver og visualiseringstrin bruger gyldige lokale WebP-filer', () => {
  const available = new Set();
  const verify = (name) => {
    if (available.has(name)) return;
    const bytes = readFileSync(new URL('../public/' + name + '.webp', import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', name);
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', name);
    available.add(name);
  };
  const assets = (markup) => {
    for (const [, name] of markup.matchAll(/\/(kinetic-[a-z0-9-]+)\.webp\b/g)) verify(name);
  };
  assets(overviewArt());
  MODULES.forEach((module) => {
    assets(cardArt(module.image));
    if (module.image !== 'samlet') assets(patientIllustration(module.image, module.patient));
  });
  assert.equal(available.size, 16);
  for (const [group, steps] of Object.entries(MECHANISMS)) {
    for (const [index] of steps.entries()) assets(mechanismPlate(group, index));
  }
  for (const id of ['knogle', 'knae', 'finger', 'ryg', 'aksial', 'skraa', 'koronal']) {
    for (let condition = 0; condition < 4; condition++) verify(atlasAsset(id, { condition }));
  }
  for (const id of [
    'skelet',
    'frakturer',
    'ben',
    'knoglecelle',
    'nervefibre',
    'bruskcelle',
    'synoviumcelle',
    'cauda',
  ]) {
    verify(atlasAsset(id));
    verify(atlasAsset(id, { condition: 2 }));
  }
  verify(atlasAsset('knogle', { condition: 4 }));
  verify(atlasAsset('knae', { motion: true }));
  for (const condition of [1, 2]) {
    verify(atlasAsset('knae', { condition, overlays: ['synovitis'] }));
    verify(atlasAsset('aksial', { condition, overlays: ['inflammation'] }));
  }
  assert.notDeepEqual(atlasPoints('knae'), atlasPoints('knae', { motion: true }));
  assert.equal(sceneFor('ryg', { oblique: true }), 'skraa');
  assert.equal(sceneFor('ryg', { coronal: true }), 'koronal');
  for (const option of [{}, { zoom: true }]) {
    const normal = illustration('knae', option).match(/viewBox="([^"]+)"/)[1];
    const changed = illustration('knae', { ...option, condition: 3 }).match(/viewBox="([^"]+)"/)[1];
    assert.equal(normal, changed);
  }
  assert.equal(available.size, 73);
});
