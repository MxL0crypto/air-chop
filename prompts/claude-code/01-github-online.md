# CC-01 · GitHub & Online-Veröffentlichung

**Werkzeug:** Claude Code · **Dauer:** ca. 20 Min · **Vorher:** CC-00, GitHub-Account

## Was passiert
Das Projekt kommt auf GitHub und wird automatisch als Webseite veröffentlicht.
Das machen wir **so früh**, weil die Kamera auf dem Tablet nur über HTTPS geht –
und GitHub Pages ist HTTPS. Ab jetzt kannst du jede Änderung auf dem Tablet testen.

## Prompt
```text
Lies CLAUDE.md und docs/02-technik.md Abschnitt 13.

Wir bringen das Spiel jetzt online auf GitHub Pages.

1. Lege .github/workflows/deploy.yml an: bei jedem Push auf main Node (LTS) installieren,
   npm ci, npm test, npm run build, dann dist/ mit den offiziellen Actions
   actions/upload-pages-artifact und actions/deploy-pages veröffentlichen.
   Beim Build sollen die Umgebungsvariablen VITE_SUPABASE_URL und VITE_SUPABASE_KEY aus
   den GitHub-Secrets kommen (die gibt es noch nicht, der Build muss trotzdem klappen).
   Prüfe die aktuellen Versionen dieser Actions.
2. Führe mich Schritt für Schritt durch (ich mache die Klicks auf github.com selbst):
   a) Auf github.com ein neues, öffentliches Repository "air-chop" anlegen,
      OHNE README, .gitignore oder Lizenz.
   b) Frag mich nach meinem GitHub-Benutzernamen und verbinde das lokale Repo mit
      git remote add origin.
   c) Ersten Push machen. Erkläre mir vorher, dass sich ein Anmeldefenster
      (Git Credential Manager) öffnen kann, in dem ich mich selbst anmelde.
   d) Im Repo unter Settings → Pages bei "Source" "GitHub Actions" auswählen.
   e) Unter dem Tab "Actions" zuschauen, bis der Lauf grün ist.
3. Sag mir die fertige Adresse: https://<name>.github.io/air-chop/
4. Ergänze in README.md die Spiel-Adresse.

Erkläre einfach: Was ist ein Repository, was ist ein Push, was macht GitHub Actions?
Hake CC-01 in docs/04-checkliste.md ab und committe (frag mich vor dem Push).
```

## Danach prüfen
- [ ] Die Adresse funktioniert am PC **und auf dem Tablet**.
- [ ] Auf GitHub unter „Actions“ ist ein grüner Haken.

> 💡 Jetzt ist ein guter Zeitpunkt für **CD-01** (Claude Design) – das kannst du nebenbei machen.
