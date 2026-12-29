// The same diagrams are printed on the walls and filed in the player's log.
// All artwork uses a 360 × 320 view box, including its accessible text.
export function artwork(c, id) {
  const ink = '#102f41',
    teal = '#096569',
    coral = '#ae3840',
    white = '#f6faf8',
    gold = '#c78f40';
  const lines = [];
  function box(x, y, w, h, fill, r = 0) {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(x, y, r, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function words(t, x, y, size, color = ink, width = 320, align = 'left', bold = true) {
    c.font = (bold ? 'bold ' : '') + size + 'px Arial, sans-serif';
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.fillText(t, x, y, width);
    lines.push(t);
  }
  function line(color, w, ...p) {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke();
  }
  function top(t, col) {
    box(0, 0, 360, 320, '#eaf0e9');
    box(0, 0, 360, 56, col);
    words(t, 17, 29, 25, white, 285);
    box(314, 15, 28, 28, white, 5);
    words('+', 328, 30, 25, col, 20, 'center');
  }
  c.save();
  c.beginPath();
  c.rect(0, 0, 360, 320);
  c.clip();
  if (id === 'curve') {
    top('Blodtab og blodtryk', teal);
    const effects = [
      ['Blodvolumen', 'Mindre blod i karrene'],
      ['Venøst tilbageløb', 'Mindre fyldning af hjertet'],
      ['Slagvolumen', 'Mindre pr. hjerteslag'],
      ['Minutvolumen', 'Mindre pr. minut'],
      ['Middelblodtryk', 'Trykket falder'],
    ];
    for (const [i, [what, why]] of effects.entries()) {
      const y = 80 + i * 42;
      if (i < 4) line('#8db6b2', 3, 29, y, 29, y + 42);
      dot(29, y, 14, i === 4 ? coral : teal);
      words('↓', 29, y - 1, 21, white, 27, 'center');
      words(what, 54, y, 17, ink, 133);
      words(why, 192, y, 15, teal, 159, 'left', false);
    }
    box(0, 274, 360, 46, '#c7e1d9');
    words('Model ved konstant puls og karmodstand.', 180, 296, 16, ink, 339, 'center');
  } else if (id === 'legend') {
    top('Blodtype · AB0 / RhD', coral);
    for (let i = 0; i < 2; i++) {
      const x = 40 + 168 * i;
      dot(x, 98, 25, i ? '#ad3240' : '#e39a8b');
      if (!i)
        for (let j = 0; j < 30; j++)
          dot(
            x + Math.cos(j * 2.35) * 17 * Math.sin(j),
            98 + Math.sin(j * 2.35) * 17,
            2 + (j % 3),
            '#861d33',
          );
      words(i ? 'Glat' : 'Klumper', x + 34, 88, 17);
      words(i ? 'Antigen mangler' : 'Antigen påvist', x + 34, 110, 15, coral, 106, 'left', false);
    }
    const cols = [
      ['Anti-A', 'Glat', 'Klumper', 'Glat', 'Klumper'],
      ['Anti-B', 'Glat', 'Glat', 'Klumper', 'Klumper'],
      ['AB0', '0', 'A', 'B', 'AB'],
    ];
    for (let j = 0; j < 5; j++) {
      box(14, 137 + j * 26, 332, 26, j ? (j % 2 ? '#ffffff' : '#dde6e1') : ink);
      cols.forEach((v, i) =>
        words(
          v[j],
          71 + i * 111,
          151 + j * 26,
          16,
          !j ? white : i === 2 ? coral : ink,
          99,
          'center',
          i === 2 || !j,
        ),
      );
    }
    words('Anti-D     Klumper → RhD+     Glat → RhD−', 180, 294, 17, coral, 331, 'center');
  } else if (id === 'match') {
    top('Donorkort · Erytrocytter', coral);
    words('Modtager', 26, 82, 17, teal);
    words('Mulige donorer', 157, 82, 17, teal);
    for (const [i, g] of ['0', 'A', 'B', 'AB'].entries()) {
      box(16, 101 + i * 34, 328, 32, i % 2 ? '#fff' : '#dce4e1', 3);
      words(g, 41, 118 + i * 34, 19, coral);
      words(['0', 'A  ·  0', 'B  ·  0', 'AB  ·  A  ·  B  ·  0'][i], 159, 118 + i * 34, 18);
    }
    words('RhD− modtager normalt kun RhD−.', 20, 263, 18, coral);
    words('Blodbanken kontrollerer forligelighed.', 20, 292, 16, ink, 320, 'left', false);
  } else if (id === 'osmosis' || id === 'film') {
    box(0, 0, 360, 320, '#133b4b');
    for (let i = 1; i < 20; i++) {
      box(i * 18, 0, 1, 320, '#ffffff0d');
      box(0, i * 18, 360, 1, '#ffffff0d');
    }
    const light = id === 'osmosis';
    const col = light ? '#a1f2eb' : '#60828e';
    words(light ? 'NaCl uden for cellen' : 'FOLIE   /   LYSKASSE', 18, 30, 22, white);
    words(light ? '0,9 % er isoton i modellen' : 'Se i gennemlys', 18, 60, 17, col);
    for (let i = 0; i < 3; i++) {
      const x = 62 + i * 118;
      box(x - 51, 90, 102, 111, light ? '#2b6779' : '#264e5e', 8);
      for (let j = 0; j < [3, 7, 13][i]; j++) {
        const a = (j * 2 * Math.PI) / [3, 7, 13][i];
        dot(x + 42 * Math.cos(a), 145 + 44 * Math.sin(a), 3, col);
      }
      const r = [34, 27, 19][i];
      dot(x, 145, r, light ? '#ff8b79' : '#53717d');
      dot(x, 145, r * 0.68, light ? '#bc394f' : '#305364');
      if (light) {
        words(['Hypoton', 'Isoton', 'Hyperton'][i], x, 223, 17, white, 108, 'center');
        words(['Mindre salt', 'Samme', 'Mere salt'][i], x, 247, 16, col, 110, 'center', false);
        words(['Vand ind', 'Netto 0', 'Vand ud'][i], x, 282, 18, white, 110, 'center');
      }
    }
    if (!light) words('•••      H₂O      /      NaCl      •••', 180, 264, 22, col, 322, 'center');
  } else if (id === 'paper') {
    box(0, 0, 360, 320, '#f8edcc');
    for (let j = 0; j < 12; j++) box(0, 21 + j * 26, 360, 1, '#c5c6ae');
    box(23, 0, 1, 320, '#dca79e');
    for (const [x, y, a, b] of [
      [85, 0, 153, 320],
      [232, 0, 188, 320],
      [0, 166, 360, 128],
      [0, 65, 360, 227],
      [0, 267, 360, 210],
    ]) {
      line('#99805b21', 5, x, y, a, b);
      line('#fffdf884', 3, x + 3, y, a + 4, b);
    }
    c.translate(0, 6);
    c.rotate(-0.027);
    words('Dosisregning', 38, 35, 25, '#294a79');
    words('1 g  =  1.000 mg', 40, 78, 20, coral);
    for (let j = 0; j < 2; j++) {
      const y = 150 + j * 91;
      words(j ? 'Min. tid' : 'Volumen', 38, y, 20, '#294a79', 83);
      words('=', 131, y, 22, '#294a79');
      words(j ? 'volumen (ml)' : 'dosis (mg)', 240, y - 19, 19, '#294a79', 175, 'center');
      line('#294a79', 2, 155, y, 326, y + 1);
      words(j ? 'maks. ml/min' : 'styrke (mg/ml)', 240, y + 19, 19, '#294a79', 175, 'center');
    }
    words('Øvelse  •  Tjek altid ordinationen', 36, 297, 16, ink, 302, 'left', false);
  } else {
    box(0, 0, 360, 320, '#0e2937');
    if (id === 'key') {
      c.save();
      c.translate(180, 120);
      c.rotate(-0.48);
      for (let j = 0; j < 2; j++) {
        c.translate(0, -5);
        const col = j ? '#ffc989' : '#80502b';
        dot(-68, 0, 43, col);
        dot(-72, 0, 23, ink);
        box(-37, -10, 144, 23, col, 5);
        for (let i = 0; i < 3; i++) box(53 + i * 19, 5, 12, i === 1 ? 19 : 31, col, 2);
      }
      c.restore();
      box(113, 225, 134, 54, '#e6a959', 8);
      words('K7', 180, 253, 27, ink, 100, 'center');
    } else {
      const tube = id === 'tube';
      box(135, 45, 90, 157, '#c2dfe3', 24);
      box(141, 84, 78, 112, tube ? '#97283c' : '#76b6ce', 15);
      box(131, 27, 98, 40, tube ? '#ac70bd' : '#d98542', 8);
      for (let i = 0; i < 12; i++) box(135 + i * 8, 31, 3, 31, '#ffffff39', 2);
      box(147, 73, 4, 103, '#ffffffa6', 2);
      box(137, 101, 86, 67, white, 2);
      for (let j = 0; j < 24; j++) box(144 + j * 3, 111, 1 + (j % 2), 20, ink);
      words(tube ? 'SIM-713' : 'TXA', 180, 151, 16, ink, 76, 'center');
      words(
        tube ? 'Anna Lund   /   SIM-713' : 'Tranexamsyre   •   100 mg/ml',
        180,
        236,
        21,
        white,
        332,
        'center',
      );
      words(
        tube ? 'Forseglet øverør · Simuleret prøve' : 'Øveampul   /   IV højst 1 ml/min',
        180,
        274,
        17,
        '#90efda',
        330,
        'center',
      );
    }
  }
  c.restore();
  return lines.join(' ');
}
