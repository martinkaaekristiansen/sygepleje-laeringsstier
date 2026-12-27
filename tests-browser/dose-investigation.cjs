const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.env.APP_URL || 'http://127.0.0.1:3001/sygepleje-laeringsstier/';
const route = '#/sti/doedelig-dosis/sagsmapper',
  key = 'doedelig-dosis:v1:sag-001';
const journeys = [
  [
    'wife',
    'daughter',
    'nursing',
    'vitals',
    'medicines',
    'lookup-digoxin',
    'administration',
    'dispensing',
    'labs',
    'targeted',
    'ecg',
  ],
  [
    'admission',
    'fluid',
    'labs',
    'medicines',
    'lookup-digoxin',
    'administration',
    'dispensing',
    'targeted',
    'nursing',
    'vitals',
    'wife',
    'ecg',
  ],
  [
    'room',
    'nursing',
    'vitals',
    'day-nurse',
    'medicines',
    'administration',
    'dispensing',
    'lookup-digoxin',
    'targeted',
    'labs',
    'wife',
    'ecg',
  ],
  [
    'room',
    'friend',
    'admission',
    'fluid',
    'heart-failure',
    'labs',
    'infection',
    'medicines',
    'bleeding',
    'wife',
    'wife-followup',
    'nursing',
    'vitals',
    'evening-nurse',
    'doctor',
    'lookup-digoxin',
    'administration',
    'dispensing',
    'targeted',
    'ecg',
  ],
];
const state = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
const action = (p, name, value) =>
  p
    .locator('[data-dose="' + name + '"]' + (value ? '[data-value="' + value + '"]' : ''))
    .first()
    .click();
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const { case001 } = await import('../public/dose-case-001.js');
    const { interviews } = await import('../public/dose-interviews.js');
    for (const [index, journey] of journeys.entries()) {
      const p = await browser.newPage({
        viewport: index % 2 ? { width: 390, height: 844 } : { width: 1280, height: 800 },
        reducedMotion: 'reduce',
      });
      const errors = [];
      p.on('pageerror', (err) => errors.push(err.message));
      p.setDefaultTimeout(6500);
      await p.goto(base + route);
      await action(p, 'start');
      await p.waitForSelector('.dd-dock');
      const playable = await p.evaluate(
        () =>
          !!document
            .createElement('video')
            .canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"'),
      );
      if (playable) {
        await p.waitForFunction(() => document.querySelector('video')?.readyState >= 2);
        await p.locator('video').evaluate(async (v) => {
          if (!v.controls || v.duration < 4) throw Error('Missing media controls');
          await v.play();
          v.pause();
          for (const t of [v.duration - 1, 1]) {
            await new Promise((resolve) => {
              v.onseeked = resolve;
              v.currentTime = t;
            });
            if (Math.abs(v.currentTime - t) > 0.2) throw Error('Seek failed');
          }
        });
      }
      for (const id of journey) {
        if (id.startsWith('lookup-')) {
          const before = await state(p);
          await p.locator('.dd-dock button').click();
          await action(p, 'tab', 'meds');
          assert.equal(await p.locator('[data-drug]').count(), 6);
          await p.locator('[data-drug="' + id + '"] > summary').click();
          await p.waitForSelector('[data-drug="' + id + '"] video[src]', { state: 'attached' });
          assert.equal((await state(p)).scene, before.scene);
          assert((await state(p)).visited.includes(id));
          await p.keyboard.press('Escape');
        } else {
          await action(p, 'next');
          await action(p, 'visit', id);
          assert.equal((await state(p)).scene, id);
          assert((await p.locator('blockquote').textContent()).includes(interviews[id][1]));
          if (id === 'vitals') {
            await p.locator('.dd-dock button').click();
            await action(p, 'tab', 'vitals');
            assert.match(await p.locator('dialog table').innerText(), /88\/54/);
            await p.keyboard.press('Escape');
          }
        }
      }
      const progress = await state(p);
      for (const id of case001.critical) assert(progress.found.includes(id), id);
      await action(p, 'archive');
      await action(p, 'preview', 'wife');
      assert.deepEqual(await state(p), progress);
      await action(p, 'return');
      await p.locator('.dd-dock button').click();
      await action(p, 'tab', 'quiz');
      await action(p, 'answer', 'apixaban');
      assert.equal((await state(p)).status, 'active');
      assert.match(await p.locator('dialog p[role=status]').innerText(), /igen/);
      for (const [i, id] of ['digoxin', 'both', '8', 'less', 'sensitivity', 'toxicity'].entries()) {
        if (i === 2) {
          await p.reload();
          await action(p, 'start');
          await p.locator('.dd-dock button').click();
          await action(p, 'tab', 'quiz');
        }
        await action(p, 'answer', id);
      }
      await p.getByRole('heading', { name: 'Sagen er løst' }).waitFor();
      const completed = await state(p);
      assert.equal(completed.status, 'complete');
      assert.equal(completed.evaluation.total, completed.evaluation.max);
      assert.match(await p.locator('.dd-ending').innerText(), /500 µg/);
      await p.reload();
      await action(p, 'start');
      await p.waitForSelector('.dd-ending');
      assert.deepEqual((await state(p)).evaluation, completed.evaluation);
      await action(p, 'reset');
      await action(p, 'confirm');
      await p.waitForSelector('.dd-dock');
      assert.deepEqual((await state(p)).visited, ['briefing']);
      assert.deepEqual(errors, []);
      console.log('PASS journey', index + 1, 'H264 playback:', playable);
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
