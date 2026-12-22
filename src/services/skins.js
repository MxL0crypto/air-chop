// =============================================================================
// Die 6 Klingen-Skins (Werte aus DESIGN.md, Abschnitt "Klingen-Skins")
// glow: eine Farbe oder mehrere Stopps vom Spurende bis zur Fingerspitze.
// particles: sprite aus assets/sprites/klinge/, Größen der Reihe nach,
//            Lebensdauer in ms, rise = so weit steigt es (negativ: es sinkt).
// =============================================================================

import { SKIN_POINTS } from '../config.js';
import { MASTER_ID } from './achievements.js';

export const SKINS = [
  { id: 'classic', name: 'Klassik', file: 'klassik', core: '#FFFFFF', glow: '#6FE9FF' },
  {
    id: 'fire', name: 'Feuer', file: 'feuer', points: SKIN_POINTS.fire, core: '#FFD23F', glow: '#FF5A1F',
    particles: { sprite: 'funke', sizes: [8, 12, 14], lifeMs: 220, rise: 22 },
  },
  {
    id: 'rainbow', name: 'Regenbogen', file: 'regenbogen', points: SKIN_POINTS.rainbow, core: '#FFFFFF',
    glow: ['#FF5A4A', '#FF9A2E', '#FFD23F', '#7ED957', '#6FE9FF', '#8B7BFF', '#FF6FD0'],
  },
  {
    id: 'ice', name: 'Eis', file: 'eis', points: SKIN_POINTS.ice, core: '#FFFFFF', glow: '#9FDCFF',
    particles: { sprite: 'schneeflocke', sizes: [13, 18, 22], lifeMs: 420, rise: -16 },
  },
  {
    id: 'poison', name: 'Gift', file: 'gift', points: SKIN_POINTS.poison, core: '#E4FFC2', glow: '#39E600',
    particles: { sprite: 'blase', sizes: [11, 15, 19], lifeMs: 480, rise: 28 },
  },
  {
    id: 'gold', name: 'Gold', file: 'gold', achievement: MASTER_ID, core: '#FFEDAA', glow: '#E6A400',
    particles: { sprite: 'glitzer', sizes: [14, 19, 23], lifeMs: 320, rise: 0 },
  },
];

export const isUnlocked = (skin, data) =>
  skin.achievement ? data.achievements.includes(skin.achievement) : data.totalPoints >= (skin.points ?? 0);

/** Der gewählte Skin, solange er frei ist, sonst Klassik. */
export function activeSkin(data) {
  const skin = SKINS.find(({ id }) => id === data.skin);
  return skin && isUnlocked(skin, data) ? skin : SKINS[0];
}

/** Farbe an der Stelle t (0 = Spurende, 1 = Spitze), zwischen den Stopps linear gemischt. */
export function colorAt(color, t) {
  if (typeof color === 'string') return color;
  const place = Math.min(Math.max(t, 0), 1) * (color.length - 1);
  const i = Math.min(Math.floor(place), color.length - 2);
  const share = place - i;
  const channel = (hex, at) => parseInt(hex.slice(at, at + 2), 16);
  const mixed = [1, 3, 5].map((at) => Math.round(channel(color[i], at) * (1 - share) + channel(color[i + 1], at) * share));
  return `rgb(${mixed.join(', ')})`;
}
