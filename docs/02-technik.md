# Air Chop – Technik

> Für die KI (und zum Nachlesen). Beschreibt, **wie** das Spiel gebaut wird.
> Was das Spiel **ist**, steht in `01-spielkonzept.md`.

## 1. Bausteine

| Baustein | Wofür | Hinweis |
|---|---|---|
| **Vite** (Vanilla JS, ES-Module) | Entwicklungs-Server und Build | `npm run dev`, `npm run build` |
| **Canvas 2D** | Spielgrafik (Objekte, Klinge, Partikel) | eine `<canvas>` über die ganze Fläche |
| **HTML + CSS** | Menüs, HUD, Overlays | liegen über der Canvas |
| **@mediapipe/tasks-vision** | Hand Landmarker (21 Punkte pro Hand) | WASM + Modell **selbst hosten** in `public/` |
| **@supabase/supabase-js** | Online-Bestenliste | nur Publishable/Anon-Key im Browser |
| **Vitest** | Tests für Logik (Kollision, Punkte, Filter) | `npm test` |
| **GitHub Actions + GitHub Pages** | automatisch veröffentlichen | bei jedem Push auf `main` |

Keine weiteren Bibliotheken ohne guten Grund (keine Game-Engine, kein UI-Framework).

## 2. Ordnerstruktur (Ziel)

```
Air-Chop/
├─ CLAUDE.md               ← Regeln für Claude Code
├─ AGENTS.md               ← Regeln für Codex
├─ DESIGN.md               ← Styleguide (erstellt Codex)
├─ docs/                   ← Konzept, Technik, Einrichtung, Checkliste
├─ prompts/                ← alle Prompts
├─ index.html
├─ vite.config.js
├─ package.json
├─ .env.example            ← Vorlage für Supabase-Werte (ohne echte Werte)
├─ .github/workflows/deploy.yml
├─ public/
│  ├─ mediapipe/wasm/      ← WASM-Dateien von MediaPipe
│  ├─ models/hand_landmarker.task
│  ├─ icons/               ← App-Icons
│  └─ manifest.webmanifest
├─ supabase/
│  └─ schema.sql           ← Tabelle + Schutzregeln
└─ src/
   ├─ main.js              ← Einstieg
   ├─ config.js            ← ALLE Stellschrauben (Zahlen) an einem Ort
   ├─ camera/camera.js
   ├─ tracking/handTracker.js
   ├─ tracking/oneEuroFilter.js
   ├─ tracking/coords.js   ← Kamera-Koordinaten → Bildschirm
   ├─ game/game.js         ← Spielschleife, Zustände
   ├─ game/blade.js
   ├─ game/collision.js
   ├─ game/spawner.js
   ├─ game/particles.js
   ├─ game/scoring.js
   ├─ game/entities/       ← fruit.js, bomb.js, powerup.js
   ├─ game/modes/          ← classic.js, timed.js, arcade.js
   ├─ ui/                  ← screens/, hud.js, hoverButton.js
   ├─ services/            ← leaderboard.js, storage.js, achievements.js, skins.js
   ├─ assets/sprites/      ← SVG-Grafiken (von Codex)
   └─ styles/              ← CSS (von Codex gestaltet)
```

## 3. Kamera

- `navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false })`
- **Nur nach einem Tipp** des Spielers starten (Button „Kamera starten“) – iPad-Safari verlangt das.
- `<video>` braucht `playsinline`, `muted`, `autoplay`. Sonst spielt iOS das Video nicht oder im Vollbild.
- Funktioniert nur über **HTTPS** (GitHub Pages) oder `localhost`.
- Fehler sauber auf Deutsch erklären: `NotAllowedError` (abgelehnt), `NotFoundError` (keine Kamera),
  `NotReadableError` (Kamera von anderer App belegt), kein HTTPS.
- Kamera stoppen, wenn der Tab im Hintergrund ist (`visibilitychange`), und wieder starten.

## 4. Hand-Tracking

- `FilesetResolver.forVisionTasks(BASE + 'mediapipe/wasm')` und
  `HandLandmarker.createFromOptions(...)` mit:
  - `modelAssetPath`: `BASE + 'models/hand_landmarker.task'` (float16-Modell von Google)
  - `runningMode: 'VIDEO'`, `numHands: 1`
  - `delegate: 'GPU'`, **bei Fehler automatisch auf `'CPU'` zurückfallen** (manche iPads)
