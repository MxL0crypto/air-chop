// Einstiegspunkt von Air Chop.
// Im Moment wird hier nur die Spielfläche auf Bildschirmgröße gebracht.
// Kamera, Hand-Tracking und Spiel kommen in den nächsten Schritten dazu.

const canvas = document.getElementById('game-canvas');

// Canvas an die Fenstergröße anpassen (scharf auf Retina-Bildschirmen, höchstens 2-fach).
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
