# CC-15 · Grafiken einbauen & Effekte polieren

**Werkzeug:** Claude Code · **Dauer:** ca. 45 Min · **Vorher:** CC-14 und CX-02, CX-03, CX-06

## Prompt
```text
Lies CLAUDE.md, DESIGN.md, docs/02-technik.md Abschnitt 9 und schau dir alle Dateien in
src/assets/sprites/, public/icons/ und design-vorschau/ an (von Codex).

1. Prüfe, dass für jedes Objekt aus dem Konzept alle drei Sprites da sind (ganz, links, rechts),
   ebenso Bombe und die drei Power-ups. Liste mir auf, was fehlt (das gebe ich dann Codex).
2. Sprites beim Laden einmal in Bitmaps passender Größe umwandeln (auch für devicePixelRatio),
   Ladefortschritt im Ladebildschirm. Platzhalter nur noch, wenn ein Sprite fehlt.
3. Hälften so ausrichten, dass die Schnittfläche zur Schnittrichtung passt
   (Sprite entlang des Schnittwinkels drehen).
4. Saft-Spritzer, Flecken und Bomben-Explosion mit Farben aus DESIGN.md, Effekt-Sprites von
   Codex nutzen, wenn vorhanden.
5. Logo von Codex im Hauptmenü und im Ladebildschirm, App-Icons und Favicon einbinden.
6. Feinschliff ("Juice"): leichtes Nachschwingen beim Erscheinen von Anzeigen, kleine
   Verlangsamung bei großen Combos, sanftes Wackeln bei Bomben – alles dezent und mit
   Werten in config.js.
7. Leistung prüfen: Wie viele FPS mit ?debug bei vielen Objekten (Wirbel-Power-up)?
   Wenn es eng wird, Effekte automatisch reduzieren.

Hake CC-15 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Alles sieht aus wie in der Design-Vorschau, keine Platzhalter mehr sichtbar.
- [ ] Wirbel-Power-up auf dem Tablet: ruckelt es?
