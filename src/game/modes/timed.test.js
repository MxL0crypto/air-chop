import { describe, it, expect } from 'vitest';
import { createTimedMode } from './timed.js';
import { createFruit } from '../entities/fruit.js';
import { createBomb } from '../entities/bomb.js';
import { FRUIT_TYPES } from '../fruitTypes.js';
import { TIMED } from '../../config.js';

const melon = FRUIT_TYPES.find((type) => type.id === 'wassermelone');
const HEIGHT = 800;
const SWIPE = { from: { x: 0, y: 0.5 * HEIGHT }, to: { x: 1000, y: 0.5 * HEIGHT }, cutId: 1, speed: 1 }; // scharf, aber zu langsam für "kritisch" (Zufall)
const noSpawner = { update: () => [] };

function start(spawner = noSpawner) {
  const mode = createTimedMode({ spawner });
  mode.start();
  return mode;
}
const fruit = (y = 0.5) => createFruit({ type: melon, x: 0.5, y });
const bomb = () => createBomb({ x: 0.5, y: 0.5, vx: 0, vy: 0, gravity: 1.1, spin: 0 });
const cut = (mode, body) => {
  mode.field.add(body);
  mode.field.cut([SWIPE], HEIGHT);
};

function run(mode, seconds) {
  for (let i = 0; i < Math.round(seconds * 120); i++) mode.update(1 / 120, 1 / 120);
}

describe('Zeitmodus', () => {
  it('Bombe zieht Punkte ab, zeigt den Abzug, Blitz inklusive', () => {
    const mode = start();
    for (let i = 0; i < 12; i++) cut(mode, fruit());
    const before = mode.result().score;
    cut(mode, bomb());
    expect(mode.result().score).toBe(before - TIMED.bombPenalty);
    expect(mode.result().fruits).toBe(12);
    expect(mode.field.effects.getLabels().at(-1)).toMatchObject({ text: '-10' });
    expect(mode.field.effects.isFlashing()).toBe(true);
  });

  it('nie unter 0', () => {
    const mode = start();
    cut(mode, fruit());
    cut(mode, bomb());
    expect(mode.result().score).toBe(0);
    cut(mode, bomb());
    expect(mode.result().score).toBe(0);
  });

  it('nach 60 Sekunden: keine Würfe mehr, Rest fällt runter und zählt nicht', () => {
    let thrown = 0;
    const mode = start({ update: () => (thrown++, []) });
    run(mode, TIMED.seconds - 0.1);
    expect(mode.getTimeLeft()).toBeGreaterThan(0);
    run(mode, 0.1);
    expect(mode.getTimeLeft()).toBe(0);
    const throwsAtEnd = thrown;
    cut(mode, fruit()); // bleibt liegen: wird nicht mehr geschnitten
    cut(mode, bomb());
    expect(mode.result()).toMatchObject({ score: 0, fruits: 0, durationMs: TIMED.seconds * 1000 });
    expect(mode.field.getFruits()).toHaveLength(2);
    expect(mode.isOver()).toBe(false);
    run(mode, 3);
    expect(thrown).toBe(throwsAtEnd);
    expect(mode.field.getFruits()).toHaveLength(0);
    expect(mode.isOver()).toBe(true);
  });
});
