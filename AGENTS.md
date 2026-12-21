# Air Chop – Regeln für Codex

Browser-Spiel für Tablets (Querformat): Obst und Gemüse per Hand-Tracking zerschneiden.
Du bist hier für das **Aussehen** zuständig. Die Spiellogik schreibt Claude Code.

## Vorher lesen
- `docs/01-spielkonzept.md` – Spielinhalt, Objekte, Bildschirme, Skins, Erfolge
- `docs/02-technik.md` – Abschnitt 9 (Grafik) und 2 (Ordnerstruktur)
- `DESIGN.md` – der Styleguide (wenn er schon existiert, hältst du dich daran)
- `design-referenz/` – Entwürfe aus Claude Design (falls vorhanden)

## Dein Bereich (nur hier Dateien anlegen oder ändern)
- `DESIGN.md`
- `src/assets/sprites/` – SVG-Grafiken
- `src/styles/` – CSS
- `public/icons/` – App-Icons
- `design-vorschau/` – HTML-Seiten, die deine Grafiken zeigen

Alles andere (JavaScript-Logik, `index.html`-Struktur, Konfiguration) **nicht anfassen**.
Wenn du dort etwas brauchst, schreib es als Hinweis für Claude Code in `design-vorschau/HINWEISE.md`.

## Stil
- 2D Cartoon, bunt, flache Farben, dicke dunkle Umrisse, leichte Glanzlichter.
- Eigener Look. Keine Grafiken, Logos, Schriften oder Menüs aus bestehenden Spielen nachahmen.
- Gut lesbar auf einem Tablet aus 50–80 cm Entfernung: große Formen, starke Kontraste.
- Texte im Spiel auf Deutsch.

## Technische Regeln für Grafiken
- SVG, handgeschrieben und sauber (keine eingebetteten Pixelbilder, keine externen Schriften im SVG).
- `viewBox` quadratisch (`0 0 256 256`), Objekt mittig, etwas Rand lassen.
- Pro Objekt drei Dateien: ganz, linke Hälfte, rechte Hälfte (Dateinamen klein, deutsch, ohne Umlaute:
  `apfel.svg`, `apfel-links.svg`, `apfel-rechts.svg`). Die Hälften zeigen die Schnittfläche (Fruchtfleisch).
- Klein halten (möglichst unter 6 KB pro Datei).
- Schriften nur frei lizenziert (z. B. Google Fonts) und lokal in `src/styles/fonts/` ablegen, Lizenz dazulegen.

## Nach jeder Aufgabe
- Eine Vorschau-Seite in `design-vorschau/` aktualisieren, auf der man alles auf einen Blick sieht.
- Kurz auf Deutsch zusammenfassen, was neu ist. Max hat keine Programmiererfahrung.
