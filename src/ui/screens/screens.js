// =============================================================================
// VORLÄUFIGE Bildschirme: Menü, Spiel-Anzeige, Pause, Rundenende
// -----------------------------------------------------------------------------
// Schlicht, werden in CC-11 schön gemacht. Alle Knöpfe sind Luft-Knöpfe.
// =============================================================================

import { GAME } from '../../config.js';
import { createHoverButton } from '../hoverButton.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * @param {{ parent: HTMLElement, game: ReturnType<typeof import('../../game/game.js').createGame> }} options
 */
export function createScreens({ parent, game }) {
  const screens = {};

  function addScreen(state, buttons, ...content) {
    const element = el('section', `screen screen-${state}`);
    const row = el('div', 'air-buttons');
    row.append(...buttons.map((button) => button.element));
    element.append(...content, row);
    element.hidden = true;
    parent.append(element);
    screens[state] = { element, buttons };
  }

  const button = (label, onClick) => createHoverButton({ label, onClick });

  addScreen(
    'menu',
    [
      button('Klassisch', () => game.startRound('classic')),
      button('Zeitmodus', () => game.startRound('timed')),
      button('Arcade', () => game.startRound('arcade')),
    ],
    el('h1', 'screen-title', 'Air Chop'),
    el('p', 'screen-text', 'Halte deinen Zeigefinger über einen Knopf.'),
  );

  const hud = el('p', 'screen-hud');
  addScreen('playing', [], hud);

  const pauseText = el('p', 'screen-text');
  const countdown = el('p', 'screen-countdown');
  countdown.setAttribute('aria-live', 'assertive');
  addScreen('paused', [button('Menü', () => game.toMenu())], el('h2', 'screen-title', 'Pause'), pauseText, countdown);

  const score = el('p', 'screen-text');
  addScreen(
    'gameover',
    [button('Nochmal', () => game.retry()), button('Menü', () => game.toMenu())],
    el('h2', 'screen-title', 'Runde vorbei'),
    score,
  );

  let shown = null;

  // textContent nur bei Änderung setzen (spart Arbeit für den Browser).
  const write = (node, text) => {
    if (node.textContent !== text) node.textContent = text;
  };

  return {
    /**
     * Einmal pro Bild aufrufen.
     * @param {{ x: number, y: number } | null} point  Fingerspitze oder null
     * @param {number} ms  Zeit seit dem letzten Bild
     */
    update(point, ms) {
      const state = game.getState();
      if (state !== shown) {
        for (const [name, screen] of Object.entries(screens)) screen.element.hidden = name !== state;
        screens[state]?.buttons.forEach((b) => b.reset());
        shown = state;
      }

      const mode = game.getMode();
      hud.classList.toggle('screen-hud-score', Boolean(mode?.field));
      if (state === 'playing' && mode.field) {
        write(hud, `Punkte: ${mode.result().score}`);
      } else if (state === 'playing') {
        const left = Math.ceil(GAME.placeholderRoundSeconds - mode.result().durationMs / 1000);
        write(hud, `${mode.name} – Proberunde, noch ${Math.max(0, left)} s`);
      } else if (state === 'paused') {
        const number = game.getCountdown();
        write(countdown, number === null ? '' : String(number));
        write(pauseText, number === null ? 'Hand zeigen zum Weiterspielen' : 'Gleich geht’s weiter');
      } else if (state === 'gameover') {
        write(score, `${mode.name}: ${mode.result().score} Punkte`);
      }

      screens[state]?.buttons.forEach((b) => b.update(point, ms));
    },
  };
}
