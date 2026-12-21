# CC-06 · Objekte, Würfe & Schneiden

**Werkzeug:** Claude Code · **Dauer:** ca. 45 Min · **Vorher:** CC-05

## Was passiert
Jetzt wird's ein Spiel: Obst und Gemüse fliegt hoch, du schneidest es, es zerfällt in zwei
Hälften mit Saft-Spritzer. Noch mit einfachen Platzhalter-Grafiken.

## Prompt
```text
Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitte 4 und 5, docs/02-technik.md Abschnitte 6, 8 und 9.

Baue Objekte und Schneiden:

1. src/game/entities/fruit.js: alle 10 Obst-/Gemüsesorten aus der Tabelle im Konzept mit
   Größe, Punkten und Saftfarbe (die Liste als Daten in config.js oder einer eigenen
   Datei src/game/fruitTypes.js). Position, Geschwindigkeit, Drehung, Schwerkraft.
2. Platzhalter-Grafik: farbiger Kreis bzw. Oval mit dickem dunklem Umriss und dem Namen klein
   darauf. Baue das Zeichnen so, dass später echte Sprites (SVG aus src/assets/sprites/,
   Dateinamen wie in AGENTS.md: apfel.svg, apfel-links.svg, apfel-rechts.svg) automatisch
   genommen werden, wenn sie existieren, und sonst der Platzhalter.
3. src/game/spawner.js: Würfe in Wellen von unten, Höhe relativ zur Bildschirmhöhe
   (60–90 %), leicht zur Mitte. Anzahl pro Welle, Pausen und Geschwindigkeit wachsen
   über eine Schwierigkeits-Kurve (alles in config.js).
4. Schneiden: pro Bild die neuen Klingen-Segmente gegen alle Objekte prüfen (nur wenn die
   Klinge scharf ist). Getroffen → zwei Hälften, die in Schnittrichtung auseinander und
   dann nach unten fliegen und sich drehen.
5. src/game/particles.js: Saft-Spritzer (Tropfen in Saftfarbe) und ein kurzer Fleck,
   der verblasst. Höchstens 150 Partikel (config.js).
6. Objekte, die unten rausfallen, melden "verpasst" an den aktuellen Modus.
7. Zum Testen: Modus "Zen" nur intern (?test=zen), endlos ohne Leben, Punkte oben links.

Hake CC-06 ab und committe (frag mich vor dem Push).
```

## Danach prüfen (Tablet, `?test=zen`)
- [ ] Würfe sehen natürlich aus und gehen nicht über den oberen Rand.
- [ ] Schneiden fühlt sich gut an, Hälften fliegen in Schnittrichtung.
- [ ] Ruckelt nichts? (Mit `?test=zen&debug` siehst du die FPS.)

> 💡 Jetzt passt **CX-02** (Codex: Obst- & Gemüse-Grafiken).
