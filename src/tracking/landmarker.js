// Lädt den MediaPipe Hand Landmarker (GPU, sonst CPU) und erkennt die Hand in einem Bild.
// Wird vom Web Worker benutzt und, falls der nicht geht, direkt von der Seite.

import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HAND } from '../config.js';

// Pfade immer mit BASE_URL bauen (auf GitHub Pages liegt das Spiel unter /air-chop/).
const BASE = import.meta.env.BASE_URL;
const WASM_PATH = `${BASE}mediapipe/wasm`;
const MODEL_PATH = `${BASE}models/hand_landmarker.task`;

/** @param {{ useModule?: boolean }} [options]  useModule: im Modul-Worker nötig */
export async function createLandmarker({ useModule = false } = {}) {
  const fileset = await FilesetResolver.forVisionTasks(WASM_PATH, useModule);
  let landmarker = null;
  let delegate = null;
  let broken = null; // Fehler, nach dem gar nichts mehr geht

  const create = (wanted) =>
    HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_PATH, delegate: wanted },
      runningMode: 'VIDEO',
      numHands: HAND.numHands,
      minHandDetectionConfidence: HAND.minDetectionConfidence,
      minHandPresenceConfidence: HAND.minPresenceConfidence,
      minTrackingConfidence: HAND.minTrackingConfidence,
    });

  // Erst GPU versuchen, bei Fehler CPU (manche iPads kommen mit der GPU nicht klar).
  try {
    landmarker = await create('GPU');
    delegate = 'GPU';
  } catch (error) {
    console.warn('Hand-Erkennung: GPU geht nicht, wechsle auf CPU.', error);
    landmarker = await create('CPU');
    delegate = 'CPU';
  }

  return {
    get delegate() {
      return delegate;
    },
    /** @returns {{ landmarks: object[] | null, score: number }} */
    detect(source, timestamp) {
      if (broken) throw broken;
      if (!landmarker) return { landmarks: null, score: 0 }; // wird gerade auf CPU umgebaut
      try {
        const result = landmarker.detectForVideo(source, timestamp);
        return { landmarks: result.landmarks?.[0] ?? null, score: result.handedness?.[0]?.[0]?.score ?? 0 };
      } catch (error) {
        if (delegate !== 'GPU') throw error;
        // GPU startete, scheitert aber beim Erkennen: einmalig auf CPU umbauen.
        console.warn('Hand-Erkennung: GPU-Fehler beim Erkennen, wechsle auf CPU.', error);
        landmarker.close();
        landmarker = null;
        delegate = 'CPU';
        create('CPU')
          .then((next) => (landmarker = next))
          .catch((e) => (broken = e));
        return { landmarks: null, score: 0 };
      }
    },
  };
}
