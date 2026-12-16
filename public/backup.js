import { validateState, migrateLegacy } from './model.js';
export function backupFile(state, storage) {
  if (!validateState(state))
    throw Error('Data kunne ikke valideres. Hent de oprindelige data fra gendannelsessiden.');
  let localGameData;
  try {
    if (storage) localGameData = gameStorage(storage);
  } catch {}
  return {
    format: 'laeringsstier-backup',
    version: 1,
    createdAt: new Date().toISOString(),
    state: structuredClone(state),
    ...(localGameData ? { localGameData } : {}),
  };
}
export function restoreFile(data) {
  let state =
    data?.format === 'laeringsstier-backup'
      ? data.state
      : data?.format === 'laeringsstier-recovery'
        ? data.raw
        : null;
  if (
    state &&
    !state.schemaVersion &&
    ['paths', 'progress', 'installed'].every((k) => Object.hasOwn(state, k))
  )
    state = migrateLegacy(state);
  if (!validateState(state))
    throw Error(
      'Filen indeholder ikke en gyldig sikkerhedskopi. Beskadigede rådata skal undersøges, før de kan gendannes.',
    );
  return structuredClone(state);
}

// Keep the existing backup envelope and IndexedDB state schema. The optional
// extension includes only settings and saves owned by this application.
const gameKeys = ['medicinregning:v1', 'naar-kroppen-svigter:v1', 'laeringsstier-blood-audio-v1'];
const validKey = (key) =>
  gameKeys.includes(key) ||
  /^(?:doedelig-dosis:v1:|naar-kroppen-svigter:v1:draft:)[\w:-]{1,250}$/.test(key);

function gameStorage(storage) {
  const result = {};
  if (!storage) return result;
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && validKey(key)) result[key] = storage.getItem(key);
  }
  return result;
}

export async function transferBackupStorage(data, storage, saveState) {
  const incoming = data?.localGameData;
  if (incoming === undefined) return saveState();
  if (
    data.format !== 'laeringsstier-backup' ||
    !incoming ||
    Array.isArray(incoming) ||
    typeof incoming !== 'object' ||
    Object.entries(incoming).some(([key, value]) => !validKey(key) || typeof value !== 'string')
  )
    throw Error('Sikkerhedskopiens spiltilstande kunne ikke læses.');
  const previous = gameStorage(storage);
  const apply = (values) => {
    for (const key of Object.keys(gameStorage(storage)))
      if (!Object.hasOwn(values, key)) storage.removeItem(key);
    for (const [key, value] of Object.entries(values)) storage.setItem(key, value);
  };
  try {
    apply(incoming);
    return await saveState();
  } catch (error) {
    apply(previous);
    throw error;
  }
}
