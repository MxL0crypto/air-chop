# CX-01 · Styleguide (DESIGN.md)

**Werkzeug:** Codex · **Dauer:** ca. 20 Min · **Wann:** nach CC-04 und CD-01

## So geht's
Codex im Ordner **`Air-Chop`** öffnen. Vorher sicherstellen, dass Claude Code gerade
nichts macht und alles committet ist. Danach selbst committen (oder Claude Code bitten:
„Committe die Design-Änderungen von Codex“).

## Prompt
```text
Lies AGENTS.md, docs/01-spielkonzept.md und alle Dateien in design-referenz/
(Entwürfe aus Claude Design, inkl. farben-und-schriften.md, falls vorhanden).

Erstelle den Styleguide für Air Chop:

1. DESIGN.md im Hauptordner mit:
   - Stimmung in 3 Sätzen
   - Farbpalette mit Namen und Hex-Codes: Hintergrund/Overlay, Primär, Akzent, Text,
     Erfolg (grün), Gefahr (rot), Gold, Frost (hellblau), Wirbel (lila), dazu die Saftfarben
     aller 10 Obst-/Gemüsesorten aus dem Konzept
   - Schriften (frei lizenziert): Titel/Zahlen und Fließtext, Größen-Skala für ein Tablet aus
     50–80 cm Entfernung
   - Umrisse (Stärke, Farbe), Ecken-Rundungen, Schatten, Glanzlichter – Regeln für Grafiken
   - Knopf-Zustände (normal, Finger drüber mit Füll-Ring, gedrückt, gesperrt)
   - Bewegung: Dauer und Kurven für Übergänge und Anzeigen
   - Do's and Don'ts (z. B. keine dünnen Linien, keine kleinen Texte)
2. src/styles/tokens.css mit allen Werten als CSS-Variablen.
3. Die Schriften lokal in src/styles/fonts/ mit Lizenzdatei, @font-face in src/styles/fonts.css.
4. design-vorschau/styleguide.html: eine Seite, die Farben, Schriften, Knöpfe in allen Zuständen
   und ein Beispiel-HUD zeigt (öffnet sich direkt im Browser, ohne Build).

Halte dich an die Entwürfe aus design-referenz/, wo es sie gibt. Ändere keine Dateien
außerhalb deines Bereichs aus AGENTS.md.
```

## Danach prüfen
- [ ] `design-vorschau/styleguide.html` im Browser öffnen (Doppelklick) – gefällt es dir?
