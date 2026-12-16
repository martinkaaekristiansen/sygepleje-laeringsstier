import { esc } from './ui.js';

const assets = document.querySelector('meta[name="app-release"]')?.content;
const manifest = document.querySelector('link[rel="manifest"]')?.href;
const supported = Boolean(assets && manifest && 'serviceWorker' in navigator);
const standalone = matchMedia('(display-mode: standalone)');
const appleMobile =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const downloadIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';
export const INTERNET_MESSAGE =
  'Dette materiale kræver internetforbindelse. Du kan fortsætte med de øvrige aktiviteter offline.';
let installPrompt,
  registration,
  snapshot,
  options,
  dismissed,
  installed,
  lastCheck = 0;
let managementMessage = '',
  updateMessage = '';
let updating = false,
  clearing = false,
  sessionId;
const pending = new Map(),
  errors = new Map();

if (supported) {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    installPrompt = undefined;
    syncPwa();
  });
}

function runningAsApp() {
  return standalone.matches || navigator.standalone === true;
}

function request(worker, action, id, progress) {
  if (!worker) return Promise.resolve({ failed: true });
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    let timeout;
    const finish = (result) => {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(result);
    };
    const reset = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => finish({ failed: true }), action === 'hold' ? 45_000 : 25_000);
    };
    channel.port1.onmessage = ({ data }) => {
      if (data.progress) {
        progress?.(data.progress);
        reset();
      } else finish(data);
    };
    reset();
    try {
      worker.postMessage({ action, id, forAssets: assets }, [channel.port2]);
    } catch {
      finish({ failed: true });
    }
  });
}

const send = (action, id, progress) => request(registration?.active, action, id, progress);
const size = (bytes) =>
  bytes >= 1000000
    ? (bytes / 1000000).toLocaleString('da-DK', { maximumFractionDigits: 1 }) + ' MB'
    : Math.ceil(bytes / 1000).toLocaleString('da-DK') + ' kB';

function write(selector, markup) {
  const region = document.querySelector(selector);
  if (!region || region.dataset.content === markup) return;
  const focused = region.contains(document.activeElement) ? document.activeElement : null;
  const target = focused?.dataset.pwa || focused?.dataset.pwaFocus;
  const id = focused?.dataset.id;
  region.innerHTML = markup;
  region.dataset.content = markup;
  region.hidden = !markup;
  if (target) {
    const buttons = [...region.querySelectorAll('[data-pwa]:not(:disabled)')];
    const next = buttons.find(
      (button) => button.dataset.pwa === target && button.dataset.id === id,
    );
    (next || buttons[0] || region.querySelector('[tabindex="-1"]'))?.focus({ preventScroll: true });
  }
}

function instructions() {
  if (appleMobile)
    return '<p>Åbn siden i Safari. Hvis du er i en anden app, så kopiér sidens adresse til Safari.</p><ol><li>Tryk på delingsikonet.</li><li>Vælg <strong>Føj til hjemmeskærm</strong>. Rul ned i menuen, hvis du ikke kan se punktet med det samme.</li><li>Aktivér <strong>Åbn som webapp</strong>, hvis muligheden vises.</li><li>Tryk på <strong>Tilføj</strong>.</li></ol><p>Hvis dine fremskridt mangler i appen, kan du eksportere en sikkerhedskopi i Safari og indlæse den i appen under Min læring.</p>';
  if (/Android/.test(navigator.userAgent))
    return '<p>Åbn siden i Chrome. Tryk på menuen ⋮, vælg <strong>Installér app</strong> eller <strong>Føj til startskærm</strong>, og bekræft.</p>';
  return '<p>Åbn siden i Chrome eller Edge. Vælg installationsikonet i adresselinjen eller find <strong>Installér</strong> i browsermenuen. I nyere Safari på Mac kan du bruge <strong>Arkiv → Føj til Dock</strong>.</p>';
}

