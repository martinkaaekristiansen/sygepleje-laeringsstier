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
  units,
  groups,
  stations,
  scales,
  has,
  references,
  requirements,
  need,
  next,
  resume,
  tasks,
  vitals,
} from '../public/stue13-engine.js';
import { broadcasts, radioHint, radioPlayer } from '../public/stue13-radio.js';

test('Radio topics match their puzzles, clues, hints and reports, without adding milestones', () => {
  assert.equal(broadcasts.length, 4);
  assert.equal(new Set(broadcasts.map((b) => b.title)).size, 4);
  for (const [task, clue, channel] of [
    ['type', 'legend', 1],
    ['fluid', 'osmosis', 2],
    ['flow', 'curve', 3],
    ['bags', 'match', 4],
  ]) {
    assert.equal(radioHint(task), channel);
    assert.equal(radioHint('result-' + task), channel);
    assert.equal(radioHint('hint', { task: clue }), channel);
    assert.equal(radioHint('clue', { item: clue }), channel);
  }
  assert.equal(radioHint('tray', { item: 'tube' }), 1);
  assert.equal(radioHint('tray', { item: 'film' }), 2);
  assert.equal(radioHint('seal'), 1);
  assert.equal(radioHint('dose'), 0);
  assert.equal(resume({ done: ['call'] }).radioFound, false);
  assert.equal(resume({ done: ['call'], radioFound: true }).radioFound, true);
  assert.ok(!milestones.includes('radio'));
});

test('Only the last requested radio channel can play, including after pauses and a delayed decode', async (t) => {
  const starts = [],
    events = [];
  const delayed = Promise.withResolvers();
  const decoding = Promise.withResolvers();
  t.mock.method(globalThis, 'fetch', async (file) => ({
    ok: true,
    arrayBuffer: async () => file,
  }));
  const ctx = {
    currentTime: 0,
    decodeAudioData: async (file) => {
      if (file.pathname.endsWith('stue13-kanal-1.mp3')) {
        decoding.resolve();
        await delayed.promise;
      }
      return { duration: 40, file };
    },
    createBufferSource: () => ({
      connect() {},
      disconnect() {},
      start(_, offset) {
        starts.push({ source: this, offset });
      },
      stop() {
        this.stopped = true;
      },
    }),
  };
  const player = radioPlayer(
    () => ctx,
    (v) => events.push(v),
  );
  const first = player.tune(1);
  await decoding.promise;
  await player.tune(2);
  delayed.resolve();
  await first;
  assert.equal(starts.length, 1);
  assert.ok(starts[0].source.buffer.file.pathname.endsWith('stue13-kanal-2.mp3'));
  ctx.currentTime = 12;
  player.suspend(true);
  assert.equal(starts[0].source.stopped, true);
  assert.equal(player.status, 'paused');
  ctx.currentTime = 27;
  player.suspend(false);
  assert.equal(starts[1].offset, 12);
  player.toggle();
  player.suspend(true);
  player.suspend(false);
  assert.equal(starts.length, 2);
  player.toggle();
  await player.tune(4);
  assert.equal(starts[2].source.stopped, true);
  assert.equal(starts[3].offset, 0);
  starts[3].source.onended();
  assert.equal(player.status, 'ended');
  assert.equal(player.progress, 1);
  player.toggle();
  assert.equal(starts[4].offset, 0);
  player.stop();
  assert.equal(player.status, 'idle');
  assert.equal(events.at(-1), false);
});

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
      assert.ok(restored.items.every((k) => Object.hasOwn(items, k)));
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
      assert.ok(finish(b, id, 'A−'));
      visit(b, child);
    });
  }
  visit(resume({ time: limit + 100 }), 0);
  assert.ok(seen.size > 1000);
  assert.equal(milestones.length, 13);
  assert.deepEqual(resume({ time: -1, done: ['win', 'dose', 'drain', 'invalid'] }), resume());
});

test('Equipment is reusable and references can be found before visiting a station', () => {
  const s = resume();
  for (const key of Object.keys(requirements)) if (key !== 'call') assert.ok(!finish(s, key));
  assert.ok(finish(s, 'call'));
  for (const key of ['tube', 'vial', 'osmosis', 'type', 'bags', 'dose']) assert.ok(!finish(s, key));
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
  for (const key of ['bed', 'band', 'type', 'seal']) assert.ok(finish(b, key));
  assert.ok(finish(b, 'bags', 'A−'));
  assert.equal(need(b, 'dose'), 'lock');
  assert.ok(!finish(b, 'win'));
  const saved = resume({ done: ['call', 'flow'], items: ['tube', 'vial', 'invalid'] });
  assert.ok(has(saved, 'flow'));
  assert.deepEqual(saved.items, []);
});

