const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  symlink,
  writeFile,
} = require('node:fs/promises');
const { chromium, webkit, devices } = require('playwright');

const prefix = '/sygepleje-laeringsstier/';
const dose = 'doedelig-dosis';
const medication = 'medicinregning';
const quiz = 'farmakologi-medicinhaandtering-3semester-v1';
const kinetic = 'naar-kroppen-svigter';
const output = path.resolve(process.env.PWA_OUTPUT || 'artifacts/browser/pwa');
const readJSON = async (file) => JSON.parse(await readFile(file, 'utf8'));
const getCard = (page, id) => page.locator('[data-offline-card="' + id + '"]');
const screenshot = (page, name) => page.screenshot({ path: path.join(output, name + '.png') });

async function ready(page) {
  await page.waitForFunction(
    async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return reg?.active?.state === 'activated';
    },
    null,
    { timeout: 15000 },
  );
}

async function go(page, base, hash = '#/') {
  await page.goto(base + hash);
  await page.locator('#main-content').waitFor();
}

async function select(page, semester) {
  await page.locator('.semesters [data-semester="' + semester + '"]').click();
}

async function download(page, id) {
  const card = getCard(page, id);
  await card
    .getByRole('button', { name: /Download til offlinebrug|Opdatering nødvendig|prøv igen/ })
    .click();
  await card.getByText('Tilgængelig offline').waitFor({ timeout: 45000 });
}

async function update(page) {
  await page.evaluate(async () =>
    (await navigator.serviceWorker.getRegistration()).update().then(() => {}),
  );
}

async function basicBrowser(browser, base, catalog, engine, disconnect) {
  const context = await browser.newContext(engine === 'webkit' ? devices['iPhone 13'] : {});
  try {
    const page = await context.newPage();
    await go(page, base);
    await ready(page);
    const workerInfo = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return [reg.scope, reg.active.scriptURL, reg.updateViaCache];
    });
    assert.deepEqual(workerInfo, [base, base + 'sw.js', 'none']);
    const manifestResponse = await context.request.get(base + 'manifest.webmanifest');
    assert.match(manifestResponse.headers()['content-type'], /^application\/manifest\+json/);
    const manifest = await manifestResponse.json();
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.orientation, 'any');
    assert.equal(manifest.lang, 'da-DK');
    assert.equal(new URL(manifest.start_url, manifestResponse.url()).href, base);
    assert.equal(new URL(manifest.scope, manifestResponse.url()).href, base);
    for (const icon of manifest.icons) {
      const response = await context.request.get(new URL(icon.src, manifestResponse.url()).href);
      assert.match(response.headers()['content-type'], /^image\/png/);
      const buffer = await response.body();
      assert.equal(icon.sizes, buffer.readUInt32BE(16) + 'x' + buffer.readUInt32BE(20));
      assert.match(icon.purpose, /maskable/);
    }
    const swResponse = await context.request.get(base + 'sw.js');
    assert.match(swResponse.headers()['content-type'], /javascript/);
    assert.ok((await swResponse.text()).includes(catalog.version));
    if (engine === 'chromium') {
      const cdp = await context.newCDPSession(page);
      const { parsed, errors } = await cdp.send('Page.getAppManifest');
      assert.equal(parsed.scope, base);
      assert.deepEqual(errors, []);
      const keys = await page.evaluate(async () => {
        const name = (await caches.keys()).find((name) => name.includes(':release:'));
        return (await (await caches.open(name)).keys()).map(
          (request) => new URL(request.url).pathname,
        );
      });
      assert.equal(keys.length, catalog.shell.length);
      assert.ok(keys.every((file) => !/three\.|-game\.js|galleri/.test(file)));
    } else {
      await page.getByRole('button', { name: 'Installér app' }).click();
      await page.getByText('Tryk på delingsikonet.').waitFor();
      await screenshot(page, 'iphone-installation');
    }

    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    if (disconnect) await disconnect();
    else await context.setOffline(true);
    const cachedPage = await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(cachedPage.fromServiceWorker(), true);
    await page.locator('#catalog-title').waitFor();
    assert.equal(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)), true);
    await select(page, 3);
    await page.locator('[data-open="' + quiz + '"]').waitFor();
    await page.locator('[data-open="' + quiz + '"]').click();
    await page.locator('#lesson-heading').waitFor();
    await page.locator('[data-answer]').first().click();
    await page.locator('[data-answer].chosen').first().waitFor();
    await page.reload();
    await page
      .locator('[data-answer][aria-pressed="true"], [data-answer].chosen, #feedback-0')
      .first()
      .waitFor();
    assert.equal(
      await page.evaluate(async (id) => {
        const db = await new Promise((resolve) => {
          const request = indexedDB.open('laeringsstier-v2');
          request.onsuccess = () => resolve(request.result);
        });
        return new Promise((resolve) => {
          const request = db.transaction('records').objectStore('records').get('progress');
          request.onsuccess = () => resolve(Object.keys(request.result[id].answers).length);
        });
      }, quiz),
      1,
    );
    const { builtins } = await import('../public/model.js');
    const quizPath = builtins.find((entry) => entry.id === quiz);
    for (const [index, question] of quizPath.steps[0].questions.entries()) {
      await page.locator('[data-answer="' + index + ':' + question.correct + '"]').click();
    }
    await page.locator('[data-action="complete"]').click();
    await page.waitForURL((value) =>
      decodeURIComponent(value.hash).endsWith('/' + quizPath.steps[1].id),
    );
    const reflectionPath = builtins.find((entry) => entry.semester === 5);
    const reflection = reflectionPath.steps.find((step) => step.type === 'reflection');
    const reflectionUrl =
      base + '#/sti/' + reflectionPath.id + '/' + encodeURIComponent(reflection.id);
    await page.goto(reflectionUrl);
    await page.locator('#reflection').fill('Min faglige refleksion gemmes offline.');
    await page.getByRole('link', { name: 'Min læring' }).click();
    await page.getByRole('heading', { name: 'Min læring', exact: true }).waitFor();
    await page.goto(reflectionUrl);
    await page.reload();
    assert.equal(
      await page.locator('#reflection').inputValue(),
      'Min faglige refleksion gemmes offline.',
    );
    if (engine === 'webkit') {
      await page.setViewportSize({ width: 844, height: 390 });
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        true,
      );
    }
  } finally {
    await context.close();
  }
}

