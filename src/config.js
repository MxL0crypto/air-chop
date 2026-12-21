// =============================================================================
// Air Chop – Stellschrauben
// -----------------------------------------------------------------------------
// ALLE Zahlen zum Feinjustieren (Geschwindigkeiten, Schwellen, Wahrscheinlich-
// keiten, Zeiten) stehen hier an einem Ort, jeweils mit kurzem Kommentar.
// Wer das Spiel leichter/schwerer oder flüssiger machen will, ändert nur hier.
// =============================================================================

// --- Kamera ---
export const CAMERA = {
  // Gewünschte Kamera-Auflösung (nur ein Wunsch; die echte Größe liefert camera.getResolution()).
  // 640x480 läuft auf Tablets flüssig – mehr Pixel machen das Hand-Tracking nur langsamer.
  width: 640,
  height: 480,
  // Helligkeit des Kamerabilds im Hintergrund: 1 = normal, 0 = schwarz.
  // Darunter liegt das Spiel; abgedunkelt bleiben Früchte und Klinge gut sichtbar.
  dimBrightness: 0.35,
};

// Spielversion (wird später z. B. mit Bestenlisten-Einträgen mitgeschickt).
export const GAME_VERSION = '0.1.0';
