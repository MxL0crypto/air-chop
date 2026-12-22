// =============================================================================
// Alle Texte im Spiel – hier kann man sie ändern, ohne den Code zu durchsuchen.
// Texte mit ${...} bekommen ihre Zahl oder ihren Namen vom Spiel.
// =============================================================================

export const TEXTS = {
  modes: {
    classic: 'Klassisch',
    timed: 'Zeitmodus',
    arcade: 'Arcade',
    zen: 'Zen',
  },

  menu: {
    leaderboard: 'Bestenliste',
    blades: 'Klingen',
    achievements: 'Erfolge',
    tutorial: 'Tutorial',
    showCamera: 'Kamerabild zeigen',
    record: (points) => `Rekord ${points}`,
    back: 'Menü',
  },

  // Hinweis-Karten im Hauptmenü
  install: {
    title: 'Tipp: Vollbild',
    text: 'Füge Air Chop zum Home-Bildschirm hinzu.',
    steps: [
      'iPad (Safari): Teilen-Symbol (Quadrat mit Pfeil), dann „Zum Home-Bildschirm“',
      'Android (Chrome): Menü ⋮, dann „App installieren“ oder „Zum Startbildschirm hinzufügen“',
    ],
    ok: 'Verstanden',
  },

  update: {
    title: 'Neue Version verfügbar',
    text: 'Einmal neu laden, dann spielst du die neueste Fassung.',
    reload: 'Neu laden',
    later: 'Später',
  },

  tutorial: {
    stepOf: (number, total) => `${number} von ${total}`,
    skip: 'Überspringen',
    hand: {
      title: 'Zeig deine Hand',
      text: 'Halte deine Hand vor die Kamera.',
      tips: 'Tipps: mehr Licht · 50–80 cm Abstand · ganze Hand ins Bild · Tablet quer und stabil aufstellen',
      done: 'Super, ich sehe dich!',
    },
    aim: {
      title: 'Ziele mit dem Zeigefinger',
      text: 'Bewege den Finger langsam in den Kreis und halte ihn dort.',
      done: 'Treffer!',
    },
    cut: {
      title: 'Wisch schnell durch!',
      text: 'Schneide den Apfel mit einem schnellen Wisch.',
      tooSlow: 'Schneller wischen!',
      done: 'Sauber geschnitten!',
    },
    bomb: {
      title: 'Bomben nicht treffen!',
      text: 'Warte drei Sekunden, ohne die Bombe zu berühren.',
      hit: 'Ups! Kein Problem, versuch es nochmal.',
      done: 'Genau so!',
    },
    done: {
      title: 'Geschafft!',
      text: 'Jetzt geht es ins Hauptmenü.',
    },
  },

  hud: {
    score: 'Punkte',
    time: 'Zeit',
    timeLeft: 'Restzeit in Sekunden',
    lives: (left, total) => `${left} von ${total} Leben`,
    pauseHint: 'Für eine Pause die Hand aus dem Bild nehmen',
  },

  // Schwebende Meldungen beim Schneiden
  hits: {
    combo: (count, bonus) => `${count}er-Combo! +${bonus}`,
    critical: (bonus) => `KRITISCH! +${bonus}`,
  },

  powerups: {
    frost: 'Frost',
    gold: 'Gold',
    wirbel: 'Wirbel',
  },

  pause: {
    title: 'Pause',
    showHand: 'Hand zeigen zum Weiterspielen',
    resuming: 'Gleich geht’s weiter',
  },

  leaderboard: {
    title: 'Bestenliste',
    periods: { week: 'Diese Woche', all: 'Alle Zeiten' },
    you: 'Du',
    back: 'Zurück',
    next: 'Weiter',
    page: (page, pages) => `${page} von ${pages}`,
    loading: 'Wird geladen …',
    empty: 'Noch keine Einträge. Sei der Erste!',
    offline: 'Bestenliste gerade nicht erreichbar',
    keepPlaying: 'Du kannst trotzdem weiterspielen.',
    reload: 'Nochmal versuchen',
    nameLabel: 'Spitzname',
    submit: 'Eintragen',
    saving: 'Wird eingetragen …',
    saved: 'Eingetragen!',
    rank: (rank) => `Du bist Platz ${rank} diese Woche!`,
    nameFormat: '2 bis 16 Zeichen: Buchstaben, Zahlen, Leerzeichen, _ und -',
    nameBlocked: 'Bitte wähle einen anderen Namen.',
  },

  rewards: {
    achievement: 'Erfolg freigeschaltet!',
    skin: 'Neue Klinge!',
  },

  achievements: {
    title: 'Erfolge',
    count: (done, total) => `${done} von ${total}`,
    done: 'Geschafft ✓',
    progress: (value, goal, unit) => `${value.toLocaleString('de-DE')} / ${goal.toLocaleString('de-DE')} ${unit}`,
    open: 'noch offen',
  },

  blades: {
    title: 'Klingen',
    total: (points) => `Gesamt: ${points.toLocaleString('de-DE')}`,
    preview: 'Wisch schnell mit dem Finger und probier die Klinge aus.',
    selected: 'Gewählt ✓',
    available: 'Verfügbar',
    pointsLeft: (points) => `Noch ${points.toLocaleString('de-DE')} Punkte`,
    needs: (name) => `Erfolg „${name}“`,
  },

  gameover: {
    titleLives: 'Game Over', // Modi mit Leben
    titleTime: 'Runde vorbei', // Modi mit Zeit
    score: (points) => `${points} ${points === 1 ? 'Punkt' : 'Punkte'}`,
    newRecord: 'Neuer Rekord!',
    record: (mode, points) => `Rekord ${mode} · ${points} ${points === 1 ? 'Punkt' : 'Punkte'}`,
    retry: 'Nochmal',
  },

  loading: {
    model: 'Hand-Erkennung wird geladen …',
    modelError: 'Die Hand-Erkennung konnte nicht geladen werden. Prüfe die Internetverbindung und lade die Seite neu.',
  },

  rotate: 'Bitte Tablet quer drehen',

  camera: {
    intro: 'Schneide Obst mit deinem Zeigefinger!',
    privacy: 'Das Kamerabild verlässt nie dein Gerät. Gespeichert werden nur dein Spitzname und deine Punkte.',
    starting: 'Kamera wird gestartet … Erlaube den Zugriff, wenn dein Tablet fragt.',
    start: 'Kamera starten',
    retry: 'Nochmal versuchen',
    errors: {
      denied: {
        title: 'Kamera nicht erlaubt',
        text: 'Air Chop braucht die Kamera, um deine Hand zu sehen. Du kannst es in den Einstellungen wieder erlauben:',
        steps: [
          'iPad (Safari): Tippe in der Adressleiste auf „aA“, dann auf „Website-Einstellungen“ und stelle „Kamera“ auf „Erlauben“.',
          'Android (Chrome): Tippe in der Adressleiste auf das Symbol links neben der Adresse, dann auf „Berechtigungen“ und erlaube die Kamera.',
          'Lade danach die Seite neu oder tippe auf „Nochmal versuchen“.',
        ],
      },
      notFound: {
        title: 'Keine Kamera gefunden',
        text: 'Dieses Gerät hat keine Kamera, oder sie wurde nicht erkannt.',
        steps: ['Prüfe, ob eine Kamera angeschlossen oder eingeschaltet ist, und versuche es nochmal.'],
      },
      inUse: {
        title: 'Kamera wird gerade benutzt',
        text: 'Eine andere App oder ein anderer Tab benutzt die Kamera.',
        steps: ['Schließe andere Apps (z. B. Videoanrufe oder die Kamera-App) und tippe dann auf „Nochmal versuchen“.'],
      },
      insecure: {
        title: 'Seite nicht sicher geöffnet',
        text: 'Die Kamera geht nur, wenn die Seite über HTTPS geöffnet ist (die Adresse beginnt mit „https://“).',
        steps: ['Öffne Air Chop über die offizielle https-Adresse des Spiels.'],
      },
      unsupported: {
        title: 'Browser unterstützt die Kamera nicht',
        text: 'Dieser Browser kann die Kamera nicht für Webseiten freigeben.',
        steps: ['Benutze Safari auf dem iPad oder Chrome auf Android und aktualisiere den Browser.'],
      },
      unknown: {
        title: 'Die Kamera startet nicht',
        text: 'Beim Starten der Kamera ist etwas schiefgelaufen.',
        steps: ['Tippe auf „Nochmal versuchen“. Hilft das nicht, lade die Seite neu.'],
      },
    },
  },
};
