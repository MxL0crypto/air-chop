# CC-10 · Combos & kritische Treffer

**Werkzeug:** Claude Code · **Dauer:** ca. 20 Min · **Vorher:** CC-09

## Prompt
```text
Lies CLAUDE.md und docs/01-spielkonzept.md Abschnitt 7.

Baue Combos und kritische Treffer in src/game/scoring.js (für alle drei Modi):

1. Combo: Treffer mit derselben Schnitt-ID der Klinge zählen. Wenn der Schnitt endet und
   3 oder mehr Früchte (keine Bomben) getroffen wurden: Bonus = Anzahl.
   Große Anzeige am Ort des letzten Treffers: "3er-Combo! +3". Gold verdoppelt auch den Bonus.
2. Kritisch: Pro Fruchttreffer 8 % Chance (config.js), aber nur wenn die Klinge gerade sehr
   schnell ist (zweite Schwelle in config.js). +10 Punkte, Anzeige "KRITISCH! +10",
   extra großer Spritzer, ganz kurzer Stopp-Effekt (2–3 Bilder einfrieren).
3. Schwebende Punkte-Anzeigen (+1, +2 …) bei jedem Treffer, die hochsteigen und verblassen.
4. Statistik für Erfolge mitzählen: größte Combo der Runde, kritische Treffer insgesamt
   (storage.js).

Tests: Combo-Berechnung, Gold-Verdopplung, kritisch nur über der Geschwindigkeitsschwelle
(Zufall im Test steuerbar machen). Hake CC-10 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Mit einem Wisch durch 3 Früchte kommt „3er-Combo! +3“.

> 💡 Jetzt passt **CX-04** (Codex: Menüs & HUD gestalten) – vor CC-11.
