export function activityFactory(module, source) {
  const task = (id, phase, category, type, title, prompt, feedback, fields = {}) => ({
    id: module + '-' + id,
    module,
    phase,
    category,
    type,
    title,
    prompt,
    feedback,
    sources: [source],
    ...fields,
  });
  const choices = (rows) =>
    rows.map(([id, label, correct = false, why], index) => ({
      id: id || String(index),
      label,
      correct,
      why,
    }));
  return {
    task,
    choose(id, phase, category, title, prompt, rows, feedback, hints, extra) {
      return task(id, phase, category, 'select', title, prompt, feedback, {
        options: choices(rows),
        hints,
        ...extra,
      });
    },
    multi(id, phase, category, title, prompt, rows, feedback, hints, extra) {
      return task(id, phase, category, 'multi', title, prompt, feedback, {
        options: choices(rows),
        hints,
        ...extra,
      });
    },
    match(id, phase, category, title, prompt, pairs, feedback, hints, extra) {
      return task(id, phase, category, 'matching', title, prompt, feedback, {
        pairs,
        hints,
        ...extra,
      });
    },
    chain(id, phase, title, prompt, cards, required, edges, feedback, hints) {
      return task(id, phase, 'mekanisme', 'chain', title, prompt, feedback, {
        cards,
        required,
        edges,
        hints,
      });
    },
    explore(id, phase, category, title, prompt, points, feedback, extra) {
      return task(id, phase, category, 'explore', title, prompt, feedback, { points, ...extra });
    },
    hotspot(id, phase, category, title, prompt, rows, feedback, hints, extra) {
      return task(id, phase, category, 'hotspot', title, prompt, feedback, {
        options: choices(rows),
        hints,
        ...extra,
      });
    },
    lab(id, title, prompt, controls, scenarios, outcomes, feedback, hints) {
      return task(id, 2, 'mekanisme', 'lab', title, prompt, feedback, {
        controls,
        scenarios,
        outcomes,
        hints,
      });
    },
    reflect(id, phase, category, title, prompt, feedback, checklist, extra) {
      return task(id, phase, category, 'reflection', title, prompt, feedback, {
        checklist,
        ...extra,
      });
    },
  };
}

export const explanationPrompt =
  'Forklar med egne ord den normale struktur, sygdommens mekanisme, symptomerne og en sygeplejefaglig problemstilling. Begrund en intervention og beskriv, hvordan du vil evaluere den.';

export const SOURCES = {
  ucn: ['UCN, Semesterbeskrivelse for SPL-CSV-V26, udkast, afsnit 3–4 og 6–7'],
  osteoporose: [
    'Dansk Endokrinologisk Selskab, Osteoporose',
    'https://endocrinology.dk/nbv/calcium-og-knoglemetabolisme/osteoporose/',
  ],
  artrose: [
    'NICE NG226, Osteoarthritis in over 16s',
    'https://www.nice.org.uk/guidance/ng226/chapter/Recommendations',
  ],
  artrosebio: ['NIAMS, Osteoarthritis', 'https://www.niams.nih.gov/health-topics/osteoarthritis'],
  ra: [
    'NICE NG100, Rheumatoid arthritis in adults',
    'https://www.nice.org.uk/guidance/ng100/chapter/Recommendations',
  ],
  rabio: [
    'NIAMS, Rheumatoid Arthritis',
    'https://www.niams.nih.gov/health-topics/rheumatoid-arthritis',
  ],
  mtx: [
    'MHRA, Methotrexate once-weekly for autoimmune diseases',
    'https://www.gov.uk/drug-safety-update/methotrexate-once-weekly-for-autoimmune-diseases-new-measures-to-reduce-risk-of-fatal-overdose-due-to-inadvertent-daily-instead-of-weekly-dosing',
  ],
  ryg: [
    'NICE NG59, Low back pain and sciatica',
    'https://www.nice.org.uk/guidance/ng59/chapter/Recommendations',
  ],
  diskus: [
    'American Association of Neurological Surgeons, Herniated Disc',
    'https://www.aans.org/patients/conditions-treatments/herniated-disc/',
  ],
  cauda: [
    'GIRFT, National Suspected Cauda Equina Syndrome Pathway',
    'https://gettingitrightfirsttime.co.uk/wp-content/uploads/2026/04/National-Suspected-Cauda-Equina-Pathway-March-2026.pdf',
  ],
  smerte: ['IASP, Terminology', 'https://www.iasp-pain.org/resources/terminology/'],
  foc: [
    'International Learning Collaborative, Fundamentals of Care Framework',
    'https://ilccare.org/the-fundamentals-of-care-framework/',
  ],
  nsaid: ['NHS, NSAIDs', 'https://www.nhs.uk/medicines/nsaids/'],
  opioid: ['NHS, Side effects of morphine', 'https://www.nhs.uk/medicines/morphine/'],
  hofte: [
    'NICE CG124, Hip fracture management',
    'https://www.nice.org.uk/guidance/cg124/chapter/Recommendations',
  ],
};
