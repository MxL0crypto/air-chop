// =============================================================================
// Hand-Tracker (MediaPipe Hand Landmarker)
// -----------------------------------------------------------------------------
// Findet die Hand im Kamerabild. Die Erkennung läuft in einem Web Worker (eigener
// Arbeitsstrang), damit das Spiel flüssig weiterzeichnet, während sie rechnet.
// Geht das auf einem Gerät nicht, läuft sie wie früher direkt in der Seite.
// Sie startet nur, wenn die Kamera ein NEUES Bild geliefert hat und das letzte fertig ist.
//
// Ergebnis (getLatest): {
//   detected   – wird gerade eine Hand erkannt?
//   landmarks  – alle 21 Punkte, je { x, y, z }, x/y = Anteil des Kamerabilds (0..1, ungespiegelt)
//   tip        – Zeigefingerspitze (Punkt 8) oder null
//   timestamp  – Zeit der Erkennung in ms (performance.now())
//   score      – Erkennungs-Sicherheit (0..1)
// }
// =============================================================================

import { HAND } from '../config.js';
import { createLandmarker } from './landmarker.js';

export const INDEX_TIP = 8; // Nummer der Zeigefingerspitze unter den 21 Punkten

const EMPTY = { detected: false, landmarks: [], tip: null, timestamp: 0, score: 0 };

const startWorker = () => new Worker(new URL('./detector.worker.js', import.meta.url), { type: 'module' });

/**
 * @param {{ video: HTMLVideoElement, onError?: () => void, createWorker?: () => Worker }} options
 *        onError: die Erkennung ist nach dem Laden endgültig ausgefallen
 */
export function createHandTracker({ video, onError = () => {}, createWorker = startWorker }) {
  let worker = null;
  let local = null; // Erkennung direkt in der Seite (Ersatz ohne Worker)
  let delegate = null; // 'GPU' | 'CPU' – was tatsächlich läuft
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

  function failed(error) {
    latest = EMPTY;
    if (++failures === HAND.maxFailures) giveUp('Hand-Erkennung: Fehler beim Erkennen.', error);
  }

  function publish({ landmarks, score }, timestamp) {
    latest = landmarks
      ? { detected: true, landmarks, tip: landmarks[INDEX_TIP], timestamp, score }
      : { ...EMPTY, timestamp };
    detectionTimes.push(timestamp);
    while (detectionTimes.length && timestamp - detectionTimes[0] > 1000) detectionTimes.shift();
  }

  // Worker starten und warten, bis er das Modell geladen hat.
  function loadWorker() {
    return new Promise((resolve, reject) => {
      const next = createWorker();
      const fail = (reason) => {
        next.terminate();
        if (worker !== next) return reject(reason);
        // Absturz im laufenden Spiel: ohne Worker weitermachen.
        console.warn('Hand-Erkennung: Worker ausgefallen, mache in der Seite weiter.', reason);
        worker = null;
        busy = false;
        loadLocal().catch((error) => giveUp('Hand-Erkennung: geht auch so nicht.', error));
      };
      next.onerror = (event) => fail(event.message || event);
      next.onmessage = ({ data }) => {
        if (data.type === 'ready') {
          worker = next;
          delegate = data.delegate;
          resolve();
        } else if (data.type === 'failed') {
          fail(data.message);
        } else if (data.type === 'result') {
          busy = false;
          delegate = data.delegate;
          if (data.error) return failed(data.error);
          failures = 0;
          publish(data, data.timestamp);
        }
      };
    });
  }

  async function loadLocal() {
    local = await createLandmarker();
    delegate = local.delegate;
  }

  /** Lädt WASM und Modell. Wirft einen Fehler, wenn das nicht klappt. */
  async function load() {
    if (typeof createImageBitmap === 'function') {
      try {
        await loadWorker();
        return;
      } catch (error) {
        console.warn('Hand-Erkennung: Worker geht nicht, rechne in der Seite.', error);
      }
    }
    await loadLocal();
  }

  // Wird bei jedem neuen Kamerabild aufgerufen.
  async function onFrame(now) {
    if (busy || (!worker && !local) || video.readyState < 2 || video.videoWidth === 0) return;
    busy = true;
    // Zeitstempel müssen streng steigen, sonst wirft MediaPipe einen Fehler.
    const timestamp = Math.max(now, lastTimestamp + 1);
    lastTimestamp = timestamp;
    const target = worker;
    try {
      if (target) {
        const frame = await createImageBitmap(video);
        target.postMessage({ frame, timestamp }, [frame]);
        return; // busy bleibt, bis das Ergebnis da ist
      }
      publish(local.detect(video, timestamp), timestamp);
      delegate = local.delegate;
      failures = 0;
    } catch (error) {
      failed(error);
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
