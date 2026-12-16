import { question as q } from './kinetic-course-model.js';

export const factors = [
  {
    id: 'soevn',
    label: 'Søvn',
    icon: '☾',
    low: 'Tilstrækkelig søvn',
    high: 'Vedvarende søvnmangel',
    process: 'Træthed og fald',
    plate: 'belastning',
    detail:
      'Søvn påvirker hormonrytme og opmærksomhed. Træthed kan gøre fald mere sandsynlige. Studier finder mulige sammenhænge med knoglesundhed. Den direkte virkning i knogleceller er usikker.',
  },
  {
    id: 'calcium',
    label: 'Calcium',
    icon: 'Ca',
    low: 'Tilstrækkeligt calcium',
    high: 'Lavt calciumindtag',
    process: 'Mineralisering og PTH',
    plate: 'mineral',
    detail:
      'Calcium gør ny matrix hård. Ved lav tilgængelighed kan biskjoldbruskkirtlerne frigive mere PTH. Vedvarende højere PTH kan øge resorptionen for at holde calcium i blodet stabilt.',
  },
  {
    id: 'vitamin',
    label: 'D-vitamin',
    icon: '☀',
    low: 'Tilstrækkeligt D-vitamin',
    high: 'D-vitaminmangel',
    process: 'Optagelse og mineralisering',
    plate: 'mineral',
    detail:
      'D-vitamin hjælper tarmen med at optage calcium. Alvorlig mangel kan give osteomalaci, hvor ny knoglematrix mineraliseres for dårligt.',
  },
  {
    id: 'motion',
    label: 'Motion',
    icon: '🚶',
    low: 'Ingen ekstra belastning',
    high: 'Regelmæssig vægtbærende motion',
    direction: 'op',
    process: 'Mekaniske signaler',
    plate: 'belastning',
    detail:
      'Osteocytter registrerer passende belastning og sender signaler til cellerne på knoglens overflade. Bevægelse kan også styrke muskler og balance.',
  },
  {
    id: 'protein',
    label: 'Protein',
    icon: '🥚',
    low: 'Tilstrækkeligt protein',
    high: 'Lavt proteinindtag',
    process: 'Matrix og muskel',
    plate: 'op',
    detail:
      'Protein giver aminosyrer til knoglens kollagen og til musklerne. Tilstrækkelig ernæring støtter funktion og genoptræning. Mere protein giver ingen sikker ekstra knoglemasse.',
  },
  {
    id: 'rygning',
    label: 'Rygning',
    icon: '🚬',
    low: 'Ingen rygning',
    high: 'Rygning',
    direction: 'ned',
    process: 'Flere væv og processer',
    plate: 'op',
    detail:
      'Rygning er forbundet med dårligere knoglesundhed og flere brud. Mulige mekanismer omfatter påvirkning af knogledannende celler, hormoner og blodforsyning.',
  },
  {
    id: 'stress',
    label: 'Stress',
    icon: '↯',
    low: 'Almindelig stressbelastning',
    high: 'Vedvarende høj stressbelastning',
    process: 'Kortisol og hverdagsvaner',
    plate: 'belastning',
    detail:
      'Langvarig stress kan påvirke søvn, aktivitet og kortisol. Virkningen på knoglerne varierer. Medicinsk glukokortikoidbehandling og sygdom med betydeligt forhøjet kortisol er særskilte situationer.',
  },
  {
    id: 'steroid',
    label: 'Binyrebarkhormon',
    icon: '💊',
    low: 'Ingen langvarig systemisk behandling',
    high: 'Langvarig systemisk glukokortikoidbehandling',
    direction: 'ned',
    process: 'Nedsat dannelse',
    plate: 'op',
    detail:
      'Glukokortikoider, fx prednisolon, kan svække osteoblaster og osteocytter og tidligt øge resorptionen. Dosis, varighed og administrationsform har betydning. Muskelstyrke og calciumbalance kan også påvirkes.',
  },
  {
    id: 'hormon',
    label: 'Kønshormoner',
    icon: '♀',
    low: 'Sædvanligt kønshormonniveau',
    high: 'Lavere kønshormonniveau',
    direction: 'ned',
    process: 'Øget resorption',
    plate: 'ned',
    detail:
      'Østrogen bremser osteoklasternes dannelse og aktivitet. Efter overgangsalderen kan resorptionen derfor øges. Hos mænd har både testosteron og omdannelse til østradiol betydning.',
  },
  {
    id: 'immobil',
    label: 'Immobilitet',
    icon: '🛏',
    low: 'Sædvanlig mobilitet',
    high: 'Længerevarende immobilitet',
    direction: 'ned',
    process: 'Mindre mekanisk signal',
    plate: 'belastning',
    detail:
      'Ved sengeleje får osteocytterne færre belastningssignaler. På længere sigt kan knogle og muskler svækkes. Støt Ingers mobilisering efter den aftalte plan.',
  },
  {
    id: 'alder',
    label: 'Aldring',
    icon: '◷',
    low: 'Voksen med stabil remodellering',
    high: 'Aldersrelaterede ændringer',
    direction: 'ned',
    process: 'Mindre dannelse',
    plate: 'op',
    detail:
      'Med alderen kan knogledannelsen aftage. Muskler og balance kan også ændre sig. Udviklingen varierer fra person til person.',
  },
];

