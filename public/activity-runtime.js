import { ATLAS_ID } from './atlas-catalog.js';
import { CREATININE_ID } from './creatinine-data.js';
import { ROOM_ID } from './stue13-catalog.js';
import { VISION_ID } from './vision-catalog.js';
import { AGE_ID } from './age-catalog.js';
import { KINETIC_ID } from './kinetic-catalog.js';
import { MEDICATION_ID } from './medication-catalog.js';
import { DIGESTION_ID } from './digestion-data.js';
import { caseRegistry, DOSE_ID } from './dose-catalog.js';
import { OXYGEN_ID } from './oxygen-data.js';
import { CIRCULATION_ID } from './circulation-data.js';
import { BLOOD_PATH_ID } from './blood-routes.js';

const shared = ['journey-layout.css', 'journey-controls.css'];

// The build follows each loader independently. Artwork globs describe URLs
// assembled from game data at runtime, relative to public/.
export const activityRuntime = {
  [CREATININE_ID]: {
    load: () => import('./creatinine-game.js'),
    styles: shared,
    artwork: ['creatinine-intro.webp'],
  },
  [ROOM_ID]: {
    load: () => import('./stue13-game.js'),
    styles: ['stue13.css'],
    artwork: ['stue13-*.webp'],
  },
  [ATLAS_ID]: {
    load: () => import('./atlas-game.js'),
    styles: ['atlas.css'],
    artwork: ['atlas-*.webp'],
  },
  [VISION_ID]: {
    load: () => import('./vision-game.js'),
    styles: ['vision.css'],
    artwork: ['vision-*.webp'],
  },
  [BLOOD_PATH_ID]: { load: () => import('./blood-game.js'), styles: shared, artwork: ['cover-blood.webp'] },
  [CIRCULATION_ID]: { load: () => import('./circulation-learning.js'), styles: ['circulation.css'], artwork: ['circulation.webp'] },
  [DIGESTION_ID]: { load: () => import('./digestion-game.js'), styles: shared, artwork: ['cover-digestion.webp'] },
  [OXYGEN_ID]: { load: () => import('./oxygen-game.js'), styles: shared, artwork: ['cover-oxygen.webp'] },
  [DOSE_ID]: {
    load: () => import('./dose-game.js'),
    artwork: async () => {
      const cases = await Promise.all(caseRegistry.map(({ load }) => load()));
      return cases.flatMap((entry) =>
        Object.values(entry.images).map(({ src }) => src.split('/').pop()),
      );
    },
  },
  [MEDICATION_ID]: { load: () => import('./medication-game.js'), styles: ['medication.css'] },
  [KINETIC_ID]: {
    load: () => import('./kinetic-game.js'),
    styles: ['kinetic.css'],
    artwork: ['kinetic-*.webp'],
  },
  [AGE_ID]: {
    load: () => import('./age-game.js'),
    styles: ['kinetic.css', 'age.css'],
    artwork: async () => {
      const { clinical } = await import('./age-content.js');
      return [
        'age-patient.webp',
        'age-lateral.webp',
        'age-coronal-normal.webp',
        'age-coronal-atrofi.webp',
        ...clinical.map(({ image }) => 'kinetic-course-' + image + '-small.webp'),
      ];
    },
  },
};
