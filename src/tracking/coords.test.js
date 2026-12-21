import { describe, expect, it } from 'vitest';
import { cameraToScreen } from './coords.js';

const view = { videoWidth: 640, videoHeight: 480, screenWidth: 1280, screenHeight: 960 };

describe('cameraToScreen', () => {
  it('die Bildmitte bleibt in der Bildschirmmitte', () => {
    expect(cameraToScreen({ x: 0.5, y: 0.5 }, view)).toEqual({ x: 640, y: 480 });
  });

  it('spiegelt links und rechts', () => {
    // Hand links im Kamerabild (x = 0) erscheint rechts auf dem Bildschirm
    expect(cameraToScreen({ x: 0, y: 0 }, view)).toEqual({ x: 1280, y: 0 });
    expect(cameraToScreen({ x: 1, y: 1 }, view)).toEqual({ x: 0, y: 960 });
  });

  it('oben bleibt oben (y wird nicht gespiegelt)', () => {
    expect(cameraToScreen({ x: 0.5, y: 0.25 }, view).y).toBe(240);
  });

  it('cover: breiterer Bildschirm schneidet oben und unten ab', () => {
    // Bildschirm 1280x600, Video 640x480: Faktor 2, Bild ist 960 hoch, 180 oben/unten überstehend
    const wide = { videoWidth: 640, videoHeight: 480, screenWidth: 1280, screenHeight: 600 };
    expect(cameraToScreen({ x: 0.5, y: 0.5 }, wide)).toEqual({ x: 640, y: 300 });
    expect(cameraToScreen({ x: 1, y: 0 }, wide)).toEqual({ x: 0, y: -180 });
    expect(cameraToScreen({ x: 0, y: 1 }, wide)).toEqual({ x: 1280, y: 780 });
  });

  it('cover: schmalerer Bildschirm schneidet links und rechts ab', () => {
    // Bildschirm 400x480, Video 640x480: Faktor 1, Bild ist 640 breit, 120 überstehend links/rechts
    const narrow = { videoWidth: 640, videoHeight: 480, screenWidth: 400, screenHeight: 480 };
    expect(cameraToScreen({ x: 1, y: 0.5 }, narrow)).toEqual({ x: -120, y: 240 });
    expect(cameraToScreen({ x: 0, y: 0.5 }, narrow)).toEqual({ x: 520, y: 240 });
  });

  it('Zoom 1,25: die mittleren 80 % füllen den Bildschirm', () => {
    const zoomed = { ...view, zoom: 1.25 };
    // Kamerapunkt bei 10 % (gespiegelt: 90 %) landet genau am rechten Rand
    expect(cameraToScreen({ x: 0.1, y: 0.5 }, zoomed).x).toBeCloseTo(1280, 6);
    expect(cameraToScreen({ x: 0.5, y: 0.1 }, zoomed).y).toBeCloseTo(0, 6);
    // Mitte bleibt Mitte
    expect(cameraToScreen({ x: 0.5, y: 0.5 }, zoomed)).toEqual({ x: 640, y: 480 });
  });

  it('ohne Videogröße (Kamera noch nicht bereit) kommt nichts Ungültiges heraus', () => {
    const p = cameraToScreen({ x: 0.5, y: 0.5 }, { videoWidth: 0, videoHeight: 0, screenWidth: 800, screenHeight: 600 });
    expect(p).toEqual({ x: 400, y: 300 });
  });
});
