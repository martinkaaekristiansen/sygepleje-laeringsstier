import test from 'node:test';
import assert from 'node:assert/strict';
import { activityStatus, activityRoute } from '../public/learning-status.js';
import { builtins, emptyState, addNewBuiltins } from '../public/model.js';
import { visionPath } from '../public/vision-catalog.js';
import { conditions } from '../public/vision-content.js';
import { effectNumber, framing } from '../public/vision-effects.js';
import { transformPixels } from '../public/vision-canvas.js';
import { pose } from '../public/vision-renderer.js';

test('2. semester has a direct open exploration with no assessment or initial progress', () => {
  const path = builtins.find((p) => p.id === visionPath.id);
  assert.equal(path.semester, 2);
  assert.equal(path.steps.length, 1);
  assert.deepEqual(path.steps[0].questions, []);
  const state = emptyState();
  state.paths = state.paths.filter((p) => p.id !== path.id);
  state.installed = state.installed.filter((id) => id !== path.id);
  const result = addNewBuiltins(state);
  assert.equal(result.paths.filter((p) => p.id === path.id).length, 1);
  const status = activityStatus(path);
  assert.equal(status.started, false);
  assert.equal(activityRoute(path, status), '#/sti/hvad-ser-patienten/udforsk');
});

test('each effect has unique identity, everyday context, nursing advice and clinical source', () => {
  assert.equal(conditions.length, 14);
  conditions.forEach(({ id, about, everyday, care, source }, i) => {
    assert.equal(effectNumber(id), i);
    assert.ok(about && everyday && care);
    if (i) assert.match(source[1], /^https:/);
  });
});

test('framing keeps the camera centred, preserves proportions and bounds virtual panning', () => {
  for (const [w, h] of [
    [320, 860],
    [1920, 1080],
    [320, 320],
    [1080, 360],
  ]) {
    for (const zoom of [1, 2.4, 3.5]) {
      for (const scene of ['room', 'camera']) {
        const [x, y, a, b] = framing(
          w,
          h,
          { width: 800, height: 600 },
          { scene, zoom, panX: -4, panY: 6 },
        );
        assert.ok(Math.abs((a * 800) / (b * 600) - w / h) < 1e-6);
        assert.ok(x >= 0 && y >= 0 && x + a <= 1.00001 && y + b <= 1.00001);
        if (scene === 'camera') {
          assert.equal(x + a / 2, 0.5);
          assert.equal(y + b / 2, 0.5);
        }
      }
    }
  }
});

test('panorama rotation always has unit length and starts facing forward', () => {
  for (const yaw of [-10, -1, 0, 1, 7])
    assert.ok(Math.abs(Math.hypot(...pose(yaw, 0.7)) - 1) < 1e-8);
  assert.deepEqual(pose(0, 0).map(Math.abs), [0, 0, 0, 1]);
});

test('three linear-light colour models preserve neutral tones and alpha, and differ on red', () => {
  const red = [];
  for (const variant of [0, 1, 2]) {
    const pixels = new Uint8ClampedArray([255, 0, 0, 255, 170, 170, 170, 53]);
    transformPixels(pixels, variant);
    assert.deepEqual([...pixels.slice(3)], [255, 170, 170, 170, 53]);
    red.push(pixels[0]);
  }
  assert.deepEqual(red, [163, 109, 255]);
});
