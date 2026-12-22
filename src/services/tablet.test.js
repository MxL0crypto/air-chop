import { describe, it, expect, vi } from 'vitest';
import { createWakeLock, isAppMode } from './tablet.js';

const tick = () => new Promise((resolve) => setTimeout(resolve));

describe('App-Modus', () => {
  const win = (standalone, matches) => ({ navigator: { standalone }, matchMedia: () => ({ matches }) });

  it('erkennt Browser, iPad-App und Android-App', () => {
    expect(isAppMode(win(false, false))).toBe(false);
    expect(isAppMode(win(true, false))).toBe(true);
    expect(isAppMode(win(undefined, true))).toBe(true);
  });
});

describe('Bildschirm wach halten', () => {
  it('holt die Sperre neu, wenn man zurückkommt, und gibt sie frei', async () => {
    const locks = [];
    const nav = {
      wakeLock: {
        request: vi.fn(async () => {
          const lock = new EventTarget();
          lock.release = vi.fn(async () => {});
          locks.push(lock);
          return lock;
        }),
      },
    };
    const doc = Object.assign(new EventTarget(), { hidden: false });
    const wakeLock = createWakeLock(nav, doc);

    wakeLock.set(true);
    await tick();
    locks[0].dispatchEvent(new Event('release')); // Browser gibt frei (App im Hintergrund)
    doc.dispatchEvent(new Event('visibilitychange'));
    await tick();
    expect(locks).toHaveLength(2);

    wakeLock.set(false);
    expect(locks[1].release).toHaveBeenCalled();
  });

  it('läuft ohne Unterstützung einfach weiter', () => {
    const wakeLock = createWakeLock({}, Object.assign(new EventTarget(), { hidden: false }));
    expect(() => wakeLock.set(true)).not.toThrow();
  });
});
