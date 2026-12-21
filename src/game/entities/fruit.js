// =============================================================================
// Frucht und Fruchthälften: Position, Flug, Drehung, Treffer-Prüfung
// Alle Positionen und Geschwindigkeiten in Bildschirmhöhen.
// =============================================================================

import { FRUIT, HALVES } from '../../config.js';
import { segmentHitsCircle } from '../collision.js';

export function createFruit({ type, x, y, vx = 0, vy = 0, gravity = FRUIT.gravity, angle = 0, spin = 0 }) {
  // prev… = Stand vor dem letzten Schritt, zum weichen Zeichnen dazwischen.
  return { type, x, y, vx, vy, gravity, angle, spin, prevX: x, prevY: y, prevAngle: angle };
}

/** Ein Physik-Schritt (auch für Hälften). */
export function stepBody(body, dt) {
  body.prevX = body.x;
  body.prevY = body.y;
  body.prevAngle = body.angle;
  body.vy += body.gravity * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
  body.angle += body.spin * dt;
  if (body.age !== undefined) body.age += dt; // nur Bomben (fürs Pulsieren und Glimmen)
}

/** Trifft die Strecke from→to die (gedrehte, ovale) Frucht? */
export function segmentHitsFruit(from, to, fruit) {
  const cos = Math.cos(fruit.angle);
  const sin = Math.sin(fruit.angle);
  // In das System der Frucht drehen und stauchen: Das Oval wird zum Kreis mit Radius 1.
  const hitScale = fruit.type.hitScale ?? FRUIT.hitScale;
  const local = (p) => {
    const dx = p.x - fruit.x;
    const dy = p.y - fruit.y;
    return {
      x: (dx * cos + dy * sin) / ((fruit.type.width / 2) * hitScale),
      y: (dy * cos - dx * sin) / ((fruit.type.height / 2) * hitScale),
    };
  };
  return segmentHitsCircle(local(from), local(to), { x: 0, y: 0 }, 1);
}

/**
 * Zwei Hälften. Die Schnittkante liegt in Wischrichtung.
 * @param {{ x: number, y: number }} direction  Wischrichtung (Länge egal)
 */
export function createHalves(fruit, direction) {
  const length = Math.hypot(direction.x, direction.y) || 1;
  const dx = direction.x / length;
  const dy = direction.y / length;
  // Die Grafiken sind senkrecht geschnitten: so drehen, dass die Kante zur Richtung passt,
  // aber nie auf den Kopf (eine Linie sieht nach 180° gleich aus).
  let angle = Math.atan2(dy, dx) - Math.PI / 2;
  while (angle > Math.PI / 2) angle -= Math.PI;
  while (angle <= -Math.PI / 2) angle += Math.PI;

  return [-1, 1].map((side) => ({
    ...createFruit({
      type: fruit.type,
      x: fruit.x,
      y: fruit.y,
      vx: fruit.vx * HALVES.keep + side * Math.cos(angle) * HALVES.apart + dx * HALVES.push,
      vy: fruit.vy * HALVES.keep + side * Math.sin(angle) * HALVES.apart + dy * HALVES.push,
      gravity: fruit.gravity,
      angle,
      spin: side * HALVES.spin * Math.PI * 2,
    }),
    side, // -1 = linke, 1 = rechte Hälfte
  }));
}
