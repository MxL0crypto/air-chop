// =============================================================================
// Würfe: Wellen von unten, mit wachsender Schwierigkeit (Kurven in config.js)
// =============================================================================

import { BOMB, FRUIT, SPAWN } from '../config.js';
import { FRUIT_TYPES } from './fruitTypes.js';
import { createFruit } from './entities/fruit.js';
import { createBomb } from './entities/bomb.js';

/** bombs: Bomben-Einstellungen oder null (ohne Bomben, z. B. Zen). */
export function createSpawner({ settings = SPAWN, random = Math.random, bombs = null } = {}) {
  let elapsed = 0;
  let wait = settings.firstDelay; // Sekunden bis zur nächsten Welle
  let queue = []; // { time: Sekunden bis zum Start, bomb } für jedes Objekt der Welle

  const between = ([min, max]) => min + random() * (max - min);
  const level = () => Math.min(1, elapsed / settings.rampSeconds);
  const curve = ([from, to]) => from + (to - from) * level();

  // Flugbahn von unten. aspect = Breite / Höhe des Bildschirms.
  function flight(aspect, radius) {
    const speed = curve(settings.speed);
    const gravity = FRUIT.gravity * speed * speed; // schneller, aber gleich hoch
    const x = between(settings.startRange) * aspect;
    const y = 1 + radius; // knapp unter dem Bildschirmrand
    // Höchster Punkt, nie so hoch, dass die Frucht oben anstößt.
    const apexY = Math.max(radius, 1 - between(settings.apexHeight));
    const up = Math.sqrt(2 * gravity * (y - apexY));
    const flight = (2 * up) / gravity; // hoch und wieder runter
    const vx = ((aspect / 2 - x) * between(settings.towardCenter)) / flight;
    const spin = (random() * 2 - 1) * FRUIT.maxSpin * Math.PI * 2;
    return { x, y, vx, vy: -up, gravity, spin };
  }

  function throwObject(aspect, isBomb) {
    const type = isBomb ? null : FRUIT_TYPES[Math.floor(random() * FRUIT_TYPES.length)];
    const radius = isBomb ? bombs.size / 2 : Math.max(type.width, type.height) / 2;
    const flightData = flight(aspect, radius);
    // Bomben drehen sich kaum, damit die Zündschnur oben erkennbar bleibt.
    if (isBomb) return createBomb({ ...flightData, spin: flightData.spin * 0.3 });
    return createFruit({ type, ...flightData, angle: random() * Math.PI * 2 });
  }

  // Welche Objekte einer Welle werden Bomben?
  function rollBombs(count) {
    const flags = Array(count).fill(false);
    if (!bombs) return flags;
    const chance = curve(bombs.chance);
    let left = Math.round(curve(bombs.maxPerWave));
    for (let i = level() < bombs.aloneFromLevel ? 1 : 0; i < count && left > 0; i++) {
      if (random() >= chance) continue;
      flags[i] = true;
      left--;
    }
    return flags;
  }

  return {
    flight, // auch für Power-ups
    /** Gibt die in diesem Schritt geworfenen Früchte und Bomben zurück. */
    update(dt, aspect) {
      elapsed += dt;
      wait -= dt;
      if (wait <= 0) {
        const min = Math.round(curve(settings.countMin));
        const max = Math.round(curve(settings.countMax));
        const count = min + Math.floor(random() * (max - min + 1));
        rollBombs(count).forEach((bomb, i) => {
          queue.push({ time: i === 0 ? 0 : random() * settings.staggerSeconds, bomb });
        });
        wait += curve(settings.pauseSeconds);
      }
      for (const entry of queue) entry.time -= dt;
      const thrown = queue.filter((entry) => entry.time <= 0).map((entry) => throwObject(aspect, entry.bomb));
      queue = queue.filter((entry) => entry.time > 0);
      return thrown;
    },
  };
}
