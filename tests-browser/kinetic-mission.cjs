const assert = require('node:assert/strict');
const { mkdir, writeFile } = require('node:fs/promises');
const playwright = require('playwright');
const { devices } = playwright;
const engine = process.env.KINETIC_BROWSER || 'chromium';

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
const part = (page, name) => page.locator(`[data-km-part="${name}"]`).waitFor();
const choose = (page, action, value) =>
  page.locator(`label:has(input[data-km-choice="${action}"][value="${value}"])`).click();
async function missing(page, message) {
  const hint = page.locator('#km-next-note');
  await hint.getByText(message).waitFor();
  await primary(page).click();
  await page.waitForFunction(
    () => document.querySelector('#km-next-note') === document.activeElement,
  );
}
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
    const pin = page.locator(`[data-km-pin][data-value="${item.id}"]`);
    if (!index && mobile) {
      await pin.scrollIntoViewIfNeeded();
      const box = await pin.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    } else if (index === 1) {
      const list = page.locator('details[data-km-details="atlas-controls"]');
      if (!((await list.getAttribute('open')) !== null)) await list.locator('summary').click();
      await page.locator(`.km-structures button[data-value="${item.id}"]`).focus();
      await page.keyboard.press('Enter');
    } else await pin.focus().then(() => page.keyboard.press('Enter'));
    await page.locator('#km-message').getByText(item.text, { exact: false }).waitFor();
  }
}

async function settings(page, value) {
  for (const [i, position] of [...value].entries()) {
    const input = page.locator(`[data-km-range="${i}"]`);
    if ((await input.inputValue()) !== position) {
      await input.focus();
      await input.press('Home');
      for (let j = 0; j < +position; j++) await input.press('ArrowRight');
    }
    assert.equal(await input.inputValue(), position);
  }
}

