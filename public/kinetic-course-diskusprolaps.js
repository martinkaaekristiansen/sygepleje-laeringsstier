import { question as q } from './kinetic-course-model.js';

export const diskusprolaps = {
  story: [
    'Thomas har ondt i lænden. En jagende smerte løber ned i højre ben til fodryggen, hvor det også prikker. Han går kortere ture, fordi han er usikker på, hvad ryggen kan tåle.',
    'Ved første møde har Thomas bevaret kraft og fortæller om uændret vandladning og afføringsfunktion. Han er bekymret for, om ryggen er blevet permanent beskadiget.',
  ],
  quote: 'Hvorfor kan jeg mærke smerten helt ude i foden, når det startede i ryggen?',
  goal: 'Følg forbindelsen fra lænden til foden, og øv dig i at vurdere funktion og symptomer, der kræver akut hjælp.',
  summary:
    'Du har fulgt en nerverod fra de anatomiske forandringer i lænden til benet og øvet at genkende symptomer, der kræver akut vurdering.',
  sections: [
    {
      title: 'Hvad er en diskusprolaps?',
      intro:
        'Mellem hvirvlerne ligger diskus. Den har en ydre fiberring, annulus fibrosus, og en blødere kerne, nucleus pulposus. Den fordeler tryk og giver bevægelighed.',
      kind: 'atlas',
      scene: 'ryg',
      instruction:
        'Undersøg forskellige former. Vælg perspektiv for at se ryggen fra siden eller i tværsnit. Former er eksempler og behøver ikke følge i rækkefølge.',
      views: ['ryg', 'aksial'],
      viewLabels: ['Set fra siden', 'Set i tværsnit'],
      variants: [
        [0, 'Normal diskus', 'Fiberringen holder kernen på plads mellem hvirvlerne.'],
        [
          0,
          'Diskusforandring',
          'Diskus kan med alderen miste noget af sit vandindhold og ændre form. Markeringen viser den del af diskus, der ændrer sig. Den viser ikke et målt væsketab.',
          { overlays: ['aldring'] },
        ],
        [
          1,
          'Protrusion',
          'Materialet buler fokalt ud. Udposningens base er bredere end det stykke, der rager ud.',
        ],
        [
          2,
          'Ekstrusion',
          'Diskusmateriale er trængt ud gennem en sprække i ringen. Det kan ligge tæt ved en nerverod.',
        ],
        [
          3,
          'Mulig nerverodspåvirkning',
          'Ved større eller centralt placerede forandringer kan andre rødder påvirkes. Placering og symptomer har betydning.',
        ],
      ],
      compare: 'Sammenlign med en diskus uden forandringer',
      compareState: 2,
      markers: ['diskus', 'hvirvel', 'annulus', 'nucleus', 'passerende', 'kanal'],
    },
    {
      title: 'Hvorfor får man diskusprolaps?',
      intro:
        'Arv, vævets aldersrelaterede forandringer og belastningsmønstre kan spille sammen. Ud fra ét løft kan man sjældent afgøre, hvorfor prolapsen opstod.',
      kind: 'factors',
      scene: 'ryg',
      factors: [
        {
          id: 'alder',
          label: 'Aldersrelaterede forandringer',
          process: 'Vandindhold og fiberring',
          detail:
            'Med tiden kan diskus blive mindre vandrig og fiberringen kan få sprækker. Billedfund er også almindelige hos personer uden smerter.',
          visual: ['ryg', { condition: 1 }],
        },
        {
          id: 'arv',
          label: 'Genetisk disposition',
          process: 'Vævets egenskaber',
          detail:
            'Arvelige forhold kan påvirke diskusvævet og modtagelighed. De afgør ikke alene, om Thomas får symptomer.',
          visual: ['ryg', { condition: 0 }],
        },
        {
          id: 'rygning',
          label: 'Rygning',
          process: 'En risikofaktor',
          detail:
            'Rygning er forbundet med diskusforandringer. Den kan ikke bruges til at forklare den enkelte episode alene.',
          visual: ['ryg', { condition: 1 }],
        },
        {
          id: 'arbejde',
          label: 'Mekanisk belastning',
          process: 'Gentagen hård belastning',
          detail:
            'Store, gentagne belastninger kan bidrage. Almindelig brug og tilpasset bevægelse kan være en del af at komme tilbage til hverdagen.',
          visual: ['ryg', { condition: 2 }],
        },
        {
          id: 'tidligere',
          label: 'Tidligere påvirkning',
          process: 'Tidligere vævsforandringer',
          detail:
            'Tidligere ændringer kan være relevante i sygehistorien. Sammenhold nye symptomer med den aktuelle funktion.',
          visual: ['aksial', { condition: 2 }],
        },
      ],
    },
    {
      title: 'Hvad sker der inde i ryggen?',
      intro:
        'Den ydre ring består af flere lag, diskuslameller. Diskusmateriale kan påvirke en nerverod ved direkte tryk. Kemiske signaler fra vævet kan også udløse lokal inflammation.',
      kind: 'cells',
      scene: 'aksial',
      processes: [
        [
          'ro',
          'Ydre ring, blød kerne og rygkanal',
          'Diskus ligger foran rygkanalen. Bagved går nerverødderne nedad eller ud gennem sideåbningerne.',
          { condition: 0, markers: ['annulus', 'nucleus'] },
        ],
        [
          'tryk',
          'Tryk fra en posterolateral prolaps',
          'En forandring tæt ved den passerende højre L5-rod kan give smerte og prikken mod fodryggen.',
          { condition: 2, overlays: ['tryk'] },
        ],
        [
          'lokal',
          'Tryk og lokal inflammation',
          'Lokal inflammation kan irritere roden yderligere. Derfor hænger smerter ikke altid sammen med størrelsen på en prolaps.',
          { condition: 2, overlays: ['tryk', 'inflammation'] },
        ],
        [
          'side',
          'Materiale i nerverodens åbning',
          'En lateral forandring i åbningen kan påvirke en anden rod, fx den udtrædende L4-rod.',
          { condition: 0, overlays: ['foramen', 'foramen-immun'] },
        ],
        [
          'central',
          'Materiale centralt i kanalen',
          'En stor central prolaps kan påvirke flere rødder, herunder rødder til blære og tarm.',
          { condition: 3, overlays: ['central'] },
        ],
      ],
      traces: {
        ro: 'M175 154Q211 136 251 154',
        tryk: 'M224 194L182 199',
        lokal: 'M145 192Q167 169 184 192T166 221',
        side: 'M128 159Q119 166 106 183',
        central: 'M188 216H269',
      },
      related: {
        title: 'Følg nerven ud i benet',
        scene: 'ben',
        instruction:
          'Flyt skyderen og sammenlign forløbet med det område, hvor Thomas mærker symptomer.',
        variants: [
          [
            0,
            'Fra lænd mod underben',
            'Nervefibre fra lænden følger benet og forsyner hud og muskler.',
          ],
          [
            0,
            'Fodryg og storetå',
            'Ved mulig L5-påvirkning kan følesansen på fodryggen eller løftet af storetåen være påvirket.',
            { markers: ['fodryg', 'ekstension'] },
          ],
        ],
        markers: ['fodryg', 'ekstension'],
      },
    },
    {
      title: 'Symptomer og undersøgelser',
      intro:
        'En irriteret nerverod kan give radikulær smerte med jag ned i benet, ændret følesans og eventuelt nedsat kraft. Vurdér altid symptomer og funktion sammen.',
      kind: 'diagnosis',
      details: [
        [
          'Smerte og følesans',
          'Kortlæg smertens karakter og stedet for prikken eller følelsesløshed. Sammenlign siderne.',
        ],
        [
          'Kraft og bevægelighed',
          'Observer gang. Vurdér ændringer i blandt andet løft af fod og storetå. En kliniker kan også undersøge reflekser og nerveprovokation.',
        ],
        [
          'Hvornår MR?',
          'MR kan være relevant, når et fund vil ændre behandlingen, eller når der er mistanke om en akut alvorlig årsag.',
        ],
      ],
      scans: [
        [
          'MR uden tydelig prolaps',
          'mr-normal',
          '',
          'Følg hvirvlerne fra lænden ned mod korsbenet og se konturen af diskus bagud mod rygkanalen.',
        ],
        [
          'MR med diskusmateriale bag diskus',
          'mr-prolaps',
          '',
          'Se efter diskusmateriale, der rager bagud mod kanalen. Billedet viser en mulig forklaring, når placeringen passer med symptomer og fund.',
        ],
      ],
      highlight:
        'I et udsnit set fra siden kan du følge diskus’ bagkant og se forandringen ind mod rygkanalen. Tværsnit kan være nødvendigt for at lokalisere den præcist.',
      diagnosisNote:
        'Nogle har diskusprolaps uden symptomer. MR skal sammenholdes med sygehistorie, følesans, kraft og andre kliniske fund.',
    },
    {
      title: 'Hvordan kan du hjælpe Thomas?',
      intro:
        'Spørg, hvordan symptomerne ændrer sig. Aftal, hvordan Thomas kan bevæge sig og komme tilbage til hverdagen i et passende tempo.',
      kind: 'care',
      scene: 'ben',
      actionTitle: 'Undersøg et symptom eller en funktion',
      actions: [
        {
          id: 'smerte',
          label: 'Jag ned i ben og fod',
          scene: 'ben',
          focus: 'underben',
          detail:
            'Spørg, om smerten jager eller brænder, hvor den begynder, og hvor den ender. Thomas mærker den på højre fodryg.',
          action: 'Følg smerteområdet',
          effect: 'Mønstret kan hjælpe med at lokalisere den påvirkede nerve.',
        },
        {
          id: 'foele',
          label: 'Følesans på fodryggen',
          scene: 'ben',
          focus: 'fodryg',
          detail: 'Spørg om prikken og følelsesløshed. Sammenlign højre og venstre side.',
          action: 'Markér fodryggen',
          effect: 'Prikken på fodryggen kan passe med påvirkning af L5.',
        },
        {
          id: 'kraft',
          label: 'Kraft i foden',
          scene: 'ben',
          focus: 'ekstension',
          detail:
            'Observer gang og sammenlign fodens og storetåens løft. Thomas har bevaret kraft ved første møde.',
          action: 'Følg løftet af foden',
          effect: 'Ny eller tiltagende kraftnedsættelse kræver hurtig lægelig vurdering.',
        },
        {
          id: 'mobil',
          label: 'Mobilitet og bekymring',
          scene: 'ryg',
          improved: { condition: 1 },
          detail:
            'Spørg til frygt, søvn og mål. Aftal små aktiviteter og pauser og vurdér, hvad der hjælper.',
          action: 'Planlæg en kort tur',
          effect: 'Tilpasset aktivitet kan støtte Thomas i at bevæge sig trygt.',
        },
        {
          id: 'blaere',
          label: 'Blære og tarm',
          scene: 'cauda',
          detail:
            'Spørg til nye problemer med at lade vandet eller holde på urin eller afføring samt følelsesændring mellem benene. Thomas har ingen af disse tegn i det første møde.',
        },
      ],
      alert: [
        'Akut scenarie · nyt efter første møde',
        'Thomas har ny følelsesløshed om skridt og sæde og kan pludselig ikke mærke, om blæren er fuld. Ved mistanke om cauda equina-syndrom skal du sørge for akut lægelig vurdering med det samme.',
        'Nerverødderne til blære, tarm og skridt kan være påvirket. Afvent hverken et planlagt besøg, svar fra en ekstra undersøgelse eller udvikling af tydeligt krafttab.',
      ],
      care: [
        'Bevar så meget aktivitet som muligt inden for, hvad Thomas kan klare. Aftal opfølgning på funktion, smerte og neurologiske ændringer. Smertelindring vurderes sammen med behandleren.',
      ],
    },
  ],
  questions: [
    q('t1', 0, 'Hvilken opbygning har en diskus?', 2, [
      [
        'En hård kerne og en løs blodfyldt ring.',
        'Kernen er blødere, og fiberringen hjælper med at holde den på plads.',
      ],
      ['Kun ét fast lag knogle.', 'Diskus adskiller sig fra knoglen i hvirvlerne.'],
      [
        'En ydre fiberring og en blødere kerne.',
        'Fiberringen og kernen fordeler belastning og bidrager til bevægelighed.',
      ],
      [
        'Ledhinde og ledvæske som eneste indhold.',
        'Det beskriver dele af et synovialled. Diskus er bygget op af en ring og en kerne.',
      ],
    ]),
    q('t2', 0, 'Hvad betyder ekstrusion i udvalget af diskusformer?', 1, [
      ['Diskus er nødvendigvis normal.', 'En ekstrusion beskriver en forandring i formen.'],
      [
        'Diskusmateriale er trængt ud gennem den ydre ring.',
        'Ved ekstrusion ligger materiale uden for sin sædvanlige afgrænsning. Symptomer afhænger af placering og vævets reaktion.',
      ],
      [
        'Det er altid næste trin efter en protrusion.',
        'Former kan forekomme forskelligt og er ikke stadier i et fast forløb.',
      ],
      [
        'Der er opstået et akut brud i en hvirvel.',
        'Ekstrusion handler om diskusmateriale, ikke om et knoglebrud.',
      ],
    ]),
    q(
      't3',
      1,
      'Thomas tror, at ét enkelt løft nødvendigvis skabte prolapsen. Hvad kan du forklare?',
      0,
      [
        [
          'Flere forhold kan spille sammen. Et enkelt løft forklarer ikke sikkert årsagen.',
          'Aldersrelaterede forhold, arv og belastning kan alle være relevante.',
        ],
        ['Al rygbevægelse skaber prolaps.', 'Almindelig bevægelse kan indgå i rehabilitering.'],
        [
          'Prolaps er altid arveligt bestemt.',
          'Arv kan ændre modtageligheden, men afgør sjældent hele forklaringen.',
        ],
        [
          'Ryggen er formentlig permanent ødelagt.',
          'Billedfund og symptomer varierer. Se efter funktion og udvikling over tid.',
        ],
      ],
    ),
    q('t4', 2, 'Hvordan kan en prolaps påvirke en nerverod?', 3, [
      ['Kun gennem berøring af huden.', 'Påvirkningen kan finde sted i lænden inde ved roden.'],
      [
        'Kun ved en samtidig knoglefraktur.',
        'Diskusmateriale kan irritere roden uden brud på en hvirvel.',
      ],
      [
        'Udelukkende ud fra forandringens størrelse.',
        'Placering og lokal inflammation har også betydning.',
      ],
      [
        'Ved tryk og ved lokal inflammatorisk irritation.',
        'Begge mekanismer kan påvirke nerverodens funktion og smerte.',
      ],
    ]),
    q('t5', 2, 'Hvordan kan smerte på fodryggen være forbundet med ryggen?', 1, [
      [
        'En prolaps ligger fysisk i foden.',
        'Diskusforandringen kan ligge i lænden og påvirke en nerve til foden.',
      ],
      [
        'L5-roden har nervefibre til områder af fodryggen.',
        'En påvirket rod kan give symptomer langs det område, den forsyner.',
      ],
      [
        'Smerter i foden udelukker nerverodspåvirkning.',
        'Udstråling kan netop passe med en påvirket nerverod.',
      ],
      [
        'Fodryggen forsynes alene af nerver fra armen.',
        'Nerver fra lænd og korsben bidrager til ben og fod.',
      ],
    ]),
    q('t6', 3, 'Hvad er relevant at vurdere ud over smerteintensiteten?', 2, [
      [
        'Kun hvor gammel Thomas er.',
        'Alder kan give baggrund, men siger ikke alene noget om nervefunktion.',
      ],
      ['Kun om smerterne mærkes i lænden.', 'Spredning og neurologiske fund er vigtige.'],
      [
        'Gang, følesans og ændringer i kraft i ben og fod.',
        'Funktion og neurologiske ændringer skal følges, også hvis smerten ændrer sig.',
      ],
      ['Kun Thomas’ højde.', 'Højde kan ikke vurdere, hvordan en nerverod fungerer.'],
    ]),
    q('t7', 3, 'Hvordan anvendes et MR-fund bedst?', 0, [
      [
        'Ved at sammenholde det med symptomer og kliniske fund.',
        'Prolaps ses også hos personer uden symptomer. Fundet giver mening, hvis placeringen passer med billedet fra undersøgelsen.',
      ],
      [
        'Som et præcist mål for, hvor ondt Thomas har.',
        'MR viser strukturer. Smerteintensitet kan ikke aflæses direkte.',
      ],
      [
        'Som eneste grund til at begrænse al aktivitet.',
        'Planen bør tage udgangspunkt i funktion og symptomer.',
      ],
      [
        'Som erstatning for spørgsmål til blære og tarm.',
        'Nye symptomer fra blære og tarm skal tages alvorligt, uanset tidligere MR.',
      ],
    ]),
    q('t8', 4, 'Hvad kan Thomas og sygeplejersken aftale om bevægelse?', 3, [
      [
        'Vent altid på et normalt MR-billede.',
        'Tilpasset aktivitet kan begynde ud fra funktion og den kliniske vurdering.',
      ],
      ['Indfør langvarigt sengeleje som standard.', 'Langvarigt sengeleje kan sænke funktionen.'],
      [
        'Ignorér nye neurologiske ændringer under træning.',
        'Ny kraftnedsættelse eller andre faresignaler kræver lægelig vurdering.',
      ],
      [
        'Aftal afpasset aktivitet og følg ændringer i smerte og funktion.',
        'Korte ture og pauser kan bruges efter behov.',
      ],
    ]),
    q(
      't9',
      4,
      'Thomas mister pludselig følelsen i skridtet og kan ikke mærke blæren. Hvad gør du først?',
      1,
      [
        [
          'Foreslå flere øvelser og en samtale i næste uge.',
          'Nye ændringer i blære og skridt kan kræve øjeblikkelig vurdering.',
        ],
        [
          'Sørg straks for akut lægelig vurdering.',
          'Symptomerne kan skyldes påvirkning af cauda equina. Akut kontakt må ikke forsinkes.',
        ],
        [
          'Vent på, om han mister kraft i begge ben.',
          'Bevaret kraft udelukker ikke påvirkning af rødderne til blære og skridt.',
        ],
        [
          'Gennemfør alle de øvrige plejeopgaver først.',
          'Akut kontakt prioriteres med det samme. Andre opgaver kan vente.',
        ],
      ],
    ),
    q('t10', 4, 'Hvorfor kan en stor central prolaps ændre blære- eller tarmfunktion?', 2, [
      [
        'Den påvirker direkte selve blæremusklen i bækkenet.',
        'Den mulige påvirkning sidder i nerverødderne i rygkanalen.',
      ],
      [
        'Den giver nødvendigvis smerte i alle fingre.',
        'Symptomerne kan opstå i områder, der forsynes af rødderne længere nede i ryggen.',
      ],
      [
        'Den kan påvirke flere rødder i rygkanalen, også rødder til blære og tarm.',
        'Det er grunden til at spørge om vandladning, afføring og følelsen omkring skridtet.',
      ],
      [
        'Denne type prolaps påvirker kun hud på lænden.',
        'Nerver i kanalen har forbindelser til blandt andet underlivet og benene.',
      ],
    ]),
  ],
};
