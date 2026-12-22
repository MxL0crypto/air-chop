import { describe, it, expect } from 'vitest';
import { createEffects } from './effects.js';
import { createQuality } from './quality.js';
import { createFruit, createHalves } from './entities/fruit.js';
import { BOMB_TYPE } from './entities/bomb.js';
import { POWERUP_TYPES } from './entities/powerup.js';
import { FRUIT_TYPES } from './fruitTypes.js';
import { EFFECTS, QUALITY } from '../config.js';

const files = Object.keys(import.meta.glob('../assets/sprites/*.svg'));

describe('Grafiken und Feinschliff', () => {
  it('hat für jedes Objekt ganz, links und rechts', () => {
    const missing = [...FRUIT_TYPES, BOMB_TYPE, ...POWERUP_TYPES]
      .flatMap(({ id }) => ['', '-links', '-rechts'].map((suffix) => `../assets/sprites/${id}${suffix}.svg`))
      .filter((path) => !files.includes(path));
    expect(missing).toEqual([]);
  });

  it('dreht die Schnittkante in Wischrichtung', () => {
    const [left] = createHalves(createFruit({ type: FRUIT_TYPES[0], x: 0, y: 0 }), { x: 1, y: 0 });
    expect(Math.abs(left.angle)).toBeCloseTo(Math.PI / 2); // waagerechter Wisch = waagerechte Kante
  });

  it('verlangsamt nur bei großen Combos und nur kurz', () => {
    const effects = createEffects();
    effects.combo(EFFECTS.comboSlowCount - 1);
    expect(effects.timeFactor()).toBe(1);
    effects.combo(EFFECTS.comboSlowCount);
    expect(effects.timeFactor()).toBe(EFFECTS.comboSlowFactor);
    effects.step(EFFECTS.comboSlowSeconds);
    expect(effects.timeFactor()).toBe(1);
  });

  it('reduziert Effekte bei Ruckeln und stellt sie wieder her', () => {
    const quality = createQuality();
    const run = (fps, seconds) => {
      for (let i = 0; i < fps * seconds; i++) quality.update(1 / fps);
    };
    run(60, 5);
    expect(quality.getFactor()).toBe(1);
    run(30, 4);
    expect(quality.getFactor()).toBe(QUALITY.reducedFactor);
    run(60, 12);
    expect(quality.getFactor()).toBe(1);
  });

  it('reduziert Effekte auch, wenn nur die Hand-Erkennung zu langsam ist', () => {
    const quality = createQuality();
    const run = (detections, seconds) => {
      for (let i = 0; i < 60 * seconds; i++) quality.update(1 / 60, detections);
    };
    run(QUALITY.lowDetections - 1, 3);
    expect(quality.getFactor()).toBe(QUALITY.reducedFactor);
    run(QUALITY.highDetections - 1, 12); // noch zu knapp zum Zurückschalten
    expect(quality.getFactor()).toBe(QUALITY.reducedFactor);
    run(30, 12);
    expect(quality.getFactor()).toBe(1);
  });
});
