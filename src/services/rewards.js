// =============================================================================
// Belohnungen einer Runde: neue Erfolge und neu freigeschaltete Klingen.
// =============================================================================

import { recordRound } from '../game/scoring.js';
import { checkAchievements } from './achievements.js';
import { SKINS, isUnlocked } from './skins.js';

/**
 * @param {ReturnType<typeof import('./storage.js').createStorage>} storage
 * @param {(reward: { kind: 'achievement' | 'skin', id: string, name: string, file?: string }) => void} onUnlock
 */
export function createRewards(storage, onUnlock = () => {}) {
  let round = []; // alles, was in der laufenden Runde dazukam

  let checked = ''; // zuletzt geprüfter Stand

  const freeSkins = () => {
    const data = storage.get();
    return SKINS.filter((skin) => isUnlocked(skin, data));
  };

  // Führt "change" aus (es gibt die neuen Erfolge an earn) und meldet, was dadurch frei wurde.
  function collect(change) {
    const before = freeSkins();
    const earned = [];
    const result = change((list) => earned.push(...list));
    const rewards = [
      ...earned.map(({ id, name }) => ({ kind: 'achievement', id, name })),
      ...freeSkins()
        .filter((skin) => !before.includes(skin))
        .map(({ id, name, file }) => ({ kind: 'skin', id, name, file })),
    ];
    round.push(...rewards);
    rewards.forEach(onUnlock);
    return result;
  }

  return {
    start() {
      round = [];
      checked = '';
    },
    /** Während der Runde: was sofort geht (z. B. "Erster Schnitt"). */
    check(result) {
      if (!result.fruits) return;
      // Wird in jedem Bild gerufen: nur bei neuem Stand den Speicher lesen.
      const state = JSON.stringify({ ...result, durationMs: 0 });
      if (state === checked) return;
      checked = state;
      collect((earn) => earn(checkAchievements(storage, result)));
    },
    /** Rundenende: Erfolge prüfen, Rekord und Gesamtzähler speichern. */
    finish(result) {
      const record = collect((earn) => {
        earn(checkAchievements(storage, result, { ended: true }));
        return recordRound(storage, result);
      });
      return { ...record, rewards: [...round] };
    },
  };
}