async function experiment(page, data, guides) {
  for (const goal of guides) {
    await page.getByRole('heading', { name: goal.title }).waitFor();
    if (!goal.outcomes) {
      await primary(page).click();
      if (goal.id === 'bevaeg') {
        await page.getByText('Raskt knæ, bøjet', { exact: true }).waitFor();
        await primary(page).click();
        await page.getByText('Raskt knæ, strakt', { exact: true }).waitFor();
      } else {
        await page.locator('.km-side-by-side figure').last().waitFor();
        assert.equal(await page.locator('.km-side-by-side figure').count(), 2);
      }
      await part(page, 'comparison-result');
      await primary(page).click();
      continue;
    }
    const [value, state] = Object.entries(data.variants).find(([key, result]) =>
      goal.keys ? goal.keys.includes(key) : goal.outcomes.includes(result.outcome),
    );
    await settings(page, value);
    await primary(page).click();
    await part(page, 'prediction');
    await choose(page, 'predict', state.outcome);
    await primary(page).click();
    await page.locator('#km-message').getByText(state.text, { exact: true }).waitFor();
    if (state.overlays?.includes('immun')) {
      await page.locator('.kin-immune-signal').first().waitFor();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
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
    await primary(page).click();
  }
  await part(page, 'lab-wrap');
  await page.getByRole('button', { name: 'Udforsk modellen frit' }).click();
  await page.getByRole('heading', { name: 'Udforsk modellen' }).waitFor();
  const priorRanges = await page.locator('[data-km-range]').count();
  assert.equal(priorRanges, data.controls.length);
  await primary(page).click();
  await page.getByRole('heading', { name: 'Forklar det, du så' }).waitFor();
}

async function completePatient(browser, module, data, mobile, guides) {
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
    await missing(page, data.questions[0].ask);
    assert.equal(await page.locator('.km-progress-line progress').getAttribute('max'), '4');
    const article = (id) => capture(page, module, id, mobile);
    await article('samtale');
    for (const [i, { id }] of data.questions.entries()) {
      if (!i && !mobile) {
        await button(page, 'ask', id).focus();
        await page.keyboard.press('Enter');
        await page.locator('.km-turn').waitFor();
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
    await experiment(page, data.lab, guides[data.lab.scene]);
    await goNext(page, module, 'mission-smerten');
    await article('smerten');
    for (const i of ['0', '1', '2', '3']) {
      if (i === '3' && mobile) {
        const pulse = page.locator('.kin-flow-pulse').first();
        if (await pulse.count())
          assert.equal(await pulse.evaluate((el) => getComputedStyle(el).animationName), 'none');
      }
      await button(page, 'signal', i).click();
    }
    if (mobile) {
      const pulse = page.locator('.kin-flow-pulse').first();
      if (await pulse.count())
        assert.equal(await pulse.evaluate((el) => getComputedStyle(el).animationName), 'none');
    }
    await choose(page, 'signal-guess', String(data.signal.target));
    await primary(page).click();
    await part(page, 'result');
    await goNext(page, module, 'mission-forklaring');
    await article('forklaring');
    if (module === 'osteoporose') {
      // Illustrate checking a hypothesis that fails, then using guided help.
      await button(page, 'help').click();
      await page.locator('#kin-hint').getByText('Faglig hjælp 1 af 3').waitFor();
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
    await primary(page).click();
    await part(page, 'basis');
    assert.equal(await page.locator('.km-chain ol li').count(), data.chain.cards.length);
    await choose(page, 'basis', data.chain.evidence);
    await primary(page).click();
    await page.locator('.km-result-copy').getByText(data.chain.feedback, { exact: true }).waitFor();
    await goNext(page, module, 'mission-plan');
    await article('plan');
    const good = data.plan.choices.filter((choice) => choice.good).at(-1);
    if (module === 'osteoporose') {
      await missing(page, 'Vælg en handling for at fortsætte.');
      await choose(page, 'select', 'alene');
      await primary(page).click();
      await page
        .getByRole('alert')
        .getByText(/Svimmelheden øger risikoen for at falde/)
        .waitFor();
      assert.equal(await page.locator('[data-km-part="result"]').count(), 0);
    }
    await choose(page, 'select', good.id);
    await primary(page).click();
    await part(page, 'basis');
    if (module === 'osteoporose') {
      await choose(page, 'basis', 'historie');
      await primary(page).click();
      await page
        .getByRole('status')
        .getByText(/Du har valgt en sikker handling/)
        .waitFor();
      await page.goBack();
      await part(page, 'choice');
      assert.ok(await page.locator('input[value="stoette"]').isChecked());
      await primary(page).click();
      await part(page, 'basis');
      assert.ok(await page.locator('input[value="historie"]').isChecked());
      await page.reload();
      await part(page, 'basis');
      assert.ok(await page.locator('input[value="historie"]').isChecked());
    }
    await choose(page, 'basis', data.plan.evidence);
    await primary(page).click();
    await page.locator('.km-result-copy').getByText(good.response, { exact: true }).waitFor();
    await goNext(page, module, 'mission-opfoelgning');
    await article('opfoelgning');
    await page.getByText(good.response, { exact: true }).waitFor();
    await choose(page, 'select', data.review.choices.find(({ good }) => good).id);
    await primary(page).click();
    await part(page, 'note');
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
      await choose(page, 'select', 'vent');
      await primary(page).click();
      await page
        .locator('.km-workspace [role="alert"]')
        .getByText(/Kontakt akut lægelig hjælp nu/)
        .waitFor();
      assert.ok((await page.locator('.km-footer a.primary').count()) === 0);
      await choose(page, 'select', 'akut');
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
      await page.getByText('Øv trinene, hvor du brugte hjælp', { exact: true }).click();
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
        (await save(page).catch(() => undefined))?.modules?.[module]?.mission?.nodes?.[
          'mission-opfoelgning'
        ],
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
        await page.locator('#km-next-note').getByText(a.findings[0].ask).waitFor();
        for (const { id } of a.findings) await button(page, 'ask', id).click();
        await primary(page).click();
        if (a.atlas) {
          const pin = page.locator(`[data-km-pin][data-value="${a.atlas.id}/${a.atlas.target}"]`);
          await pin.scrollIntoViewIfNeeded();
          const box = await pin.boundingBox();
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
          await page.locator('[data-km-part="case-atlas"]').waitFor({ state: 'detached' });
        }
      }
      if (a.type === 'matching') {
        for (const i of a.pairs.keys()) await choose(page, 'match', `${i}/${i}`);
      } else if (a.type === 'multi') {
        for (const { id } of a.options.filter(({ correct }) => correct))
          await choose(page, 'toggle', id);
      } else {
        if (a.critical) {
          await page.getByRole('alert').getByText(a.alert, { exact: true }).waitFor();
          await choose(page, 'select', 'tid');
          await primary(page).click();
          await page.getByRole('alert').getByText(a.feedback, { exact: true }).waitFor();
        }
        await choose(page, 'select', a.options.find(({ correct }) => correct).id);
      }
      if (a.type !== 'matching' && !a.critical) {
        await primary(page).click();
        await part(page, 'basis');
        await choose(page, 'basis', a.relevant[0]);
      }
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
    await page.goto(base + game + 'osteoporose/mission-samtale');
    await stage(page, 'osteoporose', 'mission-samtale');
    await page.locator('.km-menu summary').click();
    await page.getByRole('button', { name: 'Notesbog', exact: true }).click();
    assert.equal(await page.locator('#kin-own-note').inputValue(), 'Min tidligere note');
    await page.keyboard.press('Escape');
    await button(page, 'ask', 'fald').click();
    await page.locator('.km-turn').waitFor();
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
  const { labGuides } = await import('../public/kinetic-mission-guide.js');
  const browser = await playwright[engine].launch();
  try {
    for (const [id, data] of Object.entries(missions)) {
      await completePatient(browser, id, data, false, labGuides);
      if (id === 'osteoporose' || id === 'diskusprolaps')
        await completePatient(browser, id, data, true, labGuides);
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
