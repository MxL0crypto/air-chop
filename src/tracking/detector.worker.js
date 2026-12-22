// Web Worker: wertet die Kamerabilder aus, ohne das Zeichnen des Spiels aufzuhalten.
import { createLandmarker } from './landmarker.js';

const ready = createLandmarker({ useModule: true });

ready.then(
  (detector) => self.postMessage({ type: 'ready', delegate: detector.delegate }),
  (error) => self.postMessage({ type: 'failed', message: String(error?.message ?? error) }),
);

self.onmessage = async ({ data: { frame, timestamp } }) => {
  const detector = await ready;
  let result = { landmarks: null, score: 0 };
  try {
    result = detector.detect(frame, timestamp);
  } catch (error) {
    result.error = String(error?.message ?? error);
  }
  frame.close(); // Bildspeicher sofort freigeben
  self.postMessage({ type: 'result', timestamp, delegate: detector.delegate, ...result });
};
