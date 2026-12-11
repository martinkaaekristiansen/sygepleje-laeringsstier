import { freshMedication, restoreMedication } from './medication-engine.js';
import { MEDICATION_KEY } from './medication-catalog.js';
export { MEDICATION_KEY };
export function openMedicationStore(bank, storage) {
  let state,
    original = null,
    warning = '',
    blocked = false,
    revision = 0;
  try {
    original = storage.getItem(MEDICATION_KEY);
    state = original ? restoreMedication(bank, JSON.parse(original)) : freshMedication(bank);
    revision = state.revision;
  } catch {
    state = freshMedication(bank);
    blocked = true;
    warning = original
      ? 'De gemte træningsdata kunne ikke læses. Originalen er bevaret. Eksportér den eller nulstil Medicinregning for at gemme igen.'
      : 'Browserlageret er ikke tilgængeligt. Dine ændringer kan ikke gemmes på denne enhed.';
  }
  return {
    get state() {
      return state;
    },
    get original() {
      return original;
    },
    get warning() {
      return warning;
    },
    save() {
      if (blocked) return false;
      try {
        const current = JSON.parse(storage.getItem(MEDICATION_KEY) || 'null');
        if ((current?.revision || 0) !== revision) {
          blocked = true;
          warning = 'Medicinregning er ændret i en anden fane. Genindlæs siden før du fortsætter.';
          return false;
        }
        const updated = { ...state, revision: revision + 1, updatedAt: Date.now() };
        storage.setItem(MEDICATION_KEY, JSON.stringify(updated));
        state.revision = ++revision;
        state.updatedAt = updated.updatedAt;
        warning = '';
        return true;
      } catch {
        warning =
          'Træningsdata kunne ikke gemmes. Giv adgang til browserlageret eller frigør plads.';
        return false;
      }
    },
    reset() {
      storage.removeItem(MEDICATION_KEY);
      state = freshMedication(bank);
      revision = 0;
      blocked = false;
      warning = '';
      original = null;
      return state;
    },
  };
}
