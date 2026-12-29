import { cardDetails, coverURL } from './activity-cards.js';
import { activityRoute, learningOverview } from './learning-status.js';
import { semesterSubjects, filterPaths } from './subjects.js';
import { esc } from './ui.js';

const heroImage = new URL('./intro-heart.webp', import.meta.url).href;
const heroSmall = new URL('./intro-heart-small.webp', import.meta.url).href;
const arrow = '<span class="action-arrow" aria-hidden="true">→</span>';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function cover(details, { thumbnail = false } = {}) {
  const { cover: name, alt } = details;
  const src = thumbnail ? coverURL(name, true) : coverURL(name);
  const variants =
    name === 'default' || thumbnail
      ? ''
      : ` srcset="${coverURL(name, true)} 352w, ${src} 704w" sizes="(max-width: 599px) calc(100vw - 32px), (max-width: 999px) 46vw, 380px"`;
  return `<img class="activity-cover" src="${src}"${variants} width="704" height="396" alt="${thumbnail ? '' : esc(alt)}" loading="lazy" decoding="async" data-cover>`;
}

export function replaceMissingCover(event) {
  const img = event.target;
  if (!img.matches?.('[data-cover]') || img.src === coverURL('default')) return;
  img.removeAttribute('srcset');
  img.removeAttribute('sizes');
  img.alt = '';
  img.src = coverURL('default');
}

function actions(id, title, link) {
  return `<span class="activity-actions">${link}
    <button type="button" class="secondary share-activity" data-share="${esc(id)}" aria-label="Del ${esc(title)}">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M8.7 10.6 15.3 7M8.7 13.4l6.6 3.6"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5.5" r="3"/><circle cx="18" cy="18.5" r="3"/>
      </svg>Del
    </button>
  </span>`;
}

function action(entry, className = 'primary') {
  const { path, started, complete, inSession } = entry;
  const label =
    complete && !inSession ? 'Gennemgå igen' : started ? 'Fortsæt' : cardDetails(path).action;
  return actions(path.id, path.title, `<a class="${className} activity-action" href="${esc(activityRoute(path, entry))}" data-open="${esc(path.id)}" aria-label="${esc(label + ' – ' + path.title)}">${label} ${arrow}</a>`);
}

function progress(entry) {
  if (!entry.started) return '';
  const label = esc(entry.label);
  return `<div class="activity-progress${entry.complete ? ' is-complete' : ''}">
    <span>${entry.complete ? '<span aria-hidden="true">✓</span> ' : ''}${label}</span>
    ${entry.linear && entry.completed > 0 ? `<progress value="${entry.completed}" max="${entry.total}" aria-label="${label}"></progress>` : ''}
  </div>`;
}

function activityCard(entry) {
  const { path } = entry;
  const details = cardDetails(path);
  return `<article class="path-card">
    <div class="activity-art">${cover(details)}<span class="activity-type">${details.type}</span></div>
    <div class="activity-body">
      <h3>${esc(path.title)}</h3>
      <p class="activity-hook">${esc(details.hook)}</p>
      <p class="activity-meta">${esc(details.metric)}</p>
      ${progress(entry)}
      ${action(entry)}
      <div data-offline-card="${esc(path.id)}" data-external="${path.steps.some((step) => step.media || /^https?:/.test(step.image || ''))}" hidden></div>
    </div>
  </article>`;
}

function resumeCard(entry) {
  if (!entry) return '';
  const { path } = entry;
  return `<section class="continue-card" aria-labelledby="resume-title">
    ${cover(cardDetails(path), { thumbnail: true })}
    <div class="resume-copy">
      <p class="catalog-label">Fortsæt, hvor du slap</p>
      <h2 id="resume-title">${esc(path.title)}</h2>
      <p class="resume-status">${path.semester}. semester · ${esc(entry.label)}</p>
      ${entry.context ? `<p class="resume-context">${esc(entry.context)}</p>` : ''}
    </div>
    ${actions(path.id, path.title, `<a class="primary activity-action" data-resume="${esc(path.id)}" href="${esc(activityRoute(path, entry))}" aria-label="Fortsæt ${esc(path.title)}">Fortsæt ${arrow}</a>`)}
  </section>`;
}

function intro() {
  return `<section class="intro-banner" aria-labelledby="intro-title">
    <picture class="intro-art">
      <source media="(max-width: 599px)" srcset="${heroSmall}">
      <img src="${heroImage}" alt="" width="900" height="600" fetchpriority="high">
    </picture>
    <div class="intro-copy">
      <p class="catalog-label">Til dig, der læser sygepleje</p>
      <h1 id="intro-title" tabindex="-1">Bliv klogere<br>på kroppen.</h1>
      <p>Udforsk kroppen, træn medicinregning og afprøv din kliniske viden.</p>
      <button class="secondary podcast-button" data-podcast aria-haspopup="dialog"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 16v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/></svg><span><small>Lyt til podcasten</small>I kroppens fodspor</span></button>
    </div>
  </section>`;
}

function semesters(counts, active) {
  return `<div class="semesters" role="group" aria-labelledby="semester-label">${counts
    .map((count, i) => {
      const n = i + 1;
      const label = count ? plural(count, 'aktivitet', 'aktiviteter') : 'Intet indhold';
      return `<button type="button" class="semester-choice${count ? ' has-content' : ''}" aria-label="${n}. semester, ${label}" aria-pressed="${n === active}" data-semester="${n}">
      <strong>${n}. <span>semester</span></strong>
      <small class="semester-count-full">${label}</small>
      <small class="semester-count-compact" aria-hidden="true">${count || '–'}</small>
    </button>`;
    })
    .join('')}</div>`;
}

