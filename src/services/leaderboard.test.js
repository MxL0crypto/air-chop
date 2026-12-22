import { describe, expect, it, vi } from 'vitest';
import { createLeaderboard, weekStart } from './leaderboard.js';
import { checkName } from './names.js';

describe('checkName', () => {
  it('erlaubt Umlaute, Zahlen, _ und - und kürzt Ränder', () => {
    expect(checkName('  Jürgen_7-ß ')).toEqual({ name: 'Jürgen_7-ß', problem: null });
    for (const name of ['Klasse', 'Essex', 'Marsch', 'Max']) expect(checkName(name).problem).toBe(null);
  });
  it('lehnt falsche Länge und Zeichen ab', () => {
    for (const name of ['', 'a', ' a ', 'x'.repeat(17), '<b>', 'a!b']) expect(checkName(name).problem).toBe('format');
  });
  it('lehnt Schimpfwörter ab, auch getarnt', () => {
    for (const name of ['Arsch', 'du arsch', 'F1CK', 'f u c k', 'Wichser99']) {
      expect(checkName(name).problem).toBe('blocked');
    }
  });
});

describe('Bestenliste', () => {
  it('Woche beginnt am Montag, auch am Sonntag', () => {
    expect(weekStart(new Date(2026, 11, 27, 23))).toEqual(new Date(2026, 11, 21));
    expect(weekStart(new Date(2026, 11, 21, 0))).toEqual(new Date(2026, 11, 21));
  });
  it('ohne Zugangsdaten gibt es einen Fehler statt eines Absturzes', async () => {
    await expect(createLeaderboard({ url: '', key: '' }).top('classic', 'all')).rejects.toThrow();
    await expect(createLeaderboard({ url: 'kaputt', key: 'x' }).top('classic', 'all')).rejects.toThrow();
  });
  it('speichert mit Mindestdauer und meldet Datenbankfehler', async () => {
    const insert = vi.fn(() => ({ abortSignal: async () => ({ error: { message: 'nein' } }) }));
    const board = createLeaderboard({ client: { from: () => ({ insert }) } });
    await expect(board.save({ mode: 'classic', name: 'Max', score: 3, durationMs: 12.4 })).rejects.toThrow('nein');
    expect(insert.mock.calls[0][0]).toMatchObject({ mode: 'classic', name: 'Max', score: 3, duration_ms: 1000 });
  });
});
