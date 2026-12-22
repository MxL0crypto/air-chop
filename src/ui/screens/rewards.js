// =============================================================================
// Belohnungen anzeigen: Meldung oben, Klingen-Bildschirm, Erfolge-Bildschirm.
// =============================================================================

import { UI } from '../../config.js';
import { ACHIEVEMENTS, achievementProgress } from '../../services/achievements.js';
import { SKINS, activeSkin, isUnlocked } from '../../services/skins.js';
import { createHoverButton } from '../hoverButton.js';
import { pop } from '../art.js';
import { TEXTS } from '../texte.js';

const sprites = (files) =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.svg', ''), url]));
const BADGES = sprites(import.meta.glob('../../assets/sprites/erfolge/*.svg', { eager: true, query: '?url', import: 'default' }));
const BLADES = sprites(import.meta.glob('../../assets/sprites/klinge/*.svg', { eager: true, query: '?url', import: 'default' }));

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

function image(src, className, alt = '') {
  const node = el('img', className);
  if (src) node.src = src;
  node.alt = alt;
  return node;
}

/** Bild zu einer Belohnung: Abzeichen oder Klingen-Vorschau. */
export const rewardImage = (reward, alt) =>
  reward.kind === 'skin' ? image(BLADES[reward.file], 'reward-blade', alt) : image(BADGES[reward.id], 'reward-badge', alt);

/** Die Meldung oben: eine nach der anderen, je UI.toastMs lang. */
export function createToast() {
  const element = el('div', 'achievement-toast');
  element.setAttribute('role', 'status');
  element.hidden = true;
  let queue = [];
  let left = 0;

  return {
    add: (reward) => queue.push(reward),
    clear() {
      queue = [];
      left = 0;
      element.hidden = true;
    },
    /** parent: der sichtbare Bildschirm (im Spiel weicht die Meldung den Power-ups aus). */
    update(parent, ms) {
      if (element.parentNode !== parent) {
        parent.append(element);
        element.style.top = parent.classList.contains('screen-playing') ? '' : '2cqh';
      }
      if (left > 0 && (left -= ms) <= 0) element.hidden = true;
      if (left > 0 || queue.length === 0) return;
      const reward = queue.shift();
      const title = el('strong', '', TEXTS.rewards[reward.kind]);
      element.replaceChildren(rewardImage(reward), el('div', '', title, reward.name));
      element.hidden = false;
      pop(element);
      left = UI.toastMs;
    },
  };
}

// Kopfzeile wie bei der Bestenliste: Zurück, Überschrift, Zähler.
function createHead(game, title) {
  const back = createHoverButton({ label: TEXTS.menu.back, icon: 'back', onClick: () => game.toMenu() });
  const count = el('span', 'collection-count');
  return { element: el('div', 'collection-head', back.element, el('h2', 'screen-title', title), count), back, count };
}

export function createBladesScreen({ game, storage, onSkinChange }) {
  const head = createHead(game, TEXTS.blades.title);
  // Die Klinge selbst zeichnet die Canvas: Sie folgt hier wie überall dem Finger.
  const previewImage = image('', 'skin-live-image');
  const previewName = el('strong');
  const preview = el('div', 'skin-live', previewImage, el('p', '', previewName, ` · ${TEXTS.blades.preview}`));

  const cards = SKINS.map((skin) => {
    const info = el('span', 'skin-info');
    const lock = image(BLADES.schloss, 'skin-lock');
    const button = createHoverButton({
      label: skin.name,
      className: 'skin-button',
      extra: [el('span', 'skin-sample', image(BLADES[skin.file], 'skin-preview'), lock), info],
      onClick: () => {
        storage.update((data) => {
          data.skin = skin.id;
        });
        onSkinChange();
        show();
      },
    });
    return { skin, button, info, lock };
  });

  function show() {
    const data = storage.get();
    const active = activeSkin(data);
    head.count.textContent = TEXTS.blades.total(data.totalPoints);
    previewImage.src = BLADES[active.file];
    previewName.textContent = active.name;
    for (const { skin, button, info, lock } of cards) {
      const free = isUnlocked(skin, data);
      button.element.setAttribute('aria-disabled', String(!free));
      button.element.setAttribute('aria-pressed', String(skin === active));
      lock.hidden = free;
      if (free) info.textContent = skin === active ? TEXTS.blades.selected : TEXTS.blades.available;
      else if (skin.points) info.textContent = TEXTS.blades.pointsLeft(skin.points - data.totalPoints);
      else info.textContent = TEXTS.blades.needs(ACHIEVEMENTS.find(({ id }) => id === skin.achievement).name);
    }
  }

  const grid = el('div', 'skin-grid', ...cards.map(({ button }) => button.element));
  return {
    element: el('section', 'screen screen-skins', head.element, preview, grid),
    buttons: [head.back, ...cards.map(({ button }) => button)],
    enter: show,
  };
}

export function createAchievementsScreen({ game, storage }) {
  const head = createHead(game, TEXTS.achievements.title);
  const list = el('ul', 'achievement-list');

  function card(achievement, data) {
    const { id, name, description, goal, unit } = achievement;
    const earned = data.achievements.includes(id);
    const item = el('li', earned ? 'achievement is-earned' : 'achievement', image(BADGES[id], 'reward-badge'), el('strong', '', name));
    item.setAttribute('aria-label', `${name}, ${earned ? TEXTS.achievements.done : TEXTS.achievements.open}`);
    if (earned) {
      item.append(el('p', '', TEXTS.achievements.done));
      return item;
    }
    item.append(el('p', '', description));
    if (unit) {
      const value = achievementProgress(data, achievement);
      const bar = el('span', 'achievement-progress', TEXTS.achievements.progress(value, goal, unit));
      bar.style.setProperty('--progress', value / goal);
      item.append(bar);
    }
    return item;
  }

  return {
    element: el('section', 'screen screen-achievements', head.element, list),
    buttons: [head.back],
    enter() {
      const data = storage.get();
      const done = ACHIEVEMENTS.filter(({ id }) => data.achievements.includes(id)).length;
      head.count.textContent = TEXTS.achievements.count(done, ACHIEVEMENTS.length);
      list.replaceChildren(...ACHIEVEMENTS.map((achievement) => card(achievement, data)));
    },
  };
}
