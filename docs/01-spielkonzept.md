# Air Chop – Spielkonzept

> Das ist die „Bibel“ des Spiels. Wenn etwas unklar ist, gilt, was hier steht.
> Willst du etwas ändern, ändere es **hier zuerst** und sag dann der KI Bescheid.

## 1. Pitch in einem Satz

**Air Chop** ist ein Browser-Spiel für Tablets: Du hältst deine Hand vor die Kamera,
dein Zeigefinger wird zur Klinge, und du zerschneidest Obst und Gemüse, das durch die
Luft fliegt – ohne den Bildschirm zu berühren.

## 2. Eckdaten (deine Entscheidungen)

| Thema | Entscheidung |
|---|---|
| Plattform | Browser, gehostet auf **GitHub Pages** (kostenlos, HTTPS) |
| Geräte | **Vor allem Tablets**: iPad (Safari) und Android-Tablets (Chrome). PC mit Webcam geht nebenbei auch. |
| Technik | **Vite + JavaScript** (kein TypeScript), Canvas 2D |
| Hand-Tracking | Google **MediaPipe Hand Landmarker** (läuft komplett im Browser) |
| Steuerung | **Nur Hand-Tracking**, Spitze des **Zeigefingers = Klinge**. Kein Touch, keine Maus. |
| Grafikstil | **2D Cartoon, bunt**: flache Formen, dicke Umrisse, Saft-Spritzer |
| Thema | **Obst & Gemüse** |
| Sprache | **Deutsch** |
| Sound | **Kein Sound** (kann später dazukommen) |
| Multiplayer | **Online-Bestenliste** über **Supabase**, Eintrag nur mit **Spitzname** (kein Login) |
| Spielmodi | **Klassisch (3 Leben)**, **Zeitmodus (60 Sek.)**, **Arcade mit Power-ups** |
| Bombe | **Kostet ein Leben** (in Modi ohne Leben: Punktabzug, siehe unten) |
| Extras | Combos & kritische Treffer, Tutorial & Kamera-Check, Klingen-Skins, Erfolge |

**Wichtig – eigener Stil:** Air Chop soll ein eigenes Spiel sein. Keine Namen, Figuren,
Grafiken, Logos oder Menüs von bestehenden Spielen nachbauen. Gleiches Genre ja, Kopie nein.

## 3. So wird gespielt (Aufbau)

- Das Tablet steht **quer** (Querformat) auf dem Tisch, in einer Hülle oder an etwas gelehnt.
- Der Spieler sitzt oder steht **ca. 50–80 cm** davor.
- Die **Frontkamera** filmt die Hand. Das Kamerabild ist **gespiegelt und abgedunkelt im
  Hintergrund** zu sehen (wie ein Spiegel), damit man sieht, wo die eigene Hand ist.
  Im Menü kann man das Kamerabild ausblenden.
- Hält das Tablet hochkant? → Hinweis „Bitte Tablet quer drehen“.

**Datenschutz-Versprechen (wird im Spiel angezeigt):**
„Das Kamerabild verlässt nie dein Gerät. Gespeichert werden nur dein Spitzname und deine Punkte.“

## 4. Kernmechanik: Schneiden

- Die Position der **Zeigefingerspitze** wird verfolgt und **geglättet** (gegen Zittern).
- Hinter dem Finger zieht eine **leuchtende Klingen-Spur** (ca. 0,15 Sek. lang).
- Die Klinge ist nur **scharf**, wenn sich der Finger **schnell genug** bewegt.
  Langsam bewegen = zielen, schnell wischen = schneiden. (So schneidet man nicht aus Versehen.)
- Wird die Hand nicht erkannt, verschwindet die Klinge. Ist die Hand **länger als 2 Sek.
  weg**, pausiert das Spiel automatisch („Hand zeigen zum Weiterspielen“).
- Getroffene Objekte **zerfallen in zwei Hälften**, die in Schnittrichtung auseinanderfliegen,
  mit einem **Saft-Spritzer** in der passenden Farbe.

## 5. Objekte

Objekte werden von unten in Bögen nach oben geworfen und fallen wieder herunter.

