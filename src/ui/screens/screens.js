// =============================================================================
// Bildschirme: Hauptmenü, Spiel-Anzeige (HUD), Pause, Rundenende
// -----------------------------------------------------------------------------
// Aufbau und Klassennamen nach design-vorschau/HINWEISE.md, Aussehen in
// src/styles/ (beides von Codex). Alle Knöpfe sind Luft-Knöpfe.
// =============================================================================

import { CLASSIC, LEADERBOARD, TIMED, UI } from '../../config.js';
import { createHoverButton } from '../hoverButton.js';
import { TUTORIAL_STEPS } from '../../game/tutorial.js';
import { MENU_STREAK, createLogo, fromMarkup, icon, pop } from '../art.js';
import { TEXTS } from '../texte.js';
import { checkName } from '../../services/names.js';
import { createAchievementsScreen, createBladesScreen, createToast, rewardImage } from './rewards.js';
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

// --- Hinweis-Karte über dem Menü ----------------------------------------------
function createNotice({ title, text, steps = [], actions }) {
  const element = el('div', 'menu-notice');
  element.setAttribute('role', 'dialog');
  element.setAttribute('aria-label', title);
  element.hidden = true;
  const card = el('div', 'menu-notice-card');
  card.append(el('h2', 'screen-title', title), el('p', 'screen-text', text));
  if (steps.length) {
    const list = el('ul');
    list.append(...steps.map((step) => el('li', '', step)));
    card.append(list);
  }
  const buttons = actions.map(createHoverButton);
  const row = el('div', 'air-buttons');
  row.append(...buttons.map((button) => button.element));
  card.append(row);
  element.append(card);
  return { element, buttons };
}

