// Authored fictional training cases. Answers are local grading data, not a secure examination.
export const medicationBank = {
  id: 'medicinregning',
  version: 1,
  categories: [
    {
      id: 'solids',
      label: 'Faste lægemidler',
    },
    {
      id: 'liquids',
      label: 'Flydende lægemidler',
    },
    {
      id: 'dilution',
      label: 'Fortyndinger',
    },
    {
      id: 'infusion',
      label: 'Infusioner',
    },
    {
      id: 'percent',
      label: 'Procentregning',
    },
    {
      id: 'conversion',
      label: 'Enhedsomregning',
    },
    {
      id: 'body',
      label: 'Dosering efter vægt og overfladeareal',
    },
  ],
  units: [
    {
      id: 'tablets',
      label: 'Tabletter',
    },
    {
      id: 'capsules',
      label: 'Kapsler',
    },
    {
      id: 'ug',
      label: 'µg',
    },
    {
      id: 'mg',
      label: 'mg',
    },
    {
      id: 'g',
      label: 'g',
    },
    {
      id: 'kg',
      label: 'kg',
    },
    {
      id: 'ml',
      label: 'ml',
    },
    {
      id: 'l',
      label: 'l',
    },
    {
      id: 'IU',
      label: 'IE',
    },
    {
      id: 'mmol',
      label: 'mmol',
    },
    {
      id: 'mol',
      label: 'mol',
    },
    {
      id: 'ug_per_ml',
      label: 'µg/ml',
    },
    {
      id: 'mg_per_ml',
      label: 'mg/ml',
    },
    {
      id: 'g_per_ml',
      label: 'g/ml',
    },
    {
      id: 'IU_per_ml',
      label: 'IE/ml',
    },
    {
      id: 'mmol_per_ml',
      label: 'mmol/ml',
    },
    {
      id: 'mmol_per_l',
      label: 'mmol/l',
    },
    {
      id: 'ml_per_h',
      label: 'ml/time',
    },
    {
      id: 'ml_per_min',
      label: 'ml/min',
    },
    {
      id: 'drops_per_min',
      label: 'Dråber/min',
    },
    {
      id: 'mg_per_h',
      label: 'mg/time',
    },
    {
      id: 'ug_per_min',
      label: 'µg/min',
    },
    {
      id: 'ug_per_kg_per_min',
      label: 'µg/kg/min',
    },
    {
      id: 'IU_per_h',
      label: 'IE/time',
    },
    {
      id: 'mg_per_kg',
      label: 'mg/kg',
    },
    {
      id: 'mg_per_m2',
      label: 'mg/m²',
    },
    {
      id: 'm2',
      label: 'm²',
    },
    {
      id: 'min',
      label: 'Minutter',
    },
    {
      id: 'h',
      label: 'Timer',
    },
    {
      id: 'percent',
      label: '%',
    },
  ],
  riskGroups: [
    {
      id: 'diabetes',
      label: 'Diabetesmedicin (insulin og øvrige antidiabetika)',
    },
    {
      id: 'anticoagulants',
      label: 'Blodfortyndende medicin',
    },
    {
      id: 'opioids',
      label: 'Opioider',
    },
    {
      id: 'digoxin',
      label: 'Digoxin',
    },
    {
      id: 'gentamicin',
      label: 'Gentamicin',
    },
    {
      id: 'potassium',
      label: 'Kalium',
    },
    {
      id: 'methotrexate',
      label: 'Lavdosismethotrexat',
    },
  ],
  elements: [
    {
      id: 'e01',
      number: 1,
      title: 'Grundlæggende medicinregning',
      questionIds: [
        'medicinregning-e01-q01',
        'medicinregning-e01-q02',
        'medicinregning-e01-q03',
        'medicinregning-e01-q04',
        'medicinregning-e01-q05',
        'medicinregning-e01-q06',
        'medicinregning-e01-q07',
      ],
    },
    {
      id: 'e02',
      number: 2,
      title: 'Grundlæggende medicinregning',
      questionIds: [
        'medicinregning-e02-q01',
        'medicinregning-e02-q02',
        'medicinregning-e02-q03',
        'medicinregning-e02-q04',
        'medicinregning-e02-q05',
        'medicinregning-e02-q06',
        'medicinregning-e02-q07',
      ],
    },
    {
      id: 'e03',
      number: 3,
      title: 'Let øvet medicinregning',
      questionIds: [
        'medicinregning-e03-q01',
        'medicinregning-e03-q02',
        'medicinregning-e03-q03',
        'medicinregning-e03-q04',
        'medicinregning-e03-q05',
        'medicinregning-e03-q06',
        'medicinregning-e03-q07',
      ],
    },
    {
      id: 'e04',
      number: 4,
      title: 'Let øvet medicinregning',
      questionIds: [
        'medicinregning-e04-q01',
        'medicinregning-e04-q02',
        'medicinregning-e04-q03',
        'medicinregning-e04-q04',
        'medicinregning-e04-q05',
        'medicinregning-e04-q06',
        'medicinregning-e04-q07',
      ],
    },
    {
      id: 'e05',
      number: 5,
      title: 'Øvet medicinregning',
      questionIds: [
        'medicinregning-e05-q01',
        'medicinregning-e05-q02',
        'medicinregning-e05-q03',
        'medicinregning-e05-q04',
        'medicinregning-e05-q05',
        'medicinregning-e05-q06',
        'medicinregning-e05-q07',
      ],
    },
    {
      id: 'e06',
      number: 6,
      title: 'Øvet medicinregning',
      questionIds: [
        'medicinregning-e06-q01',
        'medicinregning-e06-q02',
        'medicinregning-e06-q03',
        'medicinregning-e06-q04',
        'medicinregning-e06-q05',
        'medicinregning-e06-q06',
        'medicinregning-e06-q07',
      ],
    },
    {
      id: 'e07',
      number: 7,
      title: 'Eksamenslignende træning',
      questionIds: [
        'medicinregning-e07-q01',
        'medicinregning-e07-q02',
        'medicinregning-e07-q03',
        'medicinregning-e07-q04',
        'medicinregning-e07-q05',
        'medicinregning-e07-q06',
        'medicinregning-e07-q07',
      ],
    },
  ],
  questions: [
    {
      id: 'medicinregning-e01-q01',
      elementId: 'e01',
      number: 1,
      category: 'solids',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Paracetamol',
      riskGroup: null,
      views: {
        clinical:
          'En 54-årig kvinde er indlagt med smerter efter en operation. Lægen har ordineret {{D}} paracetamol peroralt. Du har tabletter med en styrke på {{S}} pr. tablet.\n\nHvor mange tabletter skal patienten have?\n\nAngiv svaret i tabletter.',
        simple:
          'En patient skal have {{D}} af et lægemiddel. Tabletterne indeholder {{S}} pr. tablet.\n\nHvor mange tabletter skal patienten have?\n\nAngiv svaret i tabletter.',
      },
      variables: {
        D: {
          value: '1000',
          unit: 'mg',
          display: '1000 mg',
          literal: '1.000 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '500',
          unit: 'mg/tablet',
          display: '500 mg/tablet',
          literal: '500 mg',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '2',
        unit: 'tablets',
      },
      rounding: null,
      formula: ['/', 'D', 'S'],
      outputSymbol: 'N',
      hints: [
        {
          equations: [['N', ['/', 'D', 'S']]],
          explanation:
            'Divider dosis med styrken pr. tablet. Brug hele den periode, spørgsmålet handler om.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/tablet',
            },
            {
              symbol: 'N',
              label: 'Antal tabletter i den efterspurgte periode',
              unit: 'Tabletter',
            },
          ],
        },
        {
          variables: ['D', 'S'],
        },
        {
          expression: ['/', 'D', 'S'],
          explanation:
            'Divider dosis med styrken pr. tablet. Brug hele den periode, spørgsmålet handler om.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['paracetamol'],
      outputUnit: 'Tabletter',
    },
    {
      id: 'medicinregning-e01-q02',
      elementId: 'e01',
      number: 2,
      category: 'liquids',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Morfin',
      riskGroup: 'opioids',
      views: {
        clinical:
          'En 68-årig mand er indlagt på kirurgisk afdeling efter en hofteoperation. Patienten har stærke postoperative smerter, og lægen har ordineret morfin til intravenøs administration.\n\nPatienten skal have {{D}} morfin. Du har en injektionsvæske med en styrke på {{S}}.\n\nHvor stort et volumen skal du trække op i sprøjten?\n\nAngiv svaret i ml.',
        simple:
          'Patienten skal have en dosis på {{D}}. Lægemidlet er tilgængeligt som en injektionsvæske med en styrke på {{S}}.\n\nHvor stort et volumen skal du trække op i sprøjten?\n\nAngiv svaret i ml.',
      },
      variables: {
        D: {
          value: '7.5',
          unit: 'mg',
          display: '7,5 mg',
          literal: '7,5 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '10',
          unit: 'mg/ml',
          display: '10 mg/ml',
          literal: '10 mg/ml',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '0.75',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', 'D', 'S'],
      outputSymbol: 'V',
      hints: [
        {
          equations: [['V', ['/', 'D', 'S']]],
          explanation: 'Dosis og styrke skal anvende samme enheder. Divider dosis med styrken.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['D', 'S'],
        },
        {
          expression: ['/', 'D', 'S'],
          explanation: 'Dosis og styrke skal anvende samme enheder. Divider dosis med styrken.',
        },
      ],
      safety: {
        clinical:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand. En korrekt beregning er én del af sikker administration.',
        simple:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand.',
      },
      sourceIds: ['morphine', 'stps'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e01-q03',
      elementId: 'e01',
      number: 3,
      category: 'dilution',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Morfin',
      riskGroup: 'opioids',
      views: {
        clinical:
          'En patient med postoperative smerter skal behandles med morfin. Til en beregningsøvelse anvendes {{V1}} morfin med en styrke på {{S1}}. Opløsningen fortyndes med {{Vt}} kompatibel fortyndingsvæske.\n\nHvad bliver styrken efter fortyndingen?\n\nAngiv svaret i mg/ml.',
        simple:
          'Du har {{V1}} lægemiddel med en styrke på {{S1}}. Du tilsætter {{Vt}} fortyndingsvæske.\n\nHvad bliver styrken efter fortyndingen?\n\nAngiv svaret i mg/ml.',
      },
      variables: {
        S1: {
          value: '10',
          unit: 'mg/ml',
          display: '10 mg/ml',
          literal: '10 mg/ml',
          label: 'Startstyrke',
          role: 'strength',
        },
        V1: {
          value: '2',
          unit: 'ml',
          display: '2 ml',
          literal: '2 ml',
          label: 'Startvolumen',
          role: 'volume',
        },
        Vt: {
          value: '8',
          unit: 'ml',
          display: '8 ml',
          literal: '8 ml',
          label: 'Tilsat volumen',
          role: 'volume',
        },
      },
      expected: {
        value: '2',
        unit: 'mg_per_ml',
      },
      rounding: null,
      formula: ['/', ['*', 'S1', 'V1'], ['+', 'V1', 'Vt']],
      outputSymbol: 'S2',
      hints: [
        {
          equations: [
            ['D', ['*', 'S1', 'V1']],
            ['V2', ['+', 'V1', 'Vt']],
            ['S2', ['/', 'D', 'V2']],
          ],
          explanation:
            'Lægemiddelmængden bevares. Læg startvolumen og tilsat volumen sammen før divisionen.',
          definitions: [
            {
              symbol: 'S1',
              label: 'Startstyrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'V1',
              label: 'Startvolumen',
              unit: 'ml',
            },
            {
              symbol: 'Vt',
              label: 'Tilsat volumen',
              unit: 'ml',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
            {
              symbol: 'V2',
              label: 'Samlet slutvolumen',
              unit: 'ml',
            },
            {
              symbol: 'S2',
              label: 'Koncentration efter fortynding',
              unit: 'mg/ml',
            },
          ],
        },
        {
          variables: ['S1', 'V1', 'Vt'],
        },
        {
          expression: ['/', ['*', 'S1', 'V1'], ['+', 'V1', 'Vt']],
          explanation:
            'Lægemiddelmængden bevares. Læg startvolumen og tilsat volumen sammen før divisionen.',
        },
      ],
      safety: {
        clinical:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand. En korrekt beregning er én del af sikker administration.',
        simple:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand.',
      },
      sourceIds: ['morphine', 'stps'],
      outputUnit: 'mg/ml',
    },
    {
      id: 'medicinregning-e01-q04',
      elementId: 'e01',
      number: 4,
      category: 'infusion',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Natriumchlorid',
      riskGroup: null,
      views: {
        clinical:
          'En 76-årig patient er indlagt med dehydrering. Lægen har ordineret {{V}} isotonisk natriumchlorid, som skal infunderes over {{t}}.\n\nHvilken hastighed skal infusionspumpen indstilles til?\n\nAngiv svaret i ml/time.',
        simple:
          '{{V}} infusionsvæske skal administreres over {{t}}.\n\nHvilken hastighed skal infusionspumpen indstilles til?\n\nAngiv svaret i ml/time.',
      },
      variables: {
        V: {
          value: '500',
          unit: 'ml',
          display: '500 ml',
          literal: '500 ml',
          label: 'Volumen',
          role: 'volume',
        },
        t: {
          value: '4',
          unit: 'timer',
          display: '4 timer',
          literal: '4 timer',
          label: 'Tid',
          role: 'time',
        },
      },
      expected: {
        value: '125',
        unit: 'ml_per_h',
      },
      rounding: null,
      formula: ['/', 'V', 't'],
      outputSymbol: 'Q',
      hints: [
        {
          equations: [['Q', ['/', 'V', 't']]],
          explanation: 'Divider det samlede infusionsvolumen med tiden i timer.',
          definitions: [
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 't',
              label: 'Tid',
              unit: 'timer',
            },
            {
              symbol: 'Q',
              label: 'Infusionshastighed',
              unit: 'ml/time',
            },
          ],
        },
        {
          variables: ['V', 't'],
        },
        {
          expression: ['/', 'V', 't'],
          explanation: 'Divider det samlede infusionsvolumen med tiden i timer.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['saline'],
      outputUnit: 'ml/time',
    },
    {
      id: 'medicinregning-e01-q05',
      elementId: 'e01',
      number: 5,
      category: 'percent',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Natriumchlorid',
      riskGroup: null,
      views: {
        clinical:
          'En patient med dehydrering skal have isotonisk natriumchlorid. Infusionsvæsken har en koncentration på {{p}} masse/volumen, svarende til gram natriumchlorid pr. 100 ml opløsning.\n\nHvor mange gram natriumchlorid er der i {{V}}?\n\nAngiv svaret i g.',
        simple:
          'En opløsning har en koncentration på {{p}} masse/volumen.\n\nHvor mange gram opløst stof er der i {{V}}?\n\nAngiv svaret i g.',
      },
      variables: {
        p: {
          value: '0.9',
          unit: '%',
          display: '0,9 %',
          literal: '0,9 %',
          label: 'Koncentration',
          role: 'strength',
        },
        V: {
          value: '500',
          unit: 'ml',
          display: '500 ml',
          literal: '500 ml',
          label: 'Volumen',
          role: 'volume',
        },
      },
      expected: {
        value: '4.5',
        unit: 'g',
      },
      rounding: null,
      formula: ['*', ['/', 'p', 100], 'V'],
      outputSymbol: 'D',
      hints: [
        {
          equations: [['D', ['*', ['/', 'p', 100], 'V']]],
          explanation: 'Masse/volumen-procent angiver gram pr. 100 ml opløsning.',
          definitions: [
            {
              symbol: 'p',
              label: 'Koncentration',
              unit: '%',
            },
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'g',
            },
          ],
        },
        {
          variables: ['p', 'V'],
        },
        {
          expression: ['*', ['/', 'p', 100], 'V'],
          explanation: 'Masse/volumen-procent angiver gram pr. 100 ml opløsning.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['saline'],
      outputUnit: 'g',
    },
    {
      id: 'medicinregning-e01-q06',
      elementId: 'e01',
      number: 6,
      category: 'conversion',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Digoxin',
      riskGroup: 'digoxin',
      views: {
        clinical:
          'En 79-årig patient med atrieflimren får digoxin. Den ordinerede dosis er {{D}}.\n\nHvor mange mikrogram svarer dosis til?\n\nAngiv svaret i µg.',
        simple: 'En lægemiddeldosis er {{D}}.\n\nOmregn dosis til mikrogram.\n\nAngiv svaret i µg.',
      },
      variables: {
        D: {
          value: '0.125',
          unit: 'mg',
          display: '0,125 mg',
          literal: '0,125 mg',
          label: 'Dosis',
          role: 'dose',
        },
      },
      expected: {
        value: '125',
        unit: 'ug',
      },
      rounding: null,
      formula: ['*', 'D', 1000],
      outputSymbol: 'D (omregnet)',
      hints: [
        {
          equations: [['D (omregnet)', ['*', 'D', 1000]]],
          explanation: 'Gang med omregningsfaktoren 1.000 mellem de angivne enheder.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'D (omregnet)',
              label: 'Lægemiddelmængde efter enhedsomregning',
              unit: 'µg',
            },
          ],
        },
        {
          variables: ['D'],
        },
        {
          expression: ['*', 'D', 1000],
          explanation: 'Gang med omregningsfaktoren 1.000 mellem de angivne enheder.',
        },
      ],
      safety: {
        clinical:
          'Digoxin kræver særlig opmærksomhed på styrke, ordination, nyrefunktion og relevant monitorering.',
        simple: 'Kontrollér styrke, ordination, nyrefunktion og relevant monitorering.',
      },
      sourceIds: ['digoxin', 'stps'],
      outputUnit: 'µg',
    },
    {
      id: 'medicinregning-e01-q07',
      elementId: 'e01',
      number: 7,
      category: 'body',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Paracetamol',
      riskGroup: null,
      views: {
        clinical:
          'Et barn med feber vejer {{m}}. Lægen har ordineret en enkeltdosis paracetamol på {{d}}.\n\nHvor mange milligram skal barnet have?\n\nAngiv svaret i mg.',
        simple:
          'En patient vejer {{m}}. Den ordinerede enkeltdosis er {{d}}.\n\nHvor mange milligram skal patienten have?\n\nAngiv svaret i mg.',
      },
      variables: {
        d: {
          value: '15',
          unit: 'mg/kg',
          display: '15 mg/kg',
          literal: '15 mg/kg',
          label: 'Dosis pr. kilogram kropsvægt',
          role: 'dose',
        },
        m: {
          value: '20',
          unit: 'kg',
          display: '20 kg',
          literal: '20 kg',
          label: 'Vægt',
          role: 'weight',
        },
      },
      expected: {
        value: '300',
        unit: 'mg',
      },
      rounding: null,
      formula: ['*', 'd', 'm'],
      outputSymbol: 'D',
      hints: [
        {
          equations: [['D', ['*', 'd', 'm']]],
          explanation: 'Gang den ordinerede dosis pr. kg med vægten. kg forkortes væk.',
          definitions: [
            {
              symbol: 'd',
              label: 'Dosis pr. kilogram kropsvægt',
              unit: 'mg/kg',
            },
            {
              symbol: 'm',
              label: 'Vægt',
              unit: 'kg',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
          ],
        },
        {
          variables: ['d', 'm'],
        },
        {
          expression: ['*', 'd', 'm'],
          explanation: 'Gang den ordinerede dosis pr. kg med vægten. kg forkortes væk.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['paracetamol'],
      outputUnit: 'mg',
    },
    {
      id: 'medicinregning-e02-q01',
      elementId: 'e02',
      number: 1,
      category: 'solids',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Methotrexat',
      riskGroup: 'methotrexate',
      views: {
        clinical:
          'En patient med reumatoid artritis er i behandling med methotrexat. Lægen har ordineret {{D}} én gang ugentligt. Tabletterne har en styrke på {{S}}.\n\nHvor mange tabletter skal patienten have på den ugentlige doseringsdag?\n\nAngiv svaret i tabletter.',
        simple:
          'En patient skal have {{D}} af et lægemiddel én gang ugentligt. Tabletterne indeholder {{S}} pr. tablet.\n\nHvor mange tabletter skal patienten have på doseringsdagen?\n\nAngiv svaret i tabletter.',
      },
      variables: {
        D: {
          value: '15',
          unit: 'mg',
          display: '15 mg',
          literal: '15 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '2.5',
          unit: 'mg/tablet',
          display: '2,5 mg/tablet',
          literal: '2,5 mg',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '6',
        unit: 'tablets',
      },
      rounding: null,
      formula: ['/', 'D', 'S'],
      outputSymbol: 'N',
      hints: [
        {
          equations: [['N', ['/', 'D', 'S']]],
          explanation:
            'Divider dosis med styrken pr. tablet. Brug hele den periode, spørgsmålet handler om.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/tablet',
            },
            {
              symbol: 'N',
              label: 'Antal tabletter i den efterspurgte periode',
              unit: 'Tabletter',
            },
          ],
        },
        {
          variables: ['D', 'S'],
        },
        {
          expression: ['/', 'D', 'S'],
          explanation:
            'Divider dosis med styrken pr. tablet. Brug hele den periode, spørgsmålet handler om.',
        },
      ],
      safety: {
        clinical:
          'Lavdosis methotrexat ved reumatoid artritis gives normalt ugentligt. Forveksling med daglig dosering kan være alvorlig.',
        simple:
          'Kontrollér det ugentlige doseringsinterval. Forveksling med daglig dosering kan være alvorlig.',
      },
      sourceIds: ['methotrexate', 'stps', 'methotrexate-safety'],
      outputUnit: 'Tabletter',
    },
    {
      id: 'medicinregning-e02-q02',
      elementId: 'e02',
      number: 2,
      category: 'liquids',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Insulin',
      riskGroup: 'diabetes',
      views: {
        clinical:
          'En patient med diabetes skal have {{D}} hurtigtvirkende insulin. Insulinopløsningen har en koncentration på {{S}}.\n\nHvor stort et volumen svarer den ordinerede dosis matematisk til?\n\nAngiv svaret i ml.',
        simple:
          'En patient skal have {{D}} af et lægemiddel. Koncentrationen er {{S}}.\n\nHvor stort et volumen svarer dosis til?\n\nAngiv svaret i ml.',
      },
      variables: {
        D: {
          value: '8',
          unit: 'IE',
          display: '8 IE',
          literal: '8 IE',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '100',
          unit: 'IE/ml',
          display: '100 IE/ml',
          literal: '100 IE/ml',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '0.08',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', 'D', 'S'],
      outputSymbol: 'V',
      hints: [
        {
          equations: [['V', ['/', 'D', 'S']]],
          explanation: 'Dosis og styrke skal anvende samme enheder. Divider dosis med styrken.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'IE',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'IE/ml',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['D', 'S'],
        },
        {
          expression: ['/', 'D', 'S'],
          explanation: 'Dosis og styrke skal anvende samme enheder. Divider dosis med styrken.',
        },
      ],
      safety: {
        clinical:
          'Insulin doseres i ordinerede enheder med egnet udstyr. Blodglucose, ordination og præparat skal kontrolleres; volumenberegningen står ikke alene.',
        simple:
          'Brug egnet udstyr i de ordinerede enheder og kontrollér ordination, præparat og relevante patientforhold.',
      },
      sourceIds: ['insulin', 'stps'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e02-q03',
      elementId: 'e02',
      number: 3,
      category: 'dilution',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Furosemid',
      riskGroup: null,
      views: {
        clinical:
          'En patient med væskeophobning skal have intravenøs furosemid. Til en regneøvelse anvendes {{V1}} furosemid med en styrke på {{S1}}. Opløsningen fortyndes med kompatibel væske til et samlet slutvolumen på {{V2}}.\n\nHvad bliver styrken?\n\nAngiv svaret i mg/ml.',
        simple:
          '{{V1}} lægemiddel med en styrke på {{S1}} fortyndes til et samlet slutvolumen på {{V2}}.\n\nHvad bliver styrken?\n\nAngiv svaret i mg/ml.',
      },
      variables: {
        S1: {
          value: '10',
          unit: 'mg/ml',
          display: '10 mg/ml',
          literal: '10 mg/ml',
          label: 'Startstyrke',
          role: 'strength',
        },
        V1: {
          value: '4',
          unit: 'ml',
          display: '4 ml',
          literal: '4 ml',
          label: 'Startvolumen',
          role: 'volume',
        },
        V2: {
          value: '20',
          unit: 'ml',
          display: '20 ml',
          literal: '20 ml',
          label: 'Samlet slutvolumen',
          role: 'volume',
        },
      },
      expected: {
        value: '2',
        unit: 'mg_per_ml',
      },
      rounding: null,
      formula: ['/', ['*', 'S1', 'V1'], 'V2'],
      outputSymbol: 'S2',
      hints: [
        {
          equations: [
            ['D', ['*', 'S1', 'V1']],
            ['S2', ['/', 'D', 'V2']],
          ],
          explanation: 'Det oplyste slutvolumen er allerede det samlede volumen.',
          definitions: [
            {
              symbol: 'S1',
              label: 'Startstyrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'V1',
              label: 'Startvolumen',
              unit: 'ml',
            },
            {
              symbol: 'V2',
              label: 'Samlet slutvolumen',
              unit: 'ml',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
            {
              symbol: 'S2',
              label: 'Koncentration efter fortynding',
              unit: 'mg/ml',
            },
          ],
        },
        {
          variables: ['S1', 'V1', 'V2'],
        },
        {
          expression: ['/', ['*', 'S1', 'V1'], 'V2'],
          explanation: 'Det oplyste slutvolumen er allerede det samlede volumen.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['furosemide'],
      outputUnit: 'mg/ml',
    },
    {
      id: 'medicinregning-e02-q04',
      elementId: 'e02',
      number: 4,
      category: 'infusion',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Natriumchlorid',
      riskGroup: null,
      views: {
        clinical:
          'En patient med nedsat væskeindtag skal have {{V}} isotonisk natriumchlorid over {{t}}.\n\nHvilken hastighed skal infusionspumpen indstilles til?\n\nAngiv svaret i ml/time.',
        simple:
          '{{V}} infusionsvæske skal administreres over {{t}}.\n\nBeregn infusionshastigheden i ml/time.',
      },
      variables: {
        V: {
          value: '1000',
          unit: 'ml',
          display: '1000 ml',
          literal: '1.000 ml',
          label: 'Volumen',
          role: 'volume',
        },
        t: {
          value: '8',
          unit: 'timer',
          display: '8 timer',
          literal: '8 timer',
          label: 'Tid',
          role: 'time',
        },
      },
      expected: {
        value: '125',
        unit: 'ml_per_h',
      },
      rounding: null,
      formula: ['/', 'V', 't'],
      outputSymbol: 'Q',
      hints: [
        {
          equations: [['Q', ['/', 'V', 't']]],
          explanation: 'Divider det samlede infusionsvolumen med tiden i timer.',
          definitions: [
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 't',
              label: 'Tid',
              unit: 'timer',
            },
            {
              symbol: 'Q',
              label: 'Infusionshastighed',
              unit: 'ml/time',
            },
          ],
        },
        {
          variables: ['V', 't'],
        },
        {
          expression: ['/', 'V', 't'],
          explanation: 'Divider det samlede infusionsvolumen med tiden i timer.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['saline'],
      outputUnit: 'ml/time',
    },
    {
      id: 'medicinregning-e02-q05',
      elementId: 'e02',
      number: 5,
      category: 'percent',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Glucose',
      riskGroup: null,
      views: {
        clinical:
          'En patient skal have en infusion med glucose {{p}}. Koncentrationen er angivet som masse/volumen-procent.\n\nHvor mange gram glucose indeholder {{V}} infusionsvæske?\n\nAngiv svaret i g.',
        simple:
          'En opløsning har en koncentration på {{p}} masse/volumen.\n\nHvor mange gram opløst stof indeholder {{V}}?\n\nAngiv svaret i g.',
      },
      variables: {
        p: {
          value: '5',
          unit: '%',
          display: '5 %',
          literal: '5 %',
          label: 'Koncentration',
          role: 'strength',
        },
        V: {
          value: '250',
          unit: 'ml',
          display: '250 ml',
          literal: '250 ml',
          label: 'Volumen',
          role: 'volume',
        },
      },
      expected: {
        value: '12.5',
        unit: 'g',
      },
      rounding: null,
      formula: ['*', ['/', 'p', 100], 'V'],
      outputSymbol: 'D',
      hints: [
        {
          equations: [['D', ['*', ['/', 'p', 100], 'V']]],
          explanation: 'Masse/volumen-procent angiver gram pr. 100 ml opløsning.',
          definitions: [
            {
              symbol: 'p',
              label: 'Koncentration',
              unit: '%',
            },
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'g',
            },
          ],
        },
        {
          variables: ['p', 'V'],
        },
        {
          expression: ['*', ['/', 'p', 100], 'V'],
          explanation: 'Masse/volumen-procent angiver gram pr. 100 ml opløsning.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['glucose'],
      outputUnit: 'g',
    },
    {
      id: 'medicinregning-e02-q06',
      elementId: 'e02',
      number: 6,
      category: 'conversion',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Cefuroxim',
      riskGroup: null,
      views: {
        clinical:
          'En patient med en bakteriel infektion har fået ordineret {{D}} cefuroxim intravenøst.\n\nHvor mange milligram svarer den ordinerede dosis til?\n\nAngiv svaret i mg.',
        simple: 'En lægemiddeldosis er {{D}}.\n\nOmregn dosis til milligram.\n\nAngiv svaret i mg.',
      },
      variables: {
        D: {
          value: '1.5',
          unit: 'g',
          display: '1,5 g',
          literal: '1,5 g',
          label: 'Dosis',
          role: 'dose',
        },
      },
      expected: {
        value: '1500',
        unit: 'mg',
      },
      rounding: null,
      formula: ['*', 'D', 1000],
      outputSymbol: 'D (omregnet)',
      hints: [
        {
          equations: [['D (omregnet)', ['*', 'D', 1000]]],
          explanation: 'Gang med omregningsfaktoren 1.000 mellem de angivne enheder.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'g',
            },
            {
              symbol: 'D (omregnet)',
              label: 'Lægemiddelmængde efter enhedsomregning',
              unit: 'mg',
            },
          ],
        },
        {
          variables: ['D'],
        },
        {
          expression: ['*', 'D', 1000],
          explanation: 'Gang med omregningsfaktoren 1.000 mellem de angivne enheder.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['cefuroxime'],
      outputUnit: 'mg',
    },
    {
      id: 'medicinregning-e02-q07',
      elementId: 'e02',
      number: 7,
      category: 'body',
      difficulty: 'Grundlæggende medicinregning',
      drug: 'Enoxaparin',
      riskGroup: 'anticoagulants',
      views: {
        clinical:
          'En patient med venøs tromboemboli vejer {{m}}. Lægen har ordineret enoxaparin i en dosis på {{d}} pr. administration.\n\nHvor mange milligram skal patienten have pr. administration?\n\nAngiv svaret i mg.',
        simple:
          'En patient vejer {{m}}. Den ordinerede dosis er {{d}} pr. administration.\n\nHvor mange milligram skal patienten have?\n\nAngiv svaret i mg.',
      },
      variables: {
        d: {
          value: '1',
          unit: 'mg/kg',
          display: '1 mg/kg',
          literal: '1 mg/kg',
          label: 'Dosis pr. kilogram kropsvægt',
          role: 'dose',
        },
        m: {
          value: '80',
          unit: 'kg',
          display: '80 kg',
          literal: '80 kg',
          label: 'Vægt',
          role: 'weight',
        },
      },
      expected: {
        value: '80',
        unit: 'mg',
      },
      rounding: null,
      formula: ['*', 'd', 'm'],
      outputSymbol: 'D',
      hints: [
        {
          equations: [['D', ['*', 'd', 'm']]],
          explanation: 'Gang den ordinerede dosis pr. kg med vægten. kg forkortes væk.',
          definitions: [
            {
              symbol: 'd',
              label: 'Dosis pr. kilogram kropsvægt',
              unit: 'mg/kg',
            },
            {
              symbol: 'm',
              label: 'Vægt',
              unit: 'kg',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
          ],
        },
        {
          variables: ['d', 'm'],
        },
        {
          expression: ['*', 'd', 'm'],
          explanation: 'Gang den ordinerede dosis pr. kg med vægten. kg forkortes væk.',
        },
      ],
      safety: {
        clinical:
          'Blodfortyndende behandling kræver blandt andet kontrol af ordination, præparat, doseringsinterval og relevante patientforhold.',
        simple: 'Kontrollér ordination, præparat, doseringsinterval og relevante patientforhold.',
      },
      sourceIds: ['enoxaparin', 'stps'],
      outputUnit: 'mg',
    },
    {
      id: 'medicinregning-e03-q01',
      elementId: 'e03',
      number: 1,
      category: 'solids',
      difficulty: 'Let øvet medicinregning',
      drug: 'Metformin',
      riskGroup: 'diabetes',
      views: {
        clinical:
          'En patient med type 2-diabetes får metformin. Lægen har ordineret {{D}} {{k}} gange dagligt. Tabletterne indeholder {{S}}.\n\nHvor mange tabletter skal patienten have i alt pr. døgn?\n\nAngiv svaret i tabletter.',
        simple:
          'En patient skal have {{D}} af et lægemiddel {{k}} gange dagligt. Tabletstyrken er {{S}}.\n\nHvor mange tabletter skal patienten have i alt pr. døgn?\n\nAngiv svaret i tabletter.',
      },
      variables: {
        D: {
          value: '1000',
          unit: 'mg',
          display: '1000 mg',
          literal: '1.000 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '500',
          unit: 'mg/tablet',
          display: '500 mg/tablet',
          literal: '500 mg',
          label: 'Styrke',
          role: 'strength',
        },
        k: {
          value: '2',
          unit: 'administrationer/døgn',
          display: '2 administrationer/døgn',
          literal: 'to',
          label: 'Antal administrationer pr. døgn',
          role: 'time',
        },
      },
      expected: {
        value: '4',
        unit: 'tablets',
      },
      rounding: null,
      formula: ['*', ['/', 'D', 'S'], 'k'],
      outputSymbol: 'N',
      hints: [
        {
          equations: [['N', ['*', ['/', 'D', 'S'], 'k']]],
          explanation:
            'Beregn antal tabletter pr. administration og gang med det relevante antal administrationer / dage.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/tablet',
            },
            {
              symbol: 'k',
              label: 'Antal administrationer pr. døgn',
              unit: 'administrationer/døgn',
            },
            {
              symbol: 'N',
              label: 'Antal tabletter i den efterspurgte periode',
              unit: 'Tabletter',
            },
          ],
        },
        {
          variables: ['D', 'S', 'k'],
        },
        {
          expression: ['*', ['/', 'D', 'S'], 'k'],
          explanation:
            'Beregn antal tabletter pr. administration og gang med det relevante antal administrationer / dage.',
        },
      ],
      safety: {
        clinical:
          'Kontrollér ordination, tabletstyrke og lægemiddelform. Patienten skal også vurderes klinisk; beregningen alene afgør ikke behandlingen.',
        simple:
          'Kontrollér ordination, tabletstyrke og lægemiddelform samt relevante patientforhold.',
      },
      sourceIds: ['metformin', 'stps'],
      outputUnit: 'Tabletter',
    },
    {
      id: 'medicinregning-e03-q02',
      elementId: 'e03',
      number: 2,
      category: 'liquids',
      difficulty: 'Let øvet medicinregning',
      drug: 'Paracetamol',
      riskGroup: null,
      views: {
        clinical:
          'Et barn med feber har fået ordineret {{D}} paracetamol som oral suspension. Suspensionen har en styrke på {{S}}.\n\nHvor mange ml skal barnet have?\n\nAngiv svaret i ml.',
        simple:
          'En patient skal have {{D}} af en oral suspension med en styrke på {{S}}.\n\nBeregn det nødvendige volumen i ml.',
      },
      variables: {
        D: {
          value: '360',
          unit: 'mg',
          display: '360 mg',
          literal: '360 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '24',
          unit: 'mg/ml',
          display: '24 mg/ml',
          literal: '24 mg/ml',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '15',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', 'D', 'S'],
      outputSymbol: 'V',
      hints: [
        {
          equations: [['V', ['/', 'D', 'S']]],
          explanation: 'Dosis og styrke skal anvende samme enheder. Divider dosis med styrken.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['D', 'S'],
        },
        {
          expression: ['/', 'D', 'S'],
          explanation: 'Dosis og styrke skal anvende samme enheder. Divider dosis med styrken.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['paracetamol'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e03-q03',
      elementId: 'e03',
      number: 3,
      category: 'dilution',
      difficulty: 'Let øvet medicinregning',
      drug: 'Kaliumchlorid',
      riskGroup: 'potassium',
      views: {
        clinical:
          'En patient med hypokaliæmi skal have kaliumtilskud som infusion. Til en beregningsøvelse anvendes {{V1}} kaliumchloridkoncentrat med en styrke på {{S1}}.\n\nKoncentratet fortyndes med kompatibel infusionsvæske til et samlet slutvolumen på {{V2}}.\n\nHvad bliver koncentrationen?\n\nAngiv svaret i mmol/l.',
        simple:
          '{{V1}} koncentrat med en styrke på {{S1}} fortyndes til et samlet slutvolumen på {{V2}}.\n\nBeregn koncentrationen i mmol/l.',
      },
      variables: {
        S1: {
          value: '1',
          unit: 'mmol/ml',
          display: '1 mmol/ml',
          literal: '1 mmol/ml',
          label: 'Startstyrke',
          role: 'strength',
        },
        V1: {
          value: '10',
          unit: 'ml',
          display: '10 ml',
          literal: '10 ml',
          label: 'Startvolumen',
          role: 'volume',
        },
        V2: {
          value: '250',
          unit: 'ml',
          display: '250 ml',
          literal: '250 ml',
          label: 'Samlet slutvolumen',
          role: 'volume',
        },
      },
      expected: {
        value: '40',
        unit: 'mmol_per_l',
      },
      rounding: null,
      formula: ['/', ['*', 'S1', 'V1'], ['/', 'V2', 1000]],
      outputSymbol: 'S2',
      hints: [
        {
          equations: [
            ['D', ['*', 'S1', 'V1']],
            ['V (l)', ['/', 'V2', 1000]],
            ['S2', ['/', 'D', 'V (l)']],
          ],
          explanation: 'Omregn det samlede slutvolumen fra ml til l, før koncentrationen beregnes.',
          definitions: [
            {
              symbol: 'S1',
              label: 'Startstyrke',
              unit: 'mmol/ml',
            },
            {
              symbol: 'V1',
              label: 'Startvolumen',
              unit: 'ml',
            },
            {
              symbol: 'V2',
              label: 'Samlet slutvolumen',
              unit: 'ml',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mmol',
            },
            {
              symbol: 'V (l)',
              label: 'Samlet slutvolumen omregnet til liter',
              unit: 'l',
            },
            {
              symbol: 'S2',
              label: 'Koncentration efter fortynding',
              unit: 'mmol/l',
            },
          ],
        },
        {
          variables: ['S1', 'V1', 'V2'],
        },
        {
          expression: ['/', ['*', 'S1', 'V1'], ['/', 'V2', 1000]],
          explanation: 'Omregn det samlede slutvolumen fra ml til l, før koncentrationen beregnes.',
        },
      ],
      safety: {
        clinical:
          'Kaliumkoncentrat skal fortyndes før intravenøs infusion. Kontrollér ordination, slutkoncentration, administrationsvej og infusionshastighed.',
        simple:
          'Koncentratet skal fortyndes før intravenøs infusion. Kontrollér ordination, slutkoncentration, administrationsvej og infusionshastighed.',
      },
      sourceIds: ['potassium', 'stps'],
      outputUnit: 'mmol/l',
    },
    {
      id: 'medicinregning-e03-q04',
      elementId: 'e03',
      number: 4,
      category: 'infusion',
      difficulty: 'Let øvet medicinregning',
      drug: 'Cefuroxim',
      riskGroup: null,
      views: {
        clinical:
          'En patient med en bakteriel infektion skal have intravenøs antibiotika. Den færdige cefuroximinfusion har et samlet volumen på {{V}} og skal administreres over {{t}}.\n\nHvilken hastighed skal infusionspumpen indstilles til?\n\nAngiv svaret i ml/time.',
        simple:
          'En infusion på {{V}} skal administreres over {{t}}.\n\nBeregn infusionshastigheden i ml/time.',
      },
      variables: {
        V: {
          value: '100',
          unit: 'ml',
          display: '100 ml',
          literal: '100 ml',
          label: 'Volumen',
          role: 'volume',
        },
        t: {
          value: '30',
          unit: 'minutter',
          display: '30 minutter',
          literal: '30 minutter',
          label: 'Tid',
          role: 'time',
        },
      },
      expected: {
        value: '200',
        unit: 'ml_per_h',
      },
      rounding: null,
      formula: ['/', 'V', ['/', 't', 60]],
      outputSymbol: 'Q',
      hints: [
        {
          equations: [
            ['t (timer)', ['/', 't', 60]],
            ['Q', ['/', 'V', 't (timer)']],
          ],
          explanation: 'Omregn minutter til timer før beregning af ml/time.',
          definitions: [
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 't',
              label: 'Tid',
              unit: 'minutter',
            },
            {
              symbol: 't (timer)',
              label: 'Infusionstid omregnet til timer',
              unit: 'timer',
            },
            {
              symbol: 'Q',
              label: 'Infusionshastighed',
              unit: 'ml/time',
            },
          ],
        },
        {
          variables: ['V', 't'],
        },
        {
          expression: ['/', 'V', ['/', 't', 60]],
          explanation: 'Omregn minutter til timer før beregning af ml/time.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['cefuroxime'],
      outputUnit: 'ml/time',
    },
    {
      id: 'medicinregning-e03-q05',
      elementId: 'e03',
      number: 5,
      category: 'percent',
      difficulty: 'Let øvet medicinregning',
      drug: 'Lidocain',
      riskGroup: null,
      views: {
        clinical:
          'En patient skal have lokalbedøvelse med lidocain {{p}}. Koncentrationen er angivet som masse/volumen-procent.\n\nHvad er opløsningens styrke i mg/ml?',
        simple:
          'En opløsning har en koncentration på {{p}} masse/volumen.\n\nOmregn koncentrationen til mg/ml.',
      },
      variables: {
        p: {
          value: '1',
          unit: '%',
          display: '1 %',
          literal: '1 %',
          label: 'Koncentration',
          role: 'strength',
        },
      },
      expected: {
        value: '10',
        unit: 'mg_per_ml',
      },
      rounding: null,
      formula: ['/', ['*', 'p', 1000], 100],
      outputSymbol: 'S',
      hints: [
        {
          equations: [['S', ['/', ['*', 'p', 1000], 100]]],
          explanation: 'Masse/volumen-procent er g pr. 100 ml. Omregn g til mg.',
          definitions: [
            {
              symbol: 'p',
              label: 'Koncentration',
              unit: '%',
            },
            {
              symbol: 'S',
              label: 'Beregnet styrke',
              unit: 'mg/ml',
            },
          ],
        },
        {
          variables: ['p'],
        },
        {
          expression: ['/', ['*', 'p', 1000], 100],
          explanation: 'Masse/volumen-procent er g pr. 100 ml. Omregn g til mg.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['lidocaine'],
      outputUnit: 'mg/ml',
    },
    {
      id: 'medicinregning-e03-q06',
      elementId: 'e03',
      number: 6,
      category: 'conversion',
      difficulty: 'Let øvet medicinregning',
      drug: 'Fentanyl',
      riskGroup: 'opioids',
      views: {
        clinical:
          'En patient med stærke smerter skal have fentanyl. Den ordinerede dosis er {{D}}.\n\nHvor mange milligram svarer dosis til?\n\nAngiv svaret i mg.',
        simple: 'En lægemiddeldosis er {{D}}.\n\nOmregn dosis til milligram.',
      },
      variables: {
        D: {
          value: '50',
          unit: 'µg',
          display: '50 µg',
          literal: '50 µg',
          label: 'Dosis',
          role: 'dose',
        },
      },
      expected: {
        value: '0.05',
        unit: 'mg',
      },
      rounding: null,
      formula: ['/', 'D', 1000],
      outputSymbol: 'D (omregnet)',
      hints: [
        {
          equations: [['D (omregnet)', ['/', 'D', 1000]]],
          explanation: 'Divider med omregningsfaktoren 1.000 mellem de angivne enheder.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'µg',
            },
            {
              symbol: 'D (omregnet)',
              label: 'Lægemiddelmængde efter enhedsomregning',
              unit: 'mg',
            },
          ],
        },
        {
          variables: ['D'],
        },
        {
          expression: ['/', 'D', 1000],
          explanation: 'Divider med omregningsfaktoren 1.000 mellem de angivne enheder.',
        },
      ],
      safety: {
        clinical:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand. En korrekt beregning er én del af sikker administration.',
        simple:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand.',
      },
      sourceIds: ['fentanyl', 'stps'],
      outputUnit: 'mg',
    },
    {
      id: 'medicinregning-e03-q07',
      elementId: 'e03',
      number: 7,
      category: 'body',
      difficulty: 'Let øvet medicinregning',
      drug: 'Fluorouracil',
      riskGroup: null,
      views: {
        clinical:
          'En patient med kræft skal have intravenøs fluorouracil som led i en lægeordineret kemoterapiprotokol. Patientens kropsoverfladeareal er beregnet til {{BSA}}. Den ordinerede dosis er {{d}}.\n\nHvor mange milligram svarer ordinationen til?\n\nAngiv svaret i mg.',
        simple:
          'En patients kropsoverfladeareal er {{BSA}}. Den ordinerede dosis er {{d}}.\n\nBeregn den samlede dosis i mg.',
      },
      variables: {
        d: {
          value: '400',
          unit: 'mg/m²',
          display: '400 mg/m²',
          literal: '400 mg/m²',
          label: 'Dosis pr. kvadratmeter kropsoverflade',
          role: 'dose',
        },
        BSA: {
          value: '1.8',
          unit: 'm²',
          display: '1,8 m²',
          literal: '1,8 m²',
          label: 'Kropsoverfladeareal (BSA)',
          role: 'area',
        },
      },
      expected: {
        value: '720',
        unit: 'mg',
      },
      rounding: null,
      formula: ['*', 'd', 'BSA'],
      outputSymbol: 'D',
      hints: [
        {
          equations: [['D', ['*', 'd', 'BSA']]],
          explanation: 'Gang den ordinerede dosis pr. m² med det oplyste kropsoverfladeareal.',
          definitions: [
            {
              symbol: 'd',
              label: 'Dosis pr. kvadratmeter kropsoverflade',
              unit: 'mg/m²',
            },
            {
              symbol: 'BSA',
              label: 'Kropsoverfladeareal (BSA)',
              unit: 'm²',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
          ],
        },
        {
          variables: ['d', 'BSA'],
        },
        {
          expression: ['*', 'd', 'BSA'],
          explanation: 'Gang den ordinerede dosis pr. m² med det oplyste kropsoverfladeareal.',
        },
      ],
      safety: {
        clinical:
          'Kemoterapi følger en ordineret protokol med relevante patientkontroller. Beregningen alene afgør ikke, om behandling kan gives.',
        simple:
          'Behandlingen følger en ordineret protokol med relevante patientkontroller. Beregningen alene afgør ikke, om behandling kan gives.',
      },
      sourceIds: ['fluorouracil'],
      outputUnit: 'mg',
    },
    {
      id: 'medicinregning-e04-q01',
      elementId: 'e04',
      number: 1,
      category: 'solids',
      difficulty: 'Let øvet medicinregning',
      drug: 'Apixaban',
      riskGroup: 'anticoagulants',
      views: {
        clinical:
          'En patient med atrieflimren får apixaban. Lægen har ordineret {{D}} {{k}} gange dagligt. På afdelingen er der tabletter med en styrke på {{S}}.\n\nHvor mange tabletter skal patienten have i alt pr. døgn?\n\nAngiv svaret i tabletter.',
        simple:
          'En patient skal have {{D}} af et lægemiddel {{k}} gange dagligt. Tabletterne indeholder {{S}} pr. tablet.\n\nHvor mange tabletter skal patienten have pr. døgn?',
      },
      variables: {
        D: {
          value: '5',
          unit: 'mg',
          display: '5 mg',
          literal: '5 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '2.5',
          unit: 'mg/tablet',
          display: '2,5 mg/tablet',
          literal: '2,5 mg',
          label: 'Styrke',
          role: 'strength',
        },
        k: {
          value: '2',
          unit: 'administrationer/døgn',
          display: '2 administrationer/døgn',
          literal: 'to',
          label: 'Antal administrationer pr. døgn',
          role: 'time',
        },
      },
      expected: {
        value: '4',
        unit: 'tablets',
      },
      rounding: null,
      formula: ['*', ['/', 'D', 'S'], 'k'],
      outputSymbol: 'N',
      hints: [
        {
          equations: [['N', ['*', ['/', 'D', 'S'], 'k']]],
          explanation:
            'Beregn antal tabletter pr. administration og gang med det relevante antal administrationer / dage.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/tablet',
            },
            {
              symbol: 'k',
              label: 'Antal administrationer pr. døgn',
              unit: 'administrationer/døgn',
            },
            {
              symbol: 'N',
              label: 'Antal tabletter i den efterspurgte periode',
              unit: 'Tabletter',
            },
          ],
        },
        {
          variables: ['D', 'S', 'k'],
        },
        {
          expression: ['*', ['/', 'D', 'S'], 'k'],
          explanation:
            'Beregn antal tabletter pr. administration og gang med det relevante antal administrationer / dage.',
        },
      ],
      safety: {
        clinical:
          'Blodfortyndende behandling kræver blandt andet kontrol af ordination, præparat, doseringsinterval og relevante patientforhold.',
        simple: 'Kontrollér ordination, præparat, doseringsinterval og relevante patientforhold.',
      },
      sourceIds: ['apixaban', 'stps'],
      outputUnit: 'Tabletter',
    },
    {
      id: 'medicinregning-e04-q02',
      elementId: 'e04',
      number: 2,
      category: 'liquids',
      difficulty: 'Let øvet medicinregning',
      drug: 'Gentamicin',
      riskGroup: 'gentamicin',
      views: {
        clinical:
          'Et 2 måneder gammelt barn på 4 kg med en alvorlig bakteriel infektion behandles på hospital. I denne enhedsomregningsøvelse er den lægeordinerede enkeltdosis gentamicin angivet som {{D}}. Injektionsvæsken indeholder {{S}}.\n\nHvor stort et volumen indeholder den ordinerede dosis?\n\nAngiv svaret i ml.',
        simple:
          'En patient skal have {{D}} af et lægemiddel. Injektionsvæsken har en styrke på {{S}}.\n\nBeregn det nødvendige volumen i ml.',
      },
      variables: {
        D: {
          value: '20000',
          unit: 'µg',
          display: '20000 µg',
          literal: '20.000 µg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '40',
          unit: 'mg/ml',
          display: '40 mg/ml',
          literal: '40 mg/ml',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '0.5',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', ['/', 'D', 1000], 'S'],
      outputSymbol: 'V',
      hints: [
        {
          equations: [
            ['D (mg)', ['/', 'D', 1000]],
            ['V', ['/', 'D (mg)', 'S']],
          ],
          explanation: 'Omregn først dosis fra µg til mg. Divider derefter med styrken i mg/ml.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'µg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'D (mg)',
              label: 'Lægemiddelmængde i milligram',
              unit: 'mg',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['D', 'S'],
        },
        {
          expression: ['/', ['/', 'D', 1000], 'S'],
          explanation: 'Omregn først dosis fra µg til mg. Divider derefter med styrken i mg/ml.',
        },
      ],
      safety: {
        clinical:
          'Gentamicin kræver patienttilpasset dosis og interval samt kontrol af nyrefunktion og relevante koncentrationsmålinger.',
        simple:
          'Kontrollér patienttilpasset dosis, interval, nyrefunktion og relevant monitorering.',
      },
      sourceIds: ['gentamicin', 'stps'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e04-q03',
      elementId: 'e04',
      number: 3,
      category: 'dilution',
      difficulty: 'Let øvet medicinregning',
      drug: 'Morfin',
      riskGroup: 'opioids',
      views: {
        clinical:
          'En patient med stærke smerter skal have morfin. Til en beregningsøvelse skal du fremstille {{V2}} morfinopløsning med en styrke på {{S2}}. Du har en stamopløsning med en styrke på {{S1}}.\n\nHvor mange ml af stamopløsningen skal anvendes?\n\nAngiv svaret i ml.',
        simple:
          'Du skal fremstille {{V2}} opløsning med en styrke på {{S2}}. Stamopløsningen har en styrke på {{S1}}.\n\nHvor mange ml stamopløsning skal anvendes?',
      },
      variables: {
        S1: {
          value: '10',
          unit: 'mg/ml',
          display: '10 mg/ml',
          literal: '10 mg/ml',
          label: 'Startstyrke',
          role: 'strength',
        },
        S2: {
          value: '1',
          unit: 'mg/ml',
          display: '1 mg/ml',
          literal: '1 mg/ml',
          label: 'Ønsket styrke',
          role: 'strength',
        },
        V2: {
          value: '20',
          unit: 'ml',
          display: '20 ml',
          literal: '20 ml',
          label: 'Samlet slutvolumen',
          role: 'volume',
        },
      },
      expected: {
        value: '2',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', ['*', 'S2', 'V2'], 'S1'],
      outputSymbol: 'V1',
      hints: [
        {
          equations: [['V1', ['/', ['*', 'S2', 'V2'], 'S1']]],
          explanation:
            'Beregn den nødvendige lægemiddelmængde ud fra ønsket styrke og samlet slutvolumen.',
          definitions: [
            {
              symbol: 'S1',
              label: 'Startstyrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'S2',
              label: 'Ønsket styrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'V2',
              label: 'Samlet slutvolumen',
              unit: 'ml',
            },
            {
              symbol: 'V1',
              label: 'Volumen af stamopløsningen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['S1', 'S2', 'V2'],
        },
        {
          expression: ['/', ['*', 'S2', 'V2'], 'S1'],
          explanation:
            'Beregn den nødvendige lægemiddelmængde ud fra ønsket styrke og samlet slutvolumen.',
        },
      ],
      safety: {
        clinical:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand. En korrekt beregning er én del af sikker administration.',
        simple:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand.',
      },
      sourceIds: ['morphine', 'stps'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e04-q04',
      elementId: 'e04',
      number: 4,
      category: 'infusion',
      difficulty: 'Let øvet medicinregning',
      drug: 'Natriumchlorid',
      riskGroup: null,
      views: {
        clinical:
          'En patient med dehydrering skal have {{V}} isotonisk natriumchlorid over {{t}}. Infusionssættet har en dråbefaktor på {{k}}.\n\nHvor mange dråber pr. minut skal infusionen indstilles til?\n\nAfrund til nærmeste hele dråbe.',
        simple:
          '{{V}} infusionsvæske skal administreres over {{t}}. Dråbefaktoren er {{k}}.\n\nBeregn dråber pr. minut, afrundet til nærmeste hele dråbe.',
      },
      variables: {
        V: {
          value: '500',
          unit: 'ml',
          display: '500 ml',
          literal: '500 ml',
          label: 'Volumen',
          role: 'volume',
        },
        k: {
          value: '20',
          unit: 'dråber/ml',
          display: '20 dråber/ml',
          literal: '20 dråber/ml',
          label: 'Dråbefaktor',
          role: 'time',
        },
        t: {
          value: '4',
          unit: 'timer',
          display: '4 timer',
          literal: '4 timer',
          label: 'Tid',
          role: 'time',
        },
      },
      expected: {
        value: '42',
        unit: 'drops_per_min',
      },
      rounding: {
        digits: 0,
        mode: 'half-up',
      },
      formula: ['/', ['*', 'V', 'k'], ['*', 't', 60]],
      outputSymbol: 'Dråber/min',
      hints: [
        {
          equations: [
            ['t (minutter)', ['*', 't', 60]],
            ['Dråber/min', ['/', ['*', 'V', 'k'], 't (minutter)']],
          ],
          explanation:
            'Omregn tiden til minutter. Afrund først det endelige resultat til nærmeste hele dråbe.',
          definitions: [
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 'k',
              label: 'Dråbefaktor',
              unit: 'dråber/ml',
            },
            {
              symbol: 't',
              label: 'Tid',
              unit: 'timer',
            },
            {
              symbol: 't (minutter)',
              label: 'Infusionstid i minutter',
              unit: 'minutter',
            },
            {
              symbol: 'Dråber/min',
              label: 'Dråbehastighed',
              unit: 'Dråber/min',
            },
          ],
        },
        {
          variables: ['V', 'k', 't'],
        },
        {
          expression: ['/', ['*', 'V', 'k'], ['*', 't', 60]],
          explanation:
            'Omregn tiden til minutter. Afrund først det endelige resultat til nærmeste hele dråbe.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['saline'],
      outputUnit: 'Dråber/min',
    },
    {
      id: 'medicinregning-e04-q05',
      elementId: 'e04',
      number: 5,
      category: 'percent',
      difficulty: 'Let øvet medicinregning',
      drug: 'Furosemid',
      riskGroup: null,
      views: {
        clinical:
          'En patient med hjertesvigt har hidtil fået {{D0}} furosemid pr. døgn. Efter lægelig vurdering reduceres døgn­dosis til {{D1}}.\n\nHvor mange procent er dosis reduceret?\n\nAngiv svaret i %.',
        simple:
          'En lægemiddeldosis reduceres fra {{D0}} til {{D1}}.\n\nBeregn den procentvise reduktion.',
      },
      variables: {
        D0: {
          value: '80',
          unit: 'mg',
          display: '80 mg',
          literal: '80 mg',
          label: 'Oprindelig dosis',
          role: 'dose',
        },
        D1: {
          value: '60',
          unit: 'mg',
          display: '60 mg',
          literal: '60 mg',
          label: 'Ny dosis',
          role: 'dose',
        },
      },
      expected: {
        value: '25',
        unit: 'percent',
      },
      rounding: null,
      formula: ['*', ['/', ['-', 'D0', 'D1'], 'D0'], 100],
      outputSymbol: 'Reduktion (%)',
      hints: [
        {
          equations: [['Reduktion (%)', ['*', ['/', ['-', 'D0', 'D1'], 'D0'], 100]]],
          explanation: 'Beregn reduktionen i forhold til den oprindelige dosis.',
          definitions: [
            {
              symbol: 'D0',
              label: 'Oprindelig dosis',
              unit: 'mg',
            },
            {
              symbol: 'D1',
              label: 'Ny dosis',
              unit: 'mg',
            },
            {
              symbol: 'Reduktion (%)',
              label: 'Relativ dosisreduktion i procent',
              unit: '%',
            },
          ],
        },
        {
          variables: ['D0', 'D1'],
        },
        {
          expression: ['*', ['/', ['-', 'D0', 'D1'], 'D0'], 100],
          explanation: 'Beregn reduktionen i forhold til den oprindelige dosis.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['furosemide'],
      outputUnit: '%',
    },
    {
      id: 'medicinregning-e04-q06',
      elementId: 'e04',
      number: 6,
      category: 'conversion',
      difficulty: 'Let øvet medicinregning',
      drug: 'Noradrenalin',
      riskGroup: null,
      views: {
        clinical:
          'En patient får intravenøs noradrenalin på en intensivafdeling. Den ordinerede tilførsel er {{R}}.\n\nHvor mange mikrogram pr. minut svarer det til?\n\nAngiv svaret i µg/min.',
        simple: 'Et lægemiddel administreres med {{R}}.\n\nOmregn hastigheden til µg/min.',
      },
      variables: {
        R: {
          value: '0.12',
          unit: 'mg/time',
          display: '0,12 mg/time',
          literal: '0,12 mg/time',
          label: 'Tilførsel',
          role: 'dose',
        },
      },
      expected: {
        value: '2',
        unit: 'ug_per_min',
      },
      rounding: null,
      formula: ['/', ['*', 'R', 1000], 60],
      outputSymbol: 'Tilførsel (µg/min)',
      hints: [
        {
          equations: [['Tilførsel (µg/min)', ['/', ['*', 'R', 1000], 60]]],
          explanation: 'Omregn mg til µg og timer til minutter.',
          definitions: [
            {
              symbol: 'R',
              label: 'Tilførsel',
              unit: 'mg/time',
            },
            {
              symbol: 'Tilførsel (µg/min)',
              label: 'Tilført lægemiddelmængde pr. minut',
              unit: 'µg/min',
            },
          ],
        },
        {
          variables: ['R'],
        },
        {
          expression: ['/', ['*', 'R', 1000], 60],
          explanation: 'Omregn mg til µg og timer til minutter.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['noradrenaline'],
      outputUnit: 'µg/min',
    },
    {
      id: 'medicinregning-e04-q07',
      elementId: 'e04',
      number: 7,
      category: 'body',
      difficulty: 'Let øvet medicinregning',
      drug: 'Amoxicillin',
      riskGroup: null,
      views: {
        clinical:
          'Et barn med en bakteriel infektion vejer {{m}}. Lægen har ordineret amoxicillin {{d}}/døgn fordelt på {{k}} lige store doser.\n\nHvor mange milligram skal barnet have pr. administration?\n\nAngiv svaret i mg.',
        simple:
          'En patient vejer {{m}}. Den ordinerede dosis er {{d}}/døgn fordelt på {{k}} lige store doser.\n\nBeregn dosis pr. administration i mg.',
      },
      variables: {
        d: {
          value: '50',
          unit: 'mg/kg/døgn',
          display: '50 mg/kg/døgn',
          literal: '50 mg/kg',
          label: 'Dosis pr. kilogram kropsvægt',
          role: 'dose',
        },
        m: {
          value: '24',
          unit: 'kg',
          display: '24 kg',
          literal: '24 kg',
          label: 'Vægt',
          role: 'weight',
        },
        k: {
          value: '3',
          unit: 'administrationer/døgn',
          display: '3 administrationer/døgn',
          literal: 'tre',
          label: 'Antal lige store doser pr. døgn',
          role: 'time',
        },
      },
      expected: {
        value: '400',
        unit: 'mg',
      },
      rounding: null,
      formula: ['/', ['*', 'd', 'm'], 'k'],
      outputSymbol: 'D',
      hints: [
        {
          equations: [
            ['D (døgn)', ['*', 'd', 'm']],
            ['D', ['/', 'D (døgn)', 'k']],
          ],
          explanation: 'Beregn døgndosis og fordel den på de ordinerede lige store enkeltdoser.',
          definitions: [
            {
              symbol: 'd',
              label: 'Dosis pr. kilogram kropsvægt',
              unit: 'mg/kg/døgn',
            },
            {
              symbol: 'm',
              label: 'Vægt',
              unit: 'kg',
            },
            {
              symbol: 'k',
              label: 'Antal lige store doser pr. døgn',
              unit: 'administrationer/døgn',
            },
            {
              symbol: 'D (døgn)',
              label: 'Samlet ordineret lægemiddelmængde pr. døgn',
              unit: 'mg',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
          ],
        },
        {
          variables: ['d', 'm', 'k'],
        },
        {
          expression: ['/', ['*', 'd', 'm'], 'k'],
          explanation: 'Beregn døgndosis og fordel den på de ordinerede lige store enkeltdoser.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['amoxicillin'],
      outputUnit: 'mg',
    },
    {
      id: 'medicinregning-e05-q01',
      elementId: 'e05',
      number: 1,
      category: 'solids',
      difficulty: 'Øvet medicinregning',
      drug: 'Prednisolon',
      riskGroup: null,
      views: {
        clinical:
          'En patient med inflammatorisk sygdom er i behandling med prednisolon. Lægen har ordineret {{D}} dagligt i {{k}}. Tabletterne har en styrke på {{S}}.\n\nHvor mange tabletter skal der anvendes til hele behandlingsperioden?\n\nAngiv svaret i tabletter.',
        simple:
          'En patient skal have {{D}} af et lægemiddel dagligt i {{k}}. Tabletstyrken er {{S}}.\n\nHvor mange tabletter skal anvendes i alt?',
      },
      variables: {
        D: {
          value: '25',
          unit: 'mg/døgn',
          display: '25 mg/døgn',
          literal: '25 mg',
          label: 'Daglig dosis',
          role: 'dose',
        },
        S: {
          value: '5',
          unit: 'mg/tablet',
          display: '5 mg/tablet',
          literal: '5 mg',
          label: 'Styrke',
          role: 'strength',
        },
        k: {
          value: '5',
          unit: 'dage',
          display: '5 dage',
          literal: '5 dage',
          label: 'Antal',
          role: 'time',
        },
      },
      expected: {
        value: '25',
        unit: 'tablets',
      },
      rounding: null,
      formula: ['*', ['/', 'D', 'S'], 'k'],
      outputSymbol: 'N',
      hints: [
        {
          equations: [['N', ['*', ['/', 'D', 'S'], 'k']]],
          explanation:
            'Beregn antal tabletter pr. administration og gang med det relevante antal administrationer / dage.',
          definitions: [
            {
              symbol: 'D',
              label: 'Daglig dosis',
              unit: 'mg/døgn',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/tablet',
            },
            {
              symbol: 'k',
              label: 'Antal',
              unit: 'dage',
            },
            {
              symbol: 'N',
              label: 'Antal tabletter i den efterspurgte periode',
              unit: 'Tabletter',
            },
          ],
        },
        {
          variables: ['D', 'S', 'k'],
        },
        {
          expression: ['*', ['/', 'D', 'S'], 'k'],
          explanation:
            'Beregn antal tabletter pr. administration og gang med det relevante antal administrationer / dage.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['prednisolone'],
      outputUnit: 'Tabletter',
    },
    {
      id: 'medicinregning-e05-q02',
      elementId: 'e05',
      number: 2,
      category: 'liquids',
      difficulty: 'Øvet medicinregning',
      drug: 'Enoxaparin',
      riskGroup: 'anticoagulants',
      views: {
        clinical:
          'En patient med venøs tromboemboli behandles med enoxaparin. Lægen har ordineret {{D}} subkutant. Den tilgængelige injektionsvæske har en styrke på {{S}}.\n\nHvor stort et volumen svarer den ordinerede dosis til?\n\nAngiv svaret i ml.',
        simple:
          'En patient skal have {{D}} af et lægemiddel med en styrke på {{S}}.\n\nBeregn det nødvendige volumen i ml.',
      },
      variables: {
        D: {
          value: '70',
          unit: 'mg',
          display: '70 mg',
          literal: '70 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '100',
          unit: 'mg/ml',
          display: '100 mg/ml',
          literal: '100 mg/ml',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '0.7',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', 'D', 'S'],
      outputSymbol: 'V',
      hints: [
        {
          equations: [['V', ['/', 'D', 'S']]],
          explanation: 'Dosis og styrke skal anvende samme enheder. Divider dosis med styrken.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['D', 'S'],
        },
        {
          expression: ['/', 'D', 'S'],
          explanation: 'Dosis og styrke skal anvende samme enheder. Divider dosis med styrken.',
        },
      ],
      safety: {
        clinical:
          'Blodfortyndende behandling kræver blandt andet kontrol af ordination, præparat, doseringsinterval og relevante patientforhold.',
        simple: 'Kontrollér ordination, præparat, doseringsinterval og relevante patientforhold.',
      },
      sourceIds: ['enoxaparin', 'stps'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e05-q03',
      elementId: 'e05',
      number: 3,
      category: 'dilution',
      difficulty: 'Øvet medicinregning',
      drug: 'Ceftriaxon',
      riskGroup: null,
      views: {
        clinical:
          'En patient med svær infektion skal have intravenøs antibiotika. Et hætteglas med {{D}} ceftriaxon er rekonstitueret efter præparatets vejledning.\n\nHele lægemiddelmængden overføres og fortyndes til et bekræftet samlet slutvolumen på {{V2}}.\n\nHvad bliver styrken af den færdige infusion?\n\nAngiv svaret i mg/ml.',
        simple:
          'Hele lægemiddelmængden på {{D}} overføres til en infusion med et samlet slutvolumen på {{V2}}.\n\nBeregn den endelige styrke i mg/ml.',
      },
      variables: {
        D: {
          value: '1000',
          unit: 'mg',
          display: '1000 mg',
          literal: '1.000 mg',
          label: 'Dosis',
          role: 'dose',
        },
        V2: {
          value: '100',
          unit: 'ml',
          display: '100 ml',
          literal: '100 ml',
          label: 'Samlet slutvolumen',
          role: 'volume',
        },
      },
      expected: {
        value: '10',
        unit: 'mg_per_ml',
      },
      rounding: null,
      formula: ['/', 'D', 'V2'],
      outputSymbol: 'S2',
      hints: [
        {
          equations: [['S2', ['/', 'D', 'V2']]],
          explanation:
            'Hele lægemiddelmængden overføres. Divider med det oplyste samlede slutvolumen.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'V2',
              label: 'Samlet slutvolumen',
              unit: 'ml',
            },
            {
              symbol: 'S2',
              label: 'Koncentration efter fortynding',
              unit: 'mg/ml',
            },
          ],
        },
        {
          variables: ['D', 'V2'],
        },
        {
          expression: ['/', 'D', 'V2'],
          explanation:
            'Hele lægemiddelmængden overføres. Divider med det oplyste samlede slutvolumen.',
        },
      ],
      safety: {
        clinical:
          'Ved praktisk rekonstitution følges præparatets vejledning, herunder eventuel volumenfortrængning fra tørstoffet. Opgaven giver det samlede slutvolumen.',
        simple:
          'Ved praktisk rekonstitution følges præparatets vejledning, herunder eventuel volumenfortrængning fra tørstoffet.',
      },
      sourceIds: ['ceftriaxone'],
      outputUnit: 'mg/ml',
    },
    {
      id: 'medicinregning-e05-q04',
      elementId: 'e05',
      number: 4,
      category: 'infusion',
      difficulty: 'Øvet medicinregning',
      drug: 'Heparin',
      riskGroup: 'anticoagulants',
      views: {
        clinical:
          'En patient med tromboembolisk sygdom får en kontinuerlig intravenøs infusion med heparin. Infusionsopløsningen indeholder {{D}} heparin i et samlet volumen på {{V}}.\n\nLægen har ordineret en tilførsel på {{R}}.\n\nHvilken hastighed skal infusionspumpen indstilles til?\n\nAngiv svaret i ml/time.',
        simple:
          'En infusion indeholder {{D}} lægemiddel i et samlet volumen på {{V}}. Den ordinerede tilførsel er {{R}}.\n\nBeregn infusionshastigheden i ml/time.',
      },
      variables: {
        D: {
          value: '25000',
          unit: 'IE',
          display: '25000 IE',
          literal: '25.000 IE',
          label: 'Lægemiddelmængde i infusion',
          role: 'dose',
        },
        V: {
          value: '250',
          unit: 'ml',
          display: '250 ml',
          literal: '250 ml',
          label: 'Volumen',
          role: 'volume',
        },
        R: {
          value: '1200',
          unit: 'IE/time',
          display: '1200 IE/time',
          literal: '1.200 IE/time',
          label: 'Tilførsel',
          role: 'dose',
        },
      },
      expected: {
        value: '12',
        unit: 'ml_per_h',
      },
      rounding: null,
      formula: ['/', 'R', ['/', 'D', 'V']],
      outputSymbol: 'Q',
      hints: [
        {
          equations: [
            ['S', ['/', 'D', 'V']],
            ['Q', ['/', 'R', 'S']],
          ],
          explanation: 'Beregn infusionens styrke og divider den ordinerede tilførsel med styrken.',
          definitions: [
            {
              symbol: 'D',
              label: 'Lægemiddelmængde i infusion',
              unit: 'IE',
            },
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 'R',
              label: 'Tilførsel',
              unit: 'IE/time',
            },
            {
              symbol: 'S',
              label: 'Beregnet styrke',
              unit: 'IE/ml',
            },
            {
              symbol: 'Q',
              label: 'Infusionshastighed',
              unit: 'ml/time',
            },
          ],
        },
        {
          variables: ['D', 'V', 'R'],
        },
        {
          expression: ['/', 'R', ['/', 'D', 'V']],
          explanation: 'Beregn infusionens styrke og divider den ordinerede tilførsel med styrken.',
        },
      ],
      safety: {
        clinical:
          'Blodfortyndende behandling kræver blandt andet kontrol af ordination, præparat, doseringsinterval og relevante patientforhold.',
        simple: 'Kontrollér ordination, præparat, doseringsinterval og relevante patientforhold.',
      },
      sourceIds: ['heparin', 'stps'],
      outputUnit: 'ml/time',
    },
    {
      id: 'medicinregning-e05-q05',
      elementId: 'e05',
      number: 5,
      category: 'percent',
      difficulty: 'Øvet medicinregning',
      drug: 'Insulin glargin',
      riskGroup: 'diabetes',
      views: {
        clinical:
          'En patient med diabetes får insulin glargin. Den hidtidige ordination er {{D0}} dagligt. Efter lægelig vurdering øges dosis til {{D1}} dagligt.\n\nHvor mange procent er dosis øget?\n\nAngiv svaret i %.',
        simple:
          'En lægemiddeldosis øges fra {{D0}} til {{D1}}.\n\nBeregn den procentvise stigning.',
      },
      variables: {
        D0: {
          value: '24',
          unit: 'IE',
          display: '24 IE',
          literal: '24 IE',
          label: 'Oprindelig dosis',
          role: 'dose',
        },
        D1: {
          value: '30',
          unit: 'IE',
          display: '30 IE',
          literal: '30 IE',
          label: 'Ny dosis',
          role: 'dose',
        },
      },
      expected: {
        value: '25',
        unit: 'percent',
      },
      rounding: null,
      formula: ['*', ['/', ['-', 'D1', 'D0'], 'D0'], 100],
      outputSymbol: 'Stigning (%)',
      hints: [
        {
          equations: [['Stigning (%)', ['*', ['/', ['-', 'D1', 'D0'], 'D0'], 100]]],
          explanation: 'Beregn stigningen i forhold til den oprindelige dosis.',
          definitions: [
            {
              symbol: 'D0',
              label: 'Oprindelig dosis',
              unit: 'IE',
            },
            {
              symbol: 'D1',
              label: 'Ny dosis',
              unit: 'IE',
            },
            {
              symbol: 'Stigning (%)',
              label: 'Relativ dosisstigning i procent',
              unit: '%',
            },
          ],
        },
        {
          variables: ['D0', 'D1'],
        },
        {
          expression: ['*', ['/', ['-', 'D1', 'D0'], 'D0'], 100],
          explanation: 'Beregn stigningen i forhold til den oprindelige dosis.',
        },
      ],
      safety: {
        clinical:
          'Insulin doseres i ordinerede enheder med egnet udstyr. Blodglucose, ordination og præparat skal kontrolleres; volumenberegningen står ikke alene.',
        simple:
          'Brug egnet udstyr i de ordinerede enheder og kontrollér ordination, præparat og relevante patientforhold.',
      },
      sourceIds: ['insulin-glargine', 'stps'],
      outputUnit: '%',
    },
    {
      id: 'medicinregning-e05-q06',
      elementId: 'e05',
      number: 6,
      category: 'conversion',
      difficulty: 'Øvet medicinregning',
      drug: 'Fentanyl',
      riskGroup: 'opioids',
      views: {
        clinical:
          'En patient med stærke smerter behandles med et fentanylplaster, som nominelt afgiver {{R}}.\n\nHvor mange milligram fentanyl svarer den nominelle afgivelse over {{t}} til?\n\nAngiv svaret i mg.',
        simple:
          'Et lægemiddel afgives nominelt med {{R}}.\n\nHvor mange milligram svarer afgivelsen over {{t}} til?',
      },
      variables: {
        R: {
          value: '25',
          unit: 'µg/time',
          display: '25 µg/time',
          literal: '25 µg/time',
          label: 'Nominel afgivelse',
          role: 'dose',
        },
        t: {
          value: '24',
          unit: 'timer',
          display: '24 timer',
          literal: '24 timer',
          label: 'Tid',
          role: 'time',
        },
      },
      expected: {
        value: '0.6',
        unit: 'mg',
      },
      rounding: null,
      formula: ['/', ['*', 'R', 't'], 1000],
      outputSymbol: 'D (mg)',
      hints: [
        {
          equations: [
            ['D (µg)', ['*', 'R', 't']],
            ['D (mg)', ['/', 'D (µg)', 1000]],
          ],
          explanation: 'Beregn den nominelle afgivelse i perioden og omregn derefter µg til mg.',
          definitions: [
            {
              symbol: 'R',
              label: 'Nominel afgivelse',
              unit: 'µg/time',
            },
            {
              symbol: 't',
              label: 'Tid',
              unit: 'timer',
            },
            {
              symbol: 'D (µg)',
              label: 'Lægemiddelmængde i mikrogram',
              unit: 'µg',
            },
            {
              symbol: 'D (mg)',
              label: 'Lægemiddelmængde i milligram',
              unit: 'mg',
            },
          ],
        },
        {
          variables: ['R', 't'],
        },
        {
          expression: ['/', ['*', 'R', 't'], 1000],
          explanation: 'Beregn den nominelle afgivelse i perioden og omregn derefter µg til mg.',
        },
      ],
      safety: {
        clinical:
          'Beregningen vedrører plasterets nominelle afgivelse, ikke det samlede lægemiddelindhold i plasteret.',
        simple:
          'Beregningen vedrører den nominelle afgivelse, ikke det samlede indhold i lægemiddelformen.',
      },
      sourceIds: ['fentanyl-patch', 'stps'],
      outputUnit: 'mg',
    },
    {
      id: 'medicinregning-e05-q07',
      elementId: 'e05',
      number: 7,
      category: 'body',
      difficulty: 'Øvet medicinregning',
      drug: 'Oxaliplatin',
      riskGroup: null,
      views: {
        clinical:
          'En patient med kræft skal have oxaliplatin efter en lægeordineret kemoterapiprotokol. Patienten er {{h}} høj og vejer {{m}}.\n\nDen ordinerede dosis er {{d}}.\n\nBeregn patientens kropsoverfladeareal med Mostellers formel og derefter den samlede dosis.\n\nAngiv dosis i mg afrundet til nærmeste hele mg. Afrund først slutresultatet.',
        simple:
          'En patient er {{h}} høj og vejer {{m}}. Den ordinerede dosis er {{d}}.\n\nAnvend Mostellers formel til beregning af kropsoverfladearealet.\n\nBeregn dosis i mg, afrundet til nærmeste hele mg. Afrund først slutresultatet.',
      },
      variables: {
        h: {
          value: '180',
          unit: 'cm',
          display: '180 cm',
          literal: '180 cm',
          label: 'Højde',
          role: 'height',
        },
        m: {
          value: '80',
          unit: 'kg',
          display: '80 kg',
          literal: '80 kg',
          label: 'Vægt',
          role: 'weight',
        },
        d: {
          value: '85',
          unit: 'mg/m²',
          display: '85 mg/m²',
          literal: '85 mg/m²',
          label: 'Dosis pr. kvadratmeter kropsoverflade',
          role: 'dose',
        },
      },
      expected: {
        value: '170',
        unit: 'mg',
      },
      rounding: {
        digits: 0,
        mode: 'half-up',
      },
      formula: ['*', 'd', ['sqrt', ['/', ['*', 'h', 'm'], 3600]]],
      outputSymbol: 'D',
      hints: [
        {
          equations: [
            ['BSA', ['sqrt', ['/', ['*', 'h', 'm'], 3600]]],
            ['D', ['*', 'd', 'BSA']],
          ],
          explanation:
            'Brug Mostellers formel. Bevar alle decimaler indtil den afsluttende afrunding.',
          definitions: [
            {
              symbol: 'h',
              label: 'Højde',
              unit: 'cm',
            },
            {
              symbol: 'm',
              label: 'Vægt',
              unit: 'kg',
            },
            {
              symbol: 'd',
              label: 'Dosis pr. kvadratmeter kropsoverflade',
              unit: 'mg/m²',
            },
            {
              symbol: 'BSA',
              label: 'Kropsoverfladeareal',
              unit: 'm²',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
          ],
        },
        {
          variables: ['h', 'm', 'd'],
        },
        {
          expression: ['*', 'd', ['sqrt', ['/', ['*', 'h', 'm'], 3600]]],
          explanation:
            'Brug Mostellers formel. Bevar alle decimaler indtil den afsluttende afrunding.',
        },
      ],
      safety: {
        clinical:
          'Kemoterapi følger en ordineret protokol med relevante patientkontroller. Beregningen alene afgør ikke, om behandling kan gives.',
        simple:
          'Behandlingen følger en ordineret protokol med relevante patientkontroller. Beregningen alene afgør ikke, om behandling kan gives.',
      },
      sourceIds: ['oxaliplatin', 'mosteller'],
      outputUnit: 'mg',
    },
    {
      id: 'medicinregning-e06-q01',
      elementId: 'e06',
      number: 1,
      category: 'solids',
      difficulty: 'Øvet medicinregning',
      drug: 'Methotrexat',
      riskGroup: 'methotrexate',
      views: {
        clinical:
          'En patient med reumatoid artritis får methotrexat {{D}} én gang ugentligt. Tabletterne har en styrke på {{S}}.\n\nHvor mange tabletter skal anvendes til {{k}} ugentlige administrationer?\n\nAngiv svaret i tabletter.',
        simple:
          'En patient skal have {{D}} af et lægemiddel én gang ugentligt. Tabletterne indeholder {{S}} pr. tablet.\n\nHvor mange tabletter skal anvendes til {{k}} ugentlige administrationer?',
      },
      variables: {
        D: {
          value: '17.5',
          unit: 'mg',
          display: '17,5 mg',
          literal: '17,5 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '2.5',
          unit: 'mg/tablet',
          display: '2,5 mg/tablet',
          literal: '2,5 mg',
          label: 'Styrke',
          role: 'strength',
        },
        k: {
          value: '4',
          unit: 'administrationer',
          display: '4 administrationer',
          literal: 'fire',
          label: 'Ugentlige administrationer',
          role: 'time',
        },
      },
      expected: {
        value: '28',
        unit: 'tablets',
      },
      rounding: null,
      formula: ['*', ['/', 'D', 'S'], 'k'],
      outputSymbol: 'N',
      hints: [
        {
          equations: [['N', ['*', ['/', 'D', 'S'], 'k']]],
          explanation:
            'Beregn antal tabletter pr. administration og gang med det relevante antal administrationer / dage.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/tablet',
            },
            {
              symbol: 'k',
              label: 'Ugentlige administrationer',
              unit: 'administrationer',
            },
            {
              symbol: 'N',
              label: 'Antal tabletter i den efterspurgte periode',
              unit: 'Tabletter',
            },
          ],
        },
        {
          variables: ['D', 'S', 'k'],
        },
        {
          expression: ['*', ['/', 'D', 'S'], 'k'],
          explanation:
            'Beregn antal tabletter pr. administration og gang med det relevante antal administrationer / dage.',
        },
      ],
      safety: {
        clinical:
          'Lavdosis methotrexat ved reumatoid artritis gives normalt ugentligt. Forveksling med daglig dosering kan være alvorlig.',
        simple:
          'Kontrollér det ugentlige doseringsinterval. Forveksling med daglig dosering kan være alvorlig.',
      },
      sourceIds: ['methotrexate', 'stps', 'methotrexate-safety'],
      outputUnit: 'Tabletter',
    },
    {
      id: 'medicinregning-e06-q02',
      elementId: 'e06',
      number: 2,
      category: 'liquids',
      difficulty: 'Øvet medicinregning',
      drug: 'Fentanyl',
      riskGroup: 'opioids',
      views: {
        clinical:
          'En patient skal have intravenøs fentanyl i forbindelse med en smertefuld procedure. Lægen har ordineret {{D}} fentanyl. Injektionsvæsken har en styrke på {{S}}.\n\nHvor stort et volumen svarer den ordinerede dosis til?\n\nAngiv svaret i ml.',
        simple:
          'En patient skal have {{D}} af et lægemiddel. Injektionsvæsken har en styrke på {{S}}.\n\nBeregn det nødvendige volumen i ml.',
      },
      variables: {
        D: {
          value: '0.075',
          unit: 'mg',
          display: '0,075 mg',
          literal: '0,075 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '50',
          unit: 'µg/ml',
          display: '50 µg/ml',
          literal: '50 µg/ml',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '1.5',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', ['*', 'D', 1000], 'S'],
      outputSymbol: 'V',
      hints: [
        {
          equations: [
            ['D (µg)', ['*', 'D', 1000]],
            ['V', ['/', 'D (µg)', 'S']],
          ],
          explanation: 'Omregn først dosis fra mg til µg og divider derefter med styrken.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'µg/ml',
            },
            {
              symbol: 'D (µg)',
              label: 'Lægemiddelmængde i mikrogram',
              unit: 'µg',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['D', 'S'],
        },
        {
          expression: ['/', ['*', 'D', 1000], 'S'],
          explanation: 'Omregn først dosis fra mg til µg og divider derefter med styrken.',
        },
      ],
      safety: {
        clinical:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand. En korrekt beregning er én del af sikker administration.',
        simple:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand.',
      },
      sourceIds: ['fentanyl', 'stps'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e06-q03',
      elementId: 'e06',
      number: 3,
      category: 'dilution',
      difficulty: 'Øvet medicinregning',
      drug: 'Noradrenalin',
      riskGroup: null,
      views: {
        clinical:
          'En patient med kredsløbssvigt skal have noradrenalin som kontinuerlig infusion. Til en beregningsøvelse skal der fremstilles {{V2}} infusionsopløsning med en koncentration på {{S2}}.\n\nStamopløsningen har en styrke på {{S1}}, angivet som noradrenalinbase.\n\nHvor mange ml stamopløsning skal anvendes?\n\nAngiv svaret i ml.',
        simple:
          'Du skal fremstille {{V2}} opløsning med en koncentration på {{S2}}. Stamopløsningen har en styrke på {{S1}}.\n\nHvor mange ml stamopløsning skal anvendes?',
      },
      variables: {
        S1: {
          value: '1',
          unit: 'mg/ml',
          display: '1 mg/ml',
          literal: '1 mg/ml',
          label: 'Startstyrke',
          role: 'strength',
        },
        S2: {
          value: '80',
          unit: 'µg/ml',
          display: '80 µg/ml',
          literal: '80 µg/ml',
          label: 'Ønsket styrke',
          role: 'strength',
        },
        V2: {
          value: '50',
          unit: 'ml',
          display: '50 ml',
          literal: '50 ml',
          label: 'Samlet slutvolumen',
          role: 'volume',
        },
      },
      expected: {
        value: '4',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', ['*', 'S2', 'V2'], ['*', 'S1', 1000]],
      outputSymbol: 'V1',
      hints: [
        {
          equations: [
            ['S1 (µg/ml)', ['*', 'S1', 1000]],
            ['V1', ['/', ['*', 'S2', 'V2'], 'S1 (µg/ml)']],
          ],
          explanation:
            'Begge koncentrationer skal anvende samme masseenhed før fortyndingsformlen bruges.',
          definitions: [
            {
              symbol: 'S1',
              label: 'Startstyrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'S2',
              label: 'Ønsket styrke',
              unit: 'µg/ml',
            },
            {
              symbol: 'V2',
              label: 'Samlet slutvolumen',
              unit: 'ml',
            },
            {
              symbol: 'S1 (µg/ml)',
              label: 'Stamopløsningens koncentration i mikrogram pr. milliliter',
              unit: 'µg/ml',
            },
            {
              symbol: 'V1',
              label: 'Volumen af stamopløsningen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['S1', 'S2', 'V2'],
        },
        {
          expression: ['/', ['*', 'S2', 'V2'], ['*', 'S1', 1000]],
          explanation:
            'Begge koncentrationer skal anvende samme masseenhed før fortyndingsformlen bruges.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['noradrenaline'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e06-q04',
      elementId: 'e06',
      number: 4,
      category: 'infusion',
      difficulty: 'Øvet medicinregning',
      drug: 'Insulin',
      riskGroup: 'diabetes',
      views: {
        clinical:
          'En patient med diabetisk ketoacidose behandles med intravenøs insulin efter en lægeordineret behandlingsprotokol. Infusionsopløsningen indeholder {{D}} insulin i et samlet volumen på {{V}}.\n\nDen aktuelle ordination er {{R}}.\n\nHvor mange ml/time skal infusionspumpen indstilles til?',
        simple:
          'En infusion indeholder {{D}} lægemiddel i et samlet volumen på {{V}}. Den ordinerede tilførsel er {{R}}.\n\nBeregn infusionshastigheden i ml/time.',
      },
      variables: {
        D: {
          value: '50',
          unit: 'IE',
          display: '50 IE',
          literal: '50 IE',
          label: 'Lægemiddelmængde i infusion',
          role: 'dose',
        },
        V: {
          value: '50',
          unit: 'ml',
          display: '50 ml',
          literal: '50 ml',
          label: 'Volumen',
          role: 'volume',
        },
        R: {
          value: '6',
          unit: 'IE/time',
          display: '6 IE/time',
          literal: '6 IE/time',
          label: 'Tilførsel',
          role: 'dose',
        },
      },
      expected: {
        value: '6',
        unit: 'ml_per_h',
      },
      rounding: null,
      formula: ['/', 'R', ['/', 'D', 'V']],
      outputSymbol: 'Q',
      hints: [
        {
          equations: [
            ['S', ['/', 'D', 'V']],
            ['Q', ['/', 'R', 'S']],
          ],
          explanation: 'Beregn infusionens styrke og divider den ordinerede tilførsel med styrken.',
          definitions: [
            {
              symbol: 'D',
              label: 'Lægemiddelmængde i infusion',
              unit: 'IE',
            },
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 'R',
              label: 'Tilførsel',
              unit: 'IE/time',
            },
            {
              symbol: 'S',
              label: 'Beregnet styrke',
              unit: 'IE/ml',
            },
            {
              symbol: 'Q',
              label: 'Infusionshastighed',
              unit: 'ml/time',
            },
          ],
        },
        {
          variables: ['D', 'V', 'R'],
        },
        {
          expression: ['/', 'R', ['/', 'D', 'V']],
          explanation: 'Beregn infusionens styrke og divider den ordinerede tilførsel med styrken.',
        },
      ],
      safety: {
        clinical:
          'Insulin doseres i ordinerede enheder med egnet udstyr. Blodglucose, ordination og præparat skal kontrolleres; volumenberegningen står ikke alene.',
        simple:
          'Brug egnet udstyr i de ordinerede enheder og kontrollér ordination, præparat og relevante patientforhold.',
      },
      sourceIds: ['insulin', 'stps'],
      outputUnit: 'ml/time',
    },
    {
      id: 'medicinregning-e06-q05',
      elementId: 'e06',
      number: 5,
      category: 'percent',
      difficulty: 'Øvet medicinregning',
      drug: 'Glucose',
      riskGroup: null,
      views: {
        clinical:
          'En patient med hypoglykæmi har fået ordineret {{D}} glucose intravenøst. Til beregningsøvelsen anvendes glucose {{p}}, angivet som masse/volumen-procent.\n\nHvor mange ml indeholder den ordinerede glucosemængde?\n\nAngiv svaret i ml.',
        simple:
          'En patient skal have {{D}} opløst stof. Opløsningen har en koncentration på {{p}} masse/volumen.\n\nBeregn det nødvendige volumen i ml.',
      },
      variables: {
        D: {
          value: '20',
          unit: 'g',
          display: '20 g',
          literal: '20 g',
          label: 'Dosis',
          role: 'dose',
        },
        p: {
          value: '10',
          unit: '%',
          display: '10 %',
          literal: '10 %',
          label: 'Koncentration',
          role: 'strength',
        },
      },
      expected: {
        value: '200',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', 'D', ['/', 'p', 100]],
      outputSymbol: 'V',
      hints: [
        {
          equations: [
            ['S (g/ml)', ['/', 'p', 100]],
            ['V', ['/', 'D', 'S (g/ml)']],
          ],
          explanation:
            'Omregn masse/volumen-procent til g/ml og divider den ordinerede mængde med styrken.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'g',
            },
            {
              symbol: 'p',
              label: 'Koncentration',
              unit: '%',
            },
            {
              symbol: 'S (g/ml)',
              label: 'Koncentration i gram pr. milliliter',
              unit: 'g/ml',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['D', 'p'],
        },
        {
          expression: ['/', 'D', ['/', 'p', 100]],
          explanation:
            'Omregn masse/volumen-procent til g/ml og divider den ordinerede mængde med styrken.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['glucose'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e06-q06',
      elementId: 'e06',
      number: 6,
      category: 'conversion',
      difficulty: 'Øvet medicinregning',
      drug: 'Kaliumchlorid',
      riskGroup: 'potassium',
      views: {
        clinical:
          'En patient med hypokaliæmi skal have kaliumchlorid. I en beregningsøvelse er den samlede lægemiddelmængde {{D}} kaliumchlorid.\n\nHvor mange millimol svarer det til?\n\nAngiv svaret i mmol.',
        simple: 'En stofmængde er {{D}}.\n\nOmregn stofmængden til mmol.',
      },
      variables: {
        D: {
          value: '0.02',
          unit: 'mol',
          display: '0,02 mol',
          literal: '0,02 mol',
          label: 'Dosis',
          role: 'dose',
        },
      },
      expected: {
        value: '20',
        unit: 'mmol',
      },
      rounding: null,
      formula: ['*', 'D', 1000],
      outputSymbol: 'D (omregnet)',
      hints: [
        {
          equations: [['D (omregnet)', ['*', 'D', 1000]]],
          explanation: 'Gang med omregningsfaktoren 1.000 mellem de angivne enheder.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mol',
            },
            {
              symbol: 'D (omregnet)',
              label: 'Lægemiddelmængde efter enhedsomregning',
              unit: 'mmol',
            },
          ],
        },
        {
          variables: ['D'],
        },
        {
          expression: ['*', 'D', 1000],
          explanation: 'Gang med omregningsfaktoren 1.000 mellem de angivne enheder.',
        },
      ],
      safety: {
        clinical:
          'Kaliumkoncentrat skal fortyndes før intravenøs infusion. Kontrollér ordination, slutkoncentration, administrationsvej og infusionshastighed.',
        simple:
          'Koncentratet skal fortyndes før intravenøs infusion. Kontrollér ordination, slutkoncentration, administrationsvej og infusionshastighed.',
      },
      sourceIds: ['potassium', 'stps'],
      outputUnit: 'mmol',
    },
    {
      id: 'medicinregning-e06-q07',
      elementId: 'e06',
      number: 7,
      category: 'body',
      difficulty: 'Øvet medicinregning',
      drug: 'Paracetamol',
      riskGroup: null,
      views: {
        clinical:
          'Et barn med smerter vejer {{m}}. Lægen har ordineret en enkeltdosis paracetamol på {{d}}. Den orale opløsning har en styrke på {{S}}.\n\nHvor mange ml skal barnet have?\n\nAngiv svaret i ml.',
        simple:
          'En patient vejer {{m}}. Den ordinerede enkeltdosis er {{d}}. Lægemidlets styrke er {{S}}.\n\nBeregn det nødvendige volumen i ml.',
      },
      variables: {
        d: {
          value: '15',
          unit: 'mg/kg',
          display: '15 mg/kg',
          literal: '15 mg/kg',
          label: 'Dosis pr. kilogram kropsvægt',
          role: 'dose',
        },
        m: {
          value: '18',
          unit: 'kg',
          display: '18 kg',
          literal: '18 kg',
          label: 'Vægt',
          role: 'weight',
        },
        S: {
          value: '24',
          unit: 'mg/ml',
          display: '24 mg/ml',
          literal: '24 mg/ml',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '11.25',
        unit: 'ml',
      },
      rounding: null,
      formula: ['/', ['*', 'd', 'm'], 'S'],
      outputSymbol: 'V',
      hints: [
        {
          equations: [
            ['D', ['*', 'd', 'm']],
            ['V', ['/', 'D', 'S']],
          ],
          explanation: 'Beregn først dosis i mg og divider derefter med styrken i mg/ml.',
          definitions: [
            {
              symbol: 'd',
              label: 'Dosis pr. kilogram kropsvægt',
              unit: 'mg/kg',
            },
            {
              symbol: 'm',
              label: 'Vægt',
              unit: 'kg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['d', 'm', 'S'],
        },
        {
          expression: ['/', ['*', 'd', 'm'], 'S'],
          explanation: 'Beregn først dosis i mg og divider derefter med styrken i mg/ml.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['paracetamol'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e07-q01',
      elementId: 'e07',
      number: 1,
      category: 'solids',
      difficulty: 'Eksamenslignende træning',
      drug: 'Digoxin',
      riskGroup: 'digoxin',
      views: {
        clinical:
          'En patient med atrieflimren er i behandling med digoxin. Lægen har ordineret {{D}} én gang dagligt. Tabletterne har en styrke på {{S}}.\n\nHvor mange tabletter skal patienten have i alt over {{k}}?\n\nAngiv svaret i tabletter.',
        simple:
          'En patient skal have {{D}} af et lægemiddel én gang dagligt. Tabletstyrken er {{S}}.\n\nHvor mange tabletter skal patienten have over {{k}}?',
      },
      variables: {
        D: {
          value: '0.125',
          unit: 'mg',
          display: '0,125 mg',
          literal: '0,125 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '62.5',
          unit: 'µg/tablet',
          display: '62,5 µg/tablet',
          literal: '62,5 µg',
          label: 'Styrke',
          role: 'strength',
        },
        k: {
          value: '7',
          unit: 'administrationer',
          display: '7 administrationer',
          literal: '7 dage',
          label: 'Dage med én daglig administration',
          role: 'time',
        },
      },
      expected: {
        value: '14',
        unit: 'tablets',
      },
      rounding: null,
      formula: ['*', ['/', ['*', 'D', 1000], 'S'], 'k'],
      outputSymbol: 'N',
      hints: [
        {
          equations: [
            ['D (µg)', ['*', 'D', 1000]],
            ['N', ['*', ['/', 'D (µg)', 'S'], 'k']],
          ],
          explanation:
            'Omregn dosis til µg. Beregn tabletter pr. dag og gang med de syv daglige administrationer.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'µg/tablet',
            },
            {
              symbol: 'k',
              label: 'Dage med én daglig administration',
              unit: 'administrationer',
            },
            {
              symbol: 'D (µg)',
              label: 'Lægemiddelmængde i mikrogram',
              unit: 'µg',
            },
            {
              symbol: 'N',
              label: 'Antal tabletter i den efterspurgte periode',
              unit: 'Tabletter',
            },
          ],
        },
        {
          variables: ['D', 'S', 'k'],
        },
        {
          expression: ['*', ['/', ['*', 'D', 1000], 'S'], 'k'],
          explanation:
            'Omregn dosis til µg. Beregn tabletter pr. dag og gang med de syv daglige administrationer.',
        },
      ],
      safety: {
        clinical:
          'Digoxin kræver særlig opmærksomhed på styrke, ordination, nyrefunktion og relevant monitorering.',
        simple: 'Kontrollér styrke, ordination, nyrefunktion og relevant monitorering.',
      },
      sourceIds: ['digoxin', 'stps'],
      outputUnit: 'Tabletter',
    },
    {
      id: 'medicinregning-e07-q02',
      elementId: 'e07',
      number: 2,
      category: 'liquids',
      difficulty: 'Eksamenslignende træning',
      drug: 'Morfin',
      riskGroup: 'opioids',
      views: {
        clinical:
          'En patient med stærke postoperative smerter har fået ordineret {{D}} morfin intravenøst. Den klargjorte injektionsopløsning har en styrke på {{S}}.\n\nPatienten har allerede fået {{Va}} som del af den aktuelle ordinerede dosis.\n\nHvor mange ml mangler der at blive administreret for at nå den ordinerede dosis?\n\nAngiv svaret i ml.',
        simple:
          'En patient skal have i alt {{D}} af et lægemiddel. Opløsningen har en styrke på {{S}}.\n\nDer er allerede administreret {{Va}} som del af den aktuelle dosis.\n\nHvor mange ml mangler der at blive administreret?',
      },
      variables: {
        D: {
          value: '3',
          unit: 'mg',
          display: '3 mg',
          literal: '3 mg',
          label: 'Dosis',
          role: 'dose',
        },
        S: {
          value: '2',
          unit: 'mg/ml',
          display: '2 mg/ml',
          literal: '2 mg/ml',
          label: 'Styrke',
          role: 'strength',
        },
        Va: {
          value: '0.5',
          unit: 'ml',
          display: '0,5 ml',
          literal: '0,5 ml',
          label: 'Allerede administreret',
          role: 'volume',
        },
      },
      expected: {
        value: '1',
        unit: 'ml',
      },
      rounding: null,
      formula: ['-', ['/', 'D', 'S'], 'Va'],
      outputSymbol: 'V (rest)',
      hints: [
        {
          equations: [
            ['V (total)', ['/', 'D', 'S']],
            ['V (rest)', ['-', 'V (total)', 'Va']],
          ],
          explanation:
            'Beregn det samlede ordinerede volumen og træk det allerede administrerede volumen fra.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'Va',
              label: 'Allerede administreret',
              unit: 'ml',
            },
            {
              symbol: 'V (total)',
              label: 'Samlet beregnet dosisvolumen',
              unit: 'ml',
            },
            {
              symbol: 'V (rest)',
              label: 'Resterende volumen, der skal gives',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['D', 'S', 'Va'],
        },
        {
          expression: ['-', ['/', 'D', 'S'], 'Va'],
          explanation:
            'Beregn det samlede ordinerede volumen og træk det allerede administrerede volumen fra.',
        },
      ],
      safety: {
        clinical:
          'En faktisk supplerende administration kræver også vurdering af patienten og kontrol af den aktuelle ordination.',
        simple:
          'En faktisk supplerende administration kræver også vurdering af patienten og kontrol af den aktuelle ordination.',
      },
      sourceIds: ['morphine', 'stps'],
      outputUnit: 'ml',
    },
    {
      id: 'medicinregning-e07-q03',
      elementId: 'e07',
      number: 3,
      category: 'dilution',
      difficulty: 'Eksamenslignende træning',
      drug: 'Anidulafungin',
      riskGroup: null,
      views: {
        clinical:
          'En patient med invasiv svampeinfektion skal behandles med anidulafungin. Et hætteglas med {{D}} tørstof rekonstitueres med {{V1}} sterilt vand. I denne beregningsopgave er stamopløsningens samlede volumen {{V1}}.\n\nHele stamopløsningen overføres til {{Vt}} kompatibel infusionsvæske. Det samlede slutvolumen er dermed {{V2}}.\n\nHvad bliver styrken af infusionsopløsningen?\n\nAngiv svaret i µg/ml afrundet til to decimaler.',
        simple:
          '{{D}} tørstof rekonstitueres til et samlet volumen på {{V1}}. Hele stamopløsningen tilsættes {{Vt}} infusionsvæske, så slutvolumen bliver {{V2}}.\n\nBeregn den endelige styrke i µg/ml, afrundet til to decimaler.',
      },
      variables: {
        D: {
          value: '100',
          unit: 'mg',
          display: '100 mg',
          literal: '100 mg',
          label: 'Dosis',
          role: 'dose',
        },
        V1: {
          value: '30',
          unit: 'ml',
          display: '30 ml',
          literal: '30 ml',
          label: 'Startvolumen',
          role: 'volume',
        },
        Vt: {
          value: '100',
          unit: 'ml',
          display: '100 ml',
          literal: '100 ml',
          label: 'Tilsat volumen',
          role: 'volume',
        },
        V2: {
          value: '130',
          unit: 'ml',
          display: '130 ml',
          literal: '130 ml',
          label: 'Samlet slutvolumen',
          role: 'volume',
        },
      },
      expected: {
        value: '769.23',
        unit: 'ug_per_ml',
      },
      rounding: {
        digits: 2,
        mode: 'half-up',
      },
      formula: ['/', ['*', 'D', 1000], ['+', 'V1', 'Vt']],
      outputSymbol: 'S2',
      hints: [
        {
          equations: [
            ['D (µg)', ['*', 'D', 1000]],
            ['V2', ['+', 'V1', 'Vt']],
            ['S2', ['/', 'D (µg)', 'V2']],
          ],
          explanation:
            'Omregn mg til µg. Læg de oplyste volumener sammen og afrund først slutresultatet.',
          definitions: [
            {
              symbol: 'D',
              label: 'Dosis',
              unit: 'mg',
            },
            {
              symbol: 'V1',
              label: 'Startvolumen',
              unit: 'ml',
            },
            {
              symbol: 'Vt',
              label: 'Tilsat volumen',
              unit: 'ml',
            },
            {
              symbol: 'V2',
              label: 'Samlet slutvolumen',
              unit: 'ml',
            },
            {
              symbol: 'D (µg)',
              label: 'Lægemiddelmængde i mikrogram',
              unit: 'µg',
            },
            {
              symbol: 'S2',
              label: 'Koncentration efter fortynding',
              unit: 'µg/ml',
            },
          ],
        },
        {
          variables: ['D', 'V1', 'Vt', 'V2'],
        },
        {
          expression: ['/', ['*', 'D', 1000], ['+', 'V1', 'Vt']],
          explanation:
            'Omregn mg til µg. Læg de oplyste volumener sammen og afrund først slutresultatet.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['anidulafungin'],
      outputUnit: 'µg/ml',
    },
    {
      id: 'medicinregning-e07-q04',
      elementId: 'e07',
      number: 4,
      category: 'infusion',
      difficulty: 'Eksamenslignende træning',
      drug: 'Noradrenalin',
      riskGroup: null,
      views: {
        clinical:
          'En patient med septisk shock får noradrenalin som kontinuerlig intravenøs infusion. Patienten vejer {{m}}.\n\nLægen har ordineret {{d}}.\n\nDen færdige infusionsopløsning indeholder {{D}} noradrenalinbase i et samlet volumen på {{V}}.\n\nHvilken hastighed skal infusionspumpen indstilles til?\n\nAngiv svaret i ml/time afrundet til én decimal.',
        simple:
          'En patient vejer {{m}}. Den ordinerede tilførsel er {{d}}.\n\nInfusionsopløsningen indeholder {{D}} lægemiddel i et samlet volumen på {{V}}.\n\nBeregn infusionshastigheden i ml/time, afrundet til én decimal.',
      },
      variables: {
        d: {
          value: '0.08',
          unit: 'µg/kg/min',
          display: '0,08 µg/kg/min',
          literal: '0,08 µg/kg/min',
          label: 'Dosis pr. kilogram kropsvægt',
          role: 'dose',
        },
        m: {
          value: '75',
          unit: 'kg',
          display: '75 kg',
          literal: '75 kg',
          label: 'Vægt',
          role: 'weight',
        },
        D: {
          value: '4',
          unit: 'mg',
          display: '4 mg',
          literal: '4 mg',
          label: 'Lægemiddelmængde i infusion',
          role: 'dose',
        },
        V: {
          value: '50',
          unit: 'ml',
          display: '50 ml',
          literal: '50 ml',
          label: 'Volumen',
          role: 'volume',
        },
      },
      expected: {
        value: '4.5',
        unit: 'ml_per_h',
      },
      rounding: {
        digits: 1,
        mode: 'half-up',
      },
      formula: ['/', ['*', 'd', 'm', 60], ['/', ['*', 'D', 1000], 'V']],
      outputSymbol: 'Q',
      hints: [
        {
          equations: [
            ['R (µg/min)', ['*', 'd', 'm']],
            ['R (µg/time)', ['*', 'R (µg/min)', 60]],
            ['S (µg/ml)', ['/', ['*', 'D', 1000], 'V']],
            ['Q', ['/', 'R (µg/time)', 'S (µg/ml)']],
          ],
          explanation:
            'Beregn tilførslen pr. time og infusionens styrke i samme masseenhed. Afrund til sidst.',
          definitions: [
            {
              symbol: 'd',
              label: 'Dosis pr. kilogram kropsvægt',
              unit: 'µg/kg/min',
            },
            {
              symbol: 'm',
              label: 'Vægt',
              unit: 'kg',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde i infusion',
              unit: 'mg',
            },
            {
              symbol: 'V',
              label: 'Volumen',
              unit: 'ml',
            },
            {
              symbol: 'R (µg/min)',
              label: 'Ordineret tilførsel i mikrogram pr. minut',
              unit: 'µg/min',
            },
            {
              symbol: 'R (µg/time)',
              label: 'Ordineret tilførsel i mikrogram pr. time',
              unit: 'µg/time',
            },
            {
              symbol: 'S (µg/ml)',
              label: 'Koncentration i mikrogram pr. milliliter',
              unit: 'µg/ml',
            },
            {
              symbol: 'Q',
              label: 'Infusionshastighed',
              unit: 'ml/time',
            },
          ],
        },
        {
          variables: ['d', 'm', 'D', 'V'],
        },
        {
          expression: ['/', ['*', 'd', 'm', 60], ['/', ['*', 'D', 1000], 'V']],
          explanation:
            'Beregn tilførslen pr. time og infusionens styrke i samme masseenhed. Afrund til sidst.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['noradrenaline'],
      outputUnit: 'ml/time',
    },
    {
      id: 'medicinregning-e07-q05',
      elementId: 'e07',
      number: 5,
      category: 'percent',
      difficulty: 'Eksamenslignende træning',
      drug: 'Morfin',
      riskGroup: 'opioids',
      views: {
        clinical:
          'En patient med stærke smerter får morfin. Den hidtidige ordinerede døgn­dosis er {{D0}}. Efter lægelig vurdering reduceres dosis først med {{p1}}.\n\nVed en senere vurdering reduceres den nye dosis med yderligere {{p2}}.\n\nHvad er den samlede procentvise reduktion i forhold til den oprindelige døgn­dosis?\n\nAngiv svaret i %.',
        simple:
          'En lægemiddeldosis på {{D0}} reduceres først med {{p1}}. Den nye dosis reduceres derefter med yderligere {{p2}}.\n\nBeregn den samlede procentvise reduktion i forhold til den oprindelige dosis.',
      },
      variables: {
        D0: {
          value: '60',
          unit: 'mg',
          display: '60 mg',
          literal: '60 mg',
          label: 'Oprindelig dosis',
          role: 'dose',
        },
        p1: {
          value: '25',
          unit: '%',
          display: '25 %',
          literal: '25 %',
          label: 'Første reduktion',
          role: 'strength',
        },
        p2: {
          value: '20',
          unit: '%',
          display: '20 %',
          literal: '20 %',
          label: 'Anden reduktion',
          role: 'strength',
        },
      },
      expected: {
        value: '40',
        unit: 'percent',
      },
      rounding: null,
      formula: [
        '*',
        [
          '/',
          ['-', 'D0', ['*', 'D0', ['-', 1, ['/', 'p1', 100]], ['-', 1, ['/', 'p2', 100]]]],
          'D0',
        ],
        100,
      ],
      outputSymbol: 'Samlet reduktion (%)',
      hints: [
        {
          equations: [
            ['D1', ['*', 'D0', ['-', 1, ['/', 'p1', 100]]]],
            ['D2', ['*', 'D1', ['-', 1, ['/', 'p2', 100]]]],
            ['Samlet reduktion (%)', ['*', ['/', ['-', 'D0', 'D2'], 'D0'], 100]],
          ],
          explanation:
            'Den anden reduktion beregnes af den nye dosis. Procenterne skal ikke lægges sammen.',
          definitions: [
            {
              symbol: 'D0',
              label: 'Oprindelig dosis',
              unit: 'mg',
            },
            {
              symbol: 'p1',
              label: 'Første reduktion',
              unit: '%',
            },
            {
              symbol: 'p2',
              label: 'Anden reduktion',
              unit: '%',
            },
            {
              symbol: 'D1',
              label: 'Dosis efter den første reduktion',
              unit: 'mg',
            },
            {
              symbol: 'D2',
              label: 'Dosis efter den anden reduktion',
              unit: 'mg',
            },
            {
              symbol: 'Samlet reduktion (%)',
              label: 'Samlet relativ dosisreduktion',
              unit: '%',
            },
          ],
        },
        {
          variables: ['D0', 'p1', 'p2'],
        },
        {
          expression: [
            '*',
            [
              '/',
              ['-', 'D0', ['*', 'D0', ['-', 1, ['/', 'p1', 100]], ['-', 1, ['/', 'p2', 100]]]],
              'D0',
            ],
            100,
          ],
          explanation:
            'Den anden reduktion beregnes af den nye dosis. Procenterne skal ikke lægges sammen.',
        },
      ],
      safety: {
        clinical:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand. En korrekt beregning er én del af sikker administration.',
        simple:
          'Kontrollér ordination, koncentration, administrationsvej og patientens kliniske tilstand.',
      },
      sourceIds: ['morphine', 'stps'],
      outputUnit: '%',
    },
    {
      id: 'medicinregning-e07-q06',
      elementId: 'e07',
      number: 6,
      category: 'conversion',
      difficulty: 'Eksamenslignende træning',
      drug: 'Noradrenalin',
      riskGroup: null,
      views: {
        clinical:
          'En patient på intensivafdelingen får noradrenalin med en tilførsel på {{R}}. Patienten vejer {{m}}.\n\nOmregn tilførslen til mikrogram pr. kg pr. minut.\n\nAngiv svaret i µg/kg/min afrundet til tre decimaler.',
        simple:
          'En patient vejer {{m}} og får et lægemiddel med en tilførsel på {{R}}.\n\nOmregn til µg/kg/min, afrundet til tre decimaler.',
      },
      variables: {
        R: {
          value: '0.36',
          unit: 'mg/time',
          display: '0,36 mg/time',
          literal: '0,36 mg/time',
          label: 'Tilførsel',
          role: 'dose',
        },
        m: {
          value: '80',
          unit: 'kg',
          display: '80 kg',
          literal: '80 kg',
          label: 'Vægt',
          role: 'weight',
        },
      },
      expected: {
        value: '0.075',
        unit: 'ug_per_kg_per_min',
      },
      rounding: {
        digits: 3,
        mode: 'half-up',
      },
      formula: ['/', ['*', 'R', 1000], ['*', 60, 'm']],
      outputSymbol: 'Tilførsel (µg/kg/min)',
      hints: [
        {
          equations: [['Tilførsel (µg/kg/min)', ['/', ['*', 'R', 1000], ['*', 60, 'm']]]],
          explanation: 'Omregn mg til µg og divider med både minutter pr. time og kropsvægt.',
          definitions: [
            {
              symbol: 'R',
              label: 'Tilførsel',
              unit: 'mg/time',
            },
            {
              symbol: 'm',
              label: 'Vægt',
              unit: 'kg',
            },
            {
              symbol: 'Tilførsel (µg/kg/min)',
              label: 'Tilført lægemiddelmængde pr. kilogram pr. minut',
              unit: 'µg/kg/min',
            },
          ],
        },
        {
          variables: ['R', 'm'],
        },
        {
          expression: ['/', ['*', 'R', 1000], ['*', 60, 'm']],
          explanation: 'Omregn mg til µg og divider med både minutter pr. time og kropsvægt.',
        },
      ],
      safety: {
        clinical: '',
        simple: '',
      },
      sourceIds: ['noradrenaline'],
      outputUnit: 'µg/kg/min',
    },
    {
      id: 'medicinregning-e07-q07',
      elementId: 'e07',
      number: 7,
      category: 'body',
      difficulty: 'Eksamenslignende træning',
      drug: 'Fluorouracil',
      riskGroup: null,
      views: {
        clinical:
          'En patient med kræft skal have intravenøs fluorouracil efter en lægeordineret kemoterapiprotokol.\n\nPatienten er {{h}} høj og vejer {{m}}. Den ordinerede dosis er {{d}}.\n\nInjektionsvæsken har en styrke på {{S}}.\n\nBeregn kropsoverfladearealet med Mostellers formel og derefter det volumen af injektionsvæsken, som indeholder den ordinerede dosis.\n\nAngiv svaret i ml afrundet til to decimaler. Afrund først slutresultatet.',
        simple:
          'En patient er {{h}} høj og vejer {{m}}. Den ordinerede dosis er {{d}}. Lægemidlets styrke er {{S}}.\n\nAnvend Mostellers formel til beregning af kropsoverfladearealet.\n\nBeregn det nødvendige volumen i ml, afrundet til to decimaler. Afrund først slutresultatet.',
      },
      variables: {
        h: {
          value: '170',
          unit: 'cm',
          display: '170 cm',
          literal: '170 cm',
          label: 'Højde',
          role: 'height',
        },
        m: {
          value: '72',
          unit: 'kg',
          display: '72 kg',
          literal: '72 kg',
          label: 'Vægt',
          role: 'weight',
        },
        d: {
          value: '400',
          unit: 'mg/m²',
          display: '400 mg/m²',
          literal: '400 mg/m²',
          label: 'Dosis pr. kvadratmeter kropsoverflade',
          role: 'dose',
        },
        S: {
          value: '50',
          unit: 'mg/ml',
          display: '50 mg/ml',
          literal: '50 mg/ml',
          label: 'Styrke',
          role: 'strength',
        },
      },
      expected: {
        value: '14.75',
        unit: 'ml',
      },
      rounding: {
        digits: 2,
        mode: 'half-up',
      },
      formula: ['/', ['*', 'd', ['sqrt', ['/', ['*', 'h', 'm'], 3600]]], 'S'],
      outputSymbol: 'V',
      hints: [
        {
          equations: [
            ['BSA', ['sqrt', ['/', ['*', 'h', 'm'], 3600]]],
            ['D', ['*', 'd', 'BSA']],
            ['V', ['/', 'D', 'S']],
          ],
          explanation:
            'Brug Mostellers formel, beregn dosis og divider med styrken. Afrund kun slutresultatet.',
          definitions: [
            {
              symbol: 'h',
              label: 'Højde',
              unit: 'cm',
            },
            {
              symbol: 'm',
              label: 'Vægt',
              unit: 'kg',
            },
            {
              symbol: 'd',
              label: 'Dosis pr. kvadratmeter kropsoverflade',
              unit: 'mg/m²',
            },
            {
              symbol: 'S',
              label: 'Styrke',
              unit: 'mg/ml',
            },
            {
              symbol: 'BSA',
              label: 'Kropsoverfladeareal',
              unit: 'm²',
            },
            {
              symbol: 'D',
              label: 'Lægemiddelmængde',
              unit: 'mg',
            },
            {
              symbol: 'V',
              label: 'Nødvendigt volumen',
              unit: 'ml',
            },
          ],
        },
        {
          variables: ['h', 'm', 'd', 'S'],
        },
        {
          expression: ['/', ['*', 'd', ['sqrt', ['/', ['*', 'h', 'm'], 3600]]], 'S'],
          explanation:
            'Brug Mostellers formel, beregn dosis og divider med styrken. Afrund kun slutresultatet.',
        },
      ],
      safety: {
        clinical:
          'Kemoterapi følger en ordineret protokol med relevante patientkontroller. Beregningen alene afgør ikke, om behandling kan gives.',
        simple:
          'Behandlingen følger en ordineret protokol med relevante patientkontroller. Beregningen alene afgør ikke, om behandling kan gives.',
      },
      sourceIds: ['fluorouracil', 'mosteller'],
      outputUnit: 'ml',
    },
  ],
  sources: [
    {
      id: 'stps',
      title: 'Styrelsen for Patientsikkerhed – syv risikosituationslægemiddelgrupper',
      url: 'https://stps.dk/sundhedsfaglig/viola-viden-og-laering/risikoomraader/risikosituationslaegemidler',
      checked: 'Officiel gruppering; også andre lægemidler kan kræve skærpet opmærksomhed.',
      accessed: '2026-11-30',
    },
    {
      id: 'paracetamol',
      title: 'Medicin.dk – Panodil / Panodil Junior',
      url: 'https://pro.medicin.dk/medicin/praeparater/670',
      checked: '500mg tabletter;24mg/ml oral suspension. Børnedoser er fiktive enkeltordinationer.',
      accessed: '2026-11-30',
    },
    {
      id: 'morphine',
      title: 'Medicin.dk – Morfin SAD',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/3091',
      checked:
        '10mg/ml injektionsvæske; fortyndinger er beregningsøvelser med angivne slutvolumener.',
      accessed: '2026-11-30',
    },
    {
      id: 'saline',
      title: 'Medicin.dk – isotoniske opløsnings- og fortyndingsvæsker',
      url: 'https://pro.medicin.dk/Laegemiddelgrupper/Grupper/315010',
      checked: '0,9% masse/volumen svarer til9mg/ml; samlede infusionsvolumener gives i opgaverne.',
      accessed: '2026-11-30',
    },
    {
      id: 'gentamicin',
      title: 'Medicin.dk – Gentamicin Panpharma',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/9933',
      checked:
        '40 mg/ml injektions-/infusionsvæske. Børnedosering 3–5 mg/kg/døgn i den konsulterede tekst. Opgave 4.2 giver 20.000 µg = 20 mg til et to måneder gammelt barn på 4 kg som en fiktiv enkeltordination, ikke en generel behandlingsanvisning.',
      accessed: '2026-11-30',
    },
    {
      id: 'methotrexate',
      title: 'Medicin.dk – Methotrexat Sandoz',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/4710',
      checked: '2,5mg tabletter og ugentlig lavdosisbehandling ved reumatoid artritis.',
      accessed: '2026-11-30',
    },
    {
      id: 'methotrexate-safety',
      title: 'Lægemiddelstyrelsen – korrekt styrke og ugentlig methotrexat',
      url: 'https://laegemiddelstyrelsen.dk/da/nyheder/2025/risiko-for-alvorlige-bivirkninger-ved-for-hoej-dosis-methotrexat-tabletter/',
      checked: '2,5mg og10mg er forskellige styrker; de anvendte regneøvelser forudsætter2,5mg.',
      accessed: '2026-11-30',
    },
    {
      id: 'insulin',
      title: 'Medicin.dk – Actrapid',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/3234',
      checked: 'Humant insulin100IE/ml; fiktive ordinationer, ikke et generelt DKA-regime.',
      accessed: '2026-11-30',
    },
    {
      id: 'furosemide',
      title: 'Medicin.dk – furosemid',
      url: 'https://min.medicin.dk/medicin/indholdsstoffer/489',
      checked: 'Injektions-/infusionsvæske10mg/ml; lægeordineret dosisændring i procentopgaven.',
      accessed: '2026-11-30',
    },
    {
      id: 'glucose',
      title: 'Medicin.dk – Glucos Fresenius Kabi',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/202',
      checked: 'Infusionsvæske50mg/ml og100mg/ml;5% og10% masse/volumen.',
      accessed: '2026-11-30',
    },
    {
      id: 'cefuroxime',
      title: 'Medicin.dk – Cefuroxim Fresenius Kabi',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/5988',
      checked:
        'Intravenøst cefuroxim og infusion i50/100ml; opgaven angiver allerede færdigt samlet volumen og ordineret tid.',
      accessed: '2026-11-30',
    },
    {
      id: 'enoxaparin',
      title: 'EMA – Inhixa, dansk produktinformation',
      url: 'https://www.ema.europa.eu/da/documents/product-information/inhixa-epar-product-information_da.pdf',
      checked:
        'Enoxaparin100mg/ml og vægtbaseret dosering; ingen automatisk tilladelse til administration.',
      accessed: '2026-11-30',
    },
    {
      id: 'metformin',
      title: 'Medicin.dk – metformin',
      url: 'https://pro.medicin.dk/Laegemiddelgrupper/Grupper/35030',
      checked:
        'Almindelige500mg filmovertrukne tabletter; ingen deling af depottabletter forudsættes.',
      accessed: '2026-11-30',
    },
    {
      id: 'potassium',
      title: 'Medicin.dk – Kaliumklorid SAD koncentrat',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/3757',
      checked: '1mmol/ml koncentrat; skal fortyndes før intravenøs infusion.',
      accessed: '2026-11-30',
    },
    {
      id: 'lidocaine',
      title: 'Medicin.dk – Lidokain SAD',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/3760',
      checked: 'Deklareret styrke10mg/ml; procentopgaven angiver eksplicit masse/volumen.',
      accessed: '2026-11-30',
    },
    {
      id: 'fentanyl',
      title: 'Medicin.dk – Fentanyl B. Braun',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/4608',
      checked:
        'Injektionsvæske50µg/ml; administration i overvåget klinisk kontekst efter ordination.',
      accessed: '2026-11-30',
    },
    {
      id: 'fentanyl-spc',
      title: 'Dansk produktresumé – Fentanyl B. Braun',
      url: 'https://www.bbraun.dk/content/dam/catalog/bbraun/bbraunProductCatalog/CW_DK/da-dk/b219/smpc-fentanyl.pdf',
      checked: 'Deklareret50µg fentanyl/ml; forskel på base og citratsalt.',
      accessed: '2026-11-30',
    },
    {
      id: 'fentanyl-patch',
      title: 'Medicin.dk – Fentanyl Sandoz',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/6271',
      checked: 'Nominel afgivelse25µg/time; totalindholdet i plasteret er noget andet.',
      accessed: '2026-11-30',
    },
    {
      id: 'fluorouracil',
      title: 'Medicin.dk – Fluorouracil Accord',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/7056',
      checked: '50mg/ml og protokolafhængig overfladebaseret behandling.',
      accessed: '2026-11-30',
    },
    {
      id: 'apixaban',
      title: 'Medicin.dk – Eliquis',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/6441',
      checked:
        '2,5mg og5mg tabletter. Opgaven giver en konkret5mg×2-ordination; ingen tablet deles.',
      accessed: '2026-11-30',
    },
    {
      id: 'digoxin',
      title: 'Medicin.dk – Digoxin DAK',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/223',
      checked: '62,5µg tabletter; styrkeforveksling er en kendt risiko.',
      accessed: '2026-11-30',
    },
    {
      id: 'noradrenaline',
      title: 'Dansk indlægsseddel – Noradrenalin Fresenius Kabi',
      url: 'https://indlaegssedler.pipeksport.dk/indlaegssedler/indlaegsseddel/314233',
      checked:
        '1mg noradrenalinbase/ml svarer til2mg tartrat/ml. Alle opgaver regner konsekvent på base.',
      accessed: '2026-11-30',
    },
    {
      id: 'amoxicillin',
      title: 'Sundhed.dk / Medicin.dk – amoxicillin',
      url: 'https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5088',
      checked:
        'Vægtbaseret børnedosering fordelt på enkeltdoser; den konkrete ordination er givet i opgaven.',
      accessed: '2026-11-30',
    },
    {
      id: 'prednisolone',
      title: 'Medicin.dk – Prednisolon EQL Pharma',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/2582',
      checked: '5mg tabletter; alle regneøvelsens tabletantal er hele tabletter.',
      accessed: '2026-11-30',
    },
    {
      id: 'ceftriaxone',
      title: 'Lægemiddelstyrelsen – ceftriaxon godkendt lægemiddelform',
      url: 'https://laegemiddelstyrelsen.dk/da/godkendelse/godkendelse-af-medicin/laegemidler-godkendt-med-et-sammendrag-af-risikostyringsplanen/?letter=C&subletter=e-h',
      checked:
        '1g pulver til injektions-/infusionsvæske. Ingen antagelse om volumen efter tilsætning af et bestemt antal ml vand.',
      accessed: '2026-11-30',
    },
    {
      id: 'heparin',
      title: 'Medicin.dk – Heparin Leo',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/169',
      checked:
        'UFH, styrker op til5.000IE/ml; regneøvelsen giver en færdig infusion med samlet volumen250ml.',
      accessed: '2026-11-30',
    },
    {
      id: 'oxaliplatin',
      title: 'Medicin.dk – Oxaliplatin Accord',
      url: 'https://pro.medicin.dk/Medicin/Praeparater/7217',
      checked: '85mg/m² er en anvendt protokoldosis. Opgaven isolerer BSA-beregningen.',
      accessed: '2026-11-30',
    },
    {
      id: 'anidulafungin',
      title: 'EMA – Ecalta, dansk produktresumé, pkt.6.6',
      url: 'https://www.ema.europa.eu/da/documents/product-information/ecalta-epar-product-information_da.pdf',
      checked:
        '100mg+30ml vand til injektion; hele stamopløsningen i100ml kompatibel væske giver samlet130ml. Tabellen bekræfter dette specifikt.',
      accessed: '2026-11-30',
    },
    {
      id: 'mosteller',
      title: 'Mosteller – Simplified calculation of body-surface area',
      url: 'https://pubmed.ncbi.nlm.nih.gov/3657876/',
      checked: 'NEJM1987;317:1098. Formel: BSA=√(højde[cm]×vægt[kg]/3600).',
      accessed: '2026-11-30',
    },
    {
      id: 'insulin-glargine',
      title: 'EMA – Lantus, dansk produktinformation',
      url: 'https://www.ema.europa.eu/da/documents/product-information/lantus-epar-product-information_da.pdf',
      checked:
        'Insulin glargin til basalbehandling; dosis individuelt lægeordineret. Procentopgaven er en ændring fra24IE til30IE.',
      accessed: '2026-11-30',
    },
  ],
};
