# CX-04 · Menüs & HUD gestalten

**Werkzeug:** Codex · **Dauer:** ca. 45 Min · **Wann:** nach CC-10, **vor** CC-11

## Prompt
```text
Lies AGENTS.md, DESIGN.md, docs/01-spielkonzept.md Abschnitt 12 und die Entwürfe in
design-referenz/. Schau dir an, welche HTML-Elemente und Klassen das Spiel gerade benutzt
(in index.html und src/ui/ nur lesen, nicht ändern).

Gestalte alle Bildschirme als CSS in src/styles/ (Variablen aus tokens.css):

1. src/styles/base.css: Grundlayout, Overlay über der Spiel-Canvas, kein Scrollen,
   safe-area-insets beachten, Querformat-Tablet als Hauptziel (1024–1366 px breit).
2. src/styles/buttons.css: Luft-Knopf mit Füll-Ring (der Füllstand kommt als CSS-Variable
   --fill von 0 bis 1 aus dem Code), Zustände normal / Finger drüber / ausgelöst / gesperrt.
   Mindesthöhe ca. 12 % der Bildschirmhöhe.
3. src/styles/screens.css: Ladebildschirm, Kamera-Start, Hauptmenü, Pause, Rundenende
   (inkl. Namensfeld), Bestenliste (Tabs, Liste, eigener Eintrag hervorgehoben), Klingen,
   Erfolge, Tutorial, Hochkant-Hinweis, Fehlermeldungen.
4. src/styles/hud.css: Punkte, Leben, Zeit (inkl. "letzte 10 Sekunden" rot pulsierend),
   Power-up-Leiste mit Ablaufbalken (--progress), schwebende Anzeigen (+1, Combo, KRITISCH,
   FROST!/GOLD!/WIRBEL!), Erfolgs-Meldung oben.
5. Übergänge und Animationen nach DESIGN.md, mit prefers-reduced-motion beachtet.
6. Lege eine Liste der Klassennamen und erwarteten HTML-Strukturen in
   design-vorschau/HINWEISE.md an, damit Claude Code die Bildschirme danach bauen kann.
7. design-vorschau/bildschirme.html: alle Bildschirme als statische Beispiele mit deinem CSS,
   in Tablet-Größe nebeneinander.
```

## Danach prüfen
- [ ] `design-vorschau/bildschirme.html` öffnen – sieht es aus wie in Claude Design?
- [ ] Committen, **dann** CC-11 mit Claude Code.
