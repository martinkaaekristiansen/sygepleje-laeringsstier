import { esc } from './ui.js';
import { artURL } from './kinetic-art.js';

const mark = (id, x, y, label, detail) => ({ id, x, y, label, detail });
const drawings = {
  knogle: {
    title: 'Hoftenær femur',
    subtitle: 'Frontalt udsnit · kortikal og trabekulær knogle',
    points: [
      mark(
        'skal',
        288,
        264,
        'Kompakt knogle',
        'Den tætte kortikale skal bærer belastning. Ved osteoporose kan porøsiteten øges.',
      ),
      mark(
        'net',
        152,
        108,
        'Trabekulært net',
        'Trabeklerne danner et tredimensionalt net. Udtynding og afbrudte forbindelser kan mindske styrken.',
      ),
      mark('marv', 262, 256, 'Knoglemarv', 'Marv ligger mellem trabeklerne og i marvhulen.'),
    ],
    scales: [
      ['Patient', 'Inger mærker smerten fra frakturen og har svært ved at støtte.'],
      ['Skelet', 'Femur leder belastning fra hofteleddet til knæet.'],
      ['Knogle', 'Den kortikale skal omslutter den svampede knogle ved den hoftenære ende.'],
      ['Væv', 'Trabeklernes retninger følger flere belastningsretninger.'],
      [
        'Celle',
        'Osteoklaster resorberer, osteoblaster danner, og osteocytter reagerer på mekanisk belastning.',
      ],
    ],
  },
  knoglecelle: {
    title: 'Knoglens remodellering',
    subtitle: 'Celleudsnit · en knogleoverflade',
    points: [
      mark(
        'klast',
        145,
        177,
        'Osteoklast',
        'En flerkernet celle resorberer knogle ved at opløse mineral og nedbryde organisk matrix.',
      ),
      mark(
        'blast',
        315,
        174,
        'Osteoblast',
        'Osteoblaster danner osteoid og bidrager til mineralisering.',
      ),
      mark(
        'lakune',
        141,
        200,
        'Resorptionslakune',
        'Osteoklasten danner et afgrænset resorptionsområde på knogleoverfladen.',
      ),
      mark(
        'cyt',
        241,
        238,
        'Osteocyt',
        'En tidligere osteoblast ligger indlejret i matrix og registrerer mekaniske signaler.',
      ),
    ],
  },
  knae: {
    title: 'Højre knæled',
    subtitle: 'Snit fra indersiden · knæskallen til venstre',
    points: [
      mark(
        'brusk',
        245,
        163,
        'Ledbrusk',
        'Hyalin brusk giver lav friktion og fordeler tryk. Den normale ledbrusk har ingen smerteførende nerveender.',
      ),
      mark(
        'synovium',
        151,
        176,
        'Synovialmembran',
        'Den beklæder kapslens inderside uden for ledbrusken og er en mulig smertekilde.',
      ),
      mark(
        'knogle',
        267,
        212,
        'knogle under brusken',
        'Knogle under brusken fordeler kræfter og er innerveret.',
      ),
      mark(
        'menisk',
        309,
        191,
        'Menisk',
        'Fibrøs brusk bidrager til stabilitet og belastningsfordeling.',
      ),
      mark('patella', 132, 124, 'Patella', 'Knæskallen øger quadriceps’ momentarm ved strækning.'),
      mark('femur', 233, 77, 'Femur', 'Lårbenets ledende møder tibia og patella.'),
      mark('tibia', 244, 270, 'Tibia', 'Skinnebenets plateau modtager belastningen fra låret.'),
      mark(
        'vaeske',
        218,
        180,
        'Ledspalte og ledvæske',
        'ledvæske smører leddet og bidrager til ernæring af brusken.',
      ),
    ],
    scales: [
      ['Patient', 'Eriks højre knæ bliver stift efter hvile og smerter ved trapper.'],
      ['Bevægeapparat', 'Knæ, hofte og ankel samarbejder ved oprejsning.'],
      [
        'Led',
        'Femur, patella og tibia indgår i knæleddet. Muskelkræfter og ledbånd bidrager til stabilitet.',
      ],
      [
        'Væv',
        'Ledbrusk og menisk fordeler tryk. Knogle og synovium reagerer på ændringer i leddet.',
      ],
      ['Celle', 'Chondrocytter vedligeholder matrix med kollagen type II og proteoglykaner.'],
    ],
  },
  bruskcelle: {
    title: 'Ledbruskens matrix',
    subtitle: 'Mikroskopisk udsnit · vandrig matrix',
    points: [
      mark(
        'chondrocyt',
        232,
        179,
        'Chondrocyt',
        'Celle i en lakune, som vedligeholder bruskmatrix.',
      ),
      mark(
        'kollagen',
        318,
        113,
        'Kollagennet',
        'Kollagen type II bidrager til trækstyrke og holder matrix sammen.',
      ),
      mark(
        'aggrecan',
        126,
        201,
        'Aggrecan',
        'Proteoglykaner binder vand. Det giver vævet mulighed for at modstå og fordele tryk.',
      ),
    ],
  },
  finger: {
    title: 'Fingerled',
    subtitle: 'Længdesnit · marginal ledhinde',
    points: [
      mark('brusk', 238, 157, 'Ledbrusk', 'Ledbrusken dækker de artikulerende knogleflader.'),
      mark(
        'synovium',
        170,
        178,
        'Synovialmembran',
        'Ledhinden ligger langs kapslens inderside og kan fortykkes til pannus ved vedvarende inflammation.',
      ),
      mark(
        'erosion',
        295,
        145,
        'Knoglekant',
        'Inflammatorisk aktivitet kan bidrage til marginale erosioner.',
      ),
      mark(
        'kapsel',
        330,
        167,
        'Ledkapsel',
        'Den fibrøse kapsel omslutter leddet; ledhinden ligger indenfor.',
      ),
    ],
    scales: [
      ['Patient', 'Louise har hævelse og stivhed i flere fingerled.'],
      ['Hånd', 'Flere små led arbejder sammen ved præcisionsgreb.'],
      ['Led', 'Kapsel og brusk giver et bevægeligt, stabilt led.'],
      ['Væv', 'En tynd ledhinde beklæder kapslens inderside.'],
      [
        'Celle',
        'Synoviale celler danner komponenter til ledvæsken og bidrager til lokal immunregulering.',
      ],
    ],
  },
  synoviumcelle: {
    title: 'ledhinde i udsnit',
    subtitle: 'Fra kapslens inderside til ledhulen',
    points: [
      mark(
        'hinde',
        179,
        167,
        'Synovialt cellelag',
        'Synoviocytter bidrager til væskens sammensætning og rydder debris.',
      ),
      mark(
        'vaeske',
        302,
        113,
        'Ledhule',
        'Ledvæsken smører bruskflader og hjælper med at udveksle næring og affaldsstoffer.',
      ),
      mark(
        'kar',
        272,
        228,
        'Kar i underlaget',
        'Vaskulariseret væv understøtter stofudveksling og rekruttering af celler ved inflammation.',
      ),
    ],
  },
  ryg: {
    title: 'Lænderyg',
    subtitle: 'Set fra siden · forsiden til venstre',
    points: [
      mark(
        'conus',
        301,
        94,
        'Conus medullaris',
        'Rygmarven ender oftest omkring L1–L2 hos voksne. Placeringen varierer.',
      ),
      mark(
        'diskus',
        218,
        224,
        'L4–L5-diskus',
        'Diskus ligger mellem hvirvellegemerne og fordeler belastning.',
      ),
      mark(
        'cauda',
        327,
        228,
        'Cauda equina',
        'Lumbale og sakrale rødder løber videre i kanalen under conus.',
      ),
      mark(
        'hvirvel',
        225,
        201,
        'Hvirvellegeme',
        'Hvirvlerne bærer og afstiver ryggen sammen med disci.',
      ),
    ],
    scales: [
      ['Patient', 'Thomas oplever jag ned i højre ben mod fodryggen.'],
      ['Rygsøjle', 'Lænden bærer overkroppens belastning og beskytter nerverødderne.'],
      ['Segment', 'L4–L5 omfatter knogle, diskus og rødder omkring spinalkanal og foramina.'],
      ['Væv', 'Annulus omslutter den vandrige nucleus.'],
      [
        'Nervefibre',
        'Sensoriske og motoriske fibre leder signaler mellem kroppen og centralnervesystemet.',
      ],
    ],
  },
  aksial: {
    title: 'L4–L5 i tværsnit',
    subtitle: 'Set nedefra · patientens højre er til venstre på billedet',
    points: [
      mark(
        'passerende',
        173,
        207,
        'Passerende L5-rod',
        'Højre L5 ligger i den laterale recess medialt for den udtrædende L4-rod.',
      ),
      mark(
        'udtraedende',
        115,
        181,
        'Udtrædende L4-rod',
        'Foramen ligger lateralt. En foraminal L4–L5-prolaps kan påvirke L4.',
      ),
      mark(
        'kanal',
        235,
        244,
        'Spinalkanal',
        'I lumbalkanalen på dette niveau ligger nerverødder fra cauda equina.',
      ),
      mark(
        'annulus',
        311,
        143,
        'Annulus fibrosus',
        'Fibrøse lameller omgiver nucleus og modstår træk.',
      ),
      mark(
        'nucleus',
        225,
        107,
        'Nucleus pulposus',
        'En vandrig kerne bidrager til at fordele kompression.',
      ),
    ],
  },
  nervefibre: {
    title: 'Signalveje i en spinalnerve',
    subtitle: 'Sensorisk og motorisk trafik · forenklet',
    points: [
      mark(
        'dorsal',
        169,
        132,
        'Sensorisk dorsalrod',
        'Afferente fibre går mod rygmarven. Cellelegemerne ligger i dorsalrodsgangliet.',
      ),
      mark(
        'ventral',
        177,
        225,
        'Motorisk ventralrod',
        'Efferente motoriske signaler går fra rygmarven til musklerne.',
      ),
      mark(
        'nerve',
        328,
        175,
        'Blandet spinalnerve',
        'Motoriske og sensoriske fibre løber sammen efter sammenløbet af rødderne.',
      ),
    ],
  },
  ben: {
    title: 'Højre ben · L5',
    subtitle: 'Vejledende dermatom og myotom · individuel variation',
    points: [
      mark(
        'fodryg',
        251,
        283,
        'Fodryg og storetå',
        'Et relevant sted at sammenligne sensibilitet. Dermatomer overlapper.',
      ),
      mark(
        'ekstension',
        299,
        286,
        'Storetåsekstension',
        'Sammenlign kraft ved løft af storetå og observer anklens dorsalfleksion. Flere segmenter kan bidrage.',
      ),
      mark(
        'underben',
        205,
        209,
        'Lateralt underben',
        'Udstrålende smerte og paræstesi kan mærkes langs laterale underben og til fodryg.',
      ),
    ],
  },
  cauda: {
    title: 'Cauda equina',
    subtitle: 'Lændekanal · nerverødder under conus',
    points: [
      mark(
        'conus',
        301,
        94,
        'Rygmarvens afslutning',
        'Ved L1–L2 ender rygmarven typisk som conus.',
      ),
      mark(
        'cauda',
        327,
        228,
        'Sakrale og lumbale rødder',
        'Påvirkning af flere rødder kan blandt andet ændre sadelsensibilitet og blære-, tarm- og seksualfunktion.',
      ),
      mark(
        'diskus',
        218,
        224,
        'Central diskusforandring',
        'En større central prolaps kan påvirke flere rødder. Andre årsager kan også give syndromet.',
      ),
    ],
  },
  skelet: {
    title: 'Skeletudsnit · bækken og lår',
    subtitle: 'Frontalt udsnit · begge hofter',
    points: [
      mark(
        'baekken',
        273,
        126,
        'Bækken',
        'Hofteleddet overfører belastning mellem bækken og lårben.',
      ),
      mark('femur', 278, 207, 'Lårben', 'Lårbensskaftet leder belastningen videre mod knæet.'),
      mark('hofte', 270, 153, 'Hofteled', 'Det kugleformede lårbenshoved møder hofteskålen.'),
    ],
  },
  frakturer: {
    title: 'Tre lokalisationer for lavenergifraktur',
    subtitle: 'Oversigt over typiske udsnit · forskellig målestok',
    points: [
      mark(
        'hofte',
        102,
        110,
        'Hoftenær femur',
        'Knoglebrud omkring hofteleddet kan give akutte smerter og nedsat mobilitet.',
      ),
      mark(
        'hvirvel',
        208,
        122,
        'Hvirvellegeme',
        'Et kompressionsbrud kan give kileform og højdetab i hvirvlen.',
      ),
      mark(
        'radius',
        341,
        215,
        'Distale radius',
        'Fraktur omkring håndleddet kan ses efter fald på udstrakt hånd.',
      ),
    ],
  },
  koronal: {
    title: 'Lænderyg i frontalsnit',
    subtitle: 'Koronalt udsnit · patientens højre er til venstre på billedet',
    points: [
      mark(
        'hvirvel',
        230,
        196,
        'L4-hvirvellegeme',
        'Hvirvellegemerne ligger foran kanalen og overfører belastning.',
      ),
      mark(
        'diskus',
        237,
        234,
        'L4–L5-diskus',
        'Diskus ligger mellem L4 og L5. Kun det væv, som rammes af snitplanet, fremgår af billedet.',
      ),
      mark(
        'foramen',
        170,
        223,
        'Udtrædende L4-rod',
        'L4 forlader rygkanalen gennem foramen ved L4–L5. Tværsnittet viser den tættere relation mellem diskus og rødder.',
      ),
    ],
  },
  skraa: {
    title: 'Lænderyg i skrå visning',
    subtitle: 'Rumligt udsnit · hvirvler, spinalkanal og rødder',
    points: [
      mark(
        'hvirvel',
        219,
        198,
        'Hvirvellegeme',
        'De brede hvirvellegemer ligger foran kanalen og bærer belastning.',
      ),
      mark(
        'diskus',
        232,
        223,
        'L4–L5-diskus',
        'Diskus ligger mellem legemerne. Bagudrettet materiale kan nærme sig en rod.',
      ),
      mark(
        'cauda',
        325,
        227,
        'Nerverødder',
        'Rødderne ligger bag hvirvellegemerne og fortsætter nedad mod deres udgange.',
      ),
    ],
  },
};

