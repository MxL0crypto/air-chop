# Air Chop · Einbau für Claude Code ab CC-11

[Die Galerie](bildschirme.html) zeigt 22 statische Beispiele in 1180 × 820 px. „Einzeln vergrößern“ zeigt jeweils eine Ansicht pro Zeile. Die Beispiele enthalten das vollständige HTML und die SVG-Symbole. Für das Spiel nur die jeweiligen Inhalte von `.tablet` und die einmaligen SVG-Definitionen aus `.symbols` übernehmen. Die Galeriehülle, Musterwerte, `readonly`, die Obstbilder in den Spielszenen und das eingebettete Vorschau-CSS weglassen.

## Einbindung

Den provisorischen Styleblock in `index.html` bei CC-11 ersetzen. Die Reihenfolge ist wichtig. `base.css` lädt die Schriften und Farbvariablen selbst.

```html
<link rel="stylesheet" href="/src/styles/base.css">
<link rel="stylesheet" href="/src/styles/buttons.css">
<link rel="stylesheet" href="/src/styles/screens.css">
<link rel="stylesheet" href="/src/styles/hud.css">
```

- `#camera-video` bleibt gespiegelt und per Kamera-Modul abgedunkelt. Die Menüs legen zusätzlich den braunen Schleier darüber. Bei ausgeschaltetem Kamerabild das Video nur optisch ausblenden, damit die Erkennung weiterläuft.
- `#game-canvas` liegt über den Menüs, damit der Fingerpunkt sichtbar bleibt. Beim Spielen erscheint `#screens` über der Canvas. `#overlay`, `#loading` und `.rotate-hint` sind eigene Geschwister. `viewport-fit=cover` beibehalten.
- Pro Zustand ein `section.screen.screen-…` direkt unter `#screens`. Nur einen Zustand zeigen, alle anderen mit `hidden` ausblenden. Die Größen beziehen sich über `cqw` und `cqh` auf die nutzbare Fläche innerhalb der sicheren Ränder. Für Trefferpositionen die linke und obere Kante von `#screens` von den Bildschirmkoordinaten abziehen.
- Spieltexte einschließlich der Beschriftungen für Hilfstechniken zentral auf Deutsch halten. Die Mustertexte und Punktzahlen der Galerie sind Beispiele.

## Logo und App-Icons

Die [Vorschau](logo.html) zeigt beide Logos, die sechs Icon-Dateien und einen Home-Bildschirm. Beim Antippen öffnet sich die Einzelansicht.

Für Startbildschirm und Hauptmenü das bisherige Textlogo durch das fertige Bild ersetzen. In `index.html` innerhalb von `#overlay` verwenden, im Hauptmenü innerhalb von `.menu-brand`.

```html
<h1 class="logo"><img src="/src/assets/sprites/logo.svg" alt="Air Chop" width="660" height="260"></h1>
```

In JavaScript die Grafik über einen Vite-Import laden. Für helle Flächen `src/assets/sprites/logo-hell.svg` mit dunklem Klingenrand wählen. Beide Logos enthalten bereits Früchte, Schatten und die schräge Klinge. Die bisherigen zusätzlichen Früchte im Menükopf weglassen. Die Drehung an `.logo` und `#overlay > h1` für das Bild aufheben, das Bild als Block proportional einpassen und auf die verfügbare Breite und Höhe begrenzen. Das sichtbare Format ist 660 × 260.

### Icons einbinden

In `public/manifest.webmanifest` den folgenden Eintrag ins Manifest übernehmen. Die Pfade gelten relativ zur Manifestdatei, auch unter `/air-chop/`. Nur die Variante mit Sicherheitsrand als `maskable` kennzeichnen.

```json
{
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

Im `<head>` von `index.html` ergänzen. Vite setzt für `%BASE_URL%` den Projektpfad ein.

```html
<link rel="manifest" href="%BASE_URL%manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="%BASE_URL%icons/favicon-32.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="%BASE_URL%icons/icon.svg">
<link rel="apple-touch-icon" sizes="180x180" href="%BASE_URL%icons/apple-touch-icon.png">
```

### PNGs neu erzeugen

Im Projektordner mit Node.js und npm ausführen. Beim ersten Mal braucht npm Internet für Sharp. Der Befehl nutzt den npm-Cache und lässt `package.json` unverändert.

```powershell
npm.cmd exec --yes --package=sharp@0.35.6 -- node design-vorschau/icons.cjs
```

Wenn Sharp bereits lokal verfügbar ist, genügt `node design-vorschau/icons.cjs`. Das Skript liest `public/icons/icon.svg` und überschreibt die fünf PNGs im selben Ordner. Für Apple und Android füllt Grün die Ecken aus. Bei Android verkleinert das Skript nur das Motiv auf 71 %, damit beide Melonenstücke und die Klinge im sicheren Kreis mit 80 % Bilddurchmesser bleiben.

## Luft-Knöpfe

```html
<div class="air-button mode-button mode-timed is-hover" role="button"
     style="--fill:.5; --finger-x:90%; --finger-y:85%">
  <svg class="icon" aria-hidden="true"><use href="#clock"/></svg>
  Zeitmodus
  <small class="mode-record">Rekord 236</small>
  <span class="air-ring" aria-hidden="true"></span>