| Objekt | Größe | Punkte | Saftfarbe |
|---|---|---|---|
| Apfel | mittel | 1 | hellgrün/weiß |
| Orange | mittel | 1 | orange |
| Tomate | mittel | 1 | rot |
| Banane | länglich | 1 | gelb-weiß |
| Karotte | länglich | 1 | orange |
| Aubergine | mittel | 1 | lila-weiß |
| Wassermelone | groß | 1 | rot |
| Ananas | groß | 2 | gelb |
| Erdbeere | klein | 2 | rot |
| Kirsche | sehr klein | 3 | dunkelrot |

**Bombe:** schwarze Kugel mit glimmender Zündschnur, leicht pulsierend, klar erkennbar.
Wird sie getroffen: kurzer weißer Blitz und Bildschirm-Wackeln.

## 6. Spielmodi

### 6.1 Klassisch (3 Leben)
- Du startest mit **3 Leben** (als 3 Herzen oder 3 Kreuze angezeigt).
- **Verpasste Frucht** (fällt unten raus, ohne geschnitten zu werden) = **1 Leben weg**.
- **Bombe getroffen** = **1 Leben weg**.
- Keine Leben mehr = **Game Over**.
- Schwierigkeit steigt langsam: mehr Objekte pro Wurf, öfter Bomben, schnellere Würfe.
- Bestenliste: höchste Punktzahl.

### 6.2 Zeitmodus (60 Sekunden)
- **60 Sekunden**, keine Leben.
- Verpasste Früchte kosten nichts.
- **Bombe getroffen = −10 Punkte** (nicht unter 0) und 1 Sek. Wackeln.
  *(Annahme, weil es hier keine Leben gibt. Kann in `config.js` geändert werden.)*
- In den letzten 10 Sekunden wird die Zeitanzeige groß und rot.
- Bestenliste: höchste Punktzahl.

### 6.3 Arcade (mit Power-ups)
- **60 Sekunden**, keine Leben, **Bombe = −10 Punkte**.
- Ab und zu fliegen **Power-up-Objekte** (glühende Früchte mit Symbol). Schneiden aktiviert sie:

| Power-up | Aussehen | Wirkung | Dauer |
|---|---|---|---|
| **Frost** | Frucht mit Eiskristallen, hellblau leuchtend | Zeitlupe: alles fliegt halb so schnell (Timer läuft normal weiter) | 5 Sek. |
| **Gold** | goldene Birne mit Glitzer | Doppelte Punkte | 8 Sek. |
| **Wirbel** | Frucht mit Spiral-Symbol, lila | Frenzy: von links und rechts fliegen viele Früchte, keine Bomben | 4 Sek. |

- Power-ups können sich überlagern (z. B. Frost + Gold).
- Aktive Power-ups werden oben als Symbol mit ablaufendem Balken angezeigt.
- Bestenliste: höchste Punktzahl.

## 7. Punkte-Extras

### Combos
- Ein **Schnitt** = eine durchgehende Bewegung, solange die Klinge scharf ist.
- Werden in **einem Schnitt 3 oder mehr Objekte** getroffen: **Combo!**
  Bonus = **Anzahl der Objekte** (3er-Combo = +3, 5er-Combo = +5).
- Große Anzeige am Ort des letzten Treffers: „**3er-Combo! +3**“.

### Kritische Treffer
- Jeder Fruchttreffer hat **8 % Chance**, **kritisch** zu sein, wenn der Finger **sehr schnell** war.
- Kritisch = **+10 Punkte extra**, große Anzeige „**KRITISCH! +10**“, extra großer Spritzer.

## 8. Tutorial & Kamera-Check

Beim **ersten Start** (danach über „Tutorial“ im Menü erreichbar):

1. **Willkommen**: kurze Erklärung + Datenschutz-Versprechen. Button „Kamera starten“.
2. **Kamera erlauben**: Browser fragt nach Erlaubnis. Bei Ablehnung: freundliche Hilfe,
   wie man es in Safari/Chrome wieder erlaubt.
3. **Hand zeigen**: „Halte deine Hand vor die Kamera.“ Sobald erkannt: grüner Haken.
   Tipps bei Problemen: mehr Licht, weiter weg, Hand ganz ins Bild.
4. **Zielen**: „Bewege deinen Zeigefinger langsam – die Klinge folgt dir.“
5. **Probe-Schnitt**: Eine einzelne Frucht schwebt in der Mitte. „Wisch schnell durch!“
6. **Bombe**: Eine Bombe schwebt. „Bomben nicht treffen!“ (Weiter nach 3 Sek. ohne Treffer.)
7. **Fertig** → Hauptmenü.

## 9. Klingen-Skins

