import { describe, it, expect, vi } from 'vitest';
import { createTutorial } from './tutorial.js';
import { TUTORIAL } from '../config.js';

const WIDTH = 1200;
const HEIGHT = 800;
const CENTER = { x: WIDTH / 2, y: HEIGHT * TUTORIAL.objectY };
const GOAL = { x: WIDTH * TUTORIAL.target.x, y: HEIGHT * TUTORIAL.target.y };
const SWIPE = [{ from: { x: 300, y: CENTER.y }, to: { x: 900, y: CENTER.y }, cutId: 1, speed: 1 }];

function setup() {
  const onDone = vi.fn();
  const tutorial = createTutorial({ onDone });
  const run = (ms, input = {}) => {
    for (let t = 0; t < ms; t += 50) {
      tutorial.update(50, { point: null, segments: [], sharp: false, cutId: 0, width: WIDTH, height: HEIGHT, ...input });
    }
  };
  const next = TUTORIAL.successMs + 100;
  const toAim = () => run(TUTORIAL.handMs + next, { point: { x: 10, y: 10 } });
  const toCut = () => {
    toAim();
    run(TUTORIAL.aimMs + next, { point: GOAL });
  };
  const toBomb = () => {
    toCut();
    run(50, { segments: SWIPE, sharp: true, cutId: 1 });
    run(next);
  };
  return { tutorial, onDone, run, next, toAim, toCut, toBomb };
}

describe('tutorial', () => {
  it('zeigt Tipps, wenn nach 8 Sekunden keine Hand da ist', () => {
    const { tutorial, run } = setup();
    run(TUTORIAL.tipsAfterMs - 100);
    expect(tutorial.view().tips).toBe(false);
    run(200);
    expect(tutorial.view()).toMatchObject({ step: 'hand', tips: true });
  });

  it('zählt beim Zielen nur den langsamen Finger im Kreis', () => {
    const { tutorial, run, toAim } = setup();
    toAim();
    run(3000, { point: GOAL, sharp: true });
    run(3000, { point: { x: 10, y: 10 } });
    expect(tutorial.view()).toMatchObject({ step: 'aim', ready: false });
  });

  it('sagt "Schneller wischen", wenn der Finger langsam auf der Frucht liegt', () => {
    const { tutorial, run, toCut } = setup();
    toCut();
    run(500, { point: CENTER });
    expect(tutorial.view()).toMatchObject({ step: 'cut', tooSlow: true });
  });

  it('wartet bei der Bombe nur mit sichtbarer Hand und lässt nach einem Treffer neu versuchen', () => {
    const { tutorial, run, toBomb } = setup();
    toBomb();
    run(TUTORIAL.bombMs * 2); // Hand weg zählt nicht
    expect(tutorial.view()).toMatchObject({ step: 'bomb', ready: false });
    run(50, { segments: SWIPE, sharp: true, cutId: 2 });
    expect(tutorial.view().bombHit).toBe(true);
    expect(tutorial.field.getFruits()).toHaveLength(0);
    run(TUTORIAL.retryMs);
    expect(tutorial.field.getFruits()).toHaveLength(1);
  });

  it('kommt nach einem Bombentreffer auch bei krummen Bildzeiten weiter', () => {
    const { tutorial, run, toBomb } = setup();
    toBomb();
    run(50, { segments: SWIPE, sharp: true, cutId: 2 });
    run(TUTORIAL.retryMs + 20); // die Wartezeit läuft ins Minus
    run(TUTORIAL.bombMs + 100, { point: { x: 10, y: 10 } });
    expect(tutorial.view()).toMatchObject({ step: 'bomb', ready: true });
  });

  it('läuft bis zum Ende durch und meldet sich genau einmal', () => {
    const { tutorial, onDone, run, next, toBomb } = setup();
    toBomb();
    run(TUTORIAL.bombMs + next, { point: { x: 10, y: 10 } });
    expect(tutorial.getStep()).toBe('done');
    run(TUTORIAL.doneMs * 2);
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
