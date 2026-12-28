const assert = require('node:assert/strict');
const playwright = require('playwright');
const engine = process.env.VISION_BROWSER || 'chromium';
const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
const entry = base + '#/sti/hvad-ser-patienten/udforsk';
const button = (page, name) => page.locator('[data-v="' + name + '"]');
const choose = (page, id) => page.locator('.v-rail [data-condition="' + id + '"]').click();
const click = (page, name) => button(page, name).click();

async function thumbnails(page) {
  await page.waitForFunction(
    () =>
      document.querySelector('.v-rail canvas')?.getContext('2d').getImageData(80, 50, 1, 1)
        .data[3] === 255,
  );
  const frames = await page
    .locator('.v-rail canvas')
    .evaluateAll((nodes) => nodes.map((node) => node.toDataURL()));
  assert.equal(new Set(frames).size, 14, 'Each preview must render a distinct image');
}

async function controls(page) {
  await page.goto(base);
  await page.click('[data-semester="2"]');
  await page.click('[data-open="hvad-ser-patienten"]');
  await page.waitForURL(entry);
  await thumbnails(page);
  assert.equal(await page.locator('#vision-root').getAttribute('data-graphics'), 'webgl');
  await choose(page, 'amd');
  const slider = page.locator('.v-strength input');
  await slider.fill('82');
  assert.equal(await page.locator('.v-strength output').textContent(), '82 %');
  await click(page, 'compare');
  const line = page.locator('.v-split [role=slider]');
  await line.press('ArrowRight');
  assert.equal(await line.getAttribute('aria-valuenow'), '55');
  await click(page, 'hide');
  assert.ok(!(await line.isVisible()));
  await page.touchscreen.tap(155, 215);
  assert.ok(await slider.isVisible());
  await click(page, 'info');
  assert.match(
    await page.locator('dialog').innerText(),
    /Makuladegeneration.*I hverdagen.*I sygeplejen.*Kilde/s,
  );
  await page.keyboard.press('Escape');
  await choose(page, 'colour');
  assert.equal(await slider.isVisible(), false);
  for (const label of ['Protanopi', 'Tritanopi', 'Deuteranopi'])
    await page.selectOption('.vision-game select', label);
  await choose(page, 'stroke');
  await page.selectOption('.vision-game select', 'Højre side');
  await choose(page, 'aura');
  assert.equal(await button(page, 'motion').getAttribute('aria-label'), 'Start bevægelse');
  await click(page, 'motion');
  await click(page, 'motion');
  await click(page, 'list');
  await page.click('dialog [data-condition=amd]');
  assert.equal(await slider.inputValue(), '82');
  await choose(page, 'double');
  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [390, 844],
    [430, 932],
    [568, 320],
    [844, 390],
    [768, 1024],
    [912, 720],
    [1280, 720],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const problems = await page.evaluate(() => {
      const top = document.querySelector('.v-top'),
        controls = document.querySelector('.v-controls');
      const outside = [
        top,
        controls,
        ...top.querySelectorAll('button'),
        ...controls.querySelectorAll('button,select,input'),
      ]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.width &&
            (r.left < -0.1 ||
              r.top < -0.1 ||
              r.right > innerWidth + 0.1 ||
              r.bottom > innerHeight + 0.1 ||
              el.scrollWidth > el.clientWidth + 1)
          );
        })
        .map((el) => el.outerHTML.slice(0, 100));
      if (top.getBoundingClientRect().bottom >= controls.getBoundingClientRect().top)
        outside.push('no scene');
      return outside;
    });
    assert.deepEqual(problems, [], width + 'px ' + JSON.stringify(problems));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await click(page, 'scenes');
  await click(page, 'pano');
  const capture = () => page.locator('.v-view').screenshot();
  const before = await capture();
  await page.mouse.move(160, 280);
  await page.mouse.down();
  await page.mouse.move(320, 300);
  await page.mouse.up();
  await page.waitForTimeout(600);
  assert.ok(!before.equals(await capture()), 'Panorama should turn');
  await click(page, 'plus');
  await click(page, 'minus');
  await click(page, 'reset');
  await click(page, 'scenes');
  await click(page, 'room');
}