async function offlineGames(browser, base, catalog, root) {
  const { builtins } = await import('../public/model.js');
  const context = await browser.newContext({ acceptDownloads: true });
  try {
    const page = await context.newPage();
    await go(page, base);
    await ready(page);

    const medicationFile = catalog.activities[medication].files.find((file) =>
      file.endsWith('/medication-bank.js'),
    );
    await select(page, 3);
    await rename(path.join(root, medicationFile), path.join(root, medicationFile + '.hidden'));
    await getCard(page, medication)
      .getByRole('button', { name: /Download til offlinebrug/ })
      .click();
    await getCard(page, medication).getByText('Download mislykkedes – prøv igen').waitFor();
    await rename(path.join(root, medicationFile + '.hidden'), path.join(root, medicationFile));

    const cdp = await context.newCDPSession(page);
    const origin = new URL(base).origin;
    const { usage } = await cdp.send('Storage.getUsageAndQuota', { origin });
    await cdp.send('Storage.overrideQuotaForOrigin', { origin, quotaSize: Math.ceil(usage) + 32 });
    await getCard(page, medication)
      .getByRole('button', { name: /prøv igen/ })
      .click();
    await getCard(page, medication)
      .getByText(/Ikke nok plads|Download mislykkedes/)
      .waitFor();
    await cdp.send('Storage.overrideQuotaForOrigin', { origin });

    for (const entry of builtins.filter((entry) => catalog.activities[entry.id].bytes)) {
      await select(page, entry.semester);
      await download(page, entry.id);
    }
    await page.evaluate(() =>
      localStorage.setItem('laeringsstier-blood-audio-v1', '{"enabled":true}'),
    );
    await context.setOffline(true);
    await page.close();
    const restored = await context.newPage();
    const mounts = {
      'kreatininets-rejse': '.creatinine-game [data-cr=start]',
      'blodcellens-rejse': '.blood-game',
      'find-vej-kredsloeb': '.circulation-learning',
      'fordoejelsens-vilde-rejse': '.digestion-game',
      'iltens-rejse': '.oxygen-game',
      'doedelig-dosis': '.dose-game',
      medicinregning: '.medication-training',
      'naar-kroppen-svigter': '.kin-game',
      'bag-sygdommen': '.age-game',
      'kroppen-indefra': '.atlas [data-start]',
      'hvad-ser-patienten': '.vision-game .v-view canvas',
      'stue-13': '.s13 [data-act=start]',
    };
    for (const entry of builtins) {
      await go(restored, base, '#/sti/' + entry.id + '/' + entry.steps[0].id);
      await restored.locator(mounts[entry.id] || '#lesson-heading').waitFor();
      if (entry.id === medication) await screenshot(restored, 'medicinregning-offline');
      console.log('Offline åbning:', entry.title);
    }
    await go(restored, base, '#/min-laering');
    await restored.getByText('Offlineindhold og sikkerhedskopi').click();
    const management = restored.locator('#pwa-downloads');
    await management.getByRole('button', { name: 'Fjern Medicinregning' }).click();
    await management
      .getByRole('button', { name: 'Fjern Medicinregning' })
      .waitFor({ state: 'detached' });
    await management.getByRole('button', { name: 'Fjern alle aktivitetsdownloads' }).click();
    await management.getByText('Aktivitetsdownloads er fjernet.').waitFor();
    const exportEvent = restored.waitForEvent('download');
    await restored.getByRole('button', { name: 'Hent sikkerhedskopi' }).click();
    const backup = await readJSON(await (await exportEvent).path());
    assert.equal(backup.localGameData['laeringsstier-blood-audio-v1'], '{"enabled":true}');
    assert.equal(backup.state.progress[medication].started, true);

    // A transfer preserves progress and game data in an independent browser context.
    const fresh = await browser.newContext();
    try {
      const target = await fresh.newPage();
      await go(target, base, '#/min-laering');
      await target.getByText('Offlineindhold og sikkerhedskopi').click();
      const step = backup.state.paths.find((entry) => entry.id === quiz).steps[0];
      step.media = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      target.once('dialog', (dialog) => dialog.accept());
      const reloaded = target.waitForNavigation({ waitUntil: 'domcontentloaded' });
      await target.locator('#learning-backup-file').setInputFiles({
        name: 'backup.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(backup)),
      });
      await reloaded;
      await target.locator('#main-content').waitFor();
      assert.equal(
        await target.evaluate(() => localStorage.getItem('laeringsstier-blood-audio-v1')),
        '{"enabled":true}',
      );
      await ready(target);
      await fresh.setOffline(true);
      await target.goto(base + '#/sti/' + quiz + '/' + step.id);
      await target.locator('#lesson-heading').waitFor();
      await target.getByRole('button', { name: /Åbn video/ }).click();
      await target
        .getByText('Dette materiale kræver internetforbindelse.', { exact: false })
        .waitFor();
    } finally {
      await fresh.close();
    }

    const missingFile = path.join(root, catalog.assets, 'medication-game.js');
    await rename(missingFile, missingFile + '.hidden');
    try {
      await restored.goto(base + '?uden-download#/sti/' + medication);
      await restored
        .getByText('Aktiviteten er ikke hentet til offlinebrug.', { exact: false })
        .waitFor();
      await restored.getByRole('link', { name: 'Tilbage til kataloget' }).click();
    } finally {
      await rename(missingFile + '.hidden', missingFile);
    }

    // Eviction of an individual file invalidates its marker.
    await context.setOffline(false);
    await restored.reload();
    await select(restored, 3);
    await download(restored, medication);
    await restored.evaluate(async (hash) => {
      const key = (await caches.keys()).find((name) => name.endsWith(':downloads'));
      const cache = await caches.open(key);
      const file = (await cache.keys()).find((request) => request.url.endsWith(hash));
      await cache.delete(file);
    }, catalog.entries[medicationFile].sha256);
    await restored.reload();
    await getCard(restored, medication).getByText('Opdatering nødvendig').waitFor();
  } finally {
    await context.close();
  }
}

