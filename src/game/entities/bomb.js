// =============================================================================
// Bombe: fliegt wie eine Frucht (gleiche Physik und Treffer-Prüfung).
// Der Platzhalter wird nur gezeichnet, solange es keine bombe.svg gibt.
// =============================================================================

import { BOMB } from '../../config.js';
import { createFruit } from './fruit.js';

export const BOMB_TYPE = { id: 'bombe', name: 'Bombe', width: BOMB.size, height: BOMB.size, hitScale: BOMB.hitScale };

/** flight: x, y, vx, vy, gravity, spin (wie bei createFruit). */
export function createBomb(flight) {
  return { ...createFruit({ ...flight, type: BOMB_TYPE }), isBomb: true, age: 0 };
}

/** Schwarze Kugel mit glimmender Zündschnur um (0, 0). */
export function drawBombShape(ctx, radius, age) {
  ctx.lineCap = 'round';

  // Roter Schein: Gefahr, auch aus dem Augenwinkel
  ctx.fillStyle = 'rgba(255, 90, 74, 0.3)';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#141414';
  ctx.strokeStyle = '#FF5A4A';
  ctx.lineWidth = radius * 0.1;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glanzfleck oben links
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.4, -radius * 0.45, radius * 0.22, radius * 0.12, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();

  // Kappe und Zündschnur
  ctx.fillStyle = '#645343';
  ctx.fillRect(-radius * 0.22, -radius * 1.14, radius * 0.44, radius * 0.24);
  ctx.strokeStyle = '#FFF1CC';
  ctx.lineWidth = radius * 0.11;
  ctx.beginPath();
  ctx.moveTo(0, -radius * 1.14);
  ctx.quadraticCurveTo(radius * 0.1, -radius * 1.6, radius * 0.55, -radius * 1.45);
  ctx.stroke();

  // Funke: flackert
  const flicker = 1 + 0.35 * Math.sin(age * 30) + 0.2 * Math.sin(age * 47);
  for (const [color, size] of [['#FF9A2E', 0.26], ['#FFD23F', 0.15]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(radius * 0.55, -radius * 1.45, radius * size * flicker, 0, Math.PI * 2);
    ctx.fill();
  }
}
