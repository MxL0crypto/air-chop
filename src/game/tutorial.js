// =============================================================================
// Tutorial: Hand zeigen → Zielen → Probe-Schnitt → Bombe → Fertig
// Jeder Schritt geht von selbst weiter, sobald die Aufgabe geschafft ist.
// Frucht und Bombe schweben (ohne Schwerkraft) auf einem normalen Spielfeld.
// =============================================================================

import { FRUIT, TUTORIAL } from '../config.js';
import { createField } from './field.js';
import { createFruit, segmentHitsFruit } from './entities/fruit.js';
import { createBomb } from './entities/bomb.js';
import { FRUIT_TYPES } from './fruitTypes.js';

export const TUTORIAL_STEPS = ['hand', 'aim', 'cut', 'bomb', 'done'];

const INK = '#2B1708';
const PRIMARY = '#FFD23F';
const SUCCESS = '#7ED957';

export function createTutorial({ onDone, settings = TUTORIAL }) {
  let index = 0;
  let time; // ms im aktuellen Schritt
  let held; // ms, die die Aufgabe schon erfüllt wird
  let away; // ms ohne Erfüllung (kurze Aussetzer zählen nicht)
  let success; // ms seit geschafft, null = noch nicht
  let slow; // ms, die der Finger langsam auf der Frucht liegt
  let tips;
  let tooSlow;
  let retry; // Restzeit, bis die Bombe nach einem Treffer wiederkommt (ms)
  let done = false;
  let field;
  let aspect = 4 / 3;

  const step = () => TUTORIAL_STEPS[index];

  const floating = () => ({ x: aspect / 2, y: settings.objectY, gravity: 0 });
  const addBomb = () => field.add(createBomb(floating()));

  function enter(next) {
    index = next;
    time = held = away = slow = retry = 0;
    success = null;
    tips = tooSlow = false;
    field = createField({
      spawner: { update: () => [] },
      onCut: () => {
        success = 0;
      },
      onMissed: () => {},
      onBombCut: () => {
        retry = settings.retryMs;
        held = 0;
      },
    });
    field.resize(aspect, 1);
    if (step() === 'cut') field.add(createFruit({ type: FRUIT_TYPES[0], ...floating() }));
    if (step() === 'bomb') addBomb();
  }

  enter(0);

  // Zählt, wie lange "ok" gilt. Kurze Aussetzer unterbrechen nicht.
  function hold(ok, ms) {
    if (ok) {
      held += ms;
      away = 0;
    } else if ((away += ms) > settings.graceMs) held = 0;
  }

  const target = (width, height) => ({
    x: width * settings.target.x,
    y: height * settings.target.y,
    radius: height * settings.target.radius,
  });

  return {
    get field() {
      return field;
    },
    getStep: step,
    /** Was die Anzeige wissen muss. */
    view: () => ({
      step: step(),
      number: index + 1,
      ready: success !== null,
      tips,
      tooSlow,
      bombHit: retry > 0,
    }),
    /**
     * Einmal pro Bild aufrufen.
     * @param {number} ms  Zeit seit dem letzten Bild
     * @param {{ point: {x:number,y:number} | null, segments: object[], sharp: boolean,
     *           cutId: number, width: number, height: number }} input  in Pixeln
     */
    update(ms, { point, segments, sharp, cutId, width, height }) {
      aspect = width / height;
      field.resize(width, height);
      const current = step();
      // Frucht und Bombe bleiben auch nach dem Drehen oder Größenändern in der Mitte.
      for (const body of field.getFruits()) body.x = body.prevX = aspect / 2;
      field.step(ms / 1000);
      time += ms;

      if (current === 'done') {
        if (time >= settings.doneMs && !done) {
          done = true;
          onDone();
        }
        return;
      }

      if (success !== null) {
        success += ms;
        if (success >= settings.successMs) enter(index + 1);
        return;
      }

      if (current === 'hand') {
        hold(point !== null, ms);
        tips = time >= settings.tipsAfterMs;
        if (held >= settings.handMs) success = 0;
      } else if (current === 'aim') {
        const goal = target(width, height);
        hold(point !== null && !sharp && Math.hypot(point.x - goal.x, point.y - goal.y) <= goal.radius, ms);
        if (held >= settings.aimMs) success = 0;
      } else if (current === 'cut') {
        field.cut(segments, height, sharp ? cutId : null);
        // Die Hälften sollen herunterfallen, obwohl die Frucht geschwebt hat.
        for (const half of field.getHalves()) half.gravity = FRUIT.gravity;
        const at = point && { x: point.x / height, y: point.y / height };
        const touching = !sharp && at !== null && field.getFruits().some((fruit) => segmentHitsFruit(at, at, fruit));
        slow = touching ? slow + ms : 0;
        if (slow >= settings.slowHintMs) tooSlow = true;
      } else if (retry > 0) {
        if ((retry -= ms) <= 0) {
          retry = 0; // sonst zählt die Zeit nach einem Treffer nie mehr
          addBomb();
        }
      } else {
        field.cut(segments, height, sharp ? cutId : null);
        // Die Zeit läuft nur mit sichtbarer Hand, sonst wäre Wegnehmen schon bestanden.
        if (point && retry === 0) held += ms;
        if (held >= settings.bombMs) success = 0;
      }
    },
    /** Kreise für "Hand zeigen" und "Zielen" (Frucht und Bombe zeichnet das Spielfeld). */
    draw(ctx, width, height) {
      const current = step();
      if (current !== 'hand' && current !== 'aim') return;
      const goal = current === 'aim' ? target(width, height) : { x: width / 2, y: height / 2, radius: height * 0.2 };
      const progress = success !== null ? 1 : held / (current === 'aim' ? settings.aimMs : settings.handMs);
      const ring = (color, lineWidth, share) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.arc(goal.x, goal.y, goal.radius, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
        ctx.stroke();
      };
      ctx.save();
      ring(INK, 22, 1);
      ring(success !== null ? SUCCESS : PRIMARY, 12, 1);
      ring(SUCCESS, 12, Math.min(progress, 1));
      ctx.restore();
    },
  };
}
