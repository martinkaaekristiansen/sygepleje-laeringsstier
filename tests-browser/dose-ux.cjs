const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const legacy = require('../test/fixtures/dose-ux/legacy-saves.json');
const key = 'doedelig-dosis:v1:sag-001';
const url =
  (process.env.APP_URL || 'http://127.0.0.1:3001/sygepleje-laeringsstier/') +
  '#/sti/doedelig-dosis/sagsmapper';
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    p.on('pageerror', (err) => errors.push(err.message));
    p.setDefaultTimeout(6500);
    await p.goto(url);
    const open = () => p.locator('.dd-dock button').click();
    const tab = (id) => p.locator('[data-dose=tab][data-value=' + id + ']').click();
    const close = () => p.keyboard.press('Escape');
    const start = () => p.locator('[data-dose=start]').click();
    const set = (data) =>
      p.evaluate(({ key, data }) => localStorage.setItem(key, JSON.stringify(data)), { key, data });
    for (const s of Object.values(legacy)) {
      await set(s);
      await p.reload();
      await start();
      await p.locator('.dd-play,.dd-ending').waitFor();
      const saved = await p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
      for (const k of ['notes', 'links', 'hypotheses', 'report', 'status', 'uth', 'drafts'])
        assert.deepEqual(saved[k], s[k]);
      if (s.notes.length && s.status === 'active') {
        await open();
        await tab('notes');
        assert((await p.locator('textarea').inputValue()).includes(s.notes[0].content));
        await close();
      }
    }
    await set(legacy.opening);
    await p.reload();
    await start();
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [568, 320],
      [768, 1024],
      [844, 390],
      [1024, 768],
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height });
      await open();
      await tab('vitals');
      assert.equal(await p.locator('.dd-tabs button').count(), 4);
      assert.equal(await p.locator('.dd-paper table').count(), 0);
      assert.match(await p.locator('.dd-paper').innerText(), /automatisk/);
      const fit = await p.evaluate(
        () =>
          [
            ...document.querySelectorAll('.dd-tabs button,.dd-board .dd-close,.dd-dock button'),
          ].every((b) => {
            const r = b.getBoundingClientRect();
            return (
              r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1
            );
          }) && document.documentElement.scrollWidth <= innerWidth,
      );
      assert(fit, 'Clipped controls at ' + width);
      await tab('meds');
      assert.equal(await p.locator('[data-drug]').count(), 0);
      await tab('notes');
      await p.getByLabel('Mine noter').fill('Åben note <test> ' + width);
      await tab('quiz');
      await tab('notes');
      assert.equal(await p.getByLabel('Mine noter').inputValue(), 'Åben note <test> ' + width);
      await close();
      await p.click('[data-dose=next]');
      assert.equal(await p.locator('[data-dose=visit]').count(), 3);
      await close();
    }
    await p.reload();
    await start();
    await open();
    await tab('notes');
    assert.equal(await p.getByLabel('Mine noter').inputValue(), 'Åben note <test> 1920');
    await close();
    await p.click('[data-dose=next]');
    await p.click('[data-value=room]');
    await p.click('[data-dose=next]');
    await p.click('[data-value=nursing]');
    await open();
    await tab('vitals');
    assert.match(await p.locator('dialog table').innerText(), /88\/54/);
    await close();
    await p.setViewportSize({ width: 390, height: 844 });
    const fixture = (await import('../test/dose-fixture.js')).alternateCase;
    await p.evaluate(async (fixture) => {
      const script = document.querySelector('script[type=module][src]');
      const { mountDose } = await import(new URL('dose-game.js', script.src));
      const root = document.createElement('div');
      document.body.replaceChildren(root);
      fixture.images.desk.src = new URL('dose-cover.webp', script.src).href;
      mountDose(root, {
        registry: [{ id: fixture.id, title: fixture.title, load: async () => fixture }],
      });
    }, fixture);
    await start();
    await p.click('[data-dose=next]');
    await p.click('[data-value=bag]');
    assert.match(await p.locator('.dd-right').innerText(), /Mærkning/);
    assert.deepEqual(errors, []);
    console.log(
      'PASS 5 saves, 10 viewports, notes, automatic measurements, hidden medications and infusion',
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
