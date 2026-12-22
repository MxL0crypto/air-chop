// =============================================================================
// Partikel der Klingen-Skins (Funken, Schneeflocken, Blasen, Glitzer).
// Sie entstehen nur entlang der scharfen Klinge, je nach zurückgelegtem Weg.
// =============================================================================

import { SKIN_PARTICLES } from '../config.js';

const files = import.meta.glob('../assets/sprites/klinge/{funke,schneeflocke,blase,glitzer}.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});
const RASTER = 64; // jede SVG wird nur einmal in diese Größe umgewandelt
const images = {};
const bitmaps = {};
if (typeof Image !== 'undefined') {
  for (const [path, url] of Object.entries(files)) {
    const image = new Image();
    image.src = url;
    images[path.split('/').pop().replace('.svg', '')] = image;
  }
}

function bitmap(name) {
  if (!bitmaps[name] && images[name]?.complete) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = RASTER;
    canvas.getContext('2d').drawImage(images[name], 0, 0, RASTER, RASTER);
    bitmaps[name] = canvas;
  }
  return bitmaps[name];
}

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function createSkinParticles({ settings = SKIN_PARTICLES, still = reducedMotion } = {}) {
  let items = []; // älteste zuerst
  let way = 0; // Reststrecke seit dem letzten Partikel
  let count = 0; // für Größe und Seite der Reihe nach

  return {
    /** segments: neue Stücke der scharfen Klinge, scale: Bildschirmgröße wie bei der Klinge. */
    emit(segments, skin, scale, now) {
      const look = skin.particles;
      if (!look || still()) return;
      const spacing = settings.spacing * scale;
      for (const { from, to } of segments) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.hypot(dx, dy);
        if (length === 0) continue;
        for (let at = spacing - way; at <= length; at += spacing) {
          const side = (count % 2 ? 1 : -1) * settings.side * scale;
          items.push({
            x: from.x + (dx * at) / length - (dy / length) * side,
            y: from.y + (dy * at) / length + (dx / length) * side,
            sprite: look.sprite,
            size: look.sizes[count % look.sizes.length] * scale,
            rise: look.rise * scale,
            born: now,
            life: look.lifeMs,
          });
          count++;
        }
        way = (way + length) % spacing;
      }
    },
    /** limit: so viele dürfen neben dem Saft noch leben. */
    draw(ctx, now, limit) {
      items = items.filter((item) => now - item.born < item.life);
      items.splice(0, items.length - Math.max(0, limit));
      ctx.save();
      for (const item of items) {
        const image = bitmap(item.sprite);
        if (!image) continue;
        const age = (now - item.born) / item.life;
        ctx.globalAlpha = Math.min(1, 2 * (1 - age)); // erste Hälfte voll, dann ausblenden
        ctx.drawImage(image, item.x - item.size / 2, item.y - item.rise * age - item.size / 2, item.size, item.size);
      }
      ctx.restore();
    },
    count: () => items.length,
  };
}
