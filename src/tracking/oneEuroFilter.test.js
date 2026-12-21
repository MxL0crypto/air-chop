import { describe, expect, it } from 'vitest';
import { createOneEuroFilter, createPointFilter } from './oneEuroFilter.js';

const PARAMS = { minCutoff: 1.0, beta: 0.02, dCutoff: 1.0 };
const DT = 1 / 30; // 30 Erkennungen pro Sekunde

// Einfacher, wiederholbarer "Zufall" (damit der Test immer gleich ausgeht): -0,5 .. +0,5
let seed = 12345;
function noise() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296 - 0.5;
}

describe('One-Euro-Filter', () => {
  it('gibt den ersten Wert unverändert zurück', () => {
    const f = createOneEuroFilter(PARAMS);
    expect(f.filter(123, 0)).toBe(123);
  });

  it('ein ruhiges Signal bleibt ruhig', () => {
    const f = createOneEuroFilter(PARAMS);
    let last = 0;
    for (let i = 0; i < 100; i++) last = f.filter(500, i * DT);
    expect(last).toBeCloseTo(500, 6);
  });

  it('dämpft Zittern deutlich', () => {
    const f = createOneEuroFilter(PARAMS);
    let rawSpread = 0;
    let filteredSpread = 0;
    for (let i = 0; i < 200; i++) {
      const raw = 300 + noise() * 8; // ±4 Pixel Zittern
      const out = f.filter(raw, i * DT);
      if (i >= 30) {
        rawSpread += Math.abs(raw - 300);
        filteredSpread += Math.abs(out - 300);
      }
    }
    expect(filteredSpread).toBeLessThan(rawSpread * 0.5);
  });

  it('folgt einem Sprung schnell', () => {
    const f = createOneEuroFilter(PARAMS);
    for (let i = 0; i < 30; i++) f.filter(100, i * DT);
    let out = 100;
    for (let i = 30; i < 45; i++) out = f.filter(900, i * DT); // 15 Bilder = 0,5 s
    expect(out).toBeGreaterThan(850);
  });

  it('schnelle Bewegung hängt weniger nach als langsame (beta wirkt)', () => {
    const lag = (beta) => {
      const f = createOneEuroFilter({ ...PARAMS, beta });
      let out = 0;
      let raw = 0;
      for (let i = 0; i < 60; i++) {
        raw = i * 20; // 600 Pixel pro Sekunde
        out = f.filter(raw, i * DT);
      }
      return raw - out;
    };
    expect(lag(0.02)).toBeLessThan(lag(0));
  });

  it('reset beginnt frisch', () => {
    const f = createOneEuroFilter(PARAMS);
    for (let i = 0; i < 10; i++) f.filter(100, i * DT);
    f.reset();
    expect(f.filter(700, 5)).toBe(700);
  });

  it('gleicher Zeitpunkt liefert den letzten Wert (kein Teilen durch 0)', () => {
    const f = createOneEuroFilter(PARAMS);
    f.filter(10, 1);
    const a = f.filter(20, 1.1);
    expect(f.filter(30, 1.1)).toBe(a);
  });

  it('Punkt-Filter glättet x und y getrennt', () => {
    const f = createPointFilter(PARAMS);
    expect(f.filter({ x: 1, y: 2 }, 0)).toEqual({ x: 1, y: 2 });
    const p = f.filter({ x: 1, y: 100 }, DT);
    expect(p.x).toBeCloseTo(1, 6);
    expect(p.y).toBeGreaterThan(2);
    expect(p.y).toBeLessThan(100);
  });
});
