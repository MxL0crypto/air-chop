// =============================================================================
// Testseite für die Klinge (Adresse mit ?test=klinge)
// -----------------------------------------------------------------------------
// 5 feste Zielscheiben: Beim Durchschneiden leuchten sie kurz auf und zählen mit.
// Unten steht, wie schnell der Finger gerade ist und wo die Schwelle liegt.
// =============================================================================

import { BLADE, BLADE_TEST } from '../config.js';
import { segmentHitsCircle } from './collision.js';

// Lage der Scheiben als Anteil von Breite und Höhe.
const POSITIONS = [
  [0.18, 0.3],
  [0.82, 0.3],
  [0.5, 0.45],
  [0.26, 0.68],
  [0.74, 0.68],
];

export function createBladeTest() {
  const targets = POSITIONS.map(([rx, ry]) => ({ rx, ry, count: 0, lastCutId: 0, hitAt: -Infinity }));

  const place = (target, width, height) => ({ x: target.rx * width, y: target.ry * height });

  function drawTargets(ctx, width, height, now) {
    const radius = height * BLADE_TEST.targetRadius;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(radius * 0.7)}px system-ui, sans-serif`;
    for (const target of targets) {
      const { x, y } = place(target, width, height);
      const flash = Math.max(0, 1 - (now - target.hitAt) / BLADE_TEST.flashMs);
      const rings = [
        [1 + flash * 0.25, flash > 0 ? '#fff6a8' : '#ff5a5f'],
        [0.72, '#ffffff'],
        [0.46, flash > 0 ? '#ffd23f' : '#ff5a5f'],
      ];
      for (const [scale, color] of rings) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1b1b2f';
      ctx.fillText(String(target.count), x, y);
    }
  }

  function drawSpeed(ctx, width, height, blade) {
    const speed = blade.getSpeed();
    const threshold = BLADE.sharpSpeed;
    const max = threshold * 3; // rechtes Ende des Balkens
    const barWidth = Math.min(width * 0.7, 640);
    const x = (width - barWidth) / 2;
    const y = height - 40;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(x - 16, y - 42, barWidth + 32, 74);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(x, y, barWidth, 16);
    ctx.fillStyle = blade.isSharp() ? '#3dff7a' : '#7fd4ff';
    ctx.fillRect(x, y, barWidth * Math.min(speed / max, 1), 16);
    ctx.fillStyle = '#ffd23f'; // Strich bei der Schwelle
    ctx.fillRect(x + (barWidth * threshold) / max - 2, y - 6, 4, 28);

    const total = targets.reduce((sum, target) => sum + target.count, 0);
    ctx.fillStyle = '#fff';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `Tempo: ${speed.toFixed(2)}   Schwelle: ${threshold.toFixed(2)}   ${blade.isSharp() ? 'SCHARF' : 'stumpf'}   Treffer: ${total}`,
      width / 2,
      y - 22,
    );
  }

  return {
    /** Neue Segmente der Klinge prüfen. Ein Schnitt zählt pro Scheibe nur einmal. */
    hit(segments, width, height, now) {
      const radius = height * BLADE_TEST.targetRadius;
      for (const segment of segments) {
        for (const target of targets) {
          if (target.lastCutId === segment.cutId) continue;
          if (!segmentHitsCircle(segment.from, segment.to, place(target, width, height), radius)) continue;
          target.lastCutId = segment.cutId;
          target.hitAt = now;
          target.count++;
        }
      }
    },
    draw(ctx, width, height, now, blade) {
      ctx.save();
      drawTargets(ctx, width, height, now);
      drawSpeed(ctx, width, height, blade);
      ctx.restore();
    },
    getCounts: () => targets.map((target) => target.count),
  };
}
