const assert = require('node:assert/strict');
const { chromium } = require('playwright');

// Exercise Three's real WebXRManager, stereo cameras, overlay, ray selection,
// frame ownership and session teardown. Only the device/browser API is fake.
function virtualHeadset() {
  const identity = (x = 0) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 0, 0, 1]);
  const view = (eye, x) => ({
    eye,
    transform: { matrix: identity(x) },
    projectionMatrix: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1.0001, -1, 0, 0, -0.02, 0]),
  });
  const pose = {
    views: [view('left', -0.032), view('right', 0.032)],
    transform: { position: { x: 0, y: 0, z: 0 }, orientation: { x: 0, y: 0, z: 0, w: 1 } },
  };
  window.XRWebGLBinding = class {};
  window.XRWebGLLayer = class {
    framebufferWidth = 960;
    framebufferHeight = 480;
    framebuffer = null;
    getViewport({ eye }) {
      window.eyes[eye]++;
      return { x: eye === 'left' ? 0 : 480, y: 0, width: 480, height: 480 };
    }
  };
  WebGL2RenderingContext.prototype.makeXRCompatible = async () => {};
  const source = { targetRayMode: 'tracked-pointer', targetRaySpace: {} };
  const frame = { getViewerPose: () => pose, getPose: () => pose };
  class Session extends EventTarget {
    inputSources = [source];
    renderState = {};
    environmentBlendMode = 'opaque';
    requestReferenceSpace = async () => ({});
    updateRenderState(value) {
      Object.assign(this.renderState, value);
    }
    requestAnimationFrame(fn) {
      return requestAnimationFrame((t) => fn(t, frame));
    }
    cancelAnimationFrame(id) {
      cancelAnimationFrame(id);
    }
    async end() {
      this.dispatchEvent(new Event('end'));
    }
  }
  window.selectAt = (x, y) => {
    const dx = (x - 0.5) * 2.35,
      dy = (0.5 - y) * 2.35 * 0.75,
      d = Math.hypot(dx, dy, 1.5);
    const w = 1.5 + d,
      l = Math.hypot(dx, dy, w);
    const transform = {
      position: { x: 0, y: 0, z: 0 },
      orientation: { x: dy / l, y: -dx / l, z: 0, w: w / l },
    };
    const event = Object.assign(new Event('select'), {
      inputSource: source,
      frame: { getPose: () => ({ transform }) },
    });
    window.session.dispatchEvent(event);
  };
  const xr = Object.assign(new EventTarget(), {
    isSessionSupported: async (type) => type === 'immersive-vr',
    async requestSession(type) {
      if (window.deny) throw Error('Permission denied');
      if (type !== 'immersive-vr') throw Error(type);
      window.eyes = { left: 0, right: 0 };
      return (window.session = new Session());
    },
  });
  Object.defineProperty(navigator, 'xr', { value: xr });
}
(async () => {
  const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
  const b = await chromium.launch({
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  });
  try {
    for (const [game, route, choice] of [
      ['cr', 'kreatininets-rejse/creatinine-easy', 'Vener'],
      ['blood', 'blodcellens-rejse/blood-easy', 'Arterier'],
      ['oxygen', 'iltens-rejse/oxygen-easy', 'Næsehulen'],
      ['digest', 'fordoejelsens-vilde-rejse/digestion-stanley', 'Cavitas oris'],
    ]) {
      const p = await b.newPage({
        viewport: { width: 960, height: 680 },
        hasTouch: true,
        reducedMotion: 'reduce',
      });
      p.setDefaultTimeout(75000);
      const errors = [];
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e.message);
      });
      await p.addInitScript(virtualHeadset);
      await p.goto(base + '#/sti/' + route);
      await p.locator('[data-' + game + '=start]:enabled').click();
      const buttons = p.locator('.cr-options button');
      await buttons.first().waitFor();
      const look = () => JSON.parse(document.querySelector('canvas').dataset.look || '{}');
      await p.mouse.move(480, 350);
      await p.mouse.down();
      await p.mouse.move(601, 368, { steps: 4 });
      await p.waitForFunction(
        () =>
          Math.abs(JSON.parse(document.querySelector('canvas').dataset.look || '{}').yaw) > 0.04,
      );
      await p.mouse.up();
      await p.keyboard.press('Home');
      await p.waitForFunction(
        () => JSON.parse(document.querySelector('canvas').dataset.look || '{}').yaw === 0,
      );
      assert.equal((await p.evaluate(look)).pitch, 0);
      await p.setViewportSize({ width: 390, height: 844 });
      const device = await p.context().newCDPSession(p);
      const touch = (type, touchPoints) =>
        device.send('Input.dispatchTouchEvent', { type, touchPoints });
      await touch('touchStart', [{ x: 181, y: 385 }]);
      await touch('touchMove', [{ x: 274, y: 410 }]);
      await p.waitForFunction(
        () =>
          Math.abs(JSON.parse(document.querySelector('canvas').dataset.look || '{}').yaw) > 0.04,
      );
      await touch('touchEnd', []);
      // A software renderer may take more than the double-tap window
      // between frames. Set the real input times independently of frame rate.
      const start = Date.now() / 1000;
      for (const dt of [0, 0.16]) {
        await device.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: 188, y: 401 }],
          timestamp: start + dt,
        });
        await device.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
          timestamp: start + dt + 0.045,
        });
      }
      await p.waitForFunction(
        () => JSON.parse(document.querySelector('canvas').dataset.look || '{}').yaw === 0,
      );
      assert.equal(await buttons.count(), 2);
      await device.detach();
      const vr = p.locator('[data-xr]');
      if (game === 'cr') {
        await p.evaluate(() => (window.deny = true));
        await vr.click();
        await p.locator('.journey-notice').waitFor();
        await p.evaluate(() => {
          window.deny = false;
        });
      }
      await vr.click();
      await p.waitForFunction(
        () => document.querySelector('[data-vr=active]') && eyes.left >= 3 && eyes.right >= 3,
      );
      const index = (await buttons.allTextContents()).findIndex((n) => n.includes(choice));
      assert.ok(index >= 0);
      await p.evaluate((i) => window.selectAt(i ? 0.72 : 0.28, 0.88), index);
      await p.waitForFunction(
        (name) =>
          ![...document.querySelectorAll('.cr-options button')].some((b) =>
            b.textContent.includes(name),
          ),
        choice,
      );
      await p.evaluate(() => window.selectAt(0.856, 0.09));
      await p.waitForFunction(() => !document.querySelector('[data-vr=active]'));
      assert.deepEqual(errors, []);
      console.log('PASS', game, 'mouse and touch look, reset, stereo, controller answer and exit');
      await p.close();
    }
    // The exploratory route has no answers, score or final state. Exercise
    // both the in-headset comparison panel and a change of organ system.
    {
      const p = await b.newPage({ viewport: { width: 720, height: 540 }, reducedMotion: 'reduce' });
      p.setDefaultTimeout(75000);
      const errors = [];
      p.on('pageerror', (err) => errors.push(err.message));
      await p.addInitScript(virtualHeadset);
      await p.goto(base + '#/sti/kroppen-indefra/udforsk');
      await p.click('[data-start]');
      await p.click('[data-xr]');
      await p.waitForFunction(
        () => document.querySelector('[data-vr=active]') && eyes.left >= 2 && eyes.right >= 2,
      );
      async function select(x, y) {
        await p.evaluate(([a, b]) => window.selectAt(a, b), [x, y]);
        await p.waitForTimeout(170);
        await p.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            ),
        );
      }
      await select(0.5, 0.8);
      await p.locator('[data-mode=iron].atlas').waitFor();
      await select(0.73, 0.92);
      await p.locator('[data-place=ra]').waitFor();
      await select(0.27, 0.92);
      await p.locator('[data-place=svc]').waitFor();
      await select(0.15, 0.06);
      await select(0.27, 0.41);
      await p.locator('[data-place=glomerulus]').waitFor();
      await select(0.86, 0.06);
      await p.waitForFunction(() => !document.querySelector('[data-vr=active]'));
      assert.deepEqual(errors, []);
      console.log('PASS Kroppen indefra: stereo, pathology, both directions, new route, exit');
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
