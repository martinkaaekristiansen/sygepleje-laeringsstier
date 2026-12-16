import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  answer,
  balance,
  orderedChoices,
  results,
  roomChange,
} from '../public/kinetic-course-model.js';
import { osteoporose, factors } from '../public/kinetic-course-osteoporose.js';
import { slidgigt } from '../public/kinetic-course-slidgigt.js';
import { leddegigt } from '../public/kinetic-course-leddegigt.js';
import { diskusprolaps } from '../public/kinetic-course-diskusprolaps.js';
import { rooms, pictureURL } from '../public/kinetic-course-rooms.js';
import { openKineticStore } from '../public/kinetic-engine.js';
import { KINETIC_KEY, kineticPath, kineticStatus } from '../public/kinetic-catalog.js';

const courses = [osteoporose, slidgigt, leddegigt, diskusprolaps];

test('alle forløb har fem faglige dele og ti forskellige spørgsmål med fire faglige tilbagemeldinger', () => {
  const ids = new Set();
  for (const { sections, questions } of courses) {
    assert.equal(sections.length, 5);
    assert.equal(questions.length, 10);
    assert.deepEqual(new Set(questions.map((q) => q.section)), new Set([0, 1, 2, 3, 4]));
    for (const q of questions) {
      assert.ok(sections[q.section].intro.length);
      assert.ok(!ids.has(q.id));
      ids.add(q.id);
      assert.equal(q.options.length, 4);
      assert.ok(q.options[q.correct]);
      assert.equal(new Set(q.options.map(([, feedback]) => feedback)).size, 4);
      assert.ok(q.options.every(([option, feedback]) => option.length && feedback.length));
      assert.deepEqual(orderedChoices(q, 45).slice().sort(), [0, 1, 2, 3]);
      assert.deepEqual(orderedChoices(q, 45), orderedChoices(q, 45));
    }
  }
  assert.equal(ids.size, 40);
});

test('alle knoglefaktorer kan findes igen i cellemodellen og vippen giver retning uden summerede vægte', () => {
  const phases = osteoporose.sections[2].processes.map(([id]) => id);
  assert.equal(factors.length, 11);
  for (const item of factors) {
    assert.ok(phases.includes(item.plate), item.id);
    assert.ok(item.detail.length > 50);
    assert.notEqual(item.low, item.high);
  }
  assert.equal(balance(factors, []), 'lige');
  assert.equal(balance(factors, ['motion']), 'op');
  assert.equal(balance(factors, ['steroid']), 'ned');
  assert.equal(balance(factors, ['motion', 'steroid']), 'sammensat');
  assert.equal(balance(factors, ['stress', 'soevn', 'vitamin']), 'lige');
});

test('korrektioner og gentagelser ændrer aldrig førsteforsøget', () => {
  const course = {};
  const { questions } = osteoporose;
  for (const q of questions) {
    answer(course, q, (q.correct + 1) % 4);
    answer(course, q, q.correct);
    answer(course, q, q.correct);
    assert.equal(course.answers[q.id].seen.length, 2);
  }
  const score = results(course, questions);
  assert.equal(score.complete, true);
  assert.equal(score.first.length, 0);
  assert.equal(score.corrected.length, 10);
  assert.equal(score.review.length, 10);
});

test('boligændringer har lokale billedlag og kan fortrydes uden at påvirke andre rum', () => {
  const course = {};
  assert.equal(rooms.length, 4);
  assert.equal(
    rooms.reduce((count, room) => count + room.items.length, 0),
    37,
  );
  for (const room of rooms) {
    assert.ok(existsSync(new URL(pictureURL(room.id))));
    assert.ok(existsSync(new URL(pictureURL(room.id + '-small'))));
    for (const item of room.items) {
      for (const point of [item.start, item.end]) {
        if (point?.sprite) assert.ok(existsSync(new URL(pictureURL(point.sprite))), point.sprite);
      }
      roomChange(course, room.id, item.id);
      assert.equal(course.rooms[room.id][item.id], true);
      roomChange(course, room.id, item.id);
      assert.equal(course.rooms[room.id][item.id], undefined);
    }
  }
});

test('den nye kursustilstand bevarer tidligere missioner og noter gennem skrivning fra flere faner', async () => {
  const old = {
    note: 'Tidligere note',
    mission: { complete: true, position: 'mission-slut' },
    complete: true,
    records: { historik: { done: true } },
  };
  const map = new Map([
    [KINETIC_KEY, JSON.stringify({ schema: 1, modules: { osteoporose: old } })],
  ]);
  const storage = { getItem: (key) => map.get(key), setItem: (key, value) => map.set(key, value) };
  const one = openKineticStore({ storage });
  const two = openKineticStore({ storage });
  await one.update('osteoporose', (data) => {
    data.course = { position: 'laer-vaev', visited: [3] };
  });
  await two.update('osteoporose', (data) => {
    data.note = 'Opdateret note';
  });
  const saved = one.refresh().modules.osteoporose;
  assert.deepEqual(saved.mission, { ...old.mission, nodes: {} });
  assert.deepEqual(saved.records, old.records);
  assert.equal(saved.note, 'Opdateret note');
  assert.equal(saved.course.position, 'laer-vaev');
  const status = kineticStatus(storage, kineticPath);
  assert.equal(status.detail, 'laer-vaev');
  assert.match(status.label, /^0 af 4/);
  assert.equal(status.complete, false);
});
