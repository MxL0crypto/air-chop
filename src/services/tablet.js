// =============================================================================
// Tablet-Feinschliff: App-Modus, Gesten sperren, Vollbild, Bildschirm wach halten,
// Service Worker (schneller Start und Update-Hinweis).
// =============================================================================

/** Läuft Air Chop schon als App vom Home-Bildschirm? */
export function isAppMode(win = window) {
  return (
    win.navigator.standalone === true || // iPad
    win.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
  );
}

/** Kein Gummiband, kein Zoomen, kein Langdruck-Menü (Ergänzung zu touch-action im CSS). */
export function lockGestures(doc) {
  const stop = (event) => event.preventDefault();
  doc.addEventListener('touchmove', stop, { passive: false });
  doc.addEventListener('gesturestart', stop); // Zwei-Finger-Zoom in iOS-Safari
  doc.addEventListener('contextmenu', (event) => {
    if (event.target.tagName !== 'INPUT') event.preventDefault();
  });
  // iOS schiebt die Seite für die Tastatur hoch und manchmal nicht zurück.
  doc.addEventListener('focusout', () => doc.defaultView.scrollTo(0, 0));
}

/**
 * Android: Vollbild. Der Browser erlaubt das nur direkt nach einem Tipp, nicht nach
 * einem Luft-Klick. Darum beim Tipp auf "Kamera starten" (und bei jedem späteren Tipp,
 * falls man das Vollbild verlassen hat). Das iPad bekommt Vollbild über die App.
 */
export function enableFullscreen(doc, nav) {
  if (!/Android/.test(nav.userAgent)) return;
  doc.addEventListener('click', (event) => {
    if (doc.fullscreenElement || event.target.closest?.('form')) return; // nicht beim Tippen des Namens
    doc.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {});
  });
}

/** Hält den Bildschirm an, solange set(true) gilt. */
export function createWakeLock(nav = navigator, doc = document) {
  let wanted = false;
  let lock = null;
  let pending = false;

  async function acquire() {
    if (!wanted || lock || pending || doc.hidden || !nav.wakeLock) return;
    pending = true;
    try {
      const next = await nav.wakeLock.request('screen');
      next.addEventListener('release', () => {
        if (lock === next) lock = null;
      });
      lock = next;
    } catch (error) {
      console.warn('Bildschirm kann nicht wach gehalten werden.', error); // z. B. Energiesparmodus
    }
    pending = false;
    if (!wanted) release(); // inzwischen nicht mehr gewünscht
  }

  function release() {
    lock?.release().catch(() => {});
    lock = null;
  }

  // Beim Verlassen der App gibt der Browser die Sperre frei: beim Zurückkommen neu holen.
  doc.addEventListener('visibilitychange', acquire);

  return {
    set(on) {
      wanted = on;
      if (on) acquire();
      else release();
    },
  };
}

/**
 * Meldet den Service Worker an und merkt sich, ob eine neue Version bereitliegt.
 * Ohne "Neu laden" kommt sie beim nächsten Start der App von selbst.
 */
export function createAppUpdate({ enabled, nav = navigator, doc = document, reload = () => location.reload() }) {
  let waiting = null;
  let dismissed = false;

  function watch(registration) {
    // Beim allerersten Besuch gibt es noch keine alte Version: dann nichts melden.
    const found = (worker) => {
      if (worker && nav.serviceWorker.controller) waiting = worker;
    };
    const follow = (worker) => {
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed') found(worker);
      });
    };
    found(registration.waiting);
    follow(registration.installing);
    registration.addEventListener('updatefound', () => follow(registration.installing));
    // Eine App bleibt oft tagelang offen: beim Zurückkommen nach Neuem fragen.
    doc.addEventListener('visibilitychange', () => {
      if (!doc.hidden) registration.update().catch(() => {});
    });
  }

  if (enabled && nav.serviceWorker) {
    nav.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then(watch)
      .catch((error) => console.warn('Service Worker nicht möglich.', error));
  }

  return {
    isReady: () => waiting !== null && !dismissed,
    dismiss() {
      dismissed = true;
    },
    apply() {
      if (!waiting) return;
      waiting.addEventListener('statechange', () => {
        if (waiting.state === 'activated') reload();
      });
      waiting.postMessage('skipWaiting');
    },
  };
}
