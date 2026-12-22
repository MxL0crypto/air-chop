// =============================================================================
// Hand-Anzeige
// -----------------------------------------------------------------------------
// Rechnet die Hand-Daten auf Bildschirm-Pixel um, glättet die Zeigefingerspitze
// und gibt sie an die Klinge weiter (die zeichnet, siehe game/blade.js).
//
//  - ?debug:   alle 21 Punkte + Linien, Fingerspitze roh (rot) und geglättet (grün),
//              Messwerte (FPS, Erkennungen pro Sekunde, GPU/CPU, Sicherheit, Klingen-Tempo)
// =============================================================================

import { HAND, QUALITY } from '../config.js';
import { cameraToScreen } from './coords.js';
import { createPointFilter } from './oneEuroFilter.js';

// Linien zwischen den 21 Punkten (Handgelenk, Daumen, 4 Finger, Handfläche).
const CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

/**
 * @param {{ video: HTMLVideoElement, tracker: ReturnType<typeof import('./handTracker.js').createHandTracker>, debug: boolean }} options
 */
export function createHandView({ video, tracker, debug }) {
  const filter = createPointFilter(HAND.smoothing);
  let seenTimestamp = -1; // welches Erkennungs-Ergebnis wir schon verarbeitet haben
  let smoothed = null; // geglättete Fingerspitze in Bildschirm-Pixeln
  let rawTip = null; // ungeglättete Fingerspitze in Bildschirm-Pixeln
  let points = []; // alle 21 Punkte in Bildschirm-Pixeln (nur fürs Debug-Overlay)
  let detectedAt = -1; // wann die Hand zuletzt wirklich gesehen wurde (ms)

  // Zeichen-FPS: Mittelwert über die letzte Sekunde
  let frameCount = 0;
  let fpsSince = performance.now();
  let fps = 0;

  /** Das aktuelle Ergebnis der Erkennung verarbeiten (nur, wenn es neu ist). */
  function update(width, height) {
    const hand = tracker.getLatest();
    if (hand.timestamp === seenTimestamp) return;
    seenTimestamp = hand.timestamp;

    if (!hand.detected) {
      // Kurzer Aussetzer (typisch beim schnellen Wischen): alte Stelle behalten.
      if (smoothed && hand.timestamp - detectedAt <= HAND.dropoutMs) return;
      smoothed = null;
      rawTip = null;
      points = [];
      filter.reset();
      return;
    }
    detectedAt = hand.timestamp;
    const view = {
      videoWidth: video.videoWidth,
      videoHeight: video.videoHeight,
      screenWidth: width,
      screenHeight: height,
      zoom: HAND.zoom,
    };
    points = debug ? hand.landmarks.map((p) => cameraToScreen(p, view)) : [];
    rawTip = cameraToScreen(hand.tip, view);
    smoothed = filter.filter(rawTip, hand.timestamp / 1000);
  }

  function dot(ctx, p, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDebug(ctx, bladeSpeed, effects) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const [a, b] of CONNECTIONS) {
      if (!points[a] || !points[b]) continue;
      ctx.moveTo(points[a].x, points[a].y);
      ctx.lineTo(points[b].x, points[b].y);
    }
    ctx.stroke();
    for (const p of points) dot(ctx, p, 4, '#4dd0ff');
    if (rawTip) dot(ctx, rawTip, 14, 'rgba(255, 60, 60, 0.85)'); // roh = rot
    if (smoothed) dot(ctx, smoothed, 10, '#3dff7a'); // geglättet = grün

    const stats = tracker.getStats();
    const lines = [
      `Zeichnen: ${fps} FPS`,
      `Erkennungen: ${stats.detectionsPerSecond} pro Sekunde`,
      `Rechner: ${stats.delegate ?? '–'}`,
      `Sicherheit: ${stats.score ? Math.round(stats.score * 100) + ' %' : '–'}`,
      `Hand: ${smoothed ? 'erkannt' : 'nicht erkannt'}`,
      `Klingen-Tempo: ${bladeSpeed.toFixed(2)}`,
      `Effekte: ${effects < 1 ? 'reduziert' : 'voll'}`,
      'Rot = roh, Grün = geglättet',
    ];
    if (stats.detectionsPerSecond < QUALITY.lowDetections) {
      lines.push(`LANGSAM: unter ${QUALITY.lowDetections} Erkennungen!`);
    }
    ctx.font = '600 16px monospace';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(8, 8, 330, lines.length * 22 + 12);
    ctx.fillStyle = '#fff';
    lines.forEach((text, i) => ctx.fillText(text, 16, 14 + i * 22));
  }

  return {
    /**
     * Einmal pro Bild aufrufen.
     * @param {number} width   Breite in CSS-Pixeln
     * @param {number} height  Höhe in CSS-Pixeln
     * @returns {{ point: { x: number, y: number } | null, time: number }}
     *          geglättete Fingerspitze (null = keine Hand) und Zeit der Messung in ms
     */
    update(width, height) {
      update(width, height);
      // Zeit der letzten echten Messung: Während eines Aussetzers kommt so nichts Neues an.
      return { point: smoothed, time: detectedAt };
    },
    /** Nur mit ?debug: Handpunkte und Messwerte. ctx muss in CSS-Pixeln zeichnen. */
    drawDebug(ctx, bladeSpeed, effects = 1) {
      if (!debug) return;
      frameCount++;
      const now = performance.now();
      if (now - fpsSince >= 1000) {
        fps = Math.round((frameCount * 1000) / (now - fpsSince));
        frameCount = 0;
        fpsSince = now;
      }
      drawDebug(ctx, bladeSpeed, effects);
    },
  };
}
