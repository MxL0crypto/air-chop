// Misst Bildrate und Hand-Erkennung und halbiert die Effekte, wenn es auf dem Gerät eng wird.
import { QUALITY } from '../config.js';

export function createQuality(settings = QUALITY) {
  let factor = 1; // 1 = volle Effekte
  let fps = 60; // geglättet
  let since = 0; // so lange spricht die Bildrate schon fürs Umschalten (s)

  return {
    /** detections: Hand-Erkennungen in der letzten Sekunde */
    update(seconds, detections = Infinity) {
      if (seconds <= 0 || seconds > 0.25) return; // Aussetzer (Tab-Wechsel) zählen nicht
      fps += (1 / seconds - fps) * Math.min(1, seconds * 4);
      const low = factor === 1;
      const change = low
        ? fps < settings.lowFps || detections < settings.lowDetections
        : fps > settings.highFps && detections >= settings.highDetections;
      since = change ? since + seconds : 0;
      if (since >= (low ? settings.lowAfterSeconds : settings.highAfterSeconds)) {
        factor = low ? settings.reducedFactor : 1;
        since = 0;
      }
    },
    getFactor: () => factor,
  };
}

export const quality = createQuality();