</div>
```

| Klasse oder Attribut | Aufgabe |
| --- | --- |
| `.air-buttons > .air-button` | Zentrierte Aktionsreihe. Standard ist Creme, `.is-primary` ist gelb, `.is-confirm` grün. |
| `.is-hover` | Während der Verweildauer anzeigen. `--fill` läuft in 1 s linear von 0 bis 1. Das bisherige `--progress` aus `hoverButton.js` funktioniert ebenfalls. Beim Verlassen Klasse entfernen und Wert nullen. |
| `.air-ring` | Ring mit Fingerpunkt. Optional `--finger-x` und `--finger-y` als lokale Längen oder Prozentwerte innerhalb des Knopfs setzen. Ohne Koordinaten sitzt er unten rechts. Beim Nachführen die Vergrößerung und Kontur berücksichtigen. Nur einen Fingerpunkt zeichnen. |
| `.is-triggered` | Beim Auslösen kurz für den Druckeffekt setzen, `.is-hover` entfernen. Die Druckbewegung dauert 90 ms. |
| `.is-locked`, `aria-disabled="true"` | Keine Ringanzeige. Gesperrte Ziele auch in der Erkennung überspringen, bei Klingen Schloss und Bedingung zeigen. |
| `.icon` | SVG mit `use` wie oben. Symbole in der Galerie einmalig definiert. Im Spiel das Definitions-SVG mit Breite und Höhe 0 einfügen. |

## Bildschirme

| Wurzel | Inhalt in Reihenfolge |
| --- | --- |
| `#overlay` | `h1.logo` mit dem [Logo als Bild](#logo-und-app-icons), dann `section.camera-screen` mit optionalem `.camera-intro`, `.camera-text` und echtem `button.camera-button` zum Antippen. Während des Starts `disabled` setzen. |
| Kamerafehler | In `.camera-screen` die vorhandenen `.camera-title`, `.camera-text`, `ul.camera-steps > li` und `.camera-button` verwenden. Der Titel verkleinert sich automatisch. |
| `#loading` | `.loading-label` und `.loading-track[role=progressbar]`. Falls messbar, `--progress` von 0 bis 1 und `aria-valuenow` von 0 bis 100 setzen. Aktuell schreibt `main.js` nur Text. Solange kein Fortschritt bekannt ist, reicht die Lademeldung. Bei Fehlern `.error-message[role=alert]` zeigen. |
| `.screen-menu` | `.menu-brand` mit `h1.logo` und dem [Logo als Bild](#logo-und-app-icons). Danach `.menu-grid` mit sechs Luft-Knöpfen. Oben `.mode-button` plus `.mode-classic`, `.mode-timed` oder `.mode-arcade` und optional `.mode-record`. Darunter Bestenliste, Klingen und Erfolge. |
| Menüfuß | `.menu-foot` mit Tutorial-Knopf, SVG `.menu-streak` und `.air-button.camera-switch[role=switch]` mit Text, `.switch-track` und `.air-ring`. `aria-checked` auf `true` oder `false` setzen. |
| `.screen-paused` | Optional SVG `.icon.prompt-art`, dann `.screen-title`, `.screen-text`, `.screen-countdown[aria-live=assertive]` und `.air-buttons` mit Menü. Countdown leer lassen, bis die Hand erkannt ist. |
| `.screen-gameover` | `.screen-title`, `.screen-final-score`, `.screen-record` für einen neuen Rekord oder `.screen-text` für den bisherigen. Optional `.new-achievement`, `.score-form` und `.error-message`. Zum Schluss `.air-buttons` mit Nochmal und Menü. |
| `.score-form` | `label` mit `input.score-name` für 2–16 Zeichen, daneben Luft-Knopf Eintragen. Bei Fehler `aria-invalid="true"` und `aria-describedby` mit der ID der Fehlermeldung. Das Feld erlaubt die Bildschirmtastatur. |
| `.screen-tutorial` | Oben ein Block mit `.tutorial-step` und `.screen-title`, mittig eine optionale `.tutorial-target` als SVG oder Bild, unten `.screen-text` oder `.air-buttons`. Bei erkannter Hand grünen Haken mit `.is-ready` zeigen. Für den Probeschnitt kann die Canvas das Ziel zeichnen. |
| `.rotate-hint[role=alert]` | SVG `.icon` mit `#rotate` und ein Absatz. Das vorhandene `.rotate-hint-icon` funktioniert ebenfalls. CSS zeigt den Hinweis im Hochformat, die Pause steuert weiterhin das Spiel. |

## Listen und Klingen

Alle drei Seiten beginnen mit `.collection-head` aus `.screen-title`, optionalem `.collection-count` und Menü-Knopf. Für längere Listen unten `.pager` mit Zurück, Seitenstand im `span` und Weiter. Am Rand der Liste den jeweiligen Knopf sperren.

- **Bestenliste** · `.screen-leaderboard > .score-tabs` enthält zwei Gruppen mit `role="tablist"` für Modus und Zeitraum. Je Gruppe einen Luft-Knopf mit `role="tab"` und `aria-selected="true"` markieren. Darunter `ol.score-list > li.score-row` mit `.score-rank`, Spitzname und `.score-points`. Beim eigenen Eintrag `.is-own` und `.own-label` mit „Du“ ergänzen. Fünf Plätze pro Seite, vier Seiten für die Top 20. Offline die Liste durch `.error-message` und einen Wiederholen-Knopf ersetzen.
- **Klingen** · In den sechs `.air-button.skin-button` das passende Bild aus `src/assets/sprites/klinge/` als `img.skin-preview` im Format 300 × 88 mit `object-fit: cover` zentrieren. Name, `.skin-info` und Ring ergänzen. Die aktive Klinge bekommt `aria-pressed="true"` und einen Haken. Bei gesperrten Karten das Schloss separat über die abgedunkelte Spur legen. Gold wird nur durch „Meisterkoch“ freigeschaltet. Alle Werte für die bewegte Spur stehen in [Klingen-Skins](../DESIGN.md#klingen-skins).
- **Erfolge** · Für Liste und Meldung dieselbe Grafik aus `src/assets/sprites/erfolge/` verwenden. Den Namen daneben setzen. Bei offenen Erfolgen nur das Bild mit `filter: grayscale(1) brightness(.75)` abdunkeln. Bei `.is-earned` den Filter entfernen. Die [Vorschau](belohnungen.html) zeigt beide Zustände und die Meldung beim Antippen.

## Spielanzeige

```html
<section class="screen screen-playing">
  <div class="screen-frame" aria-hidden="true"></div>
  <p class="screen-hud screen-hud-score"><span class="hud-label">Punkte</span><span>384</span></p>
  <div class="screen-lives" hidden><!-- Drei SVG .heart --></div>
  <p class="screen-timer is-urgent" role="timer"><span class="hud-label">Zeit</span><span>8</span></p>
  <div class="screen-powerups">
    <div class="screen-powerup screen-powerup-frost">
      <img src="../src/assets/sprites/hud/frost-icon.svg" alt="Frost">
      <div class="screen-powerup-bar"><div class="screen-powerup-fill" style="--progress:.42"></div></div>
    </div>
  </div>
  <div class="achievement-toast" role="status" hidden></div>
  <span class="hit hit-combo" style="--x:45%; --y:38%">3er-Combo! +3</span>
</section>
```

- Den Punktestand und die Restzeit jeweils im letzten `span` aktualisieren, damit `.hud-label` erhalten bleibt. Der bisherige reine Text lässt sich ebenfalls anzeigen. Bei Punkten kurz `.is-scoring` setzen (240 ms), während Gold zusätzlich `.is-gold`. Bei 1–10 Restsekunden `.is-urgent` verwenden. Im klassischen Modus statt des Timers drei Herzen zeigen, verlorene mit `.is-lost`.
- Die Varianten `.screen-powerup-frost`, `.screen-powerup-gold` und `.screen-powerup-wirbel` verwenden die vorhandenen SVG-Importe. Für jeden Balken den Restanteil linear von 1 auf 0 setzen. Das bestehende direkte `style.transform = scaleX(…)` funktioniert auch und hat Vorrang vor CSS. Beim Wechsel zu `--progress` den Inline-Transform entfernen. Die farbigen Ränder von `.screen-frame` bleiben im Spielcode.
- `.achievement-toast` nach `.screen-powerups` einfügen, damit die Meldung bei aktiven Balken darunter ausweicht. Inhalt wie in der Galerie mit Stern und `div` mit `strong`. Nach kurzer Anzeige wieder ausblenden. `.pause-hint` ist ein optionaler Hinweis unten.
- `.hit` für +1, dazu je nach Ereignis `.hit-combo`, `.hit-critical`, `.hit-frost`, `.hit-gold` oder `.hit-wirbel`. Mittelpunkt mit `--x` und `--y` setzen und nahe dem Rand genügend Platz für den ganzen Text lassen. Nach 900 ms entfernen. Aktuell zeichnet die Canvas diese Texte. Bei Umstellung auf HTML die entsprechenden Canvas-Texte abschalten, damit sie nur einmal erscheinen.
- Bei reduzierter Bewegung bleiben Ring, Restzeit und Balken lesbar. Keine Spiellogik an das Ende einer CSS-Animation koppeln.
