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

// --- Klinge ---
export const BLADE = {
  // Ab dieser Geschwindigkeit ist die Klinge "scharf", in Bildschirm-Diagonalen pro Sekunde.
  // Schneiden geht zu schwer? Kleiner machen (z. B. 0.5). Schneidet man aus Versehen? Größer (z. B. 1.0).
  sharpSpeed: 0.7,
  // Hysterese gegen Flackern: stumpf wird sie erst unter sharpSpeed × dullFactor.
  dullFactor: 0.7,
  // So lange bleibt die Spur sichtbar (Millisekunden).
  trailMs: 150,
  // Zeitraum, über den die Geschwindigkeit gemessen wird. Größer = ruhiger, aber träger.
  speedWindowMs: 60,
  // Kommt so lange keine neue Messung, verschwindet die Klinge (ms).
  maxGapMs: 300,
  // Breite der Klinge an der Spitze in Pixeln.
  width: 18,
};

// --- Testseite (?test=klinge) ---
export const BLADE_TEST = {
  targetRadius: 0.09, // Größe der Zielscheiben, Anteil der Bildschirmhöhe
  flashMs: 350, // so lange leuchtet eine getroffene Scheibe
};

// --- Spielablauf ---
export const GAME = {
  // Fester Zeitschritt der Physik in Sekunden (1/120 = 120 Schritte pro Sekunde).
  physicsStep: 1 / 120,
  // Längstes Bild, das nachgerechnet wird (Sekunden). Verhindert Sprünge nach einem Ruckler.
  maxFrameSeconds: 0.25,
  // So lange darf die Hand weg sein, bevor das Spiel pausiert (ms).
  handLostPauseMs: 2000,
  // Ist die letzte Messung älter, gilt die Hand als weg (z. B. Kamera hängt) (ms).
  handStaleMs: 500,
  // So kurze Aussetzer der Erkennung brechen den Countdown nicht ab (ms).
  handGraceMs: 300,
  // Länge des Countdowns nach einer Pause (Sekunden).
  countdownSeconds: 3,
  // VORLÄUFIG: So lange dauert die leere Proberunde, bis die Modi Inhalt bekommen (Sekunden).
  placeholderRoundSeconds: 15,
};

// --- Luft-Knöpfe ---
export const HOVER = {
  // So lange muss der Finger über einem Knopf bleiben, bis er klickt (ms).
  dwellMs: 1000,
  // So kurze Aussetzer der Hand-Erkennung setzen den Ring nicht zurück (ms).
  graceMs: 200,
};

// Spielversion (wird später z. B. mit Bestenlisten-Einträgen mitgeschickt).
export const GAME_VERSION = '0.1.0';
