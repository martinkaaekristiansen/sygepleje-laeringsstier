import { question as q } from './kinetic-course-model.js';

const factor = (id, label, process, detail, scene, condition) => ({
  id,
  label,
  process,
  detail,
  visual: [scene, { condition }],
});

export const slidgigt = {
  story: [
    'Erik har ondt i sit højre knæ på trapper, og de første skridt efter en pause gør ondt. Han er begyndt at overlade havearbejdet til andre.',
    'Han vil gerne tilbage til tomaterne. Han er usikker på, hvor meget knæet kan belastes.',
  ],
  quote: 'Slider jeg resten af brusken væk, hvis jeg går mere?',
  goal: 'Undersøg, hvorfor hele leddet betyder noget, og hjælp Erik med en plan for bevægelse og havearbejde.',
  summary:
    'Du har forbundet forandringer i Eriks knæ med hans symptomer og fundet måder at støtte bevægelse og hverdagsfunktion på.',
  sections: [
    {
      title: 'Hvad er slidgigt?',
      intro:
        'Slidgigt, også kaldet artrose, påvirker hele leddet. Brusk, knoglen lige under brusken, ledhinden og musklerne rundt om knæet kan alle have betydning.',
      kind: 'atlas',
      scene: 'knae',
      instruction:
        'Flyt skyderen og sammenlign overfladerne i Eriks knæ. Udsnittene viser forskellige forandringer, som kan forekomme.',
      variants: [
        [0, 'Normalt led', 'Brusken danner en glat overflade, der hjælper med at fordele tryk.'],
        [
          1,
          'Tidlige bruskforandringer',
          'Overfladen kan være mere ujævn. Ledhinden kan reagere.',
          { overlays: ['synovitis'] },
        ],
        [
          2,
          'Mere udtalte forandringer',
          'Brusken kan blive tynd, og knoglen under den kan ændre sig. Ledhinden kan blive irriteret.',
          { overlays: ['synovitis'] },
        ],
        [
          3,
          'Betydelige ledforandringer',
          'Kanten kan danne knogleudvækster, osteofytter. Forandringer har forskellig betydning for forskellige menneskers smerte.',
        ],
      ],
      compare: 'Sammenlign med raskt knæ',
      markers: ['brusk', 'knogle', 'synovium', 'menisk'],
    },
    {
      title: 'Hvorfor får man slidgigt?',
      intro:
        'Slidgigt opstår gennem et samspil mellem belastning og biologiske ændringer. Almindelig motion kan styrke muskler og lette funktion. Den slider ikke automatisk brusken væk.',
      kind: 'factors',
      scene: 'knae',
      factors: [
        factor(
          'alder',
          'Aldring',
          'Vævets tilpasning',
          'Når vi bliver ældre, kan cellerne være dårligere til at vedligeholde brusken. Mange personer med billedforandringer har få symptomer.',
          'bruskcelle',
          1,
        ),
        factor(
          'skade',
          'Tidligere skade',
          'Trykfordeling',
          'En skade på menisk eller ledbånd kan ændre den måde, trykket fordeles på i knæet.',
          'knae',
          2,
        ),
        factor(
          'arv',
          'Arv',
          'Brusk og ledform',
          'Arvelige forhold kan blandt andet påvirke leddets form og vævets egenskaber.',
          'knae',
          1,
        ),
        factor(
          'tryk',
          'Mekanisk belastning',
          'Belastning over tid',
          'Gentagne meget høje belastninger, især efter en skade, kan øge risikoen. Almindelig tilpasset aktivitet kan indgå i behandlingen.',
          'knae',
          2,
        ),
        factor(
          'vaegt',
          'Kropsvægt',
          'Mekanisk og biologisk påvirkning',
          'Høj kropsvægt kan øge belastningen af knæet. Tal om det nænsomt, hvis det er relevant for personen.',
          'knae',
          2,
        ),
        factor(
          'muskel',
          'Muskelstyrke',
          'Stabilitet',
          'Muskler omkring knæet hjælper med kontrol og funktion. Styrketræning kan hjælpe Erik med fx trappegang.',
          'knae',
          0,
        ),
        factor(
          'motion',
          'Aktivitet',
          'Tilpasset bevægelse',
          'Byg langsomt op, og justér efter symptomer og funktion. Regelmæssig bevægelse er en central del af behandlingen.',
          'knae',
          0,
        ),
        factor(
          'celle',
          'Bruskceller',
          'Vedligeholdelse af matrix',
          'Chondrocytterne kan ændre aktiviteten. Nogle signaler fremmer nedbrydning af kollagen og proteoglykaner.',
          'bruskcelle',
          1,
        ),
        factor(
          'hinde',
          'Ledhinde',
          'Lokal inflammation',
          'Ledhinden kan reagere på forandringer i leddet. Væv med nerver kan bidrage til smerter.',
          'knae',
          2,
        ),
      ],
    },
    {
      title: 'Hvad sker der inde i knæet?',
      intro:
        'Chondrocytter vedligeholder matrixen rundt om sig. Kollagennet holder sammen på vævet, og proteoglykaner binder vand, så brusken kan fordele tryk.',
      kind: 'cells',
      scene: 'bruskcelle',
      processes: [
        [
          'celler',
          'Sund bruskmatrix',
          'Cellerne danner og vedligeholder kollagen og proteoglykaner.',
          { condition: 0 },
        ],
        [
          'matrix',
          'Forandret matrix',
          'Når kollagen og proteoglykaner ændres og nedbrydes, ændres vandindholdet og leddets trykfordeling.',
          { condition: 1 },
        ],
      ],
      traces: {
        celler: 'M232 180Q260 164 280 147T316 120',
        matrix: 'M129 200Q175 181 214 181T300 118',
      },
      related: {
        title: 'Bøj og stræk knæet',
        scene: 'knae',
        instruction: 'Flyt skyderen og følg lårbenets og knæskallens bevægelse.',
        variants: [
          [0, 'Knæet er strakt', 'Ledfladerne fordeler tryk.'],
          [
            0,
            'Knæet er bøjet',
            'Lårben og knæskal ændrer position i forhold til skinnebenet.',
            { motion: true },
          ],
        ],
      },
    },
    {
      title: 'Symptomer og undersøgelser',
      intro:
        'Smerter ved belastning og de første skridt efter hvile er almindelige. Stivhed, hævelse og ændret funktion varierer.',
      kind: 'diagnosis',
      details: [
        [
          'Eriks symptomer',
          'Spørg, hvordan trappegang, havearbejde og pauser påvirker smerter og stivhed.',
        ],
        [
          'Klinisk undersøgelse',
          'Vurdér gang, bevægelighed, hævelse og evnen til at rejse sig. Diagnosen kan ofte stilles klinisk.',
        ],
      ],
      scans: [
        [
          'Bevaret ledspalte',
          'knae-normal',
          '',
          'En bevaret ledspalte viser mere afstand mellem knoglefladerne på optagelsen. Brusken kan ikke ses direkte.',
        ],
        [
          'Smalere ledspalte og knogleudvækst',
          'knae-artrose',
          '',
          'Se den smallere afstand i den ene side og knoglekanten. Billedfund og smerteintensitet følges ikke altid ad.',
        ],
      ],
      highlight:
        'Sammenlign mellemrummet mellem lårben og skinneben på de to billeder. En smallere ledspalte kan være et indirekte tegn på mindre brusk.',
      diagnosisNote:
        'Røntgen behøves ikke altid. Vurdér altid symptomer og funktion sammen med eventuelle billeder.',
    },
    {
      title: 'Hvordan kan du hjælpe Erik?',
      intro:
        'Erik vil kunne passe tomaterne igen. Afprøv en praktisk ændring, og vurder, hvordan den kan gøre opgaven lettere.',
      kind: 'care',
      scene: 'knae',
      actions: [
        {
          id: 'stol',
          label: 'Stol til pauser',
          picture: 'have',
          prop: 'chair',
          x: 35,
          y: 70,
          size: 22,
          action: 'Sæt en højere stabil stol frem',
          effect: 'Erik kan rejse sig med støtte fra armlænene.',
          detail: 'Afprøv en højde, der passer til Erik, med fødderne i gulvet.',
        },
        {
          id: 'adgang',
          label: 'Adgangen til haven',
          picture: 'entre',
          prop: 'walker',
          x: 55,
          y: 70,
          size: 19,
          action: 'Gør plads til ganghjælpemiddel',
          effect: 'Erik kan passere ad en bred vej og holde en pause.',
          detail: 'Vurdér underlag, dørtrin og plads til et egnet hjælpemiddel.',
        },
        {
          id: 'bed',
          label: 'Arbejdsstilling og arbejdshøjde',
          picture: 'have',
          prop: 'stool',
          x: 63,
          y: 75,
          size: 17,
          action: 'Placér hjælpemidlet ved det hævede bed',
          effect: 'Erik får en arbejdsstilling, der kan aflastes undervejs.',
          detail:
            'Et hævet bed og passende redskabshøjde kan begrænse dybe knæbøjninger. Tilpas stillingen med Erik.',
        },
        {
          id: 'aktivitet',
          label: 'Træning og belastning',
          scene: 'knae',
          improved: { motion: true },
          action: 'Afprøv en mindre bevægelse',
          effect: 'Aftal gradvist øget aktivitet og styrketræning.',
          detail:
            'Del arbejdet op, planlæg pauser, og vurder smerte og funktion bagefter. En vis ømhed kan forekomme.',
        },
      ],
      care: [
        'Øvelser og fysisk aktivitet skal passe til Erik. Langvarig immobilitet kan svække hans funktion.',
        'Ved knæartrose kan lokal NSAID være relevant. Tabletbehandling kræver vurdering af blandt andet mave, nyrefunktion, hjerte-kar-risiko og anden medicin. Aftal planen med behandleren.',
      ],
    },
  ],
  questions: [
    q('e1', 0, 'Hvilken del af Eriks knæ kan være påvirket ved slidgigt?', 2, [
      ['Kun ledbrusken.', 'Knogle, ledhinde og andre væv kan også være påvirket.'],
      [
        'Kun musklerne uden om leddet.',
        'Muskler har betydning for funktion, men sygdommen påvirker også leddets strukturer.',
      ],
      [
        'Flere dele af leddet, fx brusk, knogle og ledhinde.',
        'Slidgigt er en sygdom i hele leddet.',
      ],
      ['Kun det yderste af knoglen.', 'Forandringer kan ses i flere væv, blandt andet brusken.'],
    ]),
    q('e2', 0, 'Hvad hedder knogleudvækster ved leddets kant?', 1, [
      ['Trabekler.', 'Det er de små bjælker inde i knoglen.'],
      ['Osteofytter.', 'Osteofytter er knogleudvækster ved leddets kant.'],
      ['Ligamenter.', 'Ledbånd stabiliserer leddet.'],
      ['Chondrocytter.', 'Chondrocytter er celler inde i brusken.'],
    ]),
    q('e3', 1, 'Hvordan påvirker en tidligere knæskade risikoen?', 3, [
      ['Skaden beskytter altid mod artrose.', 'En skade på fx menisken kan ændre trykfordelingen.'],
      ['Skaden ændrer kun hudens følesans.', 'Den kan ændre leddets stabilitet og mekanik.'],
      [
        'Alle med skaden får slidgigt.',
        'Skaden er en risikofaktor. Flere forhold påvirker udviklingen.',
      ],
      [
        'Skaden kan ændre trykfordelingen i knæet.',
        'Ændret tryk efter fx en meniskskade kan bidrage til risikoen.',
      ],
    ]),
    q('e4', 2, 'Hvordan hjælper proteoglykanerne brusken?', 0, [
      [
        'De binder vand og hjælper vævet med at fordele tryk.',
        'Vandbinding støtter bruskens evne til at bære og fordele tryk.',
      ],
      ['De leder smerte som nerver.', 'Smerte kan komme fra væv omkring brusken, som har nerver.'],
      ['De danner knogleudvækster direkte.', 'Proteoglykaner er en del af bruskens matrix.'],
      [
        'De er bruskens levende celler.',
        'Det er chondrocytterne. Proteoglykaner ligger i matrixen.',
      ],
    ]),
    q(
      'e5',
      3,
      'Eriks røntgen viser tydelige forandringer. Hvad kan du slutte om hans smerter?',
      2,
      [
        [
          'At han altid vil have stærke smerter.',
          'Billedforandringer og smerteintensitet kan variere uafhængigt.',
        ],
        ['At bevægelse skal ophøre.', 'Tilpasset bevægelse indgår ofte i behandlingen.'],
        [
          'At symptomer og funktion skal vurderes sammen med billedet.',
          'Røntgenbilledet kan støtte vurderingen. Det kan ikke alene forklare, hvor ondt Erik har.',
        ],
        ['At kun ledbrusken kan give smerter.', 'Knoglen under brusken og ledhinden kan bidrage.'],
      ],
    ),
    q('e6', 3, 'Hvilken observation passer til Eriks situation?', 1, [
      ['Kraftændringer begrænset til foden er typiske.', 'Det kan kræve en neurologisk vurdering.'],
      [
        'Smerter på trapper og stivhed efter hvile.',
        'Ved artrose kan knæet gøre ondt ved belastning og de første skridt efter hvile.',
      ],
      [
        'Leddene i begge hænder skal være varme.',
        'Eriks hovedproblem er knæet. Flere varme led bør vurderes på egne præmisser.',
      ],
      [
        'Smerterne opstår kun om natten.',
        'Erik beskriver især belastnings- og igangsætningssmerter.',
      ],
    ]),
    q('e7', 4, 'Hvad kan du sige til Erik om motion?', 3, [
      [
        'At han skal undgå al bevægelse.',
        'Langvarig inaktivitet kan svække muskelstyrke og funktion.',
      ],
      [
        'At han skal fortsætte præcis som før ved alle smerter.',
        'Juster belastning og pauser ud fra symptomer og funktion.',
      ],
      [
        'At motion gendanner al tabt brusk.',
        'Aktivitet kan støtte funktion og smertehåndtering. Den giver ingen sikker gendannelse af brusken.',
      ],
      [
        'At I kan finde en aktivitet og belastning, som passer til hans hverdag.',
        'Tilpasset regelmæssig aktivitet kan hjælpe Erik med det, han gerne vil kunne.',
      ],
    ]),
    q('e8', 4, 'Hvordan kan Erik begynde at arbejde med tomaterne igen?', 0, [
      [
        'Brug et hævet bed, hold pauser, og vurder hvordan knæet reagerer.',
        'Tilpas højden og arbejdsdosen i samarbejde med Erik.',
      ],
      [
        'Fjern alle pauser.',
        'Pauser og ændringer af stilling kan gøre det lettere at fortsætte aktiviteten.',
      ],
      ['Vent, til et røntgenbillede ser normalt ud.', 'Aktivitet tilpasses funktion og symptomer.'],
      [
        'Gør ruten smallere og hæv dørtrinnet.',
        'Skab fri passage og vurdér trinnet, især ved brug af ganghjælpemiddel.',
      ],
    ]),
    q('e9', 4, 'Hvad skal teamet overveje, før Erik får NSAID som tablet?', 2, [
      [
        'Kun hvor hurtigt han kan gå.',
        'Funktion er relevant, men tabletvalget kræver medicinsk risikovurdering.',
      ],
      [
        'At lokal og systemisk behandling altid har samme risici.',
        'Tabletbehandling kan give mere systemisk påvirkning.',
      ],
      [
        'Mave, nyrefunktion, hjerte-kar-risiko og anden medicin.',
        'Det er centrale forhold ved vurdering af systemisk NSAID.',
      ],
      [
        'At han altid skal begynde med den højeste dosis.',
        'Vurdér risiko, behov og behandling sammen med den ordinerende behandler.',
      ],
    ]),
    q(
      'e10',
      2,
      'Hvor kan smerte opstå, når selve ledbrusken mangler smerteførende nerveender?',
      1,
      [
        [
          'I brusken som følge af flere nerver i matrixen.',
          'Ledbrusken har ingen smerteførende nerveender.',
        ],
        [
          'I blandt andet ledhinden og knoglen under brusken.',
          'De væv har nerver og kan bidrage til smerte.',
        ],
        ['Kun i knæskallens hud.', 'Smerte kan komme fra flere væv inde i og omkring leddet.'],
        ['Kun i et andet led.', 'Eriks gener kan hænge sammen med væv i det påvirkede knæ.'],
      ],
    ),
  ],
};
