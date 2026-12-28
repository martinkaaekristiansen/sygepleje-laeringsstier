const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
const entry = base + '#/sti/stue-13/nattevagt';
async function play(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1100, height: 710 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url());
  });
  const tap = async (sel) => {
    const el = page.locator(sel).last();
    await el[mobile ? 'tap' : 'click']();
  };
  const cmd = (id) => tap('[data-cmd="' + id + '"]'),
    act = (id) => tap('[data-act="' + id + '"]'),
    spot = (id) => tap('[data-station="' + id + '"]');
  const close = () => cmd('close');
  const dialog = page.locator('.s-surface');
  const expect = async (regex) => assert.match(await dialog.getAttribute('aria-label'), regex);
  const shot = async (label) => {
    if (process.env.STUE_SHOTS)
      await page.screenshot({
        path: 'artifacts/' + (mobile ? 'm' : 'd') + label + '.jpg',
        quality: 92,
      });
  };
  async function go(id) {
    if (await page.locator('[data-station="' + id + '"]').isVisible()) await spot(id);
    else {
      await act('notes');
      await cmd('map');
      await cmd('go-' + id);
    }
  }
  const drag = async (action, to, vertical = false) => {
    const b = await page.locator('[data-cmd="' + action + '"]').boundingBox();
    const x = b.x + b.width * 0.5,
      y = b.y + b.height * 0.5;
    await page.mouse.move(b.x + 5, y);
    await page.mouse.down();
    await page.mouse.move(vertical ? x : b.x + b.width * to, vertical ? b.y + b.height * to : y, {
      steps: 4,
    });
    await page.mouse.up();
  };
  try {
    await page.goto(mobile ? entry : base);
    if (!mobile) {
      await tap('[data-semester="5"]');
      await tap('[data-open="stue-13"]');
      await page.waitForURL(entry);
    }
    await act('start');
    await page.waitForSelector('.s-world canvas');
    assert.equal(await page.locator('.s-world.simple').count(), 0);
    await spot('call');
    await expect(/Kald modtaget/);
    await close();
    await act('pause');
    await cmd('mute');
    await expect(/Slå lyd til/);
    await close();
    if (!mobile) {
      await go('door');
      await expect(/mangler spor/);
      await close();
      await go('chart');
      await cmd('flip');
      await expect(/40 ml/);
      await close();
      await go('cart');
      await expect(/mangler spor/);
      await close();
      await go('blood');
      await expect(/armbånd/);
      await close();
    }
    await spot('bed');
    await shot('bed');
    await close();
    await spot('band');
    await expect(/SIM-713/);
    await close();
    await spot('drain');
    await cmd('check');
    await expect(/øjenhøjde/);
    if (mobile) for (let i = 0; i < 7; i++) await cmd('level-more');
    else await drag('gauge', 0.4, true);
    await expect(/340 ml/);
    await shot('drain');
    await cmd('check');
    await expect(/Friskt blod/);
    await close();
    if (mobile) {
      await spot('chart');
      await cmd('flip');
      await close();
    } else {
      await page.reload();
      await page.getByText('Fortsæt vagten').waitFor();
      await act('start');
      await page.locator('.s-world canvas').waitFor();
    }
    console.log('PASS observations, ID, chart, drain', mobile);
    await spot('monitor');
    await cmd('chain-1');
    await cmd('check');
    await expect(/Start med/);
    await cmd('chain-1');
    for (let i = 0; i < 4; i++) await cmd('chain-' + i);
    await shot('flow');
    await cmd('check');
    await expect(/Kredsløbssvigt/);
    await close();
    await go('cart');
    await cmd('check');
    await expect(/stigningen/);
    for (let i = 0; i < 3; i++) await cmd('up-0');
    await cmd('check');
    await expect(/Dobbeltkontrol/);
    await cmd('check');
    await expect(/styrken/);
    if (mobile) {
      await cmd('slide-volume');
      await cmd('slide-minutes');
    } else {
      await drag('slide-volume', 0.5);
      await drag('slide-minutes', 0.5);
    }
    await cmd('more-minutes');
    await cmd('check');
    await expect(/korteste tid/);
    await cmd('less-minutes');
    await shot('dose');
    await cmd('check');
    await expect(/fibrinolyse/);
    await close();
    console.log('PASS circulation, lock, pump', mobile);
    await go('iv');
    await cmd('check');
    await expect(/partikler/);
    for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) await cmd('cell-' + i);
    await shot('water');
    await cmd('check');
    await expect(/krystalloid/);
    await close();
    await go('blood');
    await cmd('check');
    await expect(/tre felter/);
    for (let i = 0; i < 3; i++) await cmd('well-' + i);
    await cmd('group');
    await cmd('rh');
    await shot('blood');
    await cmd('check');
    await cmd('bag-2');
    await cmd('check');
    await expect(/D-antigen/);
    for (const i of [2, 0, 3]) await cmd('bag-' + i);
    await cmd('check');
    await expect(/Blodbanken svarer/);
    await close();
    await act('hint');
    await expect(/afvi|afvig|rækkefølge/);
    await close();
    await go('door');
    await cmd('name');
    await cmd('check');
    await expect(/rækkefølgen/);
    await cmd('id');
    await cmd('check');
    await expect(/Døren er åben/);
    await shot('won');
    await cmd('home');
    await page.waitForSelector('#catalog-title');
    await page.goto(entry);
    await page.getByText('Spil igen').waitFor();
    assert.deepEqual(errors, []);
    console.log(
      'PASS complete game, wrong answers, recovery and saved finish',
      mobile ? 'touch' : 'desktop',
    );
  } catch (e) {
    console.error(await dialog.getAttribute('aria-label', { timeout: 1000 }).catch(() => ''));
    throw e;
  } finally {
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    await play(browser, false);
    await play(browser, true);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
