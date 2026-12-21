// =============================================================================
// Kamera-Modul
// -----------------------------------------------------------------------------
// Startet die Frontkamera, zeigt sie gespiegelt und abgedunkelt im Hintergrund,
// erklärt Fehler auf Deutsch und gibt das <video> samt echter Auflösung nach
// außen (fürs Hand-Tracking in CC-03).
//
// Zustände (state):
//   idle      – noch nicht gestartet, Start-Bildschirm mit Button
//   starting  – Kamera wird gestartet (Browser fragt evtl. nach Erlaubnis)
//   running   – Kamera läuft
//   paused    – Tab/App im Hintergrund, Kamera ist aus (kommt von selbst zurück)
//   error     – Fehler, Fehler-Bildschirm mit "Nochmal versuchen"
// =============================================================================

import { CAMERA } from '../config.js';

export const PRIVACY_TEXT =
  'Das Kamerabild verlässt nie dein Gerät. Gespeichert werden nur dein Spitzname und deine Punkte.';

const START_LABEL = 'Kamera starten';
const RETRY_LABEL = 'Nochmal versuchen';

// Kurze Namen, damit wir unsere eigenen Fehler wie die des Browsers behandeln können.
function namedError(name) {
  return Object.assign(new Error(name), { name });
}

/**
 * Übersetzt einen Kamera-Fehler in eine verständliche deutsche Meldung.
 * Reine Funktion (ohne Browser nötig), damit sie sich testen lässt.
 * @param {{ name?: string } | null | undefined} error
 * @returns {{ kind: string, title: string, text: string, steps: string[] }}
 */
export function describeCameraError(error) {
  switch (error?.name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return {
        kind: 'denied',
        title: 'Kamera nicht erlaubt',
        text: 'Air Chop braucht die Kamera, um deine Hand zu sehen. Du kannst es in den Einstellungen wieder erlauben:',
        steps: [
          'iPad (Safari): Tippe in der Adressleiste auf „aA“, dann auf „Website-Einstellungen“ und stelle „Kamera“ auf „Erlauben“.',
          'Android (Chrome): Tippe in der Adressleiste auf das Symbol links neben der Adresse, dann auf „Berechtigungen“ und erlaube die Kamera.',
          'Lade danach die Seite neu oder tippe auf „Nochmal versuchen“.',
        ],
      };
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return {
        kind: 'notFound',
        title: 'Keine Kamera gefunden',
        text: 'Dieses Gerät hat keine Kamera, oder sie wurde nicht erkannt.',
        steps: ['Prüfe, ob eine Kamera angeschlossen oder eingeschaltet ist, und versuche es nochmal.'],
      };
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return {
        kind: 'inUse',
        title: 'Kamera wird gerade benutzt',
        text: 'Eine andere App oder ein anderer Tab benutzt die Kamera.',
        steps: ['Schließe andere Apps (z. B. Videoanrufe oder die Kamera-App) und tippe dann auf „Nochmal versuchen“.'],
      };
    case 'InsecureContextError':
      return {
        kind: 'insecure',
        title: 'Seite nicht sicher geöffnet',
        text: 'Die Kamera geht nur, wenn die Seite über HTTPS geöffnet ist (die Adresse beginnt mit „https://“).',
        steps: ['Öffne Air Chop über die offizielle https-Adresse des Spiels.'],
      };
    case 'UnsupportedError':
      return {
        kind: 'unsupported',
        title: 'Browser unterstützt die Kamera nicht',
        text: 'Dieser Browser kann die Kamera nicht für Webseiten freigeben.',
        steps: ['Benutze Safari auf dem iPad oder Chrome auf Android und aktualisiere den Browser.'],
      };
    default:
      return {
        kind: 'unknown',
        title: 'Die Kamera startet nicht',
        text: 'Beim Starten der Kamera ist etwas schiefgelaufen.',
        steps: ['Tippe auf „Nochmal versuchen“. Hilft das nicht, lade die Seite neu.'],
      };
  }
}

// Kleiner Helfer: Element mit Klasse und Text bauen.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Baut das Kamera-Modul auf.
 * @param {{ screenParent: HTMLElement }} options  screenParent: hier erscheinen Start- und Fehler-Bildschirm.
 */
