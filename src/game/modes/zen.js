// Testmodus "Zen" (nur intern, ?test=zen): endlos, ohne Leben, ohne Bomben.

import { TEXTS } from '../../ui/texte.js';
import { createField } from '../field.js';

export function createZenMode() {
  let score = 0;
  let elapsed = 0;

  const mode = {
    id: 'zen',
    name: TEXTS.modes.zen,
    field: null,
    start() {
      score = 0;
      elapsed = 0;
      mode.field = createField({ onCut: mode.onFruitCut, onMissed: mode.onFruitMissed });
    },
    update(dt, realDt) {
      elapsed += realDt;
      mode.field.step(dt);
    },
    onFruitCut(fruit) {
      score += fruit.type.points;
    },
    onFruitMissed() {}, // Zen: Verpassen kostet nichts
    onBombCut() {},
    isOver: () => false,
    result: () => ({ mode: 'zen', score, fruits: 0, durationMs: Math.round(elapsed * 1000) }),
  };
  return mode;
}
