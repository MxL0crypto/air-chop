# CC-05 · Spielgerüst

**Werkzeug:** Claude Code · **Dauer:** ca. 30 Min · **Vorher:** CC-04

## Was passiert
Das unsichtbare Gerüst des Spiels: Spielschleife, Zustände (Menü, Spiel, Pause, Ende),
Speicherung auf dem Gerät. Danach gibt es ein ganz einfaches Menü und eine leere Spielrunde.

## Prompt
```text
Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitte 4, 12 und docs/02-technik.md Abschnitte 7, 11.

Baue das Spielgerüst:

1. src/game/game.js: Zustandsautomat loading → tutorial → menu → playing ⇄ paused → gameover → menu.
   (Tutorial erstmal nur ein Platzhalter, der direkt ins Menü geht.)
2. Spielschleife mit requestAnimationFrame, Physik in festen Zeitschritten (Wert in config.js),
   Zeichnen mit Interpolation, ein Zeitfaktor für spätere Zeitlupe.
3. Canvas passt sich an Bildschirmgröße und Drehung an, schärft mit devicePixelRatio (max. 2).
4. Automatische Pause: Tab versteckt, Hand länger als 2 Sekunden weg (Wert in config.js),
   Tablet hochkant. Weiter geht es, wenn die Hand wieder da ist (mit 3-2-1-Countdown).
5. src/services/storage.js: localStorage-Schlüssel "airchop.v1" mit Versionsnummer und
   allen Feldern aus Abschnitt 11, sichere Standardwerte, kaputte Daten führen nicht zum Absturz.
   Mit Vitest-Tests.
6. Modus-Schnittstelle: classic, timed, arcade bekommen je eine Datei in src/game/modes/
   mit gleichem Aufbau (start, update, onFruitCut, onFruitMissed, onBombCut, isOver, result).
   Erstmal leer, die Inhalte kommen in den nächsten Prompts.
7. Provisorisches Menü (schlicht, wird später schön): drei Knöpfe für die Modi.
   Bedienung schon jetzt mit dem Finger in der Luft: Zeigefinger über den Knopf halten,
   ein Ring füllt sich in 1 Sekunde, dann Klick (src/ui/hoverButton.js, wiederverwendbar).
8. Provisorischer Endbildschirm mit "Nochmal" und "Menü" (ebenfalls Luft-Knöpfe).

Hake CC-05 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Menü per Finger-in-der-Luft bedienbar (Ring füllt sich).
- [ ] Hand aus dem Bild nehmen → nach 2 Sek. Pause, Hand zurück → Countdown.
