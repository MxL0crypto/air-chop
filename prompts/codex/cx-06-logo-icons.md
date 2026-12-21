# CX-06 · Logo & App-Icons

**Werkzeug:** Codex · **Dauer:** ca. 20 Min · **Wann:** nach CD-02, vor CC-15

## Prompt
```text
Lies AGENTS.md, DESIGN.md und schau dir in design-referenz/ das gewählte Logo und Icon an
(logo-favorit.png, icon-favorit.png – falls nicht vorhanden, entwirf selbst im Stil von DESIGN.md).

1. src/assets/sprites/logo.svg: Schriftzug "Air Chop" mit Bild-Element, als echte Pfade
   (Schrift in Pfade umgewandelt, damit keine Schriftdatei nötig ist). Gut lesbar auf dunklem
   Kamerabild-Hintergrund. Dazu logo-hell.svg für helle Hintergründe.
2. public/icons/icon.svg: App-Icon ohne Text, quadratisch, erkennbar auch bei 48 px.
3. PNG-Versionen in public/icons/: icon-192.png, icon-512.png, icon-maskable-512.png
   (mit Sicherheitsrand für Android), apple-touch-icon.png (180×180, ohne Transparenz),
   favicon-32.png. Erzeuge sie aus dem SVG mit einem kleinen Skript in design-vorschau/,
   OHNE package.json zu ändern (z. B. einmalig mit npx). Geht das nicht, sag mir Bescheid.
   Beschreibe in design-vorschau/HINWEISE.md, wie man sie neu erzeugt.
4. In design-vorschau/HINWEISE.md notieren, welche Dateien Claude Code im Manifest und in
   index.html einbinden soll.
5. design-vorschau/logo.html: Logo groß auf dunkel und hell, Icon in allen Größen,
   Icon als Beispiel auf einem simulierten Home-Bildschirm.
```

## Danach prüfen
- [ ] Icon bei kleiner Größe noch erkennbar?
