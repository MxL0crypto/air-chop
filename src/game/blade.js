// =============================================================================
// Die Klinge
// -----------------------------------------------------------------------------
// Bekommt die geglätteten Fingerpositionen und macht daraus eine Klinge:
//  - merkt sich die Punkte der letzten ~150 ms (die Spur)
//  - misst die Geschwindigkeit in Bildschirm-Diagonalen pro Sekunde
//  - ist nur "scharf", wenn der Finger schnell genug ist (mit Hysterese)
//  - zählt jeden Schnitt mit einer Nummer (cutId), wichtig für Combos
//  - liefert die neuen Liniensegmente für die Treffer-Prüfung
// Das Aussehen steckt in einem "Skin" und lässt sich später austauschen.
// =============================================================================

import { BLADE } from '../config.js';
import { SKINS, colorAt } from '../services/skins.js';

/**
 * Die Logik der Klinge (ohne Zeichnen, damit sie sich testen lässt).
 * @param {typeof BLADE} [settings]
 */
export function createBlade(settings = BLADE) {
  let trail = []; // { x, y, time, sharp } – sharp: war das Stück bis hierher ein Schnitt?
  let seenTime = -1; // Zeit der letzten verarbeiteten Messung
  let sharp = false;
  let cutId = 0;
  let speed = 0;

  /** Klinge verschwindet, ein laufender Schnitt endet. Gibt zurück, ob einer lief. */
  function reset() {
    const wasSharp = sharp;
    trail = [];
    sharp = false;
    speed = 0;
    return wasSharp;
  }

  // Zurückgelegter Weg der letzten paar Millisekunden geteilt durch die Zeit.
  function measureSpeed(diagonal) {
    const newest = trail[trail.length - 1];
    let start = trail.length - 2;
    while (start > 0 && newest.time - trail[start - 1].time <= settings.speedWindowMs) start--;
    let length = 0;
    for (let i = start + 1; i < trail.length; i++) {
      length += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
    }
    const seconds = (newest.time - trail[start].time) / 1000;
    return length / diagonal / seconds;
  }

  return {
    /**
     * Einmal pro Bild aufrufen.
     * @param {{ point: { x: number, y: number } | null, time: number }} sample
     *        neueste Fingerposition (null = keine Hand) und wann sie gemessen wurde (ms)
     * @param {number} now       aktuelle Zeit in ms
     * @param {number} diagonal  Bildschirm-Diagonale in Pixeln
     * @returns {{ segments: Array<{ from: {x:number,y:number}, to: {x:number,y:number}, cutId: number, speed: number }>,
     *             cutStarted: boolean, cutEnded: boolean }}
     */
    update({ point, time }, now, diagonal) {
      const result = { segments: [], cutStarted: false, cutEnded: false };

      // Hand weg: Klinge sofort weg.
      if (!point) {
        seenTime = time;
        result.cutEnded = reset();
        return result;
      }

      if (time !== seenTime) {
        seenTime = time;
        const previous = trail[trail.length - 1];
        const current = { x: point.x, y: point.y, time, sharp: false };
        trail.push(current);

        if (previous) {
          speed = measureSpeed(diagonal);
          // Hysterese: scharf wird sie bei der Schwelle, stumpf erst deutlich darunter.
          const limit = sharp ? settings.sharpSpeed * settings.dullFactor : settings.sharpSpeed;
          const nowSharp = speed >= limit;
          if (nowSharp && !sharp) {
            cutId++;
            result.cutStarted = true;
          }
          if (!nowSharp && sharp) result.cutEnded = true;
          sharp = nowSharp;

          if (sharp) {
            current.sharp = true;
            result.segments.push({
              from: { x: previous.x, y: previous.y },
              to: { x: current.x, y: current.y },
              cutId,
              speed,
            });
          }
        }
      }

      // Kommt länger nichts Neues (Kamera hängt oder pausiert), verschwindet die Klinge.
      const newest = trail[trail.length - 1];
      if (newest && now - newest.time > settings.maxGapMs) {
        result.cutEnded = reset() || result.cutEnded;
        return result;
      }

      // Alte Punkte vergessen. Die letzten zwei bleiben für die nächste Messung.
      while (trail.length > 2 && now - trail[0].time > settings.trailMs) trail.shift();
      return result;
    },
    reset,
    getTrail: () => trail,
    isSharp: () => sharp,
    getCutId: () => cutId,
    getSpeed: () => speed,
  };
}

