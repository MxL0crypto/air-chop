# Air Chop – Sonniger Obstmarkt

## Stimmung

Air Chop fühlt sich an wie ein sonniger Obststand in Bewegung. Auf warmem Dunkelbraun leuchten sonnengelbe, orange und blattgrüne Knöpfe neben saftigen Schnittflächen. Dicke braune Konturen, cremefarbene Flächen und weiße Glanzstreifen geben dem Spiel seinen Cartoon-Look.

## Farben

| Name | Hex | CSS-Variable |
| --- | --- | --- |
| Ground · Dunkelbraun | #2A2016 | --color-background |
| HUD-Braun | #463323 | --color-surface |
| Kameraschleier | #2A2016CC | --color-overlay |
| Ink · Tinte | #2B1708 | --color-ink |
| Cream · Creme | #FFF1CC | --color-text |
| Muted · Sand | #CDBB93 | --color-muted |
| Sun · Sonnengelb | #FFD23F | --color-primary |
| Orange | #FF9A2E | --color-accent |
| Leaf · Blattgrün | #7ED957 | --color-success |
| Tomato · Tomatenrot | #FF5A4A | --color-danger |
| Blade · Klingentürkis | #6FE9FF | --color-blade |
| Weiß | #FFFFFF | --color-white |
| Knopfglanz | #FFFFFF99 | --color-shine |
| Gold | #FFC04D | --color-gold |
| Frost · Eisblau | #A7EAFF | --color-frost |
| Wirbel · Lila | #CFABFF | --color-whirl |
| Gesperrt · Graubraun | #645343 | --color-locked |

Ground liegt mit 80 % Deckkraft über dem gespiegelten Kamerabild. Creme ist die Schriftfarbe auf Braun und die Fläche für Nebenknöpfe und helle Karten. Sand ist für Nebentext auf dunklen Flächen vorgesehen. Auf hellen Flächen steht Tinte. Tomatenrot kennzeichnet Leben und Warnflächen. Die Klinge hat eine weiße Spur mit breitem türkisfarbenem Schein. Gold, Frost und Wirbel bekommen Stern, Schneeflocke und Spirale.

### Saftfarben

| Farbe | Hex | CSS-Variable |
| --- | --- | --- |
| Apfel | `#E5F8B5` | `--juice-apfel` |
| Orange | `#FFAA48` | `--juice-orange` |
| Tomate | `#FA5752` | `--juice-tomate` |
| Banane | `#FFF0AD` | `--juice-banane` |
| Karotte | `#FF843F` | `--juice-karotte` |
| Aubergine | `#E6CEF9` | `--juice-aubergine` |
| Wassermelone | `#FF607A` | `--juice-wassermelone` |
| Ananas | `#FFE06B` | `--juice-ananas` |
| Erdbeere | `#F94B68` | `--juice-erdbeere` |
| Kirsche | `#C73357` | `--juice-kirsche` |

## Schriften

