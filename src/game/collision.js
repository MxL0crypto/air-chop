// =============================================================================
// Treffer-Prüfung: Liniensegment gegen Kreis
// -----------------------------------------------------------------------------
// Die Klinge bewegt sich pro Messung oft weit. Darum wird nicht nur der Punkt
// geprüft, sondern die ganze Strecke zwischen alter und neuer Position.
// =============================================================================

/**
 * Berührt oder schneidet die Strecke from→to den Kreis?
 * @param {{ x: number, y: number }} from
 * @param {{ x: number, y: number }} to
 * @param {{ x: number, y: number }} center
 * @param {number} radius
 */
export function segmentHitsCircle(from, to, center, radius) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;
  // Stelle auf der Strecke, die dem Mittelpunkt am nächsten ist (0 = Anfang, 1 = Ende).
  let t = 0;
  if (lengthSquared > 0) {
    t = ((center.x - from.x) * dx + (center.y - from.y) * dy) / lengthSquared;
    t = Math.min(1, Math.max(0, t));
  }
  const x = from.x + t * dx - center.x;
  const y = from.y + t * dy - center.y;
  return x * x + y * y <= radius * radius;
}
