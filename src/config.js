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

// --- Hand-Tracking ---
export const HAND = {
  // Wie viele Hände gleichzeitig erkannt werden. 1 ist am schnellsten.
  numHands: 1,
  // Ab welcher Sicherheit (0–1) eine Hand erkannt bzw. weiterverfolgt wird.
  // Höher = weniger Fehlerkennungen, aber die Hand geht öfter "verloren".
  minDetectionConfidence: 0.5,
  minPresenceConfidence: 0.5,
  minTrackingConfidence: 0.5,
  // Zoom: 1 = Kamerabild 1:1 auf dem Bildschirm. 1,25 = die mittleren 80 % des
  // Kamerabilds füllen den Bildschirm (Ecken leichter erreichbar). Zu hoch = Hand zittert stärker.
  zoom: 1,
  // One-Euro-Filter (Glättung der Fingerspitze, Werte gelten für Bildschirm-Pixel):
  smoothing: {
    // Grundglättung bei ruhigem Finger. Kleiner = ruhiger, aber träger.
    minCutoff: 1.0,
    // Wie schnell die Glättung bei schneller Bewegung nachlässt. Größer = weniger Verzögerung beim Wischen.
    beta: 0.02,
    // Glättung der Geschwindigkeitsmessung (selten ändern).
    dCutoff: 1.0,
  },
};

// Spielversion (wird später z. B. mit Bestenlisten-Einträgen mitgeschickt).
export const GAME_VERSION = '0.1.0';
