// =============================================================================
// Das Spielfeld einer Runde: Früchte, Hälften und Saft.
// Ein Modus benutzt es und erfährt über onCut / onMissed, was passiert.
// Gerechnet wird in Bildschirmhöhen, nur Klinge und Zeichnen kennen Pixel.
// =============================================================================

import { createSpawner } from './spawner.js';
import { createParticles } from './particles.js';
import { createHalves, segmentHitsFruit, stepBody } from './entities/fruit.js';
import { drawFruit } from './sprites.js';

export function createField({ onCut, onMissed, spawner = createSpawner(), particles = createParticles() }) {
  let fruits = [];
  let halves = [];
  let aspect = 4 / 3; // Breite / Höhe

  const fallen = (body) => body.vy > 0 && body.y - Math.max(body.type.width, body.type.height) / 2 > 1;

  return {
    resize(width, height) {
      aspect = width / height;
    },
    add(fruit) {
      fruits.push(fruit);
    },
    step(dt) {
      fruits.push(...spawner.update(dt, aspect));
      for (const body of fruits) stepBody(body, dt);
      for (const body of halves) stepBody(body, dt);
      particles.step(dt);
      halves = halves.filter((body) => !fallen(body));
      const missed = fruits.filter(fallen);
      fruits = fruits.filter((body) => !fallen(body));
      missed.forEach(onMissed);
    },
    /**
     * Neue Segmente der scharfen Klinge (in Pixeln) gegen alle Früchte prüfen.
     * @param {number} height  Bildschirmhöhe in Pixeln
     */
    cut(segments, height) {
      for (const segment of segments) {
        const from = { x: segment.from.x / height, y: segment.from.y / height };
        const to = { x: segment.to.x / height, y: segment.to.y / height };
        fruits = fruits.filter((fruit) => {
          if (!segmentHitsFruit(from, to, fruit)) return true;
          const direction = { x: to.x - from.x, y: to.y - from.y };
          const length = Math.hypot(direction.x, direction.y) || 1;
          halves.push(...createHalves(fruit, direction));
          particles.splash(fruit.x, fruit.y, fruit.type.juice, direction.x / length, direction.y / length);
          onCut(fruit, { cutId: segment.cutId, speed: segment.speed });
          return false;
        });
      }
    },
    draw(ctx, height, alpha) {
      particles.draw(ctx, height, true);
      for (const body of halves) drawFruit(ctx, body, height, alpha);
      for (const body of fruits) drawFruit(ctx, body, height, alpha);
      particles.draw(ctx, height, false);
    },
    getFruits: () => fruits,
    getHalves: () => halves,
  };
}
