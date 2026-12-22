// =============================================================================
// Luft-Knopf ("Hover-Klick")
// -----------------------------------------------------------------------------
// Zeigefinger über den Knopf halten → ein Ring füllt sich in 1 Sekunde → Klick.
// Kein Touch, keine Maus (siehe Spielkonzept).
//
// Schutz vor Versehen: Liegt der Finger schon beim Erscheinen auf dem Knopf, oder
// hat er gerade geklickt, muss er erst einmal weg, bevor der Ring wieder läuft.
// =============================================================================

import { HOVER, UI } from '../config.js';
import { icon as createIcon } from './art.js';

/** Die Zeitlogik ohne Bildschirm, damit sie sich testen lässt. */
export function createDwell(settings = HOVER) {
  let filled = 0; // ms
  let missing = 0; // ms ohne Hand
  let armed = false;

  function reset() {
    filled = 0;
    missing = 0;
    armed = false;
  }

  return {
    reset,
    /**
     * @param {boolean | null} inside  Finger im Knopf? null = keine Hand
     * @param {number} ms              Zeit seit dem letzten Bild
     * @returns {{ progress: number, clicked: boolean }}
     */
    update(inside, ms) {
      let clicked = false;
      if (inside === null) {
        missing += ms;
        if (missing > settings.graceMs) {
          filled = 0;
          armed = true;
        }
      } else if (!inside) {
        missing = 0;
        filled = 0;
        armed = true;
      } else if (armed) {
        missing = 0;
        filled += Math.min(ms, 100); // ein Ruckler darf nicht sofort klicken
        if (filled >= settings.dwellMs) {
          clicked = true;
          filled = 0;
          armed = false;
        }
      }
      return { progress: filled / settings.dwellMs, clicked };
    },
  };
}

/**
 * @param {{ label: string, onClick: () => void, icon?: string, className?: string,
 *           extra?: HTMLElement[] }} options
 *        icon: Kennung aus art.js; extra: weitere Teile unter/neben der Beschriftung
 */
export function createHoverButton({ label, onClick, icon, className = '', extra = [] }) {
  const element = document.createElement('div');
  element.className = `air-button ${className}`.trim();
  element.setAttribute('role', 'button');
  const text = document.createTextNode(label);
  const ring = document.createElement('span');
  ring.className = 'air-ring';
  ring.setAttribute('aria-hidden', 'true');
  element.append(...(icon ? [createIcon(icon)] : []), text, ...extra, ring);
  const dwell = createDwell();
  let pressedMs = 0; // Restzeit des Druckeffekts
  let noticeMs = 0; // Restzeit eines kurzen Hinweises statt der Beschriftung

  function show(progress) {
    element.style.setProperty('--fill', progress);
    element.classList.toggle('is-hover', progress > 0);
  }

  // Der Ring wandert mit dem Finger. Der Knopf ist beim Drüberfahren vergrößert,
  // darum wird in seine unvergrößerten Maße umgerechnet.
  function follow(point, box) {
    const x = ((point.x - box.left) / box.width) * element.offsetWidth - element.clientLeft;
    const y = ((point.y - box.top) / box.height) * element.offsetHeight - element.clientTop;
    element.style.setProperty('--finger-x', `${x}px`);
    element.style.setProperty('--finger-y', `${y}px`);
  }

  return {
    element,
    /** Kurz etwas anderes auf den Knopf schreiben (z. B. "Kommt bald"). */
    notice(message) {
      text.textContent = message;
      noticeMs = UI.noticeMs;
    },
    /** Beim Erscheinen des Bildschirms aufrufen. */
    reset() {
      dwell.reset();
      show(0);
      pressedMs = 0;
      noticeMs = 0;
      text.textContent = label;
      element.classList.remove('is-triggered');
    },
    /**
     * Einmal pro Bild aufrufen, solange der Knopf sichtbar ist.
     * @param {{ x: number, y: number } | null} point  Fingerspitze in CSS-Pixeln
     * @param {number} ms
     */
    update(point, ms) {
      if (noticeMs > 0 && (noticeMs -= ms) <= 0) text.textContent = label;
      if (pressedMs > 0 && (pressedMs -= ms) <= 0) element.classList.remove('is-triggered');
      if (element.getAttribute('aria-disabled') === 'true') {
        dwell.reset();
        show(0);
        return;
      }

      let inside = null;
      let box;
      if (point) {
        box = element.getBoundingClientRect();
        inside = point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom;
      }
      const { progress, clicked } = dwell.update(inside, ms);
      show(progress);
      if (inside && progress > 0) follow(point, box);
      if (clicked) {
        pressedMs = UI.pressMs;
        element.classList.add('is-triggered');
        onClick();
      }
    },
  };
}
