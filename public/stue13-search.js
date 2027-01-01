import { drawers, has, items, storage } from './stue13-engine.js';
import { artwork } from './stue13-clues.js';
import { radioBadge } from './stue13-tuner.js';
import { radioHint } from './stue13-radio.js';

const descriptions = {
  curve: 'Figuren viser, hvordan blodtab kan få blodtrykket til at falde.',
  key: 'Messingnøglen åbner vægskabet med mærket K7.',
  tube: 'Annas blodprøve til blodtypebestemmelse. Tjek navn og ID mod armbåndet.',
  legend: 'Plakaten viser, hvad klumper i prøvefelterne fortæller om blodtypen.',
  match: 'Kortet viser, hvilke erytrocytter der passer til modtagerens AB0- og RhD-type.',
  film: 'Hold folien op mod lyskassen for at se, hvad der sker med cellerne i de tre væsker.',
  osmosis: 'Når vand bevæger sig ind eller ud af de røde blodlegemer, ændrer de størrelse.',
  paper: 'Formlerne hjælper dig med at beregne volumen i ml og den korteste indgiftstid.',
  vial: 'TXA (tranexamsyre) kan mindske blødning ved at hæmme nedbrydningen af blodkoagler.',
};

function storageTitle(id) {
  const tag = storage[id][0];
  if (id === 'cupboard') return 'Øveskab ' + tag;
  return drawers.includes(id) && id !== 'sim' ? 'Skuffe ' + tag : tag;
}

