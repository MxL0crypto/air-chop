# ✂️🍉 Air Chop – START HIER

Dein Browser-Spiel: Hand vor die Tablet-Kamera, Zeigefinger wird zur Klinge,
Obst und Gemüse zerschneiden, Online-Bestenliste mit deinen Freunden.

Dieser Ordner enthält **alles**, was du zum Bauen brauchst: Konzept, Technik, Anleitungen
und **27 fertige Bau-Prompts** für Claude Code, Codex und Claude Design, plus 8 Hilfe-Prompts.

---

## ✅ Abhak-Liste: Was kommt als Nächstes?

**Doppelklick auf `dashboard/index.html`.** Dort siehst du den Fortschritt, den nächsten
Schritt, kannst jeden Prompt mit einem Klick kopieren und Schritte abhaken.
Abhaken geht am einfachsten so: Claude Code sagen „CC-03 ist abgehakt“.

---

## 📁 Was liegt wo?

| Datei / Ordner | Inhalt |
|---|---|
| `docs/01-spielkonzept.md` | **Was** das Spiel ist – alle deine Entscheidungen |
| `docs/02-technik.md` | **Wie** es gebaut wird (für die KI, zum Nachlesen) |
| `docs/03-einrichtung.md` | Was du **einmal** einrichten musst (GitHub, Supabase, Tablet) |
| `dashboard/` | **Abhak-Dashboard** mit allen Schritten (`index.html` öffnen) |
| `docs/04-checkliste.md` | Fortschritt als einfache Liste (wird automatisch mit abgehakt) |
| `CLAUDE.md` | Regeln, die Claude Code automatisch liest |
| `AGENTS.md` | Regeln, die Codex automatisch liest |
| `prompts/claude-code/` | 19 Bau-Prompts + Hilfe-Prompts (Programmieren) |
| `prompts/codex/` | 6 Design-Prompts (Grafiken, Styles, Icons) |
| `prompts/claude-design/` | 2 Entwurfs-Prompts (Look ausprobieren) |

---

## 🗺️ Reihenfolge

Immer von oben nach unten. **CC** = Claude Code · **CX** = Codex · **CD** = Claude Design

| # | Prompt | Werkzeug | Ergebnis |
|---|---|---|---|
| 0 | `docs/03-einrichtung.md` Punkt 1 | du selbst | GitHub-Account |
| 1 | `claude-code/00-projektstart.md` | CC | Leeres Projekt läuft am PC |
| 2 | `claude-code/01-github-online.md` | CC | Spiel ist online, auch auf dem Tablet |
| 3 | `claude-design/cd-01-look-und-bildschirme.md` | CD | Entwürfe, wie es aussehen soll |
| 4 | `claude-code/02-kamera.md` | CC | Kamerabild im Spiel |
| 5 | `claude-code/03-hand-tracking.md` | CC | Hand wird erkannt |
| 6 | `claude-code/04-klinge.md` | CC | Leuchtende Klinge, Probe-Schneiden |
| 7 | `codex/cx-01-styleguide.md` | CX | Farben, Schriften, Regeln |
| 8 | `claude-code/05-spielgeruest.md` | CC | Menü, Pause, Speichern |
| 9 | `claude-code/06-objekte-schneiden.md` | CC | **Erstes Spielgefühl!** |
| 10 | `codex/cx-02-obst-gemuese.md` | CX | Obst- & Gemüse-Grafiken |
| 11 | `claude-code/07-modus-klassisch.md` | CC | Modus Klassisch |
| 12 | `claude-code/08-zeitmodus.md` | CC | Zeitmodus |
| 13 | `codex/cx-03-bombe-powerups-effekte.md` | CX | Bombe, Power-ups, Effekte |
| 14 | `claude-code/09-arcade-powerups.md` | CC | Arcade mit Power-ups |
| 15 | `claude-code/10-combos-kritisch.md` | CC | Combos & kritische Treffer |
| 16 | `codex/cx-04-menues-hud.md` | CX | Menü- & HUD-Design |
| 17 | `claude-code/11-menues-hud.md` | CC | Richtige Menüs |
| 18 | `claude-code/12-tutorial.md` | CC | Tutorial & Kamera-Check |
| 19 | `claude-code/13-bestenliste-supabase.md` | CC | **Online-Bestenliste** |
| 20 | `claude-design/cd-02-logo-icon-belohnungen.md` | CD | Logo, Icon, Belohnungs-Entwürfe |
| 21 | `codex/cx-05-skins-abzeichen.md` | CX | Skins & Abzeichen |
| 22 | `codex/cx-06-logo-icons.md` | CX | Logo & App-Icons |
| 23 | `claude-code/14-erfolge-skins.md` | CC | Erfolge & Klingen-Skins |
| 24 | `claude-code/15-grafik-einbauen.md` | CC | Alles sieht fertig aus |
| 25 | `claude-code/16-tablet-feinschliff.md` | CC | Vollbild-App, tabletfest |
| 26 | `claude-code/17-testen-fehlerjagd.md` | CC | Qualitätsrunde + Spieletest |
| 27 | `claude-code/18-release.md` | CC | **Version 1.0, Freunde einladen** 🎉 |

Jederzeit: `claude-code/hilfe-prompts.md` (Fehler melden, Feinjustieren, „Wo stehen wir?“ …)

---

## 🧭 So arbeitest du mit einem Prompt

1. Prompt-Datei öffnen, den Text im grauen Kasten **komplett** kopieren.
2. Im richtigen Werkzeug einfügen (Ordner `Air-Chop` muss geöffnet sein).
3. Die KI arbeitet und fragt dich zwischendurch. Lies die Fragen in Ruhe.
4. Den Abschnitt **„Danach prüfen“** abarbeiten – am besten **auf dem Tablet**.
5. Klappt etwas nicht → `hilfe-prompts.md` → „Fehler melden“.
6. Erst wenn alles passt: committen & pushen lassen, dann zum nächsten Prompt.

**Tipp:** Für jeden Prompt eine **neue Sitzung** starten. Die KI liest `CLAUDE.md`
bzw. `AGENTS.md` und die Checkliste und weiß dann, wo ihr steht.

---

## ⚠️ Goldene Regeln

1. **Ein Prompt nach dem anderen.** Nicht springen, nicht mehrere gleichzeitig.
2. **Claude Code und Codex nie gleichzeitig** im Projekt arbeiten lassen.
3. **Nach jedem Schritt testen** – auf dem Tablet, nicht nur am PC.
4. **Passwörter und geheime Schlüssel** gibst du nie in den Chat und nie in den Code.
   Anmeldungen bei GitHub und Supabase machst du selbst.
5. **Ändern ist erlaubt!** Gefällt dir etwas nicht, ändere `docs/01-spielkonzept.md`
   und nimm den Hilfe-Prompt „Konzept ändern“.