export function syncPwa() {
  if (!supported) return;
  write(
    '#pwa-install',
    installed || runningAsApp()
      ? ''
      : `
    <div><h2>Få Læringsstier som app</h2><p>Få nem adgang til dine læringsspil, cases og træningsopgaver direkte fra din hjemmeskærm.</p></div>
    <button class="secondary" type="button" data-pwa="install" aria-expanded="false" aria-controls="pwa-instructions">Installér app</button>
    <div id="pwa-instructions" hidden tabindex="-1">${instructions()}</div>`,
  );
  const waiting = registration?.waiting;
  write(
    '#pwa-update',
    waiting && waiting !== dismissed
      ? `
    <p><strong>En ny version af Læringsstier er klar.</strong></p>
    <button class="secondary" type="button" data-pwa="update"${updating || options?.inActivity() ? ' disabled' : ''}>Opdatér nu</button>
    <button class="text-button" type="button" data-pwa="later">Senere</button>
    ${options?.inActivity() ? '<p>Vend tilbage til forsiden, når du er klar til at opdatere.</p>' : ''}
    ${updateMessage ? `<p>${esc(updateMessage)}</p>` : ''}`
      : '',
  );
  const items = snapshot?.items || {};
  for (const card of document.querySelectorAll('[data-offline-card]')) {
    const id = card.dataset.offlineCard;
    const entry = Object.hasOwn(items, id) ? items[id] : undefined;
    const progress = pending.get(id);
    let markup = '';
    if (entry) {
      const external = entry.internet || card.dataset.external === 'true';
      if (progress) {
        markup = `<span role="status" tabindex="-1" data-pwa-focus="download">Downloader${progress.total ? ' · ' + Math.floor((progress.done / progress.total) * 100) + ' %' : ' …'}</span>`;
      } else if (entry.state === 'ready') {
        markup = `<span class="offline-ready" tabindex="-1">✓ ${external ? 'Tekst og opgaver offline · Eksternt materiale kræver internet' : 'Tilgængelig offline'}</span>`;
      } else {
        const label =
          errors.get(id) ||
          (entry.state === 'stale' ? 'Opdatering nødvendig' : 'Download til offlinebrug');
        markup = `<button class="text-button offline-action" type="button" data-pwa="download" data-id="${esc(id)}" aria-label="${esc(label + ' – ' + entry.title)}">${downloadIcon}${esc(label)}</button>
          <small>Op til ${size(entry.bytes)}${external ? ' · Eksternt materiale kræver internet' : ''}</small>`;
      }
    }
    write('[data-offline-card="' + CSS.escape(id) + '"]', markup);
  }
  write(
    '#pwa-downloads',
    snapshot
      ? `
    <h3 tabindex="-1">Offlineindhold</h3>
    <p>${snapshot.selected ? 'Ca. ' + size(snapshot.bytes) + ' downloadet.' : 'Du har ingen aktivitetsdownloads.'} Browseren kan frigøre plads ved at fjerne downloads.</p>
    ${
      snapshot.selected
        ? `<ul>${Object.entries(items)
            .filter(([, entry]) => entry.selected)
            .map(
              ([id, entry]) =>
                `<li><span>${esc(entry.title)}${entry.state === 'stale' ? ' · Opdatering nødvendig' : ''}</span><button type="button" class="text-button" data-pwa="remove" data-id="${esc(id)}" aria-label="${esc('Fjern ' + entry.title)}"${clearing ? ' disabled' : ''}>Fjern</button></li>`,
            )
            .join('')}</ul>
    <button class="secondary" type="button" data-pwa="clear"${clearing ? ' disabled' : ''}>Fjern alle aktivitetsdownloads</button>`
        : ''
    }
    ${managementMessage ? `<p role="status">${esc(managementMessage)}</p>` : ''}`
      : '',
  );
}

async function refresh() {
  const result = await send('status');
  if (result.items && navigator.onLine) void send('repair');
  snapshot = result.items ? result : undefined;
  syncPwa();
}

export function keepActivitySession(id) {
  sessionId = id;
  if (!registration?.active) return;
  if (!id) void send('release');
  else if (navigator.onLine) void send('hold', id);
}

