export const KINETIC_ID = 'naar-kroppen-svigter';
export const KINETIC_KEY = KINETIC_ID + ':v1';
export const MODULES = [
  {
    id: 'osteoporose',
    name: 'Osteoporose',
    mission: 'Hjælp Inger på benene igen',
    patient: 'Inger, 78 år',
    tissue: 'Knogle',
    image: 'knogle',
    minutes: '20–30',
    hook: 'Hvordan kan et mindre fald knække en af kroppens stærkeste knogler?',
  },
  {
    id: 'slidgigt',
    name: 'Slidgigt',
    mission: 'Få Erik tilbage i haven',
    patient: 'Erik, 67 år',
    tissue: 'Knæled',
    image: 'knae',
    minutes: '20–30',
    hook: 'Hvordan kan et led gøre ondt, når ledbrusken ikke selv har smerteførende nerveender?',
  },
  {
    id: 'leddegigt',
    name: 'Leddegigt',
    mission: 'Giv Louise hverdagen tilbage',
    patient: 'Louise, 43 år',
    tissue: 'Fingerled',
    image: 'finger',
    minutes: '12–20',
    hook: 'Hvorfor angriber immunforsvaret kroppens egne led?',
  },
  {
    id: 'diskusprolaps',
    name: 'Diskusprolaps',
    mission: 'Find årsagen til Thomas’ smerter',
    patient: 'Thomas, 38 år',
    tissue: 'Lænderyg',
    image: 'ryg',
    minutes: '20–30',
    hook: 'Hvordan kan en forandring i ryggen give smerter helt ned i foden?',
  },
  {
    id: 'udfordring',
    name: 'Kan du kende forskel?',
    mission: 'Kan du kende forskel?',
    patient: '12 nye minicases',
    tissue: 'Klinisk udfordring',
    image: 'samlet',
    minutes: '15–25',
    hook: 'Fire sygdomme kan give smerter og nedsat funktion. Kan du gennemskue forskellene?',
  },
];
export const kineticPath = {
  id: KINETIC_ID,
  title: 'Når kroppen svigter',
  semester: 2,
  subject: 'Sygdomslære',
  subjects: ['Sygdomslære'],
  contentVersion: 1,
  durationMinutes: 105,
  description: 'Fra mikroskopiske forandringer til kliniske beslutninger',
  steps: [{ id: 'oversigt', name: 'Oversigt' }, ...MODULES].map(({ id, name }) => ({
    id,
    title: name,
    type: 'text',
    text: name,
    questions: [],
  })),
};

export function readKinetic(storage) {
  try {
    const raw = JSON.parse(storage?.getItem(KINETIC_KEY) ?? 'null');
    if (
      raw?.schema === 1 &&
      raw.modules &&
      typeof raw.modules === 'object' &&
      !Array.isArray(raw.modules)
    )
      return raw;
  } catch {}
  return null;
}

export function kineticStatus(storage, path) {
  const saved = readKinetic(storage);
  const hasCourse = MODULES.some(({ id }) => Boolean(saved?.modules[id]?.course));
  const advanced = MODULES.slice(0, 4).filter(
    ({ id }) => saved?.modules[id]?.course?.complete === true,
  ).length;
  const legacyCompleted = MODULES.filter(({ id }) => saved?.modules[id]?.complete === true).length;
  const last = MODULES.find(({ id }) => id === saved?.last);
  const step = path.steps.find(({ id }) => id === last?.id) || path.steps[0];
  const courseReviews = MODULES.slice(0, 4).reduce(
    (total, { id }) => total + (Number(saved?.modules[id]?.course?.reviewCount) || 0),
    0,
  );
  const repetitions = MODULES.reduce(
    (total, { id }) =>
      total +
      Object.values(saved?.modules[id]?.records || {}).filter(
        (record) => record?.manual || record?.review,
      ).length,
    0,
  );
  return {
    step,
    started: Boolean(last || legacyCompleted || repetitions),
    detail: last
      ? saved.modules[last.id]?.course?.position || saved.modules[last.id]?.mission?.position
      : undefined,
    complete: hasCourse ? advanced === 4 : legacyCompleted === MODULES.length,
    label: hasCourse
      ? `${advanced} af 4 patientforløb gennemført`
      : `${legacyCompleted} af ${MODULES.length} missioner gennemført`,
    context: last?.mission,
    repetitions: repetitions + courseReviews,
    updatedAt: Number(saved?.updatedAt) || 0,
  };
}
