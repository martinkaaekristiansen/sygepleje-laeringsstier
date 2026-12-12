const prediction = (id, title, instruction, outcomes, keys) => ({
  id,
  title,
  instruction,
  outcomes,
  keys,
});
const comparison = (id, title, instruction, label, values) => ({
  id,
  title,
  instruction,
  label,
  values,
});

export const labGuides = {
  knogle: [
    prediction(
      'tab',
      'Få knoglen til at miste væv',
      'Indstil de to celletyper. Vælg derefter, hvad du tror, der sker.',
      ['tab'],
    ),
    prediction(
      'lige',
      'Få knoglen i balance',
      'Find en indstilling, hvor cellerne fjerner og bygger lige meget. Balance genskaber ikke i sig selv tabt knogle.',
      ['lige'],
    ),
    comparison(
      'belast',
      'Sammenlign knoglerne under belastning',
      'Se, hvordan det indre net bærer belastningen i rask og osteoporotisk knogle.',
      'Vis samme belastning',
      [1, 0],
    ),
  ],
  knae: [
    comparison(
      'bevaeg',
      'Bøj og stræk det raske knæ',
      'Se, hvordan ledfladerne flytter sig, når du bøjer og strækker knæet.',
      'Bøj knæet',
      [0, 0],
    ),
    prediction(
      'brusk',
      'Sammenlign normal og forandret brusk',
      'Ændr brusken på modellen. Lad ledhinden være rolig, så du kun undersøger brusken.',
      ['brusk'],
    ),
    prediction(
      'hinde',
      'Undersøg knoglen og ledhinden',
      'Indstil modellen, så ledhinden er irriteret. Se efter, hvilke væv der kan bidrage til smerter.',
      ['hinde', 'begge'],
    ),
    comparison(
      'sammenlign',
      'Se Eriks knæ ved siden af et raskt knæ',
      'Sammenlign overfladen og vævet rundt om brusken. Ledbrusken har ingen smerteførende nerveender.',
      'Se de to knæ',
      [1, 1],
    ),
  ],
  finger: [
    prediction(
      'kort',
      'Se en kort reaktion i ledhinden',
      'Udsnittet viser en normal ledhinde. Brug skyderen til at undersøge en kort reaktion.',
      ['kort'],
    ),
    prediction(
      'skade',
      'Se, hvad vedvarende betændelse gør',
      'Indstil immunforsvaret til en reaktion, der bliver ved. Se efter ændringer ved brusken og knoglen.',
      ['skade'],
    ),
    comparison(
      'sammenlign',
      'Sammenlign ledhinden hos Louise med en rask ledhinde',
      'Se efter pannus, den fortykkede ledhinde, og hvor den kan skade brusk og knogle.',
      'Se de to led',
      [2],
    ),
  ],
  aksial: [
    prediction(
      'l5',
      'Undersøg tryk på en nerverod',
      'Flyt diskusmaterialet bagud mod højre. Hold vævet roligt, så du undersøger trykket alene.',
      ['l5'],
      ['10'],
    ),
    prediction(
      'l4',
      'Flyt diskusmaterialet ud mod rodens åbning',
      'Se, hvilken rod der ligger tæt på, når materialet flyttes til siden.',
      ['l4'],
    ),
    prediction(
      'lokal',
      'Undersøg irritation omkring nerven',
      'Flyt materialet bagud mod højre igen. Ændr vævet omkring roden, og sammenlign med tryk alene.',
      ['l5'],
      ['11'],
    ),
    comparison(
      'sammenlign',
      'Sammenlign diskus med og uden en forandring',
      'Se afstanden fra diskus til nerveroden. Du har allerede fulgt dens forbindelse til Thomas’ fod i atlas.',
      'Se de to diskusudsnit',
      [1, 1],
    ),
  ],
};

export const painStops = ['Nerveenden', 'Nervefibrene', 'Rygmarven', 'Hjernen'];
export const painTasks = [
  'Begynd ved nerveenden',
  'Følg signalet ind i nerven',
  'Undersøg, hvad der sker i rygmarven',
  'Følg signalet til hjernen',
];
