// =============================================================================
// Würfe: Wellen von unten, mit wachsender Schwierigkeit (Kurven in config.js)
// =============================================================================

import { FRUIT, SPAWN } from '../config.js';
import { FRUIT_TYPES } from './fruitTypes.js';
import { createFruit } from './entities/fruit.js';

export function createSpawner({ settings = SPAWN, random = Math.random } = {}) {
  let elapsed = 0;
  let wait = settings.firstDelay; // Sekunden bis zur nächsten Welle
  let queue = []; // Sekunden bis zum Start der einzelnen Objekte dieser Welle

  const between = ([min, max]) => min + random() * (max - min);
  const level = () => Math.min(1, elapsed / settings.rampSeconds);
  const curve = ([from, to]) => from + (to - from) * level();

  // Ein Wurf. aspect = Breite / Höhe des Bildschirms.
  function throwFruit(aspect) {
    const type = FRUIT_TYPES[Math.floor(random() * FRUIT_TYPES.length)];
    const radius = Math.max(type.width, type.height) / 2;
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
    return createFruit({ type, x, y, vx, vy: -up, gravity, angle: random() * Math.PI * 2, spin });
  }

  return {
    /** Gibt die in diesem Schritt geworfenen Früchte zurück. */
    update(dt, aspect) {
      elapsed += dt;
      wait -= dt;
      if (wait <= 0) {
        const min = Math.round(curve(settings.countMin));
        const max = Math.round(curve(settings.countMax));
        const count = min + Math.floor(random() * (max - min + 1));
        for (let i = 0; i < count; i++) queue.push(i === 0 ? 0 : random() * settings.staggerSeconds);
        wait += curve(settings.pauseSeconds);
      }
      queue = queue.map((time) => time - dt);
      const thrown = queue.filter((time) => time <= 0).map(() => throwFruit(aspect));
      queue = queue.filter((time) => time > 0);
      return thrown;
    },
  };
}
