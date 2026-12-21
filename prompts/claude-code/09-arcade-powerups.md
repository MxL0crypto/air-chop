# CC-09 · Arcade & Power-ups

**Werkzeug:** Claude Code · **Dauer:** ca. 40 Min · **Vorher:** CC-08

## Prompt
```text
Lies CLAUDE.md und docs/01-spielkonzept.md Abschnitt 6.3.

Baue den Arcade-Modus in src/game/modes/arcade.js:

1. Grundregeln wie Zeitmodus: 60 Sekunden, Bombe = -10 Punkte.
2. src/game/entities/powerup.js: drei Power-up-Objekte, die wie Früchte geworfen werden
   (etwa alle 8–12 Sekunden eins, zufällig, config.js). Platzhalter: Frucht mit farbigem
   Leuchtring (Frost hellblau, Gold golden, Wirbel lila) und einem Buchstaben.
   Wenn Sprites existieren (frost.svg, gold.svg, wirbel.svg), diese nehmen.
3. Wirkungen:
   - Frost: 5 Sek. Zeitlupe (Physik-Zeitfaktor 0,5), der Runden-Timer läuft normal weiter.
     Leichter blauer Rand um den Bildschirm.
   - Gold: 8 Sek. doppelte Punkte. Goldener Rand, Punkte-Anzeigen in Gold.
   - Wirbel: 4 Sek. Frenzy – viele Früchte von links und rechts, keine Bomben. Lila Rand.
   - Mehrere gleichzeitig möglich, gleiches Power-up nochmal = Zeit verlängern.
4. HUD oben in der Mitte: Symbol je aktivem Power-up mit ablaufendem Balken.
5. Beim Einsammeln große Anzeige des Namens ("FROST!", "GOLD!", "WIRBEL!").
6. Für die Erfolge später merken: welche Power-ups in dieser Runde aktiviert wurden und wie
   viele Früchte während Frost geschnitten wurden.
7. Eigener Rekord für Arcade, Modus im provisorischen Menü anklickbar.

Tests für die Power-up-Logik (Dauer, Verlängern, doppelte Punkte).
Hake CC-09 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Alle drei Power-ups tauchen auf und wirken. Gold + Frost gleichzeitig klappt.
