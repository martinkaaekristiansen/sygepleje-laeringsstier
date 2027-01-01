import { broadcasts, radioHint } from './stue13-radio.js';

const amber = '#ffd195',
  mint = '#79f2db',
  pale = '#b2cdd8',
  white = '#f1f8fa';

// Draw the same antenna, speaker and dial at the sizes used in the log and HUD.
export function radioIcon(c, x, y, size, color = amber) {
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  c.strokeStyle = c.fillStyle = color;
  c.lineCap = 'round';
  c.lineWidth = 1.8;
  c.beginPath();
  c.roundRect(2, 8, 20, 14, 2.5);
  c.moveTo(3, 8);
  c.lineTo(18, 2);
  c.moveTo(14, 12);
  c.lineTo(19, 12);
  c.moveTo(14, 16);
  c.lineTo(17, 16);
  c.stroke();
  c.beginPath();
  c.arc(8.5, 15, 3.2, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

export function radioBadge(ui, x, y, n) {
  if (!n) return;
  ui.rect(x, y, 39, 23, '#0c202a', 6, '#73593f');
  radioIcon(ui.c, x + 4, y + 3, 16);
  ui.text(String(n), x + 27, y + 13, 14, amber, true, true);
}

// An amber reference is a clue. The mint indicator always refers to what is
// actually playing, even when a puzzle suggests another channel.
export function radioHeader(key, opts, ui) {
  const { c, rect, text, hit } = ui;
  const hint = radioHint(key, opts);
  const pocket = opts.pocket && !['call', 'pause', 'reset', 'won'].includes(key);
  if (!hint && !pocket) return false;
  const { channel, status } = opts.radio || {};
  const name = hint ? 'Kanal ' + hint : 'Radio';
  const color = hint ? amber : mint;
  const playing = status === 'playing';
  const width = pocket && channel ? 204 : 127;
  rect(21, 12, width, 41, hint ? '#332c27' : '#103439', 10, hint ? '#916e4a' : '#458781');
  radioIcon(c, 32, 19, 24, color);
  text(name, 66, 34, 17, color, true);
  if (pocket && channel) {
    rect(148, 19, 1, 27, '#667575');
    text((playing ? '▶︎ ' : 'Ⅱ ') + channel, 185, 34, 17, mint, true, true);
  }
  hit(
    'listen',
    (hint ? 'Radio · Kanal ' + hint + ' · ' : '') + (opts.found ? 'Åbn radioen' : 'Find radioen'),
    18,
    9,
    width + 6,
    46,
  );
  return true;
}

export function drawRadio(opts, ui) {
  const { c, text, rect, button, hit, dot, title, para, primary } = ui;
  const { channel, status, progress } = opts.radio;
  const live = status === 'playing' || status === 'loading';
  radioIcon(c, 23, 16, 24);
  text('STUE 13   /   RADIO', 56, 31, 15, amber, true, false, 262, true);
  if (!opts.found) {
    title('Kanal ' + opts.suggested);
    para(broadcasts[opts.suggested - 1].title, 123, 20);
    radioIcon(c, 170, 181, 84);
    para(
      'Se i vindueskarmen til venstre for blodbanken. Radioen kører på batterier.',
      319,
      19,
      pale,
    );
    primary('close', 'Tilbage');
    return;
  }
  rect(366, 12, 44, 41, '#173443', 9, '#33515e');
  rect(378, 32, 20, 2, white, 1);
  hit('close', 'Minimér radioen', 366, 12, 44, 41);
  // Warm illuminated tuning scale. The index follows the selected preset.
  rect(22, 65, 380, 88, '#08151b', 11, '#746354');
  const display = c.createLinearGradient(0, 71, 0, 146);
  display.addColorStop(0, '#2d2722');
  display.addColorStop(1, '#56361e');
  rect(28, 71, 368, 76, display, 7);
  const label = opts.muted
    ? 'Lyd slået fra'
    : {
        idle: 'Vælg en kanal',
        loading: 'Henter lyd …',
        playing: 'Afspiller',
        paused: 'På pause',
        error: 'Kan ikke hente lyd',
        ended: 'Slut',
      }[status];
  dot(46, 91, 4, live ? mint : amber);
  text(label, 59, 92, 16, amber, true, false, 218);
  text(channel ? 'KANAL 0' + channel : 'FM', 333, 92, 16, amber, true, true, 110, true);
  for (let i = 0; i < 65; i++) {
    const x = 52 + 5 * i;
    rect(x, 107, 1, i % 4 ? 5 : 10, '#dfa667', 0);
    if (i % 16 === 8) text(String(1 + Math.floor(i / 16)), x, 132, 15, amber, true, true);
  }
  if (channel) {
    rect(11 + channel * 80, 103, 3, 19, '#ff815e', 1);
    rect(32, 145, 360 * progress, 2, mint, 1);
  }
  for (const [i, item] of broadcasts.entries()) {
    const n = i + 1,
      on = n === channel,
      y = 164 + i * 63;
    rect(23, y, 378, 56, on ? '#124347' : '#152f3d', 9, on ? mint : '#385460');
    text('0' + n, 52, y + 29, 20, on ? mint : amber, true, true, 38, true);
    rect(78, y + 10, 1, 36, on ? '#52988f' : '#43616b');
    if (opts.suggested === n && !on) rect(24, y + 9, 3, 38, amber, 1);
    const split = item.title.lastIndexOf(' ', 28);
    const lines =
      item.title.length > 32
        ? [item.title.slice(0, split), item.title.slice(split + 1)]
        : [item.title];
    lines.forEach((line, j) =>
      text(
        line,
        94,
        y + (lines.length === 1 ? 29 : 19 + j * 20),
        17,
        on ? mint : white,
        true,
        false,
        268,
      ),
    );
    if (on && live) {
      for (let j = 0; j < 4; j++) {
        const h = [9, 20, 14, 7][j];
        rect(371 + j * 5, y + 28 - h / 2, 3, h, mint, 1);
      }
    } else {
      c.fillStyle = on ? mint : pale;
      c.beginPath();
      c.moveTo(374, y + 21);
      c.lineTo(385, y + 28);
      c.lineTo(374, y + 35);
      c.fill();
    }
    hit('tune-' + n, 'Kanal ' + n + ' · ' + item.title, 23, y, 378, 56);
  }
  text(
    'Dansk AI-oplæsning  ·  Du kan lytte, mens du spiller',
    212,
    433,
    15,
    pale,
    false,
    true,
    375,
  );
  if (channel || opts.muted) {
    const action = live
      ? 'Pause'
      : status === 'error'
        ? 'Prøv igen'
        : status === 'ended'
          ? 'Hør igen'
          : 'Fortsæt';
    button(opts.muted ? 'mute' : 'play', opts.muted ? 'Slå lyd til' : action, 23, 457, 117, 54);
    button('off', 'Sluk', 148, 457, 95, 54);
  } else button('off', 'Sluk radioen', 23, 457, 220, 54);
  button('close', 'Minimér', 251, 457, 150, 54, false, true);
}
