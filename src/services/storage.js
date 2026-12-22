// =============================================================================
// Speicherung auf dem Gerät (localStorage)
// -----------------------------------------------------------------------------
// Alles liegt in EINEM Eintrag "airchop.v1" mit Versionsnummer.
// Beim Lesen wird jedes Feld einzeln geprüft: Fehlt etwas oder ist es kaputt,
// gilt der Standardwert. So stürzt das Spiel nie wegen alter oder falscher Daten ab.
// =============================================================================

export const STORAGE_KEY = 'airchop.v1';
export const STORAGE_VERSION = 1;

/** Frische Standardwerte (jedes Mal ein neues Objekt). */
export function defaultData() {
  return {
    version: STORAGE_VERSION,
    nickname: '',
    highscores: { classic: 0, timed: 0, arcade: 0 },
    totalPoints: 0,
    totalFruits: 0,
    criticalHits: 0,
    achievements: [], // Kennungen der erreichten Erfolge
    progress: {}, // bester Stand je Erfolg, der in einer Runde geschafft werden muss
    skin: 'classic',
    settings: { showCamera: true },
    tutorialSeen: false,
    installHintSeen: false,
  };
}

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const count = (value, fallback) => (Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback);
const text = (value, fallback) => (typeof value === 'string' ? value : fallback);
const flag = (value, fallback) => (typeof value === 'boolean' ? value : fallback);

/** Macht aus beliebigen Daten einen vollständigen, gültigen Datensatz. */
export function sanitize(raw) {
  const fallback = defaultData();
  if (!isObject(raw)) return fallback;
  const highscores = isObject(raw.highscores) ? raw.highscores : {};
  const settings = isObject(raw.settings) ? raw.settings : {};
  return {
    version: STORAGE_VERSION,
    nickname: text(raw.nickname, fallback.nickname).slice(0, 16),
    highscores: {
      classic: count(highscores.classic, 0),
      timed: count(highscores.timed, 0),
      arcade: count(highscores.arcade, 0),
    },
    totalPoints: count(raw.totalPoints, 0),
    totalFruits: count(raw.totalFruits, 0),
    criticalHits: count(raw.criticalHits, 0),
    achievements: Array.isArray(raw.achievements)
      ? [...new Set(raw.achievements.filter((id) => typeof id === 'string'))]
      : [],
    progress: isObject(raw.progress)
      ? Object.fromEntries(Object.entries(raw.progress).map(([id, value]) => [id, count(value, 0)]))
      : {},
    skin: text(raw.skin, fallback.skin),
    settings: { showCamera: flag(settings.showCamera, fallback.settings.showCamera) },
    tutorialSeen: flag(raw.tutorialSeen, fallback.tutorialSeen),
    installHintSeen: flag(raw.installHintSeen, fallback.installHintSeen),
  };
}

// Schon der Zugriff auf localStorage kann einen Fehler werfen (z. B. Cookies gesperrt).
function browserStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * @param {Pick<Storage, 'getItem' | 'setItem'> | null} [backend]  für Tests austauschbar
 */
export function createStorage(backend = browserStorage()) {
  // Zwischenspeicher: gilt auch dann weiter, wenn das Gerät nicht speichern kann.
  let data = read();

  function read() {
    try {
      return sanitize(JSON.parse(backend?.getItem(STORAGE_KEY) ?? 'null'));
    } catch (error) {
      console.warn('Speicherstand unlesbar, nehme Standardwerte.', error);
      return defaultData();
    }
  }

  /** Speichert. Gibt false zurück, wenn das Gerät es nicht zulässt. */
  function save(next) {
    data = sanitize(next);
    try {
      if (!backend) return false;
      backend.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.warn('Speichern auf dem Gerät nicht möglich.', error);
      return false;
    }
  }

  return {
    /** Kopie der gespeicherten Daten. */
    get: () => structuredClone(data),
    save,
    /** Daten ändern und speichern: update((d) => { d.nickname = 'Max'; }) */
    update(change) {
      const draft = structuredClone(data);
      change(draft);
      return save(draft);
    },
  };
}
