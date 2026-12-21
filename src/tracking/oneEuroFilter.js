// =============================================================================
// One-Euro-Filter
// -----------------------------------------------------------------------------
// Glättet ein zitterndes Signal (hier: die Position der Zeigefingerspitze).
// Idee: Bewegt sich der Finger kaum, wird stark geglättet (kein Zittern).
// Bewegt er sich schnell, wird kaum geglättet (keine spürbare Verzögerung).
// Quelle: Casiez, Roussel, Vogel – "1 € Filter" (2012).
// =============================================================================

// Tiefpass-Faktor (0..1): je größer, desto näher am neuen Messwert.
function smoothingFactor(cutoff, dt) {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
}

/**
 * Filter für eine einzelne Zahl (z. B. x).
 * @param {{ minCutoff: number, beta: number, dCutoff: number }} params
 */
export function createOneEuroFilter({ minCutoff, beta, dCutoff }) {
  let prevRaw = null; // letzter Messwert (roh)
  let prevValue = 0; // letzter geglätteter Wert
  let prevSpeed = 0; // letzte geglättete Geschwindigkeit
  let prevTime = 0;

  return {
    /**
     * @param {number} value  neuer Messwert
     * @param {number} time   Zeitpunkt in Sekunden (muss steigen)
     * @returns {number} geglätteter Wert
     */
    filter(value, time) {
      if (prevRaw === null) {
        prevRaw = value;
        prevValue = value;
        prevTime = time;
        return value;
      }
      const dt = time - prevTime;
      if (dt <= 0) return prevValue; // gleicher Zeitpunkt: nichts Neues zu berechnen

      const speed = (value - prevRaw) / dt;
      prevSpeed += smoothingFactor(dCutoff, dt) * (speed - prevSpeed);
      const cutoff = minCutoff + beta * Math.abs(prevSpeed);
      prevValue += smoothingFactor(cutoff, dt) * (value - prevValue);

      prevRaw = value;
      prevTime = time;
      return prevValue;
    },
    /** Vergisst alles (z. B. wenn die Hand verschwindet), der nächste Wert startet frisch. */
    reset() {
      prevRaw = null;
    },
  };
}

/** Zwei Filter für einen Punkt (x und y). */
export function createPointFilter(params) {
  const fx = createOneEuroFilter(params);
  const fy = createOneEuroFilter(params);
  return {
    filter: (point, time) => ({ x: fx.filter(point.x, time), y: fy.filter(point.y, time) }),
    reset() {
      fx.reset();
      fy.reset();
    },
  };
}
