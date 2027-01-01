const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
const entry = base + '#/sti/stue-13/nattevagt';
const drawer = 'Medicin til akut blødning';
const txa = /TXA \(tranexamsyre\).*mindske blødning.*nedbrydningen af blodkoagler/;
async function play(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1100, height: 710 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(60000);
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    window.weather = [];
    window.narration = [];
    AudioBufferSourceNode.prototype.start = function (...args) {
      start.apply(this, args);
      if (this.buffer) window.weather.push({ duration: this.buffer.duration, loop: this.loop });
      if (this.buffer?.duration > 30 && !this.loop) {
        const entry = { offset: args[1] || 0, ended: false };
        window.narration.push(entry);
        this.addEventListener('ended', () => (entry.ended = true));
      }
    };
  });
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
  const tune = async (n) => {
    await cmd('tune-' + n);
    await page.locator('.s-surface[aria-label*="Afspiller"]').waitFor();
    await expect(new RegExp('KANAL 0' + n));
    await page.waitForFunction(() => window.narration.filter((x) => !x.ended).length === 1);
  };
  const shot = async (label) => {
    if (process.env.STUE_SHOTS)
      await page.screenshot({
        path: 'artifacts/' + (mobile ? 'm' : 'd') + label + '.jpg',
        quality: 92,
      });
  };
  let heading = 0;
  async function look(n) {
    for (let i = 0; i < Math.abs(n - heading); i++)
      await page.keyboard.press(n > heading ? 'ArrowLeft' : 'ArrowRight');
    heading = n;
  }
  async function turn() {
    await act('turn');
    heading = 0;
  }
  async function inspect(id, match) {
    await spot(id);
    await expect(match);
    await close();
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
    await expect(/Alene på stue 13.*AKUTKALD SENDT.*INTET SVAR/);
    await expect(
      /opereret.*lynnedslag.*stormen.*på egen hånd.*13 minutter.*stabilisér Anna.*låse døren op og kalde på hjælp/,
    );
    await shot('intro');
    await page.waitForFunction(
      () =>
        window.weather.some((a) => a.loop && a.duration > 19) &&
        window.weather.some((a) => !a.loop && a.duration > 9),
    );
    assert.equal(await page.locator('.s-time span').textContent(), '13:00');
    await close();
    console.log('PASS storm audio, mission and timer', mobile);
    if (mobile) {
      await look(-5);
      await spot('drawers');
      await cmd('open-five');
      await cmd('take-key');
      await close();
      await page.reload();
      heading = 0;
      await page.getByText('Fortsæt vagten').waitFor();
      await shot('resume');
      await act('new');
      await shot('confirm');
      await act('fresh-start');
      await page.waitForSelector('.s-world canvas');
      assert.equal(await page.locator('.s-time span').textContent(), '13:00');
      assert.equal(await page.locator('.s-log b').textContent(), '0');
      assert.match(await page.locator('.s-task small').textContent(), /00 AF 13/);
      await spot('call');
      await expect(/Alene på stue 13/);
      await close();
      console.log('PASS restart with a saved round, clock and empty inventory');
    }
    await act('pause');
    await cmd('mute');
    await expect(/Slå lyd til/);
    await cmd('mute');
    await expect(/Slå lyd fra/);
    await close();
    if (mobile) {
      await spot('monitor');
      await expect(/Kanal 3/);
      await cmd('listen');
      await expect(/vindueskarmen til venstre for blodbanken/);
      await close();
      await expect(/Trykket falder/);
      await close();
      await look(9);
      await shot('window');
      await spot('radio');
      await expect(/Vælg en kanal/);
      assert.equal(await page.locator('[data-cmd^="tune-"]').count(), 4);
      await tune(1);
      await shot('receiver');
      await close();
      await look(0);
      await page.waitForFunction(
        () => parseInt(document.querySelector('.s-pocket').style.getPropertyValue('--played')) > 0,
      );
      await shot('pocket');
      await act('play');
      await act('listen');
      await expect(/På pause.*KANAL 01/);
      await cmd('play');
      assert.ok(await page.evaluate(() => window.narration.at(-1).offset > 0));
      await tune(2);
      await close();
      await act('pause');
      await page.waitForFunction(() => window.narration.every((x) => x.ended));
      await close();
      await act('mute');
      await page.waitForFunction(() => window.narration.every((x) => x.ended));
      await act('mute');
      await act('listen');
      await expect(/Afspiller.*KANAL 02/);
      await tune(3);
      await close();
      console.log('PASS radio, minimize, reopen, audio resume, mute and channel change');
    }
    if (!mobile) {
      await inspect('door', /Døren er låst.*kritisk syg/);
      await spot('drawers');
      await cmd('open-sim');
      await expect(/Koden er blodtabet i ml/);
      await cmd('hint');
      await cmd('morehint');
      await expect(new RegExp(drawer));
      await close();
      await spot('chart');
      await cmd('flip');
      await expect(/40 ml/);
      await expect(new RegExp(drawer));
      await close();
      await inspect('cart', new RegExp(drawer + '.*STYRKE'));
      await inspect('blood', /Ubekræftet/);
      await spot('iv');
      await expect(/Væske og osmose/);
      await cmd('hint');
      await expect(/gennemsigtigt ark/);
      await close();
      await spot('monitor');
      await expect(/Trykket falder/);
      await expect(/Kanal 3/);
      await cmd('hint');
      await expect(/vægopslag/);
      await cmd('morehint');
      await expect(/uret på bagvæggen/);
      await cmd('back');
      await expect(/Trykket falder/);
      await close();
    } else {
      await turn();
      await inspect('cupboard', /LÅST/);
      await look(-5);
      await inspect('poster', /Middelblodtryk/);
      await look(5);
      await inspect('light', /folie/);
      await turn();
    }
    await spot('bed');
    await shot('bed');
    await close();
    await inspect('band', /SIM-713/);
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
      await inspect('blood', /Tom prøveholder/);
    }
    console.log('PASS observations, ID, chart, drain', mobile);
    await look(-5);
    await spot('drawers');
    await expect(new RegExp(drawer));
    assert.match(
      await page.locator('[data-cmd=open-sim]').getAttribute('aria-label'),
      new RegExp(drawer),
    );
    await shot('drawers');
    await cmd('open-two');
    await cmd('drawers');
    await cmd('open-four');
    await expect(/AFVENTER SVAR/);
    assert.equal(await page.locator('[data-cmd^="bag-"]').count(), 0);
    await close();
    await spot('drawers');
    await cmd('open-five');
    await shot('key');
    await cmd('take-key');
    await cmd('drawers');
    if (mobile) {
      await cmd('open-three');
      await cmd('take-film');
      await cmd('drawers');
    }
    await cmd('open-sim');
    await expect(new RegExp(drawer));
    await expect(/Koden er blodtabet i ml.*02\.13.*02\.00/);
    await shot('lock');
    assert.doesNotMatch(await dialog.getAttribute('aria-label'), /340 ml|300 ml/);
    await cmd('check');
    await expect(/Låst.*papirjournalen.*drænmålingen/);
    for (let i = 0; i < 3; i++) await cmd('up-0');
    await cmd('finds');
    await cmd('notes');
    await expect(/340 ml/);
    await cmd('back');
    await cmd('check');
    await expect(new RegExp(drawer));
    await expect(txa);
    await shot('ampoule');
    await cmd('take-vial');
    await expect(txa);
    await expect(/100 mg/);
    await shot('txa');
    await close();
    await inspect('cart', /Dosis til Anna/);
    if (mobile) {
      await look(-13);
      await spot('chartAB');
      await expect(/Kanal 1/);
      await expect(/Anti-D/);
      await shot('legend');
      await close();
      for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowDown');
      await shot('floor');
      await spot('floor');
      await cmd('take-paper');
      await expect(/1.000 mg/);
      await shot('paper');
      await close();
      await page.locator('[data-station=floor]').waitFor({ state: 'hidden' });
      await look(-5);
    }
    await turn();
    await shot('rear');
    await spot('cupboard');
    await cmd('open-cupboard');
    await shot('tube');
    await cmd('take-tube');
    await expect(/SIM-713/);
    await expect(/Kanal 1/);
    await close();
    if (mobile) {
      await look(5);
      await spot('light');
      await cmd('take-osmosis');
      await expect(/Kanal 2/);
      await expect(/Hypoton/);
      await shot('osmosis');
      await close();
      await turn();
    } else {
      await page.reload();
      await page.getByText('Fortsæt vagten').waitFor();
      await shot('resume');
      await act('new');
      await act('cancel');
      await act('start');
      await page.locator('.s-world canvas').waitFor();
      heading = 0;
      await act('notes');
      await expect(/Dine fund  ·  3/);
      await cmd('finds');
      await cmd('read-vial');
      await expect(txa);
      await close();
    }
    console.log(
      'PASS drawer search, combination lock, rear wall',
      mobile ? 'with clues' : 'without clues',
    );
    await spot('monitor');
    await cmd('chain-1');
    await cmd('check');
    await expect(/hjertet/);
    if (mobile) {
      await cmd('listen');
      await tune(3);
      await close();
      await expect(/hjertet/);
    }
    await cmd('chain-1');
    await cmd('chain-0');
    if (mobile) {
      await cmd('finds');
      await cmd('read-curve');
      await expect(/Kanal 3/);
      await expect(/Blodvolumen/);
      await cmd('listen');
      await tune(2);
      await close();
      await expect(/Blodvolumen/);
      await cmd('finds');
      await cmd('back');
    }
    for (let i = 1; i < 4; i++) await cmd('chain-' + i);
    await shot('flow');
    await cmd('check');
    await expect(/Kredsløbssvigt/);
    await close();
    await look(-5);
    await spot('cart');
    await expect(/Dosis til Anna/);
    await cmd('check');
    await expect(/styrken/);
    if (mobile) {
      for (const [field, steps] of [
        ['volume', 25],
        ['minutes', 30],
      ]) {
        const area = await page.locator('[data-cmd=slide-' + field + ']').boundingBox();
        await page.touchscreen.tap(area.x + (area.width * 10) / steps, area.y + area.height / 2);
      }
    } else {
      await drag('slide-volume', 10 / 25);
      await drag('slide-minutes', 10 / 30);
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
    await look(-2);
    await spot('iv');
    await expect(/Kanal 2/);
    await cmd('check');
    await expect(/partikler/);
    for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) await cmd('cell-' + i);
    await shot('water');
    await cmd('check');
    await expect(/krystalloid/);
    await close();
    await look(5);
    await inspect('right', /tape/);
    async function card() {
      await spot('left');
      await cmd('take-match');
      await expect(/Kanal 4/);
      await expect(/donorer/);
      await close();
    }
    if (mobile) {
      await card();
      await act('notes');
      await cmd('finds');
      await shot('inventory');
      const descriptions = {
        vial: txa,
        key: /Messingnøglen åbner/,
        tube: /Tjek navn og ID/,
        curve: /Figuren viser/,
        legend: /Plakaten viser/,
        match: /Kortet viser/,
        film: /Hold folien/,
        osmosis: /ændrer de størrelse/,
        paper: /Formlerne hjælper/,
      };
      for (const [id, description] of Object.entries(descriptions)) {
        await cmd('read-' + id);
        await expect(description);
        await cmd('finds');
      }
      await close();
      console.log('PASS all nine inventory descriptions');
    }
    await spot('blood');
    await expect(/Kanal 1/);
    await cmd('check');
    await expect(/tre felter/);
    for (let i = 0; i < 3; i++) await cmd('well-' + i);
    await cmd('group');
    await cmd('rh');
    await shot('blood');
    await cmd('check');
    await expect(/Blodtypen er bekræftet/);
    await close();
    await look(-5);
    await spot('drawers');
    await cmd('open-four');
    await expect(/Kanal 1/);
    await shot('seal');
    await cmd('check');
    await expect(/Låst/);
    await cmd('dial-more');
    await cmd('check');
    await expect(/Låst/);
    await cmd('finds');
    await cmd('notes');
    await expect(/A RhD-negativ/);
    await cmd('back');
    await cmd('sign-down');
    await cmd('check');
    await expect(/Blodskuffe 04/);
    await expect(/Kanal 4/);
    assert.equal(await page.locator('[data-cmd^="bag-"]').count(), 8);
    await cmd('check');
    await expect(/Vælg én pose/);
    await cmd('bag-2');
    await cmd('check');
    await expect(mobile ? /donorkortet under Fund/ : /i stuen/);
    await shot('wrongbag');
    if (mobile) {
      await cmd('listen');
      await tune(4);
      await close();
      await expect(/donorkortet under Fund/);
      await cmd('finds');
      await cmd('read-match');
      await expect(/donorer/);
      await expect(/Kanal 4/);
      await cmd('listen');
      await cmd('off');
      assert.equal(await page.locator('.s-pocket').isVisible(), false);
      await page.waitForFunction(() => window.narration.every((x) => x.ended));
      await cmd('finds');
      await cmd('back');
    } else {
      await page.reload();
      heading = 0;
      await act('start');
      await spot('drawers');
      await cmd('open-four');
      await expect(/Blodskuffe 04/);
    }
    const donor = mobile ? '0−' : 'A−';
    await cmd('bag-1');
    await cmd(mobile ? 'bag-0' : 'bag-3');
    assert.equal(await page.locator('[data-cmd^="bag-"][aria-label$="valgt"]').count(), 1);
    await shot('units');
    await cmd('check');
    await expect(/Blodtypen passer/);
    await expect(new RegExp('Valgt øvepose.*' + donor));
    await expect(/Revurdér Anna ved sengen/);
    console.log('PASS type-locked drawer, single blood unit, contextual hint', donor);
    if (mobile) {
      await cmd('go-bed');
    } else {
      await close();
      await inspect('door', /Døren er låst.*AFVENTER NY ABCDE/);
      await act('hint');
      await expect(/Hvordan har Anna det nu/);
      await close();
      await spot('bed');
    }
    await expect(/104\/66.*Midlertidigt stabil/);
    await shot('reassessed');
    await close();
    await act('hint');
    await expect(/sedlen/);
    await close();
    await look(-4);
    await spot('door');
    await cmd('name');
    await cmd('check');
    await expect(/cifrene/);
    await cmd('id');
    await cmd('check');
    await expect(/Nødstrøm ved døren.*ikke givet blod.*Lås døren op og kald på hjælp/);
    await shot('rescue');
    await cmd('rescue');
    await expect(/Døren er åben/);
    await shot('won');
    console.log('Time remaining', await page.locator('.s-time span').textContent());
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
    await shot('failed');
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