export function sceneFor(id, { axial = false, oblique = false, coronal = false, level = 0 } = {}) {
  if (id === 'knogle' && level === 1) return 'skelet';
  if (id === 'knogle' && level === 4) return 'knoglecelle';
  if (id === 'knae' && level === 4) return 'bruskcelle';
  if (id === 'finger' && level === 4) return 'synoviumcelle';
  if (id === 'ryg' && level === 4) return 'nervefibre';
  if (id === 'ryg' && oblique) return 'skraa';
  if (id === 'ryg' && coronal) return 'koronal';
  return id === 'ryg' && axial ? 'aksial' : id;
}

export function sceneInfo(id) {
  return drawings[id];
}

export function atlasFrame(zoom) {
  return zoom ? { x: 87, y: 43, width: 286, height: 255 } : { x: 0, y: 0, width: 460, height: 340 };
}

const flat = ['knoglecelle', 'skelet', 'frakturer', 'nervefibre', 'ben'];
const micros = ['bruskcelle', 'synoviumcelle'];

export function atlasAsset(id, { condition = 0, overlays = [], motion = false } = {}) {
  let key = id;
  if (micros.includes(id)) key += condition > 0 ? '-1' : '-0';
  else if (id === 'cauda') key += condition > 0 ? '-2' : '-0';
  else if (!flat.includes(id)) {
    const limit = id === 'knogle' ? 4 : 3;
    const state = Math.max(0, Math.min(limit, condition));
    key += '-' + (id === 'knae' && motion ? 0 : state);
    if (id === 'knae' && motion) key += '-boej';
    else if (id === 'knae' && [1, 2].includes(state) && overlays.includes('synovitis'))
      key += '-syn';
    else if (id === 'aksial' && [1, 2].includes(state) && overlays.includes('inflammation'))
      key += '-syn';
  }
  return 'kinetic-atlas-' + key;
}

