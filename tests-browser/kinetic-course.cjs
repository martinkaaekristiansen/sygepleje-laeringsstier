const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { mkdir } = require('node:fs/promises');
const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
const root = base + '#/sti/naar-kroppen-svigter/';
const output = process.env.KINETIC_COURSE_OUTPUT;

async function shot(page, id) {
  if (!output) return;
  await mkdir(output, { recursive: true });
  const game = page.locator('#kin-course');
  await game.evaluate(async (host) => {
    for (const image of host.querySelectorAll('img, svg image')) {
      if (!image.getClientRects().length) continue;
      if (image instanceof HTMLImageElement) {
        image.loading = 'eager';
        await image.decode();
      } else {
        const bitmap = new Image();
        bitmap.src = image.getAttribute('href');
        await bitmap.decode();
      }
    }
  });
  await game.screenshot({
    path: output + '/' + id + '-' + page.viewportSize().width + '.png',
    animations: 'disabled',
  });
}
const button = (page, name) => page.getByRole('button', { name, exact: true });
const navigate = (page, name) => page.getByRole('link', { name, exact: true }).click();
const option = (page, key, value) =>
  page.locator(`[data-ks="${key}"][data-value="${value}"]`).first();
const saved = (page, id) =>
  page.evaluate(
    (id) => JSON.parse(localStorage.getItem('naar-kroppen-svigter:v1')).modules[id],
    id,
  );

async function examine(page, id, spec, stages, rooms) {
  for (const [index, section] of spec.sections.entries()) {
    await page.waitForURL(root + id + '/laer-' + stages[index + 1]);
    await page.getByRole('heading', { name: section.title, exact: true }).waitFor();
    if (section.kind === 'atlas') {
      const field = page.getByRole('slider');
      await button(page, section.compare).click();
      await page.locator('.ks-pair figure').nth(1).waitFor();
      assert.notEqual(await field.getAttribute('aria-valuetext'), section.variants[0][1]);
      await button(page, 'Vis ét udsnit').click();
      await page.locator('.ks-pair').waitFor({ state: 'detached' });
      await field.focus();
      for (const [i, [, label]] of section.variants.entries()) {
        await field.fill(String(i));
        assert.equal(await field.getAttribute('aria-valuetext'), label);
      }
      if (section.views) await option(page, 'view', '1').click();
      await button(page, section.compare).click();
      await page.locator('.ks-pair figure').nth(1).waitFor();
      await shot(page, id + '-tissue');
    } else if (section.factors) {
      const activeFactor = section.kind === 'balance' ? 'steroid' : '';
      for (const f of section.factors) {
        await option(page, 'factor', f.id).click();
        await page.locator('.ks-explanation').getByText(f.detail, { exact: true }).waitFor();
        if (section.kind === 'balance') {
          await button(page, f.high).click();
          await button(page, f.low).waitFor();
          await button(page, f.low).click();
          await button(page, f.high).waitFor();
        }
      }
      if (activeFactor) {
        await option(page, 'factor', activeFactor).click();
        await button(page, 'Langvarig systemisk glukokortikoidbehandling').click();
        await page.locator('.ks-balance[data-tilt="ned"]').waitFor();
        await shot(page, id + '-balance');
        await button(page, 'Nulstil vippen').click();
        await page.locator('.ks-balance[data-tilt="lige"]').waitFor();
      }
    }
    if (section.kind === 'cells') {
      for (const [key, label] of section.processes) {
        await option(page, 'process', key).click();
        await page.locator('.ks-cells figcaption').getByText(label, { exact: true }).waitFor();
      }
      if (section.related) {
        await page.getByText(section.related.title, { exact: true }).click();
        await page.getByRole('slider').fill(String(section.related.variants.length - 1));
      }
      await shot(page, id + '-process');
    } else if (section.kind === 'diagnosis') {
      for (const [i, [label]] of section.scans.entries()) {
        await option(page, 'scan', i).click();
        await page.locator('.ks-scan figcaption').getByText(label, { exact: true }).waitFor();
        if (id === 'osteoporose') await shot(page, id + '-dxa-' + i);
      }
      if (id === 'osteoporose') {
        await button(page, 'Undersøg lårbenshalsen').click();
        await page.getByText(/Lårbenshalsen er området/).waitFor();
      } else {
        await option(page, 'scan-point', 'fund').click();
        await page.locator('.ks-scan-art > svg').waitFor();
      }
      if (section.scans.length > 1) {
        await button(page, 'Sammenlign to undersøgelser').click();
        await page.locator('.ks-pair figure').nth(1).waitFor();
      }
      await shot(page, id + '-diagnosis');
    } else if (section.kind === 'rooms') {
      for (const [i, room] of rooms.entries()) {
        await option(page, 'room', i).click();
        await page.locator(`[data-ks="room"][data-value="${i}"][aria-pressed="true"]`).waitFor();
        await page.locator('.ks-room figcaption').getByText(room.name, { exact: true }).waitFor();
        await shot(page, id + '-' + room.id + '-before');
        for (const item of room.items) {
          await page.locator(`.ks-pin[data-value="${item.id}"]`).press('Enter');
          await page.locator(`.ks-pin[data-value="${item.id}"][aria-pressed="true"]`).waitFor();
          await button(page, item.next).click();
          await button(page, 'Fortryd ændringen').waitFor();
        }
        await button(page, 'Sammenlign før og efter').click();
        await page.locator('.ks-pair figure').nth(1).waitFor();
        await shot(page, id + '-' + room.id + '-after');
        await button(page, 'Luk førbilledet').click();
        await page.locator('.ks-pair').waitFor({ state: 'detached' });
        assert.equal(
          Object.keys((await saved(page, id)).course.rooms[room.id]).length,
          room.items.length,
        );
        const removed = room.items.at(-1);
        await button(page, 'Fortryd ændringen').click();
        await button(page, removed.next).waitFor();
        await button(page, 'Nulstil rummet').click();
        await button(page, 'Nulstil rummet').waitFor({ state: 'detached' });
      }
    } else if (section.kind === 'care') {
      for (const item of section.actions) {
        await option(page, 'care', item.id).click();
        await page.getByText(item.detail, { exact: true }).waitFor();
        if (item.action) {
          await button(page, item.action).click();
          await page.getByText(item.effect, { exact: true }).first().waitFor();
          if (item.prop) await page.locator('.ks-prop').waitFor();
        }
      }
      if (section.alert) {
        await page.getByText(/akut lægelig vurdering med det samme/).waitFor();
        await button(page, 'Se de påvirkede nerver').click();
        await page.getByText(/Afvent hverken/).waitFor();
      }
      await shot(page, id + '-care');
    }
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      section.title,
    );
    await navigate(page, index === 4 ? 'Start testen' : 'Fortsæt');
  }
}

