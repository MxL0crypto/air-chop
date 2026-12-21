// =============================================================================
// Modus Arcade: Regeln wie im Zeitmodus, dazu Power-ups
// Frost = Zeitlupe (die Rundenzeit läuft normal), Gold = doppelte Punkte,
// Wirbel = viele Früchte von den Seiten, keine Bomben.
// =============================================================================

import { TEXTS } from '../../ui/texte.js';
import { ARCADE } from '../../config.js';
import { createTimedMode } from './timed.js';
import { createArcadeSpawner, createPowerupTimers } from '../entities/powerup.js';

export function createArcadeMode({ settings = ARCADE, spawner, random } = {}) {
  const timers = createPowerupTimers(settings.powerups);
  const mode = createTimedMode({
    settings,
    random,
    spawner: spawner ?? createArcadeSpawner({ timers, settings }),
  });
  const timed = { start: mode.start, update: mode.update, onFruitCut: mode.onFruitCut, result: mode.result };
  // Für die Erfolge (kommen später):
  let used = new Set(); // in dieser Runde aktivierte Power-ups
  let frostFruits = 0; // während Frost geschnittene Früchte

  return Object.assign(mode, {
    id: 'arcade',
    name: TEXTS.modes.arcade,
    start() {
      timers.clear();
      used = new Set();
      frostFruits = 0;
      timed.start();
    },
    update(dt, realDt) {
      timers.update(realDt);
      if (timers.isActive('wirbel')) mode.field.removeBombs();
      const scale = timers.isActive('frost') ? settings.powerups.frost.timeScale : 1;
      timed.update(dt * scale, realDt);
      if (mode.getTimeLeft() === 0) timers.clear();
    },
    getPointsFactor: () => (timers.isActive('gold') ? settings.powerups.gold.factor : 1),
    onFruitCut(fruit, hit) {
      if (timers.isActive('frost')) frostFruits++;
      return timed.onFruitCut(fruit, hit);
    },
    onPowerup({ type }) {
      timers.activate(type.id);
      used.add(type.id);
      mode.field.effects.banner(`${type.name.toUpperCase()}!`, type.color);
    },
    getPowerups: timers.list,
    result: () => ({ ...timed.result(), mode: 'arcade', powerups: [...used], frostFruits }),
  });
}
