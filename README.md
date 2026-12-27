# Mitternachtssnack-Universe

Zwei kleine Spiele rund um die Katze Mokka, by Lizzy.

![Mitternachtssnack](mitternachtssnack/vorschau.png)

- **[Kartenduell](kartenduell/)**: das Hauptspiel, ein Sammelkartenspiel mit den Dingen aus dem Album
- **[Mitternachtssnack](mitternachtssnack/)**: das ursprüngliche Spiel mit Sammelalbum

## Spielen

Am einfachsten auf der Website: **https://lizzyandmokka.github.io/Mitternachtssnack-Universe/**

Dort lassen sich die Spiele auch als App installieren und dann ohne Internet spielen:

- **Android und Computer:** auf „Als App installieren“ tippen
- **iPhone und iPad:** in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“

Über die Fahne lässt sich alles zwischen Deutsch und Englisch umschalten.

### Ohne Website

Oben auf „Code“ und dann „Download ZIP“ tippen, entpacken und im Ordner des Spiels die Datei `index.html` im Browser öffnen. Es muss nichts installiert werden. Beim Kartenduell müssen alle Dateien im selben Ordner bleiben.

Spielstände liegen nur im Browser und sind hier nicht gesichert.

## Dateien im Kartenduell

- `index.html`: Seite und Aussehen
- `karten.js`: alle Karten, Regeln und Gegner
- `spiel.js`: Bedienung, Spielstand, Booster und Sprüche
- `bilder.js`: die Pixelbilder
- `wald.js`: Bilder und Texte der Waldtierchen, des zweiten Kartensets
- `motive.js`: neu gezeichnete Kartenmotive, sie ersetzen einzelne Bilder aus `bilder.js` und `wald.js`
- `musik.js`: die Musik für Menüs und Duelle
- `sprache.js`: die englische Übersetzung

## Dateien der Website

- `index.html`: Startseite mit beiden Spielen
- `manifest.webmanifest` und `app/`: Name, Farben und Bilder der App
- `sw.js`: speichert die Spiele zum Spielen ohne Internet; neue Spieldateien dort in die Liste eintragen