export function drawSearch(key, s, opts, ui) {
  const { c, texts, title, desc, text, hit, rect, dot, button, primary } = ui;
  const ink = '#0b2637',
    pale = '#b2cdd8',
    mint = '#7aeedc';
  function art(id, x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    texts.push(artwork(c, id));
    c.restore();
  }
  if (key === 'drawers') {
    title('Øvevogn');
    desc('Træk en skuffe ud ved at trykke på grebet.');
    rect(23, 153, 378, 350, '#071822', 13);
    for (const [j, id] of drawers.entries()) {
      const y = 162 + j * 67;
      const [tag, item] = storage[id];
      const checked = item ? has(s, item) : s.searched.includes(id);
      const locked = (id === 'sim' && !has(s, 'lock')) || (id === 'four' && !s.unlocked);
      const g = c.createLinearGradient(0, y, 0, y + 60);
      g.addColorStop(0, '#bf4251');
      g.addColorStop(1, '#752433');
      rect(33, y, 358, 60, g, 6, '#dd616c');
      if (id === 'sim') {
        rect(46, y + 23, 262, 29, '#fff3da', 3);
        text(tag, 177, y + 38, 18, '#762d35', true, true, 250);
        rect(85, y + 9, 185, 11, '#96a5ab', 4);
        rect(85, y + 8, 185, 5, '#e5e9e9', 3);
      } else {
        rect(45, y + 15, 55, 30, '#f3eadc', 2);
        text(tag, id === 'four' ? 62 : 72, y + 31, 17, ink, true, true);
        rect(117, y + 24, 186, 20, '#641c27', 5);
        rect(116, y + 18, 188, 15, '#96a5ab', 4);
        rect(116, y + 17, 188, 7, '#e5e9e9', 3);
      }
      if (id === 'four') {
        c.beginPath();
        c.moveTo(85, y + 21);
        c.bezierCurveTo(62, y + 48, 108, y + 48, 85, y + 21);
        c.fillStyle = '#a42b40';
        c.fill();
      }
      if (locked) {
        rect(329, y + 11, 21, 24, '#ccc8ba', 8);
        rect(334, y + 16, 11, 14, '#902d3a', 5);
        rect(324, y + 23, 31, 23, '#f3c572', 4);
        dot(339, y + 34, 4, ink);
      } else if (checked) text('✓', 348, y + 30, 24, mint, true, true);
      hit(
        'open-' + id,
        storageTitle(id) +
          (id === 'four' ? ' med dråbe' : '') +
          (checked ? ' gennemset' : locked ? ' låst' : ''),
        33,
        y,
        358,
        60,
      );
    }
  } else if (key === 'tray') {
    const id = opts.slot;
    const [, item, extra] = storage[id];
    const taken = item && has(s, item);
    title(storageTitle(id));
    const name = extra || items[item][1];
    desc(
      taken
        ? 'Gemt i vagtloggen.'
        : extra ||
            {
              match: 'Der sidder et kort på indersiden af lågen.',
              key: 'På messingmærket står der K7.',
              film: 'Arket er næsten gennemsigtigt.',
              tube: 'Se efter patientens navn og ID.',
              vial: descriptions.vial,
            }[item],
    );
    rect(26, 158, 372, 222, '#617c89', 12);
    rect(36, 169, 352, 200, '#0c2532', 9);
    for (let i = 0; i < 4; i++) {
      const x = 45 + (i % 2) * 276,
        y = 180 + Math.floor(i / 2) * 93;
      rect(x, y, 56, 84, '#819da6', 6);
      rect(x + 3, y + 3, 50, 78, '#bed2d3', 5);
      rect(x + 7, y + 16, 43, 11, '#45949b', 2);
      for (let j = 0; j < 4; j++) rect(x + 8, y + 39 + j * 6, 39 - 5 * (j % 3), 2, '#90a6ae', 1);
    }
    if (item && !taken) {
      art(item, 111, 179, 0.56);
      hit('take-' + item, name + ' · undersøg', 105, 166, 215, 203);
      primary(
        'take-' + item,
        item === 'match'
          ? 'Tag kortet'
          : 'Tag ' + { tube: 'prøverøret', key: 'nøglen', film: 'folien', vial: 'ampullen' }[item],
      );
    } else {
      if (!taken) {
        for (let j = 0; j < 3; j++) {
          const x = 134 + j * 54;
          if (id === 'right') {
            dot(x + 22, 265, 24, '#f5eede');
            dot(x + 22, 265, 14, '#745539');
            dot(x + 22, 265, 10, ink);
          } else if (id === 'two') {
            rect(x + 18, 211, 8, 121, '#aec7d2', 3);
            rect(x + 9, 226, 26, 79, 'white', 4);
            for (let a = 0; a < 8; a++) rect(x + 10, 235 + a * 8, a % 2 ? 7 : 14, 1, ink);
            rect(x + 6, 213, 32, 8, '#48a2ae', 2);
          } else {
            rect(x - 12, 219, 65, 101, '#d7e5df', 4, '#75999f');
            rect(x - 6, 226, 53, 87, '#a4bfbe', 3);
            text('+', x + 20, 262, 24, 'white', true, true);
          }
        }
      } else text('✓  ' + name, 212, 267, 19, mint, true, true, 195);
      primary(
        drawers.includes(id) ? 'drawers' : 'close',
        drawers.includes(id) ? 'Se de andre skuffer' : 'Tilbage til stuen',
      );
    }
    text('SIMULATION    /    ØVEMATERIALE', 212, 416, 15, pale, true, true, 345, true);
  } else if (key === 'crumpled') {
    title('En krøllet seddel');
    desc('Der står noget med blåt i en af folderne.');
    const vertices = [
      [34, 207],
      [71, 154],
      [135, 176],
      [201, 143],
      [242, 175],
      [296, 166],
      [371, 235],
      [353, 319],
      [279, 387],
      [224, 369],
      [157, 402],
      [108, 337],
      [57, 318],
      [71, 268],
    ];
    for (const [i, [x, y]] of vertices.entries()) {
      const [a, b] = vertices[(i + 1) % vertices.length];
      c.fillStyle = ['#faf2d3', '#cabfa6', '#e4dfc9', '#adad9f'][i % 4];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.lineTo(189, 263);
      c.fill();
    }
    c.save();
    c.translate(209, 249);
    c.rotate(-0.56);
    text('mg / …', 0, 0, 22, '#345887', true);
    c.restore();
    hit('take-paper', 'Fold sedlen ud', 34, 143, 341, 264);
    primary('take-paper', 'Fold sedlen ud');
  } else if (key === 'light') {
    title('Lyskasse');
    desc('Der er to små tapper langs kanten.');
    rect(33, 162, 358, 234, '#dafff9', 8, '#fcffff');
    for (let i = 0; i < 2; i++) dot(70 + i * 284, 181, 8, '#688d93');
    text('NaCl', 212, 259, 34, '#93beba', true, true);
    text('0,9 %', 212, 301, 23, '#93beba', false, true);
    primary('take-osmosis', 'Læg folien på');
  } else if (key === 'cupboard') {
    title('Øveskab K7');
    desc('Nøglen passer. Låsen giver efter.');
    art('key', 64, 159, 0.82);
    primary('open-cupboard', 'Åbn lågen');
  } else if (key === 'clue') {
    title(items[opts.item][1]);
    const top = desc(descriptions[opts.item]);
    const scale = Math.min(1, (443 - top) / 320);
    art(opts.item, 212 - 180 * scale, top, scale);
    const cart = drawers.includes(opts.slot);
    if (opts.review) primary('finds', 'Tilbage til dine fund');
    else if (cart) primary('drawers', 'Se de andre skuffer');
    else primary('close', 'Gemt i vagtlog   ✓');
  } else if (key === 'finds') {
    title('Dine fund');
    if (!s.items.length)
      desc('Undersøg stuen. Genstande og billeder af de spor, du finder, bliver gemt her.');
    for (const [i, id] of s.items.entries()) {
      const x = 23 + (i % 3) * 128,
        y = 101 + Math.floor(i / 3) * 115;
      rect(x, y, 120, 107, '#1b3c4c', 9, '#3a5865');
      art(id, x + 20, y + 6, 0.22);
      radioBadge(ui, x + 76, y + 4, radioHint(id));
      text(items[id][1], x + 60, y + 91, 16, 'white', true, true, 113);
      hit('read-' + id, items[id][1], x, y, 120, 107);
    }
    button('notes', 'Vagtlog', 24, 459, 173, 53);
    button(
      opts.back ? 'back' : 'close',
      opts.back ? 'Tilbage' : 'Til stuen',
      209,
      459,
      191,
      53,
      false,
      true,
    );
  }
}
