import { describe, it, expect, vi } from 'vitest';
import { createGame } from './game.js';
import { createClassicMode } from './modes/classic.js';
import { createTimedMode } from './modes/timed.js';
import { createArcadeMode } from './modes/arcade.js';
import { GAME, TIMED } from '../config.js';

const HAND = { handPresent: true, blocked: false };
const NO_HAND = { handPresent: false, blocked: false };

// Kurze Runde ohne Würfe: endet sicher nach fester Zeit.
const SHORT_SECONDS = 2;
const shortRound = () =>
  createTimedMode({
    settings: { ...TIMED, seconds: SHORT_SECONDS, endDelaySeconds: 0 },
    spawner: { update: () => [] },
  });

// Lässt das Spiel eine Weile in 60 Bildern pro Sekunde laufen.
function run(game, seconds, input = HAND) {
  for (let i = 0; i < Math.round(seconds * 60); i++) game.update(1 / 60, input);
}

function playing(modes = { classic: createClassicMode }) {
  const game = createGame({ modes });
  game.finishLoading();
  game.startRound('classic');
  return game;
}

describe('game', () => {
  it('geht von loading über menu nach playing und gameover und zurück', () => {
    const onRoundEnd = vi.fn(() => 'Abrechnung');
    // Kurze Runde unter der Kennung 'classic'.
    const game = createGame({ modes: { classic: shortRound }, onRoundEnd });
    game.startRound('classic'); // beim Laden noch nicht erlaubt
    expect(game.getState()).toBe('loading');
    game.finishLoading();
    expect(game.getState()).toBe('menu');
    game.startRound('gibtsnicht');
    expect(game.getState()).toBe('menu');
    game.startRound('classic');
    expect(game.getState()).toBe('playing');
    run(game, SHORT_SECONDS + 0.1);
    expect(game.getState()).toBe('gameover');
    run(game, 1);
    expect(onRoundEnd).toHaveBeenCalledTimes(1);
    expect(game.getSummary()).toBe('Abrechnung');
    game.retry();
    expect(game.getState()).toBe('playing');
    expect(game.getMode().result().durationMs).toBe(0);
    run(game, SHORT_SECONDS + 0.1);
    game.toMenu();
    expect(game.getState()).toBe('menu');
  });

  it('rechnet in festen Schritten, Zeitlupe bremst nur die Physik', () => {
    let physics = 0;
    let real = 0;
    const game = playing({
      classic: () => ({
        start() {},
        update(dt, realDt) {
          physics += dt;
          real += realDt;
        },
        isOver: () => false,
      }),
    });
    game.setTimeScale(0.5);
    run(game, 1);
    expect(real).toBeCloseTo(1, 1);
    expect(physics).toBeCloseTo(real / 2);
    const alpha = game.update(GAME.physicsStep * 1.5, HAND);
    expect(alpha).toBeGreaterThanOrEqual(0);
    expect(alpha).toBeLessThan(1);
  });

  it('pausiert erst, wenn die Hand länger als 2 Sekunden weg ist', () => {
    const game = playing();
    run(game, 1.9, NO_HAND);
    expect(game.getState()).toBe('playing');
    run(game, 0.2, NO_HAND);
    expect(game.getState()).toBe('paused');
  });

  it('pausiert sofort bei hochkant/verstecktem Tab', () => {
    const game = playing();
    game.update(1 / 60, { handPresent: true, blocked: true });
    expect(game.getState()).toBe('paused');
    run(game, 5, { handPresent: true, blocked: true });
    expect(game.getState()).toBe('paused');
  });

  it('zählt nach der Pause 3-2-1, nur mit Hand', () => {
    const game = playing();
    game.pause();
    run(game, 5, NO_HAND);
    expect(game.getCountdown()).toBe(null);
    run(game, 0.5);
    expect(game.getCountdown()).toBe(3);
    run(game, 1);
    expect(game.getCountdown()).toBe(2);
    run(game, 0.1, NO_HAND); // kurzer Aussetzer: Countdown bleibt
    expect(game.getCountdown()).toBe(2);
    run(game, 0.5, NO_HAND); // Hand wirklich weg: von vorn
    expect(game.getCountdown()).toBe(null);
    run(game, 3.1);
    expect(game.getState()).toBe('playing');
  });

  it.each([createClassicMode, createTimedMode, createArcadeMode])('Modus hat den gleichen Aufbau', (create) => {
    const mode = create();
    for (const name of ['start', 'update', 'onFruitCut', 'onFruitMissed', 'onBombCut', 'isOver', 'result']) {
      expect(mode[name]).toBeTypeOf('function');
    }
    mode.start();
    expect(mode.result()).toMatchObject({ mode: mode.id, score: 0, fruits: 0, durationMs: 0 });
    expect(mode.isOver()).toBe(false);
  });
});

describe('game: Tutorial', () => {
  const make = (onTutorialEnd) =>
    createGame({ modes: {}, tutorial: ({ onDone }) => ({ finish: onDone }), onTutorialEnd });

  it('kommt beim ersten Start von selbst und später aus dem Menü', () => {
    const seen = vi.fn();
    const game = make(seen);
    game.finishLoading({ showTutorial: true });
    expect(game.getState()).toBe('tutorial');
    game.getMode().finish();
    expect(game.getState()).toBe('menu');
    game.startTutorial();
    game.endTutorial(); // Überspringen
    expect(game.getState()).toBe('menu');
    expect(seen).toHaveBeenCalledTimes(2);
  });
});