export function atlasPoints(id, { condition = 0, motion = false } = {}) {
  const points =
    id === 'synoviumcelle' && condition > 0
      ? [
          ...drawings[id].points,
          mark(
            'immuncelle',
            130,
            121,
            'Inflammatorisk celle',
            'Leukocytter kan rekrutteres til det aktive synovium. Rødlige celler og lyse signalprikker viser princippet bag lokal inflammation.',
          ),
        ]
      : drawings[id].points;
  return points.map((point) => {
    if (id === 'aksial' && condition === 2 && point.id === 'passerende')
      return { ...point, x: 169, y: 206 };
    if (id !== 'knae' || !motion || !['femur', 'brusk', 'patella'].includes(point.id)) return point;
    const a = Math.PI / 15;
    const x = point.x - 251;
    const y = point.y - 159;
    return {
      ...point,
      x: 251 + x * Math.cos(a) - y * Math.sin(a),
      y: 159 + x * Math.sin(a) + y * Math.cos(a),
    };
  });
}

// Callout captions stay in separate side rails so labels do not collide
// with adjacent anatomical targets or with one another at reduced widths.
function callouts(points, frame) {
  return [false, true]
    .map((right) => {
      const side = points
        .filter((point) => point.x > frame.x + frame.width / 2 === right)
        .sort((a, b) => a.y - b.y);
      const edge = frame.x + (right ? frame.width - 11 : 11);
      const route = right
        ? edge - Math.min(115, frame.width * 0.3)
        : edge + Math.min(115, frame.width * 0.3);
      return side
        .map((point, index) => {
          const y = frame.y + (frame.height * (index + 1)) / (side.length + 1);
          const words = point.label.split(' ');
          const lines = [''];
          for (const word of words) {
            const last = lines.length - 1;
            if ((lines[last] + word).length > 19 && lines[last]) lines.push(word);
            else lines[last] += (lines[last] ? ' ' : '') + word;
          }
          return `<path class="kin-callout-line" d="M${point.x} ${point.y}L${route} ${y - 4}"/>
        <text class="kin-svg-label" x="${edge}" y="${y}" text-anchor="${right ? 'end' : 'start'}">${lines
          .map((line, i) => `<tspan x="${edge}" dy="${i === 0 ? 0 : 13}">${esc(line)}</tspan>`)
          .join('')}</text>`;
        })
        .join('');
    })
    .join('');
}

