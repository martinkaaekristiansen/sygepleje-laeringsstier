// Text and atlas coordinates are kept separate from the shared mission rules.
export const stages = [
  ['samtale', 0, 'interview'],
  ['atlas', 1, 'atlas'],
  ['laboratorium', 1, 'lab'],
  ['smerten', 1, 'signal'],
  ['forklaring', 2, 'chain'],
  ['plan', 3, 'plan'],
  ['opfoelgning', 3, 'review'],
];
export const phaseNames = [
  'Undersøg patienten',
  'Gå ind i kroppen',
  'Løs mysteriet',
  'Hjælp patienten',
];
export const view = (id, label, scene, options = {}) => ({ id, label, scene, options });
const finding = (view, point, title, text) => ({ id: view + '/' + point, title, text });
const control = (label, terms, values) => ({ label, terms, values });
const choice = (id, label, good, response) => ({ id, label, good, response });
const state = (condition, outcome, text, extras = {}) => ({ condition, outcome, text, ...extras });
const card = (id, text, art) => ({ id, text, art });

export const missions = {
  osteoporose: {
    story:
      'Inger bor alene. Hun brækkede hoften, da hun faldt i køkkenet. Nu er hun blevet opereret. Hendes første mål er at komme sikkert på toilettet igen.',
    opening: 'Jeg faldt jo bare i køkkenet. Hvordan kunne min hofte brække af det?',
    questions: [
      {
        id: 'fald',
        ask: 'Spørg, hvordan faldet skete',
        reply: 'Jeg vendte mig i køkkenet og faldt fra stående. Jeg faldt lige ned på hoften.',
        title: 'Hoften brækkede ved et mindre fald',
      },
      {
        id: 'historie',
        ask: 'Spørg, hvordan knoglerne føltes før faldet',
        reply: 'Jeg har aldrig haft ondt i knoglerne før. Jeg troede, de var stærke nok.',
        title: 'Ingen knoglesmerter før faldet',
      },
      {
        id: 'maal',
        ask: 'Spørg, hvad hun håber at kunne igen',
        reply:
          'Jeg vil gerne selv på toilettet. Men jeg bliver svimmel, når jeg rejser mig, og jeg er bange for at falde igen.',
        title: 'Vil sikkert på toilettet og er svimmel ved oprejsning',
      },
    ],
    atlas: {
      title: 'Find det, der bærer Ingers vægt',
      question: 'Find knoglens ydre skal, dens indre net og en celle, der bryder knogle ned.',
      views: [
        view('knogle', 'Se knoglen', 'knogle'),
        view('vaev', 'Se vævet tæt på', 'knogle', { zoom: true }),
        view('celle', 'Se cellerne', 'knoglecelle'),
        view('brud', 'Se brudsteder', 'frakturer'),
      ],
      findings: [
        finding(
          'knogle',
          'skal',
          'Knoglens ydre skal',
          'Den hårde skal bærer en del af belastningen. Ved knogleskørhed kan skallen få flere små huller.',
        ),
        finding(
          'vaev',
          'net',
          'Knoglens indre net',
          'Inde i knoglen støtter små bjælker hinanden. De hedder trabekler. Færre forbindelser gør knoglen mere sårbar.',
        ),
        finding(
          'celle',
          'klast',
          'Cellen, der bryder knogle ned',
          'Cellen hedder en osteoklast. Den fjerner gammelt knoglevæv, så nyt væv kan bygges op.',
        ),
      ],
      detail:
        'Den kompakte skal kaldes kortikal knogle. Det indre net kaldes trabekulær knogle. Osteoblaster danner nyt væv, og osteocytter registrerer belastning inde i knoglen. Ved osteomalaci er det i stedet mineraliseringen af nyt væv, der er nedsat. DXA er en røntgenmåling af knogletæthed. Den bruges sammen med andre oplysninger om brudrisiko.',
    },
    lab: {
      title: 'Prøv at ændre, hvordan knoglen fornyr sig',
      question:
        'Lav først et forsøg, hvor knoglen mister væv. Find så en måde at holde knoglen i balance eller bygge mere op.',
      scene: 'knogle',
      controls: [
        control('Celler, der bryder knogle ned', 'Osteoklaster', [
          'Lavere aktivitet',
          'Højere aktivitet',
        ]),
        control('Celler, der bygger knogle op', 'Osteoblaster', [
          'Lavere aktivitet',
          'Højere aktivitet',
        ]),
      ],
      hypotheses: [
        ['lige', 'Knoglen er i balance'],
        ['tab', 'Knoglen mister væv'],
        ['gevinst', 'Knoglen bygger væv op'],
      ],
      variants: {
        '00': state(
          0,
          'lige',
          'Der fjernes og bygges lige meget. Det indre net bevarer sine forbindelser i modellen.',
        ),
        '01': state(
          4,
          'gevinst',
          'Der bygges mere op, end der fjernes. I udsnittet ser du mere væv i det indre net.',
        ),
        10: state(
          2,
          'tab',
          'De små bjælker bliver tyndere og mister forbindelser. Skallen får flere små porer. Knoglen tåler derfor mindre belastning.',
        ),
        11: state(
          0,
          'lige',
          'Begge typer celler arbejder mere. I denne model holder de stadig hinanden i balance.',
        ),
      },
      experiments: [['tab'], ['lige', 'gevinst']],
      actions: [{ id: 'belast', label: 'Sammenlign under belastning' }],
      requiredActions: ['belast'],
      finding:
        'Når knoglens net mister forbindelser, kan den tåle mindre belastning. Det gør Ingers brud ved et mindre fald lettere at forstå.',
      detail:
        'Modellen viser retning og struktur. Den regner hverken styrke, risiko eller tid ud. Aldring, mindre østrogen efter overgangsalderen, immobilitet og længere brug af glukokortikoider kan forskyde balancen.',
    },
    signal: {
      title: 'Følg smerten fra hoften',
      question:
        'Følg signalet fra hoften til hjernen. Find det sted, hvor signalet starter efter bruddet.',
      target: 0,
      assessment: 'Hvor starter smertesignalet efter bruddet?',
      prompt: 'Her starter signalet',
      feedback:
        'Bruddet skader vævet omkring knoglen. Frie nerveender reagerer på skaden og sender signalet videre.',
    },
    chain: {
      title: 'Forklar, hvorfor Ingers hofte brækkede',
      question:
        'Vælg det fund, din forklaring skal passe med. Læg derefter kortene, så hvert led forklarer det næste.',
      evidence: 'fald',
      cards: [
        card('brud', 'Ingers hofte brækker ved et mindre fald', 'atlas:frakturer'),
        card('net', 'Bjælkerne i det indre net bliver tyndere', 'atlas:knogle-2'),
        card('styrke', 'Knoglen tåler mindre belastning', 'atlas:knogle-3'),
        card('balance', 'Der fjernes mere knogle, end der bygges op', 'atlas:knoglecelle'),
      ],
      edges: [
        ['balance', 'net'],
        ['net', 'styrke'],
        ['styrke', 'brud'],
      ],
      feedback:
        'Inger kunne gå uden knoglesmerter før faldet. Tabet af væv og forbindelser gjorde knoglen sårbar. Bruddet udløste smerten.',
    },
    plan: {
      title: 'Aftal det første toiletbesøg',
      opening: 'Jeg vil gerne på toilettet, men jeg bliver lidt svimmel, når jeg rejser mig.',
      resultQuote: ['Inger', 'Tak. Jeg vil gerne prøve igen, når svimmelheden er væk.'],
      resultReason:
        'Du tog hensyn til Ingers svimmelhed og risiko for at falde. Følg behandlingsplanen, og vurder smerte og svimmelhed, før hun prøver igen.',
      basisRetry:
        'Du har valgt en sikker handling. Se på begrundelsen igen. Hvad fortalte Inger, som kan gøre det farligt at rejse sig alene?',
      evidence: 'maal',
      choices: [
        choice(
          'stoette',
          'Spørge ind til smerter og svimmelhed og hjælpe Inger med at rejse sig sikkert.',
          true,
          'Du hjælper Inger op at sidde. Hun bliver svimmel, så I holder en pause.',
        ),
        choice(
          'alene',
          'Lade Inger gå alene med rollatoren.',
          false,
          'Vent med at lade Inger gå alene. Svimmelheden øger risikoen for at falde. Vælg en handling, hvor du først vurderer hendes tilstand og tilbyder støtte.',
        ),
        choice(
          'seng',
          'Lade Inger blive i sengen, indtil smerterne er væk.',
          false,
          'Undersøg, hvad der gør det sikkert for Inger at komme op. Tilpas støtten til smerterne og behandlingsplanen.',
        ),
      ],
      information:
        'Inger har fået ordineret smertestillende efter operationen. Se efter, om det gør det lettere at bevæge sig. Opioider kan gøre hende sløv, påvirke vejrtrækningen og gøre tarmen langsom. Se efter tegn, og følg planen for tarmfunktion.',
      detail:
        'Se efter smerte ved bevægelse, ortostatisk svimmelhed og funktion. Følg ordination for analgesi og laksantia. Paracetamol påvirker smerte og feber. Bisfosfonater bremser osteoklasternes nedbrydning og bruges til frakturforebyggelse. Planlæg rehabilitering og faldforebyggelse sammen med Inger. Martinsen kan knyttes til den faglige opmærksomhed på hendes utryghed og behov for hjælp.',
    },
    review: {
      title: 'Se, om hjælpen virker',
      saveLabel: 'Gem planen for næste toiletbesøg',
      question:
        'Efter en pause sidder Inger trygt. Hun bliver igen lidt svimmel, da hun rejser sig.',
      choices: [
        choice(
          'juster',
          'Sæt hende sikkert igen. Vurdér svimmelhed, smerte og næste forsøg med teamet.',
          true,
          'I udsætter gåturen og aftaler en ny vurdering. Inger ved, hvem hun skal kalde på.',
        ),
        choice(
          'fortsaet',
          'Fortsæt hurtigt til toilettet, så svimmelheden kan gå over.',
          false,
          'Svimmelhed ved oprejsning ændrer, hvad Inger kan gøre sikkert lige nu.',
        ),
      ],
      note: 'Skriv kort, hvad du vil se efter ved næste toiletbesøg.',
      detail:
        'Notér støttebehov, smerte ved bevægelse, svimmelhed, gangfunktion og aftale med Inger. Meld ændringer videre. Følg også afføring og medicinbivirkninger.',
    },
    end: {
      result:
        'Inger har en aftale om, hvordan hun kan prøve at komme på toilettet med støtte. Hun har fortsat brug for hjælp, mens smerter og svimmelhed bliver fulgt.',
      quote:
        'Nu ved jeg, hvorfor hoften kunne brække. Jeg siger til, inden jeg prøver at rejse mig igen.',
      practice:
        'Prøv at forklare, hvordan både mængden af knogle og dens indre net betyder noget for styrken.',
    },
    sources: ['osteoporose', 'hofte', 'opioid', 'smerte', 'ucn'],
  },
};

