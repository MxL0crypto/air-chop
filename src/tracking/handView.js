// =============================================================================
// Hand-Anzeige
// -----------------------------------------------------------------------------
// Rechnet die Hand-Daten auf Bildschirm-Pixel um, glättet die Zeigefingerspitze
// und zeichnet sie. Zeichnen läuft mit 60 FPS und ist unabhängig davon, wie oft
// die Erkennung ein neues Ergebnis liefert.
//
//  - normal:   ein großer leuchtender Punkt an der geglätteten Fingerspitze
//  - ?debug:   alle 21 Punkte + Linien, Fingerspitze roh (rot) und geglättet (grün),
//              Messwerte (FPS, Erkennungen pro Sekunde, GPU/CPU, Sicherheit)
// =============================================================================

import { HAND } from '../config.js';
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
      smoothed = null;
      rawTip = null;
      points = [];
      filter.reset();
      return;
    }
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

  function drawGlow(ctx, p, radius) {
    const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 2.2);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.35, 'rgba(255, 224, 102, 0.9)');
    gradient.addColorStop(1, 'rgba(255, 210, 63, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function dot(ctx, p, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDebug(ctx) {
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
      'Rot = roh, Grün = geglättet',
    ];
    ctx.font = '600 16px monospace';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(8, 8, 330, lines.length * 22 + 12);
    ctx.fillStyle = '#fff';
    lines.forEach((text, i) => ctx.fillText(text, 16, 14 + i * 22));
  }

  return {
    /**
     * Einmal pro Bild aufrufen. ctx muss in CSS-Pixeln zeichnen (Skalierung vorher setzen).
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} width   Breite in CSS-Pixeln
     * @param {number} height  Höhe in CSS-Pixeln
     */
    draw(ctx, width, height) {
      frameCount++;
      const now = performance.now();
      if (now - fpsSince >= 1000) {
        fps = Math.round((frameCount * 1000) / (now - fpsSince));
        frameCount = 0;
        fpsSince = now;
      }

      update(width, height);
      if (smoothed) drawGlow(ctx, smoothed, 22);
      if (debug) drawDebug(ctx); // zuletzt, damit die Messpunkte über dem Leuchten liegen
    },
  };
}
