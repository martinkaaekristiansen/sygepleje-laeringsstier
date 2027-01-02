import { BLOOD_LEVELS } from './blood-routes.js';
import { AIRWAY_NODES, OUTBOUND_BLOOD, RETURN_BLOOD, LEARNING } from './oxygen-data.js';
import { renalOrder } from './creatinine-data.js';
import { ROUTE } from './digestion-data.js';

export const systems = [
  {
    id: 'blood',
    name: 'Hjerte-kredsløb',
    latin: 'Systema cardiovasculare',
    intro:
      'Følg blodet gennem hjertets kamre, lungerne og ud i kroppen. Se, hvordan anæmi ændrer de røde blodlegemer.',
    start: 'Øvre hulvene',
    la: 'Vena cava superior',
  },
  {
    id: 'air',
    name: 'Luftvejene',
    latin: 'Systema respiratorium',
    intro:
      'Følg luften fra næsen eller munden til lungernes mindste blærer. Sammenlign pneumoni og lungeødem.',
    start: 'Uden for ansigtet',
    la: 'Facies',
  },
  {
    id: 'renal',
    name: 'Urinvejene',
    latin: 'Systema urinarium',
    intro:
      'Følg filtratet fra nyrens kapillærnøgle til urinrøret. Undersøg en fastsiddende nyresten og en betændt blære.',
    start: 'Nyrens kapillærnøgle',
    la: 'Glomerulus',
  },
  {
    id: 'gut',
    name: 'Fordøjelseskanalen',
    latin: 'Tractus digestorius',
    intro:
      'Gå fra munden gennem mavesæk og tarme. Se mavesår og undersøg forskellen på colitis ulcerosa og Morbus Crohn.',
    start: 'Uden for ansigtet',
    la: 'Facies',
  },
];

export const conditions = {
  iron: [
    'Jernmangelanæmi',
    'Ved udtalt jernmangel dannes mindre hæmoglobin. Se de små, blege erytrocytter med en stor lys midte og enkelte aflange blyantsceller.',
    'Spørg til træthed og blodtab. Sammenhold Hb, MCV og ferritin med tegn på inflammation.',
  ],
  mega: [
    'Megaloblastær anæmi',
    'Forstyrret DNA-syntese giver bl.a. store ovale erytrocytter og neutrofile med mange kernelapper. B12- eller folatmangel kan være årsagen.',
    'Se efter høj MCV. Spørg til føleforstyrrelser og usikker gang ved mulig B12-mangel.',
  ],
  stone: [
    'Nyresten',
    'En ujævn kalksten sidder fast i urinlederen. Slimhinden hæver, og urinen hober sig op oven for stenen. Tryk og spasmer kan give kolik.',
    'Vurdér flankesmerter, temperatur og diurese. Feber med mistanke om afløbshindring kræver akut vurdering.',
  ],
  cystitis: [
    'Blærebetændelse',
    'Ved cystitis kan slimhinden blive rød og hævet med små blødninger. Leukocytter og afstødte celler kan gøre urinen uklar.',
    'Spørg til svie og hyppige små vandladninger. Feber og flankesmerter kan tyde på infektion højere oppe.',
  ],
  pneumonia: [
    'Pneumoni',
    'Ved denne bakterielle pneumoni fylder et tæt ekssudat med neutrofile og fibrin dele af luftrummet. Blodet passerer dårligt ventilerede alveoler.',
    'Vurdér hoste, temperatur, respirationsfrekvens og SpO₂. Ny konfusion kan være et faresignal.',
  ],
  edema: [
    'Lungeødem',
    'Her presser forhøjet kapillærtryk væske ud i interstitiet og ind i alveolerne. Den tyndtflydende væske danner skum og hæmmer gasudvekslingen.',
    'Reagér akut på svær åndenød. Bemærk ortopnø, krepitation, faldende SpO₂ og eventuelt lyserødt skum.',
  ],
  gastric: [
    'Ulcus ventriculi',
    'Et sår bryder gennem slimhindens muskellag. Se krateret med lys fibrinbund, rød rand og folder, der løber ind mod såret.',
    'Spørg til NSAID og øvre mavesmerter. Blodig opkast eller sort, tjæreagtig afføring kræver akut vurdering.',
  ],
  duodenal: [
    'Ulcus duodeni',
    'Her sidder krateret i første del af duodenum lige efter pylorus. Syre kan trænge gennem en svækket slimhindebarriere, fx ved H. pylori.',
    'Vurdér smerter og tegn på blødning. Pludselige stærke mavesmerter med spændt bug kan være perforation.',
  ],
  uc: [
    'Colitis ulcerosa',
    'Her ses sammenhængende betændelse fra endetarmen gennem hele tyktarmen. Slimhinden er kornet og letblødende med overfladiske sår og udvisket kartegning.',
    'Spørg til blodig diarré og pludselig afføringstrang. Følg antal afføringer, puls og væskebalance.',
  ],
  crohn: [
    'Morbus Crohn',
    'Dybe længdesår og hævede slimhindeøer giver et brostensmønster. Raske områder ligger mellem syge. Betændelsen kan gå gennem hele tarmvæggen.',
    'Spørg til diarré, vægttab og mavesmerter. Vær opmærksom på tegn på forsnævring og fistler.',
  ],
};
const anemia = ['iron', 'mega'];
const pulmonary = ['pneumonia', 'edema'];
const ibd = ['uc', 'crohn'];
const stop = (id, da, la, note, practice, cases = []) => ({ id, da, la, note, practice, cases });

