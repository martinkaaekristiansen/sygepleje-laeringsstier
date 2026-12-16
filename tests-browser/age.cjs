const assert = require('node:assert/strict');
const playwright = require('playwright');
const { mkdir, writeFile } = require('node:fs/promises');
const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
const root = base + '#/sti/bag-sygdommen/';
const output = process.env.AGE_OUTPUT;
const engine = process.env.AGE_BROWSER || 'chromium';

const widths = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const link = (page, name) => page.getByRole('link', { name, exact: true });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const open = async (page, step) => {
  await page.goto(root + step);
  await page.locator('.age-game h1').waitFor();
};
const noOverflow = async (page, context) => {
  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  assert.ok(!overflows, context);
  if (await page.locator('.age-top').count()) {
    const top = await page.locator('.age-top').boundingBox();
    const card = await page.locator('.age-game > :is(article, section)').boundingBox();
    assert.ok(top.y + top.height <= card.y + 1, 'Topbjælken overlapper indholdet: ' + context);
  }
};
async function shot(page, name) {
  if (!output) return;
  await mkdir(output, { recursive: true });
  await page.locator('.age-game img').evaluateAll(async (images) => {
    await Promise.all(
      images.map((image) => {
        image.loading = 'eager';
        return image.decode();
      }),
    );
  });
  await page.screenshot({
    path: output + '/' + name + '-' + page.viewportSize().width + '.png',
    fullPage: true,
    animations: 'disabled',
  });
}
async function journey(page, questions, mobile) {
  const metrics = {};
  const name = mobile ? 'mobil' : 'desktop';
  const errors = [];
  const failures = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(base)) failures.push(response.url());
  });

  await page.goto(base);
  await page.locator('.semesters [data-semester="2"]').click();
  assert.equal(await page.locator('#explore [data-open="bag-sygdommen"]').count(), 1);
  await button(page, 'Farmakologi').click();
  assert.equal(await page.locator('#explore [data-open="bag-sygdommen"]').count(), 1);
  await button(page, 'Alle fagområder').click();
  await shot(page, 'katalog');
  await page.locator('#explore [data-open="bag-sygdommen"]').click();

  const measure = async (id) => {
    await page.locator(`.age-game[data-age-step="${id}"] h1`).waitFor();
    await noOverflow(page, id + ' ' + name);
    metrics[id] = await page.locator('.age-game').evaluate((game) => ({
      words: game.innerText.trim().split(/\s+/).length,
      controls: [...game.querySelectorAll('button,a,summary,select,input')].filter(
        (element) =>
          element.checkVisibility({ contentVisibilityAuto: true }) &&
          (!element.closest('details:not([open])') || element.matches('summary')),
      ).length,
      disabled: game.querySelectorAll(':disabled').length,
    }));
  };
  await measure('moed-aage');
  await shot(page, 'moed-aage');
  await page.getByText('Frivillige faglige noter', { exact: true }).click();
  await page.getByRole('textbox').fill('Observerede reaktioner, som vi vil drøfte.');
  await link(page, 'Start undersøgelsen').click();

  await measure('demens');
  for (const index of [1, 2, 3]) {
    const select = page.getByLabel('Demensform');
    const before = await page.locator('[data-age-feedback]').innerText();
    await select.selectOption(String(index));
    await select.evaluate((element) => {
      if (element !== document.activeElement) throw Error('Fokus tabt');
    });
    assert.notEqual(await page.locator('[data-age-feedback]').innerText(), before);
  }
  await button(page, 'Danske tal').click();
  await button(page, 'Incidens').click();
  assert.match(await page.locator('[data-age-feedback]').innerText(), /10.960/);
  await button(page, 'Risikofaktorer').click();
  await page.getByLabel('Risikofaktor').selectOption({ label: 'Hørenedsættelse' });
  assert.match(await page.locator('[data-age-feedback]').innerText(), /samtale/);
  await link(page, 'Fortsæt').click();

  await measure('hjernen');
  const slider = page.getByRole('slider');
  if (mobile) await slider.tap({ position: { x: (await slider.boundingBox()).width - 7, y: 20 } });
  else {
    await slider.focus();
    await page.keyboard.press('End');
  }
  assert.match(await slider.getAttribute('aria-valuetext'), /omfattende/);
  await shot(page, 'hjerne');
  await button(page, 'Ydre anatomi').click();
  await page.getByRole('img', { name: /Mørke streger/ }).waitFor();
  await button(page, 'Nervecellerne').click();
  await button(page, 'Ved Alzheimers').click();
  for (const [i, label] of [
    'Ophobning',
    'tau-tråde',
    'Mikroglia',
    'Færre forbindelser',
  ].entries()) {
    await page.getByLabel('Mekanisme').selectOption(String(i));
    await page.getByRole('img', { name: new RegExp(label) }).waitFor();
  }
  await shot(page, 'celler');
  await link(page, 'Fortsæt').click();

  await measure('symptomer');
  const select = page.getByLabel('Hjernens funktion');
  for (let i = 0; i < 7; i++) {
    await select.selectOption(String(i));
    const text = await page.locator('[data-age-feedback]').innerText();
    assert.ok(text.length > 200 && text.length < 500);
  }
  await shot(page, 'symptomer');
  await link(page, 'Fortsæt').click();

  await measure('medicin');
  await button(page, 'Alzheimers med donepezil').click();
  await page.locator('.age-synapse.state-2').waitFor();
  await button(page, 'Sæt animation på pause').click();
  assert.equal(
    await page
      .locator('.age-chemical')
      .first()
      .evaluate((element) => getComputedStyle(element).animationPlayState),
    'paused',
  );
  await shot(page, 'medicin');
  await link(page, 'Fortsæt').click();

  await measure('komplikationer');
  await button(page, 'Påvirket synkning').click();
  await page.getByRole('img', { name: /ned i luftrøret/ }).waitFor();
  await shot(page, 'synkning');
  await button(page, 'Andre komplikationer').click();
  await page.locator('[data-select=complication]').selectOption('2');
  await link(page, 'Fortsæt').click();

  await measure('sygepleje');
  for (const [i, label] of ['Måltidet', 'Personlig pleje', 'Svimmelhed'].entries()) {
    await button(page, label).click();
    for (let n = 0; n < 2; n++) {
      await page
        .locator('[data-option="care' + i + '"]')
        .nth(n)
        .click();
      assert.match(await page.locator('[data-age-feedback]').innerText(), /Evaluér.*Justér/s);
    }
  }
  await shot(page, 'sygepleje');
  await link(page, 'Start testen').click();

  await measure('test');
  for (const [index, q] of questions.entries()) {
    const heading = page.getByRole('heading', { name: q.prompt, exact: true });
    await heading.waitFor();
    if (index === 1) {
      await page.reload();
      await heading.waitFor();
    }
    assert.equal(await page.locator('[data-age-answer]').count(), 4);
    const choice = index === 0 ? (q.correct + 1) % 4 : q.correct;
    await button(page, q.options[choice][0]).click();
    await page.locator('[data-age-answer-feedback]').getByText(q.options[choice][1]).waitFor();
    assert.match(
      await page.locator('[data-age-answer-feedback]').innerText(),
      index === 0 ? /Ikke helt/ : /Korrekt/,
    );
    if (index === 0) {
      await shot(page, 'test');
      await page.reload();
      await page.getByRole('heading', { name: q.prompt, exact: true }).waitFor();
      await page.locator('[data-age-answer-feedback]').getByText(q.options[choice][1]).waitFor();
    }
    await button(page, index === 24 ? 'Se dit resultat' : 'Næste spørgsmål').click();
  }
  await page.getByText('24 af 25', { exact: true }).waitFor();
  await shot(page, 'resultat');
  await page.goto(base + '#/min-laering');
  await page
    .locator('[aria-labelledby="completed-title"]')
    .getByRole('heading', { name: 'Bag sygdommen – Mennesket Åge' })
    .waitFor();
  const review = page.locator('.review-list').getByRole('link', { name: /Repetér 1 opgave/ });
  await review.click();
  const q = questions[0];
  await page.getByRole('heading', { name: q.prompt, exact: true }).waitFor();
  for (const [i, [label, expected]] of q.options.entries()) {
    await button(page, label).click();
    const feedback = page.locator('[data-age-answer-feedback]');
    await feedback.getByText(expected, { exact: true }).waitFor();
    assert.match(await feedback.innerText(), i === q.correct ? /^Korrekt/ : /^Ikke helt/);
  }
  await button(page, 'Se dit resultat').click();
  await page.getByText('1 svar rettet efter første forsøg.').waitFor();
  await page.getByText('24 af 25', { exact: true }).waitFor();
  await open(page, 'moed-aage');
  await page.getByText('Frivillige faglige noter', { exact: true }).click();
  assert.equal(
    await page.getByRole('textbox').inputValue(),
    'Observerede reaktioner, som vi vil drøfte.',
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(failures, []);
  return metrics;
}

