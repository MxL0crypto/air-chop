# Air Chop

Ein Browser-Spiel für Tablets: Du hältst deine Hand vor die Kamera, dein Zeigefinger wird
zur Klinge, und du zerschneidest Obst und Gemüse, das durch die Luft fliegt – ganz ohne
den Bildschirm zu berühren. Das Hand-Tracking läuft komplett auf dem Gerät; das Kamerabild
verlässt es nie.

Gebaut mit Vite und Vanilla JavaScript (Canvas 2D). Mehr dazu in `docs/`.

## Spielen

**<https://mxl0crypto.github.io/air-chop/>**

Die Seite wird bei jedem Push auf `main` automatisch neu veröffentlicht (GitHub Actions
und GitHub Pages). Sie läuft über HTTPS, deshalb funktioniert die Kamera auch auf dem Tablet.

## Starten (am PC)

Einmalig die Pakete installieren:

```powershell
npm install
```

Entwicklungsserver starten:

```powershell
npm run dev
```

Dann im Browser öffnen: <http://localhost:5173/air-chop/>

## Weitere Befehle

| Befehl | Was er macht |
|---|---|
| `npm run build` | Baut das fertige Spiel in den Ordner `dist/` |
| `npm run preview` | Zeigt das gebaute Spiel lokal an |
| `npm test` | Lässt die automatischen Tests laufen |

## Dokumentation

- `docs/00-anleitung.md` – Schritt-für-Schritt-Anleitung
- `docs/01-spielkonzept.md` – was das Spiel ist
- `docs/02-technik.md` – wie es gebaut wird
- `docs/04-checkliste.md` – Fortschritt
