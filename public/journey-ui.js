import { esc } from './ui.js';
// Shared controls: route hypotheses do not imply invented anatomical openings.
export function routeButtons(options, attribute = 'data-passage', formatLabel = esc) {
  return options
    .map(
      (p, i) =>
        `<button ${attribute}="${i}" aria-label="${i ? 'Højre' : 'Venstre'} rutehypotese: ${esc(p.label || p.name)}"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="${i ? 'M6 18 18 6M8 6h10v10' : 'M18 18 6 6M6 16V6h10'}"/></svg></span><strong>${formatLabel(p.label || p.name)}</strong></button>`,
    )
    .join('');
}
export const bodySilhouette = `<g fill="#244650" stroke="#a7c9c9" stroke-width="1.4"><circle cx="60" cy="18" r="12"/><path d="M53 30V36Q42 36 35 43L18 87Q16 94 22 95Q27 96 29 89L41 60L42 101L38 155Q37 164 44 164Q50 164 51 157L60 116L69 157Q70 164 77 164Q83 164 82 155L78 101L79 60L91 89Q93 96 99 95Q104 94 102 87L85 43Q78 36 67 36V30"/></g>`;
const icons = {
  back: '<path d="m15 5-7 7 7 7"/>',
  play: '<path fill="currentColor" d="M7 4v16l13-8z"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  silent: '<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  sliders:
    '<path d="M3 6h6m4 0h8M3 17h12m4 0h2"/><circle cx="11" cy="6" r="2"/><circle cx="17" cy="17" r="2"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  vr: '<path d="M4 5h16q2 0 2 3v8q0 3-3 3h-3l-4-4-4 4H5q-3 0-3-3V8q0-3 2-3Z"/><circle cx="7" cy="11" r="2"/><circle cx="17" cy="11" r="2"/>',
  skip: '<path d="M5 5v14l10-7zm13 0v14"/>',
  heart: '<path fill="currentColor" d="M12 20 4 12C-2 5 7 0 12 7c5-7 14-2 8 5Z"/>',
  reset: '<path d="M4 6v5h5M4 11a8 8 0 1 1 2 7"/>',
};
export const icon = (id) =>
  `<svg viewBox="0 0 24 24" height="22" width="22" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${icons[id]}</svg>`;

export function settingsDrawer(id, contents) {
  return `<aside id="${id}" class="blood-drawer" aria-label="Spilindstillinger" hidden>${contents}</aside>`;
}

export function livesHTML(n) {
  return [1, 2]
    .map((i) => `<span class="${i > n ? 'cr-empty' : ''}">${icon('heart')}</span>`)
    .join('');
}
// The back label stays available on narrow screens that only show the icon.
// The blood game saves before navigating, so it handles its own exit action.
export function journeyBack(href) {
  const label = 'class="cr-back back" aria-label="Tilbage til læringsstier"';
  const content = icon('back') + ' Læringsstier';
  return href
    ? `<a ${label} href="${esc(href)}">${content}</a>`
    : `<button ${label} data-blood="exit">${content}</button>`;
}

export function gameToolbar({ back, sound, settings, menu }) {
  return `<div class="cr-bar blood-game-bar" aria-label="Spilbetjening">${back}<div class="cr-tools">${sound}${settings}<div class="blood-foot">${menu}</div></div></div>`;
}
export function toggleIcon(button, enabled, type = 'sound') {
  const name =
    type === 'sound' ? (enabled ? 'Slå lyd fra' : 'Slå lyd til') : enabled ? 'Genoptag' : 'Pause';
  button.innerHTML =
    icon(type === 'sound' ? (enabled ? 'sound' : 'silent') : enabled ? 'play' : 'pause') +
    `<span class="journey-sr">${name}</span>`;
  button.setAttribute('aria-pressed', String(enabled));
  button.title = name;
}

export function journeyIntro({
  game,
  title,
  highlight,
  intro,
  options,
  selected,
  actions,
  extra = '',
  bloodInfo = '',
  hint = 'To valg ad gangen · To liv',
}) {
  const food = game === 'digest',
    blood = game === 'blood',
    radio = blood || game === 'cr';
  const levels = options
    .map(({ id, name, completed }, i) => {
      const bars = food
        ? ''
        : `<svg width="20" height="19" viewBox="0 0 20 19" fill="currentColor" aria-hidden="true">${[0, 1, 2].map((j) => `<rect x="${1 + j * 6}" y="${11 - j * 4}" width="4" height="${6 + j * 4}" rx="1" opacity="${j <= i ? 1 : 0.32}"/>`).join('')}</svg>`;
      const label = `<span>${bars}${esc(name)}${completed ? ' <b aria-label="Gennemført">✓</b>' : ''}</span>`;
      if (radio)
        return `<label class="${blood ? 'blood-level' : ''}"><input type="radio" name="${game}-level" value="${id}" ${id === selected ? 'checked' : ''}>${label}${blood ? `<div class="journey-sr">${bloodInfo(id)}</div>` : ''}</label>`;
      return `<button ${food ? 'data-character' : 'data-oxygen-level'}="${id}" aria-pressed="${selected === id}">${label}</button>`;
    })
    .join('');
  return `<div class="cr-intro"><div class="cr-kicker">${game === 'cr' ? 2 : 1}. semester · Anatomi og fysiologi</div>
    <h1 tabindex="-1" ${blood ? 'id="blood-title"' : ''}>${esc(title)} <em>${esc(highlight)}</em></h1>
    <p>${esc(intro)}</p><fieldset><legend>${food ? 'Vælg næringsstof' : 'Vælg sværhedsgrad'}</legend>
    <div class="cr-levels ${blood ? 'blood-levels' : food ? 'digest-characters' : game === 'oxygen' ? 'oxygen-levels' : ''}">${levels}</div>
    <p class="cr-level-info" aria-live="polite">${esc(options.find((l) => l.id === selected)?.description || '')}</p></fieldset>
    <div class="cr-buttons">${actions}</div><p class="cr-hint">${esc(hint)}</p>${extra}</div>`;
}

export function journeyStart(game, resume, start = 'Start rejsen', disabled = false) {
  const attrs = disabled ? 'disabled' : '';
  return `${resume ? `<button class="cr-primary" data-${game}="resume" ${attrs}>${icon('play')} ${esc(resume)}</button>` : ''}
    <button class="${resume ? 'cr-secondary' : 'cr-primary'}" data-${game}="start" ${attrs}>${icon(resume ? 'reset' : 'play')} ${esc(start)}</button>`;
}

export function statusBar(grade, current, total, lives) {
  return `<div class="cr-stats"><span>${esc(grade)}</span><div class="blood-progress" role="progressbar" aria-label="Rejsens fremdrift" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${current}"><span style="width:${(100 * current) / total}%"></span></div><span data-progress-copy>${current} / ${total}</span><span class="cr-lives blood-lives" role="img" aria-label="${lives} af 2 liv tilbage">${livesHTML(lives)}</span></div>`;
}
