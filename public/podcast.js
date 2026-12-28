import { esc } from './ui.js';
// Episode titles and enclosures from https://www.spreaker.com/show/6567061/episodes/feed
const episodes = [
  [
    'Hjertet og kredsløbet',
    'https://api.spreaker.com/download/episode/72271646/hjertet_og_kredsl_bet.mp3',
    1281,
  ],
  [
    'Børn med vejrtrækningsbesvær - Forskelle mellem børn og voksne',
    'https://api.spreaker.com/download/episode/67486545/b_rn_resp_med_intro_mixdown_1.mp3',
    753,
  ],
  [
    'Grundlæggende biokemi - kemiske bindinger og opløselighed',
    'https://api.spreaker.com/download/episode/66704936/grundl_ggende_biokemi_kemiske_bindinger_og_opl_selighed.mp3',
    1242,
  ],
  [
    'Nervesystemets synapser',
    'https://api.spreaker.com/download/episode/66527715/synapse_endelig_version.mp3',
    1022,
  ],
  [
    'Stress, Stressmetabolisme, Adrenalin og Kortisol',
    'https://api.spreaker.com/download/episode/66203796/stress_adrenalin_og_kortisol.mp3',
    1025,
  ],
  [
    'Hypothalamus, hypofysen og hormonerne T3 og T4',
    'https://api.spreaker.com/download/episode/65011465/t3_og_t4_med_intro_og_jingle.mp3',
    898,
  ],
  [
    'Det specifikke forsvar',
    'https://api.spreaker.com/download/episode/65011440/det_specifikke_forsvar_med_intro_og_jingle.mp3',
    1282,
  ],
  [
    'Det indre uspecifikke forsvar',
    'https://api.spreaker.com/download/episode/65011439/det_indre_uspecifikke_forsvar_med_intro_og_jingle.mp3',
    827,
  ],
  [
    'Det ydre forsvar',
    'https://api.spreaker.com/download/episode/65011438/det_ydre_forsvar_med_intro_og_jingle.mp3',
    734,
  ],
  [
    'Virus',
    'https://api.spreaker.com/download/episode/65011416/virus_med_intro_og_jingle.mp3',
    726,
  ],
  [
    'Bakterier',
    'https://api.spreaker.com/download/episode/65011415/bakterier_med_intro_og_jingle.mp3',
    1021,
  ],
  [
    'Fordøjelsen af fedt',
    'https://api.spreaker.com/download/episode/65011408/ford_jelsen_af_fedt_med_intro_og_jingle.mp3',
    767,
  ],
  [
    'Fordøjelsen af protein',
    'https://api.spreaker.com/download/episode/65011406/ford_jelsen_af_protein_med_intro_og_jingle.mp3',
    706,
  ],
  [
    'Fordøjelsen af kulhydrater',
    'https://api.spreaker.com/download/episode/65011402/ford_jelsen_af_kulhydrater_med_intro_og_jingle.mp3',
    748,
  ],
];
const services = [
  ['Spotify', 'https://open.spotify.com/show/3QobItzHec2qCUovdxE2zC'],
  ['Podimo', 'https://podimo.com/dk/shows/i-kroppens-fodspor-2'],
  ['Apple Podcasts', 'https://podcasts.apple.com/dk/podcast/i-kroppens-fodspor/id1816871765'],
];

// Keep the audio element outside #app so navigation never interrupts playback.
function createPlayer() {
  const panel = document.createElement('dialog');
  panel.className = 'podcast-panel';
  panel.setAttribute('aria-labelledby', 'podcast-title');
  panel.innerHTML = `
    <div class="podcast-heading">
      <img width="80" height="80" alt="" src="${new URL('./podcast.webp', import.meta.url)}">
      <div><div class="eyebrow">UCN · PODCAST</div><h2 id="podcast-title">I kroppens fodspor</h2></div>
      <button data-close aria-label="Stop og luk afspilleren" title="Stop og luk">×</button>
    </div>
    <label>Vælg afsnit<select>${episodes.map(([title], i) => `<option value="${i}">${esc(title)}</option>`).join('')}</select></label>
    <p class="episode-title"></p>
    <audio controls preload="none"></audio>
    <p hidden role="alert">Afsnittet kunne ikke indlæses. Prøv en af tjenesterne nedenfor.</p>
    <button class="primary wide" data-mini>Minimér afspilleren ↓</button>
    <p>Lyt i en anden app</p>
    <div class="podcast-links">${services.map(([name, url]) => `<a class="secondary" target="_blank" rel="noopener noreferrer" href="${url}">${name} ↗︎</a>`).join('')}</div>`;
  const mini = document.createElement('div');
  mini.className = 'podcast-mini';
  mini.hidden = true;
  mini.innerHTML =
    '<button aria-label="Åbn podcastafspilleren">I kroppens fodspor ↑</button><button>Afspil</button>';
  document.body.append(panel, mini);
  const audio = panel.querySelector('audio');
  const select = panel.querySelector('select');
  const error = panel.querySelector('[role=alert]');
  const [expand, toggle] = mini.children;
  function choose() {
    const [title, url, seconds] = episodes[select.value];
    error.hidden = true;
    panel.querySelector('.episode-title').textContent =
      `${Math.floor(seconds / 60)} min. ${seconds % 60} sek. · Lyd fra Spreaker`;
    audio.setAttribute('aria-label', title);
    audio.src = url;
  }
  select.onchange = choose;
  audio.onerror = () => {
    error.hidden = false;
    if (!mini.hidden) openPodcast();
  };
  audio.onplay = () => {
    toggle.textContent = 'Pause';
  };
  audio.onpause = () => {
    toggle.textContent = 'Afspil';
  };
  toggle.onclick = () => {
    if (audio.paused) audio.play().catch(() => openPodcast());
    else audio.pause();
  };
  panel.querySelector('[data-close]').onclick = () => {
    audio.pause();
    audio.currentTime = 0;
    panel.close();
    document.querySelector('[data-podcast]')?.focus({ preventScroll: true });
  };
  function minimize() {
    panel.close();
    mini.hidden = false;
    expand.focus({ preventScroll: true });
  }
  panel.oncancel = (event) => {
    event.preventDefault();
    minimize();
  };
  panel.querySelector('[data-mini]').onclick = minimize;
  expand.onclick = openPodcast;
  choose();
  return () => {
    mini.hidden = true;
    panel.showModal();
    select.focus();
  };
}
let show;
export function openPodcast() {
  show ??= createPlayer();
  show();
}
