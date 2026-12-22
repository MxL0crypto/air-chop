// =============================================================================
// Bildschirme: Hauptmenü, Spiel-Anzeige (HUD), Pause, Rundenende
// -----------------------------------------------------------------------------
// Aufbau und Klassennamen nach design-vorschau/HINWEISE.md, Aussehen in
// src/styles/ (beides von Codex). Alle Knöpfe sind Luft-Knöpfe.
// =============================================================================

import { CLASSIC, TIMED, UI } from '../../config.js';
import { createHoverButton } from '../hoverButton.js';
import { TUTORIAL_STEPS } from '../../game/tutorial.js';
import { BRAND_MELON, BRAND_ORANGE, MENU_STREAK, fromMarkup, icon } from '../art.js';
import { TEXTS } from '../texte.js';
import frostIcon from '../../assets/sprites/hud/frost-icon.svg';
import goldIcon from '../../assets/sprites/hud/gold-icon.svg';
import whirlIcon from '../../assets/sprites/hud/wirbel-icon.svg';
import clockIcon from '../../assets/sprites/hud/uhr.svg';

const POWERUP_ICONS = { frost: frostIcon, gold: goldIcon, wirbel: whirlIcon };
const MENU_MODES = [
  { id: 'classic', icon: 'classic' },
  { id: 'timed', icon: 'clock' },
  { id: 'arcade', icon: 'flash' },
];
const MENU_EXTRAS = [
  { id: 'leaderboard', icon: 'cup' },
  { id: 'blades', icon: 'blade' },
  { id: 'achievements', icon: 'star' },
];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// textContent nur bei Änderung setzen (spart Arbeit für den Browser).
function write(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

function createImage(src, alt) {
  const image = el('img');
  image.src = src;
  image.alt = alt;
  return image;
}

// HUD-Karte mit kleiner Beschriftung oben und großer Zahl darunter.
function createCard(className, label, image) {
  const element = el('p', className);
  const caption = el('span', 'hud-label');
  if (image) caption.append(createImage(image, ''));
  caption.append(label);
  const value = el('span');
  element.append(caption, value);
  return { element, value };
}

// --- Hauptmenü --------------------------------------------------------------
function createMenu({ game, storage, onShowCamera }) {
  const element = el('section', 'screen screen-menu');

  const logo = el('h1', 'logo', 'Air ');
  logo.append(el('span', '', 'Chop'));
  const brand = el('div', 'menu-brand');
  brand.append(fromMarkup(BRAND_ORANGE), logo, fromMarkup(BRAND_MELON));

  const records = {};
  const modeButtons = MENU_MODES.map((mode) => {
    records[mode.id] = el('small', 'mode-record');
    return createHoverButton({
      label: TEXTS.modes[mode.id],
      icon: mode.icon,
      className: `mode-button mode-${mode.id}`,
      extra: [records[mode.id]],
      onClick: () => game.startRound(mode.id),
    });
  });

  // Noch nicht gebaut: Der Knopf sagt kurz "Kommt bald".
  const soon = (id, iconId) => {
    const button = createHoverButton({
      label: TEXTS.menu[id],
      icon: iconId,
      onClick: () => button.notice(TEXTS.menu.comingSoon),
    });
    return button;
  };
  const extraButtons = MENU_EXTRAS.map((extra) => soon(extra.id, extra.icon));
  const tutorial = createHoverButton({ label: TEXTS.menu.tutorial, icon: 'play', onClick: () => game.startTutorial() });

  const cameraSwitch = createHoverButton({
    label: TEXTS.menu.showCamera,
    className: 'camera-switch',
    extra: [el('span', 'switch-track')],
    onClick: () => {
      const show = !storage.get().settings.showCamera;
      storage.update((data) => {
        data.settings.showCamera = show;
      });
      cameraSwitch.element.setAttribute('aria-checked', String(show));
      onShowCamera(show);
    },
  });
  cameraSwitch.element.setAttribute('role', 'switch');
  cameraSwitch.element.setAttribute('aria-checked', String(storage.get().settings.showCamera));

  const grid = el('div', 'menu-grid');
  grid.append(...[...modeButtons, ...extraButtons].map((button) => button.element));
  const foot = el('div', 'menu-foot');
  foot.append(tutorial.element, fromMarkup(MENU_STREAK), cameraSwitch.element);
  element.append(brand, grid, foot);

  return {
    element,
    buttons: [...modeButtons, ...extraButtons, tutorial, cameraSwitch],
    enter() {
      const { highscores } = storage.get();
      for (const [id, record] of Object.entries(records)) record.textContent = TEXTS.menu.record(highscores[id]);
    },
  };
}

// --- Tutorial ----------------------------------------------------------------
// Frucht, Bombe und Kreise zeichnet die Canvas (game/tutorial.js), hier stehen die Texte.
function createTutorialScreen({ game }) {
  const element = el('section', 'screen screen-tutorial');
  const head = el('div');
  const count = el('span', 'tutorial-step');
  const title = el('h2', 'screen-title');
  // Schmaler als der Bildschirm, damit lange Überschriften nicht an "Überspringen" stoßen.
  title.style.cssText = 'max-width: 54cqw; margin-inline: auto; text-wrap: balance';
  head.append(count, title);
  const hand = icon('hand', 'icon tutorial-target');
  const check = icon('check', 'icon tutorial-target is-ready');
  const text = el('p', 'screen-text');
  text.setAttribute('aria-live', 'polite');
  const skip = createHoverButton({ label: TEXTS.tutorial.skip, onClick: () => game.endTutorial() });
  // In der Ecke, damit er beim Üben nicht im Weg ist.
  Object.assign(skip.element.style, { position: 'absolute', top: '3cqh', right: '2cqw' });
  element.append(head, hand, check, text, skip.element);

  // Die gezeichnete Hand wischt beim Probe-Schnitt unter der Frucht hin und her.
  let swipe;
  let shown;
  function animate(step) {
    swipe?.cancel();
    swipe = undefined;
    if (step !== 'cut' || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    swipe = hand.animate?.(
      [{ transform: 'translate(-160%, -50%)' }, { transform: 'translate(60%, -50%)' }],
      { duration: 1100, iterations: Infinity, easing: 'ease-in-out' },
    );
  }

  return {
    element,
    buttons: [skip],
    enter() {
      shown = undefined;
    },
    update(tutorial) {
      const { step, number, ready, tips, tooSlow, bombHit } = tutorial.view();
      const texts = TEXTS.tutorial[step];
      if (step !== shown) {
        shown = step;
        // Kleinere Hand beim Wischen, tiefer als die Frucht.
        Object.assign(hand.style, step === 'cut' ? { top: '69%', height: '18cqh', width: '18cqh' } : { top: '', height: '', width: '' });
        animate(step);
      }
      write(count, TEXTS.tutorial.stepOf(number, TUTORIAL_STEPS.length));
      write(title, texts.title);
      let line = texts.text;
      if (ready) line = texts.done;
      else if (tips) line = texts.tips;
      else if (tooSlow) line = texts.tooSlow;
      else if (bombHit) line = texts.hit;
      write(text, line);
      // SVGs kennen das Attribut "hidden" nicht als Eigenschaft, darum über toggleAttribute.
      hand.toggleAttribute('hidden', !((step === 'hand' && !ready) || (step === 'cut' && !ready)));
      check.toggleAttribute('hidden', !(step === 'done' || (step === 'hand' && ready)));
    },
  };
}

// --- Spiel-Anzeige -----------------------------------------------------------
// Leben oben rechts: volle Herzen, verlorene nur noch als dunkler Umriss.
function createLives(total) {
  const element = el('div', 'screen-lives');
  element.setAttribute('role', 'img');
  const hearts = Array.from({ length: total }, () => icon('life', 'heart'));
  element.append(...hearts);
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
      element.setAttribute('aria-label', TEXTS.hud.lives(left, total));
      hearts.forEach((heart, i) => heart.classList.toggle('is-lost', i >= left));
    },
  };
}