function checkUpdates() {
  if (!navigator.onLine || !registration || Date.now() - lastCheck < 60000) return;
  lastCheck = Date.now();
  registration.update().catch(() => {});
}

export function startPwa(config) {
  if (!supported) return;
  options = config;
  standalone.addEventListener?.('change', syncPwa);
  const scope = manifest.slice(0, manifest.lastIndexOf('/') + 1);
  navigator.serviceWorker
    .register(scope + 'sw.js', { scope, updateViaCache: 'none' })
    .then((reg) => {
      registration = reg;
      const watch = () => {
        reg.installing?.addEventListener('statechange', syncPwa);
        syncPwa();
      };
      reg.addEventListener('updatefound', watch);
      watch();
      navigator.serviceWorker.ready.then(async () => {
        if (!navigator.serviceWorker.controller) await send('claim');
        void refresh();
        if (sessionId) keepActivitySession(sessionId);
      });
      window.addEventListener('online', () => {
        checkUpdates();
        void refresh();
      });
      window.addEventListener('pageshow', () => {
        checkUpdates();
        void refresh();
      });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          checkUpdates();
          void refresh();
        }
      });
      setInterval(checkUpdates, 30 * 60 * 1000);
    })
    .catch(() => {});
}

export async function pwaClick(button) {
  const { pwa, id } = button.dataset;
  if (pwa === 'install') {
    const prompt = installPrompt;
    installPrompt = undefined;
    if (prompt) {
      try {
        const choice = await prompt.prompt();
        if (choice?.outcome === 'accepted') installed = true;
        syncPwa();
        return;
      } catch {}
    }
    const guide = document.querySelector('#pwa-instructions');
    guide.hidden = !guide.hidden;
    button.setAttribute('aria-expanded', String(!guide.hidden));
    if (!guide.hidden) guide.focus();
  }
  if (pwa === 'later') {
    dismissed = registration.waiting;
    syncPwa();
  }
  if (pwa === 'update') {
    const waiting = registration.waiting;
    if (!waiting || updating || options.inActivity()) return;
    updating = true;
    updateMessage = '';
    syncPwa();
    try {
      if (!(await options.flush()) || options.inActivity()) {
        updateMessage = 'Gem dit arbejde, før du opdaterer.';
        return;
      }
      const result = await request(waiting, 'activate');
      if (result.otherTabs) updateMessage = 'Luk de andre Læringsstier-faner, og prøv igen.';
      else if (result.activating) {
        if (waiting.state !== 'activated')
          await new Promise((resolve) => {
            waiting.addEventListener('statechange', () => {
              if (['activated', 'redundant'].includes(waiting.state)) resolve();
            });
            setTimeout(resolve, 10000);
          });
        if (waiting.state === 'activated' && (await options.flush()) && !options.inActivity())
          location.reload();
        else updateMessage = 'Opdateringen blev afbrudt. Prøv igen.';
      } else updateMessage = 'Opdateringen kunne ikke gennemføres. Prøv igen.';
    } catch {
      updateMessage = 'Opdateringen kunne ikke gennemføres. Prøv igen.';
    } finally {
      updating = false;
      syncPwa();
    }
  }
  if (pwa === 'download' && !pending.has(id)) {
    errors.delete(id);
    pending.set(id, {});
    syncPwa();
    const result = await send('download', id, (progress) => {
      pending.set(id, progress);
      syncPwa();
    });
    pending.delete(id);
    if (!result.items)
      errors.set(
        id,
        result.quota ? 'Ikke nok plads · prøv igen' : 'Download mislykkedes – prøv igen',
      );
    if (result.items) snapshot = result;
    syncPwa();
  }
  if ((pwa === 'remove' || pwa === 'clear') && !clearing) {
    clearing = true;
    managementMessage = '';
    syncPwa();
    const result = await send(pwa, id);
    clearing = false;
    if (result.items) {
      snapshot = result;
      managementMessage =
        pwa === 'clear' ? 'Aktivitetsdownloads er fjernet.' : 'Download er fjernet.';
    } else managementMessage = 'Download kunne ikke fjernes. Prøv igen.';
    syncPwa();
  }
}
