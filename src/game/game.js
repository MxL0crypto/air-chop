// =============================================================================
// Spielgerüst: Zustände und Spielschleife
// -----------------------------------------------------------------------------
//   loading → (tutorial →) menu → playing ⇄ paused → gameover → menu (⇄ leaderboard, blades, achievements)
//
// Die Physik läuft in festen Zeitschritten (GAME.physicsStep), damit das Spiel
// auf langsamen und schnellen Geräten gleich schwer ist. Gezeichnet wird mit
// "alpha" (0..1): wie weit wir schon zwischen zwei Schritten sind (Interpolation).
// Der Zeitfaktor (timeScale) bremst nur die Physik, nicht die Rundenzeit.
// =============================================================================

import { GAME } from '../config.js';

const SUB_SCREENS = ['leaderboard', 'blades', 'achievements'];

/**
 * @param {{ modes: Record<string, () => object>, settings?: typeof GAME,
 *           onRoundEnd?: (result: object) => object }} options
 *        modes: je Kennung eine Funktion, die eine frische Runde des Modus baut
 *        onRoundEnd: wird genau einmal je beendeter Runde gerufen (z. B. Rekord speichern)
 *        tutorial: baut ein frisches Tutorial (bekommt onDone)
 *        onTutorialEnd: wird gerufen, wenn es geschafft oder übersprungen ist
 */
export function createGame({ modes, tutorial, settings = GAME, onRoundStart = () => {}, onRoundEnd = () => null, onTutorialEnd = () => {} }) {
  let summary = null; // was onRoundEnd zur letzten Runde zurückgab
  let state = 'loading';
  let mode = null;
  let modeId = null;
  let accumulator = 0;
  let timeScale = 1;
  let handGoneMs = 0;
  let countdownMs = 0; // wie lange der Countdown schon läuft

  function startRound(id) {
    if (state !== 'menu' && state !== 'gameover') return;
    if (!Object.hasOwn(modes, id)) return;
    modeId = id;
    mode = modes[id]();
    mode.start();
    accumulator = 0;
    timeScale = 1;
    handGoneMs = 0;
    state = 'playing';
    onRoundStart();
  }

  function pause() {
    if (state !== 'playing') return;
    countdownMs = 0;
    handGoneMs = 0;
    state = 'paused';
  }

  function startTutorial() {
    if (state !== 'menu' || !tutorial) return;
    mode = tutorial({ onDone: endTutorial });
    state = 'tutorial';
  }

  function endTutorial() {
    if (state !== 'tutorial') return;
    mode = null;
    state = 'menu';
    onTutorialEnd();
  }

  // Rechnet die Physik in festen Schritten nach.
  function simulate(frameSeconds) {
    const step = settings.physicsStep;
    accumulator += frameSeconds;
    while (accumulator >= step) {
      accumulator -= step;
      mode.update(step * timeScale, step); // (Physik-Zeit, echte Zeit)
      if (mode.isOver()) {
        state = 'gameover';
        summary = onRoundEnd(mode.result());
        return;
      }
    }
  }

  // Pause: Countdown läuft nur, solange die Hand da ist.
  function waitForHand(ms, handPresent, blocked) {
    handGoneMs = handPresent ? 0 : handGoneMs + ms;
    if (blocked || handGoneMs > settings.handGraceMs) {
      countdownMs = 0;
      return;
    }
    if (!handPresent) return;
    countdownMs += ms;
    if (countdownMs >= settings.countdownSeconds * 1000) {
      handGoneMs = 0;
      state = 'playing';
    }
  }

  return {
    startRound,
    startTutorial,
    /** Vom Menü aus: 'leaderboard', 'blades' oder 'achievements'. */
    openScreen(name) {
      if (state === 'menu' && SUB_SCREENS.includes(name)) state = name;
    },
    /** Tutorial geschafft oder übersprungen: ins Hauptmenü. */
    endTutorial,
    pause,
    /** Alles Nötige ist geladen. Beim allerersten Start kommt zuerst das Tutorial. */
    finishLoading({ showTutorial = false } = {}) {
      if (state !== 'loading') return;
      state = 'menu';
      if (showTutorial) startTutorial();
    },
    /** Dieselbe Runde nochmal (nur vom Endbildschirm). */
    retry() {
      if (state === 'gameover') startRound(modeId);
    },
    toMenu() {
      if (!['paused', 'gameover', ...SUB_SCREENS].includes(state)) return;
      mode = null;
      state = 'menu';
    },
    /**
     * Einmal pro Bild aufrufen.
     * @param {number} frameSeconds  Dauer seit dem letzten Bild
     * @param {{ handPresent: boolean, blocked: boolean }} input
     *        blocked: Tab versteckt, hochkant oder Kamera aus
     * @returns {number} alpha für die Interpolation beim Zeichnen
     */
    update(frameSeconds, { handPresent, blocked }) {
      const seconds = Math.min(Math.max(frameSeconds, 0), settings.maxFrameSeconds);
      if (state === 'playing') {
        handGoneMs = handPresent ? 0 : handGoneMs + seconds * 1000;
        if (blocked || handGoneMs > settings.handLostPauseMs) pause();
        else simulate(seconds);
      } else if (state === 'paused') {
        waitForHand(seconds * 1000, handPresent, blocked);
      }
      return accumulator / settings.physicsStep;
    },
    /** 1 = normal, 0.5 = Zeitlupe. */
    setTimeScale(factor) {
      timeScale = factor;
    },
    getState: () => state,
    getMode: () => mode,
    getSummary: () => summary,
    /** 3, 2, 1 während des Countdowns, sonst null. */
    getCountdown: () =>
      state === 'paused' && countdownMs > 0
        ? Math.ceil(settings.countdownSeconds - countdownMs / 1000)
        : null,
  };
}

/**
 * Die Spielschleife: ruft frame(Sekunden seit dem letzten Bild, jetzt in ms) auf.
 * Lange Lücken (Tab im Hintergrund) kappt game.update.
 */
export function startLoop(frame) {
  let last = performance.now();
  function tick(now) {
    const seconds = Math.max(0, (now - last) / 1000);
    last = now;
    frame(seconds, now);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