- `BASE` = `import.meta.env.BASE_URL` (wichtig für GitHub Pages mit Unterordner).
- `detectForVideo(video, performance.now())` nur aufrufen, wenn ein **neues Kamerabild** da ist
  (`video.requestVideoFrameCallback`, sonst `currentTime` vergleichen).
- **Erkennen und Zeichnen sind getrennt:** Zeichnen läuft mit 60 FPS (`requestAnimationFrame`),
  Erkennung so schnell das Gerät kann (Ziel: ≥ 20 pro Sek. auf dem Tablet).
- Genutzt wird **Landmark 8** (Zeigefingerspitze). Die anderen Punkte nur fürs Debug-Overlay.
- **Glättung:** One-Euro-Filter auf x und y (gegen Zittern, aber wenig Verzögerung).
  Startwerte in `config.js`: `minCutoff ≈ 1.0`, `beta ≈ 0.02`, `dCutoff = 1.0` – auf dem Tablet feinjustieren.
- Version prüfen: aktuelle Doku von MediaPipe Tasks Vision (Web) lesen, bevor gebaut wird.

## 5. Koordinaten (wichtig, häufige Fehlerquelle!)

Die Landmarks sind **normalisiert** (0–1) im **Kamerabild**. Der Bildschirm hat ein anderes
Seitenverhältnis, und das Bild ist **gespiegelt**.

1. Spiegeln: `x = 1 - x`
2. Das Kamerabild wird wie `object-fit: cover` angezeigt:
   `scale = max(W / vw, H / vh)`, `offsetX = (W - vw*scale) / 2`, `offsetY = (H - vh*scale) / 2`
3. Bildschirm: `sx = offsetX + x * vw * scale`, `sy = offsetY + y * vh * scale`

Diese Umrechnung steht **nur** in `tracking/coords.js` und hat einen Test.
Optional (in `config.js`): ein „Zoom“, damit man den ganzen Bildschirm erreicht,
ohne die Hand ganz an den Kamerarand zu bewegen (z. B. die mittleren 80 % des Kamerabilds
auf 100 % des Bildschirms abbilden).

## 6. Klinge & Kollision

- Die Klinge speichert die Punkte der letzten ~150 ms (mit Zeitstempel).
- **Scharf**, wenn Geschwindigkeit > Schwelle (in Bildschirm-Diagonalen pro Sekunde,
  damit es auf jeder Bildschirmgröße gleich ist). Schwelle in `config.js`.
- Ein **Schnitt** beginnt, wenn die Klinge scharf wird, und endet, wenn sie stumpf wird
  oder die Hand verschwindet (für Combos).
- Kollision: Für jedes neue Liniensegment (vorheriger Punkt → neuer Punkt) wird
  **Segment gegen Kreis** geprüft. So werden auch schnelle Bewegungen mit großen Sprüngen erwischt.
- Jedes Objekt kann nur einmal geschnitten werden.
- Schnittwinkel = Richtung des Segments → bestimmt, in welche Richtung die Hälften fliegen.

## 7. Spielschleife

- Ein Zustandsautomat: `loading → tutorial → menu → playing ⇄ paused → gameover → menu`.
- **Feste Zeitschritte** für die Physik (z. B. 1/120 s), Zeichnen mit Interpolation.
  So ist das Spiel auf langsamen und schnellen Geräten gleich schwer.
- Zeitlupe (Power-up Frost) = Physik-Zeit mal 0,5. Die Rundenzeit läuft normal.
- Pause bei: Tab versteckt, Hand länger als 2 s weg, Tablet hochkant gedreht.
- Canvas mit `devicePixelRatio` schärfen (maximal 2, wegen Leistung).

## 8. Objekte & Physik

- Würfe von unten: Startpunkt unten (x zufällig im mittleren Bereich), Geschwindigkeit nach oben
  und leicht zur Mitte, Schwerkraft zieht runter. Drehung für die Optik.
- Werte relativ zur Bildschirmhöhe, damit die Wurfhöhe auf jedem Tablet passt
  (Objekte sollen etwa 60–90 % der Höhe erreichen).
- Spawner arbeitet in **Wellen**; die Schwierigkeit steigt mit der Zeit (Kurven in `config.js`).
- Hälften und Partikel sind nur Optik, keine Kollision.
- Höchstens ~150 Partikel gleichzeitig (Tablet-Leistung).

## 9. Grafik

- Bis die echten Grafiken da sind: **Platzhalter** mit Canvas zeichnen (farbige Kreise mit Umriss).
- Echte Grafiken kommen als **SVG** von Codex nach `src/assets/sprites/`
  (je Objekt: `apfel.svg`, `apfel-links.svg`, `apfel-rechts.svg`).
