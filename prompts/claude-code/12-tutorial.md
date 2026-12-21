# CC-12 · Tutorial & Kamera-Check

**Werkzeug:** Claude Code · **Dauer:** ca. 30 Min · **Vorher:** CC-11

## Prompt
```text
Lies CLAUDE.md, DESIGN.md und docs/01-spielkonzept.md Abschnitt 8.

Baue das Tutorial mit den 7 Schritten aus dem Konzept:

1. Beim allerersten Start automatisch (Merker "Tutorial gesehen" in storage.js),
   später über "Tutorial" im Menü.
2. Schritt "Kamera starten" ist der einzige, der angetippt wird. Alle anderen gehen
   automatisch weiter, sobald die Aufgabe geschafft ist.
3. Schritt "Hand zeigen": Erkennungs-Anzeige (Kreis wird grün). Wenn nach 8 Sekunden keine
   Hand erkannt wird: Tipps einblenden (mehr Licht, 50–80 cm Abstand, ganze Hand ins Bild,
   Tablet quer und stabil aufstellen).
4. Schritt "Zielen": Ziel-Kreis, den man mit dem langsamen Fingerpunkt 1 Sekunde berühren muss.
5. Schritt "Probe-Schnitt": eine Frucht schwebt in der Mitte (ohne Schwerkraft), muss durchgeschnitten
   werden. Bei langsamer Bewegung Hinweis "Schneller wischen!".
6. Schritt "Bombe": schwebende Bombe, "Nicht treffen!". Nach 3 Sekunden ohne Treffer weiter;
   bei Treffer freundlich nochmal.
7. Fertig-Bildschirm, dann Hauptmenü.
8. In jedem Schritt ein Luft-Knopf "Überspringen" in der Ecke.
9. Große, klare Anweisungen, kleine Animationen (z. B. eine gezeichnete Hand, die wischt).

Hake CC-12 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Gib das Tablet einem Freund, ohne etwas zu erklären. Schafft er das Tutorial allein?