function anatomicalOverlays(id, condition, overlays) {
  const cue = (path, type) => `<path class="kin-tissue-cue ${type}" d="${path}"/>`;
  if (id === 'knogle' && overlays.includes('belast'))
    return cue('M149 38v48m-8-10 8 10 8-10m23-42v45m-8-10 8 10 8-10', 'mechanical');
  if (id === 'knae' && overlays.includes('tryk'))
    return cue(
      'M221 171v23m-6-6 6 6 6-6m17-18v23m-6-6 6 6 6-6m17-18v23m-6-6 6 6 6-6',
      'mechanical',
    );
  if (id === 'finger' && overlays.includes('immun'))
    return ['M130 213Q152 198 174 163', 'M316 124Q340 155 319 193']
      .map((path) => `<path pathLength="100" class="kin-immune-signal" d="${path}"/>`)
      .join('');
  if (overlays.includes('aldring')) {
    if (id === 'ryg') return cue('M175 223Q211 217 239 223', 'mechanical');
    if (id === 'aksial') return cue('M171 116Q224 86 279 119Q245 144 186 134Z', 'mechanical');
  }
  if (id === 'aksial') {
    const paths = [];
    if (overlays.includes('inflammation'))
      paths.push(
        cue(
          condition === 2
            ? 'M146 189q19-16 37 2t-1 35q-12 9-30-4'
            : 'M157 187q19-16 35 2t-1 35q-13 9-29-4',
          'inflammatory',
        ),
      );
    if (overlays.includes('tryk')) paths.push(cue('M225 193h-24m8-6-8 6 8 6', 'mechanical'));
    if (overlays.includes('foramen'))
      paths.push(
        '<path class="kin-foraminal" d="M139 151Q129 156 120 165L105 177Q106 188 125 183L143 168Z"/>',
      );
    if (overlays.includes('foramen-immun'))
      paths.push(cue('M105 175Q112 160 129 163Q139 173 125 187Q114 195 103 187', 'inflammatory'));
    if (overlays.includes('central'))
      paths.push(cue('M199 219H264M204 224l-5-5 5-5m55 0 5 5-5 5', 'mechanical'));
    return paths.join('');
  }
  if (id === 'cauda' && condition && overlays.includes('inflammation'))
    return cue('M316 201q18 5 35 17m-3 15q-13 15-27 4', 'inflammatory');
  return '';
}

