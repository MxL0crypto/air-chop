import { describe, it, expect } from 'vitest';
import { createClassicMode } from './classic.js';
import { createFruit } from '../entities/fruit.js';
import { createBomb } from '../entities/bomb.js';
import { FRUIT_TYPES } from '../fruitTypes.js';
import { CLASSIC } from '../../config.js';

const apple = FRUIT_TYPES.find((type) => type.id === 'apfel');
const HEIGHT = 800;
const SWIPE = { from: { x: 0, y: 0.5 * HEIGHT }, to: { x: 1000, y: 0.5 * HEIGHT }, cutId: 1, speed: 1 }; // scharf, aber zu langsam für "kritisch" (Zufall)
const noSpawner = { update: () => [] };

function start() {
  const mode = createClassicMode({ spawner: noSpawner });
  mode.start();
  return mode;
}
const fruit = (y = 0.5) => createFruit({ type: apple, x: 0.5, y });
const bomb = (y = 0.5) => createBomb({ x: 0.5, y, vx: 0, vy: 0, gravity: 1.1, spin: 0 });

function run(mode, seconds) {
  for (let i = 0; i < Math.round(seconds * 120); i++) mode.update(1 / 120, 1 / 120);
}

describe('Modus Klassisch', () => {
  it('zählt Punkte für geschnittene Früchte, ohne Leben zu kosten', () => {
    const mode = start();
    mode.field.add(fruit());
    mode.field.cut([SWIPE], HEIGHT);
    expect(mode.result()).toMatchObject({ score: 1, fruits: 1 });
    expect(mode.getLives()).toBe(3);
  });

  it('verpasste Frucht kostet ein Leben und zeigt ein X, verpasste Bombe nichts', () => {
    const mode = start();
    mode.field.add(bomb(0.9));
    run(mode, 1);
    expect(mode.field.getFruits()).toHaveLength(0);
    expect(mode.getLives()).toBe(3);
    mode.field.add(fruit(1.1));
    run(mode, 0.2);
    expect(mode.getLives()).toBe(2);
    expect(mode.field.effects.getCrosses()).toHaveLength(1);
  });

  it('getroffene Bombe: ein Leben weg, Blitz, Splitter, keine Punkte', () => {
    const mode = start();
    mode.field.add(bomb());
    mode.field.cut([SWIPE, SWIPE], HEIGHT);
    expect(mode.getLives()).toBe(2);
    expect(mode.field.effects.isFlashing()).toBe(true);
    expect(mode.field.getFruits()).toHaveLength(0);
    expect(mode.field.getHalves()).toHaveLength(0);
    expect(mode.result()).toMatchObject({ score: 0, fruits: 0 });
  });

  it('nach dem letzten Leben: erst 1 Sekunde Pause, nichts zählt mehr', () => {
    const mode = start();
    for (let i = 0; i < 3; i++) mode.field.add(bomb());
    mode.field.add(fruit()); // liegt hinter der dritten Bombe im selben Wisch
    mode.field.cut([SWIPE], HEIGHT);
    expect(mode.getLives()).toBe(0);
    expect(mode.result().score).toBe(0);
    expect(mode.isOver()).toBe(false);
    const duration = mode.result().durationMs;
    run(mode, CLASSIC.endDelaySeconds - 0.1);
    expect(mode.isOver()).toBe(false);
    run(mode, 0.2);
    expect(mode.isOver()).toBe(true);
    expect(mode.result().durationMs).toBe(duration);
  });
});