missions.slidgigt = {
  story:
    'Erik har ondt i sit højre knæ og har opgivet havearbejdet. Han er bange for at slide resten af brusken væk, hvis han bevæger sig.',
  opening:
    'Jeg vil gerne ud til mine tomater igen. Men slider jeg ikke mere af knæet, når jeg går?',
  questions: [
    {
      id: 'moenster',
      ask: 'Spørg, hvornår knæet gør ondt',
      reply: 'Det er værst på trapper, og de første skridt efter jeg har siddet, er stive.',
      title: 'Smerte på trapper og stivhed efter hvile',
    },
    {
      id: 'bekymring',
      ask: 'Spørg, hvad han er bange for',
      reply: 'Jeg tror, det slider mere brusk væk, hver gang jeg bøjer knæet.',
      title: 'Frygter, at bevægelse skader brusken',
    },
    {
      id: 'maal',
      ask: 'Spørg, hvad han savner at gøre',
      reply:
        'Jeg vil gerne plante tomater og gå over til naboen. En træningstur uden mål får jeg sjældent gjort.',
      title: 'Vil tilbage til haven og over til naboen',
    },
  ],
  atlas: {
    title: 'Find væv, som kan gøre ondt',
    question:
      'Brusken har ingen smerteførende nerveender. Undersøg brusken, knoglen under den og ledhinden for at finde andre smertekilder.',
    views: [
      view('knae', 'Se det raske knæ', 'knae'),
      view('forandret', 'Se Eriks knæ', 'knae', { condition: 2 }),
      view('vaev', 'Se brusk tæt på', 'bruskcelle', { condition: 2 }),
    ],
    findings: [
      finding(
        'knae',
        'brusk',
        'Ledbrusken',
        'Brusk har hverken blodkar eller smerteførende nerveender. Den gør leddets overflade glat og fordeler tryk.',
      ),
      finding(
        'forandret',
        'knogle',
        'Knoglen under brusken',
        'Knoglen under brusken har nerver. Når den bliver belastet på en anden måde, kan den bidrage til smerter.',
      ),
      finding(
        'forandret',
        'synovium',
        'Ledhinden',
        'Den tynde hinde på indersiden af leddet har nerver. Den kan blive irriteret og hæve.',
      ),
    ],
    detail:
      'Ledvæsken giver brusk næring. Bruskcellerne kaldes chondrocytter. Kollagen type II holder vævet sammen, og proteoglykaner som aggrecan binder vand. Ved slidgigt kan der også komme små knogleudvækster ved leddets rand. De kaldes osteofytter.',
  },
  lab: {
    title: 'Prøv knæet i bevægelse',
    question:
      'Bøj det raske knæ. Sammenlign derefter rask og forandret brusk. Find en ændring i ledhinden, som kan bidrage til smerte.',
    scene: 'knae',
    controls: [
      control('Bruskens overflade', '', ['Glat og jævn', 'Tyndere og ujævn']),
      control('Ledhinden', 'Synovialmembran', ['Rolig', 'Irriteret']),
    ],
    hypotheses: [
      ['rolig', 'Vævet ser roligt ud'],
      ['brusk', 'Trykket kan ændre sig under brusken'],
      ['hinde', 'Ledhinden kan gøre ondt'],
      ['begge', 'Begge væv kan bidrage til smerte'],
    ],
    variants: {
      '00': state(0, 'rolig', 'Brusken har en jævn overflade, og ledhinden er tynd.'),
      '01': state(1, 'hinde', 'En irriteret ledhinde kan gøre ondt, også når brusken er bevaret.', {
        overlays: ['synovitis'],
      }),
      10: state(
        2,
        'brusk',
        'Ujævn brusk fordeler trykket anderledes. Knoglen under brusken kan reagere.',
        { overlays: ['tryk'] },
      ),
      11: state(2, 'begge', 'Ledhinden og knoglen under brusken kan begge sende smertesignaler.', {
        overlays: ['synovitis', 'tryk'],
      }),
    },
    experiments: [['brusk'], ['hinde', 'begge']],
    actions: [
      { id: 'bevaeg', label: 'Bøj eller stræk det raske knæ' },
      { id: 'sammenlign', label: 'Sammenlign med rask brusk' },
    ],
    requiredActions: ['bevaeg', 'sammenlign'],
    finding:
      'Eriks brusk kan fordele tryk anderledes. Det er blandt andet ledhinden og knoglen under brusken, der kan gøre ondt.',
    detail:
      'Den viste bøjning viser normal bevægelse. Forandringer i forsøget styres af de separate vævsvalg. Tilpasset aktivitet kan træne funktion og styrke. Smertens styrke følger ikke nødvendigvis røntgenfundene.',
  },
  signal: {
    title: 'Følg et signal fra Eriks knæ',
    assessment: 'Hvor kan signalet dæmpes eller forstærkes på vej til hjernen?',
    question:
      'Følg signalet ind i rygmarven og op til hjernen. Find det sted, hvor signalet kan blive dæmpet eller forstærket, før det når hjernen.',
    target: 2,
    prompt: 'Her kan signalet ændres',
    feedback:
      'I rygmarvens baghorn kan signalet blive dæmpet eller forstærket. En given vævsændring kan derfor give forskellige smerter.',
  },
  chain: {
    title: 'Forklar Eriks smerte på trapper',
    question: 'Brug et fund fra samtalen, og forbind forandringer i knæet med dét, Erik mærker.',
    evidence: 'moenster',
    cards: [
      card('smerte', 'På trappen mærker Erik smerte fra knæet', 'hud'),
      card('hinde', 'Ledhinden kan blive irriteret', 'atlas:knae-2-syn'),
      card('brusk', 'Den ujævne brusk fordeler trykket anderledes', 'atlas:bruskcelle-1'),
      card('knogle', 'Knoglen under brusken kan reagere på trykket', 'atlas:knae-2'),
    ],
    edges: [
      ['brusk', 'knogle'],
      ['knogle', 'smerte'],
      ['hinde', 'smerte'],
    ],
    feedback:
      'Ledhinden og knoglen under brusken kan bidrage hver for sig. Begge kan give smerte. Det er stadig muligt at finde en måde at bevæge sig på, som passer til Erik.',
  },
  plan: {
    title: 'Lav en plan for vejen tilbage i haven',
    question: 'Erik vil dyrke tomater igen. Han er usikker på, hvor meget knæet kan holde til.',
    evidence: 'maal',
    choices: [
      choice(
        'have',
        'Aftal en kort tur til haven med pauser og en let opgave.',
        true,
        'Erik fik vandet tomaterne med en pause. På trappen tilbage gjorde knæet mere ondt.',
      ),
      choice(
        'ro',
        'Bed Erik holde knæet i ro, til det er smertefrit.',
        false,
        'Erik savner haven. Hjælp ham med at finde en lille aktivitet, han kan afprøve i sit eget tempo.',
      ),
      choice(
        'pres',
        'Aftal, at Erik gennemfører fuldt havearbejde med det samme.',
        false,
        'Målet giver mening for Erik. Aftal en mindre opgave og følg, hvordan knæet reagerer.',
      ),
    ],
    information:
      'Erik har haft mavesår og har nedsat nyrefunktion. Hvis han spørger til gigtmedicin, skal du tage de oplysninger med i vurderingen og afklare det med behandleren.',
    detail:
      'NSAID bremser enzymet cyclooxygenase (COX), så der dannes færre prostaglandiner. Det kan lindre smerte. Prostaglandiner bidrager også til at beskytte maven og holde blodforsyningen til nyrerne. Lokalt NSAID har anden systemisk eksponering end tabletter. I Fundamentals of Care hænger Eriks mål, utryghed, relation og fysiske funktion sammen.',
  },
  review: {
    title: 'Tilpas planen efter den første tur',
    saveLabel: 'Gem aftalen om næste tur',
    question:
      'Erik vil gerne prøve en tur mere. Han tænker på, om der er en lettere vej end trappen.',
    choices: [
      choice(
        'tilpas',
        'Aftal en lettere vej eller en kortere tur. Sammenlign gang og smerte næste gang.',
        true,
        'Erik vælger en kortere tur først. I aftaler at følge, hvad han når, og hvordan knæet har det bagefter.',
      ),
      choice(
        'stop',
        'Stop alle ture på grund af smerterne på trappen.',
        false,
        'Brug det, der fungerede, og tilpas den del, som gjorde turen svær.',
      ),
    ],
    note: 'Skriv kort, hvad du vil følge sammen med Erik.',
    detail:
      'Notér varighed, rejse-sætte-sig, trappe- eller gangfunktion, smerte og patientens oplevelse. Overvej om plan eller smertelindring skal justeres med teamet.',
  },
  end: {
    result:
      'Erik har afprøvet en mindre opgave i haven. Han har stadig smerter, men I har en aftale om en tur, der passer bedre til ham.',
    quote: 'Jeg kan godt starte i det små. Tomaterne behøver jo ikke alle sammen vand på én gang.',
    practice:
      'Forklar, hvorfor knæet kan gøre ondt, selv om brusken ikke har smerteførende nerveender.',
  },
  sources: ['artrose', 'artrosebio', 'foc', 'nsaid', 'smerte'],
};