- SVGs beim Laden **einmal** in Bitmaps umwandeln (`createImageBitmap` oder Offscreen-Canvas)
  in der Größe, die gebraucht wird. Nie jedes Bild neu aus SVG zeichnen.
- Farben und Schriften stehen in `DESIGN.md` und als CSS-Variablen in `src/styles/`.

## 10. Bestenliste (Supabase)

Tabelle `scores`:

| Spalte | Typ | Regel |
|---|---|---|
| id | bigint, automatisch | |
| created_at | timestamptz | Standard `now()` |
| mode | text | nur `classic`, `timed`, `arcade` |
| name | text | 2–16 Zeichen, nur erlaubte Zeichen |
| score | integer | 0 bis 5000 (Plausibilitätsgrenze) |
| duration_ms | integer | 1.000 bis 3.600.000 |
| client_version | text | Spielversion |

- **Row Level Security (RLS) an.** Jeder darf **lesen** und **einfügen**, niemand darf ändern oder löschen.
- Die Regeln (Zeichen, Bereiche) als `CHECK`-Bedingungen in der Datenbank, nicht nur im Browser.
- Im Browser nur **Projekt-URL** + **Publishable-Key** (oder älter: „anon public“ Key).
  **Niemals** den `service_role`/Secret-Key ins Spiel oder ins Repo!
- Werte kommen aus Umgebungsvariablen: `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`.
  Lokal in `.env.local` (steht in `.gitignore`), online als **GitHub-Actions-Secrets**.
- Ohne die Variablen soll das Spiel trotzdem laufen (Bestenliste zeigt dann einen Hinweis).
- Das komplette SQL liegt in `supabase/schema.sql`, damit man es im Supabase-SQL-Editor
  einfach einfügen kann.

## 11. Lokal gespeichert (localStorage)

Ein Schlüssel `airchop.v1` mit: Spitzname, Rekorde je Modus, Gesamtpunkte, Gesamt-Früchte,
kritische Treffer, Erfolge, gewählter Skin, Einstellungen (Kamerabild an/aus), Tutorial gesehen.
Mit Versionsnummer, damit spätere Änderungen alte Daten nicht kaputt machen.

## 12. Tablets: Stolperfallen

| Thema | Lösung |
|---|---|
| iPad: Kamera startet nicht | Start nur per Tipp, `playsinline muted`, HTTPS |
| iPad: GPU-Delegate macht Probleme | automatisch auf CPU zurückfallen |
| Vollbild | iPad-Safari kann nicht überall echtes Vollbild → **PWA**: „Zum Home-Bildschirm“ (Manifest mit `display: fullscreen`/`standalone`). Android: Fullscreen-API zusätzlich nutzen. |
| Bildschirm geht aus | **Screen Wake Lock API** während des Spiels |
| Hochkant gedreht | Hinweis-Overlay „Bitte quer drehen“ + Pause |
| Ruckeln | Kamera 640×480, `numHands: 1`, Partikel begrenzen, `devicePixelRatio` ≤ 2 |
| Wischen/Zoomen des Browsers | `touch-action: none`, `user-scalable=no`, kein Scrollen |
| Schlechtes Licht | Tipp im Tutorial, Erkennungs-Anzeige im Menü |

## 13. Veröffentlichung

- Repo-Name: `air-chop` → Spiel-Adresse: `https://<github-name>.github.io/air-chop/`
- `vite.config.js`: `base: '/air-chop/'`
- Workflow `.github/workflows/deploy.yml`: Node installieren, `npm ci`, `npm run build`
  (mit den Supabase-Secrets als Umgebungsvariablen), `dist/` auf GitHub Pages hochladen
  (offizielle Actions `actions/upload-pages-artifact` und `actions/deploy-pages`).
- In den Repo-Einstellungen: Pages → Quelle „GitHub Actions“.
- Das Repo muss **öffentlich** sein (GitHub Pages ist sonst kostenpflichtig).
  Deshalb: **keine Geheimnisse** ins Repo.

## 14. Qualität

- Alle Zahlen zum Feinjustieren in `src/config.js`, mit kurzem deutschen Kommentar.
- Tests (Vitest) für: Koordinaten, Segment-Kreis-Kollision, One-Euro-Filter, Punkte/Combos,
  Erfolge, Namensprüfung.
- Ein **Debug-Overlay** (einschaltbar mit `?debug` in der Adresse): Handpunkte, FPS von
  Zeichnen und Erkennung, Klingen-Geschwindigkeit, Delegate (GPU/CPU).
