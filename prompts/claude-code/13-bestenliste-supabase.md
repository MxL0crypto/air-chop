# CC-13 · Online-Bestenliste (Supabase)

**Werkzeug:** Claude Code · **Dauer:** ca. 45–60 Min · **Vorher:** CC-12, Supabase-Account (`docs/03-einrichtung.md` Punkt 2)

## Was passiert
Deine Freunde und du tragen euch nach jeder Runde mit Spitznamen in eine gemeinsame
Online-Bestenliste ein. Du klickst die Einstellungen bei Supabase und GitHub selbst –
Claude sagt dir genau, wo.

## Sicherheits-Hinweis
- Ins Spiel kommt nur der **Publishable-Key** (öffentlich, das ist okay).
- Der **Secret/service_role-Key** gehört **nirgendwohin** – nicht ins Spiel, nicht ins Repo, nicht in den Chat.

## Prompt
```text
Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitt 11 und docs/02-technik.md Abschnitt 10.

Baue die Online-Bestenliste mit Supabase:

1. supabase/schema.sql: Tabelle scores genau wie in Abschnitt 10, mit CHECK-Bedingungen
   (Modus, Name 2–16 Zeichen mit erlaubten Zeichen inkl. Umlaute, Punkte-Grenze, Dauer),
   Index für schnelle Top-20-Abfragen pro Modus, Row Level Security an, Regel "jeder darf lesen",
   Regel "jeder darf einfügen" (mit Prüfung), kein Ändern, kein Löschen.
   Prüfe die aktuelle Supabase-Doku (RLS, Publishable-Key vs. anon key).
2. Führe mich Schritt für Schritt durch (ich klicke selbst):
   a) Im Supabase-Dashboard den SQL-Editor öffnen, schema.sql einfügen, ausführen.
   b) Projekt-URL und Publishable-Key finden (sag mir genau, wo im Dashboard).
   c) Lokal: .env.local mit VITE_SUPABASE_URL und VITE_SUPABASE_KEY anlegen – das mache ich
      selbst im Editor, du sagst mir nur, wie die Datei aussehen muss. Prüfe danach, dass
      .env.local in .gitignore steht.
   d) Auf GitHub: Settings → Secrets and variables → Actions → zwei Repository-Secrets
      mit denselben Namen anlegen.
3. src/services/leaderboard.js mit @supabase/supabase-js: Eintrag speichern, Top 20 pro Modus
   holen, Filter "Diese Woche" / "Alle Zeiten". Zeitlimit für Anfragen, saubere Fehler.
   Ohne Umgebungsvariablen oder ohne Internet: Spiel läuft normal, Hinweis
   "Bestenliste gerade nicht erreichbar".
4. Namensprüfung (auch im Browser): 2–16 erlaubte Zeichen, Leerzeichen am Rand weg,
   einfache Liste mit Schimpfwörtern (deutsch/englisch), die abgelehnt werden. Mit Tests.
5. Rundenende: Namensfeld (vorausgefüllt mit gemerktem Namen, normale Bildschirmtastatur),
   Knopf "Eintragen" (hier antippen erlaubt, weil man ohnehin tippt), danach Platzierung anzeigen
   ("Du bist Platz 4 diese Woche!"). Pro Runde nur ein Eintrag. Eintrag nur, wenn Punkte > 0.
6. Bestenlisten-Bildschirm: Tabs Klassisch / Zeitmodus / Arcade, Umschalter Woche / Alle Zeiten,
   Top 20, eigener Name hervorgehoben, Luft-Knöpfe. Den "Kommt bald"-Hinweis im Menü entfernen.
7. Erkläre mir einfach, was Row Level Security ist und warum der Publishable-Key öffentlich sein darf.

Hake CC-13 ab und committe (frag mich vor dem Push). Prüfe vor dem Commit, dass kein
Schlüssel in einer Datei steht, die committet wird.
```

## Danach prüfen
- [ ] Runde spielen, eintragen → Name erscheint in der Bestenliste.
- [ ] Auf einem zweiten Gerät (Freund) erscheint derselbe Eintrag.
- [ ] Auf GitHub im Code nach „service_role“ und deinem Key suchen → nichts gefunden.

> 💡 Jetzt passen **CD-02**, **CX-05** und **CX-06**.