const bloodCare = {
  svc: 'Halsvenestase kan afspejle forhøjet tryk i højre forkammer. Vurdér også ødemer og åndenød.',
  ra: 'Ved atrieflimren kan pulsen være helt uregelmæssig. Sammenhold puls og EKG.',
  tricuspid:
    'Ved utæthed kan blod løbe tilbage under systolen. Se efter halsvenestase og hævede ben.',
  rv: 'En stor lungeemboli kan pludseligt belaste højre ventrikel. Reagér på akut dyspnø og lavt blodtryk.',
  pulmonaryValve:
    'Ved forsnævring arbejder højre ventrikel mod højere tryk. Spørg til nedsat fysisk kapacitet.',
  trunk:
    'Ved mistanke om lungeemboli er pludselig åndenød, brystsmerter og takykardi vigtige fund.',
  rpa: 'En embolus kan afbryde blodforsyningen til ventileret lungevæv. Følg respiration og kredsløb.',
  parterioles:
    'Ved kronisk hypoksi kan karrene trække sig sammen. Det øger belastningen af højre hjertehalvdel.',
  pcapillaries:
    'Væske mellem luft og blod øger diffusionsafstanden. Følg iltmætning og respirationsarbejde.',
  pvenules:
    'Stigende tryk på venesiden kan give lungestase. Spørg om åndenøden tiltager i liggende stilling.',
  pv: 'Ved venstresidigt hjertesvigt kan blodet stuve bagud. Lyt efter krepitation over lungerne.',
  la: 'Ved atrieflimren kan blod stagnere i venstre hjerteøre. Nye fokale udfald kræver akut handling.',
  mitral:
    'Ved mitralinsufficiens strømmer blod tilbage til forkammeret. Spørg til åndenød ved aktivitet.',
  lv: 'Ved lavt minutvolumen kan huden blive kold og diuresen falde. Vurdér også blodtryk og bevidsthed.',
  aorticValve:
    'Besvimelse, åndenød eller brystsmerter under aktivitet kan optræde ved svær aortastenose.',
  ascending:
    'Reagér akut på pludselige stærke bryst- eller rygsmerter. Aortadissektion er en mulig årsag.',
  arch: 'Mål ved behov blodtrykket i begge arme. En vedvarende forskel kan skyldes karforsnævring.',
  arteries: 'Mærk pulsen ved håndleddet og sammenlign styrke og rytme på begge sider.',
  arterioles:
    'Udvidelse af mange arterioler kan sænke blodtrykket. Se samtidig efter tegn på dårlig perfusion.',
  capillaries:
    'Kapillærrespons i en finger giver et hurtigt indtryk af perifer perfusion. Kulde påvirker målingen.',
  venules: 'Øget tryk på venesiden fremmer væskeudtræden. Sammenlign benene ved mistanke om ødem.',
  veins: 'Ved venøs blodprøvetagning kan langvarig stase påvirke analyseresultatet.',
};
const bloodNames = Object.fromEntries(
  [...RETURN_BLOOD, ...OUTBOUND_BLOOD].map((n) => [n.id, [n.da, n.la]]),
);
Object.assign(bloodNames, {
  ascending: ['Opadstigende hovedpulsåre', 'Aorta ascendens'],
  arch: ['Aortabuen', 'Arcus aortae'],
  rpa: ['Højre lungearterie', 'Arteria pulmonalis dextra'],
  pcapillaries: ['Lungekapillærer', 'Vasa capillaria pulmonis'],
});
const circuit = BLOOD_LEVELS.hard.steps.slice(0, -1);
const start = circuit.findIndex((n) => n.id === 'svc');
const blood = [...circuit.slice(start), ...circuit.slice(0, start)].map((n) => ({
  ...stop(
    n.id,
    ...bloodNames[n.id],
    n.id === 'rpa'
      ? 'Dette kar fører iltfattigt blod fra lungearteriestammen ud til højre lunge.'
      : n.note,
    bloodCare[n.id],
    ['svc', 'arteries', 'veins'].includes(n.id) ? anemia : [],
  ),
  kind: n.kind,
  oxygen: n.oxygen,
}));

