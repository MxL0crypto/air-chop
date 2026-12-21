// Automatisch erzeugt von dashboard/build-plan.mjs – nicht von Hand ändern.
window.AIRCHOP = [
 {
  "id": "V-01",
  "phase": "Phase 0 – Vorbereitung",
  "requires": [],
  "title": "GitHub-Account bereit",
  "tool": "Du",
  "duration": "ca. 5 Min",
  "about": "Auf github.com einloggen oder einen Account anlegen. Den Benutzernamen merken: Er steht später in der Spiel-Adresse. Alles Weitere steht in docs/03-einrichtung.md, Punkt 1.",
  "file": "docs/03-einrichtung.md",
  "prompt": "",
  "checks": [
   "Du kannst dich auf github.com einloggen.",
   "Du kennst deinen GitHub-Benutzernamen."
  ]
 },
 {
  "id": "CC-00",
  "phase": "Phase 1 – Fundament",
  "requires": [],
  "title": "Projektstart",
  "tool": "Claude Code",
  "duration": "ca. 15 Min",
  "about": "Claude Code liest das Konzept und baut das leere Grundgerüst: Vite-Projekt, Ordner, Git, erste Testseite. Danach läuft auf deinem PC eine Seite mit „Air Chop“.",
  "file": "prompts/claude-code/00-projektstart.md",
  "prompt": "Hallo! Wir bauen zusammen das Browser-Spiel \"Air Chop\". Ich habe keine Programmiererfahrung,\nbitte erkläre alles einfach und auf Deutsch.\n\nLies zuerst diese Dateien komplett: CLAUDE.md, docs/01-spielkonzept.md, docs/02-technik.md,\ndocs/03-einrichtung.md, docs/04-checkliste.md. Fasse mir danach in 5 Sätzen zusammen, was wir\nbauen, damit ich sehe, dass du es verstanden hast.\n\nDann richte das Projekt ein, direkt in diesem Ordner (die Ordner docs/, prompts/ und\ndashboard/ und die Dateien CLAUDE.md und AGENTS.md bleiben, wie sie sind):\n\n1. Prüfe, dass Node.js, npm und Git installiert sind (Versionen anzeigen).\n2. Lege ein Vite-Projekt mit Vanilla JavaScript an (ohne TypeScript, ohne Framework).\n   Weil der Ordner nicht leer ist, lege die Dateien von Hand an statt mit \"npm create\",\n   oder erzeuge sie in einem Temp-Ordner und kopiere sie rüber.\n3. vite.config.js mit base: '/air-chop/'.\n4. Ordnerstruktur aus docs/02-technik.md Abschnitt 2 anlegen (leere Ordner mit .gitkeep,\n   wo nötig). src/config.js mit einem ersten Kommentar-Kopf anlegen.\n5. Vitest als Entwickler-Abhängigkeit, Skript \"npm test\" (einmal laufen, nicht im Watch-Modus).\n   Ein erster kleiner Test, damit npm test grün ist.\n6. index.html: Titel \"Air Chop\", lang=\"de\", Viewport für Tablets (kein Zoomen),\n   eine Vollbild-Canvas und ein Overlay-Container für Menüs. Erstmal steht in der Mitte\n   groß \"Air Chop\" und darunter \"Bald geht's los\".\n7. .gitignore (node_modules, dist, .env.local, .env.*.local) und .env.example mit den\n   zwei leeren Variablen VITE_SUPABASE_URL und VITE_SUPABASE_KEY.\n8. README.md im Hauptordner: kurze Beschreibung des Spiels und wie man es startet.\n   (Die alte README.md in diesem Ordner ist meine Anleitung: verschiebe sie nach\n   docs/00-anleitung.md und passe darin nichts an.)\n9. git init, Branch \"main\", erster Commit \"Projektstart\".\n10. Starte den Entwicklungsserver und sag mir, welche Adresse ich im Browser öffnen soll.\n\nErkläre mir am Ende in einfachen Worten: Was ist Vite, was ist npm, was ist ein Commit?\nHake CC-00 in docs/04-checkliste.md ab.",
  "checks": [
   "Im Browser steht „Air Chop – Bald geht's los“.",
   "Claude Code hat einen Commit gemacht.",
   "Die Anleitung liegt jetzt in docs/00-anleitung.md."
  ]
 },
 {
  "id": "CC-01",
  "phase": "Phase 1 – Fundament",
  "requires": [
   "CC-00",
   "V-01"
  ],
  "title": "GitHub & Online-Veröffentlichung",
  "tool": "Claude Code",
  "duration": "ca. 20 Min",
  "about": "Das Projekt kommt auf GitHub und wird automatisch als Webseite veröffentlicht. Das machen wir **so früh**, weil die Kamera auf dem Tablet nur über HTTPS geht – und GitHub Pages ist HTTPS. Ab jetzt kannst du jede Änderung auf dem Tablet testen.",
  "file": "prompts/claude-code/01-github-online.md",
  "prompt": "Lies CLAUDE.md und docs/02-technik.md Abschnitt 13.\n\nWir bringen das Spiel jetzt online auf GitHub Pages.\n\n1. Lege .github/workflows/deploy.yml an: bei jedem Push auf main Node (LTS) installieren,\n   npm ci, npm test, npm run build, dann dist/ mit den offiziellen Actions\n   actions/upload-pages-artifact und actions/deploy-pages veröffentlichen.\n   Beim Build sollen die Umgebungsvariablen VITE_SUPABASE_URL und VITE_SUPABASE_KEY aus\n   den GitHub-Secrets kommen (die gibt es noch nicht, der Build muss trotzdem klappen).\n   Prüfe die aktuellen Versionen dieser Actions.\n2. Führe mich Schritt für Schritt durch (ich mache die Klicks auf github.com selbst):\n   a) Auf github.com ein neues, öffentliches Repository \"air-chop\" anlegen,\n      OHNE README, .gitignore oder Lizenz.\n   b) Frag mich nach meinem GitHub-Benutzernamen und verbinde das lokale Repo mit\n      git remote add origin.\n   c) Ersten Push machen. Erkläre mir vorher, dass sich ein Anmeldefenster\n      (Git Credential Manager) öffnen kann, in dem ich mich selbst anmelde.\n   d) Im Repo unter Settings → Pages bei \"Source\" \"GitHub Actions\" auswählen.\n   e) Unter dem Tab \"Actions\" zuschauen, bis der Lauf grün ist.\n3. Sag mir die fertige Adresse: https://<name>.github.io/air-chop/\n4. Ergänze in README.md die Spiel-Adresse.\n\nErkläre einfach: Was ist ein Repository, was ist ein Push, was macht GitHub Actions?\nHake CC-01 in docs/04-checkliste.md ab und committe (frag mich vor dem Push).",
  "checks": [
   "Die Adresse funktioniert am PC **und auf dem Tablet**.",
   "Auf GitHub unter „Actions“ ist ein grüner Haken."
  ]
 },
 {
  "id": "CD-01",
  "phase": "Phase 1 – Fundament",
  "requires": [
   "CC-01"
  ],
  "title": "Look & Bildschirme entwerfen",
  "tool": "Claude Design",
  "duration": "ca. 20–30 Min",
  "about": "Bevor Codex die echten Grafiken baut, probierst du in Claude Design aus, wie Air Chop aussehen soll. Du bekommst klickbare Entwürfe und kannst so lange ändern, bis es dir gefällt.",
  "file": "prompts/claude-design/cd-01-look-und-bildschirme.md",
  "prompt": "Entwirf das visuelle Design für mein Browser-Spiel \"Air Chop\" – eine Reihe von Bildschirmen\nfür ein Tablet im Querformat (1180 × 820).\n\nDas Spiel: Man hält die Hand vor die Frontkamera des Tablets, der Zeigefinger wird zur\nleuchtenden Klinge, und man zerschneidet Obst und Gemüse, das von unten durch die Luft geworfen\nwird. Bomben darf man nicht treffen. Bedient wird alles mit dem Finger in der Luft:\nMan hält den Finger über einen Knopf, ein Ring füllt sich eine Sekunde lang, dann wird geklickt.\nIm Hintergrund ist das Kamerabild des Spielers gespiegelt und abgedunkelt zu sehen.\n\nStil: 2D-Cartoon, bunt, fröhlich, flache Farben mit dicken dunklen Umrissen und kleinen\nGlanzlichtern, saftig. Für Jugendliche und Freunde, die zusammen um ein Tablet sitzen.\nEin eigener, frischer Look – bitte nicht an bestehende Spiele anlehnen.\nAlles muss aus 50–80 cm Entfernung gut lesbar sein: große Schrift, große Knöpfe, starke Kontraste.\nAlle Texte auf Deutsch.\n\nBitte diese Bildschirme:\n1. Hauptmenü: Logo \"Air Chop\", Knöpfe Klassisch, Zeitmodus, Arcade, Bestenliste, Klingen,\n   Erfolge, Tutorial, Schalter \"Kamerabild zeigen\". Ein Knopf im Zustand \"Finger drüber, Ring halb voll\".\n2. Spiel-HUD mitten in einer Runde: Punkte oben links, 3 Leben oben rechts, ein aktives\n   Power-up oben Mitte mit Ablauf-Balken, mehrere Früchte in der Luft, eine halbierte Frucht\n   mit Saftspritzer, eine Bombe, die leuchtende Klingen-Spur, eine Anzeige \"3er-Combo! +3\".\n3. Rundenende: große Punktzahl, \"Neuer Rekord!\", ein neu freigeschalteter Erfolg,\n   Namensfeld \"Spitzname\", Knöpfe Eintragen, Nochmal, Menü.\n4. Bestenliste: Tabs Klassisch / Zeitmodus / Arcade, Umschalter Woche / Alle Zeiten,\n   Top-10-Liste mit hervorgehobenem eigenem Eintrag.\n5. Tutorial-Schritt \"Halte deine Hand vor die Kamera\" mit einer gezeichneten Hand und\n   einem Erkennungs-Kreis.\n\nSchlag mir zuerst zwei unterschiedliche Farbwelten vor (z. B. sonniger Obstmarkt vs.\nknallige Saftbar) und zeig das Hauptmenü in beiden, bevor du alle Bildschirme baust.\nGib am Ende eine kurze Liste der verwendeten Farben (mit Hex-Codes) und Schriften\n(nur frei verfügbare, z. B. Google Fonts) aus.",
  "checks": [
   "Bildschirme/Export liegen in Air-Chop/design-referenz/.",
   "Die Farb- und Schriftliste als design-referenz/farben-und-schriften.md gespeichert."
  ]
 },
 {
  "id": "CC-02",
  "phase": "Phase 1 – Fundament",
  "requires": [
   "CC-01"
  ],
  "title": "Kamera",
  "tool": "Claude Code",
  "duration": "ca. 20 Min",
  "about": "Das Spiel bekommt Zugriff auf die Frontkamera. Du siehst dich gespiegelt und abgedunkelt im Hintergrund. Fehler (Kamera abgelehnt usw.) werden verständlich erklärt.",
  "file": "prompts/claude-code/02-kamera.md",
  "prompt": "Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitt 3 und docs/02-technik.md Abschnitte 3 und 12.\n\nBaue das Kamera-Modul in src/camera/camera.js:\n\n1. Ein Start-Bildschirm mit dem Button \"Kamera starten\" (muss angetippt werden, das verlangt\n   iPad-Safari) und dem Datenschutz-Satz aus dem Konzept.\n2. Frontkamera mit getUserMedia starten (facingMode 'user', ideal 640x480, kein Ton).\n   Das <video> mit playsinline, muted, autoplay.\n3. Das Kamerabild füllt den Bildschirm wie object-fit: cover, ist gespiegelt und\n   abgedunkelt (Helligkeit/Deckkraft als Wert in src/config.js).\n4. Verständliche deutsche Fehlermeldungen für: Erlaubnis abgelehnt (mit Anleitung, wie man es in\n   Safari auf dem iPad und in Chrome auf Android wieder erlaubt), keine Kamera gefunden,\n   Kamera wird von einer anderen App benutzt, Seite nicht über HTTPS geöffnet.\n   Jeweils mit Button \"Nochmal versuchen\".\n5. Kamera anhalten, wenn der Tab/die App in den Hintergrund geht, und beim Zurückkommen\n   wieder starten.\n6. Das Modul gibt das Video-Element und seine echte Auflösung (videoWidth/videoHeight) nach\n   außen, damit das Hand-Tracking es später benutzen kann.\n7. Hochkant-Hinweis: Steht das Tablet hochkant, ein Overlay \"Bitte Tablet quer drehen\".\n\nTeste am PC mit npm run dev. Erkläre mir dann, wie ich es auf dem Tablet teste\n(committen + pushen, 2 Minuten warten, Seite neu laden).\nHake CC-02 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Nach Tippen auf „Kamera starten“ fragt das Tablet nach Erlaubnis.",
   "Du siehst dich **gespiegelt** (Hand nach rechts → Bild nach rechts).",
   "Erlaubnis ablehnen → verständliche Meldung.",
   "Hochkant drehen → Hinweis erscheint."
  ]
 },
 {
  "id": "CC-03",
  "phase": "Phase 1 – Fundament",
  "requires": [
   "CC-02"
  ],
  "title": "Hand-Tracking",
  "tool": "Claude Code",
  "duration": "ca. 30–45 Min",
  "about": "Das Herzstück: MediaPipe erkennt deine Hand. Zum Testen werden die 21 Handpunkte als Punkte über dem Kamerabild gezeichnet, die Zeigefingerspitze besonders groß.",
  "file": "prompts/claude-code/03-hand-tracking.md",
  "prompt": "Lies CLAUDE.md und docs/02-technik.md Abschnitte 4, 5, 12 und 14.\n\nBaue das Hand-Tracking:\n\n1. Installiere @mediapipe/tasks-vision. Lies vorher die aktuelle offizielle Doku zum\n   Hand Landmarker für das Web und nimm die aktuelle stabile Version.\n2. Selbst hosten statt CDN: Die WASM-Dateien aus node_modules nach public/mediapipe/wasm/\n   kopieren (am besten mit einem kleinen npm-Skript, das vor dev und build automatisch läuft,\n   damit die Version immer passt). Das Modell hand_landmarker.task (float16) von Google\n   nach public/models/ herunterladen. Sag mir vorher, welche Datei du woher lädst und wie groß sie ist.\n   Pfade immer mit import.meta.env.BASE_URL bauen (wegen /air-chop/ auf GitHub Pages).\n3. src/tracking/handTracker.js:\n   - runningMode VIDEO, numHands 1\n   - erst GPU-Delegate versuchen, bei Fehler automatisch CPU (und merken, was läuft)\n   - Erkennung nur, wenn ein neues Kamerabild da ist (requestVideoFrameCallback,\n     sonst Vergleich von video.currentTime), getrennt vom Zeichnen\n   - liefert: Hand erkannt ja/nein, alle 21 Punkte, Zeigefingerspitze (Punkt 8), Zeitstempel\n4. src/tracking/coords.js: Umrechnung Kamera → Bildschirm genau wie in Abschnitt 5\n   (spiegeln, cover-Skalierung, optionaler Zoom aus config.js). Mit Vitest-Tests.\n5. src/tracking/oneEuroFilter.js: One-Euro-Filter für x und y, Werte in config.js.\n   Mit Vitest-Tests (z. B. ruhiges Signal bleibt ruhig, Sprung wird verfolgt).\n6. Ladebildschirm, solange das Modell lädt (\"Hand-Erkennung wird geladen …\").\n7. Debug-Overlay, das nur mit ?debug in der Adresse erscheint: alle 21 Punkte und Linien,\n   Zeigefingerspitze groß (roh UND geglättet in zwei Farben), FPS fürs Zeichnen,\n   Erkennungen pro Sekunde, GPU/CPU, Erkennungs-Sicherheit.\n8. Ohne ?debug: nur ein großer leuchtender Punkt an der geglätteten Zeigefingerspitze.\n\nErkläre mir einfach, wie MediaPipe funktioniert (was sind Landmarks?) und was der\nOne-Euro-Filter macht. Hake CC-03 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Die Punkte liegen genau auf deiner Hand.",
   "Der große Punkt folgt deinem Zeigefinger flüssig und zittert kaum.",
   "Erkennungen pro Sekunde ≥ 20? (Schreib dir die Zahl und GPU/CPU auf.)",
   "Kannst du mit dem Finger alle vier Bildschirmecken erreichen? Wenn nicht: sag Claude,"
  ]
 },
 {
  "id": "CC-04",
  "phase": "Phase 1 – Fundament",
  "requires": [
   "CC-03"
  ],
  "title": "Die Klinge",
  "tool": "Claude Code",
  "duration": "ca. 30 Min",
  "about": "Aus dem Fingerpunkt wird eine leuchtende Klinge mit Spur. Sie ist nur „scharf“, wenn du schnell wischst. Dazu kommt eine Testfläche mit Zielscheiben zum Ausprobieren.",
  "file": "prompts/claude-code/04-klinge.md",
  "prompt": "Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitt 4 und docs/02-technik.md Abschnitt 6.\n\nBaue die Klinge:\n\n1. src/game/blade.js:\n   - speichert die geglätteten Fingerpositionen der letzten ~150 ms mit Zeitstempel\n   - berechnet die Geschwindigkeit in Bildschirm-Diagonalen pro Sekunde\n   - \"scharf\", wenn die Geschwindigkeit über der Schwelle liegt (Schwelle in config.js),\n     mit kleiner Hysterese, damit es nicht flackert\n   - erkennt Beginn und Ende eines Schnitts (Schnitt-ID hochzählen) – wird für Combos gebraucht\n   - liefert die neuen Liniensegmente seit dem letzten Bild (für die Kollision)\n   - Hand weg → Klinge sofort weg, Schnitt beendet\n2. Zeichnen: Die Spur wird zur Spitze hin dicker und heller und hinten dünner und\n   durchsichtiger. Stumpf = nur ein kleiner leuchtender Punkt. Scharf = volle Spur.\n   Farben erstmal weiß mit hellblauem Glühen (Skins kommen später – baue es so,\n   dass Farbe und Effekt später austauschbar sind).\n3. src/game/collision.js: Segment-gegen-Kreis-Test mit Vitest-Tests\n   (Treffer mitten durch, knapp vorbei, Segment endet im Kreis, sehr langes Segment).\n4. Eine Testseite (erreichbar mit ?test=klinge): 5 feste Zielscheiben, die beim Durchschneiden\n   kurz aufleuchten und mitzählen. Unten eine Anzeige der aktuellen Geschwindigkeit\n   und der Schwelle.\n\nErkläre mir, wie ich die Schwelle in config.js ändern kann, falls das Schneiden zu leicht\noder zu schwer geht. Hake CC-04 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Langsam bewegen → nur ein Punkt, Zielscheiben werden **nicht** getroffen.",
   "Schnell wischen → schöne Spur, Zielscheiben leuchten auf.",
   "Fühlt sich die Verzögerung okay an? Wenn nicht: Claude sagen „zu träge“ oder „zu zittrig“."
  ]
 },
 {
  "id": "CX-01",
  "phase": "Phase 1 – Fundament",
  "requires": [
   "CC-04",
   "CD-01"
  ],
  "title": "Styleguide (DESIGN.md)",
  "tool": "Codex",
  "duration": "ca. 20 Min",
  "about": "",
  "file": "prompts/codex/cx-01-styleguide.md",
  "prompt": "Lies AGENTS.md, docs/01-spielkonzept.md und alle Dateien in design-referenz/\n(Entwürfe aus Claude Design, inkl. farben-und-schriften.md, falls vorhanden).\n\nErstelle den Styleguide für Air Chop:\n\n1. DESIGN.md im Hauptordner mit:\n   - Stimmung in 3 Sätzen\n   - Farbpalette mit Namen und Hex-Codes: Hintergrund/Overlay, Primär, Akzent, Text,\n     Erfolg (grün), Gefahr (rot), Gold, Frost (hellblau), Wirbel (lila), dazu die Saftfarben\n     aller 10 Obst-/Gemüsesorten aus dem Konzept\n   - Schriften (frei lizenziert): Titel/Zahlen und Fließtext, Größen-Skala für ein Tablet aus\n     50–80 cm Entfernung\n   - Umrisse (Stärke, Farbe), Ecken-Rundungen, Schatten, Glanzlichter – Regeln für Grafiken\n   - Knopf-Zustände (normal, Finger drüber mit Füll-Ring, gedrückt, gesperrt)\n   - Bewegung: Dauer und Kurven für Übergänge und Anzeigen\n   - Do's and Don'ts (z. B. keine dünnen Linien, keine kleinen Texte)\n2. src/styles/tokens.css mit allen Werten als CSS-Variablen.\n3. Die Schriften lokal in src/styles/fonts/ mit Lizenzdatei, @font-face in src/styles/fonts.css.\n4. design-vorschau/styleguide.html: eine Seite, die Farben, Schriften, Knöpfe in allen Zuständen\n   und ein Beispiel-HUD zeigt (öffnet sich direkt im Browser, ohne Build).\n\nHalte dich an die Entwürfe aus design-referenz/, wo es sie gibt. Ändere keine Dateien\naußerhalb deines Bereichs aus AGENTS.md.",
  "checks": [
   "design-vorschau/styleguide.html im Browser öffnen (Doppelklick) – gefällt es dir?"
  ]
 },
 {
  "id": "CC-05",
  "phase": "Phase 2 – Spielbar",
  "requires": [
   "CX-01"
  ],
  "title": "Spielgerüst",
  "tool": "Claude Code",
  "duration": "ca. 30 Min",
  "about": "Das unsichtbare Gerüst des Spiels: Spielschleife, Zustände (Menü, Spiel, Pause, Ende), Speicherung auf dem Gerät. Danach gibt es ein ganz einfaches Menü und eine leere Spielrunde.",
  "file": "prompts/claude-code/05-spielgeruest.md",
  "prompt": "Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitte 4, 12 und docs/02-technik.md Abschnitte 7, 11.\n\nBaue das Spielgerüst:\n\n1. src/game/game.js: Zustandsautomat loading → tutorial → menu → playing ⇄ paused → gameover → menu.\n   (Tutorial erstmal nur ein Platzhalter, der direkt ins Menü geht.)\n2. Spielschleife mit requestAnimationFrame, Physik in festen Zeitschritten (Wert in config.js),\n   Zeichnen mit Interpolation, ein Zeitfaktor für spätere Zeitlupe.\n3. Canvas passt sich an Bildschirmgröße und Drehung an, schärft mit devicePixelRatio (max. 2).\n4. Automatische Pause: Tab versteckt, Hand länger als 2 Sekunden weg (Wert in config.js),\n   Tablet hochkant. Weiter geht es, wenn die Hand wieder da ist (mit 3-2-1-Countdown).\n5. src/services/storage.js: localStorage-Schlüssel \"airchop.v1\" mit Versionsnummer und\n   allen Feldern aus Abschnitt 11, sichere Standardwerte, kaputte Daten führen nicht zum Absturz.\n   Mit Vitest-Tests.\n6. Modus-Schnittstelle: classic, timed, arcade bekommen je eine Datei in src/game/modes/\n   mit gleichem Aufbau (start, update, onFruitCut, onFruitMissed, onBombCut, isOver, result).\n   Erstmal leer, die Inhalte kommen in den nächsten Prompts.\n7. Provisorisches Menü (schlicht, wird später schön): drei Knöpfe für die Modi.\n   Bedienung schon jetzt mit dem Finger in der Luft: Zeigefinger über den Knopf halten,\n   ein Ring füllt sich in 1 Sekunde, dann Klick (src/ui/hoverButton.js, wiederverwendbar).\n8. Provisorischer Endbildschirm mit \"Nochmal\" und \"Menü\" (ebenfalls Luft-Knöpfe).\n\nHake CC-05 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Menü per Finger-in-der-Luft bedienbar (Ring füllt sich).",
   "Hand aus dem Bild nehmen → nach 2 Sek. Pause, Hand zurück → Countdown."
  ]
 },
 {
  "id": "CC-06",
  "phase": "Phase 2 – Spielbar",
  "requires": [
   "CC-05"
  ],
  "title": "Objekte, Würfe & Schneiden",
  "tool": "Claude Code",
  "duration": "ca. 45 Min",
  "about": "Jetzt wird's ein Spiel: Obst und Gemüse fliegt hoch, du schneidest es, es zerfällt in zwei Hälften mit Saft-Spritzer. Noch mit einfachen Platzhalter-Grafiken.",
  "file": "prompts/claude-code/06-objekte-schneiden.md",
  "prompt": "Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitte 4 und 5, docs/02-technik.md Abschnitte 6, 8 und 9.\n\nBaue Objekte und Schneiden:\n\n1. src/game/entities/fruit.js: alle 10 Obst-/Gemüsesorten aus der Tabelle im Konzept mit\n   Größe, Punkten und Saftfarbe (die Liste als Daten in config.js oder einer eigenen\n   Datei src/game/fruitTypes.js). Position, Geschwindigkeit, Drehung, Schwerkraft.\n2. Platzhalter-Grafik: farbiger Kreis bzw. Oval mit dickem dunklem Umriss und dem Namen klein\n   darauf. Baue das Zeichnen so, dass später echte Sprites (SVG aus src/assets/sprites/,\n   Dateinamen wie in AGENTS.md: apfel.svg, apfel-links.svg, apfel-rechts.svg) automatisch\n   genommen werden, wenn sie existieren, und sonst der Platzhalter.\n3. src/game/spawner.js: Würfe in Wellen von unten, Höhe relativ zur Bildschirmhöhe\n   (60–90 %), leicht zur Mitte. Anzahl pro Welle, Pausen und Geschwindigkeit wachsen\n   über eine Schwierigkeits-Kurve (alles in config.js).\n4. Schneiden: pro Bild die neuen Klingen-Segmente gegen alle Objekte prüfen (nur wenn die\n   Klinge scharf ist). Getroffen → zwei Hälften, die in Schnittrichtung auseinander und\n   dann nach unten fliegen und sich drehen.\n5. src/game/particles.js: Saft-Spritzer (Tropfen in Saftfarbe) und ein kurzer Fleck,\n   der verblasst. Höchstens 150 Partikel (config.js).\n6. Objekte, die unten rausfallen, melden \"verpasst\" an den aktuellen Modus.\n7. Zum Testen: Modus \"Zen\" nur intern (?test=zen), endlos ohne Leben, Punkte oben links.\n\nHake CC-06 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Würfe sehen natürlich aus und gehen nicht über den oberen Rand.",
   "Schneiden fühlt sich gut an, Hälften fliegen in Schnittrichtung.",
   "Ruckelt nichts? (Mit ?test=zen&debug siehst du die FPS.)"
  ]
 },
 {
  "id": "CX-02",
  "phase": "Phase 2 – Spielbar",
  "requires": [
   "CC-06"
  ],
  "title": "Obst- & Gemüse-Grafiken",
  "tool": "Codex",
  "duration": "ca. 30–45 Min",
  "about": "",
  "file": "prompts/codex/cx-02-obst-gemuese.md",
  "prompt": "Lies AGENTS.md, DESIGN.md und docs/01-spielkonzept.md Abschnitt 5.\n\nZeichne die Obst- und Gemüse-Sprites als handgeschriebene SVGs in src/assets/sprites/:\n\nSorten (Dateiname): Apfel (apfel), Orange (orange), Tomate (tomate), Banane (banane),\nKarotte (karotte), Aubergine (aubergine), Wassermelone (wassermelone), Ananas (ananas),\nErdbeere (erdbeere), Kirsche (kirsche).\n\nFür jede Sorte drei Dateien:\n- <name>.svg – ganz\n- <name>-links.svg und <name>-rechts.svg – die zwei Hälften nach einem senkrechten Schnitt\n  durch die Mitte. Die Schnittfläche zeigt das Innere (Fruchtfleisch, Kerne, Muster),\n  in der Saftfarbe aus DESIGN.md. Jede Hälfte im gleichen 256×256-Raster wie die ganze Frucht,\n  an ihrer ursprünglichen Position (damit sie im Spiel genau übereinanderpassen).\n\nRegeln:\n- Stil genau nach DESIGN.md: flache Farben, dicker dunkler Umriss, ein Glanzlicht.\n- Größenverhältnisse aus dem Konzept: Wassermelone und Ananas groß (füllen fast das Raster),\n  Erdbeere klein, Kirsche sehr klein – aber alle im 256er-Raster mittig.\n- Sofort erkennbar aus 70 cm Entfernung, auch wenn sie sich drehen.\n- Je Datei möglichst unter 6 KB, keine eingebetteten Bilder.\n- Eigene Gestaltung, nichts aus bestehenden Spielen nachahmen.\n\nLege design-vorschau/sprites.html an: alle Sorten in einer Reihe, darunter jeweils die\nzwei Hälften leicht auseinandergezogen, auf dunklem und auf hellem Hintergrund.",
  "checks": [
   "design-vorschau/sprites.html öffnen: Ist jede Sorte sofort erkennbar?",
   "Passen die Hälften zusammen wieder genau zur ganzen Frucht?"
  ]
 },
 {
  "id": "CC-07",
  "phase": "Phase 2 – Spielbar",
  "requires": [
   "CX-02"
  ],
  "title": "Modus Klassisch",
  "tool": "Claude Code",
  "duration": "ca. 30 Min",
  "about": "Der erste echte Spielmodus: 3 Leben, Bomben, verpasste Früchte, Game Over, Rekord.",
  "file": "prompts/claude-code/07-modus-klassisch.md",
  "prompt": "Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitte 5 und 6.1.\n\nBaue den Modus Klassisch:\n\n1. src/game/entities/bomb.js: Bombe als Platzhalter (schwarzer Kreis, glimmende Zündschnur,\n   leichtes Pulsieren). Bombe trifft man mit der Klinge wie eine Frucht.\n   Bomben werden vom Spawner mitgeworfen; wie oft, steigt mit der Schwierigkeit (config.js).\n2. Bombe getroffen: kurzer weißer Blitz über den ganzen Bildschirm, Bildschirm wackelt\n   kurz, Bombe zerplatzt in schwarze Splitter.\n3. src/game/modes/classic.js: 3 Leben. Verpasste Frucht = 1 Leben weg (an der Stelle, wo sie\n   rausgefallen ist, ein kurzes rotes X). Bombe getroffen = 1 Leben weg. Verpasste Bombe = nichts.\n   0 Leben = Game Over. Schwierigkeit steigt mit der Zeit.\n4. src/game/scoring.js: Punkte pro Frucht aus der Tabelle, Gesamtpunkte der Runde. Mit Tests.\n5. Provisorisches HUD: Punkte oben links, 3 Lebens-Symbole oben rechts.\n6. Endbildschirm: Punkte, Rekord für Klassisch (aus storage.js), \"Neuer Rekord!\" wenn\n   übertroffen. Gesamtpunkte und Gesamt-Früchte in storage.js hochzählen (für Skins/Erfolge später).\n7. Kurze Pause von 1 Sekunde vor dem Endbildschirm, damit man sieht, was passiert ist.\n\nHake CC-07 ab und committe (frag mich vor dem Push).",
  "checks": [
   "3 verpasste Früchte oder Bomben → Game Over.",
   "Rekord bleibt nach Neuladen der Seite gespeichert.",
   "Ist die Schwierigkeit fair? Zu leicht/schwer → Claude sagen, es soll die Kurve in config.js anpassen."
  ]
 },
 {
  "id": "CC-08",
  "phase": "Phase 2 – Spielbar",
  "requires": [
   "CC-07"
  ],
  "title": "Zeitmodus (60 Sekunden)",
  "tool": "Claude Code",
  "duration": "ca. 20 Min",
  "about": "",
  "file": "prompts/claude-code/08-zeitmodus.md",
  "prompt": "Lies CLAUDE.md und docs/01-spielkonzept.md Abschnitt 6.2.\n\nBaue den Zeitmodus in src/game/modes/timed.js:\n\n1. 60 Sekunden (config.js), keine Leben, verpasste Früchte kosten nichts.\n2. Bombe getroffen = minus 10 Punkte (config.js), nie unter 0, Anzeige \"-10\" an der Stelle,\n   Blitz und Wackeln wie in Klassisch.\n3. Etwas dichtere Würfe als in Klassisch, damit 60 Sekunden voll sind (eigene Werte in config.js).\n4. HUD: Zeit oben rechts statt Leben. Letzte 10 Sekunden: Zeit groß und rot, leicht pulsierend.\n5. Bei 0: Würfe stoppen, Objekte in der Luft fallen noch runter (zählen nicht mehr), dann Endbildschirm.\n6. Pause hält die Zeit an.\n7. Eigener Rekord für den Zeitmodus.\n8. Den Modus im provisorischen Menü anklickbar machen.\n\nTests für die Punkte-Logik (Bombe zieht ab, nicht unter 0). Hake CC-08 ab und committe\n(frag mich vor dem Push).",
  "checks": [
   "Nach 60 Sek. ist Schluss, Pause hält die Zeit an."
  ]
 },
 {
  "id": "CX-03",
  "phase": "Phase 2 – Spielbar",
  "requires": [
   "CC-08"
  ],
  "title": "Bombe, Power-ups & Effekte",
  "tool": "Codex",
  "duration": "ca. 30 Min",
  "about": "",
  "file": "prompts/codex/cx-03-bombe-powerups-effekte.md",
  "prompt": "Lies AGENTS.md, DESIGN.md und docs/01-spielkonzept.md Abschnitte 5, 6.3 und 7.\n\nZeichne weitere SVGs in src/assets/sprites/ im gleichen Stil wie die Früchte (256×256):\n\n1. bombe.svg, bombe-links.svg, bombe-rechts.svg: schwarze Kugel mit glimmender Zündschnur,\n   unverwechselbar mit jeder Frucht (auch aus dem Augenwinkel). Die Hälften als Splitter.\n2. Power-ups, jeweils ganz + zwei Hälften:\n   - frost: Frucht mit Eiskristallen, hellblau leuchtender Rand\n   - gold: goldene Birne mit Glitzer\n   - wirbel: Frucht mit Spiral-Symbol, lila leuchtend\n   Sie müssen sich klar von normalen Früchten abheben (Leuchten/Ring).\n3. Effekte:\n   - spritzer-1.svg bis spritzer-3.svg: weiße Saft-Spritzer-Formen (werden im Spiel eingefärbt)\n   - fleck-1.svg, fleck-2.svg: weiche Saftflecken (weiß, werden eingefärbt)\n   - explosion.svg: Comic-Explosionswolke für die Bombe\n   - kreuz.svg: rotes X für eine verpasste Frucht\n4. HUD-Symbole (src/assets/sprites/hud/): herz.svg, herz-leer.svg, uhr.svg, frost-icon.svg,\n   gold-icon.svg, wirbel-icon.svg (einfacher, für kleine Größen).\n\ndesign-vorschau/sprites.html um diese Grafiken erweitern (Effekte in 3 Beispielfarben eingefärbt).",
  "checks": [
   "Bombe aus 1 m Entfernung sofort als Bombe erkennbar?"
  ]
 },
 {
  "id": "CC-09",
  "phase": "Phase 2 – Spielbar",
  "requires": [
   "CX-03"
  ],
  "title": "Arcade & Power-ups",
  "tool": "Claude Code",
  "duration": "ca. 40 Min",
  "about": "",
  "file": "prompts/claude-code/09-arcade-powerups.md",
  "prompt": "Lies CLAUDE.md und docs/01-spielkonzept.md Abschnitt 6.3.\n\nBaue den Arcade-Modus in src/game/modes/arcade.js:\n\n1. Grundregeln wie Zeitmodus: 60 Sekunden, Bombe = -10 Punkte.\n2. src/game/entities/powerup.js: drei Power-up-Objekte, die wie Früchte geworfen werden\n   (etwa alle 8–12 Sekunden eins, zufällig, config.js). Platzhalter: Frucht mit farbigem\n   Leuchtring (Frost hellblau, Gold golden, Wirbel lila) und einem Buchstaben.\n   Wenn Sprites existieren (frost.svg, gold.svg, wirbel.svg), diese nehmen.\n3. Wirkungen:\n   - Frost: 5 Sek. Zeitlupe (Physik-Zeitfaktor 0,5), der Runden-Timer läuft normal weiter.\n     Leichter blauer Rand um den Bildschirm.\n   - Gold: 8 Sek. doppelte Punkte. Goldener Rand, Punkte-Anzeigen in Gold.\n   - Wirbel: 4 Sek. Frenzy – viele Früchte von links und rechts, keine Bomben. Lila Rand.\n   - Mehrere gleichzeitig möglich, gleiches Power-up nochmal = Zeit verlängern.\n4. HUD oben in der Mitte: Symbol je aktivem Power-up mit ablaufendem Balken.\n5. Beim Einsammeln große Anzeige des Namens (\"FROST!\", \"GOLD!\", \"WIRBEL!\").\n6. Für die Erfolge später merken: welche Power-ups in dieser Runde aktiviert wurden und wie\n   viele Früchte während Frost geschnitten wurden.\n7. Eigener Rekord für Arcade, Modus im provisorischen Menü anklickbar.\n\nTests für die Power-up-Logik (Dauer, Verlängern, doppelte Punkte).\nHake CC-09 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Alle drei Power-ups tauchen auf und wirken. Gold + Frost gleichzeitig klappt."
  ]
 },
 {
  "id": "CC-10",
  "phase": "Phase 2 – Spielbar",
  "requires": [
   "CC-09"
  ],
  "title": "Combos & kritische Treffer",
  "tool": "Claude Code",
  "duration": "ca. 20 Min",
  "about": "",
  "file": "prompts/claude-code/10-combos-kritisch.md",
  "prompt": "Lies CLAUDE.md und docs/01-spielkonzept.md Abschnitt 7.\n\nBaue Combos und kritische Treffer in src/game/scoring.js (für alle drei Modi):\n\n1. Combo: Treffer mit derselben Schnitt-ID der Klinge zählen. Wenn der Schnitt endet und\n   3 oder mehr Früchte (keine Bomben) getroffen wurden: Bonus = Anzahl.\n   Große Anzeige am Ort des letzten Treffers: \"3er-Combo! +3\". Gold verdoppelt auch den Bonus.\n2. Kritisch: Pro Fruchttreffer 8 % Chance (config.js), aber nur wenn die Klinge gerade sehr\n   schnell ist (zweite Schwelle in config.js). +10 Punkte, Anzeige \"KRITISCH! +10\",\n   extra großer Spritzer, ganz kurzer Stopp-Effekt (2–3 Bilder einfrieren).\n3. Schwebende Punkte-Anzeigen (+1, +2 …) bei jedem Treffer, die hochsteigen und verblassen.\n4. Statistik für Erfolge mitzählen: größte Combo der Runde, kritische Treffer insgesamt\n   (storage.js).\n\nTests: Combo-Berechnung, Gold-Verdopplung, kritisch nur über der Geschwindigkeitsschwelle\n(Zufall im Test steuerbar machen). Hake CC-10 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Mit einem Wisch durch 3 Früchte kommt „3er-Combo! +3“."
  ]
 },
 {
  "id": "CX-04",
  "phase": "Phase 3 – Rund machen",
  "requires": [
   "CC-10"
  ],
  "title": "Menüs & HUD gestalten",
  "tool": "Codex",
  "duration": "ca. 45 Min",
  "about": "",
  "file": "prompts/codex/cx-04-menues-hud.md",
  "prompt": "Lies AGENTS.md, DESIGN.md, docs/01-spielkonzept.md Abschnitt 12 und die Entwürfe in\ndesign-referenz/. Schau dir an, welche HTML-Elemente und Klassen das Spiel gerade benutzt\n(in index.html und src/ui/ nur lesen, nicht ändern).\n\nGestalte alle Bildschirme als CSS in src/styles/ (Variablen aus tokens.css):\n\n1. src/styles/base.css: Grundlayout, Overlay über der Spiel-Canvas, kein Scrollen,\n   safe-area-insets beachten, Querformat-Tablet als Hauptziel (1024–1366 px breit).\n2. src/styles/buttons.css: Luft-Knopf mit Füll-Ring (der Füllstand kommt als CSS-Variable\n   --fill von 0 bis 1 aus dem Code), Zustände normal / Finger drüber / ausgelöst / gesperrt.\n   Mindesthöhe ca. 12 % der Bildschirmhöhe.\n3. src/styles/screens.css: Ladebildschirm, Kamera-Start, Hauptmenü, Pause, Rundenende\n   (inkl. Namensfeld), Bestenliste (Tabs, Liste, eigener Eintrag hervorgehoben), Klingen,\n   Erfolge, Tutorial, Hochkant-Hinweis, Fehlermeldungen.\n4. src/styles/hud.css: Punkte, Leben, Zeit (inkl. \"letzte 10 Sekunden\" rot pulsierend),\n   Power-up-Leiste mit Ablaufbalken (--progress), schwebende Anzeigen (+1, Combo, KRITISCH,\n   FROST!/GOLD!/WIRBEL!), Erfolgs-Meldung oben.\n5. Übergänge und Animationen nach DESIGN.md, mit prefers-reduced-motion beachtet.\n6. Lege eine Liste der Klassennamen und erwarteten HTML-Strukturen in\n   design-vorschau/HINWEISE.md an, damit Claude Code die Bildschirme danach bauen kann.\n7. design-vorschau/bildschirme.html: alle Bildschirme als statische Beispiele mit deinem CSS,\n   in Tablet-Größe nebeneinander.",
  "checks": [
   "design-vorschau/bildschirme.html öffnen – sieht es aus wie in Claude Design?",
   "Committen, **dann** CC-11 mit Claude Code."
  ]
 },
 {
  "id": "CC-11",
  "phase": "Phase 3 – Rund machen",
  "requires": [
   "CX-04"
  ],
  "title": "Menüs, HUD & Luft-Bedienung",
  "tool": "Claude Code",
  "duration": "ca. 45 Min",
  "about": "Die provisorischen Bildschirme werden durch die richtigen ersetzt – im Design, das Codex in `src/styles/` und `DESIGN.md` gemacht hat.",
  "file": "prompts/claude-code/11-menues-hud.md",
  "prompt": "Lies CLAUDE.md, DESIGN.md, docs/01-spielkonzept.md Abschnitt 12 und schau dir die\nDateien in src/styles/ und design-vorschau/ an (von Codex). Wenn es design-vorschau/HINWEISE.md\ngibt, lies auch das.\n\nBaue alle Bildschirme richtig, mit den CSS-Klassen und Farben von Codex (das Design nicht\nselbst umgestalten; fehlt eine Klasse, sag mir, was ich Codex sagen soll):\n\n1. Hauptmenü: Logo/Titel, Knöpfe Klassisch, Zeitmodus, Arcade, Bestenliste, Klingen, Erfolge,\n   Tutorial, Schalter \"Kamerabild zeigen\". Rekorde der Modi klein unter den Knöpfen.\n   Die Knöpfe \"Bestenliste\", \"Klingen\", \"Erfolge\" dürfen vorerst \"Kommt bald\" zeigen.\n2. Alle Menü-Knöpfe sind Luft-Knöpfe (hoverButton.js): groß genug (mindestens ca. 12 % der\n   Bildschirmhöhe), mit Abstand, Ring füllt sich in 1 Sekunde, leichte Vergrößerung beim Drüberfahren.\n   Der Fingerpunkt ist im Menü immer sichtbar.\n3. HUD im Spiel: Punkte, Leben bzw. Zeit, Power-ups, schwebende Anzeigen – alles im Design.\n4. Pause-Bildschirm: \"Hand zeigen zum Weiterspielen\", Luft-Knopf \"Menü\".\n5. Rundenende: Punkte groß, Rekord-Hinweis, Platz für \"Neue Erfolge\" (später gefüllt),\n   Knöpfe \"Nochmal\" und \"Menü\". Platz für die Namenseingabe (kommt in CC-13).\n6. Sanfte Übergänge zwischen den Bildschirmen (kurz, unter 300 ms).\n7. Alle Texte auf Deutsch, gesammelt in einer Datei src/ui/texte.js (damit man sie leicht ändern kann).\n\nHake CC-11 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Alles lässt sich bequem mit dem Finger in der Luft bedienen.",
   "Sieht aus wie in der Design-Vorschau von Codex."
  ]
 },
 {
  "id": "CC-12",
  "phase": "Phase 3 – Rund machen",
  "requires": [
   "CC-11"
  ],
  "title": "Tutorial & Kamera-Check",
  "tool": "Claude Code",
  "duration": "ca. 30 Min",
  "about": "",
  "file": "prompts/claude-code/12-tutorial.md",
  "prompt": "Lies CLAUDE.md, DESIGN.md und docs/01-spielkonzept.md Abschnitt 8.\n\nBaue das Tutorial mit den 7 Schritten aus dem Konzept:\n\n1. Beim allerersten Start automatisch (Merker \"Tutorial gesehen\" in storage.js),\n   später über \"Tutorial\" im Menü.\n2. Schritt \"Kamera starten\" ist der einzige, der angetippt wird. Alle anderen gehen\n   automatisch weiter, sobald die Aufgabe geschafft ist.\n3. Schritt \"Hand zeigen\": Erkennungs-Anzeige (Kreis wird grün). Wenn nach 8 Sekunden keine\n   Hand erkannt wird: Tipps einblenden (mehr Licht, 50–80 cm Abstand, ganze Hand ins Bild,\n   Tablet quer und stabil aufstellen).\n4. Schritt \"Zielen\": Ziel-Kreis, den man mit dem langsamen Fingerpunkt 1 Sekunde berühren muss.\n5. Schritt \"Probe-Schnitt\": eine Frucht schwebt in der Mitte (ohne Schwerkraft), muss durchgeschnitten\n   werden. Bei langsamer Bewegung Hinweis \"Schneller wischen!\".\n6. Schritt \"Bombe\": schwebende Bombe, \"Nicht treffen!\". Nach 3 Sekunden ohne Treffer weiter;\n   bei Treffer freundlich nochmal.\n7. Fertig-Bildschirm, dann Hauptmenü.\n8. In jedem Schritt ein Luft-Knopf \"Überspringen\" in der Ecke.\n9. Große, klare Anweisungen, kleine Animationen (z. B. eine gezeichnete Hand, die wischt).\n\nHake CC-12 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Gib das Tablet einem Freund, ohne etwas zu erklären. Schafft er das Tutorial allein?"
  ]
 },
 {
  "id": "CC-13",
  "phase": "Phase 3 – Rund machen",
  "requires": [
   "CC-12"
  ],
  "title": "Online-Bestenliste (Supabase)",
  "tool": "Claude Code",
  "duration": "ca. 45–60 Min",
  "about": "Deine Freunde und du tragen euch nach jeder Runde mit Spitznamen in eine gemeinsame Online-Bestenliste ein. Du klickst die Einstellungen bei Supabase und GitHub selbst – Claude sagt dir genau, wo.",
  "file": "prompts/claude-code/13-bestenliste-supabase.md",
  "prompt": "Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitt 11 und docs/02-technik.md Abschnitt 10.\n\nBaue die Online-Bestenliste mit Supabase:\n\n1. supabase/schema.sql: Tabelle scores genau wie in Abschnitt 10, mit CHECK-Bedingungen\n   (Modus, Name 2–16 Zeichen mit erlaubten Zeichen inkl. Umlaute, Punkte-Grenze, Dauer),\n   Index für schnelle Top-20-Abfragen pro Modus, Row Level Security an, Regel \"jeder darf lesen\",\n   Regel \"jeder darf einfügen\" (mit Prüfung), kein Ändern, kein Löschen.\n   Prüfe die aktuelle Supabase-Doku (RLS, Publishable-Key vs. anon key).\n2. Führe mich Schritt für Schritt durch (ich klicke selbst):\n   a) Im Supabase-Dashboard den SQL-Editor öffnen, schema.sql einfügen, ausführen.\n   b) Projekt-URL und Publishable-Key finden (sag mir genau, wo im Dashboard).\n   c) Lokal: .env.local mit VITE_SUPABASE_URL und VITE_SUPABASE_KEY anlegen – das mache ich\n      selbst im Editor, du sagst mir nur, wie die Datei aussehen muss. Prüfe danach, dass\n      .env.local in .gitignore steht.\n   d) Auf GitHub: Settings → Secrets and variables → Actions → zwei Repository-Secrets\n      mit denselben Namen anlegen.\n3. src/services/leaderboard.js mit @supabase/supabase-js: Eintrag speichern, Top 20 pro Modus\n   holen, Filter \"Diese Woche\" / \"Alle Zeiten\". Zeitlimit für Anfragen, saubere Fehler.\n   Ohne Umgebungsvariablen oder ohne Internet: Spiel läuft normal, Hinweis\n   \"Bestenliste gerade nicht erreichbar\".\n4. Namensprüfung (auch im Browser): 2–16 erlaubte Zeichen, Leerzeichen am Rand weg,\n   einfache Liste mit Schimpfwörtern (deutsch/englisch), die abgelehnt werden. Mit Tests.\n5. Rundenende: Namensfeld (vorausgefüllt mit gemerktem Namen, normale Bildschirmtastatur),\n   Knopf \"Eintragen\" (hier antippen erlaubt, weil man ohnehin tippt), danach Platzierung anzeigen\n   (\"Du bist Platz 4 diese Woche!\"). Pro Runde nur ein Eintrag. Eintrag nur, wenn Punkte > 0.\n6. Bestenlisten-Bildschirm: Tabs Klassisch / Zeitmodus / Arcade, Umschalter Woche / Alle Zeiten,\n   Top 20, eigener Name hervorgehoben, Luft-Knöpfe. Den \"Kommt bald\"-Hinweis im Menü entfernen.\n7. Erkläre mir einfach, was Row Level Security ist und warum der Publishable-Key öffentlich sein darf.\n\nHake CC-13 ab und committe (frag mich vor dem Push). Prüfe vor dem Commit, dass kein\nSchlüssel in einer Datei steht, die committet wird.",
  "checks": [
   "Runde spielen, eintragen → Name erscheint in der Bestenliste.",
   "Auf einem zweiten Gerät (Freund) erscheint derselbe Eintrag.",
   "Auf GitHub im Code nach „service_role“ und deinem Key suchen → nichts gefunden."
  ]
 },
 {
  "id": "CD-02",
  "phase": "Phase 3 – Rund machen",
  "requires": [
   "CC-13"
  ],
  "title": "Logo, App-Icon & Belohnungs-Bildschirme",
  "tool": "Claude Design",
  "duration": "ca. 20 Min",
  "about": "",
  "file": "prompts/claude-design/cd-02-logo-icon-belohnungen.md",
  "prompt": "Wir bleiben beim Look von Air Chop aus den bisherigen Entwürfen (gleiche Farben, Schriften, Umrisse).\n\n1. Logo \"Air Chop\": 3 verschiedene Varianten als Schriftzug mit einem kleinen Bild-Element\n   (z. B. eine Hand mit Klingen-Spur oder eine halbierte Frucht). Muss auf dem dunklen\n   Kamerabild-Hintergrund und auf hellem Grund funktionieren.\n2. App-Icon (quadratisch, abgerundet wie auf iPad und Android): 3 Varianten, die auch\n   ganz klein (48 px) noch erkennbar sind. Ohne Text.\n3. Klingen-Bildschirm (Tablet quer): 6 Klingen-Skins als Karten – Klassik (weiß/hellblau),\n   Feuer (orange-rot mit Funken), Regenbogen, Eis (hellblau mit Schneeflocken),\n   Gift (neongrün mit Blasen), Gold (golden mit Glitzer). Zwei davon gesperrt mit Schloss\n   und Text \"Noch 320 Punkte\". Oben eine große Live-Vorschau der gewählten Klinge.\n4. Erfolge-Bildschirm: Raster mit 12 runden Abzeichen (Namen: Erster Schnitt, Obstsalat,\n   Gemüsehändler, Dreierpack, Combo-König, Kritiker, Bombenentschärfer, Überlebenskünstler,\n   Gegen die Uhr, Power-Spieler, Eiskalt, Meisterkoch). Geschaffte bunt, offene grau\n   mit Fortschrittsbalken.\n5. Die kleine Meldung \"Erfolg freigeschaltet!\", die oben im Spiel einblendet.\n\nEigener Look, bitte nichts aus bestehenden Spielen nachahmen. Texte auf Deutsch.",
  "checks": [
   "Lieblings-Logo und -Icon ausgewählt und in design-referenz/ gelegt"
  ]
 },
 {
  "id": "CX-05",
  "phase": "Phase 3 – Rund machen",
  "requires": [
   "CD-02"
  ],
  "title": "Klingen-Skins & Erfolgs-Abzeichen",
  "tool": "Codex",
  "duration": "ca. 30 Min",
  "about": "",
  "file": "prompts/codex/cx-05-skins-abzeichen.md",
  "prompt": "Lies AGENTS.md, DESIGN.md, docs/01-spielkonzept.md Abschnitte 9 und 10 und die Entwürfe\nin design-referenz/ (besonders Klingen- und Erfolge-Bildschirm aus CD-02).\n\n1. Klingen-Skins: Ergänze DESIGN.md um einen Abschnitt \"Klingen-Skins\" mit genauen Werten\n   für jeden der 6 Skins (Klassik, Feuer, Regenbogen, Eis, Gift, Gold): Kernfarbe,\n   Glühfarbe, Glühstärke, Farbverlauf entlang der Spur, Partikel (Form, Farbe, Menge,\n   Lebensdauer). Claude Code baut die Klinge danach im Code.\n   Dazu kleine Partikel-Sprites in src/assets/sprites/klinge/: funke.svg, schneeflocke.svg,\n   blase.svg, glitzer.svg.\n2. Skin-Karten-Vorschaubilder in src/assets/sprites/klinge/: je Skin ein SVG mit einer\n   geschwungenen Beispiel-Spur (klassik.svg, feuer.svg, regenbogen.svg, eis.svg, gift.svg,\n   gold.svg) und schloss.svg.\n3. Erfolgs-Abzeichen in src/assets/sprites/erfolge/: 12 runde Abzeichen mit Symbol\n   (erster-schnitt, obstsalat, gemuesehaendler, dreierpack, combo-koenig, kritiker,\n   bombenentschaerfer, ueberlebenskuenstler, gegen-die-uhr, power-spieler, eiskalt,\n   meisterkoch). Ohne Text im Bild (der Name steht daneben). Meisterkoch besonders edel.\n   Die graue \"nicht geschafft\"-Version macht das Spiel per CSS-Filter – teste, dass das gut aussieht.\n4. design-vorschau/belohnungen.html: alle Skins und Abzeichen (bunt und grau).",
  "checks": [
   "Sind alle 12 Abzeichen unterscheidbar, auch klein?"
  ]
 },
 {
  "id": "CX-06",
  "phase": "Phase 3 – Rund machen",
  "requires": [
   "CX-05"
  ],
  "title": "Logo & App-Icons",
  "tool": "Codex",
  "duration": "ca. 20 Min",
  "about": "",
  "file": "prompts/codex/cx-06-logo-icons.md",
  "prompt": "Lies AGENTS.md, DESIGN.md und schau dir in design-referenz/ das gewählte Logo und Icon an\n(logo-favorit.png, icon-favorit.png – falls nicht vorhanden, entwirf selbst im Stil von DESIGN.md).\n\n1. src/assets/sprites/logo.svg: Schriftzug \"Air Chop\" mit Bild-Element, als echte Pfade\n   (Schrift in Pfade umgewandelt, damit keine Schriftdatei nötig ist). Gut lesbar auf dunklem\n   Kamerabild-Hintergrund. Dazu logo-hell.svg für helle Hintergründe.\n2. public/icons/icon.svg: App-Icon ohne Text, quadratisch, erkennbar auch bei 48 px.\n3. PNG-Versionen in public/icons/: icon-192.png, icon-512.png, icon-maskable-512.png\n   (mit Sicherheitsrand für Android), apple-touch-icon.png (180×180, ohne Transparenz),\n   favicon-32.png. Erzeuge sie aus dem SVG mit einem kleinen Skript in design-vorschau/,\n   OHNE package.json zu ändern (z. B. einmalig mit npx). Geht das nicht, sag mir Bescheid.\n   Beschreibe in design-vorschau/HINWEISE.md, wie man sie neu erzeugt.\n4. In design-vorschau/HINWEISE.md notieren, welche Dateien Claude Code im Manifest und in\n   index.html einbinden soll.\n5. design-vorschau/logo.html: Logo groß auf dunkel und hell, Icon in allen Größen,\n   Icon als Beispiel auf einem simulierten Home-Bildschirm.",
  "checks": [
   "Icon bei kleiner Größe noch erkennbar?"
  ]
 },
 {
  "id": "CC-14",
  "phase": "Phase 3 – Rund machen",
  "requires": [
   "CX-06"
  ],
  "title": "Erfolge & Klingen-Skins",
  "tool": "Claude Code",
  "duration": "ca. 45 Min",
  "about": "",
  "file": "prompts/claude-code/14-erfolge-skins.md",
  "prompt": "Lies CLAUDE.md, DESIGN.md, docs/01-spielkonzept.md Abschnitte 9 und 10, und schau dir die\nSkin- und Abzeichen-Grafiken von Codex an (src/assets/sprites/, design-vorschau/).\n\n1. src/services/achievements.js: alle 12 Erfolge aus der Tabelle, als Daten (id, Name,\n   Beschreibung, Bedingung). Prüfung am Rundenende und – wo sinnvoll – sofort im Spiel\n   (z. B. \"Erster Schnitt\"). Fortschritt in storage.js. \"Meisterkoch\" wird automatisch frei,\n   wenn alle anderen geschafft sind. Mit Tests für jede Bedingung.\n2. Erfolgs-Meldung: oben einblenden (Abzeichen + Name), 3 Sekunden, stört das Spiel nicht.\n   Am Rundenende alle neuen Erfolge der Runde anzeigen.\n3. Erfolge-Bildschirm: Raster mit allen Abzeichen, geschaffte in Farbe, offene grau mit\n   Bedingung und – wo möglich – Fortschritt (\"47 / 100 Früchte\").\n4. src/services/skins.js: 6 Skins aus der Tabelle, freigeschaltet über Gesamtpunkte bzw. den\n   Erfolg \"Meisterkoch\". Die Klinge aus CC-04 bekommt je Skin Farben und Partikel-Effekt\n   (Funken, Regenbogen, Schneeflocken, Blasen, Glitzer) – Farben aus DESIGN.md.\n5. Klingen-Bildschirm: alle Skins mit Live-Vorschau (die Klinge folgt im Bildschirm dem Finger),\n   gesperrte mit Schloss und Bedingung (\"Noch 320 Punkte\"). Auswahl per Luft-Knopf, wird gespeichert.\n6. Neuer Skin freigeschaltet → Meldung wie bei Erfolgen.\n7. \"Kommt bald\"-Hinweise im Menü entfernen.\n\nAchte auf die Leistung: Skin-Partikel zählen zur Partikel-Grenze.\nHake CC-14 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Ersten Schnitt machen → Erfolg „Erster Schnitt“ erscheint.",
   "Skins wechseln, Klinge sieht im Spiel anders aus, ruckelt nicht."
  ]
 },
 {
  "id": "CC-15",
  "phase": "Phase 4 – Fertig machen",
  "requires": [
   "CC-14"
  ],
  "title": "Grafiken einbauen & Effekte polieren",
  "tool": "Claude Code",
  "duration": "ca. 45 Min",
  "about": "",
  "file": "prompts/claude-code/15-grafik-einbauen.md",
  "prompt": "Lies CLAUDE.md, DESIGN.md, docs/02-technik.md Abschnitt 9 und schau dir alle Dateien in\nsrc/assets/sprites/, public/icons/ und design-vorschau/ an (von Codex).\n\n1. Prüfe, dass für jedes Objekt aus dem Konzept alle drei Sprites da sind (ganz, links, rechts),\n   ebenso Bombe und die drei Power-ups. Liste mir auf, was fehlt (das gebe ich dann Codex).\n2. Sprites beim Laden einmal in Bitmaps passender Größe umwandeln (auch für devicePixelRatio),\n   Ladefortschritt im Ladebildschirm. Platzhalter nur noch, wenn ein Sprite fehlt.\n3. Hälften so ausrichten, dass die Schnittfläche zur Schnittrichtung passt\n   (Sprite entlang des Schnittwinkels drehen).\n4. Saft-Spritzer, Flecken und Bomben-Explosion mit Farben aus DESIGN.md, Effekt-Sprites von\n   Codex nutzen, wenn vorhanden.\n5. Logo von Codex im Hauptmenü und im Ladebildschirm, App-Icons und Favicon einbinden.\n6. Feinschliff (\"Juice\"): leichtes Nachschwingen beim Erscheinen von Anzeigen, kleine\n   Verlangsamung bei großen Combos, sanftes Wackeln bei Bomben – alles dezent und mit\n   Werten in config.js.\n7. Leistung prüfen: Wie viele FPS mit ?debug bei vielen Objekten (Wirbel-Power-up)?\n   Wenn es eng wird, Effekte automatisch reduzieren.\n\nHake CC-15 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Alles sieht aus wie in der Design-Vorschau, keine Platzhalter mehr sichtbar.",
   "Wirbel-Power-up auf dem Tablet: ruckelt es?"
  ]
 },
 {
  "id": "CC-16",
  "phase": "Phase 4 – Fertig machen",
  "requires": [
   "CC-15"
  ],
  "title": "Tablet-Feinschliff & App-Modus",
  "tool": "Claude Code",
  "duration": "ca. 40 Min",
  "about": "",
  "file": "prompts/claude-code/16-tablet-feinschliff.md",
  "prompt": "Lies CLAUDE.md und docs/02-technik.md Abschnitt 12.\n\nMach das Spiel tabletfest (iPad mit Safari und Android-Tablets mit Chrome):\n\n1. PWA: public/manifest.webmanifest (Name \"Air Chop\", Querformat, display fullscreen mit\n   Rückfall auf standalone, Farben aus DESIGN.md, Icons aus public/icons/), Apple-Meta-Tags\n   für iPad (apple-touch-icon, apple-mobile-web-app-capable usw.). Prüfe, dass die Kamera\n   auch im App-Modus vom Home-Bildschirm funktioniert.\n2. Einen einfachen Service Worker, damit das Spiel nach dem ersten Laden schneller startet\n   (Spiel-Dateien, WASM und Modell cachen). Wichtig: Neue Versionen müssen ankommen –\n   beim nächsten Start \"Neue Version verfügbar – neu laden\" anzeigen. Keine Supabase-Anfragen cachen.\n3. Im Menü ein Hinweis (einmalig, wegklickbar): \"Tipp: Füge Air Chop zum Home-Bildschirm hinzu\n   für Vollbild\" mit Anleitung für iPad und Android. Nicht anzeigen, wenn es schon als App läuft.\n4. Android: Fullscreen-API beim Spielstart nutzen (wenn erlaubt).\n5. Screen Wake Lock während des Spiels, beim Zurückkommen neu anfordern.\n6. Kein Scrollen, kein Zoomen, kein Gummiband-Effekt, kein Text-Markieren (touch-action, CSS).\n7. Notch/abgerundete Ecken: safe-area-insets fürs HUD beachten.\n8. Leistung: Wenn die Erkennung unter 15 pro Sekunde fällt, Hinweis im Debug-Overlay und\n   automatisch Effekte reduzieren.\n9. Gib mir eine Test-Liste für das iPad und eine für Android (was ich genau ausprobieren soll).\n\nHake CC-16 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Auf iPad und Android zum Home-Bildschirm hinzufügen → startet im Vollbild, Kamera geht.",
   "Bildschirm geht während einer Runde nicht aus."
  ]
 },
 {
  "id": "CC-17",
  "phase": "Phase 4 – Fertig machen",
  "requires": [
   "CC-16"
  ],
  "title": "Testen & Fehlerjagd",
  "tool": "Claude Code",
  "duration": "ca. 45 Min",
  "about": "",
  "file": "prompts/claude-code/17-testen-fehlerjagd.md",
  "prompt": "Lies CLAUDE.md, alle Dateien in docs/ und schau dir den ganzen Code in src/ an.\n\nWir machen eine gründliche Qualitätsrunde vor dem Release:\n\n1. Code-Durchsicht: Suche Fehler, Abstürze, Speicherlecks (z. B. Event-Listener oder Partikel,\n   die nie entfernt werden), Stellen, wo das Spiel hängen bleiben kann (Kamera weg, Modell\n   lädt nicht, kein Internet, Supabase antwortet nicht). Liste alles nach Wichtigkeit auf und\n   repariere es.\n2. Vergleiche das Spiel mit docs/01-spielkonzept.md Punkt für Punkt. Was fehlt oder weicht ab?\n   Liste es auf; reparieren, was klar ist, bei Unklarem mich fragen.\n3. Tests ergänzen, wo wichtige Logik noch keine hat. npm test muss grün sein.\n4. Sicherheit: Suche im ganzen Repo (auch in der Git-Historie) nach Schlüsseln oder Passwörtern.\n   Prüfe die Supabase-Regeln in schema.sql noch einmal: Kann jemand fremde Einträge ändern\n   oder löschen? Kann jemand absurd hohe Punkte eintragen?\n5. Leistung: Größe des Builds (npm run build zeigt sie an), unnötig große Dateien finden.\n6. Schreib eine Test-Checkliste docs/05-testplan.md für einen Spieletest mit Freunden:\n   was jeder auf seinem Tablet ausprobieren soll und wie er mir Fehler meldet\n   (welches Gerät, was passiert ist, Screenshot).\n\nHake CC-17 ab und committe (frag mich vor dem Push).",
  "checks": [
   "Spieleabend mit Freunden und docs/05-testplan.md! Gefundene Fehler mit dem Prompt aus prompts/claude-code/hilfe-prompts.md („Fehler melden“) an Claude geben."
  ]
 },
 {
  "id": "CC-18",
  "phase": "Phase 4 – Fertig machen",
  "requires": [
   "CC-17"
  ],
  "title": "Veröffentlichen & Freunde einladen",
  "tool": "Claude Code",
  "duration": "ca. 20 Min",
  "about": "",
  "file": "prompts/claude-code/18-release.md",
  "prompt": "Lies CLAUDE.md und docs/04-checkliste.md.\n\nWir veröffentlichen Version 1.0 von Air Chop:\n\n1. Versionsnummer 1.0.0 in package.json, im Spiel klein im Menü anzeigen\n   (und als client_version bei Bestenlisten-Einträgen).\n2. README.md schön machen: Was ist Air Chop, Spiel-Adresse, wie man spielt, welche Geräte,\n   Datenschutz-Satz, verwendete Technik, Danksagung (MediaPipe, Supabase, Schrift-Lizenzen).\n3. Eine Datei docs/einladung.md mit einem kurzen, lustigen Einladungstext für meine Freunde\n   (Link, wie man es aufs Tablet holt, 3 Tipps fürs Spielen). Den Text verschicke ich selbst.\n4. Einen QR-Code mit der Spiel-Adresse als SVG erzeugen (docs/qr-code.svg), damit Freunde\n   ihn mit dem Tablet scannen können. Wenn du dafür ein Paket brauchst, nur als\n   Entwickler-Abhängigkeit oder einmalig, frag mich vorher.\n5. Git-Tag v1.0.0 vorbereiten. Erkläre mir, was ein Tag ist.\n6. Alles abhaken, committen, dann frag mich, ob du pushen sollst (Commit und Tag).\n7. Zum Schluss: Schlag mir 5 Ideen für Version 1.1 vor (z. B. Sound, Touch-Modus,\n   neue Objekte, Duell-Modus, Wochen-Turnier) – kurz, mit Aufwand-Schätzung.",
  "checks": []
 }
];
window.AIRCHOP_HELP = [
 {
  "title": "🐞 Fehler melden",
  "prompt": "Lies CLAUDE.md. Im Spiel gibt es einen Fehler:\n- Gerät: <z. B. iPad 9. Generation, Safari / Samsung Galaxy Tab, Chrome / PC>\n- Was ich gemacht habe: <Schritte>\n- Was passiert ist: <z. B. Bildschirm bleibt schwarz>\n- Was ich erwartet habe: <...>\n- Fehlermeldung oder Screenshot: <falls vorhanden>\nFinde die Ursache, erkläre sie mir einfach, repariere sie und sag mir, wie ich prüfe,\ndass es jetzt geht. Committe danach (frag mich vor dem Push)."
 },
 {
  "title": "🎚️ Etwas fühlt sich falsch an (Feinjustieren)",
  "prompt": "Lies CLAUDE.md. Beim Spielen auf dem Tablet fühlt sich <z. B. das Schneiden zu schwer /\ndie Klinge zu träge / Klassisch zu schnell schwer> an. Welche Werte in src/config.js\nbeeinflussen das? Schlag mir 2–3 Einstellungen vor (vorsichtig / mittel / stark),\nstell die mittlere ein und sag mir, wie ich vergleiche."
 },
 {
  "title": "✏️ Konzept ändern",
  "prompt": "Lies CLAUDE.md. Ich möchte etwas am Spiel ändern: <Beschreibung>.\nÄndere zuerst docs/01-spielkonzept.md (zeig mir die Änderung), dann den Code.\nSag mir vorher, welche Teile davon betroffen sind und ob etwas kaputtgehen kann."
 },
 {
  "title": "🤔 Erklär mir das",
  "prompt": "Erklär mir in einfachen Worten, ohne Fachchinesisch, wie <z. B. das Hand-Tracking /\ndie Bestenliste / die Datei src/game/blade.js> funktioniert. Zeig mir die 3 wichtigsten\nStellen im Code und was dort passiert."
 },
 {
  "title": "🧭 Wo stehen wir?",
  "prompt": "Lies CLAUDE.md und docs/04-checkliste.md. Prüfe im Code, ob das Abgehakte wirklich fertig ist\nund funktioniert. Sag mir, welcher Prompt aus prompts/ als Nächstes dran ist."
 },
 {
  "title": "🔄 Neue Sitzung, Faden wieder aufnehmen",
  "prompt": "Wir arbeiten am Spiel Air Chop. Lies CLAUDE.md, docs/04-checkliste.md und die letzten\n10 Git-Commits (git log), damit du weißt, wo wir stehen. Fass es mir in 3 Sätzen zusammen."
 },
 {
  "title": "🆘 Alles kaputt, zurück zum letzten guten Stand",
  "prompt": "Seit meiner letzten Änderung geht nichts mehr. Zeig mir die letzten Commits und was seitdem\ngeändert wurde (git status, git diff). Erkläre mir die Möglichkeiten, zum letzten\nfunktionierenden Stand zurückzugehen, ohne etwas Wichtiges zu verlieren. Mach nichts\nEndgültiges, bevor ich zustimme."
 },
 {
  "title": "🔐 Sicherheits-Check (vor jedem großen Push)",
  "prompt": "Suche im ganzen Repo und in der Git-Historie nach Schlüsseln, Passwörtern, Tokens oder\nder Datei .env.local. Prüfe, dass nur der öffentliche Supabase-Publishable-Key verwendet wird.\nSag mir, was du gefunden hast, bevor du etwas änderst."
 }
];
