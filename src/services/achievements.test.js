import { describe, it, expect } from 'vitest';
import { ACHIEVEMENTS, MASTER_ID, achievementProgress, checkAchievements } from './achievements.js';
import { createRewards } from './rewards.js';
import { activeSkin, colorAt, SKINS } from './skins.js';
import { createStorage } from './storage.js';

const byId = (id) => ACHIEVEMENTS.find((a) => a.id === id);
const fresh = (change = () => {}) => {
  const storage = createStorage(null);
  storage.update(change);
  return storage;
};
const ids = (list) => list.map(({ id }) => id);

// Je Erfolg: eine Runde, die genau reicht, und eine, die knapp nicht reicht.
const CASES = [
  ['erster-schnitt', { fruits: 1 }, { fruits: 0 }],
  ['obstsalat', { fruits: 100 }, { fruits: 99 }],
  ['gemuesehaendler', { fruits: 1000 }, { fruits: 999 }],
  ['dreierpack', { maxCombo: 3 }, { maxCombo: 2 }],
  ['combo-koenig', { maxCombo: 5 }, { maxCombo: 4 }],
  ['kritiker', { criticals: 10 }, { criticals: 9 }],
  ['bombenentschaerfer', { mode: 'classic', score: 100, bombHits: 0 }, { mode: 'classic', score: 100, bombHits: 1 }],
  ['ueberlebenskuenstler', { mode: 'classic', score: 200 }, { mode: 'timed', score: 200 }],
  ['gegen-die-uhr', { mode: 'timed', score: 150 }, { mode: 'timed', score: 149 }],
  ['power-spieler', { powerups: ['frost', 'gold', 'wirbel'] }, { powerups: ['frost', 'gold'] }],
  ['eiskalt', { frostFruits: 5 }, { frostFruits: 4 }],
];

describe('Erfolge', () => {
  it('sind 12, mit Name und Beschreibung', () => {
    expect(ACHIEVEMENTS).toHaveLength(12);
    expect(ACHIEVEMENTS.every((a) => a.name && a.description && a.goal > 0)).toBe(true);
    expect(CASES.map(([id]) => id)).toEqual(ids(ACHIEVEMENTS).filter((id) => id !== MASTER_ID));
  });

  it.each(CASES)('%s: reicht genau und knapp nicht', (id, enough, tooLittle) => {
    expect(ids(checkAchievements(fresh(), tooLittle, { ended: true }))).not.toContain(id);
    const storage = fresh();
    expect(ids(checkAchievements(storage, enough, { ended: true }))).toContain(id);
    expect(storage.get().achievements).toContain(id);
    expect(ids(checkAchievements(storage, enough, { ended: true }))).not.toContain(id); // nur einmal
  });

  it('zählt Gesamtwerte über Runden hinweg', () => {
    const storage = fresh((d) => Object.assign(d, { totalFruits: 99, criticalHits: 9 }));
    expect(ids(checkAchievements(storage, { fruits: 1, criticals: 1 }))).toEqual(['erster-schnitt', 'obstsalat', 'kritiker']);
  });

  it('prüft Bombenentschärfer und Gegen die Uhr erst am Rundenende', () => {
    expect(checkAchievements(fresh(), { mode: 'classic', score: 100 })).toEqual([]);
    expect(checkAchievements(fresh(), { mode: 'timed', score: 150 })).toEqual([]);
  });

  it('gibt Meisterkoch automatisch, wenn alle anderen geschafft sind', () => {
    const others = CASES.map(([id]) => id);
    const storage = fresh((d) => (d.achievements = others.slice(1)));
    expect(ids(checkAchievements(storage, { fruits: 1 }))).toEqual(['erster-schnitt', MASTER_ID]);
  });

  it('merkt sich den besten Stand für die Anzeige', () => {
    const storage = fresh();
    checkAchievements(storage, { frostFruits: 3 }, { ended: true });
    checkAchievements(storage, { frostFruits: 1 }, { ended: true });
    expect(achievementProgress(storage.get(), byId('eiskalt'))).toBe(3);
  });
});

describe('Belohnungen und Skins', () => {
  it('meldet neue Klingen am Rundenende und zählt Früchte nicht doppelt', () => {
    const storage = fresh((d) => Object.assign(d, { totalPoints: 490, totalFruits: 40 }));
    const shown = [];
    const rewards = createRewards(storage, (reward) => shown.push(reward.id));
    rewards.start();
    rewards.check({ mode: 'classic', score: 5, fruits: 5 });
    const summary = rewards.finish({ mode: 'classic', score: 20, fruits: 20 });
    expect(shown).toEqual(['erster-schnitt', 'fire']);
    expect(summary.rewards.map(({ id }) => id)).toEqual(shown);
    expect(summary.isRecord).toBe(true);
    expect(storage.get().totalFruits).toBe(60);
  });

  it('gibt Gold nur für Meisterkoch und sonst Klassik', () => {
    const data = (change) => fresh(change).get();
    expect(activeSkin(data((d) => Object.assign(d, { skin: 'gold', totalPoints: 1e6 }))).id).toBe('classic');
    expect(activeSkin(data((d) => Object.assign(d, { skin: 'gold', achievements: [MASTER_ID] }))).id).toBe('gold');
    expect(activeSkin(data((d) => Object.assign(d, { skin: 'ice', totalPoints: 3000 }))).id).toBe('ice');
    expect(SKINS).toHaveLength(6);
  });

  it('mischt den Regenbogen zwischen den Stopps', () => {
    expect(colorAt(['#000000', '#FFFFFF'], 0.5)).toBe('rgb(128, 128, 128)');
    expect(colorAt('#123456', 0.5)).toBe('#123456');
  });
});
