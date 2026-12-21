# Air Chop · Bauplan-Dashboard

Doppelklick auf **`index.html`** öffnet die Übersicht im Browser. Kein Server nötig.
Den Ordner `dashboard/` nicht verschieben: Er braucht `prompts/` und `docs/` daneben.

## So arbeitest du damit

1. Unter **„Als Nächstes“** steht, was dran ist. Draufklicken.
2. **„Prompt kopieren“** und im angezeigten Werkzeug einfügen (Claude Code, Codex oder Claude Design).
3. Wenn die KI fertig ist, setzt sie den Schritt auf **„Zur Abnahme“**.
4. Du prüfst die Punkte unter **„Danach prüfen“**. Passt alles → **abhaken**:
   - entweder Claude Code sagen: „CC-03 ist abgehakt“,
   - oder den Befehl aus dem Fenster kopieren und in PowerShell ausführen.
5. **„Aktualisieren“** klicken. Der nächste Schritt wird freigeschaltet.

## Befehle (in PowerShell im Ordner `E:\Air-Chop`)

Was ist gerade dran?

```powershell
node dashboard/status.mjs
```

Schritt abhaken (Beispiel CC-03):

```powershell
node dashboard/status.mjs CC-03 approved
```

Weitere Status: `active` (In Arbeit), `review` (Zur Abnahme), `todo` (zurück auf Offen).
Bei „Zur Abnahme“ und „Abgenommen“ wird der Schritt auch in `docs/04-checkliste.md` abgehakt.

## Prompts geändert?

Nach jeder Änderung an einer Datei in `prompts/` neu erzeugen:

```powershell
node dashboard/build-plan.mjs
```

Reihenfolge und Voraussetzungen der Schritte stehen oben in `build-plan.mjs` (Liste `STEPS`).

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css`, `app.js` | die Übersicht |
| `plan.js` | alle Schritte mit Prompt (automatisch erzeugt) |
| `status.js` | wer wo steht (schreibt `status.mjs`) |
| `build-plan.mjs` | erzeugt `plan.js` aus `prompts/` |
| `status.mjs` | ändert den Status |
