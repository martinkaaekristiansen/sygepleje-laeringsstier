import { activities } from './kinetic-udfordring.js';

// The original cases retain their IDs and answer keys. The mission adds an
// investigation before the decision, with facts available again when needed.
const fact = (id, ask, text) => ({ id, ask, text, title: text });
const atlas = (label, scene, target, options = {}) => ({
  id: 'mekanisme',
  label,
  scene,
  target,
  options,
});
const notes = {
  edith: {
    lead: 'Edith er kommet ind efter et fald på hånden. Find ud af, hvad hun mærkede før og efter faldet.',
    findings: [
      fact('foer', 'Spørg om smerter før faldet', 'Edith havde ingen knoglesmerter før faldet.'),
      fact(
        'fald',
        'Undersøg, hvordan hun faldt',
        'Hun faldt fra stående og brækkede knoglen tæt på håndleddet.',
      ),
    ],
    prompt: 'Find brudstedet, og forbind fundene med en forklaring.',
    atlas: atlas('Find bruddet ved håndleddet', 'frakturer', 'radius'),
    pairs: [
      ['Ingen smerte før faldet', 'Knogler kan blive svagere uden smerter'],
      ['Smerte efter faldet', 'Bruddet sætter gang i smertesignaler'],
      ['Brud efter et mindre fald', 'Undersøg risiko for nye brud og fald'],
    ],
    feedback:
      'Svage knogler kan være uden smerter før et brud. Brug faldet og bruddet til at vurdere, hvad Edith har brug for nu.',
  },
  arne: {
    lead: 'Arne siger, at benene er stive, og at han er træt. Ved du nok til at forklare hvorfor?',
    findings: [
      fact(
        'tid',
        'Spørg, hvornår han er stiv',
        'Arne kan endnu ikke sige, om stivheden især mærkes i hvile eller ved aktivitet.',
      ),
      fact(
        'fund',
        'Undersøg, hvilke led der generer ham',
        'Det fremgår endnu ikke, hvilke led der er stive, eller om de er hævede.',
      ),
    ],
    prompt: 'Du har stadig brug for flere oplysninger. Vælg, hvad du vil finde ud af.',
    relevant: ['tid', 'fund'],
    labels: {
      tid: 'Hvor længe stivheden varer, og hvad der udløser den',
      fund: 'Hvilke led der er påvirket, og om de er varme eller hævede',
      funktion: 'Hvordan han går, og hvad han har sværere ved end før',
      konklusion: 'Stil diagnosen slidgigt ud fra hans alder',
    },
    feedback:
      'Du kan ikke afgøre årsagen endnu. Tidsforløb, led og funktion hjælper med at skelne mellem flere mulige forklaringer.',
  },
  alma: {
    lead: 'Alma har et gammelt MR-svar. Undersøg, om det giver mening som forklaring på hendes nye smerter.',
    findings: [
      fact(
        'mr',
        'Læs det gamle MR-svar',
        'MR viste en diskusforandring i venstre side ved en tidligere episode.',
      ),
      fact(
        'nu',
        'Spørg, hvor hun har ondt nu',
        'Hun har ondt i højre knæ på trapper. Smerten går ikke ned i foden, og hun har ikke nye neurologiske udfald.',
      ),
    ],
    prompt: 'Vælg en undersøgelse, der passer til Almas aktuelle symptomer.',
    relevant: ['nu'],
    labels: {
      mr: 'Brug det gamle MR-svar som hele forklaringen',
      vurder: 'Undersøg højre knæ, trappegang og hendes øvrige funktion',
      senge: 'Bed Alma ligge i sengen på grund af MR-svaret',
    },
    feedback:
      'Siden, tidspunktet og mønstret passer dårligt til det gamle MR-fund. Start med de nye symptomer og det, der udløser dem.',
  },
  lone: {
    lead: 'Lone har fået ømme små led. Find de oplysninger, der kan hænge sammen med hænderne.',
    findings: [
      fact(
        'led',
        'Se på hænderne',
        'Små led er hævede og varme. Lone har svært ved at holde på en kop.',
      ),
      fact(
        'morgen',
        'Spørg til morgen og energi',
        'Fingrene er stive længe om morgenen. Lone er også mere træt.',
      ),
    ],
    prompt: 'Find ledhinden, og forbind hvert fund med en mulig forklaring.',
    atlas: atlas('Find den hævede ledhinde', 'finger', 'synovium', { condition: 2 }),
    pairs: [
      ['Varme og hævelse', 'Betændelse i ledhinden'],
      ['Træthed i løbet af dagen', 'Kan hænge sammen med betændelse, søvn eller smerte'],
      ['Sværere ved at gribe', 'Smerte og stivhed kan gøre grebet svagere'],
    ],
    feedback:
      'Fundene giver grund til at få vurderet, om Lone har en ledsygdom med betændelse. I kan samtidig finde støtte til det, der er svært nu.',
  },
  rasmus: {
    lead: 'Rasmus har ryg- og bensmerter. Nu kan han pludselig ikke mærke, hvornår blæren er fuld. Han kan stadig bruge benene som før.',
    alert: 'Rasmus har fået et nyt tegn på mulig påvirkning af nerver til blæren. Reagér nu.',
    findings: [],
    detail:
      'Nerverne til blære og følesans omkring skridt og sæde kan påvirkes sammen ved cauda equina-syndrom. Bevaret benkraft udelukker det ikke.',
    labels: {
      akut: 'Sørg straks for akut lægelig vurdering',
      tid: 'Vent på, om han mister kraft i benene',
      urin: 'Vent på et rutinesvar fra en urinprøve',
    },
    feedback:
      'Kontakt akut lægelig hjælp nu. Nye problemer med at mærke blæren kan alene give mistanke om cauda equina-syndrom. Undersøgelser må ikke forsinke kontakten.',
  },
  sven: {
    lead: 'Sven er kommet op at gå efter en hofteoperation. Han siger, at maven driller.',
    findings: [
      fact(
        'medicin',
        'Se medicinlisten',
        'Sven får ordineret et opioid mod smerterne efter operationen.',
      ),
      fact(
        'tarm',
        'Spørg til maven og afføringen',
        'Der er gået længere tid end normalt uden afføring. Maven føles mere spændt.',
      ),
    ],
    prompt: 'Vælg de observationer og handlinger, der kan hjælpe Sven.',
    relevant: ['medicin', 'tarm'],
    labels: {
      tarm: 'Spørg til afføring, luft, mavesmerter og kvalme',
      ord: 'Tjek planen for tarmen, og meld nye symptomer videre',
      sikker: 'Hold også øje med sløvhed og vejrtrækning',
      stop: 'Gå ud fra, at det skyldes kosten, og vent',
    },
    feedback:
      'Opioid kan gøre tarmen langsom. Ny udspiling, opkast eller stærkere mavesmerte kræver vurdering. Brug planen og følg også de øvrige bivirkninger.',
  },
  mina: {
    lead: 'Mina har leddegigt og vil gerne klare sin frokost selv. Find ud af, hvad hun bedst kan bruge hjælp til.',
    findings: [
      fact(
        'greb',
        'Spørg, hvad der er svært i køkkenet',
        'Hænderne gør ondt ved tunge greb. Mina er bange for at tabe en varm gryde.',
      ),
      fact(
        'maal',
        'Spørg, hvad hun vil blive ved med at gøre selv',
        'Mina vil helst selv lave frokost og er glad for at bestemme tempoet.',
      ),
    ],
    prompt: 'Find en plan, der gør køkkenet trygt og støtter det, Mina selv kan.',
    relevant: ['maal', 'greb'],
    labels: {
      støtte: 'Aftal mindre trin, afprøv grebsstøtte, og hjælp med den varme gryde',
      overtag: 'Overtag hele opgaven',
      pres: 'Brug de samme tunge redskaber uden hjælp',
    },
    feedback:
      'Del opgaven sammen med Mina. Hjælp med det, der er svært eller risikabelt, og bevar det, hun gerne vil klare selv.',
  },
  jens: {
    lead: 'Jens mærker ny prikken i en fod. Se, hvad du ved, før du forsøger at forklare det.',
    findings: [
      fact(
        'fordeling',
        'Spørg, hvor prikken sidder',
        'Jens har endnu ikke beskrevet det præcise område eller om det hænger sammen med ryggen.',
      ),
      fact(
        'kraft',
        'Spørg, om der er ændringer i funktionen',
        'Der er endnu ingen oplysninger om ændret gang, kraft eller vandladning.',
      ),
    ],
    prompt: 'Vælg de oplysninger, der kan ændre din vurdering og hvor hurtigt du skal handle.',
    relevant: ['fordeling', 'kraft'],
    labels: {
      fordeling: 'Spørg, hvilken side og hvilket område det gælder, og hvornår det begyndte',
      kraft: 'Spørg om ny ændring i gang, fodløft eller kraft',
      sakral: 'Spørg til nye ændringer ved blære, tarm og følelsen mellem benene',
      konklusion: 'Konkludér diskusprolaps ud fra prikken alene',
    },
    feedback:
      'Prikken i en fod har flere mulige årsager. Afklar, hvordan den fordeler sig, om kraften har ændret sig, og om der er nye faresignaler.',
  },
  venla: {
    lead: 'Venla har knæsmerter og vil gerne besøge sin søster mere. Spørg, hvad der gør turen mulig.',
    findings: [
      fact(
        'tur',
        'Spørg, hvor hun gerne vil hen',
        'Hun vil træne på vej til sin søster, så turen giver mening.',
      ),
      fact(
        'rute',
        'Spørg, hvilken vej hun foretrækker',
        'Hun vælger en kortere vej uden stejle trapper.',
      ),
    ],
    prompt: 'Vælg en plan, der passer til Venlas tur.',
    relevant: ['tur', 'rute'],
    labels: {
      aftale: 'Aftal den kortere vej med pauser, og følg, hvordan turen fungerer',
      standard: 'Fasthold træning på trapper, selv om hun fravælger det nu',
      stop: 'Vent med besøg, til røntgenbilledet ser bedre ud',
    },
    feedback:
      'Brug det, Venla ønsker at kunne. Følg, hvor langt hun kan gå, hvordan knæet føles, og om hun er tryg ved turen.',
  },
  ib: {
    lead: 'Ib tror, at al medicinen efter operationen styrker knoglerne. Gennemgå, hvad han har fået ordineret.',
    findings: [
      fact(
        'smerte',
        'Læs planen for smerter og mave',
        'Ib får smertestillende og har fået ordineret hjælp til tarmen, hvis opioidet gør den langsom.',
      ),
      fact(
        'knogle',
        'Læs planen for at forebygge nye brud',
        'Ib har ordineret et bisfosfonat som led i at forebygge flere brud.',
      ),
    ],
    prompt:
      'Find cellen, der bryder knogle ned. Kobl så hver medicin til det, den skal hjælpe med.',
    atlas: atlas('Find cellen, der bryder knogle ned', 'knoglecelle', 'klast'),
    pairs: [
      ['Paracetamol', 'Lindre smerte'],
      ['Bisfosfonat', 'Bremse nedbrydning af knogle og forebygge brud'],
      ['Laksans ved opioidbrug', 'Forebygge eller lindre forstoppelse'],
    ],
    feedback:
      'Medicinen kan have forskellige mål. Se efter de forskellige virkninger og bivirkninger, når du følger op med Ib.',
  },
  maryam: {
    lead: 'Maryam har svært ved at rejse sig fra en stol. Undersøg symptomerne og leddet.',
    findings: [
      fact(
        'stol',
        'Spørg, hvornår hun mærker smerterne',
        'Det gør især ondt, når hun sætter af fra stolen og lægger vægt på knæet.',
      ),
      fact(
        'tid',
        'Spørg, hvor længe det har stået på',
        'Smerterne har ændret sig gennem længere tid. Nogle dage er knæet mere følsomt end andre.',
      ),
    ],
    prompt: 'Undersøg knoglen under brusken, og vælg, hvad der kan bidrage til smerterne samtidig.',
    relevant: ['stol', 'tid'],
    atlas: atlas('Find knoglen under brusken', 'knae', 'knogle', { condition: 2 }),
    labels: {
      syn: 'Irritation i ledhinden og mere følsomme nerveender',
      tryk: 'Tryk på knoglen under brusken, som har nerver',
      bearb: 'Forskelle i, hvordan kroppen bearbejder smerte over tid',
      brusk: 'Smertesignaler fra normal ledbrusk',
    },
    feedback:
      'Flere væv og smertesystemet kan bidrage på samme tid. Spørg, hvordan smerterne ændrer det, Maryam kan gøre i hverdagen.',
  },
  'amal-anja': {
    lead: 'Amal og Anja har begge smerter i led. Find ud af, hvad der adskiller deres symptomer.',
    findings: [
      fact(
        'amal',
        'Tal med Amal',
        'Amal har hævede små led i begge hænder og er stiv i lang tid om morgenen.',
      ),
      fact(
        'anja',
        'Tal med Anja',
        'Anja får smerter i knæet ved belastning og er stiv i få minutter efter hvile.',
      ),
    ],
    prompt:
      'Sammenlign de to patienter. Vælg også, hvad du ville gøre ved et nyt kraftigt hævet led og feber.',
    pairs: [
      [
        'Amal har hævede små led og lang morgenstivhed',
        'Følg tegn på betændelse, og koordinér lægelig vurdering',
      ],
      [
        'Anja har ondt ved belastning og kort stivhed',
        'Undersøg funktion, og aftal tilpasset aktivitet',
      ],
      ['Nyt varmt og kraftigt hævet led med feber', 'Sørg for hurtig klinisk vurdering'],
    ],
    feedback:
      'Symptomerne kan ligne hinanden, men mønster og tidsforløb ændrer vurderingen. Nyt varmt led og feber kan skyldes noget akut.',
  },
};

export const cases = activities.map((original) => {
  const { labels, ...changes } = notes[original.id.slice('udfordring-'.length)];
  return {
    ...original,
    ...changes,
    options: original.options?.map((option) => ({
      ...option,
      label: labels?.[option.id] || option.label,
    })),
  };
});
