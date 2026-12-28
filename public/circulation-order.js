import { routeFor } from './circulation-data.js';
import { esc } from './ui.js';
export function orderView(level, draft) {
  const route = routeFor(level);
  return `<p>Start og slut ved <strong>${esc(route[0].name)}</strong>. Træk kortene i den rækkefølge, blodet løber, eller brug pilene og pladsnumrene.</p><ol class="route-cards">${draft.answers.map((token, i) => `<li draggable="true" data-card="${i}" class="route-card"><span class="route-number">${i + 1}</span><strong>${esc(route[token].name)}</strong><div><button type="button" data-move="${i}:-1" ${i === 0 ? 'disabled' : ''} aria-label="Flyt ${esc(route[token].name)} op">↑</button><button type="button" data-move="${i}:1" ${i === route.length - 1 ? 'disabled' : ''} aria-label="Flyt ${esc(route[token].name)} ned">↓</button><label class="move-position">Plads<select data-move-to="${i}" aria-label="Flyt ${esc(route[token].name)} til plads">${route.map((_, j) => `<option value="${j}" ${i === j ? 'selected' : ''}>${j + 1}</option>`).join('')}</select></label></div></li>`).join('')}</ol>`;
}
export function moveCard(draft, from, to) {
  if (
    draft.submitted ||
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    to < 0 ||
    from >= draft.answers.length ||
    to >= draft.answers.length
  )
    return;
  const [card] = draft.answers.splice(from, 1);
  draft.answers.splice(to, 0, card);
}
