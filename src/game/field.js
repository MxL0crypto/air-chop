// =============================================================================
// Das Spielfeld einer Runde: Früchte, Bomben, Hälften, Saft und Effekte.
// Ein Modus benutzt es und erfährt über onCut / onCutEnd / onMissed / onBombCut, was passiert.
// Gerechnet wird in Bildschirmhöhen, nur Klinge und Zeichnen kennen Pixel.
// =============================================================================

import { EFFECTS } from '../config.js';
import { createSpawner } from './spawner.js';
import { createParticles } from './particles.js';
import { createEffects } from './effects.js';
import { createHalves, segmentHitsFruit, stepBody } from './entities/fruit.js';
import { drawFruit } from './sprites.js';

export function createField({
  onCut,
  onCutEnd = () => {},
  onMissed,
  onBombCut = () => {},
  onPowerup = () => {},
  spawner = createSpawner(),
  particles = createParticles(),
  effects = createEffects(),
}) {
  let fruits = []; // alles, was fliegt und geschnitten werden kann (auch Bomben)
  let stopped = false; // Runde entschieden: nichts Neues, nichts mehr schneiden
  let halves = [];
  let freeze = 0; // Restzeit des Stopp-Effekts in Sekunden
  let aspect = 4 / 3; // Breite / Höhe

  const fallen = (body) => body.vy > 0 && body.y - Math.max(body.type.width, body.type.height) / 2 > 1;

  return {
    effects,
    /** Runde entschieden: Was in der Luft ist, fliegt noch aus, zählt aber nicht mehr. */
    stop() {
      stopped = true;
      onCutEnd(null); // eine laufende Combo noch gutschreiben
    },
    resize(width, height) {
      aspect = width / height;
    },
    add(fruit) {
      fruits.push(fruit);
    },
    /** Alle fliegenden Bomben zerplatzen lassen, ohne Strafe (Power-up Wirbel). */
    removeBombs() {
      for (const body of fruits) if (body.isBomb) particles.shatter(body.x, body.y);
      fruits = fruits.filter((body) => !body.isBomb);
    },
    /** realDt: echte Zeit für Blitz und Schriften, damit die Zeitlupe sie nicht dehnt. */
    step(dt, realDt = dt) {
      if (freeze > 0) {
        freeze -= realDt;
        return;
      }
      dt *= effects.timeFactor();
      if (!stopped) fruits.push(...spawner.update(dt, aspect));
      for (const body of fruits) stepBody(body, dt);
      for (const body of halves) stepBody(body, dt);
      particles.step(dt);
      effects.step(realDt);
      halves = halves.filter((body) => !fallen(body));
      const missed = fruits.filter(fallen);
      fruits = fruits.filter((body) => !fallen(body));
      // Verpasste Bomben und Power-ups sind egal. stopped wird je Frucht neu geprüft.
      for (const body of missed) if (!stopped && !body.isBomb && !body.isPowerup) onMissed(body);
    },
    /**
     * Neue Segmente der scharfen Klinge (in Pixeln) gegen alle Früchte prüfen.
     * @param {number} height  Bildschirmhöhe in Pixeln
     * @param {number | null} activeCutId  der noch laufende Schnitt, null = Klinge stumpf
     */
    cut(segments, height, activeCutId = null) {
      for (const segment of segments) {
        const from = { x: segment.from.x / height, y: segment.from.y / height };
        const to = { x: segment.to.x / height, y: segment.to.y / height };
        fruits = fruits.filter((fruit) => {
          if (stopped || !segmentHitsFruit(from, to, fruit)) return true;
          if (fruit.isBomb) {
            particles.shatter(fruit.x, fruit.y);
            effects.blast(fruit.x, fruit.y);
            onBombCut(fruit);
            return false;
          }
          const direction = { x: to.x - from.x, y: to.y - from.y };
          const length = Math.hypot(direction.x, direction.y) || 1;
          halves.push(...createHalves(fruit, direction));
          let critical = false;
          if (fruit.isPowerup) onPowerup(fruit);
          else critical = Boolean(onCut(fruit, { cutId: segment.cutId, speed: segment.speed })?.critical);
          if (critical) freeze = EFFECTS.freezeSeconds;
          const size = critical ? EFFECTS.criticalSplash : 1;
          particles.splash(fruit.x, fruit.y, fruit.type.juice, direction.x / length, direction.y / length, size);
          return false;
        });
      }
      onCutEnd(activeCutId);
    },
    draw(ctx, height, frameAlpha) {
      const alpha = freeze > 0 ? 1 : frameAlpha; // beim Stopp-Effekt steht das Bild wirklich
      const width = aspect * height;
      const shake = effects.shakeOffset();
      ctx.save();
      ctx.translate(shake.x * height, shake.y * height);
      particles.draw(ctx, height, true);
      for (const body of halves) drawFruit(ctx, body, height, alpha);
      for (const body of fruits) drawFruit(ctx, body, height, alpha);
      particles.draw(ctx, height, false);
      effects.drawExplosions(ctx, height);
      effects.drawCrosses(ctx, width, height);
      ctx.restore();
      effects.drawFlash(ctx, width, height); // Blitz wackelt nicht mit
      effects.drawLabels(ctx, width, height); // über dem Blitz, damit man den Abzug sofort sieht
      effects.drawBanners(ctx, width, height);
    },
    getFruits: () => fruits,
    getHalves: () => halves,
    /** Saft und Splitter; die Klingen-Partikel teilen sich mit ihnen die Grenze. */
    getParticleCount: () => particles.count(),
  };
}
