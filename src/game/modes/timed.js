// =============================================================================
// Zeitmodus: 60 Sekunden, keine Leben
// Verpasste Frucht = nichts. Bombe getroffen = Punktabzug (nie unter 0).
// Bei 0 Sekunden kommen keine Würfe mehr, der Rest fällt noch runter und zählt nicht.
// =============================================================================

import { TEXTS } from '../../ui/texte.js';
import { BOMB, TIMED } from '../../config.js';
import { createField } from '../field.js';
import { createSpawner } from '../spawner.js';
import { createScore, scoreCutEnd, scoreHit } from '../scoring.js';

export function createTimedMode({ settings = TIMED, spawner, random } = {}) {
  let score = createScore({ random });
  let elapsed = 0; // Rundenzeit in Sekunden, steht bei Ablauf still
  let endingFor = 0; // Sekunden seit Ablauf der Zeit
  let bombHits = 0;

  const timeUp = () => elapsed >= settings.seconds;

  const mode = {
    id: 'timed',
    name: TEXTS.modes.timed,
    field: null,
    start() {
      score = createScore({ random });
      elapsed = 0;
      endingFor = 0;
      bombHits = 0;
      mode.field = createField({
        spawner: spawner ?? createSpawner({ settings: settings.spawn, bombs: BOMB }),
        onCut: mode.onFruitCut,
        onCutEnd: mode.onCutEnd,
        onMissed: mode.onFruitMissed,
        onBombCut: mode.onBombCut,
        onPowerup: mode.onPowerup, // nur Arcade
      });
    },
    /** dt: Physik-Zeit (mit Zeitlupe), realDt: echte Zeit – beides in Sekunden. */
    update(dt, realDt) {
      if (timeUp()) {
        endingFor += realDt;
      } else {
        elapsed += realDt;
        // Kleine Toleranz: viele addierte Zeitschritte treffen die 60 nicht ganz genau.
        if (elapsed >= settings.seconds - 1e-6) {
          elapsed = settings.seconds;
          mode.field.stop();
        }
      }
      mode.field.step(dt, realDt);
    },
    onFruitCut(fruit, hit) {
      return scoreHit(score, mode.field.effects, fruit, hit, mode.getPointsFactor?.());
    },
    onCutEnd(activeCutId) {
      scoreCutEnd(score, mode.field.effects, activeCutId);
    },
    onFruitMissed() {},
    onBombCut(bomb) {
      bombHits++;
      score.penalize(settings.bombPenalty);
      mode.field.effects.label(bomb.x, bomb.y, `-${settings.bombPenalty}`);
    },
    getTimeLeft: () => settings.seconds - elapsed,
    isOver: () =>
      timeUp() &&
      endingFor >= settings.endDelaySeconds &&
      mode.field.getFruits().length === 0 &&
      mode.field.getHalves().length === 0,
    result: () => ({
      mode: 'timed',
      score: score.getPoints(),
      fruits: score.getFruits(),
      ...score.getStats(),
      bombHits,
      durationMs: Math.round(elapsed * 1000),
    }),
  };
  return mode;
}
