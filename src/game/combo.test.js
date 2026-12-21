import { describe, it, expect } from 'vitest';
import { createScore, recordRound } from './scoring.js';
import { createClassicMode } from './modes/classic.js';
import { createTimedMode } from './modes/timed.js';
import { createArcadeMode } from './modes/arcade.js';
import { createFruit } from './entities/fruit.js';
import { createBomb } from './entities/bomb.js';
import { createPowerup, POWERUP_TYPES } from './entities/powerup.js';
import { FRUIT_TYPES } from './fruitTypes.js';
import { createStorage } from '../services/storage.js';
import { EFFECTS, SCORING, TIMED } from '../config.js';

const apple = FRUIT_TYPES.find((type) => type.id === 'apfel');
const HEIGHT = 800;
const noSpawner = { update: () => [] };
const still = { x: 0.5, y: 0.5, vx: 0, vy: 0, gravity: 1.1, spin: 0 };
const SLOW = SCORING.criticalSpeed - 0.1;
const FAST = SCORING.criticalSpeed;

const swipe = (cutId, speed = SLOW) => ({ from: { x: 0, y: 400 }, to: { x: 1000, y: 400 }, cutId, speed });
const fruit = () => createFruit({ type: apple, x: 0.5, y: 0.5 });

/** Eine Frucht hinlegen und im laufenden Schnitt cutId treffen. */
function hit(mode, cutId = 1, speed = SLOW, body = fruit()) {
  mode.field.add(body);
  mode.field.cut([swipe(cutId, speed)], HEIGHT, cutId);
}
/** Klinge wird stumpf. */
const release = (mode) => mode.field.cut([], HEIGHT, null);
const texts = (mode) => mode.field.effects.getLabels().map((label) => label.text);

// Standard: nie kritisch. Mit () => 0 gewinnt jeder Wurf, dann entscheidet nur das Tempo.
function start(create = createTimedMode, random = () => 0.99) {
  const mode = create({ spawner: noSpawner, random });
  mode.start();
  return mode;
}

describe('Combo', () => {
  it('gibt ab 3 Früchten in einem Schnitt Bonus = Anzahl, erst wenn er endet', () => {
    for (const create of [createClassicMode, createTimedMode, createArcadeMode]) {
      const mode = start(create);
      for (let i = 0; i < 3; i++) hit(mode);
      expect(mode.result().score).toBe(3);
      release(mode);
      release(mode);
      expect(mode.result()).toMatchObject({ score: 6, maxCombo: 3 });
      expect(texts(mode)).toContain('3er-Combo! +3');
    }
  });

  it('zählt 2 Früchte, Bomben und Power-ups nicht mit', () => {
    const mode = start(createArcadeMode);
    hit(mode);
    hit(mode);
    hit(mode, 1, SLOW, createBomb(still));
    hit(mode, 1, SLOW, createPowerup(POWERUP_TYPES[0], still));
    release(mode);
    expect(mode.result()).toMatchObject({ maxCombo: 0, fruits: 2 });
  });

  it('trennt Schnitte nach ihrer Nummer und merkt sich die größte Combo', () => {
    const mode = start();
    for (let i = 0; i < 5; i++) hit(mode, 1);
    for (let i = 0; i < 3; i++) hit(mode, 2); // neuer Schnitt ohne Pause dazwischen
    release(mode);
    expect(mode.result()).toMatchObject({ score: 8 + 5 + 3, maxCombo: 5 });
  });

  it('Gold verdoppelt auch den Bonus', () => {
    const mode = start(createArcadeMode);
    hit(mode, 1, SLOW, createPowerup(POWERUP_TYPES[1], still));
    for (let i = 0; i < 3; i++) hit(mode, 2);
    release(mode);
    expect(mode.result().score).toBe(6 + 6);
    expect(texts(mode)).toEqual(['+2', '+2', '+2', '3er-Combo! +6']);
  });

  it('wird am Rundenende gutgeschrieben, auch wenn der Schnitt noch läuft', () => {
    const mode = start();
    for (let i = 0; i < 3; i++) hit(mode);
    for (let i = 0; i < TIMED.seconds * 120; i++) mode.update(1 / 120, 1 / 120);
    expect(mode.result().score).toBe(6);
  });
});

describe('Kritische Treffer', () => {
  it('gibt es nur über der Geschwindigkeitsschwelle', () => {
    const mode = start(createTimedMode, () => 0);
    hit(mode, 1, SLOW);
    expect(mode.result()).toMatchObject({ score: 1, criticals: 0 });
    hit(mode, 2, FAST);
    expect(mode.result()).toMatchObject({ score: 2 + SCORING.criticalBonus, criticals: 1 });
    expect(texts(mode)).toContain('KRITISCH! +10');
  });

  it('braucht auch Glück: 8 %', () => {
    const roll = (value) => createScore({ random: () => value }).addFruit(apple, { speed: FAST }).critical;
    expect(roll(SCORING.criticalChance - 0.001)).toBe(SCORING.criticalBonus);
    expect(roll(SCORING.criticalChance)).toBe(0);
  });

  it('friert das Spielfeld kurz ein', () => {
    const mode = start(createTimedMode, () => 0);
    const flying = createFruit({ type: apple, x: 0.5, y: 0.1, vx: 0.1, gravity: 0 });
    hit(mode, 1, FAST);
    mode.field.add(flying);
    mode.field.step(EFFECTS.freezeSeconds);
    expect(flying.x).toBe(0.5);
    mode.field.step(0.1);
    expect(flying.x).toBeGreaterThan(0.5);
  });

  it('werden über die Runden zusammengezählt', () => {
    const items = new Map();
    const storage = createStorage({ getItem: (k) => items.get(k) ?? null, setItem: (k, v) => items.set(k, v) });
    recordRound(storage, { mode: 'timed', score: 11, fruits: 1, criticals: 1 });
    recordRound(storage, { mode: 'classic', score: 22, fruits: 2, criticals: 2 });
    expect(storage.get().criticalHits).toBe(3);
  });
});
