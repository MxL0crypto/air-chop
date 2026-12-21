// =============================================================================
// Power-ups (nur Arcade): Frost, Gold und Wirbel
// Sie fliegen wie Früchte. Hier liegen: die drei Sorten, welche gerade wirken,
// und wann was geworfen wird.
// =============================================================================

import { ARCADE, FRUIT } from '../../config.js';
import { createSpawner } from '../spawner.js';
import { FRUIT_TYPES } from '../fruitTypes.js';
import { createFruit } from './fruit.js';
import { TEXTS } from '../../ui/texte.js';

const INK = '#2B1708';
const { size, hitScale } = ARCADE.powerups;

// id = Dateiname der Grafik. color wie in DESIGN.md (--color-frost / -gold / -whirl).
const powerup = (id, letter, color, skin) => ({
  id,
  name: TEXTS.powerups[id],
  letter,
  color,
  skin, // Farbe der Platzhalter-Frucht
  juice: color,
  width: size,
  height: size,
  hitScale,
  points: 0,
});

export const POWERUP_TYPES = [
  powerup('frost', 'F', '#A7EAFF', '#36BAF3'),
  powerup('gold', 'G', '#FFC04D', '#FFD23F'),
  powerup('wirbel', 'W', '#CFABFF', '#8A4FBF'),
];

/** flight: x, y, vx, vy, gravity, spin (wie bei createFruit). */
export function createPowerup(type, flight) {
  return { ...createFruit({ ...flight, type }), isPowerup: true };
}

/** Platzhalter ohne SVG: Frucht mit Leuchtring und Buchstabe. side: -1 / 1 = Hälfte. */
export function drawPowerupShape(ctx, type, side, unit) {
  const outer = (type.width * unit) / 2;
  ctx.save();
  if (side !== 0) {
    ctx.beginPath();
    ctx.rect(side < 0 ? -outer : 0, -outer, outer, outer * 2);
    ctx.clip();
  }
  const base = ctx.globalAlpha;
  ctx.fillStyle = type.color;
  ctx.globalAlpha = base * 0.4;
  ctx.beginPath();
  ctx.arc(0, 0, outer, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = base;
  ctx.fillStyle = type.skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(3, unit * 0.008);
  ctx.beginPath();
  ctx.arc(0, 0, outer * 0.68, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.font = `800 ${Math.round(outer * 0.8)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeText(type.letter, 0, 0);
  ctx.fillStyle = '#FFF1CC';
  ctx.fillText(type.letter, 0, 0);
  ctx.restore();
}

/** Welche Power-ups gerade wirken und wie lange noch. Läuft in echter Zeit. */
export function createPowerupTimers(settings = ARCADE.powerups) {
  const active = new Map(); // id → { left, total } in Sekunden

  return {
    /** Schon aktiv = Zeit verlängern, der Balken ist dann wieder voll. */
    activate(id) {
      const left = (active.get(id)?.left ?? 0) + settings[id].seconds;
      active.set(id, { left, total: left });
    },
    update(realDt) {
      for (const [id, timer] of active) {
        timer.left -= realDt;
        if (timer.left <= 1e-6) active.delete(id);
      }
    },
    clear: () => active.clear(),
    isActive: (id) => active.has(id),
    /** Für die Anzeige, immer in derselben Reihenfolge. fraction: 1 = gerade erst gestartet. */
    list: () =>
      POWERUP_TYPES.filter((type) => active.has(type.id)).map(({ id, name, color }) => {
        const { left, total } = active.get(id);
        return { id, name, color, secondsLeft: left, fraction: left / total };
      }),
  };
}

/**
 * Der Werfer für Arcade: normale Wellen, dazu alle paar Sekunden ein Power-up.
 * Während "Wirbel" kommen stattdessen nur Früchte von links und rechts.
 */
export function createArcadeSpawner({ timers, settings = ARCADE, random = Math.random }) {
  const rules = settings.powerups;
  const waves = createSpawner({ settings: settings.spawn, bombs: settings.bombs, random });
  const between = ([min, max]) => min + random() * (max - min);
  let wait = between(rules.interval); // Sekunden bis zum nächsten Power-up
  let bag = []; // jede Sorte einmal, dann neu gemischt: so kommen alle drei dran
  let sideWait = 0;
  let fromLeft = true;

  function nextType() {
    if (bag.length === 0) bag = [...POWERUP_TYPES];
    return bag.splice(Math.floor(random() * bag.length), 1)[0];
  }

  function fromSide(aspect) {
    const { startHeight, up, across } = rules.wirbel;
    const type = FRUIT_TYPES[Math.floor(random() * FRUIT_TYPES.length)];
    const radius = Math.max(type.width, type.height) / 2;
    const direction = fromLeft ? 1 : -1;
    const x = fromLeft ? -radius : aspect + radius; // knapp neben dem Bildschirm
    fromLeft = !fromLeft;
    return createFruit({
      type,
      x,
      y: between(startHeight),
      vx: direction * between(across) * aspect,
      vy: -between(up),
      gravity: FRUIT.gravity,
      spin: (random() * 2 - 1) * FRUIT.maxSpin * Math.PI * 2,
    });
  }

  return {
    update(dt, aspect) {
      const thrown = [];
      if (timers.isActive('wirbel')) {
        sideWait -= dt;
        while (sideWait <= 0) {
          thrown.push(fromSide(aspect));
          sideWait += rules.wirbel.throwEvery;
        }
      } else {
        sideWait = 0; // beim nächsten Wirbel sofort loslegen
        thrown.push(...waves.update(dt, aspect));
      }
      wait -= dt;
      if (wait <= 0) {
        const type = nextType();
        thrown.push(createPowerup(type, waves.flight(aspect, type.width / 2)));
        wait += between(rules.interval);
      }
      return thrown;
    },
  };
}