export function createCamera({ screenParent }) {
  // --- Video-Element: ganz hinten im Body, füllt den Bildschirm, gespiegelt, abgedunkelt ---
  const video = el('video');
  video.id = 'camera-video';
  video.setAttribute('playsinline', ''); // sonst öffnet iOS das Video im Vollbild-Player
  video.setAttribute('autoplay', '');
  video.muted = true; // auch als Property setzen, iOS beachtet nur diese zuverlässig
  video.setAttribute('muted', '');
  video.style.filter = `brightness(${CAMERA.dimBrightness})`;
  document.body.prepend(video);

  // --- Hochkant-Hinweis (Anzeige per CSS-Media-Query "orientation: portrait") ---
  const rotateHint = el('div', 'rotate-hint');
  rotateHint.setAttribute('role', 'alert');
  rotateHint.append(el('span', 'rotate-hint-icon', '⟳'), el('p', '', 'Bitte Tablet quer drehen'));
  document.body.append(rotateHint);

  // --- Start-/Fehler-Bildschirm ---
  const screen = el('section', 'camera-screen');
  screenParent.append(screen);

  let state = 'idle';
  let stream = null;
  let runId = 0; // erhöht sich bei jedem Start/Stopp, damit veraltete Starts sich selbst abbrechen
  let resumeWhenVisible = false;
  const listeners = new Set();

  function renderScreen(errorInfo) {
    screen.replaceChildren();
    screen.hidden = state === 'running' || state === 'paused';
    if (screen.hidden) return;

    const button = el('button', 'camera-button');
    button.type = 'button';

    if (state === 'error') {
      screen.append(el('h2', 'camera-title', errorInfo.title), el('p', 'camera-text', errorInfo.text));
      if (errorInfo.steps.length) {
        const list = el('ul', 'camera-steps');
        for (const step of errorInfo.steps) list.append(el('li', '', step));
        screen.append(list);
      }
      button.textContent = RETRY_LABEL;
    } else {
      const starting = state === 'starting';
      screen.append(
        el('p', 'camera-text', starting ? 'Kamera wird gestartet … Erlaube den Zugriff, wenn dein Tablet fragt.' : PRIVACY_TEXT),
      );
      button.textContent = START_LABEL;
      button.disabled = starting;
    }
    button.addEventListener('click', () => start());
    screen.append(button);
  }

  function setState(next, errorInfo) {
    state = next;
    renderScreen(errorInfo);
    for (const fn of listeners) fn(state);
  }

  function stopStream() {
    runId++;
    if (stream) for (const track of stream.getTracks()) track.stop();
    stream = null;
    video.srcObject = null;
  }

  function fail(error) {
    stopStream();
    setState('error', describeCameraError(error));
  }

  // quiet = Wiederaufnahme nach Hintergrund: Zustand bleibt "paused", kein Aufblitzen des Start-Bildschirms.
  async function start({ quiet = false } = {}) {
    stopStream();
    const id = runId;
    if (!quiet) setState('starting');

    let newStream;
    try {
      if (window.isSecureContext === false) throw namedError('InsecureContextError');
      if (!navigator.mediaDevices?.getUserMedia) throw namedError('UnsupportedError');
      newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: CAMERA.width }, height: { ideal: CAMERA.height }, frameRate: { ideal: CAMERA.frameRate } },
        audio: false,
      });
    } catch (error) {
      if (id === runId) fail(error);
      return;
    }
    if (id !== runId) {
      // Inzwischen gestoppt (z. B. Tab im Hintergrund): Kamera gleich wieder freigeben.
      for (const track of newStream.getTracks()) track.stop();
      return;
    }

    stream = newStream;
    // Wird die Kamera später von außen weggenommen (andere App), erklären wir das.
    newStream.getVideoTracks()[0]?.addEventListener('ended', () => {
      if (id === runId) fail(namedError('NotReadableError'));
    });
    video.srcObject = newStream;
    try {
      await video.play();
    } catch (error) {
      if (id === runId) fail(error.name === 'NotAllowedError' ? namedError('PlayError') : error);
      return;
    }
    if (id === runId) setState('running');
  }

  // Tab/App im Hintergrund: Kamera abschalten (spart Akku, iOS beendet sie sonst ohnehin).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (state === 'idle' || state === 'error') return; // Kamera war ohnehin nicht an
      resumeWhenVisible = true;
      stopStream(); // bricht auch einen gerade laufenden Start ab
      if (state !== 'paused') setState('paused');
    } else if (resumeWhenVisible) {
      resumeWhenVisible = false;
      start({ quiet: true });
    }
  });

  renderScreen();

  return {
    /** Das <video>-Element mit dem Kamerabild (fürs Hand-Tracking). */
    video,
    /** Echte Auflösung des Kamerabilds in Pixeln (0, solange keine Kamera läuft). */
    getResolution: () => ({ width: video.videoWidth, height: video.videoHeight }),
    /** Aktueller Zustand: idle | starting | running | paused | error */
    getState: () => state,
    /** Meldet jede Zustandsänderung. Gibt eine Funktion zum Abmelden zurück. */
    onStateChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
