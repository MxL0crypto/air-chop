// Einstiegspunkt von Air Chop.
// Im Moment: Kamera starten, Hand erkennen und den Zeigefinger als Klinge zeigen.
// Mit ?test=klinge gibt es zusätzlich Zielscheiben zum Ausprobieren.
// Das eigentliche Spiel kommt in den nächsten Schritten dazu.

import { createCamera } from './camera/camera.js';
import { createHandTracker } from './tracking/handTracker.js';
import { createHandView } from './tracking/handView.js';
import { createBlade, drawBlade } from './game/blade.js';
import { createBladeTest } from './game/bladeTest.js';

const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('overlay');
const loading = document.getElementById('loading');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const debug = params.has('debug');

// Kamera: Start-/Fehler-Bildschirm erscheint im Overlay, das Overlay (mit Titel)
// verschwindet, sobald das Kamerabild läuft.
const camera = createCamera({ screenParent: overlay });
const tracker = createHandTracker({ video: camera.video });
const handView = createHandView({ video: camera.video, tracker, debug });
const blade = createBlade();
const bladeTest = params.get('test') === 'klinge' ? createBladeTest() : null;

// --- Hand-Erkennung laden (startet sofort, parallel zur Kamera) ---
let modelState = 'loading'; // loading | ready | error

function updateScreens() {
  const state = camera.getState();
  overlay.hidden = state === 'running' || state === 'paused';
  // Ladebildschirm: erst zeigen, wenn die Kamera läuft (vorher gibt es den Start-Bildschirm).
  loading.hidden = !(state === 'running' && modelState !== 'ready');
  loading.textContent =
    modelState === 'error'
      ? 'Die Hand-Erkennung konnte nicht geladen werden. Prüfe die Internetverbindung und lade die Seite neu.'
      : 'Hand-Erkennung wird geladen …';
}

camera.onStateChange(updateScreens);

tracker
  .load()
  .then(() => {
    modelState = 'ready';
    tracker.start();
  })
  .catch((error) => {
    console.error('Hand-Erkennung: Laden fehlgeschlagen.', error);
    modelState = 'error';
  })
  .finally(updateScreens);

// --- Zeichenfläche ---
// Canvas an die Fenstergröße anpassen (scharf auf Retina-Bildschirmen, höchstens 2-fach).
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Zeichnen läuft mit der Bildwiederholrate des Geräts, unabhängig von der Erkennung.
function frame() {
  const ratio = canvas.width / window.innerWidth;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0); // ab hier in CSS-Pixeln zeichnen
  const width = window.innerWidth;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, width, height);

  const now = performance.now();
  const sample = handView.update(width, height);
  const { segments } = blade.update(sample, now, Math.hypot(width, height));

  if (bladeTest && camera.getState() === 'running') {
    bladeTest.hit(segments, width, height, now);
    bladeTest.draw(ctx, width, height, now, blade);
  }
  drawBlade(ctx, blade, now);
  handView.drawDebug(ctx, blade.getSpeed()); // zuletzt, damit die Messpunkte oben liegen
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
