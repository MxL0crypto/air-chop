import { describe, it, expect, vi, afterEach } from 'vitest';
import { createHandTracker, INDEX_TIP } from './handTracker.js';
import { createLandmarker } from './landmarker.js';

vi.mock('./landmarker.js', () => ({
  createLandmarker: vi.fn(async () => ({ delegate: 'CPU', detect: () => ({ landmarks: null, score: 0 }) })),
}));

const tick = () => new Promise((resolve) => setTimeout(resolve));
const video = () => {
  const callbacks = [];
  return {
    readyState: 4,
    videoWidth: 640,
    requestVideoFrameCallback: (fn) => callbacks.push(fn),
    nextFrame: async (now) => {
      callbacks.shift()(now);
      await tick();
    },
  };
};

function fakeWorker(reply) {
  const worker = { sent: [], terminate: vi.fn(), postMessage: (message) => worker.sent.push(message) };
  worker.answer = (data) => worker.onmessage({ data });
  setTimeout(() => worker.answer(reply));
  return worker;
}

afterEach(() => vi.unstubAllGlobals());

describe('Hand-Erkennung im Worker', () => {
  it('schickt erst ein neues Bild, wenn das letzte ausgewertet ist', async () => {
    vi.stubGlobal('createImageBitmap', async () => ({}));
    const camera = video();
    let worker;
    const tracker = createHandTracker({ video: camera, createWorker: () => (worker = fakeWorker({ type: 'ready', delegate: 'GPU' })) });
    await tracker.load();
    tracker.start();

    await camera.nextFrame(100);
    await camera.nextFrame(116); // Worker rechnet noch: wird ausgelassen
    expect(worker.sent).toHaveLength(1);

    const landmarks = Array.from({ length: 21 }, (_, i) => ({ x: i, y: 0 }));
    worker.answer({ type: 'result', timestamp: 100, delegate: 'GPU', landmarks, score: 0.9 });
    expect(tracker.getLatest().tip).toBe(landmarks[INDEX_TIP]);

    await camera.nextFrame(133);
    expect(worker.sent).toHaveLength(2);
  });

  it('rechnet in der Seite weiter, wenn der Worker nicht geht', async () => {
    vi.stubGlobal('createImageBitmap', async () => ({}));
    const tracker = createHandTracker({ video: video(), createWorker: () => fakeWorker({ type: 'failed', message: 'x' }) });
    await tracker.load();
    expect(createLandmarker).toHaveBeenCalled();
    expect(tracker.getStats().delegate).toBe('CPU');
  });
});
