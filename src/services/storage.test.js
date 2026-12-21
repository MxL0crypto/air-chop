import { describe, it, expect, vi } from 'vitest';
import { createStorage, defaultData, STORAGE_KEY } from './storage.js';

// Ersatz für localStorage im Test.
function fakeBackend(initial) {
  const map = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]]);
  return { map, getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) };
}

describe('storage', () => {
  it('liefert Standardwerte, wenn noch nichts gespeichert ist', () => {
    expect(createStorage(fakeBackend()).get()).toEqual(defaultData());
  });

  it('speichert und liest wieder', () => {
    const backend = fakeBackend();
    createStorage(backend).update((d) => {
      d.nickname = 'Max';
      d.highscores.classic = 42;
      d.settings.showCamera = false;
    });
    const data = createStorage(backend).get();
    expect(data.nickname).toBe('Max');
    expect(data.highscores).toEqual({ classic: 42, timed: 0, arcade: 0 });
    expect(data.settings.showCamera).toBe(false);
    expect(JSON.parse(backend.map.get(STORAGE_KEY)).version).toBe(1);
  });

  it.each(['{kaputt', 'null', '42', '"text"', '[]'])('übersteht kaputte Daten: %s', (raw) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(createStorage(fakeBackend(raw)).get()).toEqual(defaultData());
    vi.restoreAllMocks();
  });

  it('ersetzt nur die falschen Felder durch Standardwerte', () => {
    const raw = JSON.stringify({
      nickname: 'Ein viel zu langer Spitzname',
      highscores: { classic: -5, timed: 'viel', arcade: 7 },
      totalFruits: 12,
      achievements: ['a', 3, 'a'],
      settings: null,
    });
    const data = createStorage(fakeBackend(raw)).get();
    expect(data.nickname).toHaveLength(16);
    expect(data.highscores).toEqual({ classic: 0, timed: 0, arcade: 7 });
    expect(data.totalFruits).toBe(12);
    expect(data.achievements).toEqual(['a']);
    expect(data.settings.showCamera).toBe(true);
  });

  it('stürzt nicht ab, wenn Speichern verboten oder voll ist', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const backend = {
      getItem: () => {
        throw new Error('gesperrt');
      },
      setItem: () => {
        throw new Error('voll');
      },
    };
    const storage = createStorage(backend);
    expect(storage.update((d) => (d.totalPoints = 3))).toBe(false);
    expect(storage.get().totalPoints).toBe(3); // im Speicher bleibt es erhalten
    expect(createStorage(null).save(defaultData())).toBe(false);
    vi.restoreAllMocks();
  });
});
