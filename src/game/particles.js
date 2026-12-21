// =============================================================================
// Saft-Spritzer: fliegende Tropfen und ein Fleck, der verblasst.
// Zusammen höchstens PARTICLES.max; die ältesten fallen zuerst weg.
// =============================================================================

import { FRUIT, PARTICLES } from '../config.js';

export function createParticles({ settings = PARTICLES, random = Math.random } = {}) {
  let items = []; // Tropfen und Flecken, älteste zuerst
  const between = ([min, max]) => min + random() * (max - min);

  return {
    /** Spritzer an (x, y), etwas in Wischrichtung (dx, dy: Länge 1). */
    splash(x, y, color, dx = 0, dy = 0) {
      // Der Fleck besteht aus ein paar Kreisen: [Versatz x, Versatz y, Radius]
      const blobs = [[0, 0, 0.045]];
      for (let i = 0; i < 6; i++) {
        const angle = random() * Math.PI * 2;
        const far = 0.03 + random() * 0.04;
        blobs.push([Math.cos(angle) * far, Math.sin(angle) * far, 0.008 + random() * 0.018]);
      }
      items.push({ stain: true, x, y, color, blobs, age: 0, life: settings.stainSeconds });

      for (let i = 0; i < settings.dropsPerCut; i++) {
        const angle = random() * Math.PI * 2;
        const speed = between(settings.dropSpeed);
        items.push({
          stain: false,
          x,
          y,
          vx: Math.cos(angle) * speed + dx * 0.25,
          vy: Math.sin(angle) * speed + dy * 0.25,
          radius: between(settings.dropSize),
          color,
          age: 0,
          life: settings.dropSeconds,
        });
      }
      if (items.length > settings.max) items.splice(0, items.length - settings.max);
    },
    step(dt) {
      for (const item of items) {
        item.age += dt;
        if (item.stain) continue;
        item.vy += FRUIT.gravity * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;
      }
      items = items.filter((item) => item.age < item.life);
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
        ctx.beginPath();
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
