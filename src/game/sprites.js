// =============================================================================
// Grafiken für Früchte, Bomben und Power-ups
// Liegt in src/assets/sprites/ eine <name>.svg (bzw. -links / -rechts), wird sie
// genommen, sonst ein Platzhalter gezeichnet. Jede SVG wird nur einmal pro
// Größe in ein Bitmap umgewandelt.
// =============================================================================

import { BOMB } from '../config.js';
import { drawBombShape } from './entities/bomb.js';
import { drawPowerupShape } from './entities/powerup.js';

const files = import.meta.glob('../assets/sprites/*.svg', { eager: true, query: '?url', import: 'default' });
const RASTER = 256; // Zeichenfläche der SVGs (DESIGN.md)
const INK = '#2B1708';

const sprites = new Map(); // Name → { image, bitmap, extent }
if (typeof Image !== 'undefined') {
  for (const [path, url] of Object.entries(files)) {
    const image = new Image();
    image.src = url;
    sprites.set(path.split('/').pop().replace('.svg', ''), { image, bitmap: null, extent: 0 });
  }
}

const ready = (sprite) => sprite && sprite.image.complete && sprite.image.naturalWidth > 0;

function rasterize(image, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.getContext('2d', { willReadFrequently: size === RASTER }).drawImage(image, 0, 0, size, size);
  return canvas;
}

// Wie groß ist das Motiv im Raster? (längste Seite des nicht durchsichtigen Bereichs, 0–1)
// So stimmt die Größe im Spiel, egal wie viel Rand die SVG hat.
function measureExtent(image) {
  const { data } = rasterize(image, RASTER).getContext('2d').getImageData(0, 0, RASTER, RASTER);
  let minX = RASTER, minY = RASTER, maxX = -1, maxY = -1;
  for (let y = 0; y < RASTER; y++) {
    for (let x = 0; x < RASTER; x++) {
      if (data[(y * RASTER + x) * 4 + 3] < 16) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  return maxX < 0 ? 1 : Math.max(maxX - minX + 1, maxY - minY + 1) / RASTER;
}

// Zeichnet die SVG um (0,0). Gibt false zurück, wenn es keine gibt.
function drawSprite(ctx, type, suffix, unit) {
  const sprite = sprites.get(type.id + suffix);
  const whole = sprites.get(type.id);
  if (!ready(sprite) || !ready(whole)) return false;
  whole.extent ||= measureExtent(whole.image); // Hälften nutzen denselben Maßstab
  const size = (Math.max(type.width, type.height) * unit) / whole.extent;
  const pixels = Math.ceil(size * Math.min(window.devicePixelRatio || 1, 2));
  if (sprite.bitmap?.width !== pixels) sprite.bitmap = rasterize(sprite.image, pixels);
  ctx.drawImage(sprite.bitmap, -size / 2, -size / 2, size, size);
  return true;
}

// Platzhalter: Oval mit dickem Umriss und Namen; Hälften zeigen eine Schnittfläche.
function drawPlaceholder(ctx, type, side, unit) {
  const rx = (type.width * unit) / 2;
  const ry = (type.height * unit) / 2;
  ctx.lineWidth = Math.max(3, unit * 0.008);
  ctx.strokeStyle = INK;
  ctx.save();
  if (side !== 0) {
    ctx.beginPath();
    ctx.rect(side < 0 ? -rx * 2 : 0, -ry * 2, rx * 2, ry * 4);
    ctx.clip();
  }
  ctx.fillStyle = type.skin;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (side !== 0) {
    ctx.fillStyle = type.juice;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.75, ry * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.font = `800 ${Math.round(Math.max(11, unit * 0.022))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeText(type.name, 0, 0);
    ctx.fillStyle = '#FFF1CC';
    ctx.fillText(type.name, 0, 0);
  }
  ctx.restore();
  if (side !== 0) {
    ctx.beginPath();
    ctx.moveTo(0, -ry);
    ctx.lineTo(0, ry);
    ctx.stroke();
  }
}

/**
 * Frucht (side 0) oder Hälfte (side -1 / 1) zeichnen.
 * @param {number} unit   Pixel pro Bildschirmhöhe
 * @param {number} alpha  Anteil zwischen letztem und nächstem Physik-Schritt (0–1)
 */
export function drawFruit(ctx, body, unit, alpha) {
  const mix = (a, b) => a + (b - a) * alpha;
  const side = body.side ?? 0;
  ctx.save();
  ctx.translate(mix(body.prevX, body.x) * unit, mix(body.prevY, body.y) * unit);
  ctx.rotate(mix(body.prevAngle, body.angle));
  if (body.isBomb) {
    const pulse = 1 + BOMB.pulse * Math.sin(body.age * BOMB.pulsesPerSecond * Math.PI * 2);
    ctx.scale(pulse, pulse);
  }
  const suffix = side === 0 ? '' : side < 0 ? '-links' : '-rechts';
  if (!drawSprite(ctx, body.type, suffix, unit)) {
    if (body.isBomb) drawBombShape(ctx, (body.type.width * unit) / 2, body.age);
    else if (body.isPowerup) drawPowerupShape(ctx, body.type, side, unit);
    else drawPlaceholder(ctx, body.type, side, unit);
  }
  ctx.restore();
}
