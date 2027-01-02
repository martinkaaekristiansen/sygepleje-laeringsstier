const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.env.APP_URL || 'http://127.0.0.1:3001/sygepleje-laeringsstier/';
(async () => {
  const { pharmacologyPath: path } = await import('../public/pharmacology.js');
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 812 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base);
    await page.locator('#catalog-title').waitFor();
    await page.locator('[data-semester="3"]').click();
    await page.locator(`.path-card [data-open="${path.id}"]`).click();
    await page.locator('#lesson-heading').waitFor();
    const q = path.steps[0].questions[0];
    await page.locator(`[data-answer="0:${(q.correct + 1) % q.a.length}"]`).click();
    await page.locator('#feedback-0').waitFor();
    await page.locator('.step-navigation summary').click();
    await page.locator('[data-step="1"]').click();
    await page.waitForFunction(
      (title) => document.querySelector('#lesson-heading')?.textContent === title,
      path.steps[1].title,
    );
    await page.locator('[data-action="home"]').click();
    const myLearning = page.getByRole('link', { name: 'Min læring', exact: true });
    const catalog = page.locator('.site-brand');
    await page.locator('.continue-card').waitFor();
    assert.equal(await page.locator('.resume-context').textContent(), path.steps[1].title.replace(/^\d+\.\s*/, ''));
    await page.locator('[data-resume]').focus();
    await page.keyboard.press('Enter');
    await page.locator('#lesson-heading').waitFor();
    assert.equal(await page.locator('#lesson-heading').textContent(), path.steps[1].title);
    await myLearning.focus();
    await page.keyboard.press('Enter');
    await page.locator('.review-list').waitFor();
    await page.locator('.review-list a').click();
    await page.locator('#lesson-heading').waitFor();
    assert.equal(await page.locator('#lesson-heading').textContent(), path.steps[0].title);
    await page.locator(`[data-answer="0:${q.correct}"]`).click();
    await page.locator('.answer-correct').waitFor();
    await page.locator('[data-action="home"]').click();
    await myLearning.click();
    await page.locator('.my-learning').waitFor();
    assert.equal(await page.locator('.review-list').count(), 0);
    await catalog.click();
    await page.locator('.semesters [data-semester="6"]').click();
    const available = await page.locator('.available-semesters button').evaluateAll(
      (buttons) => buttons.map((button) => Number(button.dataset.semester)),
    );
    assert.deepEqual(available, [1, 2, 3, 4, 5]);
    await page.locator('.available-semesters [data-semester="5"]').click();
    const { semester5Path } = await import('../public/semester5.js');
    const { roomPath } = await import('../public/stue13-catalog.js');
    assert.deepEqual(
      (await page.locator('.path-card .activity-body h3').allTextContents()).sort(),
      [semester5Path.title, roomPath.title].sort(),
    );
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(
      await page
        .locator(
          '.content-status, .beta, .tip, .bottom-banner, .assessment-summary, [data-action="backup"], #restore-file',
        )
        .count(),
      0,
    );
    assert.equal(await page.getByRole('link', { name: 'Udforsk', exact: true }).count(), 0);
    await page.reload();
    await page.locator('#catalog-title').waitFor();
    assert.equal(await page.locator('[data-semester="5"]').getAttribute('aria-pressed'), 'true');
    await page.screenshot({ path: '/tmp/review-mobile.png', fullPage: true });
    await page.goto(base + '#/sti/find-vej-kredsloeb/circulation-context/hard');
    await page.locator('[data-level]').waitFor();
    assert.equal(await page.locator('[data-level]').inputValue(), 'hard');
    await page.reload();
    await page.locator('[data-level]').waitFor();
    assert.equal(await page.locator('[data-level]').inputValue(), 'hard');
    await page.locator('[data-level]').selectOption('easy');
    await page.reload();
    await page.locator('[data-level]').waitFor();
    assert.equal(await page.locator('[data-level]').inputValue(), 'easy');
    const fallback = await browser.newPage();
    await fallback.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' ? null : get.call(this, type, ...args);
      };
    });
    await fallback.goto(base + '#/sti/blodcellens-rejse/blood-easy');
    await fallback.getByRole('link', { name: 'Øv kredsløbet uden 3D' }).click();
    await fallback.locator('[data-level]').waitFor();
    assert.equal(await fallback.locator('[data-level]').inputValue(), 'easy');
    assert.deepEqual(errors, []);
    console.log(
      'PASS: continue versus repetition, corrected answers, difficulty deep links, empty semesters, 320px layout and no-WebGL alternative',
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
