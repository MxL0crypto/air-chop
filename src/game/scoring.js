// =============================================================================
// Punkte: Zählen während der Runde und Abrechnen am Ende
// Die Punkte je Sorte stehen in fruitTypes.js (Tabelle im Spielkonzept).
// Combos und kritische Treffer kommen in CC-10.
// =============================================================================

/** Punktestand einer Runde. */
export function createScore() {
  let points = 0;
  let fruits = 0;
  return {
    /** factor: 2 = doppelte Punkte (Power-up Gold). */
    addFruit(type, factor = 1) {
      points += type.points * factor;
      fruits++;
    },
    /** Punktabzug, nie unter 0. */
    penalize(amount) {
      points = Math.max(0, points - amount);
    },
    getPoints: () => points,
    getFruits: () => fruits,
  };
}

/**
 * Am Rundenende: Rekord des Modus und Gesamtzähler speichern.
 * @param {ReturnType<typeof import('../services/storage.js').createStorage>} storage
 * @param {{ mode: string, score: number, fruits: number }} result
 * @returns {{ highscore: number, isRecord: boolean }}
 */
export function recordRound(storage, { mode, score, fruits }) {
  const before = storage.get().highscores[mode] ?? 0;
  const isRecord = score > before;
  storage.update((data) => {
    if (isRecord && Object.hasOwn(data.highscores, mode)) data.highscores[mode] = score;
    data.totalPoints += score;
    data.totalFruits += fruits;
  });
  return { highscore: Math.max(before, score), isRecord };
}
