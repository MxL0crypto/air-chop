// =============================================================================
// Punkte: Zählen während der Runde und Abrechnen am Ende
// Die Punkte je Sorte stehen in fruitTypes.js (Tabelle im Spielkonzept).
// Dazu Combos (mehrere Früchte in einem Schnitt) und kritische Treffer.
// =============================================================================

import { EFFECTS, SCORING } from '../config.js';
import { TEXTS } from '../ui/texte.js';

/** Punktestand einer Runde. */
export function createScore({ settings = SCORING, random = Math.random } = {}) {
  let points = 0;
  let fruits = 0;
  let criticals = 0;
  let maxCombo = 0;
  let swipe = null; // laufender Schnitt: { cutId, count, factor, x, y }

  return {
    /**
     * factor: 2 = doppelte Punkte (Power-up Gold). cutId und speed kommen von der Klinge.
     * @returns {{ points: number, critical: number }} critical: Extrapunkte, 0 = nicht kritisch
     */
    addFruit(type, { factor = 1, cutId, speed = 0, x = 0, y = 0 } = {}) {
      const gained = type.points * factor;
      // Erst die Geschwindigkeit: Nur schnelle Treffer dürfen würfeln.
      const isCritical = speed >= settings.criticalSpeed && random() < settings.criticalChance;
      const critical = isCritical ? settings.criticalBonus * factor : 0;
      if (isCritical) criticals++;
      points += gained + critical;
      fruits++;
      if (cutId !== undefined) {
        const count = swipe?.cutId === cutId ? swipe.count + 1 : 1;
        swipe = { cutId, count, factor, x, y };
      }
      return { points: gained, critical };
    },
    /**
     * Schnitt abrechnen, sobald er nicht mehr läuft.
     * @param {number | null} activeCutId  der gerade laufende Schnitt, null = keiner
     * @returns {{ count: number, bonus: number, factor: number, x: number, y: number } | null}
     */
    endCut(activeCutId = null) {
      if (!swipe || swipe.cutId === activeCutId) return null;
      const { count, factor, x, y } = swipe;
      swipe = null;
      if (count < settings.comboMin) return null;
      const bonus = count * factor; // Gold zählt, wenn es beim letzten Treffer aktiv war
      points += bonus;
      maxCombo = Math.max(maxCombo, count);
      return { count, bonus, factor, x, y };
    },
    /** Punktabzug, nie unter 0. */
    penalize(amount) {
      points = Math.max(0, points - amount);
    },
    getPoints: () => points,
    getFruits: () => fruits,
    /** Für die Erfolge. */
    getStats: () => ({ maxCombo, criticals }),
  };
}

/** Schnitt ist zu Ende: Gab es eine Combo, groß anzeigen. */
export function scoreCutEnd(score, effects, activeCutId) {
  const combo = score.endCut(activeCutId);
  if (!combo) return;
  effects.combo(combo.count);
  effects.label(combo.x, combo.y + EFFECTS.textGap, TEXTS.hits.combo(combo.count, combo.bonus), {
    color: '#FFD23F',
    size: EFFECTS.comboSize,
    seconds: EFFECTS.comboSeconds,
  });
}

/** Ein Fruchttreffer: zählen und anzeigen. hit = { cutId, speed } von der Klinge. */
export function scoreHit(score, effects, fruit, hit, factor = 1) {
  // Folgt ein neuer Schnitt direkt auf den alten, erst den alten abrechnen.
  if (hit) scoreCutEnd(score, effects, hit.cutId);
  const { x, y } = fruit;
  const result = score.addFruit(fruit.type, { ...hit, factor, x, y });
  effects.label(x, y, `+${result.points}`, { color: factor > 1 ? '#FFC04D' : '#FFF1CC' });
  if (result.critical) {
    effects.label(x, y - EFFECTS.textGap, TEXTS.hits.critical(result.critical), {
      color: '#FF9A2E',
      size: EFFECTS.criticalSize,
      seconds: EFFECTS.comboSeconds,
    });
  }
  return result;
}

/**
 * Am Rundenende: Rekord des Modus und Gesamtzähler speichern.
 * @param {ReturnType<typeof import('../services/storage.js').createStorage>} storage
 * @param {{ mode: string, score: number, fruits: number, criticals?: number }} result
 * @returns {{ highscore: number, isRecord: boolean }}
 */
export function recordRound(storage, { mode, score, fruits, criticals = 0 }) {
  const before = storage.get().highscores[mode] ?? 0;
  const isRecord = score > before;
  storage.update((data) => {
    if (isRecord && Object.hasOwn(data.highscores, mode)) data.highscores[mode] = score;
    data.totalPoints += score;
    data.totalFruits += fruits;
    data.criticalHits += criticals;
  });
  return { highscore: Math.max(before, score), isRecord };
}
