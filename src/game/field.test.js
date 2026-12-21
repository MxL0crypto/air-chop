import { describe, it, expect, vi } from 'vitest';
import { createField } from './field.js';
import { createSpawner } from './spawner.js';
import { createParticles } from './particles.js';
import { createFruit, createHalves, segmentHitsFruit, stepBody } from './entities/fruit.js';
import { FRUIT_TYPES } from './fruitTypes.js';
import { BOMB, PARTICLES, SPAWN } from '../config.js';

const type = (id) => FRUIT_TYPES.find((t) => t.id === id);
const noSpawner = { update: () => [] };
const HEIGHT = 800;
// Waagerechter Wisch (in Pixeln) durch die Höhe y (in Bildschirmhöhen).
const swipe = (y) => ({ from: { x: 0, y: y * HEIGHT }, to: { x: 1000, y: y * HEIGHT }, cutId: 1, speed: 2 });

describe('Früchte', () => {
  it('hat die 10 Sorten aus dem Konzept', () => {
    expect(FRUIT_TYPES).toHaveLength(10);
  });

  it('trifft ovale Früchte nur innerhalb ihrer gedrehten Form', () => {
    const banana = createFruit({ type: type('banane'), x: 0.5, y: 0.5 });
    const line = [{ x: 0, y: 0.42 }, { x: 1, y: 0.42 }]; // 0,08 über der Mitte
    expect(segmentHitsFruit(...line, banana)).toBe(false);
    banana.angle = Math.PI / 2; // hochkant: reicht jetzt so weit
    expect(segmentHitsFruit(...line, banana)).toBe(true);
  });

  it('Hälften fliegen auseinander und in Wischrichtung', () => {
    const [left, right] = createHalves(createFruit({ type: type('apfel'), x: 0.5, y: 0.5 }), { x: 0, y: -1 });
    expect(left.vx).toBeLessThan(0);
    expect(right.vx).toBeGreaterThan(0);
    expect(left.vy).toBeLessThan(0);
  });

  it('schneidet jede Frucht nur einmal und meldet Verpasste', () => {
    const onCut = vi.fn();
    const onMissed = vi.fn();
    const field = createField({ onCut, onMissed, spawner: noSpawner });
    field.add(createFruit({ type: type('apfel'), x: 0.5, y: 0.5 }));
    field.cut([swipe(0.5), swipe(0.5)], HEIGHT);
    expect(onCut).toHaveBeenCalledTimes(1);
    expect(field.getHalves()).toHaveLength(2);
    field.add(createFruit({ type: type('kirsche'), x: 0.5, y: 0.9 }));
    for (let i = 0; i < 600; i++) field.step(1 / 120);
    expect(onMissed).toHaveBeenCalledTimes(1);
    expect(field.getFruits()).toHaveLength(0);
    expect(field.getHalves()).toHaveLength(0);
  });

  it('wirft nie über den oberen Rand und kommt in der Höhe 60–90 % an', () => {
    for (const roll of [0, 0.5, 0.999]) {
      const spawner = createSpawner({ random: () => roll });
      const [fruit] = spawner.update(SPAWN.firstDelay, 1.5);
      const radius = Math.max(fruit.type.width, fruit.type.height) / 2;
      let top = fruit.y;
      while (fruit.vy < 0) {
        stepBody(fruit, 1 / 120);
        top = Math.min(top, fruit.y);
      }
      expect(top - radius).toBeGreaterThan(-0.01);
      expect(1 - top).toBeGreaterThan(SPAWN.apexHeight[0] - 0.02);
    }
  });

  it('wirft mit der Zeit mehr Früchte', () => {
    const count = (skip) => {
      const spawner = createSpawner({ random: () => 0.999 });
      for (let t = 0; t < skip; t += 0.5) spawner.update(0.5, 1.5);
      let sum = 0;
      for (let i = 0; i < 1200; i++) sum += spawner.update(1 / 120, 1.5).length;
      return sum;
    };
    expect(count(SPAWN.rampSeconds)).toBeGreaterThan(count(0) * 2);
  });

  it('mischt Bomben nur ein, wenn verlangt, anfangs nie einzeln, später öfter', () => {
    const bombs = (options, skip = 0) => {
      let seed = 1;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const spawner = createSpawner({ random, ...options });
      for (let t = 0; t < skip; t += 0.5) spawner.update(0.5, 1.5);
      let sum = 0;
      for (let i = 0; i < 3600; i++) sum += spawner.update(1 / 120, 1.5).filter((o) => o.isBomb).length;
      return sum;
    };
    expect(bombs({})).toBe(0);
    expect(bombs({ bombs: BOMB }, SPAWN.rampSeconds)).toBeGreaterThan(bombs({ bombs: BOMB }));
    const first = createSpawner({ bombs: BOMB, random: () => 0 }).update(SPAWN.firstDelay, 1.5);
    expect(first.map((o) => Boolean(o.isBomb))).toEqual([false]);
  });

  it('begrenzt die Partikel und räumt sie wieder weg', () => {
    const particles = createParticles();
    for (let i = 0; i < 20; i++) particles.splash(0.5, 0.5, '#fff');
    expect(particles.count()).toBe(PARTICLES.max);
    particles.step(PARTICLES.stainSeconds + 0.1);
    expect(particles.count()).toBe(0);
  });
});
