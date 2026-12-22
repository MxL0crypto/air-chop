// =============================================================================
// Die 12 Erfolge (Spielkonzept, Abschnitt 10)
// value(stats, round) sagt, wie weit man ist; ab "goal" ist der Erfolg geschafft.
//   stats: gespeicherte Gesamtzähler einschließlich der laufenden Runde
//   round: das Ergebnis der laufenden Runde (mode.result())
// atEnd: erst am Rundenende prüfbar (bis dahin kann die Bedingung noch kippen).
// unit: nur mit Einheit wird ein Fortschritt angezeigt.
// best: der beste Rundenstand wird für die Anzeige gespeichert.
// Die Kennungen heißen wie die Abzeichen in assets/sprites/erfolge/.
// =============================================================================

import { ACHIEVEMENT_GOALS as GOALS } from '../config.js';

export const MASTER_ID = 'meisterkoch';

const inMode = (round, mode, value) => (round.mode === mode ? (value ?? 0) : 0);
const number = (value) => value.toLocaleString('de-DE');
const fruits = (stats) => stats.totalFruits;
const combo = (stats, round) => round.maxCombo ?? 0;

const LIST = [
  { id: 'erster-schnitt', name: 'Erster Schnitt', description: 'Schneide deine erste Frucht', goal: GOALS.fruitsFirst, value: fruits },
  { id: 'obstsalat', name: 'Obstsalat', description: `${number(GOALS.fruitsSalad)} Früchte insgesamt`, goal: GOALS.fruitsSalad, unit: 'Früchte', value: fruits },
  { id: 'gemuesehaendler', name: 'Gemüsehändler', description: `${number(GOALS.fruitsDealer)} Früchte insgesamt`, goal: GOALS.fruitsDealer, unit: 'Früchte', value: fruits },
  { id: 'dreierpack', name: 'Dreierpack', description: `Eine ${GOALS.comboSmall}er-Combo`, goal: GOALS.comboSmall, value: combo },
  { id: 'combo-koenig', name: 'Combo-König', description: `Eine ${GOALS.comboKing}er-Combo oder mehr`, goal: GOALS.comboKing, value: combo },
  { id: 'kritiker', name: 'Kritiker', description: `${GOALS.criticals} kritische Treffer insgesamt`, goal: GOALS.criticals, unit: 'Treffer', value: (stats) => stats.criticalHits },
  {
    id: 'bombenentschaerfer', name: 'Bombenentschärfer', description: `Klassisch: ${GOALS.defuserScore} Punkte ohne Bombentreffer`,
    goal: GOALS.defuserScore, unit: 'Punkte', best: true, atEnd: true,
    value: (stats, round) => (round.bombHits ? 0 : inMode(round, 'classic', round.score)),
  },
  {
    id: 'ueberlebenskuenstler', name: 'Überlebenskünstler', description: `${GOALS.survivorScore} Punkte in Klassisch`,
    goal: GOALS.survivorScore, unit: 'Punkte',
    value: (stats, round) => Math.max(stats.highscores.classic, inMode(round, 'classic', round.score)),
  },
  {
    // Erst am Ende: Eine Bombe kann die Punkte wieder senken.
    id: 'gegen-die-uhr', name: 'Gegen die Uhr', description: `${GOALS.timedScore} Punkte im Zeitmodus`,
    goal: GOALS.timedScore, unit: 'Punkte', atEnd: true,
    value: (stats, round) => Math.max(stats.highscores.timed, inMode(round, 'timed', round.score)),
  },
  {
    id: 'power-spieler', name: 'Power-Spieler', description: `Alle ${GOALS.powerupKinds} Power-ups in einer Arcade-Runde`,
    goal: GOALS.powerupKinds, unit: 'Power-ups', best: true,
    value: (stats, round) => round.powerups?.length ?? 0,
  },
  {
    id: 'eiskalt', name: 'Eiskalt', description: `${GOALS.frostFruits} Früchte in einer Frost-Zeitlupe`,
    goal: GOALS.frostFruits, unit: 'Früchte', best: true,
    value: (stats, round) => round.frostFruits ?? 0,
  },
];

export const ACHIEVEMENTS = [
  ...LIST,
  {
    id: MASTER_ID, name: 'Meisterkoch', description: 'Schaffe alle anderen Erfolge',
    goal: LIST.length, unit: 'Erfolge',
    value: (stats) => LIST.filter(({ id }) => stats.achievements.includes(id)).length,
  },
];

/** Wie weit ist man bei einem Erfolg? (0 bis goal, für den Erfolge-Bildschirm) */
export function achievementProgress(data, achievement) {
  if (data.achievements.includes(achievement.id)) return achievement.goal;
  const value = achievement.best ? (data.progress[achievement.id] ?? 0) : achievement.value(data, {});
  return Math.min(value, achievement.goal);
}

/**
 * Prüft alle offenen Erfolge und speichert die neu geschafften.
 * Am Rundenende VOR recordRound aufrufen, sonst zählt die Runde doppelt.
 * @param {ReturnType<typeof import('./storage.js').createStorage>} storage
 * @param {object} round  mode.result()
 * @returns {typeof ACHIEVEMENTS} die neu geschafften
 */
export function checkAchievements(storage, round, { ended = false } = {}) {
  const data = storage.get();
  const stats = {
    ...data,
    totalFruits: data.totalFruits + (round.fruits ?? 0),
    criticalHits: data.criticalHits + (round.criticals ?? 0),
    achievements: [...data.achievements],
  };
  const earned = [];
  let changed = false;
  for (const achievement of ACHIEVEMENTS) {
    const { id, goal } = achievement;
    if (stats.achievements.includes(id) || (achievement.atEnd && !ended)) continue;
    const value = achievement.value(stats, round); // Meisterkoch steht zuletzt und sieht die neuen mit
    if (value >= goal) {
      earned.push(achievement);
      stats.achievements.push(id);
    }
    if (ended && achievement.best && value > (data.progress[id] ?? 0)) {
      data.progress[id] = Math.min(value, goal);
      changed = true;
    }
  }
  if (earned.length || changed) {
    data.achievements = stats.achievements;
    storage.save(data);
  }
  return earned;
}
