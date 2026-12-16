import { question as q } from './kinetic-course-model.js';

export const leddegigt = {
  story: [
    'Louise har hævede, ømme fingerled på begge hænder, er stiv længe om morgenen og bliver hurtigere træt. Hun har svært ved at åbne glas og knappe sit tøj.',
    'Hun er bekymret for, om hun kan blive ved med at arbejde og være der for familien.',
  ],
  quote: 'Jeg vil helst selv kunne det, jeg stadig kan. Jeg bliver bare så træt i hænderne.',
  goal: 'Undersøg, hvordan immunforsvaret kan påvirke led, og afprøv støtte, som hjælper Louise med at klare flere ting selv.',
  summary:
    'Du har fulgt, hvordan inflammation kan påvirke leddene, og undersøgt, hvordan behandling og støtte i hverdagen kan hjælpe Louise.',
  sections: [
    {
      title: 'Hvad er leddegigt?',
      intro:
        'Ved leddegigt, reumatoid artritis, reagerer immunforsvaret mod kroppens eget væv. Betændelsen sætter sig ofte i den tynde hinde på indersiden af leddet.',
      kind: 'atlas',
      scene: 'finger',
      instruction: 'Flyt skyderen og sammenlign tykkelsen af ledhinden og leddets kanter.',
      variants: [
        [0, 'Normal ledhinde', 'Ledhinden er tynd på indersiden af leddet.'],
        [
          1,
          'Inflammeret ledhinde',
          'Ledhinden bliver tykkere. Leddene kan hæve, blive varme og gøre ondt.',
          { overlays: ['immun'] },
        ],
        [
          2,
          'Vedvarende inflammation',
          'En fortykket ledhinde kan vokse ind langs knogle og brusk. Det kaldes pannus.',
          { overlays: ['immun'] },
        ],
        [
          3,
          'Mulig ledskade',
          'Ved aktiv sygdom over tid kan der opstå knogleerosioner og bruskskader.',
          { overlays: ['immun'] },
        ],
      ],
      compare: 'Sammenlign med et raskt led',
      markers: ['synovium', 'brusk'],
    },
    {
      title: 'Hvorfor får man leddegigt?',
      intro:
        'Arv, miljø og immunforsvarets regulering spiller sammen. Sygdommens årsager er komplekse. Kost, arbejde eller belastning forklarer ikke alene Louises sygdom.',
      kind: 'factors',
      scene: 'finger',
      factors: [
        {
          id: 'arv',
          label: 'Genetisk disposition',
          process: 'Arvelig modtagelighed',
          detail:
            'Nogle genvarianter øger modtageligheden. Mange med en arvelig disposition udvikler aldrig sygdommen.',
          visual: ['finger', { condition: 0 }],
        },
        {
          id: 'rygning',
          label: 'Rygning',
          process: 'En risikofaktor',
          detail:
            'Rygning kan øge risikoen, især for visse former for leddegigt. Tal om patientens ønsker og muligheder, hvis det er relevant.',
          visual: ['synoviumcelle', { condition: 0 }],
        },
        {
          id: 'regulering',
          label: 'Immunologisk regulering',
          process: 'Fra kortvarigt svar til vedvarende aktivitet',
          detail:
            'Normalt falder et immunrespons til ro. Ved leddegigt kan reguleringen svigte, og ledhinden kan blive ved med at være inflammeret.',
          visual: ['synoviumcelle', { condition: 1 }],
        },
        {
          id: 'autoimmun',
          label: 'Autoimmunitet',
          process: 'Immunforsvaret reagerer mod eget væv',
          detail: 'Immunceller og deres signalstoffer kan holde betændelse i gang i ledhinden.',
          visual: ['finger', { condition: 2, overlays: ['immun'] }],
        },
      ],
    },
    {
      title: 'Hvad sker der inde i leddet?',
      intro:
        'Celler i og omkring ledhinden sender signalstoffer til hinanden. Det kan trække flere immunceller til vævet og gøre reaktionen vedvarende.',
      kind: 'cells',
      scene: 'synoviumcelle',
      processes: [
        [
          'hvile',
          'Kortvarigt immunrespons',
          'I et raskt led er hinden tynd. Et almindeligt immunrespons vil typisk falde til ro igen.',
          { condition: 0 },
        ],
        [
          'signal',
          'Cytokiner og flere blodkar',
          'Cytokiner som TNF og IL-6 kan rekruttere flere immunceller. Blodkarrene i den aktive ledhinde kan blive flere.',
          { condition: 1 },
        ],
        [
          'pannus',
          'Fortykket ledhinde',
          'Vedvarende inflammation udvider hinden. Den unormalt voksende ledhinde kan brede sig langs brusk og knogle.',
          { condition: 1 },
        ],
      ],
      traces: {
        hvile: 'M176 169Q207 152 228 154',
        signal: 'M272 228Q197 195 130 121',
        pannus: 'M162 180Q219 166 294 142',
      },
      related: {
        title: 'Undersøg pannus og ledskade',
        scene: 'finger',
        instruction:
          'Flyt skyderen og se, hvordan et aktivt synovium hænger sammen med mulige erosioner og brusktab.',
        variants: [
          [1, 'Ledhinden er betændt', 'Mere væv og væske gør leddet hævet.'],
          [
            2,
            'Pannus',
            'Den fortykkede hinde kan brede sig ved ledkanten.',
            { overlays: ['immun'] },
          ],
          [
            3,
            'Strukturel skade',
            'Ved vedvarende inflammation kan både brusk skades og knoglen erodere.',
          ],
        ],
      },
    },
    {
      title: 'Symptomer og undersøgelser',
      intro:
        'Spørg til hævelse, varme, smerter, træthed og til, hvor længe morgenstivheden varer. Vurdér, hvordan symptomerne påvirker Louises hænder og hverdagsfunktion.',
      kind: 'diagnosis',
      details: [
        [
          'Klinisk undersøgelse',
          'Undersøg, hvilke led der er hævede og ømme, og om mønstret findes på begge hænder.',
        ],
        ['CRP', 'CRP kan stige ved inflammation. En normal CRP udelukker ikke leddegigt.'],
        [
          'Reumafaktor og anti-CCP',
          'Antistofferne kan støtte lægens vurdering. En positiv eller negativ blodprøve afgør ikke alene diagnosen.',
        ],
        [
          'Ultralyd og røntgen',
          'Ultralyd kan vise ledhinde og blodgennemstrømning. Røntgen kan vise erosioner, hvis der er opstået knogleskade.',
        ],
      ],
      scans: [
        [
          'Ultralyd af et aktivt fingerled',
          'ultralyd',
          '',
          'En mørk udvidelse ved ledhinden kan afspejle væske og fortykket væv. En farve-Doppler-markering kan vise øget blodflow.',
        ],
      ],
      highlight:
        'Sammenhold den viste aktivitet med hævelse, varme og funktion. Billedfundet alene fastslår ikke diagnosen.',
      diagnosisNote:
        'Ved vedvarende ledhævelse bør Louise vurderes klinisk med henblik på tidlig behandling.',
    },
    {
      title: 'Hvordan kan du hjælpe Louise?',
      intro:
        'Louise vil gerne kunne åbne sit glas og klæde sig på. Vælg et hjælpemiddel eller en ændring, og afprøv, hvad den betyder for hendes opgave.',
      kind: 'care',
      actions: [
        {
          id: 'glas',
          label: 'Åbne et glas',
          picture: 'bord',
          prop: 'grip',
          x: 54,
          y: 61,
          size: 32,
          action: 'Læg en glasåbner frem',
          effect: 'Et større greb kan mindske den kraft, Louise bruger i fingrene.',
          detail:
            'Aftal, hvornår hjælpemidler passer til hendes hænder. Afprøv et skridsikkert underlag og en glasåbner.',
        },
        {
          id: 'redskab',
          label: 'Holde om et redskab',
          picture: 'bord',
          prop: 'handle',
          x: 64,
          y: 73,
          size: 34,
          action: 'Tilføj et redskab med tykkere greb',
          effect: 'Gør det lettere at holde redskabet med en åben hånd.',
          detail: 'En større grebsflade og støtte til underarmen kan begrænse presset på små led.',
        },
        {
          id: 'knap',
          label: 'Knappe en trøje',
          picture: 'paaklaedning',
          prop: 'buttoner',
          x: 49,
          y: 74,
          size: 23,
          action: 'Læg en knapkrog frem',
          effect: 'Louise kan afprøve, om hun kan knappe selv med mindre fingerkraft.',
          detail: 'Vælg hjælp til den del, som er svær, og lad Louise gøre resten.',
        },
        {
          id: 'pauser',
          label: 'Fordele kræfterne',
          picture: 'paaklaedning',
          prop: 'chair',
          x: 80,
          y: 79,
          size: 22,
          action: 'Skab en plads til at sidde og holde pause',
          effect: 'Louise kan skifte stilling og fordele opgaverne over dagen.',
          detail:
            'Planlæg aktivitet og hvile sammen med Louise. Tilpas fysisk aktivitet og træning til funktion og sygdomsaktivitet.',
        },
      ],
      care: [
        'Smertestillende og antiinflammatorisk behandling kan lindre symptomer. Sygdomsmodificerende behandling begrænser den autoimmune sygdomsaktivitet.',
        'Methotrexat gives normalt én gang om ugen ved leddegigt. Afklar den faste dag og opfølgning med behandleren. Der følges blandt andet med blodprøver og observation for bivirkninger.',
      ],
    },
  ],
  questions: [
    q('l1', 0, 'Hvad betyder det, at leddegigt er autoimmun?', 2, [
      [
        'Knæbrusk slides ved al motion.',
        'Det forklarer ikke den immunreaktion, der kan påvirke Louises led.',
      ],
      [
        'Kroppen kan slet ikke reagere på bakterier.',
        'Immunforsvaret kan stadig reagere. Ved autoimmunitet rettes en del af aktiviteten mod eget væv.',
      ],
      [
        'Immunforsvaret reagerer mod kroppens eget væv.',
        'Det kan holde betændelse i gang i Louises ledhinder.',
      ],
      [
        'Betændelsen kommer altid af en bakterie i leddet.',
        'Ved leddegigt hænger den vedvarende betændelse sammen med immunforsvarets regulering.',
      ],
    ]),
    q('l2', 1, 'Hvordan skal du forstå Louises risiko for leddegigt?', 0, [
      [
        'Flere forhold som arv og miljø kan spille sammen.',
        'Rygning kan øge risikoen, men ingen enkelt faktor forklarer alle tilfælde.',
      ],
      [
        'En bestemt kost forklarer alle tilfælde.',
        'Leddegigt har komplekse årsager. Kost alene forklarer ikke tilfælde af sygdommen.',
      ],
      [
        'Sygdommen kommer af hårdt håndarbejde.',
        'Louises fingre kan være belastede, men arbejdet forklarer ikke den autoimmune reaktion.',
      ],
      [
        'Et bestemt gen gør sygdommen uundgåelig.',
        'Arv kan ændre modtageligheden, men afgør ikke alene, om sygdommen opstår.',
      ],
    ]),
    q('l3', 2, 'Hvad kan cytokiner betyde i ledhinden?', 3, [
      [
        'De aflaster leddet fysisk ligesom brusk.',
        'Cytokiner er signalstoffer fra celler, ikke et trykfordelende væv.',
      ],
      [
        'De hindrer altid celler i at komme til vævet.',
        'Nogle cytokiner fremmer rekruttering af flere immunceller.',
      ],
      [
        'De er samme type celle som en osteoblast.',
        'Cytokiner er stoffer, som blandt andet immunceller frigiver.',
      ],
      [
        'De kan tiltrække flere immunceller og holde inflammationen i gang.',
        'Fx TNF og IL-6 kan indgå i vedvarende inflammation i Louises ledhinde.',
      ],
    ]),
    q('l4', 2, 'Hvad kan pannus gøre på længere sigt?', 1, [
      [
        'Det gendanner alt beskadiget væv.',
        'En vedvarende fortykket og aktiv hinde kan i stedet skade vævet ved ledkanten.',
      ],
      [
        'Det kan brede sig og bidrage til erosioner og bruskskader.',
        'Pannus er den fortykkede ledhinde, som kan brede sig til de tilstødende strukturer.',
      ],
      [
        'Det hindrer knogleskade, så længe leddet er varmt.',
        'Varme kan være tegn på aktiv inflammation. Langvarig aktivitet kan medføre skade.',
      ],
      ['Det findes kun ved en betændt sene.', 'Pannus i denne model udgår fra ledhinden.'],
    ]),
    q('l5', 3, 'Hvad er relevant at spørge Louise om ved undersøgelsen?', 2, [
      [
        'Kun hvilken hånd hun skriver med.',
        'Det kan give kontekst, men indsamling af symptomer og funktion er central.',
      ],
      ['Kun om smerter i lænden.', 'Louise beskriver primært gener i hænderne.'],
      [
        'Hvilke led der er hævede, og hvor længe morgenstivheden varer.',
        'Ledmønster, stivhed og funktion giver vigtig klinisk information.',
      ],
      [
        'Kun om hun fryser om morgenen.',
        'Kuldefornemmelse beskriver ikke mønstret i ledhævelse og stivhed.',
      ],
    ]),
    q('l6', 3, 'Louises CRP er normal. Hvad betyder det for den videre vurdering?', 0, [
      [
        'Kliniske fund skal stadig vurderes.',
        'CRP kan være normal, selv når leddegigt er en mulighed.',
      ],
      ['Leddegigt er sikkert udelukket.', 'Én blodprøve kan ikke udelukke lidelsen.'],
      ['Leddegigt er sikkert bekræftet.', 'CRP alene kan ikke fastslå diagnosen.'],
      [
        'Hendes led behøver aldrig at blive undersøgt.',
        'Vedvarende hævelse og andre fund kræver netop klinisk vurdering.',
      ],
    ]),
    q('l7', 3, 'Hvad kan en ultralyd med Doppler bidrage med?', 3, [
      ['Den viser, præcis hvor ondt Louise har.', 'Smerte og billedfund skal vurderes sammen.'],
      ['Den måler kun knoglens mineraltæthed.', 'Mineraltæthed måles fx med DXA.'],
      [
        'Den undersøger kun, hvor mange blodplader Louise har.',
        'En blodprøve kan måle blodplader.',
      ],
      [
        'Den kan vise ændringer i ledhinden og blodgennemstrømningen.',
        'Det kan støtte vurderingen af lokal ledaktivitet.',
      ],
    ]),
    q('l8', 4, 'Hvordan støtter du Louise i at åbne glas?', 1, [
      [
        'Åbn alle glas for hende fremover.',
        'Aftal den nødvendige hjælp, og afprøv muligheder for at bevare egenomsorg.',
      ],
      [
        'Afprøv større greb eller en glasåbner sammen med hende.',
        'Et større greb kan reducere belastningen på små led og støtte selvstændighed.',
      ],
      ['Bed hende holde hårdere med fingerspidserne.', 'Det kan øge presset på de ømme led.'],
      [
        'Anbefal, at hun undgår alle håndbevægelser.',
        'Tilpas aktivitet og redskaber til funktionen.',
      ],
    ]),
    q('l9', 4, 'Hvad er formålet med sygdomsmodificerende behandling?', 2, [
      [
        'Kun at gøre et enkelt led mindre smertefuldt samme dag.',
        'Symptomlindring og regulering af sygdomsaktivitet har forskellige formål.',
      ],
      [
        'At erstatte alle hjælpemidler og træning.',
        'Støtte til funktion kan stadig være relevant.',
      ],
      [
        'At dæmpe sygdomsaktiviteten og begrænse ledskade.',
        'Det er et centralt mål med sygdomsmodificerende medicin ved leddegigt.',
      ],
      [
        'At øge immunreaktionen i ledhinden.',
        'Behandlingen skal mindske den skadelige vedvarende aktivitet.',
      ],
    ]),
    q('l10', 4, 'Hvor ofte gives methotrexat normalt mod leddegigt?', 0, [
      [
        'Én gang om ugen efter ordinationen.',
        'Afklar ugedag, tabletstyrke og opfølgningsplan. Daglig fejldosering kan være farlig.',
      ],
      [
        'Hver morgen, når hænderne er stive.',
        'Methotrexat skal ikke tages efter symptomer fra dag til dag. Det gives normalt ugentligt.',
      ],
      [
        'Flere gange dagligt i perioder med hævelse.',
        'Det kan give farlig overdosering. Følg den aftalte ugentlige ordination.',
      ],
      [
        'Kun når Louise har stærke smerter samme dag.',
        'Det er sygdomsmodificerende behandling med fast plan.',
      ],
    ]),
  ],
};
