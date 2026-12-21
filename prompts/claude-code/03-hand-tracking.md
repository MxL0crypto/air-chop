# CC-03 · Hand-Tracking

**Werkzeug:** Claude Code · **Dauer:** ca. 30–45 Min · **Vorher:** CC-02

## Was passiert
Das Herzstück: MediaPipe erkennt deine Hand. Zum Testen werden die 21 Handpunkte als
Punkte über dem Kamerabild gezeichnet, die Zeigefingerspitze besonders groß.

## Prompt
```text
Lies CLAUDE.md und docs/02-technik.md Abschnitte 4, 5, 12 und 14.

Baue das Hand-Tracking:

1. Installiere @mediapipe/tasks-vision. Lies vorher die aktuelle offizielle Doku zum
   Hand Landmarker für das Web und nimm die aktuelle stabile Version.
2. Selbst hosten statt CDN: Die WASM-Dateien aus node_modules nach public/mediapipe/wasm/
   kopieren (am besten mit einem kleinen npm-Skript, das vor dev und build automatisch läuft,
   damit die Version immer passt). Das Modell hand_landmarker.task (float16) von Google
   nach public/models/ herunterladen. Sag mir vorher, welche Datei du woher lädst und wie groß sie ist.
   Pfade immer mit import.meta.env.BASE_URL bauen (wegen /air-chop/ auf GitHub Pages).
3. src/tracking/handTracker.js:
   - runningMode VIDEO, numHands 1
   - erst GPU-Delegate versuchen, bei Fehler automatisch CPU (und merken, was läuft)
   - Erkennung nur, wenn ein neues Kamerabild da ist (requestVideoFrameCallback,
     sonst Vergleich von video.currentTime), getrennt vom Zeichnen
   - liefert: Hand erkannt ja/nein, alle 21 Punkte, Zeigefingerspitze (Punkt 8), Zeitstempel
4. src/tracking/coords.js: Umrechnung Kamera → Bildschirm genau wie in Abschnitt 5
   (spiegeln, cover-Skalierung, optionaler Zoom aus config.js). Mit Vitest-Tests.
5. src/tracking/oneEuroFilter.js: One-Euro-Filter für x und y, Werte in config.js.
   Mit Vitest-Tests (z. B. ruhiges Signal bleibt ruhig, Sprung wird verfolgt).
6. Ladebildschirm, solange das Modell lädt ("Hand-Erkennung wird geladen …").
7. Debug-Overlay, das nur mit ?debug in der Adresse erscheint: alle 21 Punkte und Linien,
   Zeigefingerspitze groß (roh UND geglättet in zwei Farben), FPS fürs Zeichnen,
   Erkennungen pro Sekunde, GPU/CPU, Erkennungs-Sicherheit.
8. Ohne ?debug: nur ein großer leuchtender Punkt an der geglätteten Zeigefingerspitze.

Erkläre mir einfach, wie MediaPipe funktioniert (was sind Landmarks?) und was der
One-Euro-Filter macht. Hake CC-03 ab und committe (frag mich vor dem Push).
```

## Danach prüfen (auf dem Tablet, Adresse mit `?debug` am Ende)
- [ ] Die Punkte liegen genau auf deiner Hand.
- [ ] Der große Punkt folgt deinem Zeigefinger flüssig und zittert kaum.
- [ ] Erkennungen pro Sekunde ≥ 20? (Schreib dir die Zahl und GPU/CPU auf.)
- [ ] Kannst du mit dem Finger alle vier Bildschirmecken erreichen? Wenn nicht: sag Claude,
      es soll den Zoom in `config.js` erhöhen.
