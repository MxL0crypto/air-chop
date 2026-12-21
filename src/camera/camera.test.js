import { describe, it, expect } from 'vitest';
import { describeCameraError } from './camera.js';
import { CAMERA } from '../config.js';

describe('describeCameraError', () => {
  const kindOf = (name) => describeCameraError({ name }).kind;

  it('erkennt die vier wichtigen Fälle', () => {
    expect(kindOf('NotAllowedError')).toBe('denied');
    expect(kindOf('NotFoundError')).toBe('notFound');
    expect(kindOf('NotReadableError')).toBe('inUse');
    expect(kindOf('InsecureContextError')).toBe('insecure');
  });

  it('erklärt bei abgelehnter Erlaubnis Safari (iPad) und Chrome (Android)', () => {
    const { steps } = describeCameraError({ name: 'NotAllowedError' });
    expect(steps.join(' ')).toContain('Safari');
    expect(steps.join(' ')).toContain('Chrome');
  });

  it('hat für unbekannte Fehler (auch null) eine Meldung', () => {
    expect(describeCameraError(new Error('?')).kind).toBe('unknown');
    expect(describeCameraError(null).kind).toBe('unknown');
  });

  it('liefert immer Titel und Text', () => {
    for (const name of ['NotAllowedError', 'NotFoundError', 'NotReadableError', 'InsecureContextError', 'UnsupportedError', 'x']) {
      const info = describeCameraError({ name });
      expect(info.title.length).toBeGreaterThan(0);
      expect(info.text.length).toBeGreaterThan(0);
    }
  });
});

describe('CAMERA-Config', () => {
  it('hat eine Helligkeit zwischen 0 und 1', () => {
    expect(CAMERA.dimBrightness).toBeGreaterThan(0);
    expect(CAMERA.dimBrightness).toBeLessThanOrEqual(1);
  });
});
