import { describe, it, expect } from 'vitest';
import { createBlade } from './blade.js';

const SETTINGS = { trailMs: 150, sharpSpeed: 1, dullFactor: 0.7, speedWindowMs: 60, maxGapMs: 300, width: 18 };
const DIAGONAL = 1000;

// Kleiner Helfer: füttert die Klinge alle 50 ms mit einer neuen x-Position.
function driver() {
  const blade = createBlade(SETTINGS);
  let time = 1000;
  let x = 0;
  return {
    blade,
    /** Bewegt den Finger mit der Geschwindigkeit (Diagonalen pro Sekunde) einen Schritt weiter. */
    move(speed) {
      time += 50;
      x += speed * DIAGONAL * 0.05;
      return blade.update({ point: { x, y: 0 }, time }, time, DIAGONAL);
    },
    lose() {
      time += 50;
      return blade.update({ point: null, time }, time, DIAGONAL);
    },
  };
}

describe('Klinge', () => {
  it('bleibt bei langsamer Bewegung stumpf und liefert keine Segmente', () => {
    const d = driver();
    d.move(0);
    for (let i = 0; i < 5; i++) expect(d.move(0.5).segments).toHaveLength(0);
    expect(d.blade.isSharp()).toBe(false);
  });

  it('wird beim schnellen Wischen scharf und liefert das neue Segment', () => {
    const d = driver();
    d.move(0);
    const result = d.move(2);
    expect(result.cutStarted).toBe(true);
    expect(result.segments).toEqual([{ from: { x: 0, y: 0 }, to: { x: 100, y: 0 }, cutId: 1, speed: 2 }]);
  });

  it('flackert knapp unter der Schwelle nicht (Hysterese) und endet darunter', () => {
    const d = driver();
    d.move(0);
    d.move(2);
    d.move(0.9);
    d.move(0.9);
    expect(d.blade.isSharp()).toBe(true);
    d.move(0.1);
    expect(d.move(0.1).segments).toHaveLength(0);
    expect(d.blade.isSharp()).toBe(false);
  });

  it('zählt jeden neuen Schnitt hoch', () => {
    const d = driver();
    d.move(0);
    d.move(2);
    d.move(0);
    d.move(0);
    d.move(2);
    expect(d.blade.getCutId()).toBe(2);
  });

  it('verschwindet sofort, wenn die Hand weg ist, und verbindet nicht mit der alten Stelle', () => {
    const d = driver();
    d.move(0);
    d.move(2);
    expect(d.lose().cutEnded).toBe(true);
    expect(d.blade.getTrail()).toHaveLength(0);
    expect(d.move(5).segments).toHaveLength(0);
  });

  it('verschwindet, wenn lange keine neue Messung kommt, und bleibt weg', () => {
    const blade = createBlade(SETTINGS);
    const sample = { point: { x: 5, y: 5 }, time: 100 };
    blade.update(sample, 100, DIAGONAL);
    blade.update(sample, 500, DIAGONAL);
    blade.update(sample, 516, DIAGONAL);
    expect(blade.getTrail()).toHaveLength(0);
  });

  it('vergisst Punkte, die älter als die Spur sind', () => {
    const d = driver();
    for (let i = 0; i < 20; i++) d.move(2);
    expect(d.blade.getTrail().length).toBeLessThanOrEqual(4);
  });
});
