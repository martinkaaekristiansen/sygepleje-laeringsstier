// Keep the bank, grading and interface lazy: the home page only needs this entry.
export const MEDICATION_ID = 'medicinregning';
export const medicationPath = {
  id: MEDICATION_ID,
  title: 'Medicinregning',
  semester: 3,
  subject: 'Medicinregning',
  subjects: ['Medicinregning', 'Farmakologi'],
  contentVersion: 1,
  durationMinutes: 90,
  description:
    'Syv elementer med 49 regneopgaver og individuel repetition. Øv beregning, enheder og sikker medicinhåndtering i dit eget tempo.',
  steps: [
    {
      id: 'oversigt',
      title: 'Elementoversigt',
      type: 'text',
      text: 'Vælg et element eller træn dine fejl.',
      questions: [],
    },
  ],
};
