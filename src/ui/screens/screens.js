// =============================================================================
// VORLÄUFIGE Bildschirme: Menü, Spiel-Anzeige, Pause, Rundenende
// -----------------------------------------------------------------------------
// Schlicht, werden in CC-11 schön gemacht. Alle Knöpfe sind Luft-Knöpfe.
// =============================================================================

import { CLASSIC, TIMED } from '../../config.js';
import { createHoverButton } from '../hoverButton.js';
import frostIcon from '../../assets/sprites/hud/frost-icon.svg';
import goldIcon from '../../assets/sprites/hud/gold-icon.svg';
import whirlIcon from '../../assets/sprites/hud/wirbel-icon.svg';

const POWERUP_ICONS = { frost: frostIcon, gold: goldIcon, wirbel: whirlIcon };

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

// Aktive Power-ups: oben in der Mitte Symbol + ablaufender Balken, dazu farbige Ränder.
function createPowerupHud() {
  const element = el('div', 'screen-powerups');
  const frame = el('div', 'screen-frame');
  frame.setAttribute('aria-hidden', 'true');
  const items = {};
  for (const [id, icon] of Object.entries(POWERUP_ICONS)) {
    const item = el('div', `screen-powerup screen-powerup-${id}`);
    const image = el('img');
    image.src = icon;
    image.alt = id;
    const bar = el('div', 'screen-powerup-bar');
    const fill = el('div', 'screen-powerup-fill');
    bar.append(fill);
    item.append(image, bar);
    item.hidden = true;
    element.append(item);
    items[id] = { item, fill };
  }

  let shown = '';
  return {
    element,
    frame,
    /** active: Liste aus mode.getPowerups(), leer = nichts anzeigen */
    show(active) {
      for (const { id, fraction } of active) items[id].fill.style.transform = `scaleX(${fraction})`;
      const ids = active.map(({ id }) => id).join();
      if (ids === shown) return;
      shown = ids;
      for (const [id, { item }] of Object.entries(items)) item.hidden = !active.some((a) => a.id === id);
      // Mehrere Ränder liegen ineinander, damit man jede Farbe sieht.
      frame.style.boxShadow = active.map(({ color }, i) => `inset 0 0 0 ${8 * (i + 1)}px ${color}b3`)
        .concat(active.map(({ color }) => `inset 0 0 60px 20px ${color}66`))
        .join();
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

  const hud = el('p', 'screen-hud screen-hud-score');
  const lives = createLives(CLASSIC.lives);
  const timer = createTimer();
  const powerups = createPowerupHud();
  addScreen('playing', [], powerups.frame, hud, lives.element, timer.element, powerups.element);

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
      lives.show(state === 'playing' || state === 'paused' ? mode?.getLives?.() : undefined);
      timer.show(state === 'playing' ? mode.getTimeLeft?.() : undefined);
      if (state === 'playing') {
        const active = mode.getPowerups?.() ?? [];
        powerups.show(active);
        hud.classList.toggle('is-gold', active.some(({ id }) => id === 'gold'));
        write(hud, `Punkte: ${mode.result().score}`);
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
