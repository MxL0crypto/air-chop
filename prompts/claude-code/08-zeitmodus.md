# CC-08 · Zeitmodus (60 Sekunden)

**Werkzeug:** Claude Code · **Dauer:** ca. 20 Min · **Vorher:** CC-07

## Prompt
```text
Lies CLAUDE.md und docs/01-spielkonzept.md Abschnitt 6.2.

Baue den Zeitmodus in src/game/modes/timed.js:

1. 60 Sekunden (config.js), keine Leben, verpasste Früchte kosten nichts.
2. Bombe getroffen = minus 10 Punkte (config.js), nie unter 0, Anzeige "-10" an der Stelle,
   Blitz und Wackeln wie in Klassisch.
3. Etwas dichtere Würfe als in Klassisch, damit 60 Sekunden voll sind (eigene Werte in config.js).
4. HUD: Zeit oben rechts statt Leben. Letzte 10 Sekunden: Zeit groß und rot, leicht pulsierend.
5. Bei 0: Würfe stoppen, Objekte in der Luft fallen noch runter (zählen nicht mehr), dann Endbildschirm.
6. Pause hält die Zeit an.
7. Eigener Rekord für den Zeitmodus.
8. Den Modus im provisorischen Menü anklickbar machen.

Tests für die Punkte-Logik (Bombe zieht ab, nicht unter 0). Hake CC-08 ab und committe
(frag mich vor dem Push).
```

## Danach prüfen
- [ ] Nach 60 Sek. ist Schluss, Pause hält die Zeit an.

> 💡 Jetzt passt **CX-03** (Codex: Bombe, Power-ups & Effekte).
