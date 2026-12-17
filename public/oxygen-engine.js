import {
  OXYGEN_LEVELS,
  TASKS,
  OXYGEN_QUESTION_POOLS,
  oxygenRoute,
  oxygenQuestion,
} from './oxygen-data.js';
import { selectAssessmentIds, reviewFromResult } from './learning-assessment.js';
import { valveTransit } from './journey-physiology.js';
export const OXYGEN_VERSION = 1;
export function newOxygenRun(level = 'easy') {
  if (!Object.hasOwn(OXYGEN_LEVELS, level)) throw Error('Ukendt niveau.');
  return {
    version: OXYGEN_VERSION,
    guidedRoute: true,
    level,
    index: 0,
    fromIndex: 0,
    entry: 'nose',
    exit: null,
    side: 'right',
    phase: 'question',
    mode: 'outside',
    age: 0,
    duration: 0,
    worldTime: 0,
    yaw: 0,
    pitch: 0,
    lives: 2,
    points: 0,
    errors: 0,
    answered: [],
    demonstrated: [],
    visited: ['outside'],
    gas: 'oxygen',
    carrier: 'free',
    oxygenUsed: false,
    carbonIdentity: null,
    hemoglobinSites: 0,
    started: new Date().toISOString(),
  };
}
// Keep the full question bank available to saved runs. New journeys only
// stop for route choices and a few physiological decisions.
function legacyStop(stage, level) {
  return (
    [
      'outside',
      'pharynx',
      'mucus',
      'mainbronchus',
      'oxygen-diffusion',
      'hb-binding',
      'co2-diffusion',
      'out_pharynx',
    ].includes(stage.id) ||
    (level !== 'easy' && stage.id === 'la') ||
    (level === 'hard' && stage.id === 'ra')
  );
}
export const observations = {
  mouth: 'Luften passerer over tungen, under ganen og forbi drøblen til svælget.',
  nose: 'Slimhinden varmer og fugter luften. Støv bliver fanget i slimen.',
  larynx: 'Luften passerer mellem de to lyse stemmelæber.',
  bronchiole: 'Her er ingen brusk. Glat muskulatur kan ændre luftvejens diameter.',
  alveolus:
    'De små blodkar ligger tæt op ad alveolens tynde væg. Surfaktant mindsker overfladespændingen.',
  'pcap-oxygen':
    'Vi følger nu den røde blodcelle. Det meste ilt er bundet til hæmoglobin. Lidt er opløst i plasma.',
  pv: 'Lungevenerne fører iltrigt blod til venstre forkammer.',
  lv: 'Venstre hjertekammer pumper blodet ud i aorta og videre til kroppen.',
  veins: 'Blodet har afgivet ilt og optaget CO₂ i musklen.',
  rv: 'Højre hjertekammer pumper det iltfattige blod mod lungerne.',
  out_trachea: 'Luften vender retning. Cilierne fører stadig slim op mod svælget.',
};
function enter(run) {
  const s = oxygenRoute(run)[run.index];
  run.age = 0;
  run.enteredAt = run.worldTime;
  run.mode = s.id;
  if (!run.visited.includes(s.id)) run.visited.push(s.id);
  if (s.id === 'trachea' && run.mucusOrigin === undefined) run.mucusOrigin = run.worldTime;
  if (s.id === 'pcap-carbon') run.hemoglobinSites = 4;
  if (s.id === 'perspective') run.carbonIdentity = 'metabolic-carbon-1';
  if (s.id === 'out_trachea' && run.expirationMucusOrigin === undefined)
    run.expirationMucusOrigin = run.worldTime;
  if (s.demonstration && !run.demonstrated.includes(s.id)) {
    run.phase = 'animation';
    run.mode = s.demonstration;
    run.duration = s.seconds;
  } else if (s.automatic) {
    run.phase = 'animation';
    run.mode = s.automatic;
    run.duration = s.seconds;
  } else if (run.guidedRoute ? oxygenQuestion(run) : legacyStop(s, run.level)) {
    run.phase = 'question';
    run.duration = 0;
  } else if (s.task) {
    run.phase = 'animation';
    run.mode = TASKS[s.task].animation;
    run.duration = TASKS[s.task].seconds;
  } else {
    run.phase = 'observe';
    const note = observations[s.id];
    run.duration = note ? Math.max(3.5, note.split(/\s+/).length / 3) : 0.65;
  }
}
function valveKind(id) {
  return {
    mitral: 'av-two',
    tricuspid: 'av-three',
    aorticValve: 'semilunar',
    pulmonaryValve: 'semilunar',
  }[id];
}
function next(run) {
  const route = oxygenRoute(run);
  if (run.index === route.length - 1) {
    run.phase = 'exam';
    run.mode = 'complete';
    run.age = 0;
    run.duration = 0;
    return;
  }
  run.fromIndex = run.index;
  run.index++;
  run.phase = 'travel';
  run.mode = 'travel';
  run.age = 0;
  // Pull away from the haemoglobin close-up before picking up speed.
  run.duration = route[run.index].id === 'pcap-oxygen' ? 4.4 : 2.8;
  const id = route[run.fromIndex].id;
  const destination = route[run.index].id;
  if (
    [
      'oxygen-diffusion',
      'metabolism',
      'perspective',
      'tissue-carbon',
      'bicarbonate',
      'co2-diffusion',
      'out_alveolus',
    ].includes(destination)
  )
    run.duration = 0.8;
  if (destination === 'exterior') run.duration = 4.2;
  const kind = valveKind(id);
  if (kind) {
    const transit = valveTransit({ kind }, run.worldTime);
    run.valveWait = transit.wait;
    run.valveDuration = run.guidedRoute ? 1.2 : transit.duration;
    run.duration = transit.wait + run.valveDuration + (kind === 'semilunar' ? 4 : 2.2);
  } else {
    run.valveWait = 0;
    run.valveDuration = 0;
  }
}
export function answerOxygen(run, key) {
  if (run.phase !== 'question') return { accepted: false };
  const q = oxygenQuestion(run),
    option = q?.options.find((o) => o.key === String(key));
  if (!option) return { accepted: false };
  if (!option.correct) {
    run.errors++;
    run.lives--;
    if (run.lives === 0) run.phase = 'retry';
    return { accepted: true, correct: false, why: option.why || q.why };
  }
  const stage = oxygenRoute(run)[run.index];
  if (stage.id === 'outside') {
    run.entry = option.key;
    run.exit = null;
  }
  if (stage.id === (run.guidedRoute ? 'mucus' : 'mainbronchus')) run.side = option.key;
  if (stage.id === (run.guidedRoute && run.level === 'hard' ? 'out_entry' : 'out_pharynx'))
    run.exit = option.key;
  if (!run.answered.includes(stage.id)) {
    run.answered.push(stage.id);
    run.points++;
  }
  if (q.animation) {
    run.phase = 'animation';
    run.mode = q.animation;
    run.duration = q.seconds;
    run.age = 0;
  } else next(run);
  return { accepted: true, correct: true, why: option.why || q.why || stage.note };
}
export function retryOxygen(run) {
  if (run.phase !== 'retry') return false;
  run.lives = 2;
  run.age = 0;
  run.phase = 'question';
  return true;
}
export function advanceOxygen(run, seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return false;
  // Slow the entire circulation during the passage, so that the leaflets
  // are still fully open as the camera crosses the plane of the annulus.
  let elapsed = seconds;
  if (run.phase === 'travel' && run.guidedRoute && run.valveDuration) {
    const kind = valveKind(oxygenRoute(run)[run.fromIndex].id);
    const overlap = Math.max(
      0,
      Math.min(run.age + seconds, run.valveWait + run.valveDuration) -
        Math.max(run.age, run.valveWait),
    );
    elapsed -= overlap * (1 - valveTransit({ kind }, 0).duration / run.valveDuration);
  }
  run.worldTime += elapsed;
  if (!['travel', 'animation', 'observe'].includes(run.phase)) return false;
  run.age = Math.min(run.duration, run.age + seconds);
  if (run.age + 1e-6 < run.duration) return false;
  const s = oxygenRoute(run)[run.index];
  if (run.phase === 'travel') {
    enter(run);
    return true;
  }
  if (run.phase === 'animation') {
    if (run.mode === 'mucociliary') {
      run.demonstrated.push(s.id);
      enter(run);
      return true;
    }
    if (run.mode === 'oxygen-diffusion') run.carrier = 'erythrocyte-free';
    if (run.mode === 'hb-binding') {
      run.carrier = 'hemoglobin';
      run.hemoglobinSites = 4;
    }
    if (run.mode === 'tissue-oxygen') {
      run.carrier = 'tissue';
      run.hemoglobinSites = 3;
    }
    if (run.mode === 'metabolism') run.oxygenUsed = true;
    if (run.mode === 'perspective') {
      run.gas = 'carbon-dioxide';
      run.carrier = 'tissue';
      run.carbonIdentity = 'metabolic-carbon-1';
    }
    if (run.mode === 'tissue-carbon') run.carrier = 'plasma';
    if (run.mode === 'bicarbonate') {
      run.gas = 'bicarbonate';
      run.carrier = 'plasma';
      if (run.guidedRoute) {
        run.phase = 'question';
        run.duration = run.age = 0;
        return true;
      }
    }
    if (run.mode === 'bicarbonate-return') {
      run.gas = 'carbon-dioxide';
      run.carrier = 'plasma';
    }
    if (run.mode === 'co2-diffusion') run.carrier = 'alveolar-air';
    if (run.mode === 'exhalation') run.carrier = 'free';
  }
  next(run);
  return true;
}
export function oxygenAssessmentQuestions(level, ids) {
  const pool = OXYGEN_QUESTION_POOLS[level];
  if (!pool || !Array.isArray(ids) || ids.length !== 5 || new Set(ids).size !== 5)
    throw Error('Ugyldige testspørgsmål.');
  return ids.map((id) => {
    const q = pool.find((q) => q.id === id);
    if (!q) throw Error('Ukendt testspørgsmål.');
    return q;
  });
}
export function newOxygenAssessment(level, previous, random = Math.random) {
  return {
    character: level,
    questionIds: selectAssessmentIds(OXYGEN_QUESTION_POOLS[level] || [], previous, random),
    answers: [],
  };
}
export function scoreOxygenAssessment(level, answers, ids) {
  oxygenAssessmentQuestions(level, ids);
  if (answers.length !== 5 || answers.some((a) => !Number.isInteger(a) || a < 0 || a > 2))
    throw Error('Ugyldige testsvar.');
  return {
    character: level,
    questionIds: [...ids],
    answers: [...answers],
    correct: answers.filter((a) => a === 0).length,
    total: 5,
    date: new Date().toISOString(),
  };
}
export const OXYGEN_ASSESSMENT = {
  questions: oxygenAssessmentQuestions,
  create: newOxygenAssessment,
  score: scoreOxygenAssessment,
  review: reviewFromResult,
  archived: () => false,
};
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v),
  finite = (v, min, max) => Number.isFinite(v) && v >= min && v <= max;