async function updateRelease(browser, base, previous, root, work) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => {
      const original = window.matchMedia.bind(window);
      window.matchMedia = (query) =>
        query === '(display-mode: standalone)'
          ? { matches: true, addEventListener() {} }
          : original(query);
    });
    await go(page, base, '#/?semester=2');
    await ready(page);
    await page.reload();
    await screenshot(page, 'appvisning');
    await download(page, kinetic);
    const oldModule = previous.assets + '/kinetic-course-osteoporose.js';
    await page.evaluate(async (sha) => {
      const cache = await caches.open(
        (await caches.keys()).find((name) => name.endsWith(':downloads')),
      );
      const key = (await cache.keys()).find((request) => request.url.endsWith(sha));
      if (!key || !(await cache.delete(key))) throw Error('Expected downloaded module');
    }, previous.entries[oldModule].sha256);
    const other = await context.newPage();
    await go(other, base, '#/?semester=2');

    const fixture = path.join(work, 'next');
    await mkdir(fixture);
    for (const entry of ['public', 'scripts', 'package.json', 'vendor-manifest.json'])
      await cp(entry, path.join(fixture, entry), { recursive: true });
    await symlink(path.resolve('node_modules'), path.join(fixture, 'node_modules'));
    const nextModule = path.join(fixture, 'public/kinetic-course-osteoporose.js');
    await writeFile(
      nextModule,
      (await readFile(nextModule, 'utf8')) + '\n// Later production release\n',
    );
    execFileSync(process.execPath, ['scripts/build.js'], { cwd: fixture, stdio: 'pipe' });
    const next = await readJSON(path.join(fixture, 'dist/offline-catalog.json'));
    assert.notEqual(next.assets, previous.assets);

    const { builtins } = await import('../public/model.js');
    const activity = builtins.find((entry) => entry.id === kinetic);
    await go(page, base, '#/sti/' + kinetic + '/' + activity.steps[0].id);
    await page.locator('.kin-game').waitFor();
    await page.waitForFunction(async (file) => {
      const name = (await caches.keys()).find((name) => name.includes(':session:'));
      return name && Boolean(await (await caches.open(name)).match(new URL(file, location.href)));
    }, oldModule);
    const sw = await readFile(path.join(fixture, 'dist/sw.js'));
    await writeFile(path.join(root, 'sw.js'), sw);
    await update(page);
    await page.waitForFunction(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return !reg.installing && !reg.waiting;
    });
    await page.reload();
    await page.locator('.kin-game').waitFor();

    await cp(path.join(fixture, 'dist'), root, { recursive: true });
    await rm(path.join(root, previous.assets), { recursive: true });
    await update(page);
    const banner = page.locator('#pwa-update');
    await banner.getByText('En ny version af Læringsstier er klar.').waitFor();
    assert.equal(await banner.getByRole('button', { name: 'Opdatér nu' }).isDisabled(), true);
    await screenshot(page, 'opdatering-i-aktivitet');
    // Force an old lazy import for a module that has never been opened.
    await page.evaluate(async (file) => {
      await import(new URL(file, location.href).href);
    }, oldModule);
    await page.locator('a.site-brand').click();
    await banner.getByRole('button', { name: 'Opdatér nu' }).click();
    await banner.getByText('Luk de andre Læringsstier-faner, og prøv igen.').waitFor();
    await screenshot(page, 'opdatering');
    await other.close();
    await banner.getByRole('button', { name: 'Opdatér nu' }).click();
    await page.waitForFunction(
      (assets) => document.querySelector('meta[name=app-release]').content === assets,
      next.assets,
    );
    await getCard(page, kinetic).getByText('Opdatering nødvendig').waitFor();
    await download(page, kinetic);
    await context.setOffline(true);
    await page.reload();
    await page.locator('#catalog-title').waitFor();
    assert.equal(await page.getByRole('button', { name: 'Installér app' }).count(), 0);
  } finally {
    await context.close();
  }
}

