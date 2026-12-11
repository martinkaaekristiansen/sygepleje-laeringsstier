const assert = require('node:assert/strict');
const { mkdir, writeFile } = require('node:fs/promises');
const { chromium, devices } = require('playwright');

const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
const game = '#/sti/naar-kroppen-svigter/';
const key = 'naar-kroppen-svigter:v1';
const report = [];
const journeys = [];
const countClicks = (page) =>
  page.addInitScript(() =>
    document.addEventListener(
      'click',
      () =>
        sessionStorage.setItem(
          'mission-clicks',
          String(Number(sessionStorage.getItem('mission-clicks')) + 1),
        ),
      { capture: true },
    ),
  );
const readClicks = (page) => page.evaluate(() => Number(sessionStorage.getItem('mission-clicks')));
const capturePath = process.env.KINETIC_MISSION_OUTPUT;
const button = (page, action, value) =>
  page
    .locator(
      `button[data-kin="m-${action}"]${value === undefined ? '' : `[data-value="${value}"]`}`,
    )
    .first();
const stage = async (page, module, id) => {
  await page.waitForURL(base + game + module + '/' + id);
  const active = id.replace('mission-oev-', 'mission-');
  await page.locator(`[data-mission-step="${active}"]`).waitFor();
};
const save = (page) => page.evaluate((name) => JSON.parse(localStorage.getItem(name)), key);
const primary = (page) => page.locator('.km-footer .primary');
const goNext = async (page, module, id) => {
  await primary(page).click();
  await stage(page, module, id);
};