export function renderCatalog({
  paths,
  progress,
  semester,
  subject,
  storage,
  overview = learningOverview(paths, progress, storage),
}) {
  const counts = Array.from(
    { length: 7 },
    (_, i) => paths.filter((path) => path.semester === i + 1).length,
  );
  const subjects = semesterSubjects(paths, semester);
  const selected = new Set(filterPaths(paths, semester, subject).map((path) => path.id));
  const entries = overview.entries.filter((entry) => selected.has(entry.path.id));
  const available = counts.flatMap((count, i) => (count ? [i + 1] : []));
  return `<section id="explore" class="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title" tabindex="-1">Læringsstier</h2>
    <p class="catalog-label" id="semester-label">Vælg semester</p>
    ${semesters(counts, semester)}
    <div class="catalog-bar">
      ${
        subjects.length > 1
          ? `<div class="filters" role="group" aria-label="Filtrér efter fagområde">${subjects
              .map(
                (s) =>
                  `<button type="button" class="filter-chip" data-subject="${esc(s)}" aria-pressed="${s === subject}">${esc(s)}</button>`,
              )
              .join('')}</div>`
          : ''
      }
      <p class="catalog-count" role="status">${plural(entries.length, 'aktivitet', 'aktiviteter')} · ${semester}. semester</p>
    </div>
    <div class="catalog-grid">${
      entries.map(activityCard).join('') ||
      `<div class="catalog-empty">
      <h3>${counts[semester - 1] ? 'Ingen aktiviteter i dette fagområde' : 'Ingen aktiviteter på dette semester endnu'}</h3>
      ${available.length ? `<p>Du kan gå på opdagelse på et semester med indhold.</p><div class="available-semesters">${available.map((n) => `<button type="button" class="secondary" data-semester="${n}">${n}. semester</button>`).join('')}</div>` : '<p>Der er ingen læringsstier i kataloget på denne enhed.</p>'}
    </div>`
    }</div>
  </section>`;
}

function learningList(items, id, empty) {
  if (!items.length) return `<p class="learning-empty">${empty}</p>`;
  return `<ul class="learning-list" aria-labelledby="${id}">${items
    .map((entry) => {
      const { path } = entry;
      return `<li>${cover(cardDetails(path), { thumbnail: true })}
      <div><h3>${esc(path.title)}</h3><p>${path.semester}. semester · ${esc(entry.label)}</p>
      ${entry.context ? `<p>${esc(entry.context)}</p>` : ''}</div>
      ${action(entry, 'secondary')}
    </li>`;
    })
    .join('')}</ul>`;
}

function reviewList(items) {
  if (!items.length)
    return '<p class="learning-empty">Du har ingen registrerede opgaver eller trin til repetition.</p>';
  return `<ul class="learning-list review-list" aria-labelledby="review-title">${items
    .map((item) => {
      const parts = ['sti', item.pathId, item.stepId, item.level]
        .filter(Boolean)
        .map(encodeURIComponent);
      return `<li><div><h3>${esc(item.title)}</h3><p>${esc(item.pathTitle)} · ${esc(item.reason)}</p></div>
    ${actions(item.pathId, item.pathTitle, `<a class="secondary activity-action" href="#/${parts.join('/')}" aria-label="Repetér ${esc(item.title)}">Repetér ${arrow}</a>`)}</li>`;
    })
    .join('')}</ul>`;
}

export function renderHome({ paths, progress, semester, subject, storage, view, homeHref = '#/' }) {
  const overview = learningOverview(paths, progress, storage);
  if (view === 'my-learning') {
    return `<div class="my-learning">
      <h1 tabindex="-1">Min læring</h1>
      <p>Dine aktiviteter og fremskridt gemmes i denne browser på din enhed.</p>
      <section aria-labelledby="ongoing-title"><h2 id="ongoing-title">I gang</h2>
        ${learningList(overview.ongoing, 'ongoing-title', 'Når du starter en aktivitet, kan du fortsætte den her.')}
        ${overview.ongoing.length ? '' : `<a class="secondary activity-action" href="${esc(homeHref)}">Find en aktivitet ${arrow}</a>`}
      </section>
      <section aria-labelledby="review-title"><h2 id="review-title">Repetition</h2>${reviewList(overview.review)}</section>
      <section aria-labelledby="completed-title"><h2 id="completed-title">Gennemført</h2>
        ${learningList(overview.complete, 'completed-title', 'Dine gennemførte aktiviteter vises her.')}
      </section>
      <details class="pwa-panel">
        <summary>Offlineindhold og sikkerhedskopi</summary>
        <div id="pwa-downloads" hidden></div>
        <h3>Sikkerhedskopi</h3>
        <p>Hent en kopi af dine fremskridt, noter og spil. Du kan indlæse den i appen, hvis dine data ikke følger med fra browseren.</p>
        <div class="backup-actions"><button type="button" class="secondary" data-action="export-backup">Hent sikkerhedskopi</button>
        <label class="secondary file-button">Indlæs sikkerhedskopi<input type="file" id="learning-backup-file" accept="application/json"></label></div>
        <h3>Brug appen uden net</h3>
        <p>Vælg Download til offlinebrug på en aktivitet, mens du har internet. Brug Min læring til at fjerne downloads. Dine fremskridt bliver på enheden.</p>
      </details>
    </div>`;
  }
  return `${intro()}<section class="pwa-panel" id="pwa-install" hidden></section>${resumeCard(overview.ongoing[0])}${renderCatalog({ paths, semester, subject, overview })}`;
}
