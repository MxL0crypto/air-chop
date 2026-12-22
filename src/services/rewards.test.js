import { describe, it, expect, vi } from 'vitest';
import { createRewards } from './rewards.js';
import { createStorage } from './storage.js';
import { SKIN_POINTS } from '../config.js';

const round = (extra) => ({ mode: 'classic', score: 0, fruits: 0, bombHits: 0, durationMs: 1000, ...extra });

describe('rewards', () => {
  it('meldet einen Erfolg während der Runde genau einmal', () => {
    const onUnlock = vi.fn();
    const rewards = createRewards(createStorage(null), onUnlock);
    rewards.start();
    rewards.check(round({ fruits: 1, score: 1 }));
    rewards.check(round({ fruits: 1, score: 1, durationMs: 2000 }));
    expect(onUnlock).toHaveBeenCalledTimes(1);
    expect(onUnlock.mock.calls[0][0].id).toBe('erster-schnitt');
  });

  it('speichert am Rundenende und meldet neue Klingen', () => {
    const storage = createStorage(null);
    const rewards = createRewards(storage);
    rewards.start();
    const result = rewards.finish(round({ fruits: 10, score: SKIN_POINTS.fire }));
    expect(result.isRecord).toBe(true);
    expect(result.rewards.some(({ kind, id }) => kind === 'skin' && id === 'fire')).toBe(true);
    expect(storage.get().totalFruits).toBe(10);
  });
});