// --- Aussehen ---------------------------------------------------------------
// Farben kommen aus dem Skin (services/skins.js), die Partikel aus skinParticles.js.

// Weiche Kurve zwischen b und c (Catmull-Rom), damit die Spur nicht eckig aussieht.
function curvePoint(a, b, c, d, u) {
  const mix = (p0, p1, p2, p3) =>
    0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
  return { x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y), time: b.time + (c.time - b.time) * u };
}

// Die scharfen Stücke der Spur, fein unterteilt: Liste von [vonPunkt, bisPunkt].
function trailPieces(trail) {
  const steps = 6;
  const pieces = [];
  for (let i = 1; i < trail.length; i++) {
    if (!trail[i].sharp) continue;
    const a = trail[i - 2] ?? trail[i - 1];
    const d = trail[i + 1] ?? trail[i];
    let from = trail[i - 1];
    for (let s = 1; s <= steps; s++) {
      const to = curvePoint(a, trail[i - 1], trail[i], d, s / steps);
      pieces.push([from, to]);
      from = to;
    }
  }
  return pieces;
}

/**
 * Zeichnet die Klinge: stumpf nur ein kleiner Punkt, scharf die volle Spur.
 * Nach einem Schnitt blendet die Spur in ~150 ms aus.
 * @param {number} scale  Bildschirmhöhe geteilt durch BLADE.designHeight
 */
export function drawBlade(ctx, blade, now, skin = SKINS[0], scale = 1, settings = BLADE) {
  const trail = blade.getTrail();
  const tip = trail[trail.length - 1];
  if (!tip) return;

  // 1 = gerade entstanden, 0 = so alt, dass es verschwindet
  const freshness = (p) => Math.max(0, 1 - (now - p.time) / settings.trailMs);
  const pieces = trailPieces(trail).filter(([, to]) => freshness(to) > 0);

  // Wo liegt jedes Stück auf der sichtbaren Kurve? (0 = Ende, 1 = Spitze; für den Regenbogen)
  const lengths = pieces.map(([from, to]) => Math.hypot(to.x - from.x, to.y - from.y));
  const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
  let run = 0;
  const places = lengths.map((length) => (run += length) / total);

  ctx.save();
  // Von außen nach innen: breites schwaches Glühen, engeres Glühen, heller Kern.
  const layers = [
    { width: settings.glowWidth, alpha: settings.glowAlpha, color: skin.glow },
    { width: settings.rimWidth, alpha: 1, color: skin.glow },
    { width: settings.coreWidth, alpha: 1, color: skin.core },
  ];
  for (const layer of layers) {
    for (const [i, [from, to]] of pieces.entries()) {
      const length = lengths[i];
      if (length === 0) continue;
      // Querrichtung zum Stück; die Breite wächst zur Spitze hin.
      const nx = -(to.y - from.y) / length;
      const ny = (to.x - from.x) / length;
      const half = (layer.width * scale) / 2;
      const w1 = half * freshness(from);
      const w2 = half * freshness(to);
      const t = freshness(to);
      ctx.globalAlpha = layer.alpha * t;
      ctx.fillStyle = colorAt(layer.color, places[i]);
      ctx.beginPath();
      ctx.moveTo(from.x + nx * w1, from.y + ny * w1);
      ctx.lineTo(to.x + nx * w2, to.y + ny * w2);
      ctx.lineTo(to.x - nx * w2, to.y - ny * w2);
      ctx.lineTo(from.x - nx * w1, from.y - ny * w1);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Leuchtender Punkt an der Spitze: klein, wenn stumpf.
  const radius = settings.glowWidth * (blade.isSharp() ? 0.6 : 0.4) * scale;
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = colorAt(skin.glow, 1);
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, radius * 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = skin.core;
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, radius * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Gut sichtbarer Fingerpunkt für Menüs, auch auf hellen Knöpfen. Er deckt sich genau
 * mit der Mitte des Füllrings (.air-ring in buttons.css).
 */
export function drawPointer(ctx, { x, y }, screenHeight) {
  const ringRadius = Math.min(112, screenHeight * 0.1366) / 2;
  ctx.save();
  for (const [share, color] of [[0.34, '#2B1708'], [0.25, '#FFFFFF'], [0.12, '#6FE9FF']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, ringRadius * share, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
