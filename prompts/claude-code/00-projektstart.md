# CC-00 · Projektstart

**Werkzeug:** Claude Code · **Dauer:** ca. 15 Min · **Vorher:** nichts

## Was passiert
Claude Code liest das Konzept und baut das leere Grundgerüst: Vite-Projekt, Ordner,
Git, erste Testseite. Danach läuft auf deinem PC eine Seite mit „Air Chop“.

## So startest du
Claude-App → Tab **Code** → als Ordner diesen Ordner **`Air-Chop`** wählen → Prompt einfügen.

## Prompt
```text
Hallo! Wir bauen zusammen das Browser-Spiel "Air Chop". Ich habe keine Programmiererfahrung,
bitte erkläre alles einfach und auf Deutsch.

Lies zuerst diese Dateien komplett: CLAUDE.md, docs/01-spielkonzept.md, docs/02-technik.md,
docs/03-einrichtung.md, docs/04-checkliste.md. Fasse mir danach in 5 Sätzen zusammen, was wir
bauen, damit ich sehe, dass du es verstanden hast.

Dann richte das Projekt ein, direkt in diesem Ordner (die Ordner docs/, prompts/ und
dashboard/ und die Dateien CLAUDE.md und AGENTS.md bleiben, wie sie sind):

1. Prüfe, dass Node.js, npm und Git installiert sind (Versionen anzeigen).
2. Lege ein Vite-Projekt mit Vanilla JavaScript an (ohne TypeScript, ohne Framework).
   Weil der Ordner nicht leer ist, lege die Dateien von Hand an statt mit "npm create",
   oder erzeuge sie in einem Temp-Ordner und kopiere sie rüber.
3. vite.config.js mit base: '/air-chop/'.
4. Ordnerstruktur aus docs/02-technik.md Abschnitt 2 anlegen (leere Ordner mit .gitkeep,
   wo nötig). src/config.js mit einem ersten Kommentar-Kopf anlegen.
5. Vitest als Entwickler-Abhängigkeit, Skript "npm test" (einmal laufen, nicht im Watch-Modus).
   Ein erster kleiner Test, damit npm test grün ist.
6. index.html: Titel "Air Chop", lang="de", Viewport für Tablets (kein Zoomen),
   eine Vollbild-Canvas und ein Overlay-Container für Menüs. Erstmal steht in der Mitte
   groß "Air Chop" und darunter "Bald geht's los".
7. .gitignore (node_modules, dist, .env.local, .env.*.local) und .env.example mit den
   zwei leeren Variablen VITE_SUPABASE_URL und VITE_SUPABASE_KEY.
8. README.md im Hauptordner: kurze Beschreibung des Spiels und wie man es startet.
   (Die alte README.md in diesem Ordner ist meine Anleitung: verschiebe sie nach
   docs/00-anleitung.md und passe darin nichts an.)
9. git init, Branch "main", erster Commit "Projektstart".
10. Starte den Entwicklungsserver und sag mir, welche Adresse ich im Browser öffnen soll.

Erkläre mir am Ende in einfachen Worten: Was ist Vite, was ist npm, was ist ein Commit?
Hake CC-00 in docs/04-checkliste.md ab.
```

## Danach prüfen
- [ ] Im Browser steht „Air Chop – Bald geht's los“.
- [ ] Claude Code hat einen Commit gemacht.
- [ ] Die Anleitung liegt jetzt in `docs/00-anleitung.md`.
