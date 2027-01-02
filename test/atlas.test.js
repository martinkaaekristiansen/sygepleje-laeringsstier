import test from 'node:test';
import assert from 'node:assert/strict';
import { builtins, emptyState, addNewBuiltins, validateState } from '../public/model.js';
import { activityStatus, activityRoute } from '../public/learning-status.js';
import { ATLAS_ID } from '../public/atlas-catalog.js';
import { systems, route, exits, conditions } from '../public/atlas-data.js';
import { wallProfile } from '../public/atlas-tissue.js';
import { Color } from '../public/three.module.min.js';

test('free exploration on semester 4 installs once without a score or completion record', () => {
  const path = builtins.find((p) => p.id === ATLAS_ID);
  assert.equal(path.semester, 4);
  assert.equal(activityRoute(path, activityStatus(path)), '#/sti/kroppen-indefra/udforsk');
  const old = emptyState();
  old.paths = old.paths.filter((p) => p.id !== ATLAS_ID);
  old.installed = old.installed.filter((id) => id !== ATLAS_ID);
  const updated = addNewBuiltins(addNewBuiltins(old));
  assert.equal(updated.progress[ATLAS_ID], undefined);
  assert.deepEqual(updated.paths, builtins);
  assert(validateState(updated));
});

test('named return paths are reciprocal, including airway branches and the closing vein', () => {
  assert.deepEqual(
    systems.map((s) => route(s.id)[0].id),
    ['svc', 'face', 'glomerulus', 'face'],
  );
  for (const { id } of systems)
    for (const entry of ['nose', 'mouth'])
      for (const side of ['right', 'left']) {
        const stops = route(id, entry, side);
        assert.equal(new Set(stops.map((n) => n.id)).size, stops.length);
        stops.forEach((n, i) => {
          assert(n.note && n.practice && n.la && n.da, n.id);
          const links = exits(id, i, entry, side);
          assert.equal(
            links.filter((l) => l.direction === -1).length,
            Number(i > 0 || id === 'blood'),
          );
          assert.equal(
            links.filter((l) => l.direction === 1).length,
            id === 'air' && ['face', 'trachea'].includes(n.id)
              ? 2
              : Number(i < stops.length - 1 || id === 'blood'),
          );
          for (const l of links)
            assert(
              exits(id, l.index, l.entry, l.side).some(
                (r) => r.direction === -l.direction && r.target.la === n.la,
              ),
              n.id,
            );
        });
      }
});
test('all ten comparisons are confined to the appropriate anatomical sites', () => {
  const sites = {};
  for (const { id } of systems)
    for (const n of route(id))
      for (const k of n.cases) {
        assert.equal(conditions[k].length, 3);
        (sites[k] ??= []).push(n.id);
      }
  assert.deepEqual(sites, {
    iron: ['svc', 'arteries', 'veins'],
    mega: ['svc', 'arteries', 'veins'],
    pneumonia: ['duct', 'sac', 'alveolus'],
    edema: ['duct', 'sac', 'alveolus'],
    stone: ['ureter'],
    cystitis: ['bladder'],
    gastric: ['stomach'],
    duodenal: ['duodenum'],
    uc: ['caecum', 'ascending', 'transverse', 'descending', 'sigmoid', 'rectum'],
    crohn: ['ileum', 'caecum', 'ascending', 'descending', 'sigmoid', 'rectum'],
  });
});
test('ulcer craters are recessed and Crohn lesions have deeper relief and spared areas', () => {
  function change(id, k, a, s) {
    const sample = (mode) => wallProfile('gut', { id }, mode).sample(a, s, new Color());
    return sample(k) - sample('');
  }
  assert(change('stomach', 'gastric', -0.09, 6.6) > 0.25);
  assert(change('duodenum', 'duodenal', -0.09, 4.7) > 0.25);
  assert.equal(change('ascending', 'crohn', 0, 11), 0);
  assert.notEqual(change('ascending', 'uc', 0, 11), 0);
  const relief = (mode) => {
    const d = Array.from({ length: 200 }, (_, i) =>
      change('sigmoid', mode, (i / 200) * 2 * Math.PI, 4.3),
    );
    return Math.max(...d) - Math.min(...d);
  };
  assert(relief('crohn') > relief('uc') * 2);
});
