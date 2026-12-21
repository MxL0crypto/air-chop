import { describe, it, expect } from 'vitest';
import { GAME_VERSION } from './config.js';

// Erster kleiner Test: prüft, dass die Versionsnummer die Form "1.2.3" hat.
describe('config', () => {
  it('hat eine gültige Versionsnummer', () => {
    expect(GAME_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