missions.leddegigt = {
  story:
    'Louise har hævede fingerled på begge hænder. Om morgenen er hænderne stive. Hun er træt og vil helst klare mere selv igen.',
  opening:
    'Jeg kan knap åbne et glas eller få skjorten på om morgenen. Hvordan skal jeg passe mit arbejde?',
  questions: [
    {
      id: 'led',
      ask: 'Spørg, hvilke led der generer hende',
      reply: 'Fingrene på begge hænder er hævede og ømme.',
      title: 'Hævede fingerled på begge hænder',
    },
    {
      id: 'morgen',
      ask: 'Spørg, hvornår stivheden er værst',
      reply:
        'Det tager lang tid om morgenen, før fingrene kommer i gang. Jeg er også mere træt i løbet af dagen.',
      title: 'Langvarig morgenstivhed og træthed',
    },
    {
      id: 'maal',
      ask: 'Spørg, hvad hun helst vil klare selv',
      reply:
        'Jeg vil gerne kunne knappe skjorten og lave lidt mad, uden at det tager hele min energi.',
      title: 'Vil selv tage tøj på og lave lidt mad',
    },
  ],
  atlas: {
    title: 'Find stedet, hvor leddet reagerer',
    question:
      'Find den normale ledhinde. Se derefter efter blodkar og immunceller tæt på den betændte ledhinde.',
    views: [
      view('led', 'Se et raskt fingerled', 'finger'),
      view('haevet', 'Se et hævet fingerled', 'finger', { condition: 2 }),
      view('vaev', 'Se ledhinden tæt på', 'synoviumcelle', { condition: 2 }),
    ],
    findings: [
      finding(
        'led',
        'synovium',
        'Den tynde ledhinde',
        'I et raskt led hjælper ledhinden med at holde ledvæsken i balance.',
      ),
      finding(
        'vaev',
        'kar',
        'Små blodkar i ledhinden',
        'Ved vedvarende betændelse kan der dannes flere små kar. De fører blandt andet immunceller til vævet.',
      ),
      finding(
        'vaev',
        'immuncelle',
        'En immuncelle i ledhinden',
        'Immunceller sender stoffer til hinanden. Signalstofferne kaldes cytokiner. De kan holde betændelsen i gang.',
      ),
    ],
    detail:
      'Leddegigt er en autoimmun sygdom. Immunforsvaret holder en betændelsesreaktion i gang i ledhinden. Hævede små led på begge hænder og lang morgenstivhed giver mistanke. Blodprøver og klinisk undersøgelse vurderes sammen.',
  },
  lab: {
    title: 'Se, hvad immunforsvaret gør ved ledhinden',
    question:
      'Flyt skyderen. Sammenlign, hvad en kort reaktion og en vedvarende reaktion gør ved ledhinden omkring brusken og knoglen.',
    scene: 'finger',
    controls: [
      control('Immunforsvarets aktivitet i ledhinden', '', [
        'Rolig',
        'Kort reaktion',
        'Vedvarende reaktion',
      ]),
    ],
    hypotheses: [
      ['rolig', 'Ledhinden forbliver tynd'],
      ['kort', 'Hinden hæver og kan falde til ro igen'],
      ['skade', 'Vævet kan brede sig og skade leddet'],
    ],
    variants: {
      0: state(0, 'rolig', 'Hinden er tynd.'),
      1: state(1, 'kort', 'Hinden bliver tykkere. En kort reaktion kan falde til ro igen.', {
        overlays: ['immun'],
      }),
      2: state(
        2,
        'skade',
        'Vedvarende betændelse kan danne tykkere væv, der breder sig langs ledkanten. Det kaldes pannus. Det kan skade både brusk og knogle.',
        { overlays: ['immun'] },
      ),
    },
    experiments: [['kort'], ['skade']],
    actions: [{ id: 'sammenlign', label: 'Sammenlign ledhinden med et raskt led' }],
    requiredActions: ['sammenlign'],
    finding:
      'Vedvarende betændelse gør Louises ledhinde tykkere. Det kan give hævelse, stivhed og smerter og på sigt skade knogle og brusk.',
    detail:
      'Lysprikkerne viser princippet bag signaler i ledhinden. Cytokiner som TNF og IL-6 kan holde inflammationen i gang. Erosion er tab af knogle ved leddets rand. Ledskade er mulig og afhænger af blandt andet sygdomsaktivitet.',
  },
  signal: {
    title: 'Følg smerte fra Louises finger',
    assessment: 'Hvor kan betændelsen først gøre en nerve mere følsom?',
    question:
      'Følg signalet til hjernen. Find det første sted, hvor betændelsen ved leddet kan gøre en nerve mere følsom.',
    target: 0,
    prompt: 'Her bliver nerven følsom først',
    feedback:
      'Stoffer fra betændelsen kan gøre de frie nerveender omkring leddet mere følsomme. Dermed kan et lille tryk føles stærkere.',
  },
  chain: {
    title: 'Forklar, hvorfor fingrene er svære at bruge om morgenen',
    question:
      'Brug et fund fra Louise. Forbind aktiviteten i immunforsvaret med ændringen i leddet og det, hun oplever.',
    evidence: 'morgen',
    cards: [
      card('haevet', 'Ledhinden hæver og fylder mere', 'atlas:finger-1'),
      card('funktion', 'Louise har svært ved at bruge fingrene', 'atlas:finger-2'),
      card('immun', 'Immunforsvaret holder leddet i alarmberedskab', 'cytokiner'),
      card('stof', 'Immuncellerne sender flere signalstoffer', 'atlas:synoviumcelle-1'),
    ],
    edges: [
      ['immun', 'stof'],
      ['stof', 'haevet'],
      ['haevet', 'funktion'],
    ],
    feedback:
      'Betændelse i ledhinden bidrager til hævelse, stivhed og smerter. Træthed kan også hænge sammen med betændelse, søvn og smerte.',
  },
  plan: {
    title: 'Aftal, hvilken hjælp Louise har brug for',
    question:
      'Louise vil helst klare påklædning og madlavning selv. Nogle af de små greb er svære lige nu.',
    evidence: 'maal',
    choices: [
      choice(
        'del',
        'Aftal, hvad Louise klarer selv. Afprøv et hjælpemiddel til de svære trin.',
        true,
        'Louise prøver en knaplukker. Hun klarer skjorten med en pause, men har stadig svært ved tunge gryder.',
      ),
      choice(
        'over',
        'Gør al påklædning og madlavning for hende.',
        false,
        'Sæt ord på, hvad hun selv vil og kan. Aftal støtte til resten.',
      ),
      choice(
        'staa',
        'Bed Louise klare alle trin som før, så hun holder sig i gang.',
        false,
        'Nogle trin kræver mere greb og energi, end Louise har i dag. Aftal støtte, pauser og trygge delopgaver.',
      ),
    ],
    information:
      'Louise er ved at få lagt en plan for medicin med specialafdelingen. Kontrollér ordination og opfølgning, før du vejleder om hendes behandling.',
    detail:
      'I Orems teori kan plejeren støtte de dele af egenomsorgen, patienten har svært ved, og bevare det, patienten kan selv. NSAID og glukokortikoid kan dæmpe symptomer. Sygdomsmodificerende medicin (DMARD) påvirker sygdommens aktivitet. Methotrexat gives normalt ugentligt ved leddegigt. Kontrollér ordination, blodprøver og planen for infektionstegn og andre bivirkninger. Biologisk DMARD kan blandt andet hæmme TNF.',
  },
  review: {
    title: 'Følg op på hverdagen med Louise',
    saveLabel: 'Gem det, du vil følge sammen med Louise',
    question: 'Louise bliver træt, når hun står længe og laver mad.',
    choices: [
      choice(
        'fordel',
        'Aftal korte køkkentrin og pauser. Tilbyd vurdering af sikre redskaber.',
        true,
        'Louise vil prøve at lave frokost med lette redskaber. Hun vil have hjælp til at flytte en varm gryde.',
      ),
      choice(
        'foer',
        'Fjern hjælpemidlerne, når hun selv kan bruge knaplukkeren.',
        false,
        'Hjælp til én opgave fortæller ikke, hvordan hun klarer en anden.',
      ),
    ],
    note: 'Skriv en ting om funktion eller træthed, du vil følge.',
    detail:
      'Spørg til greb, stivhed, smerte og udmattelse. Følg op med Louise og relevante fagpersoner. Notér, hvad der lykkes, og hvad der kræver hjælp.',
  },
  end: {
    result:
      'Louise har afprøvet støtte til at klæde sig på. Hun har fortsat morgenstivhed og har brug for hjælp til enkelte opgaver i køkkenet.',
    quote:
      'Det hjælper at kunne gøre noget selv igen. Jeg vil gerne tage køkkenet ét trin ad gangen.',
    practice:
      'Forklar forskellen mellem medicin, der lindrer symptomer, og behandling, der dæmper sygdommens aktivitet.',
  },
  sources: ['ra', 'rabio', 'mtx', 'smerte', 'ucn'],
};

