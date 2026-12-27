import { caseRegistry } from './dose-catalog.js';
import { availableScenes, sceneBlocks, visitScene, evaluate, caseErrors } from './dose-engine.js';
import { openCaseStore, saveKey } from './dose-storage.js';
import { esc as e, download } from './ui.js';
import { interviews, speakers, medicineAdvice, videoFiles } from './dose-interviews.js';

const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  play: 'M7 4v16l13-8Z',
  close: 'M6 6l12 12M6 18 18 6',
  book: 'M9 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 12h8m-8 5h6',
  vitals: 'M2 12h5l3-9 4 18 3-9h5',
  notes: 'M16 3l5 5M3 21l5-1L21 7a3 3 0 0 0-4-4L4 16Z',
  meds: 'M8 8l8 8M4 20a5.65 5.65 0 0 1 0-8l8-8a5.65 5.65 0 0 1 8 8l-8 8a5.65 5.65 0 0 1-8 0Z',
  quiz: 'M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm6-2 6 6M7 10l2 2 4-4',
  folder: 'M2 5h8l2 3h10v12H2Z',
  check: 'M4 12l5 5L20 6',
};
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[name]}"/></svg>`;
const btn = (action, label, value = '', attrs = '') =>
  `<button type="button" data-dose="${action}" data-value="${e(value)}" ${attrs}>${label}</button>`;
const tabs = { vitals: 'Vitalværdier', notes: 'Noter', meds: 'Medicin', quiz: 'Løs gåden' };
const gold = 'class="dd-gold"';
const close = btn('close', icon('close'), '', 'aria-label="Luk" class="dd-close"');

