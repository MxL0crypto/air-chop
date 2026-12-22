// =============================================================================
// Effekte: weißer Blitz, Wackeln, rotes X, Punktabzug und schwebende und große Schrift. Positionen in Bildschirmhöhen.
// =============================================================================

import { EFFECTS } from '../config.js';
import { drawEffect } from './sprites.js';

// Schrift wie .hit in hud.css: leicht schräg, dicke Kontur, harte Schattenkante.
function drawHitText(ctx, text, x, y, size, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((-6 * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.font = `400 ${size}px "Lilita One", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2B1708';
  ctx.lineWidth = size * 0.16;
  ctx.strokeText(text, 0, size * 0.1); // Schattenkante
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// Kurzer "Plopp" beim Erscheinen: 0.7 → 1.08 → 1 (wie hit-float in hud.css).
const popScale = (progress) => (progress < 0.3 ? 0.7 + (progress / 0.3) * 0.38 : Math.max(1, 1.08 - (progress - 0.3) * 0.4));

// "Weniger Bewegung" am Gerät eingestellt (DESIGN.md).
const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function createEffects({ settings = EFFECTS, random = Math.random } = {}) {
  let flash = 0; // Restzeit in Sekunden
  let shake = 0;
  let slow = 0; // Restzeit der Verlangsamung nach großer Combo
  let explosions = []; // { x, y, age }
  let crosses = []; // { x, y, age }
  let labels = []; // { x, y, text, age }
  let banners = []; // { text, color, age }

  return {
    /** Bombe an (x, y): Explosion, Blitz und Wackeln. */
    blast(x, y) {
      explosions.push({ x, y, age: 0 });
      flash = settings.flashSeconds;
      shake = settings.shakeSeconds;
    },
    /** Große Combo: kurz verlangsamen. */
    combo(count) {
      if (count >= settings.comboSlowCount && !reducedMotion()) slow = settings.comboSlowSeconds;
    },
    /** So schnell läuft die Physik gerade (1 = normal). */
    timeFactor: () => (slow > 0 ? settings.comboSlowFactor : 1),
    cross(x, y) {
      crosses.push({ x, y, age: 0 });
    },
    /** Schwebende Schrift an einer Stelle. Ohne Angaben: roter Punktabzug. */
    label(x, y, text, { color = '#FF5A4A', size = settings.labelSize, seconds = settings.labelSeconds } = {}) {
      labels.push({ x, y, text, color, size, seconds, age: 0 });
    },
    /** Großer Schriftzug in der Bildmitte. */
    banner(text, color) {
      banners.push({ text, color, age: 0 });
    },
    step(dt) {
      flash = Math.max(0, flash - dt);
      shake = Math.max(0, shake - dt);
      slow = Math.max(0, slow - dt);
      for (const explosion of explosions) explosion.age += dt;
      explosions = explosions.filter((explosion) => explosion.age < settings.explosionSeconds);
      for (const cross of crosses) cross.age += dt;
      crosses = crosses.filter((cross) => cross.age < settings.crossSeconds);
      for (const label of labels) label.age += dt;
      labels = labels.filter((label) => label.age < label.seconds);
      for (const banner of banners) banner.age += dt;
      banners = banners.filter((banner) => banner.age < settings.bannerSeconds);
    },
    /** Versatz beim Wackeln, wird zum Ende hin kleiner. */
    shakeOffset() {
      if (shake <= 0 || reducedMotion()) return { x: 0, y: 0 };
      const strength = settings.shakeStrength * (shake / settings.shakeSeconds);
      return { x: (random() * 2 - 1) * strength, y: (random() * 2 - 1) * strength };
    },
    drawExplosions(ctx, height) {
      ctx.save();
      const base = ctx.globalAlpha;
      for (const { x, y, age } of explosions) {
        const progress = age / settings.explosionSeconds;
        ctx.globalAlpha = base * Math.min(1, 2 * (1 - progress));
        const size = settings.explosionSize * height * (0.6 + 0.4 * Math.sqrt(progress));
        drawEffect(ctx, 'explosion', x * height, y * height, size);
      }
      ctx.restore();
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
        if (drawEffect(ctx, 'kreuz', x, y, half * 2.7)) continue;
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
    /** Steigt langsam auf, verblasst und bleibt immer ganz im Bild. */
    drawLabels(ctx, width, height) {
      const still = reducedMotion();
      ctx.save();
      const base = ctx.globalAlpha;
      for (const label of labels) {
        const size = label.size * height;
        ctx.font = `400 ${size}px "Lilita One", system-ui, sans-serif`;
        const progress = label.age / label.seconds;
        const half = ctx.measureText(label.text).width / 2 + size * 0.1;
        const rise = still ? 0 : settings.labelRise * progress;
        const x = Math.min(width - half, Math.max(half, label.x * height));
        const y = Math.min(height - size, Math.max(size, (label.y - rise) * height));
        ctx.globalAlpha = base * Math.min(1, 2 * (1 - progress));
        drawHitText(ctx, label.text, x, y, size, label.color, still ? 1 : popScale(progress));
      }
      ctx.restore();
    },
    /** Mehrere gleichzeitig stehen untereinander. */
    drawBanners(ctx, width, height) {
      const size = settings.bannerSize * height;
      const still = reducedMotion();
      ctx.save();
      const base = ctx.globalAlpha;
      banners.forEach((banner, i) => {
        const y = height * 0.38 + i * size * 1.3;
        const progress = banner.age / settings.bannerSeconds;
        ctx.globalAlpha = base * Math.min(1, 3 * (1 - progress));
        drawHitText(ctx, banner.text, width / 2, y, size, banner.color, still ? 1 : popScale(progress));
      });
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
    getLabels: () => labels,
    getBanners: () => banners,
    isFlashing: () => flash > 0,
  };
}
