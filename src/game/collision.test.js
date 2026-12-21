import { describe, it, expect } from 'vitest';
import { segmentHitsCircle } from './collision.js';

const center = { x: 100, y: 100 };
const radius = 20;
const hits = (x1, y1, x2, y2) => segmentHitsCircle({ x: x1, y: y1 }, { x: x2, y: y2 }, center, radius);

describe('segmentHitsCircle', () => {
  it('trifft mitten durch', () => {
    expect(hits(0, 100, 200, 100)).toBe(true);
  });

  it('geht knapp vorbei', () => {
    expect(hits(0, 121, 200, 121)).toBe(false);
    expect(hits(0, 119, 200, 119)).toBe(true);
  });

  it('trifft, wenn das Segment im Kreis endet', () => {
    expect(hits(0, 100, 90, 100)).toBe(true);
  });

  it('trifft mit einem sehr langen Segment, dessen Enden weit außerhalb liegen', () => {
    expect(hits(-100000, -100000, 100000, 100000)).toBe(true);
  });

  it('trifft nicht, wenn nur die Verlängerung der Strecke durch den Kreis ginge', () => {
    expect(hits(0, 100, 70, 100)).toBe(false);
  });

  it('kommt mit einem Segment ohne Länge zurecht', () => {
    expect(hits(100, 100, 100, 100)).toBe(true);
    expect(hits(0, 0, 0, 0)).toBe(false);
  });
});
