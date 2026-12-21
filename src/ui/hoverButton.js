// =============================================================================
// Luft-Knopf ("Hover-Klick")
// -----------------------------------------------------------------------------
// Zeigefinger über den Knopf halten → ein Ring füllt sich in 1 Sekunde → Klick.
// Kein Touch, keine Maus (siehe Spielkonzept).
//
// Schutz vor Versehen: Liegt der Finger schon beim Erscheinen auf dem Knopf, oder
// hat er gerade geklickt, muss er erst einmal weg, bevor der Ring wieder läuft.
// =============================================================================

import { HOVER } from '../config.js';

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
 * @param {{ label: string, onClick: () => void }} options
 */
export function createHoverButton({ label, onClick }) {
  const element = document.createElement('div');
  element.className = 'air-button';
  element.setAttribute('role', 'button');
  const ring = document.createElement('span');
  ring.className = 'air-ring';
  element.append(label, ring);
  const dwell = createDwell();

  function show(progress) {
    element.style.setProperty('--progress', progress);
    element.classList.toggle('is-hover', progress > 0);
  }

  return {
    element,
    /** Beim Erscheinen des Bildschirms aufrufen. */
    reset() {
      dwell.reset();
      show(0);
    },
    /**
     * Einmal pro Bild aufrufen, solange der Knopf sichtbar ist.
     * @param {{ x: number, y: number } | null} point  Fingerspitze in CSS-Pixeln
     * @param {number} ms
     */
    update(point, ms) {
      let inside = null;
      if (point) {
        const box = element.getBoundingClientRect();
        inside = point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom;
      }
      const { progress, clicked } = dwell.update(inside, ms);
      show(progress);
      if (clicked) onClick();
    },
  };
}
