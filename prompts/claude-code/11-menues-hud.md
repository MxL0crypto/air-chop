# CC-11 · Menüs, HUD & Luft-Bedienung

**Werkzeug:** Claude Code · **Dauer:** ca. 45 Min · **Vorher:** CC-10 und CX-04

## Was passiert
Die provisorischen Bildschirme werden durch die richtigen ersetzt – im Design, das Codex
in `src/styles/` und `DESIGN.md` gemacht hat.

## Prompt
```text
Lies CLAUDE.md, DESIGN.md, docs/01-spielkonzept.md Abschnitt 12 und schau dir die
Dateien in src/styles/ und design-vorschau/ an (von Codex). Wenn es design-vorschau/HINWEISE.md
gibt, lies auch das.

Baue alle Bildschirme richtig, mit den CSS-Klassen und Farben von Codex (das Design nicht
selbst umgestalten; fehlt eine Klasse, sag mir, was ich Codex sagen soll):

1. Hauptmenü: Logo/Titel, Knöpfe Klassisch, Zeitmodus, Arcade, Bestenliste, Klingen, Erfolge,
   Tutorial, Schalter "Kamerabild zeigen". Rekorde der Modi klein unter den Knöpfen.
   Die Knöpfe "Bestenliste", "Klingen", "Erfolge" dürfen vorerst "Kommt bald" zeigen.
2. Alle Menü-Knöpfe sind Luft-Knöpfe (hoverButton.js): groß genug (mindestens ca. 12 % der
   Bildschirmhöhe), mit Abstand, Ring füllt sich in 1 Sekunde, leichte Vergrößerung beim Drüberfahren.
   Der Fingerpunkt ist im Menü immer sichtbar.
3. HUD im Spiel: Punkte, Leben bzw. Zeit, Power-ups, schwebende Anzeigen – alles im Design.
4. Pause-Bildschirm: "Hand zeigen zum Weiterspielen", Luft-Knopf "Menü".
5. Rundenende: Punkte groß, Rekord-Hinweis, Platz für "Neue Erfolge" (später gefüllt),
   Knöpfe "Nochmal" und "Menü". Platz für die Namenseingabe (kommt in CC-13).
6. Sanfte Übergänge zwischen den Bildschirmen (kurz, unter 300 ms).
7. Alle Texte auf Deutsch, gesammelt in einer Datei src/ui/texte.js (damit man sie leicht ändern kann).

Hake CC-11 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Alles lässt sich bequem mit dem Finger in der Luft bedienen.
- [ ] Sieht aus wie in der Design-Vorschau von Codex.
