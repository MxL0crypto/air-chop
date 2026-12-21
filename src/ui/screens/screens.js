// =============================================================================
// VORLÄUFIGE Bildschirme: Menü, Spiel-Anzeige, Pause, Rundenende
// -----------------------------------------------------------------------------
// Schlicht, werden in CC-11 schön gemacht. Alle Knöpfe sind Luft-Knöpfe.
// =============================================================================

import { CLASSIC, GAME, TIMED } from '../../config.js';
import { createHoverButton } from '../hoverButton.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const HEART = 'M12 21C5 16 2 12.5 2 8.5 2 5.4 4.4 3 7.5 3c1.9 0 3.5 1 4.5 2.5C13 4 14.6 3 16.5 3 19.6 3 22 5.4 22 8.5c0 4-3 7.5-10 12.5z';

// Leben oben rechts: volle Herzen, verlorene nur noch als dunkler Umriss.
function createLives(total) {
  const element = el('div', 'screen-lives');
  element.setAttribute('role', 'img');
  const hearts = Array.from({ length: total }, () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'heart');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', HEART);
    svg.append(path);
    element.append(svg);
    return svg;
  });

  element.hidden = true; // erst zeigen, wenn ein Modus Leben meldet
  let shown;
  return {
    element,
    /** left: verbleibende Leben, undefined = Modus ohne Leben */
    show(left) {
      if (left === shown) return;
      shown = left;
      element.hidden = left === undefined;
      if (left === undefined) return;
      element.setAttribute('aria-label', `${left} von ${total} Leben`);
      hearts.forEach((heart, i) => heart.classList.toggle('is-lost', i >= left));
    },
  };
}

// Restzeit oben rechts (statt der Leben), in den letzten Sekunden groß, rot und pulsierend.
function createTimer() {
  const element = el('p', 'screen-timer');
  element.setAttribute('role', 'timer');
  element.setAttribute('aria-label', 'Restzeit in Sekunden');
  element.hidden = true;
  let shown;
  return {
    element,
    /** left: Restsekunden, undefined = Modus ohne Zeit */
    show(left) {
      const seconds = left === undefined ? undefined : Math.ceil(left);
      if (seconds === shown) return;
      shown = seconds;
      element.hidden = seconds === undefined;
      element.textContent = seconds ?? '';
      element.classList.toggle('is-urgent', seconds > 0 && seconds <= TIMED.urgentSeconds);
    },
  };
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
  const lives = createLives(CLASSIC.lives);
  const timer = createTimer();
  addScreen('playing', [], hud, lives.element, timer.element);

  const pauseText = el('p', 'screen-text');
  const countdown = el('p', 'screen-countdown');
  countdown.setAttribute('aria-live', 'assertive');
  addScreen('paused', [button('Menü', () => game.toMenu())], el('h2', 'screen-title', 'Pause'), pauseText, countdown);

  const endTitle = el('h2', 'screen-title');
  const score = el('p', 'screen-final-score');
  const record = el('p', 'screen-text');
  const newRecord = el('p', 'screen-record', 'Neuer Rekord!');
  addScreen(
    'gameover',
    [button('Nochmal', () => game.retry()), button('Menü', () => game.toMenu())],
    endTitle,
    score,
    record,
    newRecord,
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
      lives.show(state === 'playing' || state === 'paused' ? mode?.getLives?.() : undefined);
      timer.show(state === 'playing' ? mode.getTimeLeft?.() : undefined);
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
        const summary = game.getSummary();
        write(endTitle, mode.getLives ? 'Game Over' : 'Runde vorbei');
        const points = mode.result().score;
        write(score, `${points} ${points === 1 ? 'Punkt' : 'Punkte'}`);
        write(record, summary ? `Rekord ${mode.name}: ${summary.highscore}` : '');
        newRecord.hidden = !summary?.isRecord;
      }

      screens[state]?.buttons.forEach((b) => b.update(point, ms));
    },
  };
}
