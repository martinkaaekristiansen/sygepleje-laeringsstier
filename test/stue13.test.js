import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtins } from '../public/model.js';
import {
  available,
  check,
  clock,
  draft,
  finish,
  limit,
  milestones,
  items,
  stations,
  scales,
  has,
  requirements,
  need,
  next,
  resume,
  tasks,
  vitals,
} from '../public/stue13-engine.js';

test('Stue 13 is a fifth semester game with one stable route', () => {
  const path = builtins.find((p) => p.id === 'stue-13');
  assert.equal(path.semester, 5);
  assert.equal(path.steps[0].id, 'nattevagt');
  assert.equal(path.durationMinutes, limit / 60);
});

test('All reachable subsets have a playable next station, also in overtime and after resume', () => {
  const keys = Object.keys(requirements);
  const seen = new Set();
  const mask = (s) => keys.reduce((bits, k, i) => bits + (has(s, k) ? 2 ** i : 0), 0);
  function visit(s, code) {
    if (seen.has(code)) return;
    seen.add(code);
    const restored = resume(s);
    assert.equal(mask(restored), code);
    assert.equal(clock(restored.time), 'Øvetid');
    const current = need(restored);
    if (!current) {
      assert.equal(restored.done.length, 13);
      assert.equal(restored.items.length, Object.keys(items).length);
      assert.ok(has(restored, 'win'));
      assert.equal(next(restored), undefined);
      return;
    }
    const clue = tasks[current] || items[current];
    assert.ok(clue[2] && stations[clue[0]]);
    assert.ok(!has(restored, current) && available(restored, current));
    keys.forEach((id, i) => {
      if (has(s, id) || !available(s, id)) return;
      const child = code + 2 ** i;
      if (seen.has(child)) return;
      const b = resume(s);
      assert.ok(finish(b, id));
      visit(b, child);
    });
  }
  visit(resume({ time: limit + 100 }), 0);
  assert.ok(seen.size > 1000);
  assert.equal(milestones.length, 13);
  assert.deepEqual(resume({ time: -1, done: ['win', 'dose', 'drain', 'invalid'] }), resume());
});

test('Items are required, reusable, and can be found before visiting a station', () => {
  const s = resume();
  for (const key of Object.keys(requirements)) if (key !== 'call') assert.ok(!finish(s, key));
  assert.ok(finish(s, 'call'));
  for (const key of ['tube', 'vial', 'osmosis', 'flow', 'fluid', 'type', 'bags', 'dose'])
    assert.ok(!finish(s, key));
  for (const key of [
    'key',
    'tube',
    'film',
    'legend',
    'match',
    'osmosis',
    'fluid',
    'paper',
    'curve',
    'flow',
  ])
    assert.ok(finish(s, key));
  assert.ok(!finish(s, 'type'));
  assert.ok(!finish(s, 'tube'));
  s.searched = ['two', 'right', 'five', 'invalid'];
  const b = resume(s);
  assert.deepEqual(b.searched, ['two', 'right']);
  for (const key of ['bed', 'band', 'type', 'bags']) assert.ok(finish(b, key));
  assert.equal(need(b, 'dose'), 'chart');
  assert.ok(!finish(b, 'win'));
  assert.ok(!has(resume({ done: ['call', 'flow'], items: ['tube', 'vial', 'invalid'] }), 'flow'));
});

test('First edition saves retain completed milestones and only their required finds', () => {
  const saved = resume({
    done: ['call', 'fluid', 'bed', 'find', 'chart', 'drain', 'lock', 'dose'],
  });
  assert.deepEqual(saved.items.sort(), ['film', 'osmosis', 'paper', 'vial']);
  assert.ok(saved.done.includes('dose'));
  assert.equal(need(saved), 'band');
  assert.equal(resume({ done: milestones }).done.length, 13);
});

test('Clock, escalation, team reassessment and independent simulation checks', () => {
  const s = resume();
  assert.equal(clock(0), '13:00');
  assert.equal(clock(limit - 1), '00:01');
  assert.equal(vitals(s)[1], '86/52');
  s.time = 123;
  assert.equal(vitals(s)[1], '80/46');
  for (const k of ['call', 'bed', 'find']) assert.ok(finish(s, k));
  assert.equal(vitals(s)[1], '94/58');
  const d = draft();
  for (const k of ['drain', 'flow', 'lock', 'dose', 'fluid', 'type', 'bags', 'win'])
    assert.ok(check(k, d));
  Object.assign(d, {
    level: 340,
    order: [0, 1, 2, 3],
    digits: [3, 0, 0],
    volume: 10,
    minutes: 10,
    cells: [1, 2, 3],
    wells: [0, 2, 1],
    group: 1,
    neg: true,
    marked: [3, 0],
    id: true,
  });
  for (const k of ['drain', 'flow', 'lock', 'dose', 'fluid', 'type', 'bags', 'win'])
    assert.equal(check(k, d), '');
  for (let i = 0; i < 64; i++) {
    d.marked = [0, 1, 2, 3, 4, 5].filter((n) => i & (1 << n));
    assert.equal(!check('bags', d), i === 9);
  }
  for (d.volume = 0; d.volume <= scales.volume; d.volume++)
    for (d.minutes = 0; d.minutes <= scales.minutes; d.minutes++)
      assert.equal(!check('dose', d), d.volume === 10 && d.minutes === 10);
});
