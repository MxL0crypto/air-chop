# CC-02 · Kamera

**Werkzeug:** Claude Code · **Dauer:** ca. 20 Min · **Vorher:** CC-01

## Was passiert
Das Spiel bekommt Zugriff auf die Frontkamera. Du siehst dich gespiegelt und abgedunkelt
im Hintergrund. Fehler (Kamera abgelehnt usw.) werden verständlich erklärt.

## Prompt
```text
Lies CLAUDE.md, docs/01-spielkonzept.md Abschnitt 3 und docs/02-technik.md Abschnitte 3 und 12.

Baue das Kamera-Modul in src/camera/camera.js:

1. Ein Start-Bildschirm mit dem Button "Kamera starten" (muss angetippt werden, das verlangt
   iPad-Safari) und dem Datenschutz-Satz aus dem Konzept.
2. Frontkamera mit getUserMedia starten (facingMode 'user', ideal 640x480, kein Ton).
   Das <video> mit playsinline, muted, autoplay.
3. Das Kamerabild füllt den Bildschirm wie object-fit: cover, ist gespiegelt und
   abgedunkelt (Helligkeit/Deckkraft als Wert in src/config.js).
4. Verständliche deutsche Fehlermeldungen für: Erlaubnis abgelehnt (mit Anleitung, wie man es in
   Safari auf dem iPad und in Chrome auf Android wieder erlaubt), keine Kamera gefunden,
   Kamera wird von einer anderen App benutzt, Seite nicht über HTTPS geöffnet.
   Jeweils mit Button "Nochmal versuchen".
5. Kamera anhalten, wenn der Tab/die App in den Hintergrund geht, und beim Zurückkommen
   wieder starten.
6. Das Modul gibt das Video-Element und seine echte Auflösung (videoWidth/videoHeight) nach
   außen, damit das Hand-Tracking es später benutzen kann.
7. Hochkant-Hinweis: Steht das Tablet hochkant, ein Overlay "Bitte Tablet quer drehen".

Teste am PC mit npm run dev. Erkläre mir dann, wie ich es auf dem Tablet teste
(committen + pushen, 2 Minuten warten, Seite neu laden).
Hake CC-02 ab und committe (frag mich vor dem Push).
```

## Danach prüfen (auf dem Tablet!)
- [ ] Nach Tippen auf „Kamera starten“ fragt das Tablet nach Erlaubnis.
- [ ] Du siehst dich **gespiegelt** (Hand nach rechts → Bild nach rechts).
- [ ] Erlaubnis ablehnen → verständliche Meldung.
- [ ] Hochkant drehen → Hinweis erscheint.
