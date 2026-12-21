# Air Chop – Regeln für Claude Code

Browser-Spiel für Tablets: Obst und Gemüse per Hand-Tracking (Webcam, MediaPipe) zerschneiden.
Vite + Vanilla JavaScript, Canvas 2D, Supabase-Bestenliste, GitHub Pages.

## Pflichtlektüre vor jeder Aufgabe
- `docs/01-spielkonzept.md` – was das Spiel ist (gilt immer)
- `docs/02-technik.md` – wie es gebaut wird
- `DESIGN.md` – Styleguide (sobald vorhanden)
- `docs/04-checkliste.md` – was schon fertig ist

## Über den Entwickler
- Heißt Max, hat **keine Programmiererfahrung**. Antworte auf **Deutsch**, in einfachen Worten.
- Erkläre nach jedem Schritt kurz: was du gemacht hast, wie man es testet (am PC und auf dem Tablet),
  und was als Nächstes kommt.
- Fachbegriffe beim ersten Mal kurz erklären.
- Befehle, die Max selbst ausführen soll, als einzelne PowerShell-Codeblöcke.

## Arbeitsweise
- Pro Prompt nur das, was der Prompt verlangt. Andere Ideen als Vorschlag am Ende nennen.
- Vollständig und sauber arbeiten, nichts halb fertig lassen.
- Zu Beginn eines Prompts den Schritt starten: `node dashboard/status.mjs <ID> active`
  (z. B. `CC-05`). Mit `node dashboard/status.mjs` ohne Angaben siehst du, was dran ist.
- Nach jeder Aufgabe: `npm run build` und `npm test` müssen ohne Fehler laufen.
- Dann den Schritt zur Abnahme geben: `node dashboard/status.mjs <ID> review`
  (das hakt ihn auch in `docs/04-checkliste.md` ab) und einen Git-Commit vorschlagen
  (deutsche Commit-Nachricht). Pushen nur, wenn Max zustimmt.
- **Abnehmen tut nur Max.** Sagt er „<ID> ist abgehakt“ (oder „abgenommen“, „passt“),
  führe `node dashboard/status.mjs <ID> approved` aus und sag ihm, was jetzt startklar ist.
- Ändert sich eine Datei in `prompts/`, danach `node dashboard/build-plan.mjs` ausführen.
- Den Ordner `dashboard/` nicht umbauen, außer Max verlangt es.
- Alle Stellschrauben (Geschwindigkeiten, Schwellen, Wahrscheinlichkeiten) in `src/config.js`
  mit kurzem deutschem Kommentar.
- Code-Kommentare und alle Texte im Spiel auf Deutsch. Variablen- und Funktionsnamen auf Englisch.
- Keine neuen Abhängigkeiten ohne Begründung und Rückfrage.

## Arbeitsteilung mit Codex
- **Codex** macht das Aussehen: `DESIGN.md`, `src/assets/sprites/`, `src/styles/`, `public/icons/`.
- **Claude Code** macht die Logik: alles andere.
- Dateien von Codex nicht umgestalten. Wenn etwas technisch nicht passt, Max sagen, was Codex ändern soll.

## Nie
- Niemals Geheimnisse (Supabase `service_role`/Secret-Key, Passwörter, Tokens) in Code oder Repo.
  `.env.local` steht in `.gitignore`.
- Kein Kamerabild und keine Handdaten an einen Server schicken. Alles bleibt auf dem Gerät.
- Keine Namen, Grafiken oder Logos bestehender Spiele nachbauen. Air Chop hat einen eigenen Look.
- Nicht für Max ins GitHub- oder Supabase-Konto einloggen; Anmeldungen macht er selbst.
