// =============================================================================
// Hand-Tracker (MediaPipe Hand Landmarker)
// -----------------------------------------------------------------------------
// Findet die Hand im Kamerabild. Läuft getrennt vom Zeichnen: Die Erkennung
// startet nur, wenn die Kamera ein NEUES Bild geliefert hat.
//
// Ergebnis (getLatest): {
//   detected   – wird gerade eine Hand erkannt?
//   landmarks  – alle 21 Punkte, je { x, y, z }, x/y = Anteil des Kamerabilds (0..1, ungespiegelt)
//   tip        – Zeigefingerspitze (Punkt 8) oder null
//   timestamp  – Zeit der Erkennung in ms (performance.now())
//   score      – Erkennungs-Sicherheit (0..1)
// }
// =============================================================================

import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HAND } from '../config.js';

export const INDEX_TIP = 8; // Nummer der Zeigefingerspitze unter den 21 Punkten

// Pfade immer mit BASE_URL bauen (auf GitHub Pages liegt das Spiel unter /air-chop/).
const BASE = import.meta.env.BASE_URL;
const WASM_PATH = `${BASE}mediapipe/wasm`;
const MODEL_PATH = `${BASE}models/hand_landmarker.task`;

const EMPTY = { detected: false, landmarks: [], tip: null, timestamp: 0, score: 0 };

/**
 * @param {{ video: HTMLVideoElement, onError?: () => void }} options
 *        onError: die Erkennung ist nach dem Laden endgültig ausgefallen
 */
export function createHandTracker({ video, onError = () => {} }) {
  let landmarker = null;
  let delegate = null; // 'GPU' | 'CPU' – was tatsächlich läuft
  let fileset = null;
  let latest = EMPTY;
  let running = false;
  let lastVideoTime = -1;
  let lastTimestamp = 0; // MediaPipe verlangt streng steigende Zeitstempel
  let detectionTimes = []; // Zeitpunkte der letzten Erkennungen (für "pro Sekunde")
  let busy = false;
  let failures = 0; // Fehler beim Erkennen direkt hintereinander

  function giveUp(message, error) {
    console.error(message, error);
    running = false;
    onError();
  }

  async function create(wantedDelegate) {
    return HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_PATH, delegate: wantedDelegate },
      runningMode: 'VIDEO',
      numHands: HAND.numHands,
      minHandDetectionConfidence: HAND.minDetectionConfidence,
      minHandPresenceConfidence: HAND.minPresenceConfidence,
      minTrackingConfidence: HAND.minTrackingConfidence,
    });
  }

  // Erst GPU versuchen, bei Fehler CPU (manche iPads kommen mit der GPU nicht klar).
  async function createWithFallback(preferCpu) {
    if (!preferCpu) {
      try {
        landmarker = await create('GPU');
        delegate = 'GPU';
        return;
      } catch (error) {
        console.warn('Hand-Erkennung: GPU geht nicht, wechsle auf CPU.', error);
      }
    }
    landmarker = await create('CPU');
    delegate = 'CPU';
  }

  /** Lädt WASM und Modell. Wirft einen Fehler, wenn das nicht klappt. */
  async function load() {
    fileset = await FilesetResolver.forVisionTasks(WASM_PATH);
    await createWithFallback(false);
  }

  function detect(now) {
    // Zeitstempel müssen streng steigen, sonst wirft MediaPipe einen Fehler.
    const timestamp = Math.max(now, lastTimestamp + 1);
    lastTimestamp = timestamp;

    const result = landmarker.detectForVideo(video, timestamp);
    const hand = result.landmarks?.[0];
    if (hand) {
      latest = {
        detected: true,
        landmarks: hand,
        tip: hand[INDEX_TIP],
        timestamp,
        score: result.handedness?.[0]?.[0]?.score ?? 0,
      };
    } else {
      latest = { ...EMPTY, timestamp };
    }

    detectionTimes.push(timestamp);
    while (detectionTimes.length && timestamp - detectionTimes[0] > 1000) detectionTimes.shift();
  }

  // Wird bei jedem neuen Kamerabild aufgerufen.
  function onFrame(now) {
    if (busy || !landmarker || video.readyState < 2 || video.videoWidth === 0) return;
    busy = true;
    try {
      detect(now);
      failures = 0;
    } catch (error) {
      if (delegate === 'GPU') {
        // GPU startete, scheitert aber beim Erkennen: einmalig auf CPU umbauen.
        console.warn('Hand-Erkennung: GPU-Fehler beim Erkennen, wechsle auf CPU.', error);
        landmarker.close();
        landmarker = null;
        createWithFallback(true).catch((e) => giveUp('Hand-Erkennung: CPU geht auch nicht.', e));
      } else if (++failures === HAND.maxFailures) {
        giveUp('Hand-Erkennung: Fehler beim Erkennen.', error);
      }
      latest = EMPTY;
    }
    busy = false;
  }

  // Schleife: bei jedem neuen Kamerabild einmal erkennen.
  function loop() {
    if (!running) return;
    if (typeof video.requestVideoFrameCallback === 'function') {
      video.requestVideoFrameCallback((now) => {
        onFrame(now);
        loop();
      });
    } else {
      // Ersatz für alte Browser: jede Bildschirm-Aktualisierung prüfen, ob sich currentTime geändert hat.
      requestAnimationFrame((now) => {
        if (video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          onFrame(now);
        }
        loop();
      });
    }
  }

  return {
    load,
    /** Startet die Erkennung (nach load()). */
    start() {
      if (running) return;
      running = true;
      loop();
    },
    stop() {
      running = false;
    },
    getLatest: () => latest,
    /** Für das Debug-Overlay. */
    getStats: () => {
      const now = performance.now();
      const recent = detectionTimes.filter((t) => now - t <= 1000); // veraltete nicht mitzählen
      return { delegate, detectionsPerSecond: recent.length, score: latest.score };
    },
  };
}
