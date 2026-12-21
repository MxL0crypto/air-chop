// Zeitmodus (60 Sekunden). Noch leer: Die Regeln kommen in CC-08.

import { GAME } from '../../config.js';

export function createTimedMode() {
  let score = 0;
  let elapsed = 0; // Rundenzeit in Sekunden

  return {
    id: 'timed',
    name: 'Zeitmodus',
    start() {
      score = 0;
      elapsed = 0;
    },
    /** dt: Physik-Zeit (mit Zeitlupe), realDt: echte Zeit – beides in Sekunden. */
    update(dt, realDt) {
      elapsed += realDt;
    },
    onFruitCut(fruit) {},
    onFruitMissed(fruit) {},
    onBombCut(bomb) {},
    // VORLÄUFIG: Proberunde endet nach fester Zeit.
    isOver: () => elapsed >= GAME.placeholderRoundSeconds,
    result: () => ({ mode: 'timed', score, fruits: 0, durationMs: Math.round(elapsed * 1000) }),
  };
}
