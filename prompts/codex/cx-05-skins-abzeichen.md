# CX-05 · Klingen-Skins & Erfolgs-Abzeichen

**Werkzeug:** Codex · **Dauer:** ca. 30 Min · **Wann:** nach CD-02, vor CC-14

## Prompt
```text
Lies AGENTS.md, DESIGN.md, docs/01-spielkonzept.md Abschnitte 9 und 10 und die Entwürfe
in design-referenz/ (besonders Klingen- und Erfolge-Bildschirm aus CD-02).

1. Klingen-Skins: Ergänze DESIGN.md um einen Abschnitt "Klingen-Skins" mit genauen Werten
   für jeden der 6 Skins (Klassik, Feuer, Regenbogen, Eis, Gift, Gold): Kernfarbe,
   Glühfarbe, Glühstärke, Farbverlauf entlang der Spur, Partikel (Form, Farbe, Menge,
   Lebensdauer). Claude Code baut die Klinge danach im Code.
   Dazu kleine Partikel-Sprites in src/assets/sprites/klinge/: funke.svg, schneeflocke.svg,
   blase.svg, glitzer.svg.
2. Skin-Karten-Vorschaubilder in src/assets/sprites/klinge/: je Skin ein SVG mit einer
   geschwungenen Beispiel-Spur (klassik.svg, feuer.svg, regenbogen.svg, eis.svg, gift.svg,
   gold.svg) und schloss.svg.
3. Erfolgs-Abzeichen in src/assets/sprites/erfolge/: 12 runde Abzeichen mit Symbol
   (erster-schnitt, obstsalat, gemuesehaendler, dreierpack, combo-koenig, kritiker,
   bombenentschaerfer, ueberlebenskuenstler, gegen-die-uhr, power-spieler, eiskalt,
   meisterkoch). Ohne Text im Bild (der Name steht daneben). Meisterkoch besonders edel.
   Die graue "nicht geschafft"-Version macht das Spiel per CSS-Filter – teste, dass das gut aussieht.
4. design-vorschau/belohnungen.html: alle Skins und Abzeichen (bunt und grau).
```

## Danach prüfen
- [ ] Sind alle 12 Abzeichen unterscheidbar, auch klein?
