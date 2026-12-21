# CC-04 · Die Klinge

**Werkzeug:** Claude Code · **Dauer:** ca. 30 Min · **Vorher:** CC-03

## Was passiert
Aus dem Fingerpunkt wird eine leuchtende Klinge mit Spur. Sie ist nur „scharf“, wenn
du schnell wischst. Dazu kommt eine Testfläche mit Zielscheiben zum Ausprobieren.

## Prompt
```text
Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitt 4 und docs/02-technik.md Abschnitt 6.

Baue die Klinge:

1. src/game/blade.js:
   - speichert die geglätteten Fingerpositionen der letzten ~150 ms mit Zeitstempel
   - berechnet die Geschwindigkeit in Bildschirm-Diagonalen pro Sekunde
   - "scharf", wenn die Geschwindigkeit über der Schwelle liegt (Schwelle in config.js),
     mit kleiner Hysterese, damit es nicht flackert
   - erkennt Beginn und Ende eines Schnitts (Schnitt-ID hochzählen) – wird für Combos gebraucht
   - liefert die neuen Liniensegmente seit dem letzten Bild (für die Kollision)
   - Hand weg → Klinge sofort weg, Schnitt beendet
2. Zeichnen: Die Spur wird zur Spitze hin dicker und heller und hinten dünner und
   durchsichtiger. Stumpf = nur ein kleiner leuchtender Punkt. Scharf = volle Spur.
   Farben erstmal weiß mit hellblauem Glühen (Skins kommen später – baue es so,
   dass Farbe und Effekt später austauschbar sind).
3. src/game/collision.js: Segment-gegen-Kreis-Test mit Vitest-Tests
   (Treffer mitten durch, knapp vorbei, Segment endet im Kreis, sehr langes Segment).
4. Eine Testseite (erreichbar mit ?test=klinge): 5 feste Zielscheiben, die beim Durchschneiden
   kurz aufleuchten und mitzählen. Unten eine Anzeige der aktuellen Geschwindigkeit
   und der Schwelle.

Erkläre mir, wie ich die Schwelle in config.js ändern kann, falls das Schneiden zu leicht
oder zu schwer geht. Hake CC-04 ab und committe (frag mich vor dem Push).
```

## Danach prüfen (auf dem Tablet, Adresse mit `?test=klinge`)
- [ ] Langsam bewegen → nur ein Punkt, Zielscheiben werden **nicht** getroffen.
- [ ] Schnell wischen → schöne Spur, Zielscheiben leuchten auf.
- [ ] Fühlt sich die Verzögerung okay an? Wenn nicht: Claude sagen „zu träge“ oder „zu zittrig“.

> 💡 Jetzt passt **CX-01** (Codex: Styleguide).
