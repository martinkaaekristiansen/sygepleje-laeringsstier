const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
(async () => {
  const { CREATININE_LEVELS: levels, CREATININE_ID: id } = await import(
    '../public/creatinine-data.js'
  );
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(75000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    const action = (key) => page.locator('[data-cr=' + key + ']');
    const buttons = page.locator('.cr-options button');
    const card = page.locator('[data-open="' + id + '"]');
    const back = page.locator('.cr-back');
    await page.goto(base + '#/?semester=2');
    await card.tap();
    await action('start').tap();
    await buttons.first().waitFor();
    assert.equal(await page.locator('.cr-fallback').count(), 0);
    assert.equal(await page.locator('.cr-blood').getAttribute('data-stage'), 'capillaries');
    await buttons.filter({ hasText: 'Arterier' }).tap();
    await page.locator('.cr-explain').filter({ hasText: 'liv tilbage' }).waitFor();
    await buttons.filter({ hasText: 'Arterier' }).tap();
    await page.getByText('Begge liv er brugt').waitFor();
    await action('again').click();
    await buttons.filter({ hasText: 'Vener' }).tap();
    await page.locator('[data-place=veins]').waitFor();
    await back.click();
    await page.locator('[data-resume="' + id + '"]').click();
    await page.locator('[data-place=veins]').waitFor();
    await action('menu').click();
    await page.getByRole('dialog').getByText('Pause').waitFor();
    await action('cancel').click();
    for (const [index, s] of levels.easy.steps.entries()) {
      if (index < 2) continue;
      const target = buttons.filter({ hasText: s.name });
      await target.waitFor();
      assert.equal(await buttons.count(), 2);
      const box = await target.boundingBox();
      assert.ok(
        box.x >= 0 &&
          box.x + box.width <= page.viewportSize().width + 1 &&
          box.y + box.height <= page.viewportSize().height + 1,
        s.id + ' ' + JSON.stringify(box),
      );
      if (s.id === 'capsule') {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.waitForFunction(() => {
          const game = document.querySelector('.creatinine-game');
          return game.clientHeight === 800 && game.clientWidth === 1280;
        });
        await page.keyboard.press(
          (await buttons.first().innerText()).includes(s.name) ? 'ArrowLeft' : 'ArrowRight',
        );
        await page.keyboard.press('Enter');
      } else await target.tap();
      if (s.id !== 'urethra') await page.locator('[data-place=' + s.id + ']').waitFor();
      if (['renal', 'glomerulus', 'capsule', 'bladder'].includes(s.id)) {
        await page
          .locator('.cr-world[data-scene="' + s.id + '"][data-perspective=inside]')
          .waitFor();
        const nephron = page.locator('[data-nephron] [data-nephron-dot]');
        assert.equal(await nephron.count(), s.id === 'bladder' ? 0 : 1);
        if (s.id === 'renal') {
          await page.keyboard.press('a');
          await page.waitForFunction(
            () => JSON.parse(document.querySelector('.cr-world').dataset.look).yaw > 0,
          );
          await page.keyboard.press('Home');
          await page.waitForFunction(
            () => JSON.parse(document.querySelector('.cr-world').dataset.look).yaw === 0,
          );
        }
      }
    }
    await page.locator('[data-mode=won] .cr-world[data-scene=toilet]').waitFor();
    await page.locator('.cr-result h1').filter({ hasText: 'I toilettet!' }).waitFor();
    await action('next').click();
    await page.locator('[data-place=capillaries]').waitFor();
    assert.match(page.url(), /creatinine-medium$/);
    await back.click();
    await card.waitFor();
    await page.getByText('1 af 3 sværhedsgrader gennemført').first().waitFor();
    assert.deepEqual(errors, []);

    // On devices without WebGL the map takes the place of the 3D view.
    const simple = await browser.newPage({
      viewport: { width: 320, height: 568 },
      isMobile: true,
      hasTouch: true,
    });
    simple.on('pageerror', (e) => errors.push(e.message));
    await simple.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...options) {
        return type.includes('webgl') ? null : get.call(this, type, ...options);
      };
    });
    await simple.goto(base + '#/sti/' + id + '/creatinine-easy');
    await simple.locator('[data-cr=start]').tap();
    const map = simple.locator('.cr-fallback .cr-map svg');
    await map.waitFor();
    const bounds = await map.boundingBox();
    assert.ok(
      bounds.height > 120 &&
        bounds.y + bounds.height <= (await simple.locator('.cr-answers').boundingBox()).y + 1,
    );
    for (const step of levels.easy.steps.slice(1)) {
      await simple.locator('.cr-options button').filter({ hasText: step.name }).tap();
    }
    await simple.locator('[data-mode=won] .cr-result').waitFor();
    assert.deepEqual(errors, []);
    console.log(
      'Kreatininets rejse: valg, liv, pause, genoptagelse, nyre, vandladning og gennemførelse OK',
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
