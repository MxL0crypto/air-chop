-- =============================================================================
-- Air Chop – Online-Bestenliste
-- Im Supabase-Dashboard: SQL Editor → neue Abfrage → alles einfügen → "Run".
-- Darf mehrmals ausgeführt werden, vorhandene Einträge bleiben erhalten.
-- =============================================================================

create table if not exists public.scores (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  mode           text    not null check (mode in ('classic', 'timed', 'arcade')),
  name           text    not null check (name = btrim(name) and name ~ '^[A-Za-zÄÖÜäöüß0-9 _-]{2,16}$'),
  score          integer not null check (score between 0 and 5000),
  duration_ms    integer not null check (duration_ms between 1000 and 3600000),
  client_version text    not null check (char_length(client_version) between 1 and 20)
);

-- Schnelle Top-20-Abfragen je Modus.
create index if not exists scores_mode_score_idx on public.scores (mode, score desc, created_at);

-- Row Level Security: Ohne ausdrückliche Regel ist alles verboten.
alter table public.scores enable row level security;

drop policy if exists "Jeder darf lesen" on public.scores;
create policy "Jeder darf lesen" on public.scores
  for select to anon, authenticated using (true);

drop policy if exists "Jeder darf einfügen" on public.scores;
create policy "Jeder darf einfügen" on public.scores
  for insert to anon, authenticated
  with check (
    mode in ('classic', 'timed', 'arcade')
    and score between 0 and 5000
    and duration_ms between 1000 and 3600000
  );

-- Zweite Sicherung: nur lesen und einfügen. Ändern und Löschen gibt es nicht,
-- und das Datum setzt immer die Datenbank selbst (niemand kann es fälschen).
revoke all on public.scores from anon, authenticated;
grant select on public.scores to anon, authenticated;
grant insert (mode, name, score, duration_ms, client_version) on public.scores to anon, authenticated;