const face = (air) =>
  stop(
    'face',
    'Uden for ansigtet',
    'Facies',
    air
      ? 'Luften kan passere gennem næsen eller munden. Begge veje mødes i svælget.'
      : 'Læber og kinder holder maden i munden under tygning. Her begynder vejen mod spiserøret.',
    air
      ? 'Se efter næsefløjsspil og brug af hjælpemuskler. Vurdér læbernes farve og lyt til vejrtrækningen.'
      : 'Se efter skævhed i ansigtet og problemer med at lukke læberne før et måltid.',
  );
const mouth = stop(
  'mouth',
  'Mundhulen',
  'Cavitas oris',
  'Tænderne deler maden. Tungen blander den med spyt og fører den bagud mod svælget.',
  'Undersøg tænder, slimhinder og tunge. Mundtørhed kan gøre det svært at tygge og synke.',
);
const airwayCare = {
  pharynx:
    'Snorkende respiration hos en bevidsthedspåvirket patient kan tyde på delvist blokerede luftveje.',
  larynx:
    'En skarp lyd ved indånding kan være stridor. Mistanke om obstruktion kræver akut vurdering.',
  trachea:
    'Hos en trakeostomeret patient er fugtning vigtig, fordi luften ikke længere passerer næsen.',
  mainbronchus:
    'En tube ført for langt ned kan ende i højre hovedbronkie. Sammenlign ventilationen på de to sider.',
  bronchus: 'Lyt efter sekretlyde. Vurdér hostekraft og om patienten kan mobilisere slim.',
  bronchiole:
    'Ved astma kan musklerne trække sig sammen. Lyt efter pibende udånding og vurder taledyspnø.',
  terminal:
    'Ved KOL kan små luftveje klappe sammen under udånding. Læg mærke til forlænget eksspiration.',
  respiratory:
    'Røgskade omkring de små luftveje kan reducere arealet til gasudveksling. Spørg til funktionsniveau.',
  duct: 'Ved emfysem ødelægges væggene mellem luftrummene. Åndenød kan først vise sig ved aktivitet.',
  sac: 'Efter en operation kan overfladisk respiration fremme atelektaser. Vurdér smerter og respirationsdybde.',
  alveolus:
    'Følg både SpO₂ og respirationsfrekvens. Et pulsoximeter måler ikke patientens CO₂-niveau.',
};
function airway(entry, side) {
  const first =
    entry === 'mouth'
      ? {
          ...mouth,
          note: 'Munden leder luften direkte til svælget. Her filtreres og fugtes den mindre effektivt end i næsen.',
          practice:
            'Ved vedvarende mundånding kan slimhinderne tørre ud. Vurdér behovet for mundpleje.',
        }
      : stop(
          'nose',
          'Næsehulen',
          'Cavitas nasi',
          LEARNING.nose,
          'Undersøg næsebor og huden bag ørerne for tryk ved brug af iltbrille.',
        );
  const right = side === 'right';
  return [
    face(true),
    first,
    ...AIRWAY_NODES.map((n) =>
      stop(
        n.id,
        n.id === 'mainbronchus' ? (right ? 'Højre' : 'Venstre') + ' hovedbronkie' : n.da,
        n.id === 'mainbronchus' ? 'Bronchus principalis ' + (right ? 'dexter' : 'sinister') : n.la,
        n.id === 'mainbronchus'
          ? right
            ? 'Højre hovedbronkie er bredere, kortere og mere lodret end venstre.'
            : 'Venstre hovedbronkie løber mere vandret og passerer under aortabuen.'
          : n.note.replace('; den', '. Den'),
        airwayCare[n.id],
        ['duct', 'sac', 'alveolus'].includes(n.id) ? pulmonary : [],
      ),
    ),
  ];
}