Werden mit **Gesamtpunkten** (Summe aller Runden, auf dem Gerät gespeichert) freigeschaltet.

| Skin | Aussehen | Freischaltung |
|---|---|---|
| Klassik | weiße Spur mit hellblauem Glühen | von Anfang an |
| Feuer | orange-rot, kleine Funken | 500 Gesamtpunkte |
| Regenbogen | Farbverlauf durch alle Farben | 1.500 Gesamtpunkte |
| Eis | hellblau mit Schneeflocken-Partikeln | 3.000 Gesamtpunkte |
| Gift | neongrün mit Blubberblasen | 5.000 Gesamtpunkte |
| Gold | golden mit Glitzer | Erfolg „Meisterkoch“ |

## 10. Erfolge (Achievements)

Auf dem Gerät gespeichert. Beim Freischalten erscheint oben kurz eine Meldung.

| Erfolg | Bedingung |
|---|---|
| Erster Schnitt | Erste Frucht geschnitten |
| Obstsalat | 100 Früchte insgesamt |
| Gemüsehändler | 1.000 Früchte insgesamt |
| Dreierpack | Erste 3er-Combo |
| Combo-König | 5er-Combo oder mehr |
| Kritiker | 10 kritische Treffer insgesamt |
| Bombenentschärfer | Klassisch-Runde mit 100+ Punkten ohne Bombentreffer |
| Überlebenskünstler | 200 Punkte in Klassisch |
| Gegen die Uhr | 150 Punkte im Zeitmodus |
| Power-Spieler | Alle 3 Power-ups in einer Arcade-Runde |
| Eiskalt | 5 Früchte während einer Frost-Zeitlupe |
| Meisterkoch | Alle anderen Erfolge |

## 11. Bestenliste (online)

- Drei Listen: **Klassisch**, **Zeitmodus**, **Arcade**.
- Anzeige: **Top 20**, umschaltbar „Diese Woche“ / „Alle Zeiten“.
- Nach jeder Runde: „Spitzname eingeben“ (2–16 Zeichen, Buchstaben, Zahlen, Leerzeichen, `_` `-`).
  Der Name wird gemerkt und beim nächsten Mal vorausgefüllt.
- Eigener Eintrag wird in der Liste hervorgehoben.
- Ohne Internet: Spiel läuft trotzdem, Hinweis „Bestenliste gerade nicht erreichbar“.
- Einfacher Schutz gegen Quatsch-Einträge (Punkte-Obergrenze, Namensfilter).
  Es ist ein Spiel unter Freunden – kein perfekter Schummelschutz nötig.

## 12. Bildschirme

1. **Ladebildschirm** (Hand-Tracking-Modell lädt, mit Fortschritt)
2. **Tutorial / Kamera-Check** (siehe 8)
3. **Hauptmenü**: Logo, Buttons „Klassisch“, „Zeitmodus“, „Arcade“, „Bestenliste“,
   „Klingen“, „Erfolge“, „Tutorial“, Schalter „Kamerabild zeigen“
4. **Spiel (HUD)**: Punkte oben links, Leben bzw. Zeit oben rechts, aktive Power-ups oben Mitte,
   Pause-Hinweis
5. **Pause**: „Hand zeigen zum Weiterspielen“ / Button „Menü“
6. **Rundenende**: Punkte, neuer Rekord?, neue Erfolge, Spitzname eingeben, „Eintragen“,
   „Nochmal“, „Menü“
7. **Bestenliste**: Tabs für die 3 Modi, Woche/Alle Zeiten
8. **Klingen-Skins**: Auswahl, gesperrte Skins mit Schloss und Bedingung
9. **Erfolge**: Liste mit erreicht/nicht erreicht

Menüs werden mit dem **Finger in der Luft** bedient: Zeigefinger über einen Button halten,
ein Ring füllt sich in **1 Sekunde**, dann wird geklickt („Hover-Klick“). Nur der Button
„Kamera starten“ ganz am Anfang muss **angetippt** werden (der Browser verlangt das).
Das Eintippen des Spitznamens geht über die normale Bildschirmtastatur.

## 13. Bewusst weggelassen (fürs Erste)

- Sound und Musik
- Touch- und Maus-Steuerung
- Echtzeit-Multiplayer
- Login / Konten
- Handy-Optimierung (Tablet hat Vorrang)

Alles davon kann später als eigener Schritt kommen.
