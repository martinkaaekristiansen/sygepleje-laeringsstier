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
  const seen = new Set();
  function visit(s) {
    const key = s.done.slice().sort().join();
    if (seen.has(key)) return;
    seen.add(key);
    const restored = resume(s);
    assert.deepEqual(restored.done.slice().sort(), s.done.slice().sort());
    assert.equal(clock(restored.time), 'Øvetid');
    const current = next(restored);
    if (!current) {
      assert.equal(s.done.length, 13);
      assert.ok(s.done.includes('win'));
      return;
    }
    assert.ok(tasks[current][2]);
    assert.ok(available(restored, current));
    for (const id of milestones) {
      const b = resume(s);
      if (finish(b, id)) visit(b);
    }
  }
  visit(resume({ time: limit + 100 }));
  assert.ok(seen.size > 100);
  assert.deepEqual(resume({ time: -1, done: ['win', 'dose', 'drain', 'invalid'] }), {
    time: 0,
    done: [],
  });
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
  for (d.volume = 0; d.volume <= 20; d.volume++)
    for (d.minutes = 0; d.minutes <= 20; d.minutes++)
      assert.equal(!check('dose', d), d.volume === 10 && d.minutes === 10);
});