async function camera(page) {
  await page.evaluate(() => {
    const media = navigator.mediaDevices;
    const get = media.getUserMedia.bind(media);
    media.getUserMedia = async (constraints) => {
      window.requested = constraints;
      const stream = await get(constraints);
      window.track = stream.getVideoTracks()[0];
      return stream;
    };
  });
  await click(page, 'camera');
  assert.equal(await page.evaluate(() => window.requested), undefined);
  await click(page, 'startCamera');
  await page.waitForSelector('[data-v=camera][aria-pressed=true]');
  const constraints = await page.evaluate(() => window.requested);
  assert.equal(constraints.audio, false);
  assert.equal(constraints.video.facingMode.ideal, 'environment');
  await choose(page, 'cataract');
  await click(page, 'compare');
  assert.equal(await page.evaluate(() => window.track.readyState), 'live');
  // The fake camera has a moving test pattern. A stalled video or an
  // accidentally static background must not pass just because a track exists.
  const scene = page.locator('.v-view');
  await page.waitForTimeout(600);
  const frame = await scene.screenshot();
  await page.waitForTimeout(700);
  assert.ok(!frame.equals(await scene.screenshot()), 'camera pixels change across frames');
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await page.waitForSelector('[data-v=virtual][aria-pressed=true]');
  assert.equal(await page.evaluate(() => window.track.readyState), 'ended');
  await click(page, 'camera');
  await click(page, 'startCamera');
  await page.waitForSelector('[data-v=camera][aria-pressed=true]');
  await click(page, 'virtual');
  assert.equal(await page.evaluate(() => window.track.readyState), 'ended');
  await click(page, 'camera');
  await click(page, 'startCamera');
  await page.waitForSelector('[data-v=camera][aria-pressed=true]');
  await page.click('.v-heading a');
  await page.waitForSelector('#explore [data-open="hvad-ser-patienten"]');
  assert.equal(await page.evaluate(() => window.track.readyState), 'ended');
  assert.equal(await page.locator('.continue-card').count(), 0);
  // A permission request can complete after the user has left the game.
  await page.goto(entry);
  await page.evaluate(() => {
    const get = navigator.mediaDevices.getUserMedia;
    navigator.mediaDevices.getUserMedia = () =>
      new Promise((resolve) => {
        window.grant = async () => resolve(await get({ video: true }));
      });
  });
  await click(page, 'camera');
  await click(page, 'startCamera');
  await page.click('.v-heading a');
  await page.waitForSelector('#explore');
  await page.evaluate(() => window.grant());
  await page.waitForFunction(() => window.track.readyState === 'ended');
  await page.evaluate(
    () =>
      (navigator.mediaDevices.getUserMedia = async () => {
        throw new DOMException('Denied', 'NotAllowedError');
      }),
  );
  await page.goto(entry);
  await click(page, 'camera');
  await click(page, 'startCamera');
  await page
    .locator('dialog')
    .getByText(/afvist/)
    .waitFor();
  await click(page, 'close');
  assert.equal(await button(page, 'virtual').getAttribute('aria-pressed'), 'true');
}

async function xr(page) {
  // Drive real rendering through a minimal XR session. This does not emulate
  // physical optics, tracking quality, or a headset's permission prompts.
  await page.evaluate(() => {
    window.testXR = new EventTarget();
    const session = window.testXR;
    session.inputSources = [{ gamepad: { mapping: 'xr-standard', axes: [0, 0, 0, 0] } }];
    session.updateRenderState = () => {};
    session.requestReferenceSpace = async () => ({});
    session.requestAnimationFrame = (fn) => {
      window.xrRender = fn;
    };
    session.end = async () => session.dispatchEvent(new Event('end'));
    Object.defineProperty(navigator, 'xr', {
      value: {
        requestSession: async (mode) => {
          window.mode = mode;
          return session;
        },
      },
    });
    WebGL2RenderingContext.prototype.makeXRCompatible = async () => {};
    window.XRWebGLLayer = class {
      constructor(_, gl) {
        window.xrContext = gl;
        this.framebuffer = null;
      }
      getViewport(view) {
        return { width: 120, height: 120, x: view.eye === 'left' ? 0 : 120, y: 0 };
      }
    };
  });
  await thumbnails(page);
  await choose(page, 'tunnel');
  await click(page, 'vr');
  await click(page, 'startVR');
  await page.waitForFunction(() => !!window.xrRender);
  const result = await page.evaluate(async () => {
    const view = {
      projectionMatrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0],
      transform: { orientation: { x: 0, y: 0, z: 0, w: 1 } },
    };
    const draw = () => {
      window.xrRender(16, {
        getViewerPose: () => ({ views: ['left', 'right'].map((eye) => ({ ...view, eye })) }),
      });
      const gl = window.xrContext;
      const pixel = new Uint8Array(4);
      return [2, 122].map((x) => {
        gl.readPixels(x, 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        return pixel[0];
      });
    };
    const affected = draw();
    window.testXR.dispatchEvent(new Event('selectstart'));
    const normal = draw();
    window.testXR.dispatchEvent(new Event('selectend'));
    const restored = draw();
    const axes = window.testXR.inputSources[0].gamepad.axes;
    axes[2] = 1;
    draw();
    draw();
    axes[2] = 0;
    draw();
    axes[3] = -1;
    draw();
    await window.testXR.end();
    return { affected, normal, restored, mode: window.mode };
  });
  assert.equal(result.mode, 'immersive-vr');
  assert.equal(await button(page, 'list').textContent(), 'Dobbeltsyn');
  assert.equal(await page.locator('.v-strength input').inputValue(), '60');
  assert.deepEqual(result.affected, result.restored);
  assert.ok(
    result.normal.every((n, i) => n > result.affected[i]),
    JSON.stringify(result),
  );
}

async function fallback(page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args);
    };
    Object.defineProperty(navigator, 'mediaDevices', { value: undefined });
  });
  await page.goto('about:blank');
  await page.goto(entry);
  await thumbnails(page);
  assert.equal(await page.locator('#vision-root').getAttribute('data-graphics'), 'canvas');
  await click(page, 'camera');
  await page.locator('dialog').getByText(/HTTPS/).waitFor();
  await click(page, 'close');
  await click(page, 'vr');
  await click(page, 'pano');
  await choose(page, 'floaters');
  await click(page, 'help');
  assert.match(await page.locator('dialog').innerText(), /2D-grafik/);
}

(async () => {
  const browser = await playwright[engine].launch({
    args:
      engine === 'chromium'
        ? [
            '--enable-unsafe-swiftshader',
            '--use-fake-device-for-media-stream',
            '--use-fake-ui-for-media-stream',
          ]
        : [],
  });
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    });
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await controls(page);
    if (engine === 'chromium') {
      await camera(page);
      await xr(page);
    }
    await fallback(page);
    assert.deepEqual(errors, []);
    console.log(
      'PASS',
      engine,
      'vision controls, framing, effects, motion and fallback',
      engine === 'chromium' ? 'including synthetic camera and XR' : '',
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
