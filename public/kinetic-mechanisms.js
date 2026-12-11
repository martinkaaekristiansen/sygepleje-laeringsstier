export const GLOSSARY = {
  'Annulus fibrosus': 'Fibrøse lameller om diskussens kerne.',
  Autoimmunitet: 'Immunreaktion mod kroppens egne strukturer.',
  'Cauda equina': 'Lumbale og sakrale nerverødder under rygmarvens afslutning.',
  Chondrocyt: 'Bruskcelle, der vedligeholder bruskmatrix.',
  Cytokin: 'Signalstof, der blandt andet kan regulere inflammation.',
  Dermatom: 'Hudområde overvejende forsynet af et spinalt segment. Naboområder overlapper.',
  DXA: 'Røntgenmetode til estimation af arealbaseret knoglemineraltæthed.',
  Knogleremodellering: 'Løbende resorption og dannelse af knogle.',
  Myotom: 'En muskelgruppe eller bevægelse med væsentligt bidrag fra et spinalt segment.',
  Nerverod: 'Fibre, der løber til eller fra et rygmarvssegment.',
  Nociception: 'Neural registrering og behandling af potentielt vævsskadende stimuli.',
  'Nucleus pulposus': 'Vandrig central kerne i en intervertebral diskus.',
  Osteoblast: 'Knoglecelle, der danner osteoid og bidrager til mineralisering.',
  Osteocyt: 'Celle indlejret i matrix, der registrerer og videreformidler mekaniske signaler.',
  Osteofyt: 'Knogleudvækst ved randen af et led.',
  Osteoklast: 'Specialiseret celle, der resorberer knogle.',
  Pannus: 'Fortykket, invasivt synovialvæv ved vedvarende ledinflammation.',
  Proteoglykan: 'Matrixmolekyle, der blandt andet binder vand i brusk.',
  Sensibilisering: 'Øget respons i perifere nociceptorer eller centrale nociceptive neuroner.',
  'Subkondral knogle': 'Knogle umiddelbart under ledbrusken.',
  Synovitis: 'Inflammation i en synovialmembran.',
  Trabekel: 'Tynd bærende knoglestruktur, der indgår i det tredimensionelle net.',
};

export const MECHANISMS = {
  smerte: [
    [
      'Transduktion',
      'Mekanisk, termisk eller kemisk påvirkning aktiverer nociceptorer. Inflammatoriske mediatorer kan sænke tærsklen perifert.',
    ],
    [
      'Transmission',
      'Aδ-fibre leder typisk hurtigere signaler end umyeliniserede C-fibre. Signaler går til rygmarvens baghorn og videre blandt andet via anterolaterale baner mod hjernen.',
    ],
    [
      'Modulation',
      'Signaler kan forstærkes eller dæmpes i baghornet og via descenderende baner. Ved central sensibilisering kan CNS reagere stærkere på input.',
    ],
    [
      'Perception',
      'Smerte opleves gennem integration af nerveaktivitet, følelser, erfaring og kontekst. Tryghed, søvn, tilpasset aktivitet og medicin kan påvirke oplevelsen.',
    ],
  ],
  knoglemedicin: [
    [
      'Paracetamol',
      'Kan lindre smerte og dæmpe feber. Mekanismen er kompleks og ikke fuldt afklaret. Vurder effekt mod smerte i funktion.',
    ],
    [
      'Opioidreceptor',
      'Receptoraktivering dæmper neural signalering og påvirker blandt andet vågenhed og respiration. Følg effekt og bivirkninger ved ordineret behandling.',
    ],
    [
      'Tarm og laksantia',
      'Opioider kan nedsætte motilitet. Osmotiske midler holder vand i tarmlumen; stimulerende midler fremmer peristaltik. Følg lokal ordination og symptomer.',
    ],
    [
      'Knogleresorption',
      'Bisfosfonater hæmmer osteoklastrelateret resorption. Tilstrækkeligt calcium og D-vitamin kan indgå efter individuel vurdering.',
    ],
  ],
  nsaid: [
    ['Arachidonsyre', 'Ved vævsreaktion frigives arachidonsyre fra membranlipider.'],
    [
      'Cyclooxygenase',
      'COX-enzymer bidrager til dannelsen af prostaglandiner. NSAID hæmmer COX og kan dæmpe inflammatorisk sensibilisering.',
    ],
    [
      'Effekt og risiko',
      'Prostaglandiner bidrager også til maveslimhindens beskyttelse og nyregennemblødning. Systemiske NSAID kan give blødning, nyrepåvirkning og kardiovaskulær risiko.',
    ],
    [
      'Optagelse og valg',
      'Lokal og peroral indgift giver forskellig systemisk eksponering. Afklar medicinliste, komorbiditet og interaktioner. Acetylsalicylsyre hæmmer COX irreversibelt i trombocytter og kan øge blødningsrisiko.',
    ],
  ],
  ramedicin: [
    [
      'NSAID',
      'Kan dæmpe smerte og inflammation. Sygdomsmodificerende behandling har et særskilt mål om kontrol af sygdomsaktivitet.',
    ],
    [
      'Glukokortikoid',
      'Kan dæmpe inflammation hurtigt. Varighed og bivirkninger vurderes; længere brug kan blandt andet påvirke knogler og øge infektionsrisiko.',
    ],
    [
      'Methotrexat',
      'Et sygdomsmodificerende lægemiddel. Ved leddegigt gives det normalt ugentligt. Sikker opfølgning omfatter ordination, blodprøver og klinisk observation.',
    ],
    [
      'Biologisk DMARD',
      'Kan hæmme et mål i immunreaktionen, for eksempel TNF. Specialistbehandling og opfølgning afhænger af effekt og risiko.',
    ],
  ],
  rygmedicin: [
    [
      'Smertekomponenter',
      'Radikulære og lokale nociceptive symptomer kan optræde samtidig og reagere forskelligt.',
    ],
    [
      'Paracetamol og NSAID',
      'Paracetamol har begrænset dokumentation som eneste middel ved lændesmerte. Ved overvejelse af NSAID vurderes effekt og gastrointestinale, renale og kardiovaskulære risici.',
    ],
    [
      'Opioid og gabapentinoid',
      'Sedation og andre skadevirkninger indgår i vurdering. Gabapentinoider anbefales ikke som rutine ved iskias. Opioider bruges ikke rutinemæssigt, særligt ved vedvarende forløb.',
    ],
    [
      'Pleje og funktion',
      'Aftal aktivitet og gode hvilestillinger efter præference. Genbesøg søvn, gang og neurologisk udvikling. Nye faresignaler kræver klinisk vurdering uanset smertelindring.',
    ],
  ],
};