// Restzeit oben rechts (statt der Leben), in den letzten Sekunden groß, rot und pulsierend.
function createTimer() {
  const { element, value } = createCard('screen-timer', TEXTS.hud.time, clockIcon);
  element.setAttribute('role', 'timer');
  element.setAttribute('aria-label', TEXTS.hud.timeLeft);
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
      write(value, String(seconds ?? ''));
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
  for (const [id, image] of Object.entries(POWERUP_ICONS)) {
    const item = el('div', `screen-powerup screen-powerup-${id}`);
    const bar = el('div', 'screen-powerup-bar');
    const fill = el('div', 'screen-powerup-fill');
    bar.append(fill);
    item.append(createImage(image, TEXTS.powerups[id]), bar);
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
      for (const { id, fraction } of active) items[id].fill.style.setProperty('--progress', fraction);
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

function createHud() {
  const element = el('section', 'screen screen-playing');
  const score = createCard('screen-hud screen-hud-score', TEXTS.hud.score);
  const lives = createLives(CLASSIC.lives);
  const timer = createTimer();
  const powerups = createPowerupHud();
  const hint = el('p', 'pause-hint', TEXTS.hud.pauseHint);
  element.append(powerups.frame, score.element, lives.element, timer.element, powerups.element, hint);

  let points = 0;
  let playingMs = 0;

  return {
    element,
    buttons: [],
    enter() {
      points = 0;
      playingMs = 0;
      score.element.classList.remove('is-scoring');
      // Die Spielanzeige weich einblenden (die anderen Bildschirme macht das CSS).
      if (!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        element.animate?.([{ opacity: 0 }, { opacity: 1 }], UI.transitionMs);
      }
    },
    update(mode, ms) {
      playingMs += ms;
      hint.hidden = playingMs > UI.pauseHintMs;
      lives.show(mode.getLives?.());
      timer.show(mode.getTimeLeft?.());
      const active = mode.getPowerups?.() ?? [];
      powerups.show(active);
      score.element.classList.toggle('is-gold', active.some(({ id }) => id === 'gold'));

      const next = mode.result().score;
      if (next > points) {
        // Punkte-Hüpfer neu starten (Klasse weg, Browser kurz nachrechnen lassen, wieder dran).
        score.element.classList.remove('is-scoring');
        void score.element.offsetWidth;
        score.element.classList.add('is-scoring');
      }
      points = next;
      write(score.value, String(next));
    },
  };
}

// --- Pause --------------------------------------------------------------------
function createPause({ game }) {
  const element = el('section', 'screen screen-paused');
  const text = el('p', 'screen-text');
  const countdown = el('p', 'screen-countdown');
  countdown.setAttribute('aria-live', 'assertive');
  const menu = createHoverButton({ label: TEXTS.menu.back, icon: 'back', onClick: () => game.toMenu() });
  const row = el('div', 'air-buttons');
  row.append(menu.element);
  element.append(icon('hand', 'icon prompt-art'), el('h2', 'screen-title', TEXTS.pause.title), text, countdown, row);

  return {
    element,
    buttons: [menu],
    update() {
      const number = game.getCountdown();
      // Ohne Zahl ein unsichtbares Leerzeichen: So behält der Countdown seinen Platz, und der
      // Menü-Knopf rutscht nicht unter dem Finger weg, sobald die Hand erscheint.
      write(countdown, number === null ? '\u00a0' : String(number));
      write(text, number === null ? TEXTS.pause.showHand : TEXTS.pause.resuming);
    },
  };
}

// --- Rundenende ----------------------------------------------------------------
function createGameOver({ game }) {
  const element = el('section', 'screen screen-gameover');
  const title = el('h2', 'screen-title');
  const score = el('p', 'screen-final-score');
  const newRecord = el('p', 'screen-record');
  newRecord.append(icon('cup'), TEXTS.gameover.newRecord);
  const record = el('p', 'screen-text');
  // Plätze für später: neue Erfolge und die Namenseingabe (CC-13).
  const achievements = el('p', 'new-achievement');
  achievements.hidden = true;
  const scoreForm = el('div', 'score-form');
  scoreForm.hidden = true;

  const retry = createHoverButton({
    label: TEXTS.gameover.retry,
    icon: 'retry',
    className: 'is-primary',
    onClick: () => game.retry(),
  });
  const menu = createHoverButton({ label: TEXTS.menu.back, icon: 'back', onClick: () => game.toMenu() });
  const row = el('div', 'air-buttons');
  row.append(retry.element, menu.element);
  element.append(title, score, newRecord, record, achievements, scoreForm, row);

  return {
    element,
    buttons: [retry, menu],
    enter() {
      const mode = game.getMode();
      const summary = game.getSummary();
      title.textContent = mode.getLives ? TEXTS.gameover.titleLives : TEXTS.gameover.titleTime;
      score.textContent = TEXTS.gameover.score(mode.result().score);
      newRecord.hidden = !summary?.isRecord;
      record.hidden = !summary || summary.isRecord;
      if (summary) record.textContent = TEXTS.gameover.record(mode.name, summary.highscore);
    },
  };
}

/**
 * @param {{ parent: HTMLElement,
 *           game: ReturnType<typeof import('../../game/game.js').createGame>,
 *           storage: ReturnType<typeof import('../../services/storage.js').createStorage>,
 *           onShowCamera: (show: boolean) => void }} options
 */
export function createScreens({ parent, game, storage, onShowCamera }) {
  const screens = {
    menu: createMenu({ game, storage, onShowCamera }),
    tutorial: createTutorialScreen({ game }),
    playing: createHud(),
    paused: createPause({ game }),
    gameover: createGameOver({ game }),
  };
  for (const screen of Object.values(screens)) {
    screen.element.hidden = true;
    parent.append(screen.element);
  }

  let shown = null;

  return {
    /**
     * Einmal pro Bild aufrufen.
     * @param {{ x: number, y: number } | null} point  Fingerspitze oder null
     * @param {number} ms  Zeit seit dem letzten Bild
     */
    update(point, ms) {
      const state = game.getState();
      const screen = screens[state];
      if (state !== shown) {
        for (const [name, other] of Object.entries(screens)) other.element.hidden = name !== state;
        screen?.buttons.forEach((button) => button.reset());
        // Zurück aus der Pause läuft die Runde weiter: Anzeige nicht zurücksetzen.
        if (!(state === 'playing' && shown === 'paused')) screen?.enter?.();
        shown = state;
      }
      screen?.update?.(game.getMode(), ms);
      screen?.buttons.forEach((button) => button.update(point, ms));
    },
  };
}