export const osteoporose = {
  story: [
    'Inger bor alene i sit hus og passer sin have. For nogle dage siden faldt hun i køkkenet og fik et brud gennem lårbenshalsen på højre side. Hun er nu opereret.',
    'Hun får ondt, når hun kommer ud af sengen, og har brug for støtte på vej til toilettet. Hun vil gerne klare mere selv og er bekymret for at falde igen.',
  ],
  quote:
    'Hvordan kunne hoften brække ved sådan et lille fald? Jeg har jo aldrig haft ondt i knoglerne før.',
  goal: 'Undersøg, hvorfor Ingers knogle brækkede, hvordan osteoporose opdages, og hvordan du kan støtte hende og forebygge nye fald.',
  summary:
    'Du har fulgt Inger fra hendes hoftebrud til en plan for sikker mobilisering, et mere tilgængeligt hjem og forebyggelse af nye knoglebrud.',
  sections: [
    {
      title: 'Hvad er osteoporose?',
      intro:
        'Knogleskørhed betyder, at knoglen mister væv og noget af sit indre støttende net. Et mindre fald kan derfor give et brud.',
      kind: 'atlas',
      scene: 'knogle',
      instruction:
        'Flyt skyderen og sammenlign knoglens indre net. Tilstandene viser struktur i en undervisningsmodel.',
      variants: [
        [
          0,
          'Normal knogle',
          'En hård ydre skal omgiver knoglemarven og et net af små bjælker, trabekler. Nettet fordeler belastning.',
        ],
        [1, 'Let knogletab', 'Trabeklerne bliver tyndere, og der bliver mere plads mellem dem.'],
        [
          2,
          'Osteoporose',
          'Nogle forbindelser i nettet er væk. Skallen kan få flere porer. Knoglen tåler mindre belastning.',
        ],
        [
          3,
          'Udtalt knogletab',
          'De tilbageværende bjælker danner færre sammenhængende veje gennem knoglen.',
        ],
      ],
      compare: 'Sammenlign under belastning',
      compareOverlays: ['belast'],
      compareState: 2,
      markers: ['skal', 'net', 'marv'],
      deep: 'Ingers brud går gennem lårbenshalsen. Osteoporose er tab af mineraliseret væv. Ved osteomalaci bliver ny matrix i stedet mineraliseret for dårligt.',
      extraAtlas: 'frakturer',
    },
    {
      title: 'Hvorfor får man osteoporose?',
      intro:
        'Knogler fornyes hele livet. Osteoblaster bygger nyt væv. Osteoklaster fjerner gammelt væv. Knogletabet kan tage fart omkring overgangsalderen, når østrogenet falder.',
      kind: 'balance',
      factors,
      life: [
        ['Barn og ung', 'Opbygning dominerer under væksten.', 'op'],
        ['Voksen', 'Opbygning og nedbrydning er ofte nogenlunde i balance.', 'lige'],
        [
          'Efter overgangsalderen',
          'Lavere østrogen kan få osteoklaster til at arbejde mere. Hastigheden varierer.',
          'ned',
        ],
        ['Ældre', 'Dannelsen kan aftage, så der over tid fjernes mere, end kroppen bygger.', 'ned'],
      ],
    },
    {
      title: 'Hvad sker der inde i knoglen?',
      intro:
        'Cellerne arbejder på og inde i knoglevævet. Følg en proces, eller se, hvordan en af faktorerne fra vippen hænger sammen med den.',
      kind: 'cells',
      scene: 'knoglecelle',
      factors,
      processes: [
        [
          'ned',
          'Resorption',
          'Store osteoklaster med flere cellekerner fæstner sig til overfladen. De opløser mineral og nedbryder organisk matrix.',
        ],
        [
          'op',
          'Dannelsen af matrix',
          'Mindre osteoblaster langs overfladen danner en ny kollagenholdig matrix.',
        ],
        [
          'mineral',
          'Mineralisering',
          'Calcium og fosfat indlejres gradvist i den nye organiske matrix. D-vitamin støtter tilgængeligheden af calcium.',
        ],
        [
          'belastning',
          'Mekaniske signaler',
          'Osteocytter sidder inde i vævet og registrerer mekanisk belastning. De sender signaler, som kan ændre opbygning og nedbrydning.',
        ],
      ],
    },
    {
      title: 'Hvordan opdager man osteoporose?',
      intro:
        'Knogleskørhed kan udvikle sig uden mærkbare symptomer. Brud ved et mindre fald ses især i hofte, ryg og håndled. Sammenfald i ryggen kan give smerte, højdetab eller ændret holdning.',
      kind: 'diagnosis',
      details: [
        [
          'Ingers hoftebrud',
          'Et brud efter et mindre fald har stor betydning i vurderingen. En lavenergifraktur i hofte eller ryg kan opfylde kliniske kriterier, selv ved en T-score over −2,5.',
        ],
        [
          'Ingers alder',
          'Høj alder er en risikofaktor. Lægen vurderer risikoen samlet og tager stilling til, om DXA har betydning for den videre behandling.',
        ],
        [
          'Oplysninger du kan indhente',
          'Spørg om tidligere brud, hoftenære brud i familien, lav vægt, tidlig overgangsalder, hormoner, rygning, alkohol, immobilitet og systemiske glukokortikoider. Leddegigt, malabsorption og hyperthyreose kan øge risikoen.',
        ],
      ],
      scans: [
        [
          'Normal mineraltæthed',
          'dxa-0',
          '−0,4',
          'Normal mineraltæthed. En T-score på −1 eller højere ligger i dette område.',
          -0.4,
        ],
        [
          'Osteopeni',
          'dxa-0',
          '−1,8',
          'Mineraltætheden ligger mellem −1 og −2,5. Frakturhistorie og øvrige risikofaktorer tæller med.',
          -1.8,
        ],
        [
          'Osteoporose',
          'dxa-1',
          '−2,7',
          'T-score på −2,5 eller lavere ligger i det diagnostiske område for osteoporose.',
          -2.7,
        ],
        [
          'Markant nedsat mineraltæthed',
          'dxa-2',
          '−3,8',
          'T-scoren ligger i osteoporoseområdet. Klinisk sværhedsgrad afhænger også af frakturer og den samlede risiko.',
          -3.8,
        ],
      ],
      compareScan: [0, 2],
      diagnosisNote:
        'DXA bruger to røntgenenergier til at måle mineraltæthed. T-score sammenligner med raske yngre voksne. Grænserne bruges bl.a. for postmenopausale kvinder og mænd fra 50 år. Z-score sammenligner med en jævnaldrende reference. Brug fx modsatte hofte ved implantat. Optagelserne viser tre syntetiske udsnit af venstre hofte. Den normale og den osteopene måling bruger samme udsnit for at vise, at udseendet alene ikke afgør kategorien. Billedets lysstyrke giver ingen T-score.',
    },
    {
      title: 'Hvordan kan du hjælpe Inger?',
      intro:
        'Inger vil hjem og klare mest muligt selv. Undersøg hendes hjem sammen med hende. Afprøv ændringer, der støtter sikker bevægelse og passer til det, hun gerne vil kunne.',
      kind: 'rooms',
      care: [
        'Spørg om frygt for at falde og egne mål. Vurdér smerter, mobilitet, muskelstyrke, balance, syn, fodtøj og ernæring. Undersøg svimmelhed og muligt blodtryksfald ved oprejsning. Gennemgå medicin med teamet.',
        'Fundamentals of Care kobler relation, tryghed og fysiske behov. Med Orem kan du støtte de dele af egenomsorgen, Inger lige nu behøver hjælp til. Aftal sikker mobilisering og samarbejd med fysioterapeut og ergoterapeut.',
        'Smertestillende kan understøtte bevægelse. Ved opioidbehandling følges bl.a. vågenhed, vejrtrækning og obstipation. Faldforebyggelse mindsker fald. Bisfosfonater og relevante tilskud kan indgå i forebyggelse af nye brud efter lægefaglig vurdering.',
      ],
    },
  ],
  questions: [
    q('o1', 0, 'Hvad sker der med knoglerne ved osteoporose?', 0, [
      [
        'De mister væv og noget af nettet, der støtter dem.',
        'Både knoglemængden og det støttende net har betydning for Ingers knoglestyrke.',
      ],
      [
        'Brusken mellem knoglerne bliver tynd.',
        'Det beskriver en ledforandring ved slidgigt. Ingers sygdom påvirker knoglevævet.',
      ],
      [
        'Knoglemarven fyldes med ledvæske.',
        'Ledvæske findes i ledhulen. Det er selve knoglevævet, som bliver mindre og får færre forbindelser.',
      ],
      [
        'Overflødig calcium gør knoglerne svage.',
        'Calcium støtter mineraliseringen. Ved osteoporose er der mindre mineraliseret væv og et svækket net.',
      ],
    ]),
    q('o2', 0, 'Hvorfor kan Ingers hofte brække ved et mindre fald?', 1, [
      [
        'Knoglen er blevet så bøjelig, at hoften ikke kan bevæges.',
        'Problemet er nedsat modstand mod belastning. Smerten efter bruddet kan begrænse bevægelsen.',
      ],
      [
        'Færre forbindelser i knoglen gør den dårligere til at fordele belastning.',
        'Det indre net hjælper med at fordele kraften. Tynde og afbrudte trabekler gør lårbenshalsen sårbar.',
      ],
      [
        'Cellerne er holdt helt op med at nedbryde knogle.',
        'Osteoklaster kan fortsat fjerne væv. Knogletab sker, når der over tid fjernes mere, end der dannes.',
      ],
      [
        'Flere trabekler har øget belastningen på hoften.',
        'Ved knogletab bliver bjælkerne tyndere eller forsvinder. Det svækker nettet.',
      ],
    ]),
    q('o3', 2, 'Hvilke celler bygger nyt knoglevæv?', 2, [
      ['Osteoklaster.', 'Osteoklaster fjerner mineral og matrix fra overfladen.'],
      ['Chondrocytter.', 'Chondrocytter vedligeholder bruskmatrix i led.'],
      [
        'Osteoblaster.',
        'Osteoblaster danner matrix. Osteoklaster fjerner væv, og osteocytter registrerer belastning.',
      ],
      [
        'Neutrofile granulocytter.',
        'Neutrofile er immunceller. De står ikke for opbygning af knoglematrix.',
      ],
    ]),
    q('o4', 1, 'Hvad sker der over tid, når fjernelsen af knoglevæv er større end dannelsen?', 3, [
      ['Knoglemassen vokser.', 'Massen kan vokse, når dannelsen overstiger nedbrydningen.'],
      [
        'Mineraliseringen bliver altid bedre.',
        'Remodellering og mineralisering er forskellige processer. Calcium og fosfat er relevante for mineralisering.',
      ],
      [
        'Knoglemassen er i balance.',
        'Balance kræver, at opbygningen over tid modsvarer nedbrydningen.',
      ],
      [
        'Knoglemassen kan falde.',
        'På vippen viste denne situation en forskydning mod tab af knoglevæv.',
      ],
    ]),
    q('o5', 1, 'Hvorfor kan knogletabet tage fart efter overgangsalderen?', 0, [
      [
        'Lavere østrogen kan øge knogleresorptionen.',
        'Østrogen bremser normalt osteoklasternes dannelse og aktivitet. Når niveauet falder, kan mere knogle fjernes.',
      ],
      [
        'Østrogenproduktionen stiger kraftigt.',
        'Produktionen af østrogen falder omkring overgangsalderen.',
      ],
      [
        'Osteoklaster forsvinder fra knoglen.',
        'Osteoklasternes aktivitet kan tværtimod blive større.',
      ],
      [
        'Tarmen mister evnen til at optage calcium.',
        'Calcium optages stadig. Fald i østrogen ændrer især reguleringen af knogleremodelleringen.',
      ],
    ]),
    q('o6', 2, 'Hvorfor kan langvarig behandling med prednisolon svække knoglerne?', 1, [
      [
        'Den øger altid osteoblasternes aktivitet.',
        'Langvarig systemisk behandling kan hæmme knogledannende celler.',
      ],
      [
        'Behandlingen kan hæmme dannelsen af nyt knoglevæv.',
        'Glukokortikoider påvirker osteoblaster og osteocytter. Risikoen afhænger blandt andet af dosis og behandlingsvarighed.',
      ],
      [
        'Den omdanner osteoklaster til osteoblaster.',
        'Cellerne har forskellig oprindelse. Medicinen kan påvirke deres funktion.',
      ],
      [
        'Behandlingen gør brusken tykkere.',
        'Ingers risiko handler om knogle og muskler, ikke tykkere ledbrusk.',
      ],
    ]),
    q('o7', 3, 'Hvorfor kunne Inger være smertefri før hoftebruddet?', 2, [
      [
        'Knogletab opstår kun under sengeleje.',
        'Immobilitet kan øge risikoen. Inger kunne miste knoglevæv, mens hun var aktiv.',
      ],
      [
        'Smerter forsvinder altid med alderen.',
        'Ældre kan opleve smerte. Knogletabet giver ofte ingen mærkbare symptomer.',
      ],
      [
        'Knogletab kan være symptomløst, indtil knoglen brækker.',
        'Inger kunne miste knoglevæv gradvist. Det akutte brud udløste smerterne.',
      ],
      [
        'Knogletab påvirker ikke styrken.',
        'Nettet og skallen kan svækkes, selv når Inger ikke mærker noget.',
      ],
    ]),
    q('o8', 3, 'En postmenopausal kvindes lårbenshals har T-score −2,8. Hvad betyder det?', 3, [
      ['Mineraltætheden ligger i normalområdet.', 'Normalområdet begynder ved −1 og går opad.'],
      ['Målingen ligger i området for osteopeni.', 'Osteopeni ligger under −1 og over −2,5.'],
      [
        'Målingen viser, at der er et akut brud.',
        'DXA-tallet beskriver mineraltæthed. Fraktur kræver en særskilt klinisk vurdering.',
      ],
      [
        'Målingen ligger i det diagnostiske område for osteoporose.',
        'I denne patientgruppe er grænsen −2,5 eller lavere. Sammenhold målingen med frakturhistorien.',
      ],
    ]),
    q(
      'o9',
      4,
      'Der er et løst tæppe, en ledning og dårligt lys hjemme hos Inger. Hvad vil du aftale?',
      0,
      [
        [
          'Gør gangvejen fri og forbedr lyset sammen med Inger.',
          'Små tilpasninger kan gøre det lettere for Inger at nå toilettet sikkert og bevare selvstændighed.',
        ],
        [
          'Lad Inger blive i sengen mest muligt.',
          'Langvarigt sengeleje kan svække muskler og balance. Aftal sikker aktivitet.',
        ],
        [
          'Bed Inger gå hurtigere gennem de mørke områder.',
          'Mere lys og en fri vej er bedre end at sætte tempoet op.',
        ],
        [
          'Fokusér kun på calcium.',
          'Ernæring støtter knoglerne. Snublefarer og dårligt lys kræver ændringer i hjemmet.',
        ],
      ],
    ),
    q(
      'o10',
      4,
      'Inger er usikker på benene og vil klare sig selv. Hvad er den bedste samlede indsats?',
      1,
      [
        [
          'Overtag alle daglige aktiviteter.',
          'Hjælp med det, Inger har brug for, og giv hende plads til selv at klare det mulige.',
        ],
        [
          'Aftal mål med Inger, vurdér funktion, og støt sikker mobilisering sammen med teamet.',
          'Det kobler patientinddragelse, egenomsorg, rehabilitering og forebyggelse til det, der betyder noget for Inger.',
        ],
        [
          'Vent med mobilisering, til hun er helt smertefri.',
          'Vurdér smerter, svimmelhed og støttebehov. Mobilisér gradvist efter behandlingsplanen.',
        ],
        [
          'Brug medicin som den eneste indsats.',
          'Medicin kan støtte smertelindring og brudforebyggelse. Mobilitet, hjem og andre faldårsager kræver også opmærksomhed.',
        ],
      ],
    ),
  ],
};
