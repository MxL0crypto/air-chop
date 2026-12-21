# CX-02 · Obst- & Gemüse-Grafiken

**Werkzeug:** Codex · **Dauer:** ca. 30–45 Min · **Wann:** nach CC-06 und CX-01

## Prompt
```text
Lies AGENTS.md, DESIGN.md und docs/01-spielkonzept.md Abschnitt 5.

Zeichne die Obst- und Gemüse-Sprites als handgeschriebene SVGs in src/assets/sprites/:

Sorten (Dateiname): Apfel (apfel), Orange (orange), Tomate (tomate), Banane (banane),
Karotte (karotte), Aubergine (aubergine), Wassermelone (wassermelone), Ananas (ananas),
Erdbeere (erdbeere), Kirsche (kirsche).

Für jede Sorte drei Dateien:
- <name>.svg – ganz
- <name>-links.svg und <name>-rechts.svg – die zwei Hälften nach einem senkrechten Schnitt
  durch die Mitte. Die Schnittfläche zeigt das Innere (Fruchtfleisch, Kerne, Muster),
  in der Saftfarbe aus DESIGN.md. Jede Hälfte im gleichen 256×256-Raster wie die ganze Frucht,
  an ihrer ursprünglichen Position (damit sie im Spiel genau übereinanderpassen).

Regeln:
- Stil genau nach DESIGN.md: flache Farben, dicker dunkler Umriss, ein Glanzlicht.
- Größenverhältnisse aus dem Konzept: Wassermelone und Ananas groß (füllen fast das Raster),
  Erdbeere klein, Kirsche sehr klein – aber alle im 256er-Raster mittig.
- Sofort erkennbar aus 70 cm Entfernung, auch wenn sie sich drehen.
- Je Datei möglichst unter 6 KB, keine eingebetteten Bilder.
- Eigene Gestaltung, nichts aus bestehenden Spielen nachahmen.

Lege design-vorschau/sprites.html an: alle Sorten in einer Reihe, darunter jeweils die
zwei Hälften leicht auseinandergezogen, auf dunklem und auf hellem Hintergrund.
```

## Danach prüfen
- [ ] `design-vorschau/sprites.html` öffnen: Ist jede Sorte sofort erkennbar?
- [ ] Passen die Hälften zusammen wieder genau zur ganzen Frucht?