(async () => {
  const { questions } = await import('../public/age-questions.js');
  const { agePath } = await import('../public/age-catalog.js');
  const browser = await playwright[engine].launch();
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const touch = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const metrics = {
      desktop: await journey(desktop, questions, false),
      mobile: await journey(touch, questions, true),
    };
    await desktop.close();
    await touch.close();
    const layout = await browser.newPage({ reducedMotion: 'reduce' });
    for (const width of widths) {
      await layout.setViewportSize({ width, height: width < 600 ? 844 : 750 });
      for (const { id } of agePath.steps) {
        await open(layout, id);
        await noOverflow(layout, width + ' ' + id);
      }
    }
    for (const [width, height] of [
      [844, 390],
      [1024, 600],
      [1920, 1080],
    ]) {
      await layout.setViewportSize({ width, height });
      await open(layout, 'medicin');
      assert.equal(
        await layout
          .locator('.age-chemical')
          .first()
          .evaluate((el) => getComputedStyle(el).animationName),
        'none',
      );
      await noOverflow(layout, width + ' landskab');
    }
    await layout.setViewportSize({ width: 320, height: 844 });
    for (const { id } of agePath.steps) {
      await open(layout, id);
      await layout.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      await noOverflow(layout, '200 % ' + id);
    }
    if (output)
      await writeFile(output + '/maalinger.json', JSON.stringify(metrics, null, 2) + '\n');
    console.log(
      `PASS ${engine} · to hele forløb, 10 bredder, landskab, tap, tastatur, pause, reduced motion, 200 % tekst og lokal genoptagelse`,
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
