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
  // Gewünschte Bilder pro Sekunde. Mehr = kürzere Belichtung, weniger verwischte Hand beim
  // schnellen Wischen. Kann die Kamera das nicht, nimmt sie ihr Maximum.
  frameRate: 60,
  // Helligkeit des Kamerabilds im Hintergrund: 1 = normal, 0 = schwarz.
  // Darunter liegt das Spiel; abgedunkelt bleiben Früchte und Klinge gut sichtbar.
  dimBrightness: 0.35,
};

// --- Hand-Tracking ---
export const HAND = {
  // Wie viele Hände gleichzeitig erkannt werden. 1 ist am schnellsten.
  numHands: 1,
  // Scheitert die Erkennung so oft hintereinander, erscheint die Fehlermeldung mit "Neu laden".
  maxFailures: 30,
  // Ab welcher Sicherheit (0–1) eine Hand erkannt bzw. weiterverfolgt wird.
  // Höher = weniger Fehlerkennungen, aber die Hand geht öfter "verloren".
  minDetectionConfidence: 0.5,
  // Die beiden Werte fürs Weiterverfolgen sind niedriger, damit die (beim Wischen verwischte)
  // Hand seltener verloren geht.
  minPresenceConfidence: 0.3,
  minTrackingConfidence: 0.3,
  // So kurze Aussetzer der Erkennung werden überbrückt: Die Klinge bleibt und verbindet
  // die Stelle davor mit der danach (ms).
  dropoutMs: 180,
  // Zoom: 1 = Kamerabild 1:1 auf dem Bildschirm. 1,25 = die mittleren 80 % des
  // Kamerabilds füllen den Bildschirm (Ecken leichter erreichbar). Zu hoch = Hand zittert stärker.
  zoom: 1,
  // One-Euro-Filter (Glättung der Fingerspitze, Werte gelten für Bildschirm-Pixel):
  smoothing: {
    // Grundglättung bei ruhigem Finger. Kleiner = ruhiger, aber träger.
    minCutoff: 1.0,
    // Wie schnell die Glättung bei schneller Bewegung nachlässt. Größer = weniger Verzögerung beim Wischen.
    beta: 0.08,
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
  // Aussehen der Spur an der Spitze, in Pixeln bei 820 Pixeln Bildschirmhöhe (DESIGN.md).
  glowWidth: 24, // breiter, schwacher Schein
  rimWidth: 13.6, // farbiger Rand
  coreWidth: 6.4, // heller Kern
  glowAlpha: 0.35, // Deckkraft des Scheins
  designHeight: 820, // auf anderen Bildschirmen wird alles passend größer oder kleiner
};

// --- Partikel der Klingen-Skins (Maße wie oben bei 820 Pixeln Höhe) ---
export const SKIN_PARTICLES = {
  spacing: 40, // alle so viele Pixel Schnittweg ein Partikel
  side: 16, // Abstand links und rechts der Bahn
};

// --- Klingen-Skins: ab so vielen Gesamtpunkten frei (Gold gibt es für "Meisterkoch") ---
export const SKIN_POINTS = { fire: 500, rainbow: 1500, ice: 3000, poison: 5000 };

// --- Erfolge: so viel braucht man ---
export const ACHIEVEMENT_GOALS = {
  fruitsFirst: 1,
  fruitsSalad: 100,
  fruitsDealer: 1000,
  comboSmall: 3,
  comboKing: 5,
  criticals: 10,
  defuserScore: 100, // Klassisch ohne Bombentreffer
  survivorScore: 200, // Klassisch
  timedScore: 150, // Zeitmodus
  powerupKinds: 3, // verschiedene Power-ups in einer Arcade-Runde
  frostFruits: 5, // Früchte in einer Zeitlupe
};

// --- Testseite (?test=klinge) ---
export const BLADE_TEST = {
  targetRadius: 0.09, // Größe der Zielscheiben, Anteil der Bildschirmhöhe
  flashMs: 350, // so lange leuchtet eine getroffene Scheibe
};

// --- Spielablauf ---
export const GAME = {
  // Höchste Zeichen-Auflösung (Vielfaches der CSS-Pixel). Kleiner = flüssiger, aber unschärfer.
  maxPixelRatio: 1.5,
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
};

// --- Luft-Knöpfe ---
export const HOVER = {
  // So lange muss der Finger über einem Knopf bleiben, bis er klickt (ms).
  dwellMs: 1000,
  // So kurze Aussetzer der Hand-Erkennung setzen den Ring nicht zurück (ms).
  graceMs: 200,
};

// --- Menüs und Spielanzeige ---
export const UI = {
  slowLoadMs: 30000, // lädt es länger, erscheint der Knopf "Neu laden"
  transitionMs: 220, // weiches Einblenden der Spielanzeige (wie --duration-interface)
  pressMs: 90, // so lange sieht ein geklickter Knopf gedrückt aus
  toastMs: 3000, // so lange steht eine Erfolgs-Meldung oben
  pauseHintMs: 4000, // so lange steht der Pause-Hinweis unten im Spiel
  popMs: 320, // Nachschwingen, wenn eine Anzeige erscheint
  popScale: 1.1, // so weit schwingt sie über (1.1 = 10 % größer)
};

// --- Tutorial ---
export const TUTORIAL = {
  handMs: 1000, // so lange muss die Hand zu sehen sein
  tipsAfterMs: 8000, // ohne erkannte Hand erscheinen dann die Tipps
  aimMs: 1000, // so lange muss der Finger im Ziel-Kreis bleiben
  graceMs: 200, // so kurze Aussetzer zählen nicht als Unterbrechung
  slowHintMs: 300, // so lange langsam auf der Frucht → "Schneller wischen!"
  bombMs: 3000, // so lange die Bombe nicht treffen
  retryMs: 1500, // nach einem Bombentreffer kommt sie so viel später wieder
  successMs: 1200, // so lange bleibt ein geschaffter Schritt noch stehen
  doneMs: 3000, // so lange steht "Geschafft!", dann geht es ins Menü
  target: { x: 0.7, y: 0.5, radius: 0.1 }, // Ziel-Kreis: Anteil Breite/Höhe, Radius in Bildschirmhöhen
  objectY: 0.52, // Höhe von Probe-Frucht und Bombe (0 = oben, 1 = unten)
};

// Spielversion (wird später z. B. mit Bestenlisten-Einträgen mitgeschickt).
export const GAME_VERSION = '0.1.0';

// --- Online-Bestenliste ---
export const LEADERBOARD = {
  timeoutMs: 8000, // so lange wird höchstens auf eine Antwort gewartet
  top: 20, // so viele Plätze werden geladen
  pageSize: 5, // so viele stehen auf einer Seite
};

// --- Obst & Gemüse ---
// Alle Längen und Geschwindigkeiten hier in "Bildschirmhöhen" (1 = ganze Höhe),
// damit sich das Spiel auf jedem Tablet gleich anfühlt.
export const FRUIT = {
  // Schwerkraft. Größer = Würfe steigen und fallen schneller (Wurfhöhe bleibt gleich).
  gravity: 1.1,
  // Größte Drehgeschwindigkeit beim Flug (Umdrehungen pro Sekunde).
  maxSpin: 0.5,
  // Trefferfläche im Verhältnis zur Grafik. Größer = leichter zu treffen.
  hitScale: 1.25,
};

// --- Würfe ---
export const SPAWN = {
  firstDelay: 0.8, // Sekunden bis zur ersten Welle
  rampSeconds: 90, // so lange dauert es, bis die volle Schwierigkeit erreicht ist
  // Jeweils [am Anfang, bei voller Schwierigkeit]:
  countMin: [1, 2], // wenigste Objekte pro Welle
  countMax: [2, 5], // meiste Objekte pro Welle
  pauseSeconds: [2.4, 1.5], // Zeit zwischen zwei Wellen
  speed: [1, 1.25], // Flugtempo (1 = normal)
  staggerSeconds: 0.35, // Objekte einer Welle starten bis zu so viel versetzt
  apexHeight: [0.6, 0.9], // höchster Punkt: Anteil der Bildschirmhöhe (von unten)
  startRange: [0.15, 0.85], // Startbereich: Anteil der Bildschirmbreite
  towardCenter: [0.2, 0.8], // so viel vom Weg zur Mitte legt ein Wurf zurück (0–1)
};

// --- Hälften nach dem Schnitt (Bildschirmhöhen pro Sekunde) ---
export const HALVES = {
  keep: 0.4, // so viel vom Schwung der Frucht behalten die Hälften
  apart: 0.28, // Tempo, mit dem sie auseinanderfliegen
  push: 0.3, // Schubs in Wischrichtung
  spin: 0.6, // Drehung (Umdrehungen pro Sekunde)
};

// --- Saft ---
export const PARTICLES = {
  max: 150, // Tropfen und Flecken zusammen (Tablet-Leistung)
  dropsPerCut: 18,
  dropSize: [0.006, 0.016], // Radius in Bildschirmhöhen
  dropSpeed: [0.15, 0.7],
  dropSeconds: 0.8, // Lebensdauer eines Tropfens
  stainSeconds: 1.4, // so lange verblasst der Fleck
  stainOpacity: 0.45,
  stainSize: 0.17, // Größe eines Flecks in Bildschirmhöhen
};

// --- Automatisch weniger Effekte, wenn das Tablet ruckelt ---
export const QUALITY = {
  lowFps: 45, // darunter wird reduziert …
  highFps: 55, // … darüber wieder voll
  lowAfterSeconds: 1.5, // so lange muss es ruckeln
  highAfterSeconds: 8, // so lange muss es wieder flüssig sein
  reducedFactor: 0.5, // Anteil der Spritzer und Partikel beim Reduzieren
  // Schafft die Hand-Erkennung weniger als so viele Bilder pro Sekunde, wird auch reduziert.
  lowDetections: 15,
  highDetections: 18, // … und erst ab so vielen wieder voll
};

// --- Bomben ---
export const BOMB = {
  size: 0.15, // Durchmesser in Bildschirmhöhen
  hitScale: 1.05, // Trefferfläche; kleiner als bei Früchten, damit knapp vorbei auch vorbei ist
  pulse: 0.06, // Pulsieren: so viel größer/kleiner (0.06 = 6 %)
  pulsesPerSecond: 1.6,
  // Jeweils [am Anfang, bei voller Schwierigkeit] (rampSeconds in SPAWN):
  chance: [0.12, 0.35], // Wahrscheinlichkeit je Objekt, dass es eine Bombe ist
  maxPerWave: [1, 2], // höchstens so viele Bomben pro Welle
  // Das erste Objekt einer Welle ist am Anfang nie eine Bombe; ab diesem Schwierigkeits-Anteil
  // (0–1) kann auch eine einzelne Bombe kommen.
  aloneFromLevel: 0.3,
  shards: 22, // schwarze Splitter beim Zerplatzen
};

// --- Modus Klassisch ---
export const CLASSIC = {
  lives: 3,
  endDelaySeconds: 1, // Pause nach dem letzten Leben, bevor der Endbildschirm kommt
};

// --- Zeitmodus ---
export const TIMED = {
  seconds: 60, // Länge einer Runde
  bombPenalty: 10, // so viele Punkte kostet eine Bombe (nie unter 0)
  urgentSeconds: 10, // ab so vielen Restsekunden ist die Zeit groß und rot
  endDelaySeconds: 1, // nach Ablauf mindestens so lange warten (und bis alles runtergefallen ist)
  // Dichtere Würfe als in Klassisch: diese Werte ersetzen die gleichnamigen aus SPAWN.
  spawn: {
    ...SPAWN,
    firstDelay: 0.5,
    rampSeconds: 50,
    countMin: [1, 3],
    countMax: [3, 5],
    pauseSeconds: [2, 1.3],
  },
};

// --- Arcade ---
export const ARCADE = {
  ...TIMED, // Länge, Bombenabzug und Würfe wie im Zeitmodus
  bombs: BOMB,
  powerups: {
    interval: [8, 12], // alle so viele Sekunden fliegt ein Power-up (zufällig dazwischen)
    size: 0.2, // Durchmesser samt Leuchtring in Bildschirmhöhen
    hitScale: 0.95, // Trefferfläche (der Leuchtring zählt fast ganz mit)
    frost: {
      seconds: 5,
      timeScale: 0.5, // Zeitlupe: 0.5 = halb so schnell
    },
    gold: {
      seconds: 8,
      factor: 2, // Punkte mal so viel
    },
    wirbel: {
      seconds: 4,
      throwEvery: 0.15, // alle so viele Sekunden eine Frucht, abwechselnd links und rechts
      startHeight: [0.5, 0.8], // Starthöhe von oben gemessen (0 = oben, 1 = unten)
      up: [0.4, 0.9], // Schwung nach oben (Bildschirmhöhen pro Sekunde)
      across: [0.3, 0.6], // Tempo zur Seite (Bildschirmbreiten pro Sekunde)
    },
  },
};

// --- Combos & kritische Treffer (alle Modi) ---
export const SCORING = {
  comboMin: 3, // ab so vielen Früchten in einem Schnitt gibt es den Combo-Bonus
  criticalChance: 0.08, // Chance je Fruchttreffer (0.08 = 8 %)
  // So schnell muss die Klinge dafür sein, in Bildschirm-Diagonalen pro Sekunde
  // (scharf ist sie schon ab BLADE.sharpSpeed). Kommt "KRITISCH" nie? Kleiner machen.
  criticalSpeed: 1.8,
  criticalBonus: 10, // Extrapunkte
};

// --- Effekte ---
export const EFFECTS = {
  flashSeconds: 0.25, // weißer Blitz bei einer Bombe
  flashOpacity: 0.9,
  shakeSeconds: 0.45, // Wackeln bei einer Bombe
  shakeStrength: 0.015, // größter Ausschlag in Bildschirmhöhen
  crossSeconds: 0.9, // rotes X an der Stelle einer verpassten Frucht
  crossSize: 0.09, // Größe des X in Bildschirmhöhen
  labelSeconds: 0.9, // Punktabzug ("-10") an der Stelle der Bombe
  labelSize: 0.08, // Schriftgröße in Bildschirmhöhen
  labelRise: 0.08, // so weit steigt die Schrift dabei nach oben (Bildschirmhöhen)
  bannerSeconds: 0.9, // großer Name beim Einsammeln eines Power-ups ("FROST!")
  bannerSize: 0.095, // Schriftgröße in Bildschirmhöhen
  comboSeconds: 0.9, // "3er-Combo!" und "KRITISCH!" bleiben so lange
  comboSize: 0.095, // Schriftgröße in Bildschirmhöhen
  criticalSize: 0.095,
  textGap: 0.1, // Abstand: "KRITISCH" über, "Combo" unter der Frucht (Bildschirmhöhen)
  criticalSplash: 2, // so viel größer ist der Spritzer bei einem kritischen Treffer
  freezeSeconds: 0.045, // Stopp-Effekt bei kritisch (0.045 s = 2–3 Bilder)
  comboSlowCount: 4, // ab so vielen Früchten in einem Schnitt kommt die kurze Verlangsamung
  comboSlowSeconds: 0.35, // so lange
  comboSlowFactor: 0.5, // 0.5 = halb so schnell (die Rundenzeit läuft normal)
  explosionSeconds: 0.45, // Explosions-Bild bei einer Bombe
  explosionSize: 0.42, // Größe in Bildschirmhöhen
  burstSeconds: 0.25, // Saft-Stern direkt an der Schnittstelle
  burstSize: 0.22, // Größe in Bildschirmhöhen
};
