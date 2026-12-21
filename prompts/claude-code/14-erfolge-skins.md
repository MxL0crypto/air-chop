# CC-14 · Erfolge & Klingen-Skins

**Werkzeug:** Claude Code · **Dauer:** ca. 45 Min · **Vorher:** CC-13 und CX-05

## Prompt
```text
Lies CLAUDE.md, DESIGN.md, docs/01-spielkonzept.md Abschnitte 9 und 10, und schau dir die
Skin- und Abzeichen-Grafiken von Codex an (src/assets/sprites/, design-vorschau/).

1. src/services/achievements.js: alle 12 Erfolge aus der Tabelle, als Daten (id, Name,
   Beschreibung, Bedingung). Prüfung am Rundenende und – wo sinnvoll – sofort im Spiel
   (z. B. "Erster Schnitt"). Fortschritt in storage.js. "Meisterkoch" wird automatisch frei,
   wenn alle anderen geschafft sind. Mit Tests für jede Bedingung.
2. Erfolgs-Meldung: oben einblenden (Abzeichen + Name), 3 Sekunden, stört das Spiel nicht.
   Am Rundenende alle neuen Erfolge der Runde anzeigen.
3. Erfolge-Bildschirm: Raster mit allen Abzeichen, geschaffte in Farbe, offene grau mit
   Bedingung und – wo möglich – Fortschritt ("47 / 100 Früchte").
4. src/services/skins.js: 6 Skins aus der Tabelle, freigeschaltet über Gesamtpunkte bzw. den
   Erfolg "Meisterkoch". Die Klinge aus CC-04 bekommt je Skin Farben und Partikel-Effekt
   (Funken, Regenbogen, Schneeflocken, Blasen, Glitzer) – Farben aus DESIGN.md.
5. Klingen-Bildschirm: alle Skins mit Live-Vorschau (die Klinge folgt im Bildschirm dem Finger),
   gesperrte mit Schloss und Bedingung ("Noch 320 Punkte"). Auswahl per Luft-Knopf, wird gespeichert.
6. Neuer Skin freigeschaltet → Meldung wie bei Erfolgen.
7. "Kommt bald"-Hinweise im Menü entfernen.

Achte auf die Leistung: Skin-Partikel zählen zur Partikel-Grenze.
Hake CC-14 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Ersten Schnitt machen → Erfolg „Erster Schnitt“ erscheint.
- [ ] Skins wechseln, Klinge sieht im Spiel anders aus, ruckelt nicht.