async function capture(page, module, id, mobile) {
  const item = await page.locator('.km-workspace').evaluate((root) => {
    const visible = (el) => el.getClientRects().length > 0;
    const title = root.querySelector('#kin-task-title').textContent;
    const text = root.innerText;
    const ordinary = [
      ...root.querySelectorAll('header > p:not(.km-phase-name), aside[role="status"] p'),
    ]
      .map((p) => p.textContent)
      .join(' ');
    const counts = (value) => {
      const words = value.match(/[\p{L}\p{N}]+/gu) || [];
      return {
        words: words.length,
        long: words.filter((word) => word.length > 6).length,
        sentences: value.match(/[.!?](?:\s|$)/g)?.length || Number(words.length > 0),
      };
    };
    return {
      title,
      text: counts(text),
      ordinary: counts(ordinary),
      navigation: [
        ...document.querySelectorAll('.km-top a, .km-top summary, .km-secondary > a'),
      ].filter(visible).length,
      primary: root.querySelectorAll('.km-footer .primary').length,
      overflows: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
  assert.equal(item.primary, 1, id);
  assert.ok(!item.overflows, id);
  assert.ok(item.navigation <= 3, id);
  if (capturePath) report.push({ module, id, mobile, ...item });
  if (
    capturePath &&
    ['samtale', 'laboratorium', 'forklaring', 'slut', 'akut', 'case'].includes(id)
  ) {
    await mkdir(capturePath, { recursive: true });
    const pageArt = page.locator('.kin-game');
    await pageArt.evaluate(async (root) => {
      for (const img of root.querySelectorAll('img'))
        if (img.getClientRects().length) {
          img.loading = 'eager';
          await img.decode();
        }
      for (const layer of root.querySelectorAll('svg image')) {
        const img = new Image();
        img.src = layer.getAttribute('href');
        await img.decode();
      }
    });
    await pageArt.screenshot({
      path: `${capturePath}/${module}-${id}-${mobile ? 'mobil' : 'desktop'}.png`,
      animations: 'disabled',
    });
  }
}

async function atlas(page, data, mobile) {
  for (const [index, item] of data.findings.entries()) {
    const [view] = item.id.split('/');
    const definition = data.views.find(({ id }) => id === view);
    const layer = button(page, 'view', view);
    if ((await layer.getAttribute('aria-pressed')) !== 'true') {
      await layer.click();
      await page.waitForFunction(
        (id) =>
          document
            .querySelector(`button[data-kin="m-view"][data-value="${id}"]`)
            ?.getAttribute('aria-pressed') === 'true',
        view,
      );
    }
    if (!index && mobile && !definition.options.zoom) {
      const pin = page.locator(`.kin-pin[data-value="${item.id}"]`);
      await pin.scrollIntoViewIfNeeded();
      const box = await pin.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    } else await button(page, 'inspect', item.id).click();
    await page.locator('#km-message').getByText(item.text, { exact: false }).waitFor();
  }
}

async function experiment(page, data) {
  const actionKeys = new Set();
  for (const outcomes of data.experiments) {
    const [value, state] = Object.entries(data.variants).find(([, v]) =>
      outcomes.includes(v.outcome),
    );
    for (const [i, position] of [...value].entries()) {
      const input = page.locator(`[data-km-range="${i}"]`);
      if ((await input.inputValue()) !== position) await input.fill(position);
    }
    await button(page, 'predict', state.outcome).click();
    await button(page, 'experiment').click();
    await page.locator('#km-message').getByText(state.text, { exact: true }).waitFor();
    if (state.overlays?.includes('immun')) {
      await page.locator('.km-lab-plates').scrollIntoViewIfNeeded();
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector('.kin-immune-signal')).animationName ===
          'kin-immune-route',
      );
      await page.emulateMedia({ reducedMotion: 'reduce' });
      assert.equal(
        await page
          .locator('.kin-immune-signal')
          .first()
          .evaluate((el) => getComputedStyle(el).animationName),
        'none',
      );
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
    for (const action of data.actions || []) {
      const tool = button(page, 'lab-action', action.id + '/' + value);
      if (!actionKeys.has(action.id) && (await tool.isEnabled())) {
        await tool.click();
        actionKeys.add(action.id);
      }
    }
  }
}

async function completePatient(browser, module, data, mobile) {
  const context = await browser.newContext(
    mobile
      ? { ...devices['Pixel 5'], reducedMotion: 'reduce' }
      : { viewport: { width: 1440, height: 960 } },
  );
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await countClicks(page);
  try {
    await page.goto(base + game + module + '/mission-plan');
    await stage(page, module, 'mission-samtale');
    assert.ok(await primary(page).isDisabled());
    assert.equal(await page.locator('.km-progress li').count(), 4);
    const article = (id) => capture(page, module, id, mobile);
    await article('samtale');
    for (const [i, { id }] of data.questions.entries()) {
      if (!i && !mobile) {
        await button(page, 'ask', id).focus();
        await page.keyboard.press('Enter');
        await page.locator('#km-message').waitFor();
        await page.reload();
        await page.locator('#kin-task-title').waitFor();
        assert.ok(
          (await save(page)).modules[module].mission.nodes['mission-samtale'].evidence.includes(id),
        );
      } else await button(page, 'ask', id).click();
    }
    await goNext(page, module, 'mission-atlas');
    await article('atlas');
    await atlas(page, data.atlas, mobile);
    await goNext(page, module, 'mission-laboratorium');
    await article('laboratorium');
    await experiment(page, data.lab);
    await goNext(page, module, 'mission-smerten');
    await article('smerten');
    for (const i of ['0', '1', '2', '3', String(data.signal.target)])
      await button(page, 'signal', i).click();
    if (mobile) {
      const pulse = page.locator('.kin-flow-pulse').first();
      if (await pulse.count())
        assert.equal(await pulse.evaluate((el) => getComputedStyle(el).animationName), 'none');
    }
    await button(page, 'signal-guess').click();
    await goNext(page, module, 'mission-forklaring');
    await article('forklaring');
    if (module === 'osteoporose') {
      // Illustrate checking a hypothesis that fails, then using guided help.
      await button(page, 'help').click();
      await page.locator('#kin-hint').getByText('Hjælp 1 af 3').waitFor();
    }
    const remaining = new Set(data.chain.cards.map(({ id }) => id));
    while (remaining.size) {
      const node = [...remaining].find(
        (id) => !data.chain.edges.some(([a, b]) => b === id && remaining.has(a)),
      );
      assert.ok(node, 'The cause graph is acyclic');
      await button(page, 'add', node).click();
      remaining.delete(node);
    }
    await button(page, 'basis', data.chain.evidence).click();
    await primary(page).click();
    await page.locator('#km-message').getByText(data.chain.feedback, { exact: true }).waitFor();
    await goNext(page, module, 'mission-plan');
    await article('plan');
    const good = data.plan.choices.filter((choice) => choice.good).at(-1);
    await button(page, 'select', good.id).click();
    await button(page, 'basis', data.plan.evidence).click();
    await primary(page).click();
    await page.locator('#km-message').getByText(good.response, { exact: true }).waitFor();
    await goNext(page, module, 'mission-opfoelgning');
    await article('opfoelgning');
    await page.getByText(good.response, { exact: true }).waitFor();
    await button(page, 'select', data.review.choices.find(({ good }) => good).id).click();
    await page.locator('#km-reason').fill('Jeg følger patientens symptomer og funktionsændring.');
    if (module === 'osteoporose') {
      await page.reload();
      await page.locator('#km-reason').waitFor();
      assert.equal(
        await page.locator('#km-reason').inputValue(),
        'Jeg følger patientens symptomer og funktionsændring.',
      );
    }
    await primary(page).click();
    await page.locator('.km-footer a.primary').waitFor();
    if (data.acute) {
      await goNext(page, module, 'mission-akut');
      await article('akut');
      await page
        .locator('.km-workspace [role="alert"]')
        .getByText(data.acute.alert, { exact: true })
        .waitFor();
      await button(page, 'select', 'vent').click();
      await primary(page).click();
      await page
        .locator('.km-workspace [role="alert"]')
        .getByText(/Kontakt akut lægelig hjælp nu/)
        .waitFor();
      assert.ok((await page.locator('.km-footer a.primary').count()) === 0);
      await button(page, 'select', 'akut').click();
      await primary(page).click();
      await page.locator('.km-acute-atlas svg').waitFor();
    }
    await goNext(page, module, 'mission-slut');
    await article('slut');
    await page.waitForFunction(
      ([key, id]) => JSON.parse(localStorage.getItem(key)).modules[id].mission.complete,
      [key, module],
    );
    if (module === 'osteoporose') {
      const before = (await save(page)).modules[module].mission;
      assert.equal(before.nodes['mission-forklaring'].method, 'vejledt');
      await page.getByText('Øv trinene igen', { exact: true }).click();
      await page.getByRole('link', { name: 'Øv Forklar symptomerne igen' }).click();
      await stage(page, module, 'mission-oev-forklaring');
      assert.equal(await page.locator('.km-chain ol li').count(), 0);
      assert.deepEqual((await save(page)).modules[module].mission, before);
    }
    journeys.push({ module, mobile, clicks: await readClicks(page) });
    assert.deepEqual(errors, []);
    console.log(`PASS ${module}, ${mobile ? 'mobil og touch' : 'desktop og tastatur'}`);
  } catch (error) {
    console.error(
      module,
      await page
        .locator('#kin-task-title')
        .textContent()
        .catch(() => ''),
      JSON.stringify(
        (await save(page))?.modules?.[module]?.mission?.nodes?.['mission-opfoelgning'],
      ),
    );
    throw error;
  } finally {
    await context.close();
  }
}

async function challenge(browser, cases) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  const mod = 'udfordring';
  await countClicks(page);
  try {
    await page.goto(base + game + mod + '/mission-udfordring-rasmus');
    await stage(page, mod, 'mission-' + cases[0].id);
    for (const [index, a] of cases.entries()) {
      if (capturePath) await capture(page, mod, a.id + '-undersoeg', true);
      if (!a.critical) {
        assert.ok(await button(page, 'examine').isDisabled());
        for (const { id } of a.findings) await button(page, 'ask', id).click();
        await primary(page).click();
        if (a.atlas) await button(page, 'inspect', a.atlas.id + '/' + a.atlas.target).click();
      }
      if (a.type === 'matching') {
        for (const i of a.pairs.keys()) await button(page, 'match', `${i}/${i}`).click();
      } else if (a.type === 'multi') {
        for (const { id } of a.options.filter(({ correct }) => correct))
          await button(page, 'toggle', id).click();
      } else {
        if (a.critical) {
          await page.getByRole('alert').getByText(a.alert, { exact: true }).waitFor();
          await button(page, 'select', 'tid').click();
          await primary(page).click();
          await page.getByRole('alert').getByText(a.feedback, { exact: true }).waitFor();
        }
        await button(page, 'select', a.options.find(({ correct }) => correct).id).click();
      }
      if (a.type !== 'matching' && !a.critical) await button(page, 'basis', a.relevant[0]).click();
      if (index === 0) await capture(page, mod, 'case', true);
      if (capturePath && !a.critical) await capture(page, mod, a.id + '-vurder', true);
      await primary(page).click();
      await page.locator('.km-footer a.primary').waitFor();
      await goNext(page, mod, cases[index + 1] ? 'mission-' + cases[index + 1].id : 'mission-slut');
    }
    await page.waitForFunction(
      (key) => JSON.parse(localStorage.getItem(key)).modules.udfordring.mission.complete,
      key,
    );
    journeys.push({ module: mod, mobile: true, clicks: await readClicks(page) });
    console.log('PASS tværgående mission med 12 patientcases');
  } finally {
    await page.close();
  }
}

async function migration(browser) {
  const page = await browser.newPage({
    viewport: { width: 320, height: 780 },
    reducedMotion: 'reduce',
  });
  const old = {
    schema: 1,
    last: 'osteoporose',
    modules: {
      osteoporose: {
        position: 'osteoporose-balance',
        complete: true,
        note: 'Min tidligere note',
        records: {
          'osteoporose-balance': {
            answer: { scenario: '10', prediction: 'tab' },
            done: true,
            help: 1,
          },
        },
      },
    },
    resets: {},
    updatedAt: 42,
  };
  await page.addInitScript(
    ([key, data]) => {
      if (!sessionStorage.getItem('seed')) {
        localStorage.setItem(key, JSON.stringify(data));
        sessionStorage.setItem('seed', '1');
      }
    },
    [key, old],
  );
  try {
    await page.goto(base + game + 'osteoporose/');
    await stage(page, 'osteoporose', 'mission-samtale');
    await page.locator('.km-menu summary').click();
    await page.getByRole('button', { name: 'Notesbog', exact: true }).click();
    assert.equal(await page.locator('#kin-own-note').inputValue(), 'Min tidligere note');
    await page.keyboard.press('Escape');
    await button(page, 'ask', 'fald').click();
    await page.locator('#km-message').waitFor();
    const state = await save(page);
    assert.deepEqual(state.modules.osteoporose.records, old.modules.osteoporose.records);
    assert.equal(state.modules.osteoporose.position, old.modules.osteoporose.position);
    assert.equal(state.modules.osteoporose.complete, true);
    assert.ok(!state.modules.osteoporose.mission.complete);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    console.log('PASS gemte svar, position, gennemførelse og noter fra version 1');
  } finally {
    await page.close();
  }
}

(async () => {
  const { missions } = await import('../public/kinetic-mission-data.js');
  const { cases } = await import('../public/kinetic-mission-cases.js');
  const browser = await chromium.launch();
  try {
    for (const [id, data] of Object.entries(missions)) {
      await completePatient(browser, id, data, false);
      if (id === 'osteoporose' || id === 'diskusprolaps')
        await completePatient(browser, id, data, true);
    }
    await challenge(browser, cases);
    await migration(browser);
    if (capturePath)
      await writeFile(
        capturePath + '/browser.json',
        JSON.stringify({ pages: report, journeys }, null, 2),
      );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
