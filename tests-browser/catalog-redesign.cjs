const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
const card = (page, id) => page.locator(`.path-card [data-open="${id}"]`);
const semester = (page, n) => page.locator(`.semesters [data-semester="${n}"]`);
const home = (page) => page.locator('.site-brand');
const nav = (page, label) =>
  page
    .getByRole('navigation', { name: 'Hovednavigation' })
    .getByRole('link', { name: label, exact: true });
const select = async (page, n) => {
  await semester(page, n).click();
  assert.equal(await semester(page, n).getAttribute('aria-pressed'), 'true');
};

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  try {
    const { builtins } = await import('../public/model.js');
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      reducedMotion: 'reduce',
    });
    const errors = [];
    const initialRequests = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => initialRequests.push(request.url()));
    await page.goto(base);
    await card(page, 'blodcellens-rejse').waitFor();
    assert.equal(await semester(page, 1).getAttribute('aria-pressed'), 'true');
    assert.equal(await nav(page, 'Forside').count(), 0);
    assert.equal(await page.getByRole('link', { name: /Gå på opdagelse/ }).count(), 0);
    await page.evaluate(() => {
      navigator.share = async (data) => { window.shared = data; };
    });
    const intro = await page.locator('.intro-banner').elementHandle();
    assert.equal(await page.locator('.continue-card, .path-card progress').count(), 0);
    assert.ok(
      !initialRequests.some((url) =>
        /(?:dose|medication|blood|digestion|oxygen|creatinine)-game\.js|three\.module|cover-(?:acute|dose|medication|pharmacology)/.test(
          url,
        ),
      ),
    );
    await page.keyboard.press('Tab');
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent),
      'Spring til indhold',
    );
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');

    const images = new Set();
    for (const [n, count] of [
      [1, 4],
      [2, 4],
      [3, 3],
      [4, 1],
      [5, 2],
    ]) {
      await select(page, n);
      assert.equal(await page.locator('.path-card').count(), count);
      for (const item of builtins.filter((item) => item.semester === n)) {
        const link = card(page, item.id);
        const href = await link.getAttribute('href');
        assert.equal(decodeURIComponent(href), `#/sti/${item.id}/${item.steps[0].id}`);
        const share = page.locator(`.path-card [data-share="${item.id}"]`);
        assert.equal(await share.getAttribute('aria-label'), 'Del ' + item.title);
        const before = page.url();
        await share.click();
        assert.equal(page.url(), before);
        assert.deepEqual(await page.evaluate(() => window.shared), {
          title: item.title,
          url: base + href,
        });
        const img = link.locator('xpath=ancestor::article').locator('img');
        await img.scrollIntoViewIfNeeded();
        const src = await img.evaluate(async (el) => {
          await el.decode();
          return el.currentSrc;
        });
        images.add(src.replace('-small.webp', '.webp'));
        assert.ok(await img.getAttribute('alt'));
        assert.ok((await link.getAttribute('aria-label')).includes(item.title));
      }
    }
    assert.equal(images.size, builtins.length);
    assert.ok(await intro.evaluate((node) => node.isConnected));
    await select(page, 2);
    await card(page, 'naar-kroppen-svigter').waitFor();
    await page.goBack();
    await card(page, 'semester5-akut-kritisk-e26-v1').waitFor();
    await page.goForward();
    await card(page, 'naar-kroppen-svigter').click();
    const breadcrumbs = page.getByRole('navigation', { name: 'Brødkrummesti' });
    await breadcrumbs.getByRole('link', { name: '2. semester', exact: true }).click();
    await page.waitForURL(base + '#/?semester=2');
    await page.locator('.intro-banner').waitFor();
    assert.equal(await semester(page, 2).getAttribute('aria-pressed'), 'true');
    const returnedIntro = await page.locator('.intro-banner').elementHandle();
    await select(page, 3);
    await page.getByRole('button', { name: 'Medicinregning', exact: true }).click();
    assert.equal(await page.locator('.path-card').count(), 1);
    assert.ok(await returnedIntro.evaluate((node) => node.isConnected));
    assert.match(new URL(page.url()).hash, /^#\/\?semester=3&fag=Medicinregning$/);
    await page.reload();
    await card(page, 'medicinregning').waitFor();
    assert.equal(
      await page
        .getByRole('button', { name: 'Medicinregning', exact: true })
        .getAttribute('aria-pressed'),
      'true',
    );

    await page.evaluate(() => {
      navigator.share = undefined;
      navigator.clipboard.writeText = async (url) => { window.copied = url; };
    });
    await page.locator('.path-card [data-share="medicinregning"]').click();
    await page.locator('.share-status').waitFor();
    const shared = await page.evaluate(() => window.copied);
    assert.equal(shared, base + '#/sti/medicinregning/oversigt');
    const recipient = await browser.newPage({ viewport: { width: 360, height: 800 } });
    await recipient.goto(shared);
    await recipient.locator('[data-med=element]').first().waitFor();
    assert.equal(await recipient.locator('[data-share]').count(), 0);
    await recipient.close();
    await card(page, 'medicinregning').click();
    await page.locator('[data-med=element]').first().click();
    await page.locator('#med-work').fill('Min mellemregning bevares');
    await home(page).click();
    await page
      .locator('.continue-card')
      .getByText(/0 af 49/)
      .waitFor();
    assert.equal(await semester(page, 3).getAttribute('aria-pressed'), 'true');
    await page.locator('.intro-banner').waitFor();
    await page.locator('.continue-card [data-share=medicinregning]').click();
    assert.equal(await page.evaluate(() => window.copied), shared);
    await page.locator('[data-resume=medicinregning]').click();
    assert.equal(await page.locator('#med-work').inputValue(), 'Min mellemregning bevares');
    await page.locator('#med-answer').fill('99');
    await page.locator('#med-unit').selectOption('tablets');
    await page.locator('#med-answer-form button[type=submit]').click();
    await nav(page, 'Min læring').click();
    await page.locator('.review-list').getByText('1 opgave klar til repetition').waitFor();
    assert.equal(await page.locator('.learning-list [data-share=medicinregning]').count(), 2);
    await page.evaluate(() => { window.copied = null; });
    await page.locator('.review-list [data-share=medicinregning]').click();
    assert.equal(await page.evaluate(() => window.copied), shared);
    await page.getByRole('link', { name: /Repetér 1 opgave/ }).click();
    await page.getByRole('heading', { name: 'Træn dine fejl', exact: true }).waitFor();
    await page.goBack();
    await page.locator('.my-learning').waitFor();

    await page.goto(base + '#/sti/doedelig-dosis/sagsmapper');
    await page.locator('.dose-folder button[data-dose]').first().click();
    await page.locator('.dd-dock button').click();
    await page.getByRole('button', { name: 'Noter', exact: true }).click();
    await page.getByLabel('Mine noter').fill('Min faglige note bevares');
    await page.keyboard.press('Escape');
    await page.locator('[data-dose=catalog]').click();
    await page.locator('.dd-top a').click();
    await page
      .locator('.continue-card')
      .getByText(/Igangværende efterforskning/)
      .waitFor();
    await page.locator('[data-resume=doedelig-dosis]').click();
    await page.locator('.dd-dock button').click();
    await page.getByRole('button', { name: 'Noter', exact: true }).click();
    assert.equal(await page.getByLabel('Mine noter').inputValue(), 'Min faglige note bevares');
    await page.goto(base + '#/sti/blodcellens-rejse/blood-easy');
    await page.locator('[data-blood=start]:enabled').click();
    await page.locator('[data-passage]:enabled').first().waitFor({ timeout: 30000 });
    const stage = await page.locator('[data-location]').textContent();
    await page.locator('[data-blood=exit]').click();
    await card(page, 'blodcellens-rejse').waitFor();
    assert.equal(await semester(page, 1).getAttribute('aria-pressed'), 'true');
    await card(page, 'blodcellens-rejse').click();
    await page.locator('[data-passage]:enabled').first().waitFor({ timeout: 30000 });
    assert.equal(await page.locator('[data-location]').textContent(), stage);

    await page.route(/cover-acute(?:-small)?\.webp$/, (route) => route.abort());
    await page.goto(base + '#/laeringsstier/5/Farmakologi');
    await page.waitForURL(base + '#/?semester=5&fag=Farmakologi');
    await page.locator('.intro-banner').waitFor();
    await page.waitForFunction(() =>
      document.querySelector('.path-card img')?.currentSrc.endsWith('/cover-default.svg'),
    );
    for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `overflow at ${width}px`,
      );
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addStyleTag({ content: 'html { font-size: 200%; }' });
    await page.locator('.activity-body h3').evaluateAll((headings) => {
      for (const h of headings) h.textContent = 'Sygeplejefaglighed'.repeat(19);
    });
    const geometry = await page.evaluate(() => ({
      available: innerWidth,
      width: document.documentElement.scrollWidth,
      overflowing: [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > innerWidth)
        .map((el) => el.className)
        .slice(0, 10),
    }));
    assert.ok(geometry.width <= geometry.available, JSON.stringify(geometry));
    await home(page).click();
    await page.locator('.continue-card').waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(
      await page
        .locator('.activity-art img')
        .evaluateAll((imgs) =>
          imgs.every((img) => getComputedStyle(img).transitionDuration === '0s'),
        ),
      true,
    );
    await page.evaluate(() => localStorage.setItem('learning-filters', '{"semester":5}'));
    await page.goto(base + '#/');
    await card(page, 'blodcellens-rejse').waitFor();
    assert.equal(await semester(page, 1).getAttribute('aria-pressed'), 'true');
    assert.deepEqual(errors, []);
    console.log(
      'PASS: semester, subject, history, individual cover images, fallback, medication draft and repetition, dose notes, 3D resume, 10 widths, 200% text and reduced motion',
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
