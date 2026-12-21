// Einstiegspunkt von Air Chop.
// Im Moment: Spielfläche auf Bildschirmgröße bringen und die Kamera starten lassen.
// Hand-Tracking und Spiel kommen in den nächsten Schritten dazu.

import { createCamera } from './camera/camera.js';

const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('overlay');

// Kamera: Start-/Fehler-Bildschirm erscheint im Overlay, das Overlay (mit Titel)
// verschwindet, sobald das Kamerabild läuft.
const camera = createCamera({ screenParent: overlay });
camera.onStateChange((state) => {
  overlay.hidden = state === 'running' || state === 'paused';
});

// Canvas an die Fenstergröße anpassen (scharf auf Retina-Bildschirmen, höchstens 2-fach).
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
