import { describe, it, expect } from 'vitest';
import { createDwell } from './hoverButton.js';

const settings = { dwellMs: 1000, graceMs: 200 };

// Lässt den Finger eine Weile im/außerhalb des Knopfs, zählt die Klicks.
function hold(dwell, inside, ms) {
  let clicks = 0;
  let progress = 0;
  for (let t = 0; t < ms; t += 50) {
    const result = dwell.update(inside, 50);
    progress = result.progress;
    if (result.clicked) clicks++;
  }
  return { clicks, progress };
}

describe('Luft-Knopf', () => {
  it('klickt nach 1 Sekunde genau einmal', () => {
    const dwell = createDwell(settings);
    hold(dwell, false, 50);
    expect(hold(dwell, true, 950).clicks).toBe(0);
    expect(hold(dwell, true, 3000).clicks).toBe(1);
  });

  it('setzt den Ring zurück, wenn der Finger weggeht', () => {
    const dwell = createDwell(settings);
    hold(dwell, false, 50);
    hold(dwell, true, 800);
    expect(hold(dwell, false, 50).progress).toBe(0);
    expect(hold(dwell, true, 800).clicks).toBe(0);
  });

  it('verträgt kurze Aussetzer der Hand, lange nicht', () => {
    const dwell = createDwell(settings);
    hold(dwell, false, 50);
    hold(dwell, true, 500);
    hold(dwell, null, 150);
    expect(hold(dwell, true, 500).clicks).toBe(1);
    hold(dwell, false, 50);
    hold(dwell, true, 500);
    expect(hold(dwell, null, 300).progress).toBe(0);
  });

  it('startet nicht, wenn der Finger beim Erscheinen schon drauf liegt', () => {
    const dwell = createDwell(settings);
    expect(hold(dwell, true, 3000).clicks).toBe(0);
    hold(dwell, false, 50);
    expect(hold(dwell, true, 1000).clicks).toBe(1);
  });
});