// --- Hauptmenü --------------------------------------------------------------
function createMenu({ game, storage, onShowCamera, appMode, appUpdate }) {
  const element = el('section', 'screen screen-menu');

  const logo = createLogo();
  const brand = el('div', 'menu-brand');
  brand.append(logo);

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

  const extraButtons = MENU_EXTRAS.map((extra) =>
    createHoverButton({ label: TEXTS.menu[extra.id], icon: extra.icon, onClick: () => game.openScreen(extra.id) }),
  );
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

  // Einmaliger Tipp (nicht, wenn es schon als App läuft) und Update-Hinweis.
  let installPending = !appMode && !storage.get().installHintSeen;
  const notices = {
    update: createNotice({
      ...TEXTS.update,
      actions: [
        { label: TEXTS.update.reload, icon: 'retry', className: 'is-primary', onClick: () => appUpdate.apply() },
        { label: TEXTS.update.later, onClick: () => appUpdate.dismiss() },
      ],
    }),
    install: createNotice({
      ...TEXTS.install,
      actions: [
        {
          label: TEXTS.install.ok,
          icon: 'check',
          className: 'is-confirm',
          onClick: () => {
            installPending = false;
            storage.update((data) => {
              data.installHintSeen = true;
            });
          },
        },
      ],
    }),
  };
  element.append(notices.update.element, notices.install.element);
  const menuButtons = [...modeButtons, ...extraButtons, tutorial, cameraSwitch];
  let open = null; // Kennung der sichtbaren Hinweis-Karte

  return {
    element,
    // Solange ein Hinweis offen ist, reagieren nur seine Knöpfe.
    get buttons() {
      return open ? notices[open].buttons : menuButtons;
    },
    update() {
      const next = appUpdate?.isReady() ? 'update' : installPending ? 'install' : null;
      if (next === open) return;
      open = next;
      for (const [id, notice] of Object.entries(notices)) notice.element.hidden = id !== open;
      // Zurücksetzen: Ein Finger, der schon da liegt, löst nichts aus.
      for (const button of [...menuButtons, ...(open ? notices[open].buttons : [])]) button.reset();
    },
    enter() {
      pop(logo);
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
      for (const [id, { item }] of Object.entries(items)) {
        const hidden = !active.some((a) => a.id === id);
        if (item.hidden && !hidden) pop(item);
        item.hidden = hidden;
      }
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

// --- Namenseingabe am Rundenende ------------------------------------------------
// Hier darf man antippen (man tippt ohnehin), der Luft-Knopf geht auch.
function createScoreForm({ storage, leaderboard }) {
  const element = el('form', 'score-form');
  element.noValidate = true;
  const label = el('label', '', TEXTS.leaderboard.nameLabel);
  const input = el('input', 'score-name');
  Object.assign(input, { type: 'text', maxLength: 16, autocomplete: 'off', spellcheck: false, enterKeyHint: 'send' });
  input.setAttribute('aria-describedby', 'score-message');
  label.append(input);
  const submit = createHoverButton({ label: TEXTS.leaderboard.submit, icon: 'check', className: 'is-confirm', onClick: send });
  element.append(label, submit.element);
  // Meldung darunter: Fehler, "Wird eingetragen …" oder die Platzierung.
  const message = el('p', 'screen-text');
  message.id = 'score-message';
  message.setAttribute('role', 'status');

  submit.element.style.pointerEvents = 'auto'; // Luft-Knöpfe ignorieren sonst Berührungen
  submit.element.addEventListener('click', send);
  element.addEventListener('submit', (event) => {
    event.preventDefault();
    send();
  });

  let result; // Ergebnis der angezeigten Runde
  let round = 0; // späte Antworten einer alten Runde werden verworfen
  let busy = false;
  let done = false;

  function say(text, isError = false) {
    message.className = isError ? 'error-message' : 'screen-text';
    message.textContent = text;
    message.hidden = !text;
  }

  async function send() {
    if (busy || done || !result) return;
    const { name, problem } = checkName(input.value);
    input.setAttribute('aria-invalid', String(problem !== null));
    if (problem) {
      say(problem === 'blocked' ? TEXTS.leaderboard.nameBlocked : TEXTS.leaderboard.nameFormat, true);
      return;
    }
    const current = round;
    const { mode, score, durationMs } = result;
    busy = true;
    input.blur(); // Bildschirmtastatur schließen
    say(TEXTS.leaderboard.saving);
    storage.update((data) => {
      data.nickname = name;
    });
    try {
      await leaderboard.save({ mode, name, score, durationMs });
    } catch (error) {
      console.warn('Eintragen fehlgeschlagen.', error);
      if (current === round) {
        busy = false;
        say(TEXTS.leaderboard.offline, true);
      }
      return;
    }
    // Ab hier ist der Eintrag gespeichert: nie ein zweites Mal senden.
    if (current !== round) return;
    done = true;
    element.hidden = true;
    say(TEXTS.leaderboard.saved);
    try {
      const rank = await leaderboard.rank(mode, score, 'week');
      if (current === round) say(TEXTS.leaderboard.rank(rank));
    } catch (error) {
      console.warn('Platzierung nicht abrufbar.', error);
    }
  }

  return {
    element,
    message,
    button: submit,
    /** Solange getippt wird, sollen die Luft-Knöpfe nichts auslösen. */
    isTyping: () => document.activeElement === input,
    /** Neue Runde zu Ende. Eingetragen wird nur, wenn es Punkte gab. */
    open(next) {
      round++;
      result = next;
      busy = false;
      done = false;
      input.blur();
      input.value = storage.get().nickname;
      input.removeAttribute('aria-invalid');
      element.hidden = !(next.score > 0 && ['classic', 'timed', 'arcade'].includes(next.mode));
      say('');
    },
  };
}

// --- Rundenende ----------------------------------------------------------------
function createGameOver({ game, storage, leaderboard }) {
  const element = el('section', 'screen screen-gameover');
  const title = el('h2', 'screen-title');
  const score = el('p', 'screen-final-score');
  const newRecord = el('p', 'screen-record');
  newRecord.append(icon('cup'), TEXTS.gameover.newRecord);
  const record = el('p', 'screen-text');
  const unlocked = el('div', 'new-rewards'); // in dieser Runde Freigeschaltetes
  const form = createScoreForm({ storage, leaderboard });

  const retry = createHoverButton({
    label: TEXTS.gameover.retry,
    icon: 'retry',
    className: 'is-primary',
    onClick: () => game.retry(),
  });
  const menu = createHoverButton({ label: TEXTS.menu.back, icon: 'back', onClick: () => game.toMenu() });
  const row = el('div', 'air-buttons');
  row.append(retry.element, menu.element);
  element.append(title, score, newRecord, record, unlocked, form.element, form.message, row);

  return {
    element,
    buttons: [retry, menu, form.button],
    isTyping: form.isTyping,
    enter() {
      const mode = game.getMode();
      const summary = game.getSummary();
      title.textContent = mode.getLives ? TEXTS.gameover.titleLives : TEXTS.gameover.titleTime;
      score.textContent = TEXTS.gameover.score(mode.result().score);
      newRecord.hidden = !summary?.isRecord;
      record.hidden = !summary || summary.isRecord;
      if (summary) record.textContent = TEXTS.gameover.record(mode.name, summary.highscore);
      const list = summary?.rewards ?? [];
      unlocked.hidden = list.length === 0;
      // Bei vielen auf einmal nur die Bilder, sonst passt es nicht auf den Bildschirm.
      const short = list.length <= 3;
      unlocked.replaceChildren(
        ...list.map((reward) => {
          const item = el('p', 'new-achievement');
          const label = `${TEXTS.rewards[reward.kind]} ${reward.name}`;
          item.append(rewardImage(reward, short ? '' : label));
          if (short) item.append(reward.kind === 'skin' ? label : reward.name);
          return item;
        }),
      );
      form.open(mode.result());
      for (const node of [score, newRecord, ...unlocked.children]) pop(node);
    },
  };
}

// --- Bestenliste ---------------------------------------------------------------
function createLeaderboardScreen({ game, storage, leaderboard }) {
  const element = el('section', 'screen screen-leaderboard');
  const back = createHoverButton({ label: TEXTS.menu.back, icon: 'back', onClick: () => game.toMenu() });
  const head = el('div', 'collection-head');
  head.append(el('h2', 'screen-title', TEXTS.leaderboard.title), back.element);

  const selected = { mode: 'classic', period: 'week' };
  const tabButtons = [];
  function tabList(key, labelFor) {
    const list = el('div');
    list.setAttribute('role', 'tablist');
    for (const [value, label] of Object.entries(labelFor)) {
      const tab = createHoverButton({
        label,
        onClick: () => {
          selected[key] = value;
          load();
        },
      });
      tab.element.setAttribute('role', 'tab');
      tabButtons.push({ tab, key, value });
      list.append(tab.element);
    }
    return list;
  }
  const { classic, timed, arcade } = TEXTS.modes;
  const tabs = el('div', 'score-tabs');
  tabs.append(tabList('mode', { classic, timed, arcade }), tabList('period', TEXTS.leaderboard.periods));

  const list = el('ol', 'score-list');
  const message = el('p', 'screen-text');
  message.setAttribute('role', 'status');
  const hint = el('p', 'screen-text', TEXTS.leaderboard.keepPlaying);
  const reload = createHoverButton({ label: TEXTS.leaderboard.reload, icon: 'retry', className: 'is-primary', onClick: load });
  const reloadRow = el('div', 'air-buttons');
  reloadRow.append(reload.element);

  const previous = createHoverButton({ label: TEXTS.leaderboard.back, icon: 'back', onClick: () => show(page - 1) });
  const next = createHoverButton({ label: TEXTS.leaderboard.next, icon: 'next', className: 'is-primary', onClick: () => show(page + 1) });
  const position = el('span');
  const pager = el('div', 'pager');
  pager.append(previous.element, position, next.element);
  element.append(head, tabs, list, message, hint, reloadRow, pager);

  let entries = [];
  let page = 0;
  let request = 0; // nur die Antwort auf die neueste Anfrage zählt

  // Was gerade zu sehen ist: die Liste oder eine Meldung (mit Wiederholen-Knopf).
  function view(text, offline = false) {
    message.textContent = text;
    message.className = offline ? 'error-message' : 'screen-text';
    message.hidden = !text;
    list.hidden = pager.hidden = Boolean(text);
    hint.hidden = reloadRow.hidden = !offline;
  }

  function lock(button, locked) {
    button.element.classList.toggle('is-locked', locked);
    button.element.setAttribute('aria-disabled', String(locked));
  }

  function show(wanted) {
    const size = LEADERBOARD.pageSize;
    const pages = Math.max(1, Math.ceil(entries.length / size));
    page = Math.min(Math.max(wanted, 0), pages - 1);
    const own = storage.get().nickname.toLowerCase();
    list.replaceChildren(
      ...entries.slice(page * size, (page + 1) * size).map((entry, i) => {
        const row = el('li', 'score-row');
        row.append(el('span', 'score-rank', `${page * size + i + 1}.`), entry.name);
        if (own && entry.name.toLowerCase() === own) {
          row.classList.add('is-own');
          row.append(el('span', 'own-label', TEXTS.leaderboard.you));
        }
        row.append(el('span', 'score-points', String(entry.score)));
        return row;
      }),
    );
    position.textContent = TEXTS.leaderboard.page(page + 1, pages);
    lock(previous, page === 0);
    lock(next, page === pages - 1);
  }

  async function load() {
    const current = ++request;
    for (const { tab, key, value } of tabButtons) tab.element.setAttribute('aria-selected', String(selected[key] === value));
    view(TEXTS.leaderboard.loading);
    try {
      const data = await leaderboard.top(selected.mode, selected.period);
      if (current !== request) return;
      entries = data;
      show(0);
      view(entries.length ? '' : TEXTS.leaderboard.empty);
    } catch (error) {
      console.warn('Bestenliste nicht abrufbar.', error);
      if (current === request) view(TEXTS.leaderboard.offline, true);
    }
  }

  return {
    element,
    buttons: [back, ...tabButtons.map(({ tab }) => tab), previous, next, reload],
    enter: load,
  };
}

/**
 * @param {{ parent: HTMLElement,
 *           game: ReturnType<typeof import('../../game/game.js').createGame>,
 *           storage: ReturnType<typeof import('../../services/storage.js').createStorage>,
 *           leaderboard: ReturnType<typeof import('../../services/leaderboard.js').createLeaderboard>,
 *           onShowCamera: (show: boolean) => void,
 *           appMode?: boolean,
 *           appUpdate?: ReturnType<typeof import('../../services/tablet.js').createAppUpdate>,
 *           onSkinChange: () => void }} options
 */
export function createScreens({ parent, game, storage, leaderboard, onShowCamera, onSkinChange, appMode, appUpdate }) {
  const toast = createToast();
  const screens = {
    menu: createMenu({ game, storage, onShowCamera, appMode, appUpdate }),
    tutorial: createTutorialScreen({ game }),
    playing: createHud(),
    paused: createPause({ game }),
    gameover: createGameOver({ game, storage, leaderboard }),
    leaderboard: createLeaderboardScreen({ game, storage, leaderboard }),
    blades: createBladesScreen({ game, storage, onSkinChange }),
    achievements: createAchievementsScreen({ game, storage }),
  };
  for (const screen of Object.values(screens)) {
    screen.element.hidden = true;
    parent.append(screen.element);
  }

  let shown = null;

  return {
    /** Erfolg oder neue Klinge oben einblenden (nacheinander). */
    announce: toast.add,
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
      if (state === 'menu') toast.clear();
      else if (state === 'playing' || state === 'gameover') toast.update(screen.element, ms);
      const hover = screen?.isTyping?.() ? null : point;
      screen?.buttons.forEach((button) => button.update(hover, ms));
    },
  };
}
