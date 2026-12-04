const { chromium } = require('playwright');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
const base = process.env.APP_URL || 'http://127.0.0.1:3001/sygepleje-laeringsstier/',
  key = 'medicinregning:v1',
  route = '#/sti/medicinregning/oversigt';
const output = process.env.MEDICATION_OUTPUT || 'artifacts/medication',
  screens = process.env.MEDICATION_SCREENSHOTS === '1';
const read = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
async function action(p, name, value) {
  if (
    name === 'question' &&
    (await p.locator(`[data-med="question"][data-value="${value}"]`).count()) === 0
  ) {
    const current = (await read(p)).last.question;
    assert.equal(current.slice(0, -3), value.slice(0, -3), 'same opgavesæt');
    const delta = Number(value.slice(-2)) - Number(current.slice(-2));
    for (let i = 0; i < Math.abs(delta); i++)
      await p.locator(`[data-med="${delta > 0 ? 'next' : 'previous'}"]`).click();
    return;
  }
  const target = p
    .locator(
      `[data-med="${name}"]${name === 'help' && value === undefined ? '[aria-expanded="false"]' : value === undefined ? '' : `[data-value="${value}"]`}`,
    )
    .first();
  if (!(await target.isVisible()))
    await target.evaluate((el) => {
      for (let a = el.parentElement; a; a = a.parentElement)
        if (a.tagName === 'DETAILS') a.open = true;
    });
  await target.click();
}
async function shot(p, name) {
  if (screens) {
    await p.evaluate(() => document.fonts.ready);
    const y = await p.evaluate(() => {
      const previous = scrollY;
      scrollTo(0, 0);
      return previous;
    });
    await p.screenshot({
      path: path.join(output, name + '-' + p.viewportSize().width + '.png'),
      fullPage: true,
    });
    await p.evaluate((previous) => scrollTo(0, previous), y);
  }
}
(async () => {
  fs.mkdirSync(output, { recursive: true });
  const { medicationBank: bank } = await import(
    pathToFileURL(path.resolve('public/medication-bank.js'))
  );
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const results = [];
  try {
    for (const mobile of [false, true]) {
      const context = await browser.newContext({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
        hasTouch: mobile,
        isMobile: mobile,
        reducedMotion: 'reduce',
      });
      const p = await context.newPage();
      p.setDefaultTimeout(15000);
      const errors = [],
        failed = [],
        external = [],
        requested = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('response', (r) => {
        if (r.status() >= 400) failed.push(r.url());
      });
      p.on('request', (r) => {
        requested.push(r.url());
        if (!r.url().startsWith(new URL(base).origin)) external.push(r.url());
      });
      p.on('dialog', (d) => d.accept());
      await p.goto(base);
      await p.locator('.continue-section').waitFor();
      assert(
        !requested.some((url) => /medication-bank\.js/.test(url)),
        'bank remains lazy on home',
      );
      const dose = JSON.stringify(
        JSON.parse(fs.readFileSync('test/fixtures/dose-ux/legacy-saves.json')).rich,
      );
      await p.evaluate(
        ({ dose }) => {
          localStorage.setItem('doedelig-dosis:v1:sag-001', dose);
          localStorage.setItem('medication-unrelated-sentinel', 'bevar');
        },
        { dose },
      );
      await p.locator('[data-semester="3"]').click();
      await p.locator('[data-subject="Medicinregning"]').click();
      await p.locator('[data-open=medicinregning]').click();
      await p.locator('.med-elements').waitFor();
      assert.equal(await p.locator('.med-element').count(), 8);
      assert.equal(await p.locator('summary').filter({ hasText: 'Om træningen' }).count(), 0);
      assert.equal(
        await p.locator('summary').filter({ hasText: 'Nulstilling af opgaver' }).count(),
        1,
      );
      assert.equal(await p.locator('[data-med=export]').count(), 0);

      assert.equal(await p.locator('[data-med=element]').count(), 7);
      assert(
        !requested.some((url) => /\/(?:blood-game|digestion-game|oxygen-game)\.js/.test(url)),
        'unrelated renderers not loaded',
      );
      assert.equal(await p.locator('link[href*="blood-game.css"]').count(), 0);
      await shot(p, '01-elementoversigt');
      // The exam-like element is accessible before all others.
      await action(p, 'element', 'e07');
      await p.locator('#med-answer').waitFor();
      const q = bank.questions.find((q) => q.elementId === 'e07' && q.number === 1);
      assert.equal((await read(p)).last.question, q.id);
      assert.equal(await p.locator('#med-unit').inputValue(), '');
      assert.equal(
        await p.locator('#med-number-help, #med-attempt-history, .med-navigation details').count(),
        0,
      );
      assert(
        !/Din regneopgave|Skriv tal uden tusindtalsseparator|Både komma og punktum kan bruges som decimaltegn|\bElement\b/i.test(
          await p.locator('.medication-training').innerText(),
        ),
      );
      assert.equal(
        await p.locator('[data-med=overview]').first().innerText(),
        'Tilbage til opgavesæt',
      );
      const typography = await p.locator('#med-hints h2').evaluate((el) => {
        const a = getComputedStyle(el),
          b = getComputedStyle(document.querySelector('label[for="med-work"]'));
        return ['fontFamily', 'fontSize', 'fontWeight'].every((k) => a[k] === b[k]);
      });
      assert(typography, 'help heading matches scratch label');

      const optionCount = await p.locator('#med-unit option').count();
      assert.equal(optionCount, bank.units.length + 1);
      await p.locator('.med-check').click();
      assert.equal((await read(p)).questions[q.id].attempts.length, 0);
      assert.equal(Object.keys((await read(p)).errors).length, 0);
      // Three independent hint boxes are always available, including level3 first.
      assert.equal(await p.locator('[data-med=help]').count(), 3);
      await action(p, 'question', bank.elements[6].questionIds[1]);
      await action(p, 'help', '3');
      assert.equal((await read(p)).questions[bank.elements[6].questionIds[1]].draft.help, 3);
      assert.equal(await p.locator('[data-hint]:has([aria-expanded="true"])').count(), 1);
      await action(p, 'help', '3');
      assert.equal(await p.locator('[data-hint]:has([aria-expanded="true"])').count(), 0);
      // Calculator uses no help, submits no answer and never replaces written work.
      await p.locator('#med-work').fill('Bevar mine egne mellemregninger');
      await action(p, 'calc-toggle');
      assert(
        !/Regneudtryk|Brug komma eller punktum/.test(
          await p.locator('.med-calculator').innerText(),
        ),
      );
      await p.locator('#med-calc-expression').fill('(7,5 / 10) + 1');
      await p.locator('#med-calc-expression').press('Enter');
      assert.match(await p.locator('#med-calc-result').innerText(), /1,75/);
      assert.equal((await read(p)).questions[bank.elements[6].questionIds[1]].attempts.length, 0);
      assert.equal(await p.locator('#med-answer').inputValue(), '');
      await p.reload();
      await p.locator('#med-calc-expression').waitFor();
      assert.equal(await p.locator('#med-calc-expression').inputValue(), '(7,5 / 10) + 1');
      assert.match(await p.locator('#med-calc-result').innerText(), /1,75/);
      assert.equal(await p.locator('#med-work').inputValue(), 'Bevar mine egne mellemregninger');
      await action(p, 'calc-key', 'C');
      for (const token of ['7', ',', '5', '÷', '1', '0', '=']) await action(p, 'calc-key', token);
      assert.match(await p.locator('#med-calc-result').innerText(), /0,75/);
      await p.locator('#med-calc-expression').fill('1/0');
      await p.locator('#med-calc-expression').press('Enter');
      assert.match(await p.locator('#med-calc-result').innerText(), /nul/);
      await action(p, 'calc-key', 'C');
      await shot(p, '09-lommeregner');
      await action(p, 'calc-toggle');
      assert.equal(await p.locator('#med-calc-panel').isVisible(), false);
      await action(p, 'question', q.id);
      await p.locator('#med-work').fill('Dosis / styrke × dage = min beregning ≤ 7.');
      await p.locator('#med-answer').fill('15');
      await p.locator('#med-unit').selectOption('tablets');
      await action(p, 'help');
      assert.equal(await p.locator('[data-hint]:has([aria-expanded="true"])').count(), 1);

      assert.match(await p.locator('#med-hint-toggle-1').innerText(), /Relevante tal/);
      assert.match(await p.locator('#med-hint-toggle-2').innerText(), /Formlen/);
      assert.equal(await p.locator('#med-hint-content-1 math').count(), 0);
      assert.equal(await p.locator('#med-hint-content-1 .med-variables').count(), 1);
      assert(
        (await p.locator('#med-stem .med-variable-label').count()) > 0,
        'givens are marked with help1',
      );
      await shot(p, '02-klinisk-tal');
      let work = await p.locator('#med-work').inputValue();
      await p.locator('.med-check').click();
      assert.equal((await read(p)).questions[q.id].draft.help, 2);
      assert((await p.locator('#med-hint-content-2 math').count()) > 0, 'help2 contains formula');
      assert(await p.locator('#med-hint-content-1').isVisible(), 'givens remain open');

      assert.match(await p.locator('#med-feedback').innerText(), /Din enhed er korrekt/);
      assert.equal(await p.locator('[data-hint]:has([aria-expanded="true"])').count(), 2);
      assert((await p.locator('.med-variable-label').count()) > 0);
      await p.locator('#med-simple').check();
      assert.equal(await p.locator('#med-work').inputValue(), work);
      assert.equal(await p.locator('#med-answer').inputValue(), '15');
      assert.equal(await p.locator('#med-unit').inputValue(), 'tablets');
      assert.equal(await p.locator('[data-hint]:has([aria-expanded="true"])').count(), 2);
      assert(!/digoxin/i.test(await p.locator('#med-stem').innerText()));
      await shot(p, '03-forenklet-markeret');
      await p.locator('#med-answer').fill('14');
      await p.locator('#med-unit').selectOption('mg');
      await p.locator('.med-check').click();
      assert.match(await p.locator('#med-feedback').innerText(), /Din beregning er korrekt/);
      assert.equal(await p.locator('[data-hint]:has([aria-expanded="true"])').count(), 3);
      await shot(p, '04-tre-hjaelpeniveauer');
      await p.locator('#med-answer').fill('15');
      await p.locator('.med-check').click();
      assert.match(await p.locator('#med-feedback').innerText(), /Kontrollér både/);
      await p.locator('#med-answer').fill('14,000');
      await p.locator('#med-unit').selectOption('tablets');
      await p.locator('.med-check').click();
      assert.match(await p.locator('#med-feedback').innerText(), /Korrekt besvaret/);
      assert.equal(Object.keys((await read(p)).errors).length, 1);
      assert.equal((await read(p)).errors[q.id].status, 'active');
      assert.equal(await p.evaluate(() => window.injected), undefined);
      // Selection/caret and input nodes survive autosave; reload/navigation preserve all draft fields.
      await p.locator('#med-work').focus();
      await p.locator('#med-work').evaluate((el) => {
        el.selectionStart = 3;
        el.selectionEnd = 8;
        el.probe = 77;
      });
      await p.locator('#med-work').press('End');
      await p.locator('#med-work').pressSequentially(' + 1');
      work = await p.locator('#med-work').inputValue();
      assert.equal(
        await p.locator('#med-work').evaluate((el) => el === document.activeElement),
        true,
      );
      assert.equal(await p.locator('#med-work').evaluate((el) => el.probe), 77);
      await action(p, 'next');
      assert.equal(await p.locator('#med-simple').isChecked(), false);
      await action(p, 'previous');
      assert.equal(await p.locator('#med-work').inputValue(), work);
      assert.equal(await p.locator('#med-simple').isChecked(), true);
      await p.reload();
      await p.locator('#med-work').waitFor();
      assert.equal(await p.locator('#med-work').inputValue(), work);
      assert.equal(await p.locator('[data-hint]:has([aria-expanded="true"])').count(), 3);
      await action(p, 'overview');
      await action(p, 'review');
      assert.equal(await p.locator('.med-review-list article').count(), 1);
      await shot(p, '05-fejlopsamling');
      await action(p, 'repeat', q.id);
      assert.equal(await p.locator('#med-answer').inputValue(), '');
      assert.equal(await p.locator('#med-unit').inputValue(), '');
      assert.equal(await p.locator('#med-work').inputValue(), '');
      assert.equal(await p.locator('[data-hint]:has([aria-expanded="true"])').count(), 0);
      await action(p, 'help');
      await p.locator('#med-answer').fill('14');
      await p.locator('#med-unit').selectOption('tablets');
      await p.locator('.med-check').click();
      assert.equal((await read(p)).errors[q.id].status, 'active');
      await action(p, 'review');
      await action(p, 'repeat', q.id);
      await p.locator('#med-work').fill('Ny selvstændig beregning');
      await p.reload();
      await p.locator('#med-work').waitFor();
      assert.equal(await p.locator('#med-work').inputValue(), 'Ny selvstændig beregning');
      await p.locator('#med-answer').fill('14');
      await p.locator('#med-unit').selectOption('tablets');
      await p.locator('.med-check').click();
      assert.equal((await read(p)).errors[q.id].status, 'mastered');
      await shot(p, '06-mestret-repetition');
      assert.equal((await read(p)).questions[q.id].draft.work, work);
      // Reactivation never creates a duplicate error entry.
      await action(p, 'element', 'e07');
      await p.locator('#med-answer').fill('13');
      await p.locator('.med-check').click();
      assert.equal((await read(p)).errors[q.id].status, 'active');
      assert.equal(Object.keys((await read(p)).errors).length, 1);
      // All49 current questions are submitted in the real UI on both devices.
      for (const element of bank.elements) {
        await action(p, 'overview');
        await action(p, 'element', element.id);
        for (const id of element.questionIds) {
          if ((await read(p)).last.question !== id) await action(p, 'question', id);
          const question = bank.questions.find((q) => q.id === id);
          if (id === 'medicinregning-e01-q03') {
            await action(p, 'help', '2');
            assert.equal(
              await p.locator('#med-hint-content-2 msub').filter({ hasText: 'Vt' }).count(),
              1,
            );
            await shot(p, '10-tilsat-volumen');
            await action(p, 'help', '2');
          }

          assert.equal(await p.locator('#med-unit option').count(), optionCount);
          await p
            .locator('#med-work')
            .fill('Formel og selvstændige mellemregninger ' + question.number);
          await p.locator('#med-answer').fill(question.expected.value.replace('.', ','));
          await p.locator('#med-unit').selectOption(question.expected.unit);
          await p.locator('.med-check').click();
          assert.match(await p.locator('#med-feedback').innerText(), /Korrekt besvaret/);
          assert(
            await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            'question overflow ' + id,
          );
        }
        await action(p, 'summary', element.id);
        assert.match(await p.locator('.med-status').innerText(), /Gennemført/);
        await shot(p, '07-opsummering-element-' + element.number);
      }
      const all = await read(p);
      assert(
        bank.questions.every((q) => {
          const a = all.questions[q.id].attempts.at(-1);
          return a.numericCorrect && a.unitCorrect;
        }),
      );
      assert.equal(
        all.errors[q.id].status,
        'active',
        'ordinary correction keeps prior error queued',
      );
      // Double-clicks count once; invalid numeric input does not change attempts.
      await action(p, 'overview');
      await action(p, 'element', 'e01');
      const firstId = bank.elements[0].questionIds[0];
      if ((await read(p)).last.question !== firstId) await action(p, 'question', firstId);
      await p.locator('#med-work').fill('<img src=x onerror="window.injected=1">');
      await p.reload();
      await p.locator('#med-work').waitFor();
      assert.equal(
        await p.locator('#med-work').inputValue(),
        '<img src=x onerror="window.injected=1">',
      );
      assert.equal(await p.evaluate(() => window.injected), undefined);
      await p.locator('#med-answer').fill('3');
      const before = (await read(p)).questions[firstId].attempts.length;
      await p.locator('.med-check').dblclick();
      assert.equal((await read(p)).questions[firstId].attempts.length, before + 1);
      await p.locator('#med-answer').fill('1e3');
      await p.locator('.med-check').click();
      assert.equal((await read(p)).questions[firstId].attempts.length, before + 1);
      await p.locator('#med-answer').fill('2');
      await p.locator('.med-check').click();
      await action(p, 'question', bank.elements[0].questionIds[6]);
      await action(p, 'summary', 'e01');
      await action(p, 'reset-element', 'e01');
      assert.equal((await read(p)).questions[firstId].attempts.length, 0);
      assert((await read(p)).questions[bank.elements[1].questionIds[0]].attempts.length > 0);
      await action(p, 'overview');
      await p.locator('summary').filter({ hasText: 'Nulstilling af opgaver' }).click();
      await action(p, 'reset-review');
      assert.equal(Object.keys((await read(p)).errors).length, 0);
      assert((await read(p)).questions[q.id].attempts.length > 0);
      await p.locator('summary').filter({ hasText: 'Nulstilling af opgaver' }).click();
      await action(p, 'reset-all');
      assert.equal((await read(p)).questions[q.id].attempts.length, 0);
      assert.equal(await p.evaluate(() => localStorage.getItem('doedelig-dosis:v1:sag-001')), dose);
      assert.equal(
        await p.evaluate(() => localStorage.getItem('medication-unrelated-sentinel')),
        'bevar',
      );
      if (!mobile) {
        await action(p, 'element', 'e07');
        await action(p, 'question', bank.elements[6].questionIds[6]);
        for (let h = 0; h < 3; h++) await action(p, 'help');
        for (const [width, height] of [
          [320, 568],
          [375, 667],
          [390, 844],
          [430, 932],
          [568, 320],
          [844, 390],
          [768, 1024],
          [1024, 768],
          [1280, 800],
          [1920, 1080],
        ]) {
          await p.setViewportSize({ width, height });
          assert(
            await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            'viewport overflow ' + width,
          );
          const box = await p.locator('#med-answer').boundingBox(),
            unit = await p.locator('#med-unit').boundingBox();
          assert(box.width >= 90 && unit.width >= 100);
          const heads = await p.locator('.med-hint-toggle').evaluateAll((nodes) =>
            nodes.map((el) => {
              const b = el.getBoundingClientRect();
              return { x: b.x, y: b.y, width: b.width };
            }),
          );
          assert(heads[0].x < heads[1].x && heads[1].x < heads[2].x);
          assert(
            heads.every((h) => Math.abs(h.y - heads[0].y) < 2),
            'hint headings stay horizontal',
          );
          const answerBox = await p.locator('#med-answer').boundingBox(),
            unitBox = await p.locator('#med-unit').boundingBox();
          assert(
            Math.abs(answerBox.width - unitBox.width) < 1 &&
              Math.abs(answerBox.height - unitBox.height) < 1 &&
              Math.abs(answerBox.y - unitBox.y) < 1,
            'equal answer and unit fields ' + width,
          );
          if (width > 700) {
            await p.locator('#med-calc-toggle').scrollIntoViewIfNeeded();
            const before = await p.evaluate(() =>
              ['#med-work', '#med-answer', '#med-unit', '.med-check', '.med-navigation'].map(
                (s) => {
                  const b = document.querySelector(s).getBoundingClientRect();
                  return [b.x, b.y + scrollY, b.width, b.height];
                },
              ),
            );
            const workBox = await p.locator('#med-work').boundingBox(),
              calcBox = await p.locator('.med-calculator').boundingBox();
            assert(
              Math.abs(workBox.y - calcBox.y) < 1,
              'calculator aligned to scratch box ' + width,
            );
            await action(p, 'calc-toggle');
            const after = await p.evaluate(() =>
              ['#med-work', '#med-answer', '#med-unit', '.med-check', '.med-navigation'].map(
                (s) => {
                  const b = document.querySelector(s).getBoundingClientRect();
                  return [b.x, b.y + scrollY, b.width, b.height];
                },
              ),
            );
            assert.deepEqual(after, before, 'calculator must not move any other content ' + width);
            const panel = await p.locator('#med-calc-panel').boundingBox();
            for (const selector of [
              '#med-work',
              '#med-answer',
              '#med-unit',
              '.med-check',
              '.med-navigation button',
            ]) {
              for (const el of await p.locator(selector).all()) {
                const b = await el.boundingBox();
                assert(
                  !(
                    panel.x < b.x + b.width &&
                    panel.x + panel.width > b.x &&
                    panel.y < b.y + b.height &&
                    panel.y + panel.height > b.y
                  ),
                  'calculator overlaps ' + selector + ' at' + width,
                );
              }
            }
          } else await action(p, 'calc-toggle');
          assert.equal(await p.locator('#med-calc-panel').isVisible(), true);
          assert(
            await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            'calculator overflow ' + width,
          );
          await shot(p, '08-layout-' + width + 'x' + height);
          await action(p, 'calc-toggle');
        }
        await p.setViewportSize({ width: 390, height: 844 });
        await p.locator('.medication-training').evaluate((el) => (el.style.fontSize = '200%'));
        await action(p, 'calc-toggle');
        assert(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          'text zoom',
        );
        await p.evaluate((k) => localStorage.setItem(k, '{corrupt'), key);
        await p.reload();
        await p.locator('.med-warning').waitFor();
        assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), '{corrupt');
        await p.locator('summary').filter({ hasText: 'Nulstilling af opgaver' }).click();
        await action(p, 'reset-all');
        assert(await read(p));
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(failed, []);
      assert.deepEqual(external, []);
      results.push({ mobile, questionsVerified: 49, passed: true });
      console.log(
        'PASS Medicinregning: all49 questions,7 elements, errors/mastery, persistence, grading/hints and reset isolation ' +
          (mobile ? 'mobile' : 'desktop'),
      );
      await context.close();
    }
    fs.writeFileSync(
      path.join(output, 'browser-results.json'),
      JSON.stringify({ passed: true, runs: results, viewports: 10 }, null, 2) + '\n',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
