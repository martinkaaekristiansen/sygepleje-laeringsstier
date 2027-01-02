const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { seed } = require('./digestion-fixtures.cjs');
const base = process.env.APP_URL || 'http://127.0.0.1:3001/sygepleje-laeringsstier/';
const output =
  process.env.ANATOMY_OUTPUT ||
  path.resolve('docs/codex-fordoejelse/anatomi-enzymer-hcl-mikrobiota');
fs.mkdirSync(output, { recursive: true });
(async () => {
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const errors = [],
    results = [];
  try {
    for (const mobile of [false, true]) {
      const page = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
        isMobile: mobile,
        hasTouch: mobile,
      });
      page.setDefaultTimeout(120000);
      page.on('pageerror', (e) => errors.push(e.message));
      for (const [index, stage] of [
        [2, 'epiglottis'],
        [4, 'stomach'],
        [8, 'caecum'],
        [9, 'ascending'],
      ]) {
        await seed(page, base, {
          character: 'poul',
          index,
          phase: index === 4 ? 'boss' : 'route',
          mode: index === 4 ? 'boss' : 'travel',
          motion: false,
          extra: { product: index > 6 ? 'residue' : 'protein' },
        });
        const overlays = page.locator(
          '.digest-anatomy-labels, [data-anatomical-label], .digest-anatomy-leaders',
        );
        await page.locator('[data-choice]').first().waitFor();
        assert.equal(await overlays.count(), 0, 'no floating anatomy labels or leader lines');
        const explanation = await page.locator('.digest-explanation').innerText();
        assert(explanation.trim());
        assert(await page.locator('[data-body-map] svg').isVisible());
        const size = mobile ? 'mobil' : 'desktop';
        await page.screenshot({ path: path.join(output, `labels-${stage}-${size}.png`) });
        const before = JSON.parse(await page.locator('canvas').getAttribute('data-look'));
        await page.mouse.move(mobile ? 220 : 950, mobile ? 480 : 450);
        await page.mouse.down();
        await page.mouse.move(mobile ? 300 : 1100, mobile ? 510 : 490, { steps: 5 });
        await page.mouse.up();
        await page.waitForFunction(
          (yaw) => JSON.parse(document.querySelector('canvas').dataset.look).yaw !== yaw,
          before.yaw,
        );
        const camera = JSON.parse(await page.locator('canvas').getAttribute('data-camera'));
        assert(Math.abs(camera.rollDegrees) < 1e-6);
        assert(camera.up[1] > 0);
        assert.equal(await overlays.count(), 0, 'looking around must not add labels');
        results.push({ stage, size, explanation, manualLookUpright: true });
        console.log('PASS unobstructed view', stage, size);
      }
      await page.close();
    }
    assert.deepEqual(errors, []);
    fs.writeFileSync(
      path.join(output, 'label-checks.json'),
      JSON.stringify({ results, errors }, null, 2) + '\n',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
