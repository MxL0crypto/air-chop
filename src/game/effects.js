// =============================================================================
// Effekte: weißer Blitz, Wackeln und rotes X. Positionen in Bildschirmhöhen.
// =============================================================================

import { EFFECTS } from '../config.js';

export function createEffects({ settings = EFFECTS, random = Math.random } = {}) {
  let flash = 0; // Restzeit in Sekunden
  let shake = 0;
  let crosses = []; // { x, y, age }

  return {
    /** Bombe: Blitz und Wackeln. */
    blast() {
      flash = settings.flashSeconds;
      shake = settings.shakeSeconds;
    },
    cross(x, y) {
      crosses.push({ x, y, age: 0 });
    },
    step(dt) {
      flash = Math.max(0, flash - dt);
      shake = Math.max(0, shake - dt);
      for (const cross of crosses) cross.age += dt;
      crosses = crosses.filter((cross) => cross.age < settings.crossSeconds);
    },
    /** Versatz beim Wackeln, wird zum Ende hin kleiner. */
    shakeOffset() {
      if (shake <= 0) return { x: 0, y: 0 };
      const strength = settings.shakeStrength * (shake / settings.shakeSeconds);
      return { x: (random() * 2 - 1) * strength, y: (random() * 2 - 1) * strength };
    },
    /** Das X bleibt immer ganz im Bild, auch wenn die Frucht am Rand rausfiel. */
    drawCrosses(ctx, width, height) {
      const half = (settings.crossSize * height) / 2;
      const margin = half * 1.4;
      ctx.save();
      ctx.lineCap = 'round';
      const base = ctx.globalAlpha;
      for (const cross of crosses) {
        const x = Math.min(width - margin, Math.max(margin, cross.x * height));
        const y = Math.min(height - margin, Math.max(margin, cross.y * height));
        ctx.globalAlpha = base * Math.min(1, 2 * (1 - cross.age / settings.crossSeconds));
        for (const [color, thickness] of [['#2B1708', 0.6], ['#FF5A4A', 0.34]]) {
          ctx.strokeStyle = color;
          ctx.lineWidth = half * thickness;
          ctx.beginPath();
          ctx.moveTo(x - half, y - half);
          ctx.lineTo(x + half, y + half);
          ctx.moveTo(x + half, y - half);
          ctx.lineTo(x - half, y + half);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    drawFlash(ctx, width, height) {
      if (flash <= 0) return;
      ctx.save();
      ctx.globalAlpha *= settings.flashOpacity * (flash / settings.flashSeconds);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    },
    getCrosses: () => crosses,
    isFlashing: () => flash > 0,
  };
}
