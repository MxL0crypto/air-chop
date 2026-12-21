import { describe, it, expect } from 'vitest';
import { createArcadeMode } from './arcade.js';
import { createArcadeSpawner, createPowerup, createPowerupTimers, POWERUP_TYPES } from '../entities/powerup.js';
import { createFruit } from '../entities/fruit.js';
import { createBomb } from '../entities/bomb.js';
import { FRUIT_TYPES } from '../fruitTypes.js';
import { ARCADE, TIMED } from '../../config.js';

const { frost, gold, wirbel, interval } = ARCADE.powerups;
const apple = FRUIT_TYPES.find((type) => type.id === 'apfel');
const HEIGHT = 800;
const SWIPE = { from: { x: 0, y: 0.5 * HEIGHT }, to: { x: 1000, y: 0.5 * HEIGHT }, cutId: 1, speed: 1 }; // scharf, aber zu langsam für "kritisch" (Zufall)
const noSpawner = { update: () => [] };
const still = { x: 0.5, y: 0.5, vx: 0, vy: 0, gravity: 1.1, spin: 0 };

function start() {
  const mode = createArcadeMode({ spawner: noSpawner });
  mode.start();
  return mode;
}
const cut = (mode, body) => {
  mode.field.add(body);
  mode.field.cut([SWIPE], HEIGHT);
};
const fruit = () => createFruit({ type: apple, x: 0.5, y: 0.5 });
const collect = (mode, id) => cut(mode, createPowerup(POWERUP_TYPES.find((t) => t.id === id), still));
const active = (mode) => mode.getPowerups().map((p) => p.id);

function run(mode, seconds) {
  for (let i = 0; i < Math.round(seconds * 120); i++) mode.update(1 / 120, 1 / 120);
}

describe('Power-up-Dauer', () => {
  it('läuft ab, gleiches Power-up verlängert und füllt den Balken neu', () => {
    const timers = createPowerupTimers();
    timers.activate('frost');
    timers.update(2);
    expect(timers.list()[0]).toMatchObject({ secondsLeft: frost.seconds - 2 });
    expect(timers.list()[0].fraction).toBeCloseTo((frost.seconds - 2) / frost.seconds);
    timers.activate('frost');
    expect(timers.list()[0]).toMatchObject({ secondsLeft: 2 * frost.seconds - 2, fraction: 1 });
    timers.update(2 * frost.seconds - 2.1);
    expect(timers.isActive('frost')).toBe(true);
    timers.update(0.2);
    expect(timers.list()).toEqual([]);
  });
});

describe('Modus Arcade', () => {
  it('Gold verdoppelt die Punkte, aber nur so lange und nicht den Bombenabzug', () => {
    const mode = start();
    collect(mode, 'gold');
    expect(mode.result()).toMatchObject({ score: 0, fruits: 0, powerups: ['gold'] });
    for (let i = 0; i < 6; i++) cut(mode, fruit());
    expect(mode.result()).toMatchObject({ score: 12, fruits: 6 });
    cut(mode, createBomb(still));
    expect(mode.result().score).toBe(12 - TIMED.bombPenalty);
    run(mode, gold.seconds);
    cut(mode, fruit());
    expect(mode.result().score).toBe(12 - TIMED.bombPenalty + 1);
  });

  it('Frost bremst die Physik, nicht die Uhr, und zählt die Früchte', () => {
    const mode = start();
    collect(mode, 'frost');
    cut(mode, fruit());
    const flying = createFruit({ type: apple, x: 0.5, y: 0.2, vx: 0.1, gravity: 0 });
    mode.field.add(flying);
    run(mode, 1);
    expect(flying.x).toBeCloseTo(0.5 + 0.1 * frost.timeScale);
    expect(mode.getTimeLeft()).toBeCloseTo(TIMED.seconds - 1);
    run(mode, frost.seconds);
    cut(mode, fruit());
    expect(mode.result().frostFruits).toBe(1);
  });

  it('Gold und Frost wirken gleichzeitig, Banner für beide', () => {
    const mode = start();
    collect(mode, 'gold');
    collect(mode, 'frost');
    cut(mode, fruit());
    expect(active(mode)).toEqual(['frost', 'gold']);
    expect(mode.result()).toMatchObject({ score: 2, frostFruits: 1 });
    expect(mode.field.effects.getBanners().map((b) => b.text)).toEqual(['GOLD!', 'FROST!']);
  });

  it('Wirbel räumt Bomben weg, ohne Punkte abzuziehen', () => {
    const mode = start();
    cut(mode, fruit());
    mode.field.add(createBomb({ ...still, y: 0.2 }));
    collect(mode, 'wirbel');
    run(mode, 0.1);
    expect(mode.field.getFruits()).toHaveLength(0);
    expect(mode.result().score).toBe(1);
    run(mode, wirbel.seconds);
    expect(active(mode)).toEqual([]);
  });

  it('verpasstes Power-up macht nichts, am Zeitende ist alles aus', () => {
    const mode = start();
    mode.field.add(createPowerup(POWERUP_TYPES[0], { ...still, y: 1.2 }));
    run(mode, TIMED.seconds - 1);
    expect(mode.field.effects.getCrosses()).toHaveLength(0);
    collect(mode, 'gold');
    run(mode, 1);
    expect(active(mode)).toEqual([]);
    expect(mode.result()).toMatchObject({ mode: 'arcade', durationMs: TIMED.seconds * 1000 });
  });
});

describe('Arcade-Würfe', () => {
  const seeded = () => {
    let seed = 7;
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  };

  it('wirft alle 8–12 Sekunden ein Power-up, jede Sorte reihum', () => {
    const spawner = createArcadeSpawner({ timers: createPowerupTimers(), random: seeded() });
    const thrown = [];
    for (let i = 0; i < 60 * 120; i++) {
      for (const body of spawner.update(1 / 120, 1.5)) {
        if (body.isPowerup) thrown.push({ id: body.type.id, time: (i + 1) / 120 });
      }
    }
    expect(new Set(thrown.slice(0, 3).map((t) => t.id)).size).toBe(3);
    thrown.forEach((t, i) => {
      const gap = t.time - (thrown[i - 1]?.time ?? 0);
      expect(gap).toBeGreaterThan(interval[0] - 0.02);
      expect(gap).toBeLessThan(interval[1] + 0.02);
    });
  });

  it('wirft bei Wirbel viele Früchte von beiden Seiten und keine Bomben', () => {
    const timers = createPowerupTimers();
    const spawner = createArcadeSpawner({ timers, random: seeded() });
    timers.activate('wirbel');
    const thrown = [];
    for (let i = 0; i < wirbel.seconds * 120; i++) thrown.push(...spawner.update(1 / 120, 1.5));
    expect(thrown.length).toBeGreaterThan(20);
    expect(thrown.some((b) => b.isBomb)).toBe(false);
    expect(thrown.some((b) => b.x < 0 && b.vx > 0)).toBe(true);
    expect(thrown.some((b) => b.x > 1.5 && b.vx < 0)).toBe(true);
  });
});
