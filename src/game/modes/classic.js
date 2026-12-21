// =============================================================================
// Modus Klassisch: 3 Leben
// Verpasste Frucht = 1 Leben weg, Bombe getroffen = 1 Leben weg.
// Verpasste Bombe = nichts. Ohne Leben ist die Runde vorbei.
// =============================================================================

import { BOMB, CLASSIC } from '../../config.js';
import { createField } from '../field.js';
import { createSpawner } from '../spawner.js';
import { createScore } from '../scoring.js';

export function createClassicMode({ settings = CLASSIC, spawner } = {}) {
  let score = createScore();
  let lives = settings.lives;
  let elapsed = 0; // Rundenzeit in Sekunden, steht nach dem letzten Leben still
  let endingFor = 0; // Sekunden seit dem letzten verlorenen Leben

  function loseLife() {
    if (lives <= 0) return;
    lives--;
    if (lives === 0) mode.field.stop();
  }

  const mode = {
    id: 'classic',
    name: 'Klassisch',
    field: null,
    start() {
      score = createScore();
      lives = settings.lives;
      elapsed = 0;
      endingFor = 0;
      mode.field = createField({
        spawner: spawner ?? createSpawner({ bombs: BOMB }),
        onCut: mode.onFruitCut,
        onMissed: mode.onFruitMissed,
        onBombCut: mode.onBombCut,
      });
    },
    /** dt: Physik-Zeit (mit Zeitlupe), realDt: echte Zeit – beides in Sekunden. */
    update(dt, realDt) {
      if (lives > 0) elapsed += realDt;
      else endingFor += realDt;
      mode.field.step(dt);
    },
    onFruitCut(fruit) {
      score.addFruit(fruit.type);
    },
    onFruitMissed(fruit) {
      mode.field.effects.cross(fruit.x, fruit.y);
      loseLife();
    },
    onBombCut() {
      loseLife();
    },
    getLives: () => lives,
    // Erst nach einer kurzen Pause, damit man sieht, was passiert ist.
    isOver: () => lives === 0 && endingFor >= settings.endDelaySeconds,
    result: () => ({
      mode: 'classic',
      score: score.getPoints(),
      fruits: score.getFruits(),
      durationMs: Math.round(elapsed * 1000),
    }),
  };
  return mode;
}