(async () => {
  await mkdir(output, { recursive: true });
  const work = await mkdtemp(path.join(output, 'fixture-'));
  const root = path.join(work, 'site');
  await cp('dist', root, { recursive: true });
  const catalog = await readJSON(path.join(root, 'offline-catalog.json'));
  const { startStaticServer } = await import('../scripts/static-server.js');
  const server = await startStaticServer({ root, prefix });
  try {
    const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
    try {
      await basicBrowser(browser, server.url, catalog, 'chromium');
      console.log('Chromium: start, offline genindlæsning og quiz bestået');
      await offlineGames(browser, server.url, catalog, root);
      console.log('Chromium: individuelle aktiviteter og sikkerhedskopi bestået');
      const unsupported = await browser.newContext({ serviceWorkers: 'block' });
      try {
        const page = await unsupported.newPage();
        await page.addInitScript(() => delete Navigator.prototype.serviceWorker);
        await go(page, server.url);
        assert.equal(await page.getByRole('button', { name: 'Installér app' }).count(), 0);
      } finally {
        await unsupported.close();
      }
      if (!process.env.PWA_SKIP_WEBKIT) {
        const webkitServer = await startStaticServer({ root, prefix });
        const disconnect = () => new Promise((resolve) => webkitServer.close(resolve));
        let safari;
        try {
          safari = await webkit.launch();
          // WebKit's setOffline can reject navigation before the worker gets
          // the request. Stop the origin and assert the document came from SW.
          await basicBrowser(safari, webkitServer.url, catalog, 'webkit', disconnect);
          console.log('WebKit: installationsvejledning, frakoblet server og quiz bestået');
        } finally {
          await safari?.close();
          if (webkitServer.listening) await disconnect();
        }
      }
      await updateRelease(browser, server.url, catalog, root, work);
    } finally {
      await browser.close();
    }
    console.log(
      'PWA: manifest, Pages scope, offline catalog and activities, quota, eviction, backup and staged update verified.',
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(work, { force: true, recursive: true });
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
