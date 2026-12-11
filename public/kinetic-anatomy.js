import { esc } from './ui.js';

const mark = (id, x, y, label, detail) => ({ id, x, y, label, detail });
const drawings = {
  knogle: {
    title: 'Hoftenær femur',
    subtitle: 'Frontalt udsnit · trabekulær knogle',
    points: [
      mark(
        'skal',
        149,
        266,
        'Kompakt knogle',
        'Den tætte kortikale skal bærer belastning. Ved osteoporose kan porøsiteten øges.',
      ),
      mark(
        'net',
        213,
        147,
        'Trabekulært net',
        'Trabeklerne danner et tredimensionalt net. Udtynding og afbrudte forbindelser kan mindske styrken.',
      ),
      mark('marv', 279, 216, 'Knoglemarv', 'Marv ligger mellem trabeklerne og i marvhulen.'),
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
    subtitle: 'Forenklet medialt udsnit · patella fortil til venstre',
    points: [
      mark(
        'brusk',
        245,
        163,
        'Ledbrusk',
        'Hyalin brusk giver lav friktion og fordeler tryk. Den normale ledbrusk har ingen nociceptive nerveender.',
      ),
      mark(
        'synovium',
        134,
        184,
        'Synovialmembran',
        'Den beklæder kapslens inderside uden for ledbrusken og er en mulig smertekilde.',
      ),
      mark(
        'knogle',
        274,
        227,
        'Subkondral knogle',
        'Knogle under brusken fordeler kræfter og er innerveret.',
      ),
      mark(
        'menisk',
        319,
        192,
        'Menisk',
        'Fibrøs brusk bidrager til stabilitet og belastningsfordeling.',
      ),
      mark('patella', 132, 124, 'Patella', 'Knæskallen øger quadriceps’ momentarm ved strækning.'),
      mark('femur', 233, 77, 'Femur', 'Lårbenets ledende møder tibia og patella.'),
      mark('tibia', 244, 270, 'Tibia', 'Skinnebenets plateau modtager belastningen fra låret.'),
      mark(
        'vaeske',
        220,
        186,
        'Ledspalte og synovialvæske',
        'Synovialvæske smører leddet og bidrager til ernæring af brusken.',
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
    subtitle: 'Længdesnit · marginal synovialmembran',
    points: [
      mark('brusk', 238, 157, 'Ledbrusk', 'Ledbrusken dækker de artikulerende knogleflader.'),
      mark(
        'synovium',
        152,
        187,
        'Synovialmembran',
        'Ledhinden ligger langs kapslens inderside og kan fortykkes til pannus ved vedvarende inflammation.',
      ),
      mark(
        'erosion',
        312,
        147,
        'Knoglekant',
        'Inflammatorisk aktivitet kan bidrage til marginale erosioner.',
      ),
      mark(
        'kapsel',
        341,
        187,
        'Ledkapsel',
        'Den fibrøse kapsel omslutter leddet; synovialmembranen ligger indenfor.',
      ),
    ],
    scales: [
      ['Patient', 'Louise har hævelse og stivhed i flere fingerled.'],
      ['Hånd', 'Flere små led arbejder sammen ved præcisionsgreb.'],
      ['Led', 'Kapsel og brusk giver et bevægeligt, stabilt led.'],
      ['Væv', 'En tynd synovialmembran beklæder kapslens inderside.'],
      [
        'Celle',
        'Synoviale celler danner komponenter til ledvæsken og bidrager til lokal immunregulering.',
      ],
    ],
  },
  synoviumcelle: {
    title: 'Synovialmembran i udsnit',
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
    subtitle: 'Sagittalt udsnit · fortil til venstre',
    points: [
      mark(
        'conus',
        312,
        99,
        'Conus medullaris',
        'Rygmarven ender oftest omkring L1–L2 hos voksne. Placeringen varierer.',
      ),
      mark(
        'diskus',
        202,
        242,
        'L4–L5-diskus',
        'Diskus ligger mellem hvirvellegemerne og fordeler belastning.',
      ),
      mark(
        'cauda',
        316,
        223,
        'Cauda equina',
        'Lumbale og sakrale rødder løber videre i kanalen under conus.',
      ),
      mark(
        'hvirvel',
        201,
        218,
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
        177,
        201,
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
        231,
        'Spinalkanal',
        'I lumbalkanalen på dette niveau ligger nerverødder fra cauda equina.',
      ),
      mark(
        'annulus',
        289,
        141,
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
        252,
        286,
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
        199,
        205,
        'Lateralt underben',
        'Udstrålende smerte og paræstesi kan mærkes langs laterale underben og til fodryg.',
      ),
    ],
  },
  cauda: {
    title: 'Cauda equina',
    subtitle: 'Lændekanal · levende nerverødder under conus',
    points: [
      mark(
        'conus',
        312,
        99,
        'Rygmarvens afslutning',
        'Ved L1–L2 ender rygmarven typisk som conus.',
      ),
      mark(
        'cauda',
        316,
        223,
        'Sakrale og lumbale rødder',
        'Påvirkning af flere rødder kan blandt andet ændre sadelsensibilitet og blære-, tarm- og seksualfunktion.',
      ),
      mark(
        'diskus',
        202,
        242,
        'Central diskusforandring',
        'En større central prolaps kan påvirke flere rødder. Andre årsager kan også give syndromet.',
      ),
    ],
  },
};

const boneNetwork = [
  'M151 110 196 82 226 118 278 94 310 130 276 158 324 176 289 216 300 253',
  'M165 160 193 124 226 118 249 147 276 158 253 193 289 216 268 256',
  'M151 110 193 124 195 181 224 220 213 274',
  'M196 82 193 124 226 158 249 147 257 104',
  'M166 204 195 181 226 158 253 193 224 220',
  'M225 239 253 220 268 256 271 296',
  'M280 94 282 134 305 146 335 128',
  'M170 233 195 205 208 242 174 290',
  'M300 253 275 282 240 284 213 274 198 308',
];
const line = (d, stroke, width, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (x, y, r, fill, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const rect = (x, y, w, h, fill, rx = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const fill = (d, color, stroke = 'none', w = 1) =>
  `<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${w}"/>`;
const text = (x, y, msg) =>
  `<text x="${x}" y="${y}" fill="#b9d1d1" font-size="12" font-family="system-ui">${msg}</text>`;

function bone(n, g) {
  const shape =
    'M149 304 Q167 244 166 221 Q162 200 140 178 Q113 146 129 107 Q149 60 196 63 Q232 58 254 81 Q269 96 283 91 Q308 74 328 91 Q350 111 331 143 Q315 171 314 190 Q316 229 302 304Z';
  const inner =
    'M164 304 Q181 244 178 219 Q178 192 155 168 Q133 144 145 113 Q160 78 198 79 Q226 75 250 98 Q269 113 292 104 Q316 92 320 107 Q330 122 313 141 Q299 166 300 190 Q303 222 289 304Z';
  const pores = [
    [142, 124],
    [146, 152],
    [159, 173],
    [174, 190],
    [170, 264],
    [304, 226],
    [304, 200],
    [320, 145],
    [187, 72],
    [242, 83],
  ];
  const net =
    n >= 2
      ? [
          'M156 111 197 84 225 117',
          'M178 144 193 129 216 174',
          'M225 117 255 148',
          'M278 98 307 129 288 153',
          'M251 170 277 196 293 215',
          'M185 194 207 217 201 254',
          'M243 230 269 252 265 291',
          'M161 291 178 259',
          'M275 157 307 181',
        ]
      : boneNetwork;
  return (
    fill(shape, `url(#${g}-bone)`, '#f6dfb1', 1.6) +
    fill(inner, `url(#${g}-marrow)`, '#ab785a', 2) +
    net
      .map((d) => line(d, n ? '#ddab80' : '#f6ce9e', n >= 2 ? 3.5 : n ? 5 : 8, 'opacity=".93"'))
      .join('') +
    net.map((d) => line(d, '#fce4b3', n >= 2 ? 1 : 2, 'opacity=".68"')).join('') +
    (n
      ? pores
          .slice(0, n >= 2 ? 10 : 4)
          .map(([x, y], i) => dot(x, y, 2 + (i % 3), '#765344'))
          .join('')
      : '') +
    (n === 3 ? line('M155 168 183 158 204 169 225 147 244 158 269 138 306 145', '#592b32', 5) : '')
  );
}

function joint(n, g, finger = false, overlays = [], motion = false) {
  const top = finger
    ? 'M188 43H275Q301 75 311 111Q317 145 289 156H199Q164 153 165 123Q166 94 188 43Z'
    : 'M197 45H264Q260 88 289 107Q323 134 310 152Q297 167 250 159Q206 167 178 150Q160 135 183 110Q198 87 197 45Z';
  const bottom = finger
    ? 'M170 208Q179 185 218 188H275Q305 189 308 216L281 304H186Z'
    : 'M167 219Q201 198 249 205Q282 198 322 212L301 245 280 251 273 304H196L189 254 175 247Z';
  const cartilage = finger
    ? [
        'M172 138Q173 155 203 157H282Q302 157 309 139',
        'M173 207Q188 188 213 189H282Q298 191 305 205',
      ]
    : [
        'M174 139Q182 159 226 160Q259 154 281 160Q300 162 310 151',
        'M172 215Q200 203 230 206Q267 207 283 202Q305 203 319 211',
      ];
  const capsule = finger
    ? 'M168 127Q126 152 142 201Q148 215 174 229M309 128Q348 143 341 218Q332 227 307 229'
    : 'M175 114Q125 128 121 166Q120 195 171 226M303 125Q369 141 344 195Q339 211 320 226';
  const synovium = finger
    ? 'M174 139Q143 154 153 203Q159 211 173 217M307 138Q332 152 328 211Q319 217 307 219'
    : 'M176 130Q142 143 135 167Q132 189 166 211M304 142Q349 149 332 191Q328 205 315 214';
  const active = finger ? n > 0 : overlays.includes('synovitis') || n >= 2;
  const brusk =
    !finger && n >= 2
      ? [
          'M175 140Q190 160 218 158L229 154M241 156 255 154 274 159M286 160Q305 156 311 150',
          'M174 213Q201 204 220 205L234 207M250 206 273 206Q293 199 315 211',
        ]
      : cartilage;
  return (
    fill('M137 177Q144 134 207 137L305 141Q346 154 330 199L306 237 168 228Z', '#234c50') +
    line(capsule, '#91bab7', 8) +
    `<g ${motion ? 'transform="rotate(13 243 154)"' : ''}>` +
    fill(top, `url(#${g}-bone)`, '#f9dfb4', 1.3) +
    line(brusk[0], '#7bd2c8', !finger && n >= 2 ? 4 : 9) +
    '</g>' +
    fill(bottom, `url(#${g}-bone)`, '#f9dfb4', 1.3) +
    line(brusk[1], '#7bd2c8', !finger && n >= 2 ? 4 : 9) +
    (finger
      ? ''
      : fill('M172 196 192 186 216 195 196 201ZM291 196 317 182 328 198Z', '#99b5ae') +
        fill(
          'M139 92Q103 104 109 137Q112 151 130 153Q147 145 149 114Z',
          `url(#${g}-bone)`,
          '#fae1b4',
          1.3,
        ) +
        line('M139 106Q148 127 130 146', '#7bd2c8', 5) +
        line('M154 81Q144 102 139 111M128 153 167 236', '#b6a48b', 5)) +
    line(synovium, active ? '#f39486' : '#bc9f8c', active ? (n > 1 ? 12 : 7) : 3) +
    (!finger && n >= 2
      ? fill('M167 220 149 212 153 232 176 239ZM309 150 328 149 316 134Z', '#f2cfa0') +
        line('M197 219Q246 211 288 216', '#985d4e', 7)
      : '') +
    (finger && n >= 2
      ? fill(
          'M156 188Q154 155 180 158L206 172 179 180 174 198Z M329 180Q320 151 308 154L285 168 306 181 315 196Z',
          '#ed8f78',
        ) + fill('M309 139Q292 141 292 154L309 150Z', '#673c3e')
      : '') +
    (overlays.includes('tryk')
      ? line('M225 122v24m27-24v24m27-24v24', '#ffe673', 3) +
        fill('M220 141l5 8 5-8M247 141l5 8 5-8M274 141l5 8 5-8', '#ffe673')
      : '') +
    (n === 3 && !finger
      ? line(
          'M128 240Q102 195 112 157M345 240Q371 206 364 169',
          '#f2b976',
          2,
          'stroke-dasharray="4 7"',
        )
      : '')
  );
}

function spine(n, g, cauda = false) {
  const numbers = ['L1', 'L2', 'L3', 'L4', 'L5', 'S1'];
  const vertebrae = numbers
    .map((name, i) => {
      const y = 55 + i * 42;
      return (
        rect(156 + i * 2, y, 100 + i * 2, 28, `url(#${g}-bone)`, 8) +
        line(`M260 ${y + 12}q25 -9 36 4m34 0q28 -8 39 5l-16 8 -22 -3`, '#d7ad82', 6) +
        (i < 5
          ? rect(
              161 + i * 2,
              y + 29,
              100 + (i === 3 && n ? 15 : 0),
              10,
              i === 3 ? '#80c6be' : '#679894',
            )
          : '') +
        text(119, y + 20, name)
      );
    })
    .join('');
  return (
    rect(295, 39, 42, 270, '#13232f', 11) +
    vertebrae +
    fill('M302 37H323V75Q321 98 312 112Q306 104 302 81Z', '#ffe1a1') +
    [300, 305, 310, 316, 322, 328]
      .map((x, i) =>
        line(
          `M312 105Q${x} 131 ${x} 173L${x + 4} ${249 + i * 9}Q${x + 14} ${265 + i * 5} ${349 + i * 3} ${246 + i * 10}`,
          '#edc586',
          1.8,
        ),
      )
      .join('') +
    (n
      ? fill(
          n >= 2
            ? 'M246 210Q278 207 292 221Q309 220 312 240Q298 246 283 233L251 226Z'
            : 'M250 210Q276 205 286 218Q280 230 251 225Z',
          '#ed947f',
        )
      : '') +
    (cauda && n >= 2 ? dot(311, 223, 22, '#f58977', 'opacity=".32"') : '')
  );
}

function axial(n, g, overlays) {
  return (
    fill(
      'M150 166Q118 177 113 218L148 233 171 221Q181 250 215 260L233 287 250 263Q289 254 303 222L322 233 357 215Q350 181 313 163L283 182Q256 168 229 171Q192 165 171 188Z',
      `url(#${g}-bone)`,
    ) +
    fill(
      'M169 183Q188 164 230 174Q271 168 309 191Q288 215 269 237Q238 263 216 245L182 220Z',
      '#142831',
      '#578b8b',
      2,
    ) +
    fill(
      'M124 108Q141 56 229 55Q322 54 342 106Q362 150 309 171Q275 185 230 174Q192 180 153 166Q118 152 124 108Z',
      '#487f80',
      '#aee0cf',
      3,
    ) +
    fill(
      'M140 112Q158 71 228 71Q304 69 328 112Q341 143 302 154Q264 165 229 160Q196 168 159 152Q134 143 140 112Z',
      '#35666d',
      '#78a8a2',
      2,
    ) +
    fill(
      'M166 112Q184 89 228 91Q271 88 299 110Q316 132 278 141Q234 146 188 140Q158 132 166 112Z',
      '#8cc8c2',
    ) +
    [207, 222, 238, 251, 264].map((x, i) => dot(x, 211 + (i % 2) * 13, 3, '#f3d09a')).join('') +
    line(
      'M179 187q-4 14 2 28l7 28M289 185q6 19 -3 32l-7 26M125 171l-28 17M340 171l28 17',
      '#f5cd88',
      4,
    ) +
    (n === 3
      ? fill('M197 165Q228 155 257 169Q266 197 251 211Q216 221 202 201Z', '#f59482')
      : n === 2
        ? fill('M176 154 203 158 207 175Q206 187 190 190Q171 195 168 181Z', '#f59482')
        : n === 1
          ? fill('M188 156 242 166Q231 181 204 178L182 171Z', '#f2a18c')
          : '') +
    (overlays.includes('inflammation') ? dot(181, 196, 24, '#fa9b86', 'opacity=".34"') : '') +
    (overlays.includes('tryk') ? line('M153 199h19m-6-5 6 5-6 5', '#ffe673', 2.5) : '') +
    text(89, 69, 'Højre') +
    text(337, 69, 'Venstre')
  );
}

function leg(g) {
  return (
    fill(
      'M183 47Q240 36 273 70Q265 110 241 143Q233 169 233 198Q239 221 233 247Q230 267 249 272L293 281Q318 289 304 307L228 309Q200 303 197 278L192 243Q171 194 181 158Q181 130 157 101Q149 65 183 47Z',
      `url(#${g}-bone)`,
    ) +
    line(
      'M188 69Q191 102 181 129Q199 164 195 199Q198 244 215 266Q236 284 280 294',
      '#3d9b95',
      22,
      'opacity=".68"',
    ) +
    line(
      'M187 64 191 95Q198 129 190 152Q204 172 204 207L212 257Q230 276 280 291',
      '#ffe1a0',
      2.8,
      'stroke-dasharray="5 6"',
    ) +
    fill('M285 282l17 -22 5 7 -20 18z', '#c97758') +
    text(268, 249, 'Ekstension')
  );
}

function micro(key, g) {
  if (key === 'knoglecelle')
    return (
      fill('M72 196Q132 192 171 210Q202 217 231 198Q302 187 392 199V309H72Z', `url(#${g}-bone)`) +
      fill('M112 190Q104 155 138 144Q166 133 189 156Q207 174 180 198Z', '#de8b86') +
      [126, 146, 164, 179].map((x, i) => dot(x, 169 + (i % 2) * 5, 5, '#703f55')).join('') +
      [263, 285, 307, 329, 351]
        .map(
          (x, i) =>
            rect(x, 171 + (i % 2) * 3, 19, 21, '#8bd2bc', 5) +
            dot(x + 9, 181 + (i % 2) * 3, 3, '#315a61'),
        )
        .join('') +
      line('M239 239 222 223m17 16 22 -21m-22 21 24 11m-24-11 -23 14', '#a36957', 2) +
      dot(239, 239, 8, '#087a79')
    );
  if (key === 'bruskcelle')
    return (
      rect(57, 73, 340, 219, '#316d70', 20) +
      Array.from({ length: 7 }, (_, i) =>
        line(`M72 ${90 + i * 28}q65 21 110 1q48 -12 95 3t104 -3`, '#8accba', 2),
      ).join('') +
      [
        [110, 201],
        [165, 133],
        [232, 179],
        [308, 221],
        [347, 132],
      ]
        .map(
          ([x, y], i) =>
            dot(x, y, i === 2 ? 25 : 14, '#5d9c97') + dot(x, y, i === 2 ? 12 : 7, '#ebc5a1'),
        )
        .join('')
    );
  if (key === 'synoviumcelle')
    return (
      fill('M56 172Q116 158 178 175T292 177T399 170V291H56Z', '#8b5963') +
      line('M59 169Q112 156 171 170T287 173T398 169', '#eda296', 12) +
      line('M70 230Q141 195 186 229T304 229T384 223', '#f4897b', 12) +
      [113, 146, 182, 214, 250, 284, 316, 352]
        .map((x, i) => dot(x, 167 + (i % 3) * 3, 4, '#552f4d'))
        .join('') +
      [94, 133, 209, 272, 334, 367].map((x, i) => dot(x, 104 + (i % 2) * 20, 3, '#86c4bc')).join('')
    );
  return (
    fill('M76 84Q113 58 143 90L148 243Q116 279 76 251Z', '#6fbab4') +
    line('M134 132H166Q193 113 217 143L255 172H385', '#ffd9a1', 9) +
    line('M134 223H168Q206 222 252 174', '#91cfc2', 8) +
    dot(184, 130, 13, '#eda894') +
    line('M177 131H142M272 175h70', '#fef1d4', 2) +
    fill('M145 126l-8 5 8 5M338 170l8 5-8 5', '#fef1d4') +
    text(91, 285, 'Til rygmarven') +
    text(310, 213, 'Til / fra periferien')
  );
}

export function sceneFor(id, { axial: side = false, level = 0 } = {}) {
  if (id === 'knogle' && level === 4) return 'knoglecelle';
  if (id === 'knae' && level === 4) return 'bruskcelle';
  if (id === 'finger' && level === 4) return 'synoviumcelle';
  if (id === 'ryg' && level === 4) return 'nervefibre';
  return id === 'ryg' && side ? 'aksial' : id;
}
export function sceneInfo(id) {
  return drawings[id];
}

export function illustration(
  id,
  {
    scope = 'view',
    condition = 0,
    selected,
    markers = [],
    labels = false,
    overlays = [],
    motion = false,
    zoom = false,
  } = {},
) {
  const scene = drawings[id];
  const g = 'kin-' + scope;
  const diagram = {
    knogle: () => bone(condition, g),
    knae: () => joint(condition, g, false, overlays, motion),
    finger: () => joint(condition, g, true, overlays),
    ryg: () => spine(condition, g),
    aksial: () => axial(condition, g, overlays),
    ben: () => leg(g),
    cauda: () => spine(condition, g, true),
  };
  return `<svg class="kin-diagram" viewBox="${zoom ? '87 43 286 255' : '0 0 460 340'}" role="img" aria-label="${esc(scene.title + '. ' + scene.subtitle)}">
    <defs>
      <linearGradient id="${g}-bg" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#153e48"/><stop offset="1" stop-color="#102832"/></linearGradient>
      <linearGradient id="${g}-bone" x1="0" x2="1" y2="1"><stop stop-color="#f8dfaf"/><stop offset="1" stop-color="#af785a"/></linearGradient>
      <radialGradient id="${g}-marrow"><stop stop-color="#aa7660"/><stop offset="1" stop-color="#70494b"/></radialGradient>
      <pattern id="${g}-grid" width="21" height="21" patternUnits="userSpaceOnUse"><path d="M21 0H0V21" fill="none" stroke="#92b9b8" stroke-opacity=".14" stroke-width="1"/></pattern>
    </defs>
    <rect width="460" height="340" rx="14" fill="url(#${g}-bg)"/>
    <rect x="14" y="14" width="432" height="312" rx="8" fill="url(#${g}-grid)"/>
    ${diagram[id]?.() ?? micro(id, g)}
    ${markers
      .map((pointId, i) => {
        const point = scene.points.find(({ id }) => id === pointId);
        if (!point) return '';
        return `<g class="kin-svg-marker${selected === point.id ? ' active' : ''}"><circle cx="${point.x}" cy="${point.y}" r="11"/><text x="${point.x}" y="${point.y + 4}" text-anchor="middle">${i + 1}</text></g>${labels ? `<text class="kin-svg-label" x="${point.x > 262 ? point.x - 14 : point.x + 14}" y="${point.y - 12}" text-anchor="${point.x > 262 ? 'end' : 'start'}">${esc(point.label)}</text>` : ''}`;
      })
      .join('')}
  </svg>`;
}

const patientSites = {
  knogle: { x: 96, y: 135, label: 'Hofte', collar: '#93c8bc' },
  knae: { x: 88, y: 173, label: 'Knæ', collar: '#9eb9cf' },
  finger: { x: 57, y: 138, label: 'Hånd', collar: '#d4a98e' },
  ryg: { x: 111, y: 121, label: 'Lænd', collar: '#86aaa2' },
};
export function patientIllustration(image, patient) {
  const site = patientSites[image];
  return `<svg class="kin-patient-image" viewBox="0 0 230 235" role="img" aria-label="${esc(patient + '. Markerede område: ' + site.label)}">
    <rect width="230" height="235" rx="14" fill="#153e48"/>
    <path d="M12 199H218M12 55H218M28 12v211m175-211v211" fill="none" stroke="#4a7178" opacity=".55"/>
    <ellipse cx="108" cy="211" rx="61" ry="7" fill="#0a2a31"/>
    <path d="M86 120H132L136 153 128 207H113L111 156H105L102 207H87L80 154Z" fill="#6f9798" stroke="#aacdc6" stroke-width="1"/>
    <path d="M78 75Q91 65 97 67L105 74 117 68Q136 70 146 81L160 132 151 139 133 99 132 124H83L80 100 62 140 51 135 64 89Q68 80 78 75Z" fill="${site.collar}" stroke="#bbddd4" stroke-width="1.2"/>
    <path d="M94 52H121V70Q106 85 94 70Z" fill="#bc8973"/>
    <ellipse cx="107" cy="46" rx="24" ry="29" fill="#d7a88d"/>
    <path d="M83 44Q79 24 95 17Q110 11 126 22Q134 32 130 47Q117 27 110 28Q96 42 83 44Z" fill="#705951"/>
    <path d="M96 47h5m12 0h5m-14 11q4 3 8 0" fill="none" stroke="#79574d" stroke-width="1.65" stroke-linecap="round"/>
    <circle cx="${site.x}" cy="${site.y}" r="12" fill="#ffe673" fill-opacity=".22" stroke="#ffe673" stroke-width="1.4"/>
    <circle cx="${site.x}" cy="${site.y}" r="3.5" fill="#ffe673"/>
    <path d="M${site.x + 11} ${site.y}H178" stroke="#ffe673" stroke-width="1" stroke-dasharray="3 4"/>
    <text x="183" y="${site.y + 4}" fill="#f8e6ac" font-size="11" font-family="system-ui">${site.label}</text>
   </svg>`;
}
