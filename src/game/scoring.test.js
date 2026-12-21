import { describe, it, expect } from 'vitest';
import { createScore, recordRound } from './scoring.js';
import { FRUIT_TYPES } from './fruitTypes.js';
import { createStorage } from '../services/storage.js';

const type = (id) => FRUIT_TYPES.find((t) => t.id === id);

function memory() {
  const items = new Map();
  return { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) };
}

describe('Punkte', () => {
  it('gibt je Sorte die Punkte aus der Tabelle', () => {
    const score = createScore();
    for (const id of ['apfel', 'ananas', 'erdbeere', 'kirsche']) score.addFruit(type(id));
    expect(score.getPoints()).toBe(1 + 2 + 2 + 3);
    expect(score.getFruits()).toBe(4);
  });

  it('speichert Rekord und Gesamtzähler, auch über einen Neustart', () => {
    const backend = memory();
    const storage = createStorage(backend);
    expect(recordRound(storage, { mode: 'classic', score: 10, fruits: 8 })).toEqual({ highscore: 10, isRecord: true });
    expect(recordRound(storage, { mode: 'classic', score: 10, fruits: 5 })).toEqual({ highscore: 10, isRecord: false });
    expect(recordRound(storage, { mode: 'classic', score: 4, fruits: 4 })).toEqual({ highscore: 10, isRecord: false });
    const saved = createStorage(backend).get();
    expect(saved.highscores).toEqual({ classic: 10, timed: 0, arcade: 0 });
    expect(saved.totalPoints).toBe(24);
    expect(saved.totalFruits).toBe(17);
  });

  it('erfindet bei 0 Punkten keinen Rekord', () => {
    const storage = createStorage(memory());
    expect(recordRound(storage, { mode: 'classic', score: 0, fruits: 0 })).toEqual({ highscore: 0, isRecord: false });
  });
});
