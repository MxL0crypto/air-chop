# CD-01 · Look & Bildschirme entwerfen

**Werkzeug:** Claude Design (claude.ai) · **Dauer:** ca. 20–30 Min · **Wann:** nach CC-01 (geht auch nebenbei)

## Was passiert
Bevor Codex die echten Grafiken baut, probierst du in Claude Design aus, wie Air Chop
aussehen soll. Du bekommst klickbare Entwürfe und kannst so lange ändern, bis es dir gefällt.

## So geht's
1. claude.ai öffnen → **Design** → neues Projekt.
2. Prompt unten einfügen. Optional die Datei `docs/01-spielkonzept.md` anhängen.
3. Mit Folge-Nachrichten ändern („Hintergrund heller“, „Knöpfe runder“ …).
4. Wenn es dir gefällt: Screenshots der Bildschirme (oder den Export) in einen neuen Ordner
   **`design-referenz/`** im Projektordner `Air-Chop` legen. Codex schaut dort hinein.

## Prompt
```text
Entwirf das visuelle Design für mein Browser-Spiel "Air Chop" – eine Reihe von Bildschirmen
für ein Tablet im Querformat (1180 × 820).

Das Spiel: Man hält die Hand vor die Frontkamera des Tablets, der Zeigefinger wird zur
leuchtenden Klinge, und man zerschneidet Obst und Gemüse, das von unten durch die Luft geworfen
wird. Bomben darf man nicht treffen. Bedient wird alles mit dem Finger in der Luft:
Man hält den Finger über einen Knopf, ein Ring füllt sich eine Sekunde lang, dann wird geklickt.
Im Hintergrund ist das Kamerabild des Spielers gespiegelt und abgedunkelt zu sehen.

Stil: 2D-Cartoon, bunt, fröhlich, flache Farben mit dicken dunklen Umrissen und kleinen
Glanzlichtern, saftig. Für Jugendliche und Freunde, die zusammen um ein Tablet sitzen.
Ein eigener, frischer Look – bitte nicht an bestehende Spiele anlehnen.
Alles muss aus 50–80 cm Entfernung gut lesbar sein: große Schrift, große Knöpfe, starke Kontraste.
Alle Texte auf Deutsch.

Bitte diese Bildschirme:
1. Hauptmenü: Logo "Air Chop", Knöpfe Klassisch, Zeitmodus, Arcade, Bestenliste, Klingen,
   Erfolge, Tutorial, Schalter "Kamerabild zeigen". Ein Knopf im Zustand "Finger drüber, Ring halb voll".
2. Spiel-HUD mitten in einer Runde: Punkte oben links, 3 Leben oben rechts, ein aktives
   Power-up oben Mitte mit Ablauf-Balken, mehrere Früchte in der Luft, eine halbierte Frucht
   mit Saftspritzer, eine Bombe, die leuchtende Klingen-Spur, eine Anzeige "3er-Combo! +3".
3. Rundenende: große Punktzahl, "Neuer Rekord!", ein neu freigeschalteter Erfolg,
   Namensfeld "Spitzname", Knöpfe Eintragen, Nochmal, Menü.
4. Bestenliste: Tabs Klassisch / Zeitmodus / Arcade, Umschalter Woche / Alle Zeiten,
   Top-10-Liste mit hervorgehobenem eigenem Eintrag.
5. Tutorial-Schritt "Halte deine Hand vor die Kamera" mit einer gezeichneten Hand und
   einem Erkennungs-Kreis.

Schlag mir zuerst zwei unterschiedliche Farbwelten vor (z. B. sonniger Obstmarkt vs.
knallige Saftbar) und zeig das Hauptmenü in beiden, bevor du alle Bildschirme baust.
Gib am Ende eine kurze Liste der verwendeten Farben (mit Hex-Codes) und Schriften
(nur frei verfügbare, z. B. Google Fonts) aus.
```

## Danach
- [ ] Bildschirme/Export liegen in `Air-Chop/design-referenz/`.
- [ ] Die Farb- und Schriftliste als `design-referenz/farben-und-schriften.md` gespeichert.