// Use a local blob so the same seekable player also works from the offline cache.
// No interviews are downloaded when the student only visits the catalogue.
async function loadClip(video) {
  const fallback = () => {
    video.hidden = true;
    video.nextElementSibling.hidden = false;
  };
  video.onerror = fallback;
  try {
    const response = await videoFiles[video.dataset.clip]();
    if (!response.ok) throw Error();
    const bytes = await response.arrayBuffer();
    if (video.isConnected)
      video.src = URL.createObjectURL(new Blob([bytes], { type: 'video/mp4' }));
  } catch {
    fallback();
  }
}
function release(container) {
  for (const video of container.querySelectorAll('video')) {
    video.pause();
    if (video.src.startsWith('blob:')) URL.revokeObjectURL(video.src);
  }
}
function clip(id) {
  const [person, line] = interviews[id],
    [name, role] = speakers[person];
  return `<figure class="dd-clip"><video controls playsinline preload="auto" data-clip="${id}" aria-label="Interview med ${name}"></video><p hidden>Videoen kunne ikke afspilles. Læs replikken nedenfor.</p><figcaption><strong>${name}</strong> · ${role}</figcaption><blockquote>»${e(line)}«</blockquote></figure>`;
}
function quizFor(data) {
  // Start with the evidence. Only ask for a final diagnosis at the end.
  if (data.id === 'sag-001')
    return ['drug', 'error', 'ratio', 'renal', 'electrolytes', 'cause'].map((id) =>
      data.assessment.find((q) => q.id === id),
    );
  return data.assessment.filter((q) => ['choice', 'number'].includes(q.type));
}
function choices(q, index) {
  const options =
    q.type === 'number'
      ? [1, 2, 4].map((f) => ({
          id: q.correct / f,
          label: (q.correct / f).toLocaleString('da-DK') + ' ' + (q.unit || ''),
        }))
      : q.options;
  const split = (index + 1) % options.length;
  return [...options.slice(split), ...options.slice(0, split)];
}
function values(rows) {
  const names = ['Puls /min', 'BT mmHg', 'RF /min', 'SpO₂ %', 'Temp. °C'];
  return `<table><thead><tr><th>12. marts</th>${rows.map((r) => `<th>${r[0]}</th>`).join('')}</tr></thead><tbody>${names.map((name, i) => (rows.some((r) => r[i + 1]) ? `<tr><th>${name}</th>${rows.map((r) => `<td>${r[i + 1] || '–'}</td>`).join('')}</tr>` : '')).join('')}</tbody></table>`;
}
export function mountDose(
  root,
  { onComplete = () => {}, onReset = () => {}, registry = caseRegistry, initialCase } = {},
) {
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('./dose.css', import.meta.url).href;
  document.head.append(style);
  root.className = 'dose-game';
  const shell = document.createElement('div'),
    dialog = document.createElement('dialog');
  root.replaceChildren(shell, dialog);
  let data,
    state,
    store,
    disposed = false,
    tab = 'vitals',
    step = 0,
    questions = [],
    wrong = '',
    preview = '',
    busy = false;
  const scene = (id) => data.scenes.find((s) => s.id === id);
  const found = (id) => state.found.includes(id);
  const firstCase = () => data.id === 'sag-001';
  const pending = () => availableScenes(data, state).filter((s) => s.kind !== 'reference');
  const answer = (q) => state.drafts['answer-' + q.id];
  const right = (q) => answer(q) === String(q.correct);
  const home = root.closest('#app')?.querySelector('.site-brand')?.getAttribute('href') || '#/';
  function save() {
    store.save();
    for (const status of root.querySelectorAll('.dd-warning')) status.textContent = store.warning;
  }
  function hide() {
    release(dialog);
    dialog.close();
    dialog.replaceChildren();
  }
  function popup(title, body, board = false) {
    release(dialog);
    const alreadyOpen = dialog.open;
    dialog.className = board ? 'dd-board' : 'dd-modal';
    dialog.toggleAttribute('data-switch', alreadyOpen);
    dialog.setAttribute('aria-label', title);
    dialog.innerHTML = board
      ? body
      : `<section class="dd-popup">${close}<h2>${e(title)}</h2>${body}</section>`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('.dd-popup, .dd-paper')?.scrollTo(0, 0);
    dialog.querySelector('.dd-close')?.focus({ preventScroll: true });
  }
  function catalog() {
    return registry
      .map((c) => {
        let saved;
        try {
          saved = JSON.parse(localStorage.getItem(saveKey(c.id)));
        } catch {}
        const start =
          saved?.status === 'complete' ? 'Se afslutning' : saved ? 'Fortsæt sagen' : 'Start sagen';
        return `<section class="dose-folder"><p class="dd-tag">${e(c.title)}</p><h1>Dødelig<br><em>dosis</em></h1>
   <svg class="dd-pulse" aria-hidden="true" viewBox="0 0 280 42"><path d="M1 22h48l5-5 5 5h15l6 9 7-29 9 38 7-18h12q7-13 15 0h149" stroke="currentColor" fill="none" stroke-width="2"/></svg>
   <p class="dd-intro">${e(c.intro)}</p>
   <div class="dd-actions">${btn('start', icon('play') + start, c.id, gold)}${saved ? btn('reset', 'Start forfra', c.id) : ''}</div></section>`;
      })
      .join('');
  }
  function record(s, archive = false) {
    const blocks = sceneBlocks(s, state).filter((b) => !archive || found(b.id));
    if (firstCase() && s.id === 'briefing')
      return '<h3>Din opgave</h3><p>Erik Jensen, 78 år, er død efter et genoplivningsforsøg. Find ud af, hvad der skete. Saml spor, og løs gåden på dit clipbord.</p>';
    const isTalk =
      firstCase() &&
      [
        'wife',
        'wife-followup',
        'daughter',
        'friend',
        'day-nurse',
        'evening-nurse',
        'nurse-followup',
        'evening-followup',
      ].includes(s.id);
    const text = blocks
      .map((b) => `<section><h3>${e(b.title)}</h3><p>${e(b.text)}</p></section>`)
      .join('');
    if (firstCase() && s.id === 'medicines')
      return (
        '<h3>Ordinationer</h3><p>Alle seks præparater ligger på dit clipbord. Fold dem ud for at høre farmaceutens forklaring.</p><details><summary>Ordinationsliste</summary>' +
        text +
        '</details>'
      );
    if (isTalk) return `<details><summary>Hele samtalen</summary>${text}</details>`;
    if (firstCase() && s.id === 'vitals')
      return (
        values(blocks[0].table.rows) + `<details><summary>Observationer</summary>${text}</details>`
      );
    return text;
  }
  function investigation() {
    const s = scene(preview || state.scene);
    const media = firstCase() ? clip(s.id) : '';
    const contextual =
      firstCase() && { medicines: 'meds', vitals: 'vitals', nursing: 'vitals' }[s.id];
    const next = pending().length
      ? btn('next', 'Vælg næste spor', '', gold)
      : firstCase() && found('medication-list') && !found('concentration') && !found('drug-digoxin')
        ? btn('board', 'Undersøg medicinen', 'meds', gold)
        : btn('board', 'Løs gåden', 'quiz', gold);
    return `<div class="dd-scene">
   <div class="dd-left"><p class="dd-tag">${e(s.time || data.title)}</p><h1>${e(s.title)}</h1>${media}</div>
   <section class="dd-right">
   ${record(s, Boolean(preview))}
   ${contextual ? btn('board', icon('check') + tabs[contextual] + ' på clipbord', contextual, 'class="dd-link"') : ''}
   <div class="dd-actions">${preview ? btn('return', icon('back') + 'Tilbage til sagen', '', gold) : next}</div></section></div>
   <div class="dd-dock">${btn('board', icon('book') + 'clipbord', '', 'aria-haspopup="dialog"')}</div>`;
  }
  function ending() {
    return `<section class="dd-ending"><p class="dd-tag">${e(data.title)}</p><h1>Sagen er løst</h1>
  ${
    firstCase()
      ? `<p>Erik døde af <strong>digoxinforgiftning</strong>. En stærkere tablet var lagt på samme hylde som den vante. Den 12. marts fik han den to gange. Det blev 500 µg i stedet for 62,5 µg.</p>
  <p>Nyrerne udskilte mindre digoxin. Væsketab og lave niveauer af kalium og magnesium gjorde hjertet mere sårbart. Kvalme, gulligt syn og faldende puls blev ikke vurderet samlet.</p>
  <p>Ingen havde fået ansvaret for at følge op på det høje prøvesvar. Næste morgen fik Erik ventrikelflimren og hjertestop.</p>`
      : data.reconstruction.map((r) => `<p>${e(r.text)}</p>`).join('')
  }
  <div class="dd-actions"><a class="dd-gold" href="${e(home)}">Til Læringsstier</a>${btn('reset', 'Spil igen', data.id)}</div>
  <details><summary>Forløb og faglige kilder</summary>${data.reconstruction.map((r) => `<h3>${e(r.time)}</h3><p>${e(r.text)}</p>`).join('')}${data.sources.map((s) => `<p><a href="${e(s.url)}" target="_blank" rel="noopener">${e(s.title)}</a></p>`).join('')}</details>
  ${btn('board', 'Se noter', 'notes')}</section>`;
  }
  function render() {
    release(shell);
    const active = state?.status === 'active';
    shell.className = active ? 'dd-play' : 'dd-cover';
    shell.innerHTML = `<div class="dd-top">${state ? btn('catalog', icon('back') + 'Dødelig dosis') : `<a href="${e(home)}">${icon('back')} Læringsstier</a>`}
  ${active ? btn('archive', icon('folder') + 'Fundne spor') : ''}</div>
  <div class="dd-warning" role="status">${e(store?.warning)}</div>
  ${!state ? catalog() : active ? investigation() : ending()}
  ${active ? '' : '<div class="dd-credit">Fiktiv undervisningssag · AI-animerede interviews · Gemmes på enheden</div>'}`;
    shell.querySelectorAll('video').forEach(loadClip);
    shell.querySelector('h1')?.setAttribute('tabindex', '-1');
    shell.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  async function start(id) {
    if (busy) return;
    busy = true;
    try {
      const loaded = await registry.find((c) => c.id === id).load();
      if (disposed) return;
      const errors = caseErrors(loaded);
      if (errors.length) throw Error(errors.join('; '));
      data = loaded;
      let storage;
      try {
        storage = localStorage;
      } catch {}
      store = openCaseStore(data, storage);
      state = store.state;
      if (scene(state.scene)?.kind === 'reference')
        state.scene = state.visited.findLast((id) => scene(id)?.kind !== 'reference') || data.start;
      visitScene(data, state, state.scene);
      questions = quizFor(data);
      if (state.status === 'complete' && state.report?.clipboard) {
        state.evaluation = evaluate({ ...data, assessment: questions }, state.report.answers);
        if (state.evaluation.total !== state.evaluation.max) state.status = 'active';
      }
      step = Math.max(
        0,
        questions.findIndex((q) => !right(q)),
      );
      tab = 'vitals';
      preview = '';
      wrong = '';
      save();
      render();
    } catch (err) {
      popup('Sagen kunne ikke åbnes', e(err.message));
    } finally {
      busy = false;
    }
  }
  function vitals() {
    if (found('vital-trend')) return values(scene('vitals').blocks[0].table.rows);
    if (found('nursing-symptoms'))
      return (
        values([
          ['16.15', '48'],
          ['22.15', '39', '88/54'],
        ]) + '<p>Fra sygeplejejournalen. Find observationsarket for at se alle målinger.</p>'
      );
    return '<p>Her kommer målingerne automatisk, når du finder dem i journalen eller på observationsarket.</p>';
  }
  function notes() {
    const legacy = state.notes
      .map((n) => [n.content, n.comment].filter(Boolean).join('\n'))
      .join('\n\n');
    return `<textarea aria-label="Mine noter" maxlength="20000" placeholder="Skriv her …" spellcheck="true">${e(state.drafts.notepad ?? legacy)}</textarea>
  <p class="dd-minor">Brug kun oplysninger fra den fiktive sag. ${btn('export', 'Hent sagsdata')}</p>`;
  }
  function medicines() {
    if (!found('medication-list'))
      return '<p>Find medicinlisten i sagen. Så kommer præparaterne og deres doser frem her.</p>';
    return scene('medicines')
      .blocks[0].table.rows.map(([name, dose]) => {
        const key = name.toLowerCase(),
          id = 'lookup-' + key;
        const [effect, risk] = medicineAdvice[key];
        return `<details data-drug="${id}" name="drug"><summary>${e(name)} <small>${e(dose)}</small></summary>
   <p>${e(effect)}</p><p><strong>Vær opmærksom på</strong><br>${e(risk)}</p>
   ${clip(id)}<details><summary>Læs hele opslaget</summary><p>${e(scene(id).blocks[0].text)}</p></details></details>`;
      })
      .join('');
  }
  function quiz(correct = false) {
    if (state.status === 'complete') return '<p>Du har allerede løst sagen.</p>';
    const q = questions[step];
    return `<p class="dd-minor" aria-live="polite">${correct ? '✓ Rigtigt · ' : ''}Spørgsmål ${step + 1} af ${questions.length}</p>
   <h3 tabindex="-1">${e(q.prompt)}</h3>
   <div class="dd-options">${choices(q, step)
     .map((o) =>
       btn(
         'answer',
         e(o.label),
         o.id,
         `aria-pressed="${String(o.id) === answer(q)}" class="${wrong === String(o.id) ? 'miss' : ''}"`,
       ),
     )
     .join('')}</div>
   <p role="status">${wrong ? 'Prøv igen. Du kan altid gå tilbage til sporene.' : ''}</p>
   ${step ? btn('previous', icon('back') + 'Forrige') : ''}`;
  }
  function board(id, correct = false) {
    tab = id || tab;
    const content = { notes, meds: medicines, vitals, quiz: () => quiz(correct) }[tab]();
    popup(
      'clipbord',
      `<div class="dd-pad">${close}<div class="dd-page"><h2>${tabs[tab]}</h2><div class="dd-paper"><div class="dd-warning" role="alert">${e(store.warning)}</div>${content}</div></div>
  <div class="dd-tabs">${Object.entries(tabs)
    .map(([k, label]) =>
      btn(
        'tab',
        icon(k) + `<span>${label}</span>`,
        k,
        `aria-pressed="${k === tab}" aria-label="${label}" title="${label}"`,
      ),
    )
    .join('')}</div></div>`,
      true,
    );
    dialog.querySelectorAll('[data-drug]').forEach((d) =>
      d.addEventListener('toggle', () => {
        if (!d.isConnected) return;
        const media = d.querySelector('video');
        if (!d.open) {
          media.pause();
          return;
        }
        const current = state.scene;
        visitScene(data, state, d.dataset.drug);
        state.scene = current;
        save();
        if (!media.src) loadClip(media);
        dialog.querySelector('.dd-paper').scrollTop = d.offsetTop;
        const action = shell.querySelector('.dd-right .dd-gold');
        if (!preview && action && pending().length && action.dataset.dose !== 'next') {
          action.outerHTML = btn('next', 'Vælg næste spor', '', gold);
        }
      }),
    );
  }
  function check(value) {
    const q = questions[step];
    if (!choices(q, step).some((o) => String(o.id) === value)) return;
    if (value !== String(q.correct)) {
      wrong = value;
      for (const b of dialog.querySelectorAll('[data-dose=answer]'))
        b.classList.toggle('miss', b.dataset.value === value);
      const feedback = dialog.querySelector('.dd-paper p[role=status]');
      feedback.textContent = 'Prøv igen. Du kan altid gå tilbage til sporene.';
      dialog.querySelector('.miss').after(feedback);
      feedback.scrollIntoView({ block: 'nearest' });
      return;
    }
    wrong = '';
    state.drafts['answer-' + q.id] = value;
    if (questions.every(right)) {
      const answers = Object.fromEntries(
        questions.map((item) => [
          item.id,
          item.type === 'number' ? Number(answer(item)) : answer(item),
        ]),
      );
      state.report = {
        free: {},
        evidence: [],
        ...state.report,
        clipboard: true,
        answers: { ...state.report?.answers, ...answers },
      };
      state.evaluation = evaluate({ ...data, assessment: questions }, answers);
      state.status = 'complete';
      save();
      hide();
      render();
      onComplete();
    } else {
      step = step + 1 < questions.length ? step + 1 : questions.findIndex((q) => !right(q));
      save();
      board('quiz', true);
      dialog.querySelector('h3')?.focus({ preventScroll: true });
    }
  }
  function click(event) {
    const b = event.target.closest('button[data-dose]');
    if (!b) {
      if (event.target === dialog) hide();
      return;
    }
    const { dose: action, value } = b.dataset;
    switch (action) {
      case 'close':
        hide();
        break;
      case 'catalog':
        data = state = store = null;
        render();
        break;
      case 'start':
        void start(value);
        break;
      case 'reset':
        popup(
          'Start forfra?',
          `<p>Dine spor, noter og svar i denne sag bliver slettet på denne enhed.</p>${btn('confirm', 'Slet og start forfra', value, gold)} ${btn('close', 'Annuller')}`,
        );
        break;
      case 'confirm':
        try {
          localStorage.removeItem(saveKey(value));
        } catch {
          popup('Kunne ikke nulstille', 'Browseren tillader ikke ændringer.');
          break;
        }
        hide();
        onReset();
        void start(value);
        break;
      case 'archive':
      case 'next': {
        const archive = action === 'archive';
        const list = archive
          ? state.visited.map(scene).filter((s) => s.kind !== 'reference')
          : pending();
        popup(
          archive ? 'Fundne spor' : 'Vælg næste spor',
          `<div class="dd-list">${list.map((s) => btn(archive ? 'preview' : 'visit', `<img alt="" src="${e(data.images[s.illustration]?.src)}"><span>${e(s.title)}</span>`, s.id)).join('')}</div>${archive ? btn('export', 'Hent sagsdata') : ''}`,
        );
        break;
      }
      case 'preview':
        preview = value;
        hide();
        render();
        break;
      case 'return':
        preview = '';
        render();
        break;
      case 'visit':
        if (visitScene(data, state, value)) {
          preview = '';
          save();
          hide();
          render();
        }
        break;
      case 'board':
      case 'tab':
        board(value);
        break;
      case 'answer':
        check(value);
        break;
      case 'previous':
        step = Math.max(0, step - 1);
        wrong = '';
        board('quiz');
        break;
      case 'export':
        download(
          store.original && store.warning ? { original: store.original, current: state } : state,
          'min-sag.json',
        );
        break;
    }
  }
  const input = (event) => {
    if (event.target.matches('textarea')) {
      state.drafts.notepad = event.target.value;
      save();
    }
  };
  const onPlay = (event) => {
    for (const other of root.querySelectorAll('video')) if (other !== event.target) other.pause();
  };
  root.addEventListener('click', click);
  root.addEventListener('input', input);
  root.addEventListener('play', onPlay, true);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    hide();
  });
  if (initialCase) void start(initialCase);
  else render();
  return () => {
    disposed = true;
    hide();
    release(shell);
    style.remove();
    root.removeEventListener('click', click);
    root.removeEventListener('input', input);
    root.removeEventListener('play', onPlay, true);
  };
}
