const assert = require('node:assert/strict');
const { mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');
const playwright = require('playwright');
const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
const id = 'naar-kroppen-svigter';
const key = id + ':v1';
const route = (module = 'oversigt', detail) =>
  '#/sti/' + id + '/' + module + (detail ? '/' + detail : '');
const action = (page, name, value) =>
  page
    .locator(
      `button.kin-control[data-kin="${name}"]${value === undefined ? '' : `[data-value="${value}"]`}`,
    )
    .first();
const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const go = async (page, module, detail) => {
  const hash = route(module, detail);
  if (page.url().startsWith(base))
    await page.evaluate((hash) => {
      location.hash = hash;
    }, hash);
  else await page.goto(base + hash);
  if (detail && module !== 'oversigt') await page.waitForURL(base + hash);
};
const snap = async (page, name) => {
  if (process.env.KINETIC_SCREENSHOTS) {
    await mkdir(process.env.KINETIC_SCREENSHOTS, { recursive: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: path.join(process.env.KINETIC_SCREENSHOTS, name + '.png'),
      fullPage: true,
      animations: 'disabled',
    });
  }
};
async function imageReadiness(page) {
  await page.locator('.kin-game').evaluate(async (root) => {
    const raster = [...root.querySelectorAll('img')].map((img) => {
      img.loading = 'eager';
      return img.decode();
    });
    const layers = [...root.querySelectorAll('svg image')].map((layer) => {
      const probe = new Image();
      probe.src = layer.getAttribute('href');
      return probe.decode();
    });
    await Promise.all([...raster, ...layers]);
  });
}

async function solve(page, a) {
  const titles = page.locator('#kin-task-title');
  await titles.getByText(a.title, { exact: true }).waitFor();
  if (['select', 'hotspot'].includes(a.type))
    await action(page, 'set', a.options.find((option) => option.correct).id).click();
  if (a.type === 'multi')
    for (const id of a.accept?.[0] ||
      a.options.filter((option) => option.correct).map(({ id }) => id))
      await action(page, 'toggle', id).click();
  if (a.type === 'matching')
    for (const [[, target], i] of a.pairs.map((row, i) => [row, i]))
      await page
        .locator(`[data-kin-field="match"][data-index="${i}"]`)
        .selectOption({ label: target });
  if (a.type === 'chain') for (const id of a.required) await action(page, 'add', id).click();
  if (a.type === 'lab') {
    const scenario = a.scenarios.at(-1);
    for (const [i, value] of [...scenario.id].entries())
      await page.locator(`[data-kin-field="lab"][data-index="${i}"]`).selectOption(value);
    await action(page, 'predict', scenario.outcome).click();
    assert.equal(await page.getByText(scenario.text, { exact: true }).count(), 0);
  }
  if (a.type === 'journal') {
    const [name, text] = a.points[0];
    const detail = page.locator('details').filter({ has: page.getByText(name, { exact: true }) });
    assert.equal(await detail.getByText(text, { exact: true }).isVisible(), false);
    await detail.locator('summary').click();
    await detail.getByText(text, { exact: true }).waitFor();
    if (a.module === 'osteoporose') await snap(page, 'journal');
  }
  if (a.type === 'reflection')
    await page
      .locator('#kin-explanation')
      .fill('Jeg begrunder plejen ud fra observation, mekanisme, funktion og aftalt evaluering.');
  await action(page, 'submit').click();
  await page.locator('#kin-feedback.passed').waitFor();
}

(async () => {
  const { MODULES } = await import('../public/kinetic-catalog.js');
  const lists = await Promise.all(
    MODULES.map(({ id }) =>
      import('../public/kinetic-' + id + '.js').then((data) => data.activities),
    ),
  );
  const all = lists.flat();
  const browserName = process.env.KINETIC_BROWSER || 'chromium';
  const quick = process.env.KINETIC_QUICK === '1' || browserName !== 'chromium';
  const browser = await playwright[browserName].launch(
    browserName === 'chromium' ? { args: ['--no-sandbox'] } : {},
  );
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  try {
    await page.goto(base);
    await page.locator('#catalog-title').waitFor();
    assert.ok(!requests.some((u) => /kinetic-(game|anatomy|osteoporose)\.js|kinetic\.css/.test(u)));
    await page.locator('[data-semester="2"]').click();
    await page.getByRole('button', { name: 'Sygdomslære', exact: true }).click();
    await page.locator(`[data-open="${id}"]`).click();
    await page.getByRole('heading', { name: 'Når kroppen svigter', exact: true }).waitFor();
    await page.locator('.kin-card').first().waitFor();
    await snap(page, 'oversigt');
    assert.equal(await page.locator('.kin-card').count(), 5);
    await imageReadiness(page);
    assert.equal(await page.locator('.kin-hero picture img').count(), 1);
    assert.equal(await page.locator('.kin-card-art img[srcset]').count(), 5);
    assert.ok(!requests.some((url) => /kinetic-atlas-/.test(url)));
    assert.ok(
      !requests.some((u) =>
        /kinetic-(osteoporose|slidgigt|leddegigt|diskusprolaps|udfordring)\.js/.test(u),
      ),
    );
    await page
      .getByRole('link', { name: 'Start patientforløbet · Hjælp Inger på benene igen', exact: true })
      .waitFor();
    await go(page, 'osteoporose', 'osteoporose-inger');
    await page.getByRole('heading', { name: 'Inger efter faldet' }).waitFor();
    await page.getByText('Inger fortæller', { exact: true }).click();
    await page.getByText(/Jeg har aldrig haft ondt/).waitFor();
    await page.getByRole('link', { name: 'Næste aktivitet →' }).click();
    await page.getByRole('heading', { name: 'Fra hele knoglen til cellerne' }).waitFor();
    await action(page, 'zoom', '4').click();
    await page.getByRole('heading', { name: 'Knoglens remodellering' }).waitFor();
    const point = action(page, 'point', 'klast');
    await point.focus();
    await page.keyboard.press('Enter');
    await page.getByText(/En flerkernet celle/).waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    const marker = page.locator('.kin-pin[data-value="lakune"]');
    await marker.scrollIntoViewIfNeeded();
    const box = await marker.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.getByText(/afgrænset resorptionsområde/).waitFor();
    await page.setViewportSize({ width: 1440, height: 1000 });
    await snap(page, 'anatomi');
    await page.goBack();
    await page.getByRole('heading', { name: 'Inger efter faldet' }).waitFor();
    await page.goForward();
    await page.getByRole('heading', { name: 'Fra hele knoglen til cellerne' }).waitFor();
    await go(page, 'osteoporose', 'osteoporose-balance');
    const lab = all.find((a) => a.id === 'osteoporose-balance');
    await solve(page, lab);
    await snap(page, 'laboratorium');
    await go(page, 'osteoporose', 'osteoporose-forandring');
    await page.getByRole('heading', { name: 'Når trabeklerne mister forbindelsen' }).waitFor();
    await action(page, 'state', '2').click();
    await action(page, 'compare').click();
    await page.getByText('Rask reference').waitFor();
    await imageReadiness(page);
    const panes = page.locator('.kin-plates .kin-diagram');
    assert.equal(await panes.count(), 2);
    const normal = await panes.first().getAttribute('data-kin-asset');
    const changed = await panes.last().getAttribute('data-kin-asset');
    assert.notEqual(normal, changed);
    assert.equal(
      await panes.first().getAttribute('viewBox'),
      await panes.last().getAttribute('viewBox'),
    );
    await action(page, 'magnify').click();
    assert.equal(
      await panes.first().getAttribute('viewBox'),
      await panes.last().getAttribute('viewBox'),
    );
    await action(page, 'labels').click();
    assert.ok(await page.locator('.kin-callout-line').count());
    await snap(page, 'sammenligning');
    await go(page, 'diskusprolaps', 'diskusprolaps-akut');
    await page.getByRole('heading', { name: 'Nye vandladnings- og føleforstyrrelser' }).waitFor();
    await action(page, 'set', 'vent').click();
    await action(page, 'submit').click();
    await page
      .locator('#kin-feedback.urgent')
      .getByText(/akut lægelig vurdering/)
      .waitFor();
    await snap(page, 'akut');
    for (let step = 1; step <= 3; step++) {
      await action(page, 'help').click();
      await page.getByText(`Hjælp ${step} af 3`).waitFor();
    }
    await action(page, 'mark').click();
    await page.waitForFunction(
      (key) =>
        JSON.parse(localStorage.getItem(key)).modules.diskusprolaps.records['diskusprolaps-akut']
          .manual,
      key,
    );
    if ((await page.locator('.km-menu').getAttribute('open')) === null)
      await page.locator('.km-menu summary').click();
    await action(page, 'notes').click();
    await page.locator('#kin-own-note').fill('Thomas: følg nye sakrale symptomer.');
    const second = await context.newPage();
    await second.goto(base + route('slidgigt', 'slidgigt-plan'));
    await second.locator('#kin-task-title').waitFor();
    await second.locator('.km-menu summary').click();
    await action(second, 'notes').click();
    await second.locator('#kin-own-note').fill('Erik vælger haven som mål.');
    await action(second, 'close').click();
    await action(page, 'close').click();
    await second.waitForFunction(
      (key) =>
        JSON.parse(localStorage.getItem(key))?.modules.slidgigt?.note?.includes('haven') &&
        JSON.parse(localStorage.getItem(key))?.modules.diskusprolaps?.note?.includes('sakrale'),
      key,
    );
    await second.close();
    await page.reload();
    await page.getByRole('heading', { name: 'Nye vandladnings- og føleforstyrrelser' }).waitFor();
    await go(page, 'oversigt', 'repetition');
    await page.getByRole('heading', { name: 'Repetition', exact: true }).waitFor();
    await page.getByText(/Tidligere fejl · Egen markering/).waitFor();
    await page.getByRole('button', { name: 'Øv Nye vandladnings- og føleforstyrrelser' }).click();
    assert.equal(
      await page.locator('#kin-feedback,#kin-hint,[data-kin="set"][aria-pressed="true"]').count(),
      0,
    );
    await solve(
      page,
      all.find((a) => a.id === 'diskusprolaps-akut'),
    );
    await page.waitForFunction(
      (key) =>
        !JSON.parse(localStorage.getItem(key)).modules.diskusprolaps.records['diskusprolaps-akut']
          .review,
      key,
    );
    if (!quick) {
      await go(page, 'osteoporose', 'osteoporose-fraktur');
      const target = page.locator('[data-drop="chain"] h3');
      await action(page, 'add', 'celle').dragTo(target);
      await action(page, 'add', 'masse').dragTo(target);
      const chain = page.locator('[data-chain-id]');
      assert.deepEqual(await chain.evaluateAll((nodes) => nodes.map((n) => n.dataset.chainId)), [
        'celle',
        'masse',
      ]);
      await chain.last().dragTo(chain.first().locator('span').first());
      assert.deepEqual(await chain.evaluateAll((nodes) => nodes.map((n) => n.dataset.chainId)), [
        'masse',
        'celle',
      ]);
      await action(page, 'up', 'celle').click();
      assert.deepEqual(await chain.evaluateAll((nodes) => nodes.map((n) => n.dataset.chainId)), [
        'celle',
        'masse',
      ]);
      await action(page, 'remove', 'masse').click();
      await action(page, 'remove', 'celle').click();
    }
    if (!quick) {
      for (const a of all) {
        await go(page, a.module, a.id);
        await solve(page, a);
        if (a.scene || a.type === 'lab' || a.mechanism || a.type === 'journal')
          await imageReadiness(page);
        if (a.id === 'slidgigt-juster')
          await page.getByText('Nye observationer', { exact: true }).waitFor();
        if (a.id === 'osteoporose-fraktur') await snap(page, 'aarsagskaede');
        if (a.id === 'leddegigt-forklar') {
          const ready = page.waitForEvent('download');
          await action(page, 'export').click();
          assert.equal((await ready).suggestedFilename(), 'leddegigt-forklar.txt');
        }
      }
      const state = await stored(page);
      assert.equal(Object.values(state.modules).filter((m) => m.complete).length, 5);
    } else {
      for (const a of lists.map((list) => list.find((x) => x.type === 'lab') || list[0])) {
        await go(page, a.module, a.id);
        await solve(page, a);
      }
    }
    await go(page, 'diskusprolaps', 'diskusprolaps-former');
    await page.locator('#kin-task-title').waitFor();
    await action(page, 'axial', '2').click();
    await page.getByRole('heading', { name: 'Lænderyg i skrå visning' }).waitFor();
    await imageReadiness(page);
    await action(page, 'axial', '3').click();
    await page.getByRole('heading', { name: 'Lænderyg i frontalsnit' }).waitFor();
    await imageReadiness(page);
    await go(page, 'osteoporose', 'osteoporose-smerte');
    await page.locator('.kin-signal').waitFor();
    await action(page, 'mechanism', '1').click();
    const pulse = page.locator('.kin-flow-pulse');
    await pulse.waitFor({ state: 'attached' });
    assert.equal(await pulse.evaluate((node) => getComputedStyle(node).animationName), 'none');
    if (!quick) {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.locator('.kin-process-track').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const node = document.querySelector('.kin-flow-pulse');
        return node && getComputedStyle(node).animationName === 'kin-signal-travel';
      });
      await page.setViewportSize({ width: 1440, height: 240 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForFunction(() => {
        const node = document.querySelector('.kin-flow-pulse');
        return node && getComputedStyle(node).animationName === 'none';
      });
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
    await imageReadiness(page);
    await go(page, 'osteoporose', 'osteoporose-forklar');
    await page.locator('#kin-explanation').fill('Kladde gemt ved straks-genindlæsning.');
    await page.reload();
    await page.locator('#kin-explanation').waitFor();
    assert.equal(
      await page.locator('#kin-explanation').inputValue(),
      'Kladde gemt ved straks-genindlæsning.',
    );
    await go(page, 'oversigt', 'sammenlign');
    await page.getByRole('heading', { name: 'Sammenlign de fire sygdomme' }).waitFor();
    const compareButtons = page.getByRole('group', { name: 'Vælg sygdomme' }).getByRole('button');
    assert.equal(await compareButtons.count(), 4);
    assert.equal(await compareButtons.and(page.locator('[aria-pressed="false"]')).count(), 4);
    await page.getByText('Vælg en eller flere sygdomme at sammenligne.').waitFor();
    assert.equal(await page.locator('.kin-comparison').count(), 0);
    await action(page, 'compare-disease', '2').click();
    const compared = page.locator('.kin-comparison dt');
    await compared.first().waitFor();
    assert.deepEqual([...new Set(await compared.allTextContents())], ['Leddegigt']);
    await go(page, 'oversigt', 'laering');
    await page.getByRole('heading', { name: 'Din læringsoversigt' }).waitFor();
    await go(page, 'oversigt', 'sammenlign');
    await page.getByText('Vælg en eller flere sygdomme at sammenligne.').waitFor();
    assert.equal(await compareButtons.and(page.locator('[aria-pressed="false"]')).count(), 4);
    await page.getByText('Værktøjer', { exact: true }).click();
    await page.getByRole('button', { name: 'Opslagsværk/ordforklaring', exact: true }).click();
    await page.getByRole('dialog', { name: 'Opslagsværk/ordforklaring' }).waitFor();
    await page.keyboard.press('Escape');
    await go(page, 'oversigt', 'laering');
    await page.getByRole('heading', { name: 'Din læringsoversigt' }).waitFor();
    await snap(page, 'laeringsoversigt');
    await page.getByRole('navigation', { name: 'Hovednavigation' }).getByText('Min læring').click();
    await page.getByRole('heading', { name: 'Min læring', exact: true }).waitFor();
    await page.locator(`[data-open="${id}"]`).first().waitFor();

    if (!quick) {
      for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
        for (const height of [568, 960]) {
          await page.setViewportSize({ width, height });
          await go(page, 'diskusprolaps', 'diskusprolaps-former');
          await page.getByRole('heading', { name: 'Diskusmaterialets placering' }).waitFor();
          assert.ok(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
            `${width}x${height}`,
          );
        }
      }
    }
    if (!quick)
      for (const width of [568, 667, 844]) {
        await page.setViewportSize({ width, height: 375 });
        await go(page, 'slidgigt', 'slidgigt-matrix');
        await page.locator('[data-kin-field="lab"]').first().waitFor();
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          `landscape ${width}×375`,
        );
      }
    await page.setViewportSize({ width: 390, height: 844 });
    await go(page, 'osteoporose', 'osteoporose-balance');
    await page.getByRole('heading', { name: lab.title }).waitFor();
    await page.addStyleTag({ content: 'html{font-size:200% !important}' });
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      '200 % tekst',
    );
    await page
      .locator('style')
      .last()
      .evaluate((element) => element.remove());
    await snap(page, 'mobil');
    await page.locator('.km-menu summary').click();
    await action(page, 'glossary').click();
    await page.getByRole('dialog').getByText('Cauda equina', { exact: true }).waitFor();
    await page.keyboard.press('Escape');
    if ((await page.locator('.km-menu').getAttribute('open')) === null)
      await page.locator('.km-menu summary').click();
    await action(page, 'notes').click();
    await action(page, 'reset', 'osteoporose').click();
    await action(page, 'confirm-reset', 'osteoporose').click();
    await page.getByRole('heading', { name: 'Når kroppen svigter', exact: true }).waitFor();
    const reset = await stored(page);
    assert.ok(!reset.modules.osteoporose && reset.modules.diskusprolaps);
    assert.deepEqual(errors, []);
    if (process.env.KINETIC_SCREENSHOTS)
      await writeFile(
        path.join(process.env.KINETIC_SCREENSHOTS, 'meta.json'),
        JSON.stringify(
          {
            browser: browser.version(),
            solved: quick ? 'smoke' : all.length,
            requests: requests.length,
          },
          null,
          2,
        ),
      );
    console.log(
      `PASS ${browserName} ${browser.version()}: ${quick ? 'kernerejser' : all.length + ' aktiviteter'}, journal, tastatur, historik, feedback, repetition, to faner, nulstilling og layout`,
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
