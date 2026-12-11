import { activityFactory, explanationPrompt } from './kinetic-content.js';
const { task, choose, multi, chain, explore, hotspot, lab, reflect } = activityFactory(
  'leddegigt',
  'ra',
);

export const activities = [
  explore(
    'louise',
    0,
    'fund',
    'Louises hænder om morgenen',
    'Louise, 43 år, har hævede, ømme fingerled på begge hænder, længerevarende morgenstivhed og udtalt træthed.',
    [
      [
        'Louise fortæller',
        '»Jeg kan knap åbne et glas eller få skjorten på. Hvordan skal jeg passe mit arbejde?«',
      ],
      [
        'Dit første spørgsmål',
        'Hvad fortæller mønstret om mulighederne for inflammation, og hvad vil du undersøge, før du konkluderer?',
      ],
    ],
    'Symmetrisk hævelse, vedvarende stivhed og træthed kan give mistanke om inflammatorisk ledsygdom og begrunder videre vurdering.',
  ),
  explore(
    'led',
    1,
    'anatomi',
    'Fingerled og ledhinde',
    'Undersøg, hvor ledhinden, kapslen og brusken ligger. Gå ind i synovialvævet.',
    [],
    'ledhinden beklæder kapslens inderside uden for ledbrusken. Den bidrager til ledvæsken og immunologisk regulering.',
    { scene: 'finger', zoom: true, sources: ['rabio'] },
  ),
  lab(
    'immun',
    'Forsøg med ledhinden',
    'Ændr immunforsvarets aktivitet i ledhinden. Hvad tror du, der sker med leddet?',
    [
      [
        'Immunforsvarets aktivitet i ledhinden',
        ['Reguleret', 'Forbigående aktivering', 'Immunforsvaret holder reaktionen i gang'],
      ],
    ],
    [
      {
        id: '0',
        outcome: 'tynd',
        state: 0,
        text: 'Den tynde ledhinde og ledvæsken understøtter bevægelse i leddet.',
      },
      {
        id: '1',
        outcome: 'aktiv',
        state: 1,
        text: 'Signalstoffer og rekrutterede celler kan medføre hævelse og ømhed. Forbigående aktivering og vedvarende autoimmunitet er forskellige situationer.',
      },
      {
        id: '2',
        outcome: 'skade',
        state: 2,
        text: 'Vedvarende inflammation kan fortykkes til invasivt synovialvæv, som kan bidrage til bruskbeskadigelse og knogleerosioner.',
      },
    ],
    [
      ['aktiv', 'Synovial reaktion med mulighed for at aftage'],
      ['skade', 'Vedvarende betændelse i ledhinden med risiko for skade på vævet'],
      ['tynd', 'Tynd reguleret ledhinde'],
    ],
    'Autoimmune processer og cytokiner som TNF-alfa og IL-6 kan vedligeholde inflammatorisk aktivitet.',
    [
      'Overvej forskellen på en kort reaktion og vedvarende aktivitet.',
      'Vedvarende betændelse i ledhinden kan ændre ledhinden og påvirke tilstødende væv.',
    ],
  ),
  explore(
    'pannus',
    2,
    'mekanisme',
    'Ved ledfladens kant',
    'Skift til fortykket synovium, og undersøg forholdet mellem ledhinden, brusk og knoglekant.',
    [],
    'Pannus kan brede sig ved ledfladens rand. Knogleerosioner er lokal skade, og sygdomsaktiviteten påvirker risikoen for senere funktionstab.',
    {
      scene: 'finger',
      compare: true,
      timeline: [
        'Tynd ledhinde',
        'Synovitis',
        'Pannus og marginal erosion',
        'Mulig skade på vævet',
      ],
      sources: ['rabio'],
    },
  ),
  hotspot(
    'hinde',
    2,
    'mekanisme',
    'Find oprindelsen til pannus',
    'Find det væv, der bliver tykkere og kan brede sig langs kanten af leddet.',
    [
      ['brusk', 'Ledbrusk'],
      ['erosion', 'Knoglekant'],
      ['synovium', 'Synovialmembran', true],
    ],
    'Pannus udvikles fra den inflammerede ledhinde. Vedvarende inflammatorisk aktivitet kan skade brusk og knogle.',
    [
      'Se langs leddets indre kapsel.',
      'Vævet stammer fra den ledhinde, der bliver fortykket ved synovitis.',
    ],
    { scene: 'finger', state: 2, sources: ['rabio'] },
  ),
  chain(
    'aarsag',
    3,
    'To konsekvenser af synovitis',
    'Byg kæden med både lokal vævsskade og gener i hverdagen.',
    [
      ['function', 'Smerte, stivhed og skade kan begrænse håndfunktion'],
      ['auto', 'Immunforsvaret holder reaktionen i gang'],
      ['slid', 'Almindelig brug slider brusken væk'],
      ['erosion', 'Pannus og erosiv ledskade kan udvikles'],
      ['syn', 'Synovitis med øget celleaktivitet'],
      ['sym', 'Hævelse og stivhed mærkes i hænderne'],
    ],
    ['auto', 'syn', 'erosion', 'sym', 'function'],
    [
      ['auto', 'syn'],
      ['syn', 'erosion'],
      ['syn', 'sym'],
      ['erosion', 'function'],
      ['sym', 'function'],
    ],
    'Synovitis kan give ømhed, varme, hævelse og stivhed. Inflammatorisk aktivitet kan også bidrage til træthed, og både symptomer og skade på vævet kan påvirke funktionen.',
    ['Start ved immunsystemet.', 'Symptomer og mulig vævsskade kan udvikle sig parallelt.'],
  ),
  explore(
    'smerte',
    3,
    'mekanisme',
    'Inflammation og smerte',
    'Følg nociception i et inflammeret led.',
    [],
    'Inflammatoriske mediatorer kan sænke nociceptorers tærskel. Træthed og søvn kan også påvirke, hvor meget leddene fylder i hverdagen.',
    { mechanism: 'smerte', sources: ['smerte', 'ra'] },
  ),
  explore(
    'behandling',
    4,
    'medicin',
    'Lindring og sygdomsmodifikation',
    'Gennemgå, hvordan behandling kan virke på forskellige mål.',
    [],
    'Methotrexat mod leddegigt gives normalt én gang om ugen. Ved uklar ordination afklares doseringen før indgift. Tidlig specialistvurdering og behandling kan begrænse ledskade.',
    { mechanism: 'ramedicin', sources: ['ra', 'mtx'] },
  ),
  task(
    'journal',
    5,
    'fund',
    'journal',
    'Hvad ved du fra journalen?',
    'Undersøg det, der understøtter henvisning og plan for egenomsorg.',
    'Vedvarende betændelse i ledhinden i flere små led kræver lægelig vurdering. Normale inflammationsmarkører eller negativ serologi udelukker ikke leddegigt.',
    {
      points: [
        [
          'Fund',
          'Flere MCP- og PIP-led er ømme og hævede på begge hænder. Morgenstivheden varer omkring en time. Louise er træt og sover uroligt.',
        ],
        [
          'Blodprøver',
          'CRP er inden for referenceintervallet. Reumafaktor er negativ; anti-CCP er endnu ikke klar. Markørerne fortolkes i klinisk sammenhæng.',
        ],
        [
          'Hverdagsfunktion',
          'Hun vil gerne bevare muligheden for at klæde sig på og lave mad selv. Arbejdet kræver gentagne greb.',
        ],
      ],
    },
  ),
  choose(
    'plan',
    5,
    'pleje',
    'Brug Orem i en konkret aftale',
    'Vælg en tilgang, der hjælper Louise med et mål, hun selv vælger.',
    [
      [
        'knap',
        'Afprøv knaphjælpemiddel og delvis støtte, mens Louise selv vælger og prøver metoden',
        true,
      ],
      [
        'energi',
        'Planlæg pauser, opgavedeling og redskab med Louise, så hun kan lave en del af maden selv',
        true,
      ],
      ['overtag', 'Overtag al påklædning og madlavning, selv om hun gerne vil deltage'],
    ],
    'Orem retter opmærksomheden mod forskellen mellem egenomsorgsbehov og egenomsorgskapacitet. Støtte kan kompenseres eller reduceres efter dagsform. Koordinér vurdering og samarbejd med ergoterapeut.',
    [
      'Bed Louise vælge en aktivitet, der betyder noget.',
      'Vurder hendes aktuelle evne i forhold til opgaven.',
    ],
    { sources: ['ucn', 'ra'] },
  ),
  multi(
    'juster',
    6,
    'beslutning',
    'Justér støtte og følg symptomer',
    'Hvad dokumenterer og følger du op på efter den aftalte indsats?',
    [
      [
        'mål',
        'Hvad Louise nu kan selv, hvor hun har brug for støtte, og hvordan hun oplever den',
        true,
      ],
      [
        'sygdom',
        'Varighed af stivhed, nye hævede led, træthed og opfølgning med behandlingsteamet',
        true,
      ],
      ['prøve', 'Kun om CRP fortsat er normal'],
    ],
    'Gentag konkrete funktionsobservationer og inddrag træthed og eventuel ny hævelse. Lægelig vurdering af sygdomsaktiviteten er stadig vigtig efter en praktisk forbedring.',
    [
      'Sammenlign med patientens mål.',
      'Hvilken udvikling ville ændre indsatsen eller kræve kontakt?',
    ],
    {
      branchFrom: 'leddegigt-plan',
      branches: {
        knap: 'Louise tager selv skjorten på med hjælpemidlet, men har brug for mere tid om morgenen.',
        energi:
          'Louise kan lave frokost med pauser. Hun har fortsat morgenstivhed og oplever ny hævelse i ét fingerled.',
      },
    },
  ),
  multi(
    'forklar-valg',
    7,
    'medicin',
    'Hvad vil du kontrollere ved opfølgning?',
    'Louise har nu fået ordineret methotrexat. Vælg relevante kontroller og begrundelser inden for sygeplejen.',
    [
      ['uge', 'Kontrollér ugedag og forståelse af ordinationen for at undgå daglig indgift', true],
      ['effekt', 'Følg stivhed og hævelse samt hverdagsfunktion sammen med teamet', true],
      [
        'plan',
        'Sikr at Louise kender planen for blodprøver og relevante symptomhenvendelser',
        true,
      ],
      ['dosis', 'Byt til daglig indgift, hvis morgenstivheden fortsat er udtalt'],
    ],
    'Methotrexat ved leddegigt gives normalt ugentligt. Ved tvivl om ordination stoppes indgiften, indtil den er afklaret. Koordinér monitorering og evaluér patientens funktion og sygdomssymptomer.',
    [
      'Kontrollér rytmen i ordinationen før indgift.',
      'Følg sygdomsaktivitet og sikkerhed samtidigt.',
    ],
    { sources: ['ra', 'mtx'] },
  ),
  reflect(
    'forklar',
    7,
    'beslutning',
    'Forklar Louises forløb',
    explanationPrompt,
    'En tynd ledhinde bidrager til et bevægeligt led. Ved autoimmun synovitis kan hævelse, stivhed og træthed begrænse hverdagen. Vedvarende inflammation kan give pannus og erosion. Aftal støtte til påklædning eller madlavning med Louise, følg hendes egenomsorg og koordinér specialistvurdering.',
    [
      'ledhinde og cytokiner',
      'Synovitis og mulig skade på vævet',
      'Egenomsorg og patientens mål',
      'Sygdomsmodificerende behandling',
      'Funktion og videre opfølgning',
    ],
  ),
];