Lilita One (400) setzt Logo, Knöpfe und Zahlen. Nunito (800) setzt Fließtext und Beschriftungen. Beide Originalschriften stehen unter der SIL Open Font License und liegen samt Lizenzdateien lokal unter src/styles/fonts/. [Lilita One](https://github.com/google/fonts/tree/main/ofl/lilitaone) · [Nunito](https://github.com/google/fonts/tree/main/ofl/nunito)

| Einsatz | Größe | Zeilenhöhe |
| --- | ---: | ---: |
| Logo | 156 px | 1 |
| Hauptknopf | 54 px | 1 |
| Nebenknopf | 40 px | 1 |
| Punktzahl am Rundenende | 96 px | 1 |
| Punkte und Zeit im HUD | 54 px | 1 |
| Zeit in den letzten 10 Sekunden | 64 px | 1 |
| Fließtext | 30 px | 1,3 |
| Hinweise, Tabs und HUD-Beschriftung | 24 px | 1,3 |

Die Skala gilt für das Querformat mit 1180 × 820 px und 50–80 cm Betrachtungsabstand. Spieltexte bleiben kurz und deutsch.

## Konturen und Flächen

- Knöpfe und HUD-Karten haben 6 px Kontur in Tinte. Symbole in Knöpfen nutzen 4 px, das Logo 16 px. Strichenden und Ecken der Symbole abrunden.
- Hauptknöpfe haben 40 px Radius bei 200 px Höhe. Nebenknöpfe haben 34 px Radius und je nach Reihe 140 oder 100 px Höhe. Schalter, Tabs und Balken sind pillenförmig mit 999 px Radius.
- Die Abstände aus der Vorlage betragen 8 px für kleine Zwischenräume, 16 px zwischen Symbol und Text, 30 px zwischen Knöpfen und 80 px zum Bildschirmrand.
- Die harte Schattenkante unter Knöpfen ist 8 px tief, gemäß tokens.json. Hauptknöpfe haben oben links einen weißen Glanzstreifen von 70 × 12 px mit 60 % Deckkraft. Das Logo hat einen 10 px tiefen Schatten. „Air“ steht in Creme, „Chop“ in Sonnengelb.
- Sprites erhalten in der 256er-Zeichenfläche eine 8 Einheiten starke Kontur in Tinte. Schnittkanten und Kerne können 5 Einheiten stark sein. Eine kleine weiße Glanzfläche oben links reicht.
- Das Beispiel-HUD zeigt Punkte links, aktive Power-ups mit jeweils eigenem Ablaufbalken mittig und Leben oder Zeit rechts. Ab zehn verbleibenden Sekunden wird die Zeit größer und erhält eine tomatenrote Warnfläche mit dunkler Zahl.

## Knöpfe

| Zustand | Darstellung |
| --- | --- |
| Normal | Klassisch in Blattgrün, Zeitmodus in Orange und Arcade in Sonnengelb. Nebenknöpfe in Creme. Text, Kontur und harte Schattenkante in Tinte. |
| Finger drüber | Der Knopf wächst auf 106 %. Über dem dunklen Umriss liegen ein 6 px weißer Rand, gelbes Leuchten und eine tiefere Schattenkante. Die weiße Fingerspitze sitzt im Blade-Ring. Der Ring füllt sich ab 12 Uhr im Uhrzeigersinn, ist nach 0,5 s halb voll und löst nach 1 s aus. Beim Verlassen beginnt er wieder bei null. |
| Gedrückt | Der Knopf sinkt 4 px ab, die Schattenkante schrumpft um 4 px. |
| Gesperrt | Graubrauner Knopf mit Cremetext und Schloss. Die Freischaltbedingung steht darunter. Der Füllring bleibt ausgeblendet. |

## Bewegung

| Anwendung | Dauer | Kurve |
| --- | ---: | --- |
| Fingerring | 1.000 ms | Linear |
| Knopfdruck | 90 ms | Standard |
| Menü- und Kartenwechsel | 220 ms | Einblenden mit Auslauf |
| Punkteimpuls | 240 ms | Einblenden mit Auslauf |
| Combo- und Treffermeldung | 900 ms | Einblenden mit Auslauf |
| Klingenspur | 150 ms | Linear ausblenden |
| Power-up-Balken | Verbleibende Power-up-Dauer laut Spielkonzept | Linear |

Auslauf nutzt `cubic-bezier(0.16, 1, 0.3, 1)`, Standard nutzt `cubic-bezier(0.2, 0, 0.2, 1)`. Bei reduzierter Bewegung bleiben Anzeigen und der Fingerring sichtbar. Karten, Punkte und Treffertexte erscheinen ohne Verschieben oder Skalieren.

## Do’s und Don’ts

| So einsetzen | Vermeiden |
| --- | --- |
| Große Silhouetten und wenige breite Glanzflächen | Haarlinien, Texturen und kleinteilige Fruchtdetails |
| Deckende HUD-Flächen und kurze deutsche Beschriftungen | Kleine Schrift und Zahlen direkt auf dem Kamerabild |
| Farbe zusammen mit Symbol, Beschriftung oder Füllstand | Zustände, die sich nur farblich unterscheiden |
| Platz in der Mitte für Flugbahnen und Treffertexte | Daueranimationen an Knöpfen und im HUD |
| Einfache Strichsymbole wie Uhr, Blitz und Pokal | Emojis als Spielsymbole |

Die Werte stehen in [tokens.css](src/styles/tokens.css). Die [Vorschau](design-vorschau/styleguide.html) lässt sich direkt im Browser öffnen.