const urine = {
  glomerulus: [
    'Nyrens kapillærnøgle',
    'Glomerulus',
    'Blodtrykket driver vand og små stoffer mod filtrationsbarrieren. Blodceller og det meste protein bliver i karrene.',
    'Følg udviklingen i kreatinin og diurese. Et hurtigt fald i filtration kan først ses som aftagende urinproduktion.',
  ],
  filter: [
    'Filtrationsbarrieren',
    'Membrana filtrationis',
    'Filtratet passerer fenestreret endotel, basalmembran og filtrationsspalter mellem podocytternes fodprocesser.',
    'Albumin i urinen kan være tegn på glomerulær skade. Urinens albumin/kreatinin-ratio bruges til vurdering.',
  ],
  capsule: [
    'Bowmans kapsel',
    'Capsula glomeruli',
    'Forurinen samles i rummet mellem kapslens to blade og løber ind i nyrekanalen.',
    'Ved afløbshindring kan trykket stige helt tilbage til kapslen og hæmme filtrationen. Følg diuresen.',
  ],
  proximal: [
    'Proksimale nyrekanal',
    'Tubulus proximalis',
    'Børstesømmen giver stor overflade til genoptagelse af vand, salte, glukose og aminosyrer.',
    'Glukose i urinen kan skyldes højt blodsukker eller behandling med en SGLT2-hæmmer.',
  ],
  loop: [
    'Henles slynge',
    'Ansa nephroni',
    'Vand forlader det nedadgående ben. Det tykke opadgående ben genoptager salte og er næsten uigennemtrængeligt for vand.',
    'Loop-diuretika hæmmer saltoptaget her. Følg vægt, væskebalance og kalium.',
  ],
  distal: [
    'Distale nyrekanal',
    'Tubulus distalis',
    'Nyren finjusterer bl.a. optaget af natrium og klorid i den distale del af nyrekanalen.',
    'Thiazider virker her. Vær opmærksom på svimmelhed og lave natrium- eller kaliumværdier.',
  ],
  collecting: [
    'Samlerøret',
    'Ductus colligens',
    'Flere nefroner afleverer væske til samlerøret. ADH øger vandoptagelsen, så urinen koncentreres.',
    'Store mængder fortyndet urin kan skyldes nedsat ADH-virkning. Sammenhold tørst, diurese og natrium.',
  ],
  papilla: [
    'Nyrepapillen',
    'Papilla renalis',
    'Papilgangene tømmer den færdige urin fra nyrepyramidens spids ud i et lille nyrebæger.',
    'Blod i urinen kan stamme fra flere niveauer i urinvejene. Beskriv farve og eventuelle koagler.',
  ],
  calyx: [
    'Nyrebægeret',
    'Calix renalis minor',
    'De små nyrebægre modtager urin fra papillerne og mødes i større nyrebægre.',
    'Ved afløbshindring kan bægrene udvides. Det kan ofte ses ved ultralyd.',
  ],
  pelvis: [
    'Nyrebækkenet',
    'Pelvis renalis',
    'Her samles urinen fra nyrebægrene, før den føres ned i urinlederen.',
    'Feber, kvalme og flankesmerter kan tyde på pyelonefritis. Vurdér almentilstand og vitalparametre.',
  ],
  ureter: [
    'Urinlederen',
    'Ureter',
    'Bølger i den glatte muskulatur driver urinen fra nyrebækkenet til blæren. Slimhinden ligger i længdefolder.',
    'Ved ensidig afløbshindring kan der stadig komme urin fra den anden nyre. Spørg til smerternes udstråling.',
    ['stone'],
  ],
  bladder: [
    'Urinblæren',
    'Vesica urinaria',
    'Blærens slimhinde folder sig ud, når den fyldes. Ved vandladning trækker detrusormusklen sig sammen.',
    'Hyppige små vandladninger kan ses ved både infektion og resturin. Overvej blærescanning ved mistanke om retention.',
    ['cystitis'],
  ],
  urethra: [
    'Urinrøret',
    'Urethra',
    'Ved vandladning afspændes lukkemuskulaturen, så urinen kan passere fra blæren til kroppens overflade.',
    'Ved kateteranlæggelse er aseptisk teknik vigtig. Stop ved modstand for at undgå skade på slimhinden.',
  ],
};
const renal = renalOrder
  .slice(renalOrder.indexOf('glomerulus'))
  .flatMap((id) => (id === 'glomerulus' ? [id, 'filter'] : [id]))
  .map((id) => stop(id, ...urine[id]));

