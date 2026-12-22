// =============================================================================
// Online-Bestenliste (Supabase, Tabelle "scores" aus supabase/schema.sql)
// Alle Funktionen werfen bei Problemen einen Fehler; die Bildschirme zeigen dann
// "Bestenliste gerade nicht erreichbar". Das Spiel läuft immer weiter.
// =============================================================================

import { createClient } from '@supabase/supabase-js';
import { GAME_VERSION, LEADERBOARD } from '../config.js';

/** Montag 00:00 Uhr (Zeit des Geräts) der laufenden Woche. */
export function weekStart(now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day;
}

function connect(url, key) {
  if (!url || !key) return null;
  try {
    // .origin: verzeiht eine mitkopierte Endung wie "/rest/v1/".
    return createClient(new URL(url.trim()).origin, key.trim(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch (error) {
    console.warn('Bestenliste: Supabase-Adresse ungültig.', error);
    return null;
  }
}

export function createLeaderboard({
  url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_KEY,
  client = connect(url, key),
  timeoutMs = LEADERBOARD.timeoutMs,
  now = () => new Date(),
} = {}) {
  // Führt eine Anfrage mit Zeitlimit aus.
  async function run(build) {
    if (!client) throw new Error('Bestenliste ist nicht eingerichtet.');
    const result = await build(client.from('scores')).abortSignal(AbortSignal.timeout(timeoutMs));
    if (result.error) throw new Error(result.error.message);
    return result;
  }

  const inPeriod = (query, period) =>
    period === 'week' ? query.gte('created_at', weekStart(now()).toISOString()) : query;

  return {
    async save({ mode, name, score, durationMs }) {
      await run((table) =>
        table.insert({
          mode,
          name,
          score,
          duration_ms: Math.min(Math.max(Math.round(durationMs), 1000), 3_600_000),
          client_version: GAME_VERSION,
        }),
      );
    },
    /** Die besten Einträge: [{ name, score }]. period: 'week' oder 'all' */
    async top(mode, period) {
      const { data } = await run((table) =>
        inPeriod(table.select('name, score').eq('mode', mode), period)
          .order('score', { ascending: false })
          .order('created_at', { ascending: true }) // bei Gleichstand zählt, wer zuerst da war
          .limit(LEADERBOARD.top),
      );
      return data;
    },
    /** Platz einer Punktzahl (Gleichstand = gleicher Platz). */
    async rank(mode, score, period) {
      const { count } = await run((table) =>
        inPeriod(table.select('id', { count: 'exact', head: true }).eq('mode', mode).gt('score', score), period),
      );
      return count + 1;
    },
  };
}
