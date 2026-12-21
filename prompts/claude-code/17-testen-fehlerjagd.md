# CC-17 · Testen & Fehlerjagd

**Werkzeug:** Claude Code · **Dauer:** ca. 45 Min · **Vorher:** CC-16

## Prompt
```text
Lies CLAUDE.md, alle Dateien in docs/ und schau dir den ganzen Code in src/ an.

Wir machen eine gründliche Qualitätsrunde vor dem Release:

1. Code-Durchsicht: Suche Fehler, Abstürze, Speicherlecks (z. B. Event-Listener oder Partikel,
   die nie entfernt werden), Stellen, wo das Spiel hängen bleiben kann (Kamera weg, Modell
   lädt nicht, kein Internet, Supabase antwortet nicht). Liste alles nach Wichtigkeit auf und
   repariere es.
2. Vergleiche das Spiel mit docs/01-spielkonzept.md Punkt für Punkt. Was fehlt oder weicht ab?
   Liste es auf; reparieren, was klar ist, bei Unklarem mich fragen.
3. Tests ergänzen, wo wichtige Logik noch keine hat. npm test muss grün sein.
4. Sicherheit: Suche im ganzen Repo (auch in der Git-Historie) nach Schlüsseln oder Passwörtern.
   Prüfe die Supabase-Regeln in schema.sql noch einmal: Kann jemand fremde Einträge ändern
   oder löschen? Kann jemand absurd hohe Punkte eintragen?
5. Leistung: Größe des Builds (npm run build zeigt sie an), unnötig große Dateien finden.
6. Schreib eine Test-Checkliste docs/05-testplan.md für einen Spieletest mit Freunden:
   was jeder auf seinem Tablet ausprobieren soll und wie er mir Fehler meldet
   (welches Gerät, was passiert ist, Screenshot).

Hake CC-17 ab und committe (frag mich vor dem Push).
```

## Danach
Spieleabend mit Freunden und `docs/05-testplan.md`! Gefundene Fehler mit dem Prompt
aus `prompts/claude-code/hilfe-prompts.md` („Fehler melden“) an Claude geben.
