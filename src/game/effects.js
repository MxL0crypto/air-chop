// =============================================================================
// Effekte: weißer Blitz, Wackeln, rotes X, Punktabzug und große Schrift. Positionen in Bildschirmhöhen.
// =============================================================================

import { EFFECTS } from '../config.js';

export function createEffects({ settings = EFFECTS, random = Math.random } = {}) {
  let flash = 0; // Restzeit in Sekunden
  let shake = 0;
  let crosses = []; // { x, y, age }
  let labels = []; // { x, y, text, age }
  let banners = []; // { text, color, age }

  return {
    /** Bombe: Blitz und Wackeln. */
    blast() {
      flash = settings.flashSeconds;
      shake = settings.shakeSeconds;
    },
    cross(x, y) {
      crosses.push({ x, y, age: 0 });
    },
    label(x, y, text) {
      labels.push({ x, y, text, age: 0 });
    },
    /** Großer Schriftzug in der Bildmitte. */
    banner(text, color) {
      banners.push({ text, color, age: 0 });
    },
    step(dt) {
      flash = Math.max(0, flash - dt);
      shake = Math.max(0, shake - dt);
      for (const cross of crosses) cross.age += dt;
      crosses = crosses.filter((cross) => cross.age < settings.crossSeconds);
      for (const label of labels) label.age += dt;
      labels = labels.filter((label) => label.age < settings.labelSeconds);
      for (const banner of banners) banner.age += dt;
      banners = banners.filter((banner) => banner.age < settings.bannerSeconds);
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
    /** Steigt langsam auf, verblasst und bleibt immer ganz im Bild. */
    drawLabels(ctx, width, height) {
      const size = settings.labelSize * height;
      ctx.save();
      ctx.font = `800 ${size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.18;
      ctx.strokeStyle = '#2B1708';
      ctx.fillStyle = '#FF5A4A';
      const base = ctx.globalAlpha;
      for (const label of labels) {
        const progress = label.age / settings.labelSeconds;
        const x = Math.min(width - size, Math.max(size, label.x * height));
        const y = Math.min(height - size, Math.max(size, (label.y - settings.labelRise * progress) * height));
        ctx.globalAlpha = base * Math.min(1, 2 * (1 - progress));
        ctx.strokeText(label.text, x, y);
        ctx.fillText(label.text, x, y);
      }
      ctx.restore();
    },
    /** Mehrere gleichzeitig stehen untereinander. */
    drawBanners(ctx, width, height) {
      const size = settings.bannerSize * height;
      ctx.save();
      ctx.font = `800 ${size}px "Lilita One", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.18;
      ctx.strokeStyle = '#2B1708';
      const base = ctx.globalAlpha;
      banners.forEach((banner, i) => {
        const y = height * 0.38 + i * size * 1.1;
        ctx.globalAlpha = base * Math.min(1, 3 * (1 - banner.age / settings.bannerSeconds));
        ctx.fillStyle = banner.color;
        ctx.strokeText(banner.text, width / 2, y);
        ctx.fillText(banner.text, width / 2, y);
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
