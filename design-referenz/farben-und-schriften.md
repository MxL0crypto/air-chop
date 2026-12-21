# Air Chop

Visueller Look für das Browser-Spiel „Air Chop“: Man hält die Hand vor die Frontkamera eines Tablets (Querformat, 1180 × 820), der Zeigefinger wird zur leuchtenden Klinge und zerschneidet Obst und Gemüse. Bomben darf man nicht treffen. Alles wird mit dem Finger in der Luft bedient. Dieser Stand hält die gewählte Farbwelt **Sonniger Obstmarkt** fest, abgeleitet aus den ersten Hauptmenü-Entwürfen. Weitere Bildschirme (HUD, Rundenende, Bestenliste, Tutorial) und Komponenten folgen.

## Inhalt und Ton

- Alle Texte auf Deutsch, kurz, fröhlich, direkt: „Klassisch“, „Zeitmodus“, „Arcade“, „Bestenliste“, „Klingen“, „Erfolge“, „Tutorial“, „Kamerabild zeigen“.
- Zielgruppe: Jugendliche und Freunde, die zusammen um ein Tablet sitzen.
- Keine Anlehnung an bestehende Spiele.

## Visuelle Grundlagen

- **Stil:** 2D-Cartoon, flache Farben, dicke dunkle Umrisse (`stroke-knopf` in `ink`), kleine weiße Glanzlichter, saftig.
- **Hintergrund:** gespiegeltes, abgedunkeltes Kamerabild unter `ground`.
- **Farben:** `sun` #FFD23F, `orange` #FF9A2E, `leaf` #7ED957, `tomato` #FF5A4A, `cream` #FFF1CC, `ink` #2B1708, `ground` #2A2016, `blade` #6FE9FF.
- **Knöpfe:** Hauptknöpfe in leaf, orange, sun (`radius-lg`), weitere in cream (`radius-sm`). Text immer `ink` auf hellen Knöpfen, `cream` auf `ground`. Unter jedem Knopf die harte Kante `shadow-knopf`.
- **Glanzlicht:** weißer Streifen 70 × 12 px oben links im Knopf, 60 % Deckkraft.
- **Schriften (Google Fonts):** Lilita One für Logo, Knöpfe und Zahlen; Nunito 800 für Text.

## Lesbarkeit und Bedienung

- Aus 50–80 cm lesbar: Text mindestens 24 px, Knopftexte 40–54 px, Kontraste stark.
- Bedienung per Finger über dem Knopf: Ein Ring (`blade`) füllt sich eine Sekunde lang, dann wird geklickt.
- Zustand „Finger drüber“: Knopf 6 % größer, `shadow-aktiv`, Fingerspitze weiß mit Ring in `blade`, halb voll nach 0,5 Sekunden.
- Klingen-Spur: weiße Linie mit breitem `blade`-Schein.

## Ikonografie

Einfache Symbole im Strich-Stil, 4 px Umriss in `ink`, Füllung `cream` oder Knopf-Akzent: Frucht-Scheibe (Klassisch), Uhr (Zeitmodus), Blitz (Arcade), Pokal (Bestenliste), Klinge (Klingen), Stern (Erfolge), Play-Kreis (Tutorial). Keine Emojis.

## Offen

- Zweite Farbwelt „Knallige Saftbar“ (Violett, Limette, Türkis, Pink; Schrift Titan One) wurde entworfen, aber nicht gewählt.
- Noch zu entwerfen: Spiel-HUD, Rundenende, Bestenliste, Tutorial-Schritt.