export function validOxygenRun(run) {
  if (
    !object(run) ||
    run.version !== 1 ||
    (run.guidedRoute !== undefined && typeof run.guidedRoute !== 'boolean') ||
    !Object.hasOwn(OXYGEN_LEVELS, run.level) ||
    !['nose', 'mouth'].includes(run.entry) ||
    ![null, 'nose', 'mouth'].includes(run.exit) ||
    !['left', 'right'].includes(run.side)
  )
    return false;
  const route = oxygenRoute(run);
  if (
    !Number.isInteger(run.index) ||
    run.index < 0 ||
    run.index >= route.length ||
    !Number.isInteger(run.fromIndex) ||
    run.fromIndex < 0 ||
    run.fromIndex >= route.length
  )
    return false;
  if (
    !['question', 'travel', 'animation', 'observe', 'retry', 'exam', 'won'].includes(run.phase) ||
    typeof run.mode !== 'string' ||
    !finite(run.age, 0, 60) ||
    !finite(run.duration, 0, 60) ||
    (run.age > run.duration + 1e-6 && ['animation', 'travel', 'observe'].includes(run.phase)) ||
    !finite(run.worldTime, 0, 1e8) ||
    !finite(run.yaw, -1e5, 1e5) ||
    !finite(run.pitch, -1.25, 1.25)
  )
    return false;
  if (
    !Number.isInteger(run.lives) ||
    run.lives < 0 ||
    run.lives > 2 ||
    (run.phase === 'retry' && run.lives !== 0) ||
    !Number.isInteger(run.errors) ||
    run.errors < 0 ||
    !Number.isInteger(run.points) ||
    run.points < 0 ||
    !Array.isArray(run.answered) ||
    new Set(run.answered).size !== run.answered.length ||
    run.points !== run.answered.length
  )
    return false;
  const ids = new Set(route.map((s) => s.id));
  const modes = new Set([
    ...ids,
    'travel',
    'complete',
    'mucociliary',
    'mucus-highlight',
    'expiration',
    'exhalation',
  ]);
  if (!modes.has(run.mode) || (run.phase === 'question' && !oxygenQuestion(run))) return false;
  if (['exam', 'won'].includes(run.phase) && run.index !== route.length - 1) return false;
  for (const k of ['mucusOrigin', 'expirationMucusOrigin', 'enteredAt'])
    if (run[k] !== undefined && !finite(run[k], 0, run.worldTime)) return false;
  for (const k of ['valveWait', 'valveDuration'])
    if (run[k] !== undefined && !finite(run[k], 0, 2)) return false;
  if (run.motion !== undefined && typeof run.motion !== 'boolean') return false;
  if (
    ['answered', 'demonstrated', 'visited'].some(
      (k) => !Array.isArray(run[k]) || run[k].some((id) => typeof id !== 'string' || !ids.has(id)),
    ) ||
    !['oxygen', 'carbon-dioxide', 'bicarbonate'].includes(run.gas) ||
    !['free', 'plasma', 'erythrocyte-free', 'hemoglobin', 'tissue', 'alveolar-air'].includes(
      run.carrier,
    ) ||
    typeof run.oxygenUsed !== 'boolean' ||
    ![null, 'metabolic-carbon-1'].includes(run.carbonIdentity) ||
    !Number.isInteger(run.hemoglobinSites) ||
    run.hemoglobinSites < 0 ||
    run.hemoglobinSites > 4 ||
    typeof run.started !== 'string'
  )
    return false;
  if (run.gas !== 'oxygen' && (!run.oxygenUsed || run.carbonIdentity === null)) return false;
  return run.carrier !== 'hemoglobin' || run.gas === 'oxygen';
}
export function validOxygenProgress(data) {
  if (
    !object(data) ||
    data.version !== 1 ||
    !object(data.stats) ||
    (data.assessments !== undefined && !object(data.assessments)) ||
    (data.active !== null && !validOxygenRun(data.active)) ||
    !object(data.settings)
  )
    return false;
  if (
    !['auto', 'high', 'low'].includes(data.settings.quality) ||
    typeof data.settings.sound !== 'boolean' ||
    typeof data.settings.motion !== 'boolean' ||
    !finite(data.settings.volume, 0, 1)
  )
    return false;
  for (const [level, results] of Object.entries(data.assessments || {})) {
    if (!Object.hasOwn(OXYGEN_LEVELS, level) || !Array.isArray(results) || results.length > 20)
      return false;
    for (const r of results) {
      if (!object(r) || !Array.isArray(r.answers)) return false;
      try {
        oxygenAssessmentQuestions(level, r.questionIds);
      } catch {
        return false;
      }
      if (
        r.character !== level ||
        r.total !== 5 ||
        r.answers?.length !== 5 ||
        r.answers.some((a) => !Number.isInteger(a) || a < 0 || a > 2) ||
        r.correct !== r.answers.filter((a) => a === 0).length ||
        typeof r.date !== 'string'
      )
        return false;
    }
  }
  if (data.assessmentDraft) {
    const r = data.assessmentDraft;
    if (!object(r)) return false;
    try {
      oxygenAssessmentQuestions(r.character, r.questionIds);
    } catch {
      return false;
    }
    if (
      !Array.isArray(r.answers) ||
      r.answers.length >= 5 ||
      r.answers.some((a) => !Number.isInteger(a) || a < 0 || a > 2)
    )
      return false;
  }
  if (data.reviewDraft) {
    const r = data.reviewDraft;
    if (!object(r) || !Array.isArray(r.answers)) return false;
    try {
      oxygenAssessmentQuestions(r.character, r.questionIds);
    } catch {
      return false;
    }
    if (
      !object(r.review) ||
      !Array.isArray(r.review.indices) ||
      !r.review.indices.length ||
      new Set(r.review.indices).size !== r.review.indices.length ||
      r.review.indices.some((i) => !Number.isInteger(i) || i < 0 || i > 4) ||
      !Number.isInteger(r.review.cursor) ||
      r.review.cursor < 0 ||
      r.review.cursor >= r.review.indices.length ||
      typeof r.review.pending !== 'boolean' ||
      !Number.isInteger(r.review.correct) ||
      r.review.correct < 0 ||
      r.review.correct > r.review.cursor + (r.review.pending ? 1 : 0) ||
      (r.review.pending &&
        (!Number.isInteger(r.review.lastAnswer) ||
          r.review.lastAnswer < 0 ||
          r.review.lastAnswer > 2))
    )
      return false;
  }
  for (const [level, s] of Object.entries(data.stats)) {
    if (
      !Object.hasOwn(OXYGEN_LEVELS, level) ||
      !object(s) ||
      typeof s.completed !== 'boolean' ||
      !Number.isInteger(s.attempts) ||
      s.attempts < 0 ||
      !Number.isInteger(s.best) ||
      s.best < 0 ||
      s.best > 100
    )
      return false;
  }
  return true;
}
export function newOxygenProgress() {
  return {
    version: 1,
    active: null,
    stats: {},
    settings: { sound: false, volume: 0.3, motion: true, quality: 'auto' },
    assessments: {},
  };
}
