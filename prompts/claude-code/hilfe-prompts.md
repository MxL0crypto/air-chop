# Hilfe-Prompts (jederzeit benutzbar)

Ersetze die Teile in `<spitzen Klammern>`.

## 🐞 Fehler melden
```text
Lies CLAUDE.md. Im Spiel gibt es einen Fehler:
- Gerät: <z. B. iPad 9. Generation, Safari / Samsung Galaxy Tab, Chrome / PC>
- Was ich gemacht habe: <Schritte>
- Was passiert ist: <z. B. Bildschirm bleibt schwarz>
- Was ich erwartet habe: <...>
- Fehlermeldung oder Screenshot: <falls vorhanden>
Finde die Ursache, erkläre sie mir einfach, repariere sie und sag mir, wie ich prüfe,
dass es jetzt geht. Committe danach (frag mich vor dem Push).
```

## 🎚️ Etwas fühlt sich falsch an (Feinjustieren)
```text
Lies CLAUDE.md. Beim Spielen auf dem Tablet fühlt sich <z. B. das Schneiden zu schwer /
die Klinge zu träge / Klassisch zu schnell schwer> an. Welche Werte in src/config.js
beeinflussen das? Schlag mir 2–3 Einstellungen vor (vorsichtig / mittel / stark),
stell die mittlere ein und sag mir, wie ich vergleiche.
```

## ✏️ Konzept ändern
```text
Lies CLAUDE.md. Ich möchte etwas am Spiel ändern: <Beschreibung>.
Ändere zuerst docs/01-spielkonzept.md (zeig mir die Änderung), dann den Code.
Sag mir vorher, welche Teile davon betroffen sind und ob etwas kaputtgehen kann.
```

## 🤔 Erklär mir das
```text
Erklär mir in einfachen Worten, ohne Fachchinesisch, wie <z. B. das Hand-Tracking /
die Bestenliste / die Datei src/game/blade.js> funktioniert. Zeig mir die 3 wichtigsten
Stellen im Code und was dort passiert.
```

## 🧭 Wo stehen wir?
```text
Lies CLAUDE.md und docs/04-checkliste.md. Prüfe im Code, ob das Abgehakte wirklich fertig ist
und funktioniert. Sag mir, welcher Prompt aus prompts/ als Nächstes dran ist.
```

## 🔄 Neue Sitzung, Faden wieder aufnehmen
```text
Wir arbeiten am Spiel Air Chop. Lies CLAUDE.md, docs/04-checkliste.md und die letzten
10 Git-Commits (git log), damit du weißt, wo wir stehen. Fass es mir in 3 Sätzen zusammen.
```

## 🆘 Alles kaputt, zurück zum letzten guten Stand
```text
Seit meiner letzten Änderung geht nichts mehr. Zeig mir die letzten Commits und was seitdem
geändert wurde (git status, git diff). Erkläre mir die Möglichkeiten, zum letzten
funktionierenden Stand zurückzugehen, ohne etwas Wichtiges zu verlieren. Mach nichts
Endgültiges, bevor ich zustimme.
```

## 🔐 Sicherheits-Check (vor jedem großen Push)
```text
Suche im ganzen Repo und in der Git-Historie nach Schlüsseln, Passwörtern, Tokens oder
der Datei .env.local. Prüfe, dass nur der öffentliche Supabase-Publishable-Key verwendet wird.
Sag mir, was du gefunden hast, bevor du etwas änderst.
```
