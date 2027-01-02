import test from 'node:test';
import assert from 'node:assert/strict';
import { MICROBIOTA_INFORMATION } from '../public/digestion-microbiota.js';
import { learningPoint } from '../public/digestion-learning.js';
import { BOSSES } from '../public/digestion-data.js';

test('bacterial functions remain in the station text for each route without additional questions', () => {
  assert.match(MICROBIOTA_INFORMATION.ascending, /egne enzymer ikke kan/);
  assert.match(MICROBIOTA_INFORMATION.transverse, /kortkædede fedtsyrer/);
  assert.match(MICROBIOTA_INFORMATION.descending, /Nogle.*B-vitaminer/);
  assert(Object.values(MICROBIOTA_INFORMATION).every((text) => text.length < 140));
  for (const [character, tasks] of Object.entries(BOSSES)) {
    for (const [id, text] of Object.entries(MICROBIOTA_INFORMATION)) {
      assert.equal(learningPoint(character, id).short, text);
      assert.equal(tasks[id], undefined);
    }
    assert.equal(tasks.sigmoid, undefined);
  }
});
