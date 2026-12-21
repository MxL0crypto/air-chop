# Einrichtung – was du einmal machen musst

> Schon geprüft: **Git** (2.55) und **Node.js** (v24) sind auf deinem PC installiert. 👍
> Die GitHub-Kommandozeile (`gh`) fehlt, wird aber nicht gebraucht.

## 1. GitHub-Account

1. Geh auf **github.com**. Hast du schon einen Account? Dann einloggen.
   Sonst: „Sign up“ und einen Account anlegen (Benutzername merken – er steht später in der Spiel-Adresse).
2. Fertig. Das Repo legt Claude Code im Prompt `01` mit dir zusammen an.

**Git mit GitHub verbinden:** Beim ersten `git push` öffnet sich unter Windows ein Fenster
vom „Git Credential Manager“. Dort im Browser bei GitHub anmelden und bestätigen.
Das macht **du selbst** – gib dein Passwort nie an eine KI weiter.

## 2. Supabase-Account (für die Bestenliste, erst bei Prompt 13 nötig)

1. Geh auf **supabase.com** → „Start your project“ → mit GitHub anmelden.
2. „New project“: Name `air-chop`, Datenbank-Passwort erzeugen lassen und **in deinem
   Passwort-Manager speichern** (brauchst du fürs Spiel nicht), Region **Frankfurt (eu-central-1)**.
3. Der Rest kommt in Prompt 13 Schritt für Schritt.

## 3. Die KI-Werkzeuge

| Werkzeug | Wofür | Wo |
|---|---|---|
| **Claude Code** | Programmieren (alle Prompts in `prompts/claude-code/`) | Claude-App → Tab „Code“ → diesen Ordner `Air-Chop` als Projektordner öffnen |
| **Codex** | Grafiken & Design (Prompts in `prompts/codex/`) | Codex-App oder Codex in VS Code, **gleicher Ordner** `Air-Chop` |
| **Claude Design** | Entwürfe/Mockups ansehen (Prompts in `prompts/claude-design/`) | claude.ai → Design |

**Wichtig:** Claude Code und Codex **nie gleichzeitig** im Projekt arbeiten lassen.
Erst den einen fertig machen, testen, speichern (Commit), dann den anderen.

## 4. Auf dem Tablet testen

- **Online (empfohlen):** Nach Prompt `01` ist das Spiel unter
  `https://<dein-github-name>.github.io/air-chop/` erreichbar. Diese Adresse auf dem Tablet öffnen.
  Jede Änderung, die zu GitHub geschickt wird, ist nach ca. 1–2 Minuten online.
- **Lokal im WLAN:** `npm run dev -- --host` zeigt eine Adresse wie `http://192.168.x.x:5173`.
  Achtung: Die Kamera funktioniert auf dem Tablet **nur über HTTPS**. Darum ist die
  Online-Variante zum Testen einfacher. (Claude Code kann bei Bedarf HTTPS lokal einrichten.)
- **Am PC:** `npm run dev` und `http://localhost:5173/air-chop/` – da geht die Webcam auch ohne HTTPS.

## 5. Als App aufs Tablet (für Vollbild)

- **iPad (Safari):** Teilen-Symbol → „Zum Home-Bildschirm“.
- **Android (Chrome):** Menü ⋮ → „Zum Startbildschirm hinzufügen“ / „App installieren“.

## 6. Freunde einladen

Einfach den Link schicken. Beim ersten Start fragt das Tablet nach der Kamera-Erlaubnis.
