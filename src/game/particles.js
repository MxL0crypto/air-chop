// =============================================================================
// Saft-Spritzer: fliegende Tropfen und ein Fleck, der verblasst.
// Zusammen höchstens PARTICLES.max; die ältesten fallen zuerst weg.
// =============================================================================

import { BOMB, EFFECTS, FRUIT, PARTICLES } from '../config.js';
import { drawEffect } from './sprites.js';
import { quality } from './quality.js';

export function createParticles({ settings = PARTICLES, random = Math.random } = {}) {
  let items = []; // Tropfen und Flecken, älteste zuerst
  const between = ([min, max]) => min + random() * (max - min);

  return {
    /** Spritzer an (x, y), etwas in Wischrichtung (dx, dy: Länge 1). size: 2 = extra groß. */
    splash(x, y, color, dx = 0, dy = 0, size = 1) {
      // Der Fleck besteht aus ein paar Kreisen: [Versatz x, Versatz y, Radius]
      const blobs = [[0, 0, 0.045 * size]];
      for (let i = 0; i < 6; i++) {
        const angle = random() * Math.PI * 2;
        const far = (0.03 + random() * 0.04) * size;
        blobs.push([Math.cos(angle) * far, Math.sin(angle) * far, (0.008 + random() * 0.018) * size]);
      }
      const pick = (name, count) => `${name}-${1 + Math.floor(random() * count)}`;
      const angle = random() * Math.PI * 2;
      items.push({ stain: true, x, y, color, blobs, sprite: pick('fleck', 2), angle, size, age: 0, life: settings.stainSeconds });
      if (quality.getFactor() === 1) {
        items.push({ stain: false, burst: true, x, y, color, sprite: pick('spritzer', 3), angle, size, age: 0, life: EFFECTS.burstSeconds });
      }

      for (let i = 0; i < settings.dropsPerCut * size * quality.getFactor(); i++) {
        const angle = random() * Math.PI * 2;
        const speed = between(settings.dropSpeed) * Math.sqrt(size);
        items.push({
          stain: false,
          x,
          y,
          vx: Math.cos(angle) * speed + dx * 0.25,
          vy: Math.sin(angle) * speed + dy * 0.25,
          radius: between(settings.dropSize) * Math.sqrt(size),
          color,
          age: 0,
          life: settings.dropSeconds,
        });
      }
      const max = settings.max * quality.getFactor();
      if (items.length > max) items.splice(0, items.length - max);
    },
    step(dt) {
      for (const item of items) {
        item.age += dt;
        if (item.stain || item.burst) continue;
        item.vy += FRUIT.gravity * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;
      }
      items = items.filter((item) => item.age < item.life);
    },
    /** Schwarze Splitter einer Bombe, mit hellem Rand (sichtbar auf dunklem Kamerabild). */
    shatter(x, y) {
      for (let i = 0; i < BOMB.shards; i++) {
        const angle = random() * Math.PI * 2;
        const speed = between(settings.dropSpeed) * 1.4;
        items.push({
          stain: false,
          shard: true,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: between(settings.dropSize) * 2,
          angle,
          color: '#2B1708',
          age: 0,
          life: settings.dropSeconds,
        });
      }
      if (items.length > settings.max) items.splice(0, items.length - settings.max);
    },
    /** stains: true = nur Flecken (hinter den Früchten), false = nur Tropfen (davor). */
    draw(ctx, unit, stains) {
      ctx.save();
      const base = ctx.globalAlpha;
      for (const item of items) {
        if (item.stain !== stains) continue;
        const fade = 1 - item.age / item.life;
        ctx.globalAlpha = base * fade * (stains ? settings.stainOpacity : 1);
        ctx.fillStyle = item.color;
        if (item.sprite) {
          // Fleck bzw. Saft-Stern von Codex; der Stern wächst kurz auf.
          const share = item.burst ? 0.6 + 0.4 * (item.age / item.life) : 1;
          const across = (item.burst ? EFFECTS.burstSize : settings.stainSize) * item.size * share * unit;
          ctx.save();
          ctx.translate(item.x * unit, item.y * unit);
          ctx.rotate(item.angle);
          const drawn = drawEffect(ctx, item.sprite, 0, 0, across, item.color);
          ctx.restore();
          if (drawn || item.burst) continue;
        }
        ctx.beginPath();
        if (item.shard) {
          // Splitter: spitzes Dreieck, das beim Fliegen trudelt
          const turn = item.angle + item.age * 8;
          [1.4, 0.8, 0.8].forEach((size, i) => {
            const corner = turn + (i * Math.PI * 2) / 3;
            const x = (item.x + Math.cos(corner) * item.radius * size) * unit;
            const y = (item.y + Math.sin(corner) * item.radius * size) * unit;
            ctx[i === 0 ? 'moveTo' : 'lineTo'](x, y);
          });
          ctx.closePath();
          ctx.fill();
          ctx.lineWidth = Math.max(1.5, unit * 0.003);
          ctx.strokeStyle = '#FFF1CC';
          ctx.stroke();
          continue;
        }
        for (const [ox, oy, radius] of stains ? item.blobs : [[0, 0, item.radius]]) {
          const x = (item.x + ox) * unit;
          const y = (item.y + oy) * unit;
          ctx.moveTo(x + radius * unit, y);
          ctx.arc(x, y, radius * unit, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.restore();
    },
    count: () => items.length,
  };
}
