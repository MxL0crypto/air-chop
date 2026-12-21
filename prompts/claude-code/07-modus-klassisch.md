# CC-07 · Modus Klassisch

**Werkzeug:** Claude Code · **Dauer:** ca. 30 Min · **Vorher:** CC-06

## Was passiert
Der erste echte Spielmodus: 3 Leben, Bomben, verpasste Früchte, Game Over, Rekord.

## Prompt
```text
Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitte 5 und 6.1.

Baue den Modus Klassisch:

1. src/game/entities/bomb.js: Bombe als Platzhalter (schwarzer Kreis, glimmende Zündschnur,
   leichtes Pulsieren). Bombe trifft man mit der Klinge wie eine Frucht.
   Bomben werden vom Spawner mitgeworfen; wie oft, steigt mit der Schwierigkeit (config.js).
2. Bombe getroffen: kurzer weißer Blitz über den ganzen Bildschirm, Bildschirm wackelt
   kurz, Bombe zerplatzt in schwarze Splitter.
3. src/game/modes/classic.js: 3 Leben. Verpasste Frucht = 1 Leben weg (an der Stelle, wo sie
   rausgefallen ist, ein kurzes rotes X). Bombe getroffen = 1 Leben weg. Verpasste Bombe = nichts.
   0 Leben = Game Over. Schwierigkeit steigt mit der Zeit.
4. src/game/scoring.js: Punkte pro Frucht aus der Tabelle, Gesamtpunkte der Runde. Mit Tests.
5. Provisorisches HUD: Punkte oben links, 3 Lebens-Symbole oben rechts.
6. Endbildschirm: Punkte, Rekord für Klassisch (aus storage.js), "Neuer Rekord!" wenn
   übertroffen. Gesamtpunkte und Gesamt-Früchte in storage.js hochzählen (für Skins/Erfolge später).
7. Kurze Pause von 1 Sekunde vor dem Endbildschirm, damit man sieht, was passiert ist.

Hake CC-07 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] 3 verpasste Früchte oder Bomben → Game Over.
- [ ] Rekord bleibt nach Neuladen der Seite gespeichert.
- [ ] Ist die Schwierigkeit fair? Zu leicht/schwer → Claude sagen, es soll die Kurve in `config.js` anpassen.
