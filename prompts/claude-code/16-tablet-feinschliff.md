# CC-16 · Tablet-Feinschliff & App-Modus

**Werkzeug:** Claude Code · **Dauer:** ca. 40 Min · **Vorher:** CC-15

## Prompt
```text
Lies CLAUDE.md und docs/02-technik.md Abschnitt 12.

Mach das Spiel tabletfest (iPad mit Safari und Android-Tablets mit Chrome):

1. PWA: public/manifest.webmanifest (Name "Air Chop", Querformat, display fullscreen mit
   Rückfall auf standalone, Farben aus DESIGN.md, Icons aus public/icons/), Apple-Meta-Tags
   für iPad (apple-touch-icon, apple-mobile-web-app-capable usw.). Prüfe, dass die Kamera
   auch im App-Modus vom Home-Bildschirm funktioniert.
2. Einen einfachen Service Worker, damit das Spiel nach dem ersten Laden schneller startet
   (Spiel-Dateien, WASM und Modell cachen). Wichtig: Neue Versionen müssen ankommen –
   beim nächsten Start "Neue Version verfügbar – neu laden" anzeigen. Keine Supabase-Anfragen cachen.
3. Im Menü ein Hinweis (einmalig, wegklickbar): "Tipp: Füge Air Chop zum Home-Bildschirm hinzu
   für Vollbild" mit Anleitung für iPad und Android. Nicht anzeigen, wenn es schon als App läuft.
4. Android: Fullscreen-API beim Spielstart nutzen (wenn erlaubt).
5. Screen Wake Lock während des Spiels, beim Zurückkommen neu anfordern.
6. Kein Scrollen, kein Zoomen, kein Gummiband-Effekt, kein Text-Markieren (touch-action, CSS).
7. Notch/abgerundete Ecken: safe-area-insets fürs HUD beachten.
8. Leistung: Wenn die Erkennung unter 15 pro Sekunde fällt, Hinweis im Debug-Overlay und
   automatisch Effekte reduzieren.
9. Gib mir eine Test-Liste für das iPad und eine für Android (was ich genau ausprobieren soll).

Hake CC-16 ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Auf iPad und Android zum Home-Bildschirm hinzufügen → startet im Vollbild, Kamera geht.
- [ ] Bildschirm geht während einer Runde nicht aus.