export function illustration(id, options = {}) {
  const {
    condition = 0,
    selected,
    markers = [],
    labels = false,
    overlays = [],
    zoom = false,
  } = options;
  const scene = drawings[id];
  const frame = atlasFrame(zoom);
  const pts = atlasPoints(id, options);
  const visible = markers.flatMap((id, i) => {
    const point = pts.find((p) => p.id === id);
    if (
      !point ||
      point.x < frame.x ||
      point.x > frame.x + frame.width ||
      point.y < frame.y ||
      point.y > frame.y + frame.height
    )
      return [];
    return [{ ...point, number: i + 1 }];
  });
  const image = artURL(atlasAsset(id, options));
  const levels = ['ryg', 'cauda', 'skraa'].includes(id)
    ? ['L1', 'L2', 'L3', 'L4', 'L5', 'S1']
        .map((name, i) => `<text class="kin-atlas-axis" x="125" y="${56 + i * 48}">${name}</text>`)
        .join('')
    : id === 'koronal'
      ? '<text class="kin-atlas-axis" x="48" y="46">Højre</text><text class="kin-atlas-axis" x="365" y="46">Venstre</text>' +
        ['L2', 'L3', 'L4', 'L5']
          .map((name, i) => `<text class="kin-atlas-axis" x="83" y="${79 + i * 63}">${name}</text>`)
          .join('')
      : id === 'aksial'
        ? '<text class="kin-atlas-axis" x="48" y="46">Højre</text><text class="kin-atlas-axis" x="365" y="46">Venstre</text>'
        : '';
  return `<svg class="kin-diagram" viewBox="${frame.x} ${frame.y} ${frame.width} ${frame.height}" role="img"
    aria-label="${esc(scene.title + '. ' + scene.subtitle)}" data-kin-asset="${esc(image)}">
    <rect width="460" height="340" fill="#102c35"/>
    <image class="kin-atlas-underlay" href="${esc(image)}" width="460" height="340" preserveAspectRatio="none"/>
    ${levels}
    ${anatomicalOverlays(id, condition, overlays)}
    ${labels ? callouts(visible, frame) : ''}
    ${visible
      .map(
        ({ id, x, y, number }) =>
          `<g class="kin-svg-marker${selected === id ? ' active' : ''}"><circle cx="${x}" cy="${y}" r="10.5"/><text x="${x}" y="${y + 4}" text-anchor="middle">${number}</text></g>`,
      )
      .join('')}
  </svg>`;
}