const bowel = {
  pharynx: [
    'Svælget leder føden fra mundhulen mod spiserøret. Synkning kræver samspil mellem flere muskler.',
    'Hoste eller våd stemme efter en slurk kan være tegn på dysfagi. Vurdér synkesikkerhed.',
  ],
  epiglottis: [
    'Ved synkning vipper strubelåget bagud. Sammen med larynxløft og lukning af stemmelæberne beskytter det luftvejen.',
    'Aspiration kan også være stille. Vær opmærksom på ændret vejrtrækning under måltidet.',
  ],
  oesophagus: [
    'Koordinerede muskelsammentrækninger fører føden mod mavesækken. Lukkemekanismen nederst begrænser refluks.',
    'Spørg om fast føde eller også væske sætter sig fast. Nytilkommet synkebesvær skal udredes.',
  ],
  stomach: [
    'Folderne giver plads til måltidet. Syre og pepsin starter proteinnedbrydning, mens slim og bikarbonat beskytter væggen.',
    'Spørg til tidlig mæthed, kvalme og opkast. Beskriv indholdets farve og mængde.',
    ['gastric'],
  ],
  duodenum: [
    'Bikarbonat neutraliserer surt maveindhold. Galde og bugspyt tilføres længere nede i tolvfingertarmen.',
    'Nedsat galdeafløb kan give lys afføring og mørk urin. Se også efter gulfarvning af øjnene.',
    ['duodenal'],
  ],
  jejunum: [
    'Tætte tværfolder og lange tarmtotter giver en stor flade til optagelse af næringsstoffer og vand.',
    'Ved langvarig diarré kan optaget svigte. Følg vægt, væskebalance og tegn på underernæring.',
  ],
  ileum: [
    'I sidste del af tyndtarmen optages galdesalte og B12 bundet til intrinsic factor. Folderne er lavere her.',
    'Efter resektion af terminale ileum kan der opstå B12-mangel og galdesyrediarré.',
    ['crohn'],
  ],
  caecum: [
    'Ved overgangen fra tyndtarm til tyktarm ligger blindtarmen som en lille lomme. Herfra udgår appendix.',
    'Spørg om smerter har flyttet sig fra midten af maven til nedre højre side ved mistanke om appendicitis.',
    ibd,
  ],
  ascending: [
    'Den første del af tyktarmen stiger op i højre side af bughulen. Den optager vand og salte fra det tynde tarmindhold.',
    'Ved afføring gennem en højresidig kolostomi er indholdet ofte tyndt. Vurdér huden omkring stomien.',
    ibd,
  ],
  transverse: [
    'Den tværgående del løber under mavesækken. Tarmbakterier omdanner kostfibre til bl.a. kortkædede fedtsyrer og gas.',
    'Spørg til luftafgang og smerter. Tiltagende udspiling med ophørt luftafgang kan være tegn på ileus.',
    ['uc'],
  ],
  descending: [
    'Tyktarmen løber ned i venstre side. Vandoptaget gør indholdet fastere. Halvmånefolder adskiller de små udposninger.',
    'Beskriv afføringens konsistens med Bristol-skalaen og sammenhold med patientens vanlige mønster.',
    ibd,
  ],
  sigmoid: [
    'Det S-formede afsnit leder afføring til endetarmen. Kraftige bevægelser kan flytte en større mængde ad gangen.',
    'Spørg til ændret afføringsmønster. Smerter nederst i venstre side og feber ses bl.a. ved divertikulitis.',
    ibd,
  ],
  rectum: [
    'Udspiling af endetarmen udløser afføringstrang og får den indre lukkemuskel til at slappe af.',
    'Hyppige små lækager kan forekomme ved en afføringsprop. Spørg til sidste normale afføring.',
    ibd,
  ],
  anus: [
    'En indre glat og en ydre tværstribet lukkemuskel hjælper med at holde på afføringen.',
    'Vurdér huden ved inkontinens. Spørg skånsomt til smerter og synligt blod ved afføring.',
  ],
};
const gut = [
  face(false),
  ...ROUTE.map((n) => (n.id === 'mouth' ? mouth : stop(n.id, n.danish, n.latin, ...bowel[n.id]))),
];

export function route(system, entry = 'nose', side = 'right') {
  return system === 'air' ? airway(entry, side) : { blood, gut, renal }[system];
}
// Branch selection belongs to the route, so the return direction always
// names the actual passage used. Only circulation has a closing edge.
export function exits(system, index, entry, side) {
  const stops = route(system, entry, side);
  const links = [];
  const add = (direction, i, e = entry, s = side) => {
    const target = route(system, e, s)[i];
    if (target) links.push({ direction, index: i, entry: e, side: s, target });
  };
  add(-1, index === 0 && system === 'blood' ? stops.length - 1 : index - 1);
  if (system === 'air' && index === 0) {
    add(1, 1, 'nose');
    add(1, 1, 'mouth');
  } else if (system === 'air' && stops[index].id === 'trachea') {
    add(1, index + 1, entry, 'right');
    add(1, index + 1, entry, 'left');
  } else add(1, system === 'blood' ? (index + 1) % stops.length : index + 1);
  return links;
}
