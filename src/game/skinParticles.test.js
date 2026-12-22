import { describe, it, expect } from 'vitest';
import { createSkinParticles } from './skinParticles.js';
import { SKINS } from '../services/skins.js';

const fire = SKINS.find((skin) => skin.id === 'fire');
const line = (length) => [{ from: { x: 0, y: 0 }, to: { x: length, y: 0 } }];
const ctx = { save() {}, restore() {}, drawImage() {} };

describe('Klingen-Partikel', () => {
  it('entstehen alle 40 Pixel, die Reststrecke bleibt erhalten', () => {
    const particles = createSkinParticles({ still: () => false });
    particles.emit(line(30), fire, 1, 0);
    expect(particles.count()).toBe(0);
    particles.emit(line(250), fire, 1, 0);
    expect(particles.count()).toBe(7);
  });

  it('halten die Grenze ein und verschwinden nach ihrer Lebensdauer', () => {
    const particles = createSkinParticles({ still: () => false });
    particles.emit(line(400), fire, 1, 0);
    particles.draw(ctx, 10, 3);
    expect(particles.count()).toBe(3);
    particles.draw(ctx, 10, -5);
    expect(particles.count()).toBe(0);
    particles.emit(line(400), fire, 1, 0);
    particles.draw(ctx, fire.particles.lifeMs, 150);
    expect(particles.count()).toBe(0);
  });

  it('entstehen nicht bei Klassik und bei reduzierter Bewegung', () => {
    const calm = createSkinParticles({ still: () => true });
    calm.emit(line(400), fire, 1, 0);
    const classic = createSkinParticles({ still: () => false });
    classic.emit(line(400), SKINS[0], 1, 0);
    expect(calm.count() + classic.count()).toBe(0);
  });
});
