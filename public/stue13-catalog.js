export const ROOM_ID = 'stue-13';
export const roomPath = {
  id: ROOM_ID,
  title: 'Stue 13 – Kampen mod tiden',
  semester: 5,
  subject: 'Sygepleje',
  subjects: ['Sygepleje', 'Anatomi og fysiologi', 'Sygdomslære', 'Farmakologi'],
  contentVersion: 1,
  durationMinutes: 13,
  description:
    'Stormen har låst dig inde med en nyopereret patient. Kan du stabilisere Anna på 13 minutter?',
  steps: [
    {
      id: 'nattevagt',
      title: 'Nattevagt',
      type: 'text',
      text: 'Find årsagen til Annas forværring, stabilisér hende, og få døren op.',
      questions: [],
    },
  ],
};