async function testQuiz(page, spec, id, patient) {
  const choices = page.getByRole('radio');
  for (const [i, q] of spec.questions.entries()) {
    await page.getByText('Spørgsmål ' + (i + 1) + ' af 10', { exact: true }).waitFor();
    assert.equal(await choices.count(), 4);
    const order = await choices.evaluateAll((options) => options.map((input) => input.value));
    if (i === 0) {
      await page.reload();
      await page.getByText('Spørgsmål 1 af 10', { exact: true }).waitFor();
      assert.deepEqual(
        await choices.evaluateAll((options) => options.map((input) => input.value)),
        order,
      );
      await button(page, 'Tjek dit svar').click();
      await page.getByText('Vælg ét svar for at se feedback.', { exact: true }).waitFor();
    }
    const wrong = q.options.map((_, n) => n).filter((n) => n !== q.correct);
    for (const n of [...wrong, q.correct]) {
      await page.getByRole('radio', { name: q.options[n][0], exact: true }).check();
      await page.locator('[data-ks-form] button').click();
      await page
        .locator('#ks-answer-feedback')
        .getByText(q.options[n][1], { exact: true })
        .waitFor();
    }
    if (!i) await shot(page, id + '-quiz');
    await button(page, i === 9 ? 'Se dit resultat' : 'Næste spørgsmål').click();
  }
  await page.getByRole('heading', { name: 'Du har afsluttet forløbet med ' + patient }).waitFor();
  await page.getByText('0 af 10', { exact: true }).waitFor();
  await page.getByText('10 spørgsmål rettet korrekt efter feedback.', { exact: true }).waitFor();
  await shot(page, id + '-result');
  const state = (await saved(page, id)).course;
  assert.equal(state.complete, true);
  for (const q of spec.questions) {
    assert.notEqual(state.answers[q.id].first, q.correct);
    assert.equal(state.answers[q.id].last, q.correct);
  }
  await button(page, 'Gennemgå spørgsmål med fejl i første forsøg').click();
  await page.getByText('Repetition 1 af 10', { exact: true }).waitFor();
  await page.goBack();
  await page.waitForURL(root + id + '/laer-pleje');
  await navigate(page, 'Start testen');
  await page.getByText('Repetition 1 af 10', { exact: true }).waitFor();
}

(async () => {
  const { stages } = await import('../public/kinetic-course-model.js');
  const { rooms } = await import('../public/kinetic-course-rooms.js');
  const { MODULES } = await import('../public/kinetic-catalog.js');
  const browser = await (
    require('playwright')[process.env.KINETIC_BROWSER || 'chromium'] || chromium
  ).launch();
  try {
    for (const [i, mod] of MODULES.slice(0, 4).entries()) {
      const { id, patient } = mod;
      const spec = (await import('../public/kinetic-course-' + id + '.js'))[id];
      const page = await browser.newPage({
        viewport: { width: i % 2 ? 1440 : 390, height: 900 },
        reducedMotion: 'reduce',
      });
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.setDefaultTimeout(12000);
      await page.goto(root + 'oversigt');
      await page
        .getByRole('link', { name: 'Start patientforløbet · ' + mod.mission, exact: true })
        .click();
      await page.getByRole('heading', { name: 'Mød ' + patient, exact: true }).waitFor();
      await shot(page, id + '-patient');
      await navigate(page, 'Start undersøgelsen');
      await examine(page, id, spec, stages, rooms);
      await testQuiz(page, spec, id, patient.split(',')[0]);
      assert.deepEqual(errors, []);
      console.log('PASS ' + patient + ' · seks dele og 40 svar med individuel feedback');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
