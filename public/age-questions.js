import { question as q } from './kinetic-course-model.js';

export const questions = [
  q(
    'former',
    'demens',
    'En patient med demens har tydelige synshallucinationer, svingende opmærksomhed og stive bevægelser. Hvilken demensform passer bedst med kombinationen?',
    1,
    [
      [
        'Vaskulær demens',
        'Stivhed og opmærksomhedsbesvær kan forekomme ved karskader, men synshallucinationer og store udsving passer bedre med Lewy body-demens.',
      ],
      [
        'Lewy body-demens',
        'Svingende opmærksomhed, tydelige synshallucinationer og stivhed kan optræde sammen ved Lewy body-demens.',
      ],
      [
        'Alzheimers sygdom',
        'Alzheimers påvirker ofte evnen til at danne nye minder tidligt. Mønstret her peger tydeligere mod Lewy body-demens.',
      ],
      [
        'Frontotemporal demens',
        'Tidlige ændringer i sprog eller adfærd er typiske. Kombinationen i spørgsmålet peger i en anden retning.',
      ],
    ],
  ),
  q(
    'incidens',
    'demens',
    'Hvad beskriver de ca. 10.960 nye registrerede tilfælde af demens blandt personer på 65 år eller derover i Danmark i 2025?',
    2,
    [
      [
        'Prævalens ved årets slutning',
        'Prævalens omfatter også personer, der allerede levede med demens ved årets start.',
      ],
      [
        'Nye tilfælde af Alzheimers sygdom',
        'Opgørelsen samler demensformer. Den angiver derfor ikke et antal for Alzheimers alene.',
      ],
      [
        'Incidens af registreret demens',
        'Incidens handler om nye tilfælde i en periode. Her er perioden 2025, og tallet gælder registreringer.',
      ],
      [
        'Antal personer, der døde med demens',
        'Opgørelsen tæller nye tilfælde. Dødelighed kræver oplysninger om dødsfald.',
      ],
    ],
  ),
  q(
    'praevalens',
    'demens',
    'Hvad betyder det, at 45.090 personer på 65 år eller derover var registreret med demens den 1. januar 2026?',
    0,
    [
      [
        'Det er den registrerede prævalens i aldersgruppen på datoen.',
        'Tallet er et øjebliksbillede af mennesker med registreret demens. Personer uden registrering indgår ikke.',
      ],
      [
        'Det er antallet, som fik demens i løbet af 2026.',
        'Nye tilfælde i årets løb ville være incidens. Her gælder tallet én dato.',
      ],
      [
        'Det er det anslåede samlede antal, inklusive personer uden registrering.',
        'Opgørelsen bruger registre. Beregning af det reelle antal kræver et særskilt estimat.',
      ],
      [
        'Det er antallet af personer med Alzheimers sygdom.',
        'Tallet omfatter demens generelt. Alzheimers er én af flere mulige sygdomme bag demens.',
      ],
    ],
  ),
  q(
    'risiko',
    'demens',
    'En person med mange års forhøjet blodtryk får demens. Hvad kan du fagligt slutte af de to oplysninger?',
    3,
    [
      [
        'Blodtrykket forklarer, hvilken demensform personen har.',
        'Forhøjet blodtryk kan øge risikoen for karskader. Demensformen kræver en samlet klinisk vurdering.',
      ],
      [
        'Blodtrykket forklarer personens demens med sikkerhed.',
        'En risikofaktor ændrer sandsynligheden. Den fastslår ikke årsagen hos den enkelte.',
      ],
      [
        'Blodtrykket er kun relevant efter en større blodprop.',
        'Vedvarende højt tryk kan også skade små kar. En stor blodprop er derfor ikke en forudsætning.',
      ],
      [
        'Blodtrykket er en risikofaktor, og flere forklaringer kan være relevante.',
        'Forhøjet tryk kan skade blodkar, og flere processer kan bidrage samtidig.',
      ],
    ],
  ),
  q(
    'hippocampus',
    'symptomer',
    'Hvilket netværk er særlig relevant, hvis en person flere gange spørger til en samtale, der lige har fundet sted?',
    2,
    [
      [
        'Synsnetværk i baghovedet',
        'Synsområder hjælper med at bearbejde det, vi ser. Her handler det om at fastholde indholdet af en nylig samtale.',
      ],
      [
        'Netværk for planlægning af indlærte bevægelser',
        'De kan være relevante ved fx problemer med tandbørstning. Eksemplet peger på hukommelse.',
      ],
      [
        'Hippocampus og netværk for nye minder',
        'Hippocampus samarbejder med andre områder om at danne nye minder. Spørg, hvordan patienten bedst kan støttes i at modtage information.',
      ],
      [
        'Netværk for forståelse af ord',
        'Sprogforståelse kan være relevant, hvis personen ikke forstår beskeden. I eksemplet er det den nylige samtale, der glemmes.',
      ],
    ],
  ),
  q(
    'afasi',
    'symptomer',
    'En patient ved, hvad en kop bruges til, men kan ikke finde ordet og har også svært ved at forstå spørgsmål. Hvilket begreb passer bedst?',
    1,
    [
      [
        'Agnosi',
        'Ved agnosi er genkendelsen påvirket. Her genkender patienten koppen og dens funktion.',
      ],
      [
        'Afasi',
        'Afasi kan påvirke både evnen til at finde ord og til at forstå sprog. Korte sætninger og tid kan støtte samtalen.',
      ],
      [
        'Apraksi',
        'Apraksi gør det svært at udføre velkendte handlinger. Her er det sproget, der volder besvær.',
      ],
      [
        'Desorientering',
        'Desorientering handler fx om vanskeligheder med sted og tid. Situationen beskriver problemer med ord og forståelse.',
      ],
    ],
  ),
  q(
    'apraksi',
    'symptomer',
    'En patient genkender en tandbørste og har kraft i hånden, men har svært ved at udføre de velkendte børstebevægelser. Hvad peger det mest på?',
    3,
    [
      [
        'Agnosi',
        'Patienten genkender tandbørsten. Ved agnosi er det genkendelsen af genstanden, der er påvirket.',
      ],
      ['Afasi', 'Afasi påvirker sproget. Beskrivelsen handler om at udføre en indlært bevægelse.'],
      [
        'Nedsat muskelkraft',
        'Patienten har bevaret kraft. Se på evnen til at omsætte det kendte redskab til en handling.',
      ],
      [
        'Apraksi',
        'Apraksi gør en indlært handling vanskelig trods bevaret kraft. En demonstration af første trin kan være relevant at prøve.',
      ],
    ],
  ),
  q(
    'agnosi',
    'symptomer',
    'En patient ser en kop, men genkender den først, da vedkommende får den i hånden. Hvilken funktion bør du undersøge nærmere?',
    0,
    [
      [
        'Visuel genkendelse',
        'Agnosi vedrører genkendelse. At kunne genkende koppen ved berøring giver et spor om, hvordan du kan støtte patienten.',
      ],
      [
        'Planlægning af bevægelser',
        'Patienten har svært ved at genkende koppen med synet. Det siger endnu intet om evnen til at føre den til munden.',
      ],
      [
        'Evnen til at forstå ord',
        'Eksemplet sammenligner syn og berøring. Sprogforståelse kræver en selvstændig observation.',
      ],
      [
        'Evnen til at danne nye minder',
        'Koppen er en kendt genstand. Her skifter genkendelsen med sanseindtrykket.',
      ],
    ],
  ),
  q(
    'eksekutiv',
    'symptomer',
    'En patient kan udføre delhandlingerne ved et måltid, men mister overblikket, når flere ting foregår på én gang. Hvad er mest relevant at undersøge?',
    2,
    [
      [
        'Om patienten kan genkende tallerkenen',
        'Genkendelse kan være relevant, men den beskrevne vanskelighed opstår især, når flere indtryk konkurrerer.',
      ],
      [
        'Om patienten har kraft til at holde skeen',
        'Kraft kan undersøges ved ændret funktion. Her kan patienten allerede udføre hver delhandling.',
      ],
      [
        'Om mindre støj og ét trin ad gangen hjælper',
        'Opmærksomhed og planlægning er eksekutive funktioner. En enkel ramme kan gøre det lettere at bruge de færdigheder, patienten stadig har.',
      ],
      [
        'Om patienten kan gentage måltidets navn',
        'Det undersøger blandt andet sprog og hukommelse. Det afklarer ikke, om situationen bliver mere overskuelig med færre indtryk.',
      ],
    ],
  ),
  q(
    'atrofi',
    'hjernen',
    'Hvorfor kan hjernens væskefyldte ventrikler være større ved mere omfattende Alzheimers?',
    1,
    [
      [
        'De forstørres, fordi hjernebarken vokser.',
        'Barken kan blive tyndere ved sygdommen. Ventriklerne kan fylde mere, når vævet omkring dem svinder.',
      ],
      [
        'De får mere plads, når vævet omkring dem svinder.',
        'Tab af væv kaldes atrofi. Der kan også ses bredere furer. Fund viser vævstab og afgør ikke alene, hvordan patienten fungerer.',
      ],
      [
        'De udvider sig, fordi hippocampus er blevet tykkere.',
        'Hippocampus kan blive mindre ved Alzheimers. Det er en del af det mulige vævstab.',
      ],
      [
        'Synapsernes signalstoffer ophobes og fylder ventriklerne.',
        'Signalstoffer frigives ved synapserne. Ventriklernes størrelse i modellen hænger sammen med vævstab.',
      ],
    ],
  ),
  q(
    'amyloid',
    'hjernen',
    'Hvor ses beta-amyloidplaques ved Alzheimers, og hvordan kan de hænge sammen med svækket kommunikation?',
    0,
    [
      [
        'Mellem nervecellerne. Ophobning kan bidrage til svækket synapsefunktion.',
        'Ophobning uden for cellerne er en del af sygdomsprocessen og kan forstyrre synapsernes funktion.',
      ],
      [
        'Inde i nervecellerne, omkring nogle af deres transportveje.',
        'Den beskrivelse passer bedre til tau-forandringer. Amyloidplaques ligger uden for cellerne.',
      ],
      [
        'På modtagerens receptorer, hvor plaques stopper alle signaler.',
        'Signalproblemerne ved Alzheimers er sammensatte. Plaques virker ikke som låg over alle receptorer.',
      ],
      [
        'I mikroglia, hvor plaques dannes, når immuncellerne rydder op.',
        'Mikroglia kan reagere på ophobninger. Plaques beskriver ophobninger af beta-amyloid uden for nervecellerne.',
      ],
    ],
  ),
  q(
    'tau',
    'hjernen',
    'Hvad kan der ske med nervecellens transport, når tau ændrer sig ved Alzheimers?',
    3,
    [
      [
        'Modtagerens receptorer nedbryder tau i synapsespalten.',
        'Tau har sin centrale rolle inde i cellen. Receptorer i synapsen tager imod signalstoffer.',
      ],
      [
        'Cellemembranen bliver mere stabil, så transporten øges.',
        'Tau støtter små rør inde i cellen. Sygdomsrelaterede forandringer i tau kan svække transporten.',
      ],
      [
        'Mikroglia overtager transporten i nervecellen.',
        'Mikroglia kan fx rydde op mellem cellerne. De kan ikke erstatte transporten langs mikrotubuli.',
      ],
      [
        'Mikrotubuli mister støtte, og transporten kan blive dårligere.',
        'Tau hjælper normalt med at stabilisere mikrotubuli. Ved sygdom kan tau samle sig og cellens forsyning blive dårligere.',
      ],
    ],
  ),
  q('mikroglia', 'hjernen', 'Hvordan kan mikroglia påvirke nerveceller ved Alzheimers?', 1, [
    [
      'De hjælper kun, fordi de rydder affald væk.',
      'Oprydning kan være beskyttende. Vedvarende aktivering kan samtidig bidrage til vævsskade.',
    ],
    [
      'De kan både rydde op og bidrage til en skadelig betændelsesreaktion.',
      'Mikroglia er immunceller i hjernen. Deres virkning afhænger blandt andet af, hvor længe og hvordan de er aktive.',
    ],
    [
      'De skader altid nerveceller, når de bliver aktive.',
      'Deres funktion kan også beskytte vævet, fx når de fjerner rester.',
    ],
    [
      'De erstatter tabte synapser ved at føre nervesignaler videre.',
      'Mikroglia er immunceller. Signaloverførsel kræver funktionelle forbindelser mellem nerveceller.',
    ],
  ]),
  q('synapsetab', 'hjernen', 'Hvordan kan tab af synapser påvirke hjernefunktioner?', 2, [
    [
      'Hver tabt synapse svarer til tabet af én bestemt færdighed.',
      'En færdighed afhænger typisk af flere områder og mange synapser. Virkningen afhænger af netværket.',
    ],
    [
      'Forandringen har først betydning, når alle celler i området dør.',
      'En celle kan miste vigtige forbindelser, før den dør. Det kan allerede svække netværkets funktion.',
    ],
    [
      'Netværket får færre forbindelser til at overføre signaler.',
      'Når flere forbindelser går tabt, kan områderne have sværere ved at arbejde sammen, fx om at danne nye minder.',
    ],
    [
      'Tab af forbindelser forbedrer altid hjernens signaler, fordi støjen falder.',
      'I sygdomsmodellen går funktionelle signalveje tabt. Færre forbindelser kan derfor svække kommunikationen.',
    ],
  ]),
  q(
    'celle-hjerne',
    'hjernen',
    'Hvilken kæde forklarer bedst, hvordan en cellulær ændring kan få betydning for en patients hverdag?',
    0,
    [
      [
        'Skadede synapser → dårligere samarbejde i netværk → mulig svækkelse af hukommelsen.',
        'Denne kæde forbinder cellen, hjernefunktionen og en mulig hverdagsvanskelighed. Den konkrete betydning skal observeres hos patienten.',
      ],
      [
        'Ventriklerne udvides → acetylkolinesterase dannes → alle minder forsvinder.',
        'Acetylkolinesterase har en normal funktion i synapsen. Ventrikelstørrelse forklarer ikke direkte et fuldstændigt hukommelsestab.',
      ],
      [
        'Mikroglia rydder op → patienten udvikler altid afasi.',
        'Mikrogliareaktioner indgår i sygdommen. Et bestemt symptom afhænger også af, hvilke netværk der er påvirket.',
      ],
      [
        'Tau ændres → muskelkraften forsvinder straks → patienten får apraksi.',
        'Tau kan påvirke transport inde i cellen over tid. Ved apraksi kan muskelkraften være bevaret.',
      ],
    ],
  ),
  q('donepezil', 'medicin', 'Hvordan ændrer donepezil signalet fra acetylkolin?', 1, [
    [
      'Det frigiver acetylkolin fra nerveenden ved hvert elektrisk signal.',
      'Frigivelsen udløses af signalet i nerveenden. Lægemidlet virker hovedsageligt på nedbrydningen bagefter.',
    ],
    [
      'Det hæmmer det enzym, der nedbryder acetylkolin.',
      'Når acetylkolinesterase hæmmes, kan signalstoffet være tilgængeligt længere og virke på receptorerne.',
    ],
    [
      'Det binder i stedet for acetylkolin og virker som signalstof.',
      'Acetylkolin aktiverer receptoren. Donepezil hæmmer enzymet, som nedbryder acetylkolin.',
    ],
    [
      'Det øger antallet af raske nerveceller.',
      'Lægemidlet virker på kommunikationen mellem tilbageværende celler. Døde nerveceller gendannes ikke.',
    ],
  ]),
  q('synapse', 'medicin', 'Hvilken rækkefølge passer bedst i den kolinerge synapse?', 3, [
    [
      'Receptor aktiveres → elektrisk signal når nerveenden → acetylkolin frigives.',
      'I modellen kommer signalet først til den afsendende celle, og derefter kan acetylkolin aktivere modtagerens receptor.',
    ],
    [
      'Enzymet frigiver acetylkolin → acetylkolin binder til receptor → signalet når nerveenden.',
      'Acetylkolinesterase nedbryder signalstoffet. Frigivelsen udløses af et elektrisk signal i nerveenden.',
    ],
    [
      'Acetylkolin nedbrydes → nerveenden frigiver det → det binder til receptor.',
      'Enzymet virker på signalstoffet, efter at det er frigivet i spalten.',
    ],
    [
      'Elektrisk signal når nerveenden → acetylkolin frigives → receptorer aktiveres.',
      'Det elektriske signal udløser frigivelse. Acetylkolin kan derefter bevæge sig gennem spalten og binde til receptorer.',
    ],
  ]),
  q(
    'bivirkning',
    'medicin',
    'En patient har kvalme og bliver svimmel efter opstart med donepezil. Hvad er en fagligt relevant første vurdering, når patienten sidder sikkert?',
    2,
    [
      [
        'Afgør, at symptomerne kommer fra medicinen ud fra tidspunktet.',
        'Tidspunktet er et spor. Væskemangel, anden medicin og sygdom kan også give svimmelhed.',
      ],
      [
        'Spørg kun til søvnen, fordi donepezil især virker i hjernen.',
        'Lægemidlet kan påvirke søvnen, og acetylkolin har også betydning i hjerte og mave-tarm-kanal.',
      ],
      [
        'Undersøg blandt andet puls, blodtryk, mad og væske og del fundene med den ansvarlige kliniker.',
        'Langsom puls og mavegener kan forekomme, og andre forklaringer er mulige. Sammenhold observationerne med symptomer og medicin.',
      ],
      [
        'Prioritér at afprøve gangfunktionen, før du måler puls.',
        'Gangfunktion er relevant, men ved aktuel svimmelhed kommer sikkerhed og vurdering i ro først.',
      ],
    ],
  ),
  q(
    'aspiration',
    'komplikationer',
    'En patient med synkebesvær får våd stemme efter en tår, men hoster ikke. Hvad kan du slutte?',
    0,
    [
      [
        'Aspiration kan forekomme uden hoste, og synkningen bør vurderes nærmere.',
        'Manglende hoste udelukker ikke, at væske kan være kommet ned i luftvejen. Den ændrede stemme giver anledning til en nærmere vurdering.',
      ],
      [
        'Fravær af hoste viser, at væsken har passeret sikkert.',
        'Patienten kan have nedsat følsomhed og hostereaktion. Se også efter andre ændringer under måltidet.',
      ],
      [
        'Den våde stemme viser med sikkerhed, at der er lungebetændelse.',
        'En våd stemme er en observation ved synkning. Den stiller ikke diagnosen lungebetændelse.',
      ],
      [
        'Problemet sidder nødvendigvis i spiserøret.',
        'Ændret stemme kan give grund til at undersøge passagen i svælget og beskyttelsen af luftvejene.',
      ],
    ],
  ),
  q(
    'komplikation',
    'komplikationer',
    'Hvordan kan Alzheimers hænge sammen med en lungebetændelse i et fremskredent sygdomsforløb?',
    2,
    [
      [
        'Lungebetændelse skyldes, at beta-amyloid transporteres ind i lungerne.',
        'Den relevante kæde går fx via påvirket synkning og materiale i luftvejen.',
      ],
      [
        'Aspiration opstår kun, hvis patienten først har lungebetændelse.',
        'Aspiration kan komme før en infektion og kan bidrage til, at den opstår.',
      ],
      [
        'Svækket synkning kan medføre aspiration, der kan føre til lungebetændelse.',
        'Alzheimers kan være bagvedliggende årsag, og infektionen kan i nogle forløb være den umiddelbare dødsårsag.',
      ],
      [
        'En lungebetændelse viser, at Alzheimers ikke har haft betydning for forløbet.',
        'Flere sygdomme kan være årsager i samme forløb. Undersøg blandt andet synkning, mobilitet og generel funktion.',
      ],
    ],
  ),
  q(
    'foc',
    'sygepleje',
    'Hvilken tilgang viser bedst integration af pleje ved et måltid ifølge Fundamentals of Care?',
    3,
    [
      [
        'Mål kun kostindtaget, så den fysiske indsats kan planlægges først.',
        'Indtaget er vigtigt. Patientens tryghed, ønsker og relationen kan også påvirke, om måltidet lykkes.',
      ],
      [
        'Spørg kun, hvad patienten helst vil spise.',
        'Patientens perspektiv er vigtigt. Det kan inddrages samtidig med vurdering af synkning, ernæring og støttebehov.',
      ],
      [
        'Lav identiske rammer for alle patienter med samme diagnose.',
        'Behov og ressourcer varierer. Rammerne må tilpasses patienten og situationen.',
      ],
      [
        'Kombinér vurdering af synkning og ernæring med patientens ønsker, tryghed og passende støtte.',
        'Fysiske og psykosociale behov hænger sammen. Måden sygeplejersken samarbejder med patienten på, påvirker plejen.',
      ],
    ],
  ),
  q(
    'observation',
    'sygepleje',
    'Hvilken formulering dokumenterer en observation frem for en antagelse om årsagen?',
    1,
    [
      [
        'Patienten spiser lidt, fordi vedkommende ikke genkender maden.',
        'Manglende genkendelse er en mulig forklaring. Dokumentér først det, du så, og undersøg antagelsen.',
      ],
      [
        'Patienten spiste to skefulde og lagde skeen fra sig.',
        'Det kan observeres direkte. Spørg derefter til patientens oplevelse og vurdér mulige forklaringer.',
      ],
      [
        'Patientens sygdom er årsag til den nedsatte appetit.',
        'Årsagen er en faglig vurdering, der kræver flere oplysninger.',
      ],
      [
        'Patienten har ikke lyst til at spise, fordi der er for meget støj.',
        'Støj kan være relevant. Adskil den konkrete observation fra din fortolkning af lyst og årsag.',
      ],
    ],
  ),
  q(
    'pleje',
    'sygepleje',
    'En patient trækker armen til sig, da du vil hjælpe med at vaske den. Hvad er mest hensigtsmæssigt lige nu?',
    0,
    [
      [
        'Hold pause, spørg om ubehag, og giv plads til patientens valg.',
        'Du respekterer patientens signal og kan undersøge både smerter, tryghed og ønsker, før I aftaler næste skridt.',
      ],
      [
        'Forklar alle trin i plejen og fortsæt, mens du taler.',
        'Forklaring kan støtte genkendelse. Når patienten trækker sig, bør du standse og undersøge, hvad der ligger bag.',
      ],
      [
        'Skift til en anden hjælper, mens plejen fortsætter.',
        'En kendt hjælper kan være en støtte, men afklar først patientens ubehag og ønsker.',
      ],
      [
        'Antag, at patienten har glemt formålet, og gentag instruktionen.',
        'Hukommelse er én mulig forklaring. Smerte og andre årsager bør også undersøges.',
      ],
    ],
  ),
  q(
    'evaluering',
    'sygepleje',
    'Efter at du har dæmpet støjen, kommer patienten selv i gang med måltidet, men spiser stadig kun lidt. Hvad gør du nu?',
    2,
    [
      [
        'Markér alle mål for måltidet som nået.',
        'Patienten kommer selv i gang, men indtaget er stadig lavt. Vurdér de to effekter hver for sig.',
      ],
      [
        'Gå tilbage til de tidligere omgivelser, fordi maden ikke blev spist.',
        'Den roligere ramme hjalp patienten med at begynde. Bevar det, der virker, hvis patienten trives med det.',
      ],
      [
        'Anerkend effekten på deltagelse, og undersøg andre årsager til det lille indtag.',
        'Evaluering viser, hvad der lykkedes, og hvor indsatsen skal justeres. Spørg patienten, og overvej fx træthed og mundgener.',
      ],
      [
        'Gør næste måltid ens for alle med Alzheimers, så effekten kan måles.',
        'Klinisk evaluering handler her om den enkelte patients mål, ønsker og respons.',
      ],
    ],
  ),
  q(
    'samarbejde',
    'sygepleje',
    'En patient med demens har gentagne tegn på synkebesvær og spiser mindre. Hvad understøtter bedst en fælles klinisk beslutning?',
    1,
    [
      [
        'Vælg en fast konsistens for alle måltider ud fra diagnosen.',
        'Konsistens bør tilpasses efter individuel vurdering. En demensdiagnose afgør ikke, hvad patienten kan synke sikkert.',
      ],
      [
        'Del konkrete observationer, inddrag patienten, og aftal vurdering og opfølgning med relevante fagpersoner.',
        'Observationer og patientens perspektiv giver et fælles grundlag for vurdering af synkning og ernæring. Aftal, hvem der følger op.',
      ],
      [
        'Afvent, om patienten på et senere tidspunkt fortæller om synkeproblemer.',
        'Hensynet til patientens perspektiv går sammen med at reagere på gentagne tegn på risiko og faldende indtag.',
      ],
      [
        'Dokumentér, at symptomerne alene skyldes Alzheimers.',
        'Flere forhold kan påvirke synkningen. Del dine observationer og hold vurderingen åben.',
      ],
    ],
  ),
];
