export const AGE_ID = 'bag-sygdommen';
export const TEST = 'test';

const sections = [
  ['moed-aage', 'Mød Åge'],
  ['demens', 'Hvad er demens, og hvorfor opstår det?'],
  ['hjernen', 'Hvad sker der inde i hjernen?'],
  ['symptomer', 'Hvorfor får man symptomerne?'],
  ['medicin', 'Hvordan virker medicinen?'],
  ['komplikationer', 'Hvad kan sygdommen føre til?'],
  ['sygepleje', 'Hvordan kan sygeplejersken hjælpe?'],
  [TEST, 'Test din viden'],
];

export const agePath = {
  id: AGE_ID,
  title: 'Bag sygdommen – Mennesket Åge',
  semester: 2,
  subject: 'Sygdomslære',
  subjects: ['Sygdomslære', 'Anatomi og fysiologi', 'Farmakologi', 'Sygepleje'],
  contentVersion: 1,
  durationMinutes: 40,
  description: 'Forstå Alzheimers fra nervecelle til sygepleje.',
  steps: sections.map(([id, title]) => ({ id, title, type: 'text', text: title, questions: [] })),
};
