/* ============================================================
   DEINE PROJEKTE
   Alles auf der Webseite entsteht aus dieser Liste: Startbild,
   Menü, Projektseiten und Farben.

   NEUES PROJEKT HINZUFÜGEN
   1. Ganz unten den Block "Vorlage" kopieren und direkt darunter einfügen.
   2. Texte ändern und  sichtbar: true  setzen.
   3. Screenshot (Hochformat) und App-Icon in den Ordner img legen
      und die Dateinamen bei "bilder" und "icon" eintragen.
   Die Reihenfolge hier ist die Reihenfolge auf der Webseite.

   FELDER
   id            kurzer Name für den Link, nur kleine Buchstaben, keine Leerzeichen
   sichtbar      true = anzeigen, false = verstecken
   name          Überschrift der Projektseite
   kurzname      Name auf dem Startbildschirm
   untertitel    kleine Zeile darunter
   bereich       Menüpunkt oben, z. B. 'Apps' oder 'Spiele'. Neue Namen gehen auch.
   text          ein bis zwei Sätze
   punkte        Liste der Funktionen
   knopf         { text, link }  oder  null, wenn es noch keinen Download gibt
   status        Text statt Knopf, z. B. 'Derzeit im geschlossenen Test bei Google Play'
   farbe         Grundfarbe, alle anderen Töne werden daraus berechnet
   toene         (freiwillig) Töne von Hand festlegen
   symbol        3D-Figur auf dem Startbildschirm:
                 'icon' (dein App-Icon), 'schild', 'schloss', 'steine', 'planet',
                 'huepfball', 'ringe', 'tore', 'lok'
   icon          Bilddatei für symbol 'icon'
   szene         3D-Szene auf der Projektseite:
                 'handy' (zeigt deine Screenshots), 'anrufschutz', 'zeitlimit',
                 'ballnado', 'planado', 'hopnado', 'ringnado', 'gatenado', 'modellbahn'
   bilder        Screenshots für die Szene 'handy', einer oder mehrere
   foto, hinweis (freiwillig) kleines Bild mit Text daneben
   ============================================================ */
