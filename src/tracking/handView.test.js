import { describe, it, expect } from 'vitest';
import { createHandView } from './handView.js';
import { createBlade } from '../game/blade.js';
import { HAND } from '../config.js';

// Füttert Hand-Anzeige und Klinge mit Messungen: x = Anteil des Kamerabilds, null = nicht erkannt.
function setup() {
  let latest = { detected: false, timestamp: 0 };
  const view = createHandView({
    video: { videoWidth: 640, videoHeight: 480 },
    tracker: { getLatest: () => latest },
    debug: false,
  });
  const blade = createBlade();
  return (timestamp, x) => {
    latest = x === null ? { detected: false, timestamp } : { detected: true, timestamp, tip: { x, y: 0.5 } };
    const sample = view.update(640, 480);
    return { sample, ...blade.update(sample, timestamp, 800) };
  };
}

describe('Hand-Anzeige bei Aussetzern', () => {
  it('überbrückt einen kurzen Aussetzer, der Schnitt trifft trotzdem', () => {
    const feed = setup();
    feed(1000, 0.9);
    expect(feed(1050, null).sample.point).not.toBe(null);
    const { segments } = feed(1100, 0.3);
    expect(segments).toHaveLength(1);
    expect(segments[0].to.x - segments[0].from.x).toBeGreaterThan(300);
  });

  it('gibt nach längerem Aussetzer auf und verbindet nicht', () => {
    const feed = setup();
    feed(1000, 0.9);
    expect(feed(1000 + HAND.dropoutMs + 50, null).sample.point).toBe(null);
    expect(feed(1300, 0.3).segments).toHaveLength(0);
  });
});
