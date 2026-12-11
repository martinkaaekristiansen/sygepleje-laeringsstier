export const GLOSSARY = {
  'Annulus fibrosus': 'Den stærke ring af fibre rundt om diskussens bløde kerne.',
  Autoimmunitet: 'Immunforsvaret reagerer mod kroppens eget væv.',
  'Cauda equina': 'Bundtet af nerverødder under det sted, hvor rygmarven slutter.',
  Chondrocyt: 'En celle, der vedligeholder vævet i ledbrusken.',
  Cytokin:
    'Et signalstof, celler bruger til at påvirke hinanden. Nogle cytokiner holder en betændelsesreaktion i gang.',
  Dermatom:
    'Et område af huden, som især får sine signaler gennem én nerverod. Områderne overlapper.',
  DXA: 'En røntgenundersøgelse, der måler knoglens tæthed i et todimensionelt billede.',
  Knogleremodellering: 'Knoglen fornyr sig ved at bryde gammelt væv ned og bygge nyt væv op.',
  Knogleresorption: 'Celler bryder gammelt knoglevæv ned. Det gør plads til nyt væv.',
  Myotom: 'En muskelgruppe eller bevægelse, som især får signaler gennem en bestemt nerverod.',
  Nerverod: 'Et bundt nervefibre, der løber til eller fra et afsnit af rygmarven.',
  Nociception: 'Nervesystemet registrerer og bearbejder signaler om mulig skade på væv.',
  'Nucleus pulposus': 'Den bløde, vandrige kerne inde i diskus mellem to ryghvirvler.',
  Osteoblast: 'En celle, der bygger nyt knoglevæv op.',
  Osteocyt:
    'En celle inde i knoglen, der registrerer belastning og sender signaler til andre celler.',
  Osteofyt: 'En lille knogleudvækst ved kanten af et led.',
  Osteoklast: 'En celle, der bryder gammelt knoglevæv ned.',
  Pannus: 'Fortykket ledhinde, der kan brede sig langs kanten af leddet ved vedvarende betændelse.',
  Proteoglykan:
    'Et molekyle, der blandt andet binder vand i ledbrusk og hjælper vævet med at modstå tryk.',
  Sensibilisering:
    'Nervesystemet reagerer kraftigere på samme påvirkning. Det kan ske i en nerveende eller i centralnervesystemet.',
  'Subkondral knogle': 'Knoglen lige under ledbrusken.',
  Synovitis: 'Betændelse i hinden på indersiden af leddet.',
  Trabekel: 'En lille knoglebjælke, der hænger sammen med andre bjælker i et tredimensionalt net.',
};

export const MECHANISMS = {
  smerte: [
    [
      'Nerveenden reagerer',
      'Tryk, varme eller stoffer fra skadet væv kan få en fri nerveende til at reagere. Det kaldes transduktion. Stoffer fra en betændelsesreaktion kan gøre nerveenden mere følsom.',
    ],
    [
      'Signalet løber videre',
      'Signaler løber mod rygmarvens baghorn og videre op mod hjernen. Aδ-fibre leder typisk hurtigere end C-fibre. Bevægelsen af et nervesignal kaldes transmission.',
    ],
    [
      'Signalet ændres',
      'I rygmarven kan signalet blive dæmpet eller forstærket. Det kaldes modulation. Hjernen kan også sende signaler nedad og påvirke det, der sendes videre.',
    ],
    [
      'Smerten opleves',
      'Hjernen bearbejder signalet sammen med blandt andet følelser, erfaring og tryghed. Det påvirker, hvordan smerte føles. Søvn, aktivitet og medicin kan også spille ind.',
    ],
  ],
  knoglemedicin: [
    [
      'Paracetamol',
      'Paracetamol kan lindre smerter og sænke feber. Stoffet kan virke på flere måder, som endnu ikke er fuldt klarlagt. Undersøg, om patienten bevæger sig lettere efter den ordinerede medicin.',
    ],
    [
      'Opioider og nerver',
      'Opioider binder til receptorer og dæmper signaler i nervesystemet. Se efter, om patienten har mindre ondt. Følg også vågenhed og vejrtrækning.',
    ],
    [
      'Tarm og laksantia',
      'Opioider kan gøre tarmen langsom. Nogle afføringsmidler holder vand i tarmen, andre sætter gang i tarmens bevægelser. Følg symptomer og ordination.',
    ],
    [
      'Beskyttelse af knoglen',
      'Bisfosfonater bremser de celler, der bryder knogle ned. De hedder osteoklaster. Calcium og D-vitamin kan indgå efter en konkret vurdering.',
    ],
  ],
  nsaid: [
    [
      'Fra fedt i cellemembranen',
      'Ved en reaktion i vævet kan fedtstoffet arachidonsyre blive frigivet fra cellemembranen.',
    ],
    [
      'Enzymet COX',
      'Enzymet cyclooxygenase (COX) hjælper med at danne signalstoffer kaldet prostaglandiner. NSAID bremser enzymet. Det kan mindske smerte og betændelse.',
    ],
    [
      'Virkning og risiko',
      'Prostaglandiner beskytter også maven og hjælper med at holde blodforsyningen til nyrerne. NSAID kan øge risikoen for blødning, nyreproblemer og hjerte-kar-problemer.',
    ],
    [
      'Medicin på huden eller gennem munden',
      'Medicin på huden og tabletter optages forskelligt. Afklar anden medicin, andre sygdomme og risiko for bivirkninger. Acetylsalicylsyre bremser COX i blodplader varigt og kan øge blødningsrisikoen.',
    ],
  ],
  ramedicin: [
    [
      'NSAID mod symptomer',
      'NSAID kan dæmpe smerte og betændelse. Medicin, der dæmper leddegigtens aktivitet, har et andet mål.',
    ],
    [
      'Hurtigere dæmpning',
      'Glukokortikoider kan dæmpe betændelse hurtigt. Længere brug kan blandt andet svække knogler og øge risikoen for infektion. Følg plan og bivirkninger.',
    ],
    [
      'Methotrexat',
      'Methotrexat dæmper sygdommens aktivitet. Ved leddegigt gives det normalt en gang om ugen. Kontrollér ordination, blodprøver og ændringer hos patienten.',
    ],
    [
      'Målrettet behandling',
      'Et biologisk middel kan dæmpe et bestemt signal i immunforsvaret. Et eksempel er TNF. Specialafdelingen følger virkning og risiko.',
    ],
  ],
  rygmedicin: [
    [
      'Smerte fra ryg og ben',
      'Smerte fra lændens væv og jag langs en nerve kan findes hos samme patient. De kan reagere forskelligt.',
    ],
    [
      'Paracetamol og NSAID',
      'Der er begrænset dokumentation for paracetamol alene mod lændesmerte. Ved NSAID skal behandleren vurdere mave, nyrer, kredsløb og anden medicin.',
    ],
    [
      'Opioid og gabapentinoid',
      'Hold øje med sløvhed og andre bivirkninger. Gabapentinoider anbefales ikke som rutine ved iskias. Opioider bruges heller ikke rutinemæssigt, særligt ved længerevarende gener.',
    ],
    [
      'Søvn, gang og nye tegn',
      'Aftal ro og bevægelse efter behov. Følg søvn, gang, følesans og kraft. Nye faresignaler kræver lægelig vurdering, selv om medicin lindrer smerten.',
    ],
  ],
};
