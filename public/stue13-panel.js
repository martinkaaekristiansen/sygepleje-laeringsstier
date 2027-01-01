import {
  available,
  chain,
  clock,
  fluids,
  groups,
  scales,
  limit,
  medicineDrawer,
  items,
  stations,
  tasks,
  units,
  water,
  vitals,
} from './stue13-engine.js';

import { drawSearch } from './stue13-search.js';
import { drawRadio, radioHeader, radioBadge } from './stue13-tuner.js';
import { radioHint } from './stue13-radio.js';

// One instrument surface for mouse, touch and XR rays. Every interactive
// rectangle is also exposed as a focusable button on the flat display.
export const W = 424,
  H = 534;
const white = '#f1f8fa',
  muted = '#acc5cf',
  accent = '#74f0de',
  red = '#ff897d',
  ink = '#09212c',
  amber = '#ffd298';
const results = {
  signal: [
    'Akutkaldet er aktivt',
    'Nødlinjen gentager dit kald. Du kan kun høre susen i højttaleren.',
    '“Du går ikke fra mig, vel?”',
    'Bliv hos Anna. Samtaleanlægget ved døren er din anden mulighed for at få kontakt.',
  ],
  bed: [
    '“Jeg fryser …”',
    'A · Taler med fri luftvej.\nB · RF 26, SpO₂ 97 % på ilt ved kaldet.\nC · Kold, klam, kapillærrespons 4 sek.\nD · Vågen, men urolig.\nE · Tør forbinding, spændt abdomen.',
    '“Der er noget varmt nede ved min side.”',
    'Blodtrykket var 86/52 ved kaldet. Hvad kan du overse, når forbindingen ser tør ud?',
  ],
  band: [
    'Anna Lund · 58 år',
    'Anna siger sit navn og ID. Begge dele passer med armbåndet.',
    'ANNA LUND    /    SIM-713',
    'Trænings-ID erstatter CPR i spillet. Stuenummer er aldrig patientens ID.',
  ],
  'result-drain': [
    'Friskt blod i drænet',
    '02.13    /    340 ml i alt',
    'Du melder mistanke om blødningsshock over nødlinjen. Stadig intet svar.',
    'Der er akut behov for kirurgisk blødningskontrol. Drænet viser kun en del af det mulige blodtab.',
  ],
  chart: [
    'Det skjulte notat',
    '02.00    /    Dræn 40 ml i alt\nPuls 82    ·    BT 124/76 mmHg',
    'I margen står der “' +
      medicineDrawer +
      '”. Skuffens kode er blodtabet i ml målt i drænet siden kl. 02.00.',
    'Det er den sidste måling før lynnedslaget. Hvad har ændret sig siden da?',
  ],
  'result-flow': [
    'Kredsløbssvigt',
    'Mindre venøst tilbageløb giver mindre fyldning og lavere slagvolumen. Pulsen stiger som kompensation.',
    'Minutvolumen = puls × slagvolumen',
    'Selv ved høj SpO₂ kan væv mangle ilt, når blodflow eller mængden af hæmoglobin falder.',
  ],
  'result-dose': [
    'Beregning kontrolleret',
    '1.000 mg ÷ 100 mg/ml = 10 ml\n10 ml ÷ 1 ml/min = mindst 10 min.',
    'Tranexamsyre bremser fibrinolyse og beskytter det dannede koagel.',
    'Kun IV her. For hurtig injektion kan give hypotension. Tjek altid ID, ordination, allergi og lokal instruks.',
  ],
  'result-fluid': [
    'Vandets vej',
    'Hypoton → vand ind i cellen\nIsoton → ingen nettobevægelse\nHyperton → vand ud af cellen',
    'Isoton NaCl fordeles i det ekstracellulære rum. Kun en del forbliver i karbanen.',
    'Ved alvorlig blødning begrænses brugen af krystalloid. Det er afgørende at standse blødningen og vurdere behovet for blod.',
  ],
  'result-type': [
    'Blodtypen er bekræftet',
    'Blodbankens gemte svar fra før stormen stemmer med din aflæsning.',
    'A RhD-negativ    •    A−',
    'Anna Lund  /  SIM-713\nVed tallet 04 på udskriften ser du en lille bloddråbe. Svaret er gemt i vagtloggen.',
  ],
  'result-bags': [
    'Blodtypen passer',
    'SIM-713    /    Bekræftet A RhD-negativ',
    'A− er typeidentisk. 0− er også forligelig i AB0/RhD-modellen. Blodbanken står for forligelighedsundersøgelse og udlevering.',
    'Der sidder en følgeseddel ved døren. Er den virkelig Annas? Giv aldrig blod uden sikker identifikation.',
  ],
};
export function drawPanel(canvas, key, s, d, opts = {}) {
  const c = canvas.getContext('2d'),
    areas = [],
    texts = [];
  c.setTransform(2, 0, 0, 2, 0, 0);
  const rect = (x, y, w, h, fill, r = 10, stroke) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.lineWidth = 1;
      c.strokeStyle = stroke;
      c.stroke();
    }
  };
  function text(
    t,
    x,
    y,
    size = 17,
    color = white,
    bold = false,
    center = false,
    width = 382,
    mono = false,
  ) {
    c.font = (bold ? 'bold ' : '') + size + 'px ' + (mono ? 'monospace' : 'Arial, sans-serif');
    c.textAlign = center ? 'center' : 'left';
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.fillText(t, x, y, width);
    texts.push(t);
  }
  function para(value, y, size = 18, color = white, width = 372, x = 26) {
    c.font = size + 'px Arial, sans-serif';
    for (const line of value.split('\n')) {
      let row = '';
      for (const word of line.split(' ')) {
        if (c.measureText((row + ' ' + word).trim()).width > width) {
          text(row, x, y, size, color);
          y += size + 6;
          row = '';
        }
        row = (row + ' ' + word).trim();
      }
      text(row, x, y, size, color);
      y += size + 6;
    }
    return y;
  }
  const hit = (action, name, x, y, w, h) => areas.push({ action, name, x, y, w, h });
  function button(action, name, x, y, w, h = 50, on = false, main = false) {
    rect(
      x,
      y,
      w,
      h,
      main ? accent : on ? '#184d54' : '#173443',
      9,
      main ? accent : on ? accent : '#33515e',
    );
    text(
      name,
      x + w / 2,
      y + h / 2 + 1,
      main ? 19 : 17,
      main ? ink : on ? accent : white,
      true,
      true,
      w - 10,
    );
    hit(action, name, x, y, w, h);
  }
  const primary = (action, name) => button(action, name, 24, 459, 376, 53, false, true);
  const title = (name) => text(name, 24, 72, 29, white, true, false, 378);
  const desc = (value) => para(value, 111, 17, muted);
  const note = (value) => para(value, 401, 16, d.error ? red : muted);
  const row = (y, left, right) => {
    rect(24, y, 376, 44, '#122f3e', 7);
    text(left, 36, y + 23, 16, muted);
    text(right, 219, y + 23, 17, white, true, false, 168);
  };
  function barcode(x, y, w) {
    for (let i = 0; i < 60; i++) rect(x + (i * w) / 60, y, (((i % 3) + 1) * w) / 240, 31, ink, 0);
  }
  function dot(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  const gradient = c.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, '#12313f');
  gradient.addColorStop(1, '#06131e');
  c.clearRect(0, 0, W, H);
  rect(1, 1, W - 2, H - 2, gradient, 20, '#52717a');
  const ui = { c, texts, title, desc, text, para, hit, rect, dot, button, primary };
  if (key === 'radio') {
    drawRadio(opts, ui);
    return { areas, text: texts.join(' ') };
  }
  const puzzle = [
    'drain',
    'flow',
    'lock',
    'dose',
    'type',
    'fluid',
    'seal',
    'bags',
    'win',
    'blocked',
  ].includes(key);
  if (!radioHeader(key, opts, ui))
    text(
      '13  /  ' + (opts.tag || (puzzle ? 'NATTEVAGT' : 'KIRURGI    •    NATTEVAGT')),
      25,
      30,
      14,
      accent,
      true,
      false,
      260,
      true,
    );
  if (!['call', 'won', 'reset'].includes(key)) {
    button('close', '×', 366, 12, 44, 43);
    if (puzzle) {
      button('hint', '?', 312, 12, 44, 43);
      button('finds', 'Fund', 236, 12, 68, 43);
    }
  }
  if (key === 'call') {
    title('Alene på stue 13');
    rect(24, 103, 376, 43, '#38262c', 8, '#88484a');
    dot(43, 124, 5, red);
    text('AKUTKALD SENDT   /   INTET SVAR', 59, 125, 16, red, true, false, 325, true);
    let y = para(
      'Anna er lige blevet opereret i maven. Nu er hun kold og klam, og blodtrykket falder.',
      172,
    );
    y = para(
      'Et lynnedslag i stormen har slået systemet ud. Døren er gået i baglås. Nødlinjen gentager dit kald. Du er på egen hånd.',
      y + 10,
    );
    text('Du har 13 minutter', 26, y + 15, 22, accent, true);
    para(
      'Find årsagen, og stabilisér Anna. Bliv hos hende. Først når hun er stabil, kan du låse døren op og kalde på hjælp.',
      y + 47,
      17,
    );
    primary('close', 'Start de 13 minutter  →');
  } else if (results[key]) {
    const [name, a, b, f] = results[key];
    title(name);
    const line =
      key === 'result-bags' && s.donor
        ? 'Valgt øvepose   /   ' + s.donor + '    •    Anna Lund'
        : a;
    const h = para(line, 121, 18, white);
    if (key === 'band') {
      rect(24, 193, 376, 114, '#e1ece9');
      barcode(44, 211, 329);
      text(b, 44, 276, 19, ink, true, false, 339, true);
      para(f, 345, 17, muted);
    } else {
      rect(24, h + 15, 4, 43, accent, 2);
      const end = para(b, h + 25, 19, accent, 349, 40);
      para(f, end + 31, 17, muted);
    }
    if (available(s, 'reassess') && !s.reassessed) primary('go-bed', 'Revurdér Anna ved sengen  →');
    else primary('close', key === 'bed' ? 'Se nærmere  →' : 'Tilbage til stuen  →');
  } else if (key === 'page') {
    title('Papirjournal');
    rect(23, 111, 378, 314, '#f0ebdd', 4);
    text('KIRURGISK AFDELING', 45, 147, 17, '#366679', true);
    text('Anna Lund    /    SIM-713', 45, 198, 23, ink, true);
    para(
      '01.36   Retur efter abdominalkirurgi. Dræn anlagt.\n\n02.00   Sidste observation før strømsvigtet. Se bagsiden …',
      239,
      18,
      ink,
      315,
      45,
    );
    c.fillStyle = '#b8b5aa';
    c.beginPath();
    c.moveTo(348, 425);
    c.lineTo(348, 375);
    c.lineTo(401, 375);
    c.fill();
    hit('flip', 'Vend hjørnet', 24, 111, 377, 314);
    primary('flip', 'Vend arket  ↻');
  } else if (key === 'drain') {
    title('Det skjulte dræn');
    desc('Friskt blod under lagenet. Hvor meget er der i drænet? Træk målelinjen til overfladen.');
    rect(37, 161, 171, 222, '#abc8d0', 15, '#edffff');
    rect(43, 251, 159, 126, '#a62436', 10);
    rect(43, 251, 159, 11, '#cc4852', 1);
    for (let i = 0; i <= 20; i++) {
      const y = 171 + i * 10;
      rect(48, y, i % 5 ? 19 : 52, 1.5, ink);
      if (i % 5 === 0) text(500 - i * 20, 112, y, 17, i < 8 ? ink : white, true);
    }
    const pos = 171 + (500 - d.level) / 2;
    rect(25, pos - 2, 208, 4, accent, 1);
    dot(228, pos, 9, accent);
    hit('gauge', 'Målelinje', 25, 171, 213, 200);
    button('level-more', '+', 262, 172, 118, 52);
    text(d.level + ' ml', 321, 273, 27, accent, true, true);
    button('level-less', '−', 262, 320, 118, 52);
    note(d.error || 'Aflæs i øjenhøjde uden at åbne drænet.');
    primary('check', 'Gem målingen');
  } else if (key === 'flow') {
    title('Trykket falder');
    desc('Ved kaldet    124/min  ·  86/52 mmHg  ·  SpO₂ 97 %');
    para('Tryk i årsagsrækkefølge ved blodtab. Antag konstant puls og karmodstand.', 150, 17);
    for (const [j, i] of [2, 0, 3, 1].entries()) {
      const n = d.order.indexOf(i);
      button(
        'chain-' + i,
        (n === -1 ? '○' : n + 1 + '  →') + '     ' + chain[i] + '  ↓',
        24,
        196 + j * 49,
        376,
        44,
        n !== -1,
      );
    }
    note(d.error || 'Tryk igen for at fjerne et led.');
    primary('check', 'Afprøv kæden');
  } else if (key === 'lock') {
    title(medicineDrawer);
    desc('Hvor meget blod har Anna mistet via drænet fra kl. 02.00 til kl. 02.13?');
    rect(34, 163, 356, 92, '#f4e7ca', 6);
    text('Koden er blodtabet i ml', 212, 191, 23, '#842535', true, true, 330);
    text('Dræn kl. 02.13  −  dræn kl. 02.00', 212, 227, 19, ink, true, true, 330);
    for (let i = 0; i < 3; i++) {
      const x = 64 + 103 * i;
      rect(x, 283, 88, 92, '#071622', 8, '#5f828f');
      text(d.digits[i], x + 44, 326, 50, accent, true, true, 75, true);
      text('▲', x + 44, 296, 12, muted, false, true);
      text('▼', x + 44, 360, 12, muted, false, true);
      hit('up-' + i, 'Øg ciffer ' + (i + 1), x, 283, 89, 46);
      hit('down-' + i, 'Sænk ciffer ' + (i + 1), x, 329, 89, 46);
    }
    note(d.error || 'Tryk øverst eller nederst på cifrene.');
    primary('check', 'Lås skuffen op');
  } else if (key === 'dose') {
    title('Dosis til Anna');
    desc('SIM-713   ·   Gemt lægeordination\nTranexamsyre 1 g langsomt IV én gang.');
    rect(24, 160, 376, 59, '#dbedef', 6);
    text('100 mg/ml   •   højst 1 ml/min', 212, 190, 20, ink, true, true);
    for (let i = 0; i < 2; i++) {
      const y = 243 + i * 89,
        value = i ? d.minutes : d.volume,
        field = i ? 'minutes' : 'volume';
      text(i ? 'Korteste tid' : 'Volumen', 25, y, 17, white, true);
      text(value + (i ? ' min' : ' ml'), 319, y, 19, accent, true);
      button('less-' + field, '−', 24, y + 17, 47, 44);
      button('more-' + field, '+', 353, y + 17, 47, 44);
      rect(88, y + 28, 248, 23, '#06151e', 3, '#acc5cf');
      const steps = scales[field];
      rect(89, y + 29, (246 * value) / steps, 21, '#37aea0', 2);
      for (let j = 1; j < steps; j++)
        rect(88 + (j * 248) / steps, y + 29, 1, j % 5 ? 7 : 13, white, 0);
      rect(85 + (248 * value) / steps, y + 22, 6, 36, white, 2);
      hit(
        'slide-' + field,
        field === 'minutes' ? 'Indstil tid' : 'Indstil volumen',
        88,
        y + 15,
        248,
        47,
      );
    }
    note(d.error || 'Træk skyderne. Der gives ingen medicin.');
    primary('check', 'Kontrollér beregning');
  } else if (key === 'fluid') {
    title('Væske og osmose');
    desc('Tryk på cellerne for at vise nettobevægelsen af vand ved hver NaCl-koncentration.');
    for (const [position, i] of [2, 0, 1].entries()) {
      const x = 23 + position * 129,
        a = d.cells[i];
      rect(x, 168, 119, 209, '#0c2230', 10, a ? accent : '#53788a');
      text(fluids[i], x + 59, 193, 21, white, true, true);
      text('NaCl', x + 59, 220, 16, muted, false, true);
      const r = [23, 35, 26, 15][a];
      const g = c.createRadialGradient(x + 54, 270, 3, x + 59, 280, r);
      g.addColorStop(0, '#8e293e');
      g.addColorStop(0.7, '#fc756e');
      g.addColorStop(1, '#ae2536');
      dot(x + 59, 280, r, g);
      text(['', '→', '⇄', '←'][a], x + 15, 280, 21, accent, true, true);
      text(['', '←', '⇄', '→'][a], x + 103, 280, 21, accent, true, true);
      text(water[a] + '  ↻', x + 59, 347, 17, accent, true, true);
      hit('cell-' + i, fluids[i] + ' ' + water[a], x, 168, 119, 209);
    }
    note(d.error || 'Model af erytrocytter i væske uden for kroppen.');
    primary('check', 'Afprøv modellen');
  } else if (key === 'type') {
    title('Prøve · SIM-713');
    desc('Tryk på felterne for at tilsætte erytrocytter. Aflæs klumpning og indstil blodtypen.');
    for (let i = 0; i < 3; i++) {
      const x = 87 + i * 125,
        a = d.wells.includes(i);
      dot(x, 220, 52, '#d7e5df');
      dot(x, 220, 42, a ? '#b33341' : '#8cb9c7');
      if (a && !i) {
        dot(x, 220, 42, '#e6968a');
        for (let j = 0; j < 68; j++)
          dot(
            x + Math.sin(j * 3.1) * 34 * Math.cos(j),
            220 + 34 * Math.sin(j),
            2 + (j % 5),
            '#8c172c',
          );
      }
      text(a ? '' : '＋', x, 220, 29, ink, true, true);
      const name = ['Anti-A', 'Anti-B', 'Anti-D'][i];
      text(name, x, 293, 18, white, true, true);
      hit('well-' + i, name + (a ? (i ? ' glat' : ' klumper') : ''), x - 53, 166, 106, 141);
    }
    button('group', 'AB0     ' + groups[d.group] + '   ↻', 24, 323, 179, 54, true);
    button('rh', 'RhD     ' + (d.neg ? '−' : '+') + '   ↻', 219, 323, 181, 54, true);
    note(d.error || 'Forenklet laboratorieøvelse. Blodbanken bekræfter altid typen.');
    primary('check', 'Aflæs prøven');
  } else if (key === 'seal') {
    title('Kodelås · Skuffe 04');
    desc('Drej de to hjul til Annas bekræftede blodtype.');
    rect(24, 156, 376, 217, '#061822', 15, '#48606a');
    for (let i = 0; i < 2; i++) {
      const x = 45 + i * 174;
      const label = i ? 'RhD' : 'AB0';
      text(label, x + 80, 182, 17, muted, true, true);
      const steel = c.createLinearGradient(0, 200, 0, 357);
      steel.addColorStop(0, '#1c3746');
      steel.addColorStop(0.48, '#406575');
      steel.addColorStop(1, '#152c38');
      rect(x, 201, 160, 156, steel, 11, '#638294');
      rect(x + 1, 246, 158, 66, '#071923', 4);
      text(
        i ? (d.minus ? '−' : '+') : groups[d.dial],
        x + 80,
        280,
        42,
        accent,
        true,
        true,
        145,
        true,
      );
      for (const up of [true, false]) {
        const y = up ? 201 : 279;
        text(up ? '▲' : '▼', x + 80, up ? 223 : 334, 18, white, true, true);
        hit(
          i ? (up ? 'sign-up' : 'sign-down') : up ? 'dial-more' : 'dial-less',
          (up ? 'Næste ' : 'Forrige ') + label,
          x,
          y,
          160,
          78,
        );
      }
    }
    note(d.error || 'Tryk øverst eller nederst på et hjul.');
    primary('check', 'Lås skuffen op');
  } else if (key === 'bags') {
    title('Blodskuffe 04');
    desc('Vælg én pose erytrocytter til Anna Lund.');
    for (const [i, type] of units.entries()) {
      const x = 23 + (i % 4) * 96,
        y = 143 + Math.floor(i / 4) * 121,
        on = d.donor === type,
        rejected = on && !!d.error;
      rect(
        x,
        y,
        89,
        113,
        rejected ? '#582736' : on ? '#206258' : '#142e3d',
        9,
        rejected ? red : on ? accent : '#3a5867',
      );
      // Training bags have a sealed seam, two ports and an AB0/RhD label.
      rect(x + 24, y + 12, 9, 16, '#a4bcc3', 2);
      rect(x + 22, y + 9, 13, 7, '#8dc7d7', 2);
      rect(x + 49, y + 12, 9, 16, '#a4bcc3', 2);
      rect(x + 47, y + 9, 13, 7, '#da9a87', 2);
      rect(x + 13, y + 22, 63, 82, '#a3bcc2', 11);
      rect(x + 16, y + 25, 57, 76, '#e1e3d9', 9);
      const fill = c.createLinearGradient(x + 17, 0, x + 72, 0);
      fill.addColorStop(0, '#731729');
      fill.addColorStop(0.32, '#b52e42');
      fill.addColorStop(1, '#7c1329');
      rect(x + 17, y + 32, 55, 67, fill, 9);
      rect(x + 19, y + 40, 51, 43, '#fff6e6', 2);
      text(type, x + 44, y + 55, 21, ink, true, true, 49);
      for (let j = 0; j < 15; j++) rect(x + 24 + j * 2.7, y + 70, 1 + (j % 2), 8, ink, 0);
      if (on) {
        dot(x + 76, y + 13, 11, rejected ? red : accent);
        if (rejected) text('×', x + 76, y + 13, 20, ink, true, true);
        else dot(x + 76, y + 13, 5, ink);
      }
      hit('bag-' + i, 'Erytrocytter ' + type + (on ? ' valgt' : ''), x, y, 89, 113);
    }
    note(d.error || 'Øveposer · Kun AB0 og RhD. Der gives intet blod.');
    if (d.error && d.donor) {
      if (s.items.includes('match')) primary('finds', 'Åbn dine fund');
      else primary('close', 'Led videre i stuen');
    } else primary('check', d.donor ? 'Kontrollér pose  ' + d.donor : 'Kontrollér valg');
  } else if (key === 'reassess') {
    const [hr, bp, sat, rf] = vitals(s);
    title('Tilbage ved sengen');
    desc('“Jeg fryser ikke så meget mere.” Anna er vågen. Du revurderer hende efter ABCDE.');
    row(164, 'Blodtryk', bp + ' mmHg');
    row(213, 'Puls', hr + ' / min');
    row(262, 'RF  /  SpO₂', rf + ' / min   ·   ' + sat + ' %');
    text('Midlertidigt stabil', 26, 337, 21, accent, true);
    para(
      '300 ml mere i drænet på 13 minutter og lavt blodtryk tyder på blødning efter operationen. Anna har stadig brug for akut kirurgisk hjælp.',
      369,
      17,
    );
    primary('close', 'Tilbage til stuen  →');
  } else if (key === 'win') {
    title('Den sidste kontrol');
    desc('En følgeseddel sidder fast i dørsprækken. Hvilken oplysning afviger fra Annas armbånd?');
    rect(24, 163, 376, 84, '#deeeea', 8);
    text('BLODBANK     /     KONTROL VED SENGEN', 40, 183, 16, ink, true);
    barcode(40, 203, 331);
    text('FØLGESEDDEL    •    ERYTROCYTTER', 25, 277, 15, muted, true);
    button('name', 'Anna Lund', 24, 300, 182, 60);
    button('id', 'SIM-731', 220, 300, 180, 60, d.id);
    note(d.error || 'Kontrol ved patienten er stadig påkrævet. Her tjekker du kun dokumenterne.');
    primary('check', 'Tilbagehold posen');
  } else if (key === 'rescue') {
    title('Nødstrøm ved døren');
    desc('SIM-731 er ikke Anna. Du har stoppet en forveksling. Der er ikke givet blod.');
    rect(24, 174, 376, 64, '#0b333b', 9, '#34736f');
    dot(45, 206, 6, accent);
    text('SAMTALEANLÆG   /   KLAR', 66, 207, 18, accent, true, false, 313, true);
    text('Din melding', 26, 277, 19, white, true);
    para(
      '“Stue 13. Anna Lund er nyopereret. Jeg mistænker blødningsshock. Hun er midlertidigt stabil. Send akutteam og kirurg nu. Kontakt blodbanken om forkert ID.”',
      311,
      18,
    );
    primary('rescue', 'Lås døren op og kald på hjælp');
  } else if (key === 'won') {
    title('Døren er åben');
    desc(
      s.time < limit
        ? 'Du nåede det med ' + clock(s.time) + ' tilbage.'
        : 'Du klarede forløbet i øvetid.',
    );
    let y = para(
      '“Stue 13, vi kan høre dig!” Døren glider op. Du bliver hos Anna, mens akutteamet og kirurgen kommer ind.',
      162,
      19,
    );
    y = para(
      'Ved reoperationen finder kirurgen en blødning i bughulen. Den tørre forbinding skjulte, hvor alvorligt det var.',
      y + 18,
      18,
      accent,
    );
    para(
      'Du fik hjælp ind og stoppede en forbytning. Hvilke ændringer i Annas tilstand ville du fremhæve i en ISBAR?',
      y + 22,
      17,
      muted,
    );
    primary('home', 'Afslut nattevagten');
  } else if (key === 'pause' || key === 'reset') {
    title(key === 'reset' ? 'Start forfra?' : 'Pause');
    if (key === 'reset') {
      desc('Dine fund og tiden i denne runde nulstilles.');
      button('pause', 'Annuller', 24, 211, 376);
      primary('restart', 'Start forfra');
    } else {
      desc(
        opts.xr
          ? 'Peg og vælg med controlleren. Vælg et tomt sted i stuen for at se udstyrslisten. Afslut XR i systemmenuen.'
          : 'Træk eller brug pilene til at se dig omkring. Åbn skuffer, og kig efter spor. Brug Tab og Enter eller punkterne i stuen.',
      );
      button('close', 'Fortsæt spillet', 24, 214, 376, 54, false, true);
      button('mute', opts.muted ? 'Slå lyd til' : 'Slå lyd fra', 24, 280, 376);
      button('reset', 'Start forfra', 24, 344, 376);
      button('map', 'Udstyrsliste', 24, 409, 376, 46);
      button('home', 'Tilbage til Læringsstier', 24, 466, 376, 46);
    }
  } else if (key === 'map') {
    title('Undersøg stuen');
    for (const [i, [id, name]] of Object.entries(stations).entries()) {
      button(
        'go-' + id,
        name,
        20 + (i % 2) * 195,
        93 + Math.floor(i / 2) * 42,
        id === 'radio' ? 383 : 188,
        38,
      );
    }
  } else if (key === 'hint') {
    title('Et spor');
    const target = opts.task;
    const hint = items[target] || tasks[target];
    para(hint[items[target] ? 2 : 1], 139, 22, white);
    if (opts.more) {
      para(hint[items[target] ? 3 : 2], 238, 19, accent);
      primary('guide', opts.xr ? 'Undersøg stedet' : 'Vis mig stedet  →');
    } else primary('morehint', 'Mere hjælp');
    button(
      opts.back ? 'back' : 'close',
      opts.back ? 'Tilbage til opgaven' : 'Tilbage til stuen',
      24,
      381,
      376,
    );
  } else if (key === 'notes') {
    title('Vagtlog');
    const lines = [
      ['band', 'Anna Lund', 'SIM-713'],
      ['chart', '02.00  /  Dræn', '40 ml'],
      ['drain', '02.13  /  Dræn', '340 ml'],
      ['flow', 'Kredsløb', 'Shockmistanke'],
      ['fluid', 'NaCl 0,9 %', 'Isoton'],
      ['dose', 'Tranexamsyre', '10 ml · ≥10 min'],
      ['type', 'Blodtype', 'A RhD-negativ'],
    ];
    lines.forEach(([a, b, f], i) => {
      row(99 + i * 48, b, s.done.includes(a) ? f : '—');
      if (s.done.includes(a)) radioBadge(ui, 169, 109 + i * 48, radioHint(a));
    });
    button('finds', 'Dine fund  ·  ' + s.items.length, 24, 459, 175, 53, false, true);
    button(
      opts.back ? 'back' : opts.xr ? 'hint' : 'close',
      opts.back ? 'Tilbage' : opts.xr ? 'Få et hint' : 'Til stuen',
      211,
      459,
      189,
      53,
    );
  } else if (key === 'blocked') {
    title(opts.reason[0]);
    para(opts.reason[1], 143, 20);
    rect(26, 306, 372, 72, '#0c2431', 9, '#285364');
    text(opts.reason[2], 212, 343, 18, amber, true, true, 352, true);
    primary('close', 'Tilbage til stuen');
  } else {
    drawSearch(key, s, opts, ui);
  }
  return { areas, text: texts.join(' ') };
}