window.PROJEKTE = [

  {
    id: 'callblocker',
    sichtbar: true,
    name: 'FamilyGuard CallBlocker',
    kurzname: 'CallBlocker',
    untertitel: 'Schutz vor Spam',
    bereich: 'Apps',
    text: 'Blockiert Spam und unbekannte Anrufer, bevor das Telefon klingelt. Kontakte kommen weiterhin durch.',
    punkte: [
      'Strikter Modus „Nur Kontakte“',
      'Ländersperre, im DACH-Raum bis auf Bundesland und Kanton',
      'Persönliche Sperrliste und Anrufstatistik',
      '14 Sprachen'
    ],
    knopf: { text: 'Bei Google Play laden', link: 'https://play.google.com/store/apps/details?id=com.fribchol.spamcallblocker.app' },
    farbe: '#1c6bff',
    toene: { hell: '#1c56d6', dunkel: '#0a2466', akzent: '#6cc4ff', figur: '#5a9cff' },
    symbol: 'schild',
    szene: 'anrufschutz'
  },

  {
    id: 'appblocker',
    sichtbar: true,
    name: 'FamilyGuard AppBlocker',
    kurzname: 'AppBlocker',
    untertitel: 'Zeitlimits für Apps',
    bereich: 'Apps',
    text: 'Begrenzt die Zeit in Social Media und anderen Apps. Ist das Limit erreicht, bleibt die App gesperrt.',
    punkte: [
      'Zeitlimits für einzelne Apps',
      'PIN-Sperre für Kinder',
      'Vier jahreszeitliche Designs',
      '14 Sprachen'
    ],
    knopf: null,
    status: 'Derzeit im geschlossenen Test bei Google Play',
    farbe: '#00b894',
    toene: { hell: '#078a78', dunkel: '#043c3a', akzent: '#52f0cb', figur: '#35d9b0' },
    symbol: 'schloss',
    szene: 'zeitlimit'
  },

  {
    id: 'ballnado',
    sichtbar: true,
    name: 'Ballnado',
    kurzname: 'Ballnado',
    untertitel: 'Brick Breaker',
    bereich: 'Spiele',
    text: 'Brick Breaker, bei dem ein ganzer Strom aus Bällen auf nummerierte Steine trifft.',
    punkte: [
      '1000 Level, Bomben und Power-ups',
      'Skillbaum mit 28 Upgrades',
      '2D- und 3D-Ansicht',
      'Offline spielbar, 14 Sprachen'
    ],
    knopf: { text: 'Bei Google Play laden', link: 'https://play.google.com/store/apps/details?id=com.fribchol.ballnado' },
    farbe: '#f0288c',
    toene: { hell: '#a51c79', dunkel: '#430a3f', akzent: '#ff86c4', figur: '#ff62ad' },
    symbol: 'steine',
    szene: 'ballnado'
  },

  {
    id: 'planado',
    sichtbar: true,
    name: 'Planado',
    kurzname: 'Planado',
    untertitel: 'Merge-Spiel',
    bereich: 'Spiele',
    text: 'Planeten fallen in ein Kraftfeld. Berühren sich zwei gleiche, verschmelzen sie zum nächstgrößeren.',
    punkte: [
      'Endlosmodus und 50 Level mit eigenen Regeln',
      'Vier Power-ups',
      '2D- und 3D-Ansicht',
      'Offline spielbar, 14 Sprachen'
    ],
    knopf: null,
    status: 'Derzeit im geschlossenen Test bei Google Play',
    farbe: '#f59a12',
    toene: { hell: '#4b35b8', dunkel: '#1c1258', akzent: '#ffc352', figur: '#ffb83d' },
    symbol: 'planet',
    szene: 'planado'
  },

  {
    id: 'ringnado',
    sichtbar: true,
    name: 'Ringnado',
    kurzname: 'Ringnado',
    untertitel: 'One-Tap-Arcade',
    bereich: 'Spiele',
    text: 'Ein Tipp schießt den Ball durch die Lücken drehender Neonringe. Jede Lücke macht den Schwarm größer.',
    punkte: [
      'Steuerung mit einem einzigen Tipp',
      'Tagessturm: jeden Tag für alle dieselben Ringe',
      'Power-ups und Ketten über mehrere Ringe',
      '72 Bälle, 14 Sprachen'
    ],
    knopf: null,
    status: 'Erscheint demnächst bei Google Play',
    farbe: '#0aa5dc',
    toene: { hell: '#0b82ab', dunkel: '#062d45', akzent: '#7fe6ff', figur: '#4fcdf5' },
    symbol: 'ringe',
    szene: 'ringnado'
  },

  {
    id: 'hopnado',
    sichtbar: true,
    name: 'Hopnado',
    kurzname: 'Hopnado',
    untertitel: 'Rhythmus-Spiel',
    bereich: 'Spiele',
    text: 'Ein Ball hüpft im Takt von Block zu Block. Jede Landung spielt den nächsten Ton eines Liedes.',
    punkte: [
      '28 Welten und 72 Bälle',
      '58 Lieder und 30 Klänge',
      'Power-ups wie Supersprung, Rakete und Turbo',
      'Offline spielbar, 14 Sprachen'
    ],
    knopf: null,
    status: 'Derzeit im Test bei Google Play',
    farbe: '#ff7a1a',
    toene: { hell: '#c9540f', dunkel: '#4a1906', akzent: '#ffc07a', figur: '#ff9a4d' },
    symbol: 'huepfball',
    szene: 'hopnado'
  },

  {
    id: 'gatenado',
    sichtbar: true,
    name: 'Gatenado',
    kurzname: 'Gatenado',
    untertitel: 'Gate Runner',
    bereich: 'Spiele',
    text: 'Du führst deinen Trupp durch Rechentore und machst ihn größer. Im Kampf entscheidet allein die Anzahl.',
    punkte: [
      'Tore mit Plus, Minus, Mal und Geteilt',
      'Kämpfe Gruppe gegen Gruppe, ganz ohne Waffen',
      'Verschiedene Gegnertypen und Bosse',
      'Landschaft in 3D-Perspektive'
    ],
    knopf: null,
    status: 'In Entwicklung',
    farbe: '#7cc22a',
    toene: { hell: '#54891a', dunkel: '#1b3408', akzent: '#c8f27a', figur: '#a2dd55' },
    symbol: 'tore',
    szene: 'gatenado'
  },

  {
    id: 'loksteuerung',
    sichtbar: true,
    name: 'Loksteuerung',
    kurzname: 'Loksteuerung',
    untertitel: 'Modellbahn per WLAN',
    bereich: 'Modellbahn',
    text: 'Das Smartphone als Fahrpult für Modellloks mit ESP32. QR-Code scannen, verbinden, losfahren.',
    punkte: [
      '32 Fahrstufen vorwärts und rückwärts',
      'Sanfter Halt und Vollbremsung',
      'Tacho, Strecke und Fahrzeit ohne Sensoren'
    ],
    knopf: { text: 'Auf GitHub ansehen', link: 'https://github.com/fribchol-app/Loksteuerung' },
    farbe: '#f0303c',
    toene: { hell: '#b81f2c', dunkel: '#4d0812', akzent: '#ffd9a0', figur: '#ff5d5d' },
    symbol: 'lok',
    szene: 'modellbahn',
    foto: 'img/loksteuerung.jpg',
    hinweis: 'Quelloffen unter MIT-Lizenz. Idee und Lok-Firmware stammen aus dem Projekt <a href="https://github.com/jorail/PiedPiperS">PiedPiperS</a> von jorail.'
  },

  /* ---------- Vorlage: kopieren, ausfüllen, sichtbar auf true ---------- */
  {
    id: 'neue-app',
    sichtbar: false,
    name: 'Name der neuen App',
    kurzname: 'Neue App',
    untertitel: 'Kurze Beschreibung',
    bereich: 'Apps',
    text: 'Ein bis zwei Sätze, was die App macht.',
    punkte: [
      'Erste Funktion',
      'Zweite Funktion',
      'Dritte Funktion'
    ],
    knopf: null,
    status: 'In Entwicklung',
    farbe: '#00a5c8',
    symbol: 'icon',
    icon: 'img/neue-app-icon.png',
    szene: 'handy',
    bilder: ['img/neue-app-1.jpg']
  }

];
