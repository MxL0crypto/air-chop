// =============================================================================
// Koordinaten: Kamerabild -> Bildschirm
// -----------------------------------------------------------------------------
// MediaPipe liefert Punkte als Anteil des Kamerabilds (0..1). Auf dem Bildschirm
// ist das Bild (1) gespiegelt und (2) wie "object-fit: cover" gestreckt, sodass
// es den ganzen Bildschirm füllt und an den Rändern etwas abgeschnitten wird.
// Diese Umrechnung steht NUR hier (siehe docs/02-technik.md, Abschnitt 5).
// =============================================================================

/**
 * @param {{ x: number, y: number }} point  Punkt von MediaPipe (0..1, ungespiegelt)
 * @param {object} view
 * @param {number} view.videoWidth    Breite des Kamerabilds in Pixeln
 * @param {number} view.videoHeight   Höhe des Kamerabilds in Pixeln
 * @param {number} view.screenWidth   Breite des Bildschirms in Pixeln
 * @param {number} view.screenHeight  Höhe des Bildschirms in Pixeln
 * @param {number} [view.zoom=1]      1 = keiner; 1,25 = die mittleren 80 % des Bilds füllen den Bildschirm
 * @returns {{ x: number, y: number }} Punkt auf dem Bildschirm in Pixeln
 */
export function cameraToScreen(point, { videoWidth, videoHeight, screenWidth, screenHeight, zoom = 1 }) {
  // Solange die Kamera keine Größe meldet, tun wir so, als hätte das Bild das Format des Bildschirms.
  const vw = videoWidth > 0 ? videoWidth : screenWidth;
  const vh = videoHeight > 0 ? videoHeight : screenHeight;

  // 1. Spiegeln
  const x = 1 - point.x;
  const y = point.y;

  // 2. cover-Skalierung: das Bild füllt den Bildschirm, der Überstand wird links/rechts bzw. oben/unten abgeschnitten
  const scale = Math.max(screenWidth / vw, screenHeight / vh);
  const offsetX = (screenWidth - vw * scale) / 2;
  const offsetY = (screenHeight - vh * scale) / 2;

  // 3. Bildschirm-Pixel
  const sx = offsetX + x * vw * scale;
  const sy = offsetY + y * vh * scale;

  // 4. Zoom um die Bildschirmmitte: so erreicht man die Ecken, ohne die Hand an den Kamerarand zu halten
  const cx = screenWidth / 2;
  const cy = screenHeight / 2;
  return { x: cx + (sx - cx) * zoom, y: cy + (sy - cy) * zoom };
}