missions.diskusprolaps = {
  story:
    'Thomas har ondt i lænden. Smerten jager ned langs ydersiden af højre ben til fodryggen. Han har sovet dårligt de sidste nætter.',
  opening: 'Min fod prikker. Jeg er bange for, at noget i ryggen er blevet ødelagt for altid.',
  questions: [
    {
      id: 'ben',
      ask: 'Spørg, hvor smerten og prikken går hen',
      reply: 'Det jager fra lænden ned langs højre ben og helt til toppen af foden.',
      title: 'Jag til højre fodryg',
    },
    {
      id: 'nyt',
      ask: 'Spørg til kraft, følesans og toiletbesøg',
      reply:
        'Foden prikker. Jeg kan stadig løfte den, og der er ingen ny ændring, når jeg går på toilettet.',
      title: 'Prikken, bevaret kraft og ingen nye blæresymptomer ved første møde',
    },
    {
      id: 'maal',
      ask: 'Spørg, hvad Thomas vil kunne igen',
      reply: 'Jeg vil gerne sove og bevæge mig lidt mere. Jeg er bange for at gøre det værre.',
      title: 'Vil sove bedre og finde en tryg måde at bevæge sig på',
    },
  ],
  atlas: {
    title: 'Følg nerven fra ryggen til foden',
    question:
      'Find diskussens ydre ring og bløde kerne i tværsnit. Find derefter nerven og dens forbindelse til følesans og kraft ved foden.',
    views: [
      view('ryg', 'Fra siden', 'ryg'),
      view('diskus', 'Diskus tæt på', 'aksial', { zoom: true, condition: 2 }),
      view('skraa', 'Skrå vinkel', 'skraa', { condition: 2 }),
      view('forfra', 'Forfra', 'koronal', { condition: 2 }),
      view('ben', 'Ned til foden', 'ben'),
    ],
    findings: [
      finding(
        'diskus',
        'annulus',
        'Diskussens ydre ring',
        'Den stærke ring af fibre kaldes annulus fibrosus. Den holder den bløde kerne på plads.',
      ),
      finding(
        'diskus',
        'nucleus',
        'Diskussens bløde kerne',
        'Kernen kaldes nucleus pulposus. Den er vandrig og hjælper diskus med at fordele tryk.',
      ),
      finding(
        'diskus',
        'passerende',
        'Nerveroden ved diskus',
        'L5-roden passerer tæt forbi diskus mellem L4 og L5. Diskusmateriale kan trykke på nerven eller irritere den.',
      ),
      finding(
        'ben',
        'fodryg',
        'Området på fodryggen',
        'L5 fører blandt andet signaler fra huden på fodryggen. Hudområderne overlapper og varierer.',
      ),
      finding(
        'ben',
        'ekstension',
        'Løft af storetåen',
        'L5 er også med til at styre muskler, der løfter storetåen. Sammenlign kraft og følesans med den anden side.',
      ),
    ],
    detail:
      'Ved protrusion har det forskudte materiale en bred basis. Ved ekstrusion rager materialet længere ud end basen i mindst ét plan, eller forbindelsen er brudt. MR-fund vurderes sammen med symptomer og side. Hudområder kaldes dermatomer. Muskelbevægelser, der hænger sammen med en rod, beskrives som myotomer.',
  },
  lab: {
    title: 'Flyt diskusforandringen, og se hvilken rod der ligger tæt på',
    question:
      'Undersøg, hvad der sker lige bag diskus og ude ved siden. Skift også mellem roligt og irriteret væv omkring roden.',
    scene: 'aksial',
    controls: [
      control('Diskusmaterialets placering', '', [
        'Inde i diskus',
        'Bagud mod højre',
        'Ude ved rodens åbning',
        'Midt bag diskus',
      ]),
      control('Vævet omkring roden', 'Lokal inflammation', ['Roligt', 'Irriteret']),
    ],
    hypotheses: [
      ['ro', 'Ingen rod er tæt på en forandring'],
      ['l5', 'Den passerende L5-rod kan påvirkes'],
      ['l4', 'Den udtrædende L4-rod kan påvirkes'],
      ['flere', 'Flere rødder kan påvirkes'],
    ],
    variants: {
      '00': state(0, 'ro', 'Der er plads omkring rødderne i dette udsnit.'),
      '01': state(0, 'ro', 'Uden den viste diskusforandring fremhæver modellen ingen bestemt rod.'),
      10: state(
        2,
        'l5',
        'Materialet ligger tæt på L5, som passerer bag diskus. Tryk kan påvirke roden.',
        { overlays: ['tryk'] },
      ),
      11: state(
        2,
        'l5',
        'Tryk og lokal betændelse kan begge irritere L5. Smerte afhænger af mere end, hvor stort trykket er.',
        { overlays: ['tryk', 'inflammation'] },
      ),
      20: state(0, 'l4', 'Materiale ude ved rodens åbning ligger tæt på den udtrædende L4-rod.', {
        overlays: ['foramen'],
      }),
      21: state(
        0,
        'l4',
        'Det forskudte materiale og lokal irritation ligger tæt på den udtrædende L4-rod.',
        { overlays: ['foramen', 'foramen-immun'] },
      ),
      30: state(3, 'flere', 'Midt i rygkanalen ligger flere rødder tæt på hinanden.', {
        overlays: ['central'],
      }),
      31: state(
        3,
        'flere',
        'Flere rødder kan påvirkes. Den lokale reaktion ændrer ikke, at blære- eller sadelsymptomer kan være tegn på akut påvirkning.',
        { overlays: ['central'] },
      ),
    },
    experiments: [['l5'], ['l4']],
    actions: [{ id: 'sammenlign', label: 'Sammenlign med en diskus uden forandring' }],
    requiredActions: ['sammenlign'],
    finding:
      'L5-roden ligger tæt på den viste diskusforandring og leder signaler til og fra toppen af foden. Det forklarer, hvordan Thomas kan mærke smerte langt fra ryggen.',
    detail:
      'Diskusmateriale kan påvirke en rod mekanisk og give en lokal inflammatorisk reaktion. En foraminal forandring kan ramme en anden rod end en posterolateral forandring på samme niveau. Modellen forudsiger ingen smertegrad.',
  },
  signal: {
    title: 'Følg, hvordan en irriteret rod kan give et jag i foden',
    assessment: 'Hvilken del af signalvejen forbinder ryggen med foden?',
    question:
      'Følg signalet mod hjernen. Find den del af signalvejen, der forbinder ryggen med foden.',
    target: 1,
    prompt: 'Her løber forbindelsen til foden',
    feedback:
      'En rod fører signaler videre fra benet. Når roden er irriteret, kan smerten føles i det område, nerven forsyner.',
    notes: [
      'Nerveender i hud og andet væv sender normalt information fra benet. Foden kan også føles øm eller prikke, når nerven påvirkes længere oppe.',
      'Nervefibre fra fodryggen løber gennem benet til L5-roden. Lokal irritation eller tryk kan påvirke signalerne her.',
      'Signalerne når rygmarven, hvor de kan blive bearbejdet og sendt videre mod hjernen.',
      'Hjernen bearbejder signalerne, som kan opleves som et jag ned i benet.',
    ],
  },
  chain: {
    title: 'Forklar sammenhængen mellem Thomas’ ryg og fod',
    question:
      'Tag det relevante fund fra Thomas, og forbind det, du så ved diskus, med det, han mærker i foden.',
    evidence: 'ben',
    cards: [
      card('fod', 'Thomas mærker et jag på fodryggen', 'atlas:ben'),
      card('tryk', 'Diskusmateriale ligger ved L5', 'atlas:aksial-2'),
      card('signal', 'Nerven fører signaler til og fra foden', 'transmission'),
      card('irritation', 'Tryk og betændelse kan irritere roden', 'atlas:aksial-2-syn'),
    ],
    edges: [
      ['tryk', 'irritation'],
      ['irritation', 'fod'],
      ['signal', 'fod'],
    ],
    feedback:
      'Forandringen i ryggen ligger ved en rod, der har forbindelse til foden. Den kan forklare udstrålingen. Undersøg også, om kraft eller følesans ændrer sig.',
  },
  plan: {
    title: 'Find en tryg måde at være i bevægelse',
    question: 'Thomas vil gerne sove bedre og bevæge sig lidt mere.',
    evidence: 'maal',
    choices: [
      choice(
        'gang',
        'Aftal korte ture, pauser efter behov og en klar plan ved nye symptomer.',
        true,
        'Thomas går lidt længere og føler sig roligere. Han mærker stadig jag ved nogle skift i stilling.',
      ),
      choice(
        'leje',
        'Prøv en stilling, der gør det lettere at hvile. Aftal små ture og opfølgning.',
        true,
        'Thomas kan hvile bedre. Han går endnu meget lidt, men vil afprøve korte ture efter sine pauser.',
      ),
      choice(
        'ignorer',
        'Vælg en plan ud fra det viste udsnit alene.',
        false,
        'Tal med Thomas om det, der virker i hverdagen. Følg symptomer, kraft, følesans og funktion over tid.',
      ),
    ],
    information:
      'Afklar den smertestillende medicin med Thomas og behandleren. Vurdér vejledt effekt og bivirkninger sammen med søvn og bevægelse.',
    detail:
      'Anvend ordination og klinisk vurdering. Paracetamol har begrænset dokumentation som eneste middel mod lændesmerte. Overvej risici ved NSAID. Gabapentinoider og opioider anvendes ikke som rutine ved iskias. Vurdér nye neurologiske ændringer særskilt fra smerteintensitet.',
  },
  review: {
    title: 'Følg funktionen, når Thomas prøver planen',
    saveLabel: 'Gem det, du vil følge hos Thomas',
    question: 'Du møder Thomas igen. Sammenlign, hvordan han bevæger sig nu, med det første møde.',
    choices: [
      choice(
        'sammenlign',
        'Følg gang, kraft og følesans. Gentag aftalen om at reagere på nye faresignaler.',
        true,
        'Thomas ved, at han skal sige til med det samme ved nye problemer med blære eller følelsen mellem benene.',
      ),
      choice(
        'mri',
        'Brug kun størrelsen på diskusforandringen til at vurdere effekten.',
        false,
        'Forandringer på billeder forklarer ikke alene, hvordan foden og benet fungerer.',
      ),
    ],
    note: 'Skriv én ændring, du vil spørge Thomas om ved næste kontakt.',
    detail:
      'Dokumentér side og fordeling, udvikling i gang, storetåens løft og blære-, tarm- og ridebuksefølelse. Nyt betydeligt eller tiltagende krafttab kræver hurtig lægelig vurdering.',
  },
  acute: {
    title: 'Ny besked fra Thomas',
    question:
      'I en særskilt situation fortæller Thomas, at han pludselig har svært ved at lade vandet og er følelsesløs mellem benene. Hvad gør du først?',
    critical: true,
    alert: 'De nye ændringer kan være tegn på, at flere nerver er påvirket. Reagér med det samme.',
    choices: [
      choice(
        'akut',
        'Kontakt straks den akutte lægelige hjælp efter den lokale vej.',
        true,
        'Du har kontaktet det akutte team. Fortæl, hvornår blæreproblemerne og følelsesløsheden begyndte.',
      ),
      choice(
        'vent',
        'Vent på, om han også mister kraft i benene.',
        false,
        'Vent ikke på krafttab. Nye blære- eller føleforstyrrelser kan være tegn på cauda equina-syndrom. Kontakt akut lægelig hjælp nu.',
      ),
      choice(
        'journal',
        'Skriv journalen færdig, før du ringer.',
        false,
        'Kontakt akut lægelig hjælp med det samme. Dokumentér efter kontakten.',
      ),
    ],
    detail:
      'Cauda equina er bundtet af nerver under rygmarvens afslutning omkring L1–L2. Sakrale nerver bidrager til følesans omkring skridt og sæde samt blære- og tarmkontrol. Et nyt relevant faresignal kan give mistanke, også med bevaret benkraft.',
  },
  end: {
    result:
      'Thomas har en plan for tryg bevægelse og opfølgning. Da han i en særskilt situation fik nye faresignaler, sørgede du for akut lægelig vurdering.',
    quote:
      'Det giver mening, at ryggen kan få smerten til at jage i foden. Jeg ved nu også, hvilke ændringer jeg skal sige til om med det samme.',
    practice:
      'Forklar, hvorfor en ændring i blæren kan være vigtig, selv om Thomas stadig kan løfte foden.',
  },
  sources: ['diskus', 'ryg', 'cauda', 'smerte', 'nsaid'],
};