test('A complete solo run needs no reference clues and requires a fresh bedside check to leave', () => {
  const s = resume();
  for (const key of [
    'call',
    'flow',
    'fluid',
    'lock',
    'vial',
    'dose',
    'key',
    'tube',
    'bed',
    'band',
    'type',
    'seal',
    'bags',
    'find',
    'drain',
    'chart',
  ]) {
    assert.ok(!finish(s, 'reassess'));
    assert.ok(!finish(s, 'win'));
    assert.ok(finish(s, key, '0−'), key);
  }
  assert.deepEqual(s.items, ['vial', 'key', 'tube']);
  for (const id of Object.values(references)) assert.ok(!has(s, id));
  assert.equal(need(s), 'reassess');
  assert.ok(!finish(s, 'win'));
  assert.ok(finish(s, 'reassess'));
  const atDoor = resume(s);
  assert.equal(vitals(atDoor)[1], '104/66');
  assert.equal(need(atDoor), 'win');
  assert.ok(finish(atDoor, 'win'));
  assert.equal(resume(atDoor).done.length, 13);
  assert.ok(!resume({ done: ['call'], reassessed: true }).reassessed);
});

test('First edition saves retain completed milestones and only their required finds', () => {
  const saved = resume({
    done: ['call', 'fluid', 'bed', 'find', 'chart', 'drain', 'lock', 'dose'],
  });
  assert.deepEqual(saved.items, ['vial']);
  assert.ok(saved.done.includes('dose'));
  assert.equal(need(saved), 'band');
  assert.equal(resume({ done: milestones }).done.length, 13);
});

test('Clock, escalation, bedside observations and independent simulation checks', () => {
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
    donor: '0−',
    id: true,
  });
  for (const k of ['drain', 'flow', 'lock', 'dose', 'fluid', 'type', 'bags', 'win'])
    assert.equal(check(k, d), '');
  for (d.volume = 0; d.volume <= scales.volume; d.volume++)
    for (d.minutes = 0; d.minutes <= scales.minutes; d.minutes++)
      assert.equal(!check('dose', d), d.volume === 10 && d.minutes === 10);
});

test('Drawer 04 requires the confirmed blood type as its code and one compatible red cell unit', () => {
  const s = resume();
  for (const key of ['call', 'bed', 'band', 'key', 'tube', 'legend']) assert.ok(finish(s, key));
  assert.equal(need(s, 'bags'), 'type');
  assert.ok(!finish(s, 'seal'));
  assert.ok(finish(s, 'type'));
  assert.equal(need(s, 'bags'), 'seal');
  assert.ok(!finish(s, 'bags', 'A−'));
  for (const [dial, group] of groups.entries())
    for (const minus of [false, true]) {
      assert.equal(!check('seal', { dial, minus }), group === 'A' && minus);
    }
  assert.ok(finish(s, 'seal'));
  const opened = resume(s);
  assert.ok(opened.unlocked);
  assert.equal(need(opened, 'bags'), 'bags');
  assert.ok(!opened.items.includes('match'));
  assert.ok(check('bags', draft(), opened));
  assert.deepEqual(units.slice().sort(), ['A−', 'A+', 'B−', 'B+', 'AB−', 'AB+', '0−', '0+'].sort());
  for (const donor of units) {
    const b = resume(opened);
    const correct = donor === 'A−' || donor === '0−';
    if (correct) {
      assert.equal(check('bags', { donor }, b), '');
      assert.ok(finish(b, 'bags', donor));
      assert.equal(resume(b).donor, donor);
      assert.ok(!has(b, 'match'));
    } else {
      assert.match(check('bags', { donor }, b), /i stuen/);
      assert.ok(!finish(b, 'bags', donor));
      assert.ok(finish(b, 'match'));
      assert.match(check('bags', { donor }, b), /under Fund/);
      assert.ok(!finish(b, 'bags', donor));
      assert.ok(finish(b, 'bags', '0−'));
    }
  }
  assert.ok(!resume({ done: ['call'], unlocked: true, searched: ['four'] }).unlocked);
  const old = resume({
    done: [...s.done, 'bags'],
    items: [...s.items, 'match'],
    searched: ['four'],
  });
  assert.ok(old.unlocked && has(old, 'bags'));
  assert.deepEqual(old.searched, []);
});
