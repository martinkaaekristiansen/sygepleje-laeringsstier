const nhs = (path) => ['NHS', 'https://www.nhs.uk/' + path + '/'];
const rnib = (path) => [
  'RNIB',
  'https://www.rnib.org.uk/your-eyes/eye-conditions-az/' + path + '/',
];

// Intensity controls the illustration, never a clinical grade or percentage of sight.
export const conditions = [
  {
    id: 'normal',
    label: 'Normalt syn',
    fixed: true,
    about:
      'Her ser du billedet uden en simuleret synsforstyrrelse. Dit eget syn, skærmen, lyset og kameraet påvirker stadig oplevelsen.',
    everyday:
      'Se på uret, blomsterne og ansigtet i stuen. Skift synsforstyrrelse, og læg mærke til, hvilke detaljer der bliver sværere at finde.',
    care: 'Spørg patienten, hvad der er svært at se lige nu, og hvad der plejer at hjælpe. Sørg for, at relevante briller er rene og inden for rækkevidde.',
  },
  {
    id: 'glaucoma',
    label: 'Grøn stær',
    title: 'Grøn stær (glaukom)',
    about:
      'Skade på synsnerven kan give lokale udfald og svække kontrastsynet. Her mangler detaljer i buer uden for centrum. Langsomt udviklet glaukom bemærkes ofte først sent.',
    everyday:
      'Patienten kan se dit ansigt tydeligt og samtidig overse en stol eller en dørkarm ude til siden.',
    care: 'Fortæl, hvor du står. Hold ganglinjer frie, og markér niveauforskelle med kontrast. Spørg til praktiske problemer med ordinerede øjendråber.',
    source: rnib('glaucoma'),
  },
  {
    id: 'cataract',
    label: 'Grå stær',
    title: 'Grå stær (katarakt)',
    about:
      'Uklarheder i øjets linse spreder lyset. Synet kan blive sløret, farver mattere og lyse områder blændende. Øjnene kan være forskelligt påvirket.',
    everyday:
      'Modlys fra vinduet kan gøre det svært at se ansigtstræk. Tekst med lav kontrast kan flyde sammen.',
    care: 'Tilbyd jævnt lys uden genskin. Vend dig, så lyset falder på dit ansigt, og giv skriftlig information med tydelig kontrast.',
    source: nhs('conditions/cataracts'),
  },
  {
    id: 'amd',
    label: 'AMD',
    title: 'Makuladegeneration (AMD)',
    about:
      'Ved aldersrelateret makuladegeneration påvirkes den del af nethinden, der giver skarpt centralsyn. Lige linjer kan bøje, og detaljer kan mangle midt i synsfeltet.',
    everyday:
      'Patienten kan orientere sig i rummet, men have svært ved at genkende et ansigt, læse et navn eller finde tal på et ur.',
    care: 'Præsenter dig med navn. Tilbyd oplæsning, forstørrelse og god belysning. Spørg, hvor patienten bedst ser det, du viser.',
    source: nhs('conditions/age-related-macular-degeneration-amd/symptoms'),
  },
  {
    id: 'tunnel',
    label: 'Tunnelsyn',
    about:
      'Tunnelsyn beskriver et stærkt indsnævret synsfelt. Centralsynet kan være bevaret, fx ved retinitis pigmentosa. Mørket her markerer den information, der går tabt.',
    everyday:
      'Det kan være muligt at læse lille tekst og samtidig svært at få overblik over en bakke eller opdage en person fra siden.',
    care: 'Fortæl, før du nærmer dig. Placér kaldeknappen i det synlige område sammen med patienten, og giv tid til at orientere sig.',
    source: rnib('retinitis-pigmentosa'),
  },
  {
    id: 'double',
    label: 'Dobbeltsyn',
    title: 'Dobbeltsyn (diplopi)',
    options: ['Vandret', 'Lodret', 'Skråt'],
    about:
      'En enkelt genstand ses som to billeder, der kan være forskudt i flere retninger. Dobbeltsyn kan skyldes forhold i ét øje eller problemer med øjnenes samarbejde.',
    everyday:
      'Det kan være svært at gribe et glas, bedømme et trappetrin eller holde sin plads i en linje tekst.',
    care: 'Spørg til debut, retning og ledsagesymptomer. Tilbyd hjælp ved forflytning. Nyopstået dobbeltsyn skal vurderes akut.',
    source: nhs('symptoms/double-vision'),
  },
  {
    id: 'colour',
    label: 'Farveblindhed',
    title: 'Nedsat farvesyn',
    fixed: true,
    options: ['Deuteranopi', 'Protanopi', 'Tritanopi'],
    about:
      'Deuteranopi og protanopi gør især røde og grønne nuancer svære at skelne. Tritanopi rammer især blå og gule nuancer. Her vises tre former for dikromasi. Mildere former er også almindelige.',
    everyday:
      'Et rødt og et grønt symbol kan ligne hinanden. Det kan skabe usikkerhed om statuslys eller farvekoder på emballage.',
    care: 'Brug både tekst, form og farve. Gennemgå præparatnavn, styrke og dosering med patienten, og undgå at identificere medicin ud fra farven.',
    source: nhs('conditions/colour-vision-deficiency'),
    model: [
      'Machado, Oliveira & Fernandes',
      'https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html',
    ],
  },
  {
    id: 'stroke',
    label: 'Synsfeltsudfald',
    title: 'Synsfeltsudfald efter apopleksi',
    fixed: true,
    options: ['Venstre side', 'Højre side'],
    about:
      'En skade på synsbanerne efter synsnervekrydsningen kan give homonym hemianopsi. Samme halvdel af synsfeltet mangler på begge øjne. Det er forskelligt fra neglekt, som handler om opmærksomhed.',
    everyday:
      'Patienten kan overse maden på den ene halvdel af tallerkenen eller have svært ved at finde begyndelsen af næste linje.',
    care: 'Skab kontakt fra den side, patienten ser. Aftal placering af kaldeknap, og støt systematisk afsøgning mod den påvirkede side i samråd med rehabiliteringsteamet.',
    source: [
      'NICE · NG236, afsnit 1.8',
      'https://www.nice.org.uk/guidance/ng236/chapter/Recommendations#vision',
    ],
  },
  {
    id: 'aura',
    label: 'Migræneaura',
    title: 'Migræne med visuel aura',
    motion: true,
    about:
      'En visuel aura kan begynde nær centrum og brede sig som et zigzagmønster med udfald bagved. Et enkelt aurasymptom varer typisk 5–60 minutter. Bevægelsen er forkortet og vist uden blink.',
    everyday:
      'Dele af bogstaver og ansigter kan forsvinde midlertidigt. Aura kan også forekomme uden efterfølgende hovedpine.',
    care: 'Tilbyd ro og dæmpet belysning. Spørg til debut, udvikling og tidligere episoder. Nye neurologiske symptomer kræver hurtig vurdering, også ved kendt migræne.',
    source: [
      'International Headache Society · ICHD-3',
      'https://ichd-3.org/1-migraine/1-2-migraine-with-aura/',
    ],
  },
  {
    id: 'retina',
    label: 'Retinopati',
    title: 'Diabetisk retinopati',
    about:
      'Diabetes kan skade nethindens små kar. Tidligt er der ofte ingen mærkbare symptomer. Her vises et senere eksempel med ujævn sløring og mørke pletter, som kan ses ved blødning.',
    everyday:
      'Det kan være svært at aflæse en måler, kontrollere en insulindosis eller finde ting i dæmpet lys.',
    care: 'Undersøg sammen med patienten, om måler og doseringsudstyr kan aflæses sikkert. Aftal relevant hjælp, og spørg til øjenkontroller.',
    source: nhs('conditions/diabetic-retinopathy'),
  },
  {
    id: 'floaters',
    label: 'Flydere',
    title: 'Flydere (floaters)',
    motion: true,
    about:
      'Uklarheder i glaslegemet kan kaste skygger på nethinden. Prikker, tråde og ringe følger ofte blikskift med lidt forsinkelse. De ses især mod lyse flader.',
    everyday:
      'En tråd kan glide ind foran teksten under læsning og drive væk igen, når blikket falder til ro.',
    care: 'Spørg, hvornår det begyndte. Nye eller pludseligt flere flydere, lysglimt eller en gardinagtig skygge kræver akut øjenvurdering.',
    source: nhs('symptoms/floaters-and-flashes-in-the-eyes'),
  },
  {
    id: 'myopia',
    label: 'Nærsynethed',
    title: 'Nærsynethed (myopi)',
    about:
      'Uden korrektion samles lys fra fjerne genstande foran nethinden. Læsekortet repræsenterer her en nær genstand, mens hele baggrunden regnes som fjern. Kameraet måler ikke afstand.',
    everyday:
      'Det kan være lettere at læse et kort tæt på end at se uret på væggen eller genkende en person i døren.',
    care: 'Sørg for adgang til afstandsbriller. Fortæl, hvem der er i rummet, og giv informationen fra en fjern tavle på nært hold.',
    source: nhs('conditions/short-sightedness'),
  },
  {
    id: 'hyperopia',
    label: 'Langsynethed',
    title: 'Langsynethed (hypermetropi)',
    about:
      'Uden tilstrækkelig akkommodation ville lyset samles bag nethinden. Her er læsekortet tæt på og sløret. Kameraet måler ikke afstand. Ved udtalt langsynethed kan også afstandssynet påvirkes.',
    everyday:
      'En indlægsseddel eller skærm kan være svær at læse. Nogle kan kompensere ved at anstrenge øjnene og oplever hovedpine.',
    care: 'Spørg til briller og foretrukken læseafstand. Tilbyd større skrift og passende lys, og tjek sammen, at informationen kan læses.',
    source: nhs('conditions/long-sightedness'),
  },
  {
    id: 'visions',
    label: 'Hallucinationer',
    title: 'Visuelle hallucinationer ved psykose',
    motion: true,
    about:
      'En person kan se farver, former eller figurer uden en tilsvarende ydre stimulus. Her er valgt et enkelt eksempel med svævende former. Det siger intet om, hvordan psykose generelt opleves. Der kan også være andre årsager.',
    everyday:
      'Noget, andre ikke ser, kan føles virkeligt og aflede opmærksomheden under en samtale. Oplevelsen kan være neutral eller utryg.',
    care: 'Spørg roligt, hvad patienten oplever. Anerkend følelsen uden at bekræfte synsindtrykket som virkeligt. Vurdér tryghed, risiko og mulige somatiske årsager, især ved akut ændring.',
    source: nhs('mental-health/conditions/psychosis/symptoms'),
  },
];

// Machado et al. (2009), severity 1, row-major, applied in linear RGB.
export const colourMatrices = [
  [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
];
