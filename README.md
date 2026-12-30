# Mitternachtssnack-Universe

Zwei kleine Pixelspiele rund um die Katze Mokka und die Maus Krümel, by Lizzy.

![Kartenduell: Startseite, Duell und Vitrine](kartenduell/vorschau.png)

**Hier spielen: https://lizzyandmokka.github.io/Mitternachtssnack-Universe/**

Kostenlos, ohne Anmeldung und auf Deutsch oder Englisch. Umschalten geht über die Fahne.

**Empfohlen ab 8 Jahren.** Das ist unsere eigene Einschätzung, keine offizielle Altersfreigabe. Mit etwas Hilfe beim Lesen klappt es auch früher. Es gibt keine Werbung, keinen Chat und keine Käufe mit echtem Geld. Booster (Zufallspäckchen mit Karten) kosten nur Erdnüsse, die man im Spiel verdient.

*In English: two small pixel games about Mokka the cat and Crumb the mouse. Play them for free in your browser and tap the flag for English. Recommended for ages 8 and up (our own estimate, not an official rating). No ads, no chat, no real-money purchases; card packs only cost nuts earned in the game.*

## Kartenduell

Das Hauptspiel ist ein Sammelkartenspiel: drei Teppiche, zwanzig Karten und jede Menge Tiere, Snacks und Streiche.

- Kampagnen im Garten und im Wald, jede mit mehreren Durchgängen
- Endlosnacht mit Monduhr, Nachtschätzen und Bestenliste
- Erzfeinde, die erst später aufwachen
- Booster, Glitzerkarten, eigene Decks und Kartenrückseiten
- Tauschbörse, Rätsel, Tagesaufgaben und eine Vitrine voller Pokale
- Duelle zu zweit an einem Gerät

## Mitternachtssnack

Das ursprüngliche Spiel: Mokka schleicht nachts durch die Küche, weicht Saugrobotern und Nudelhölzern aus, sammelt drei Sushi und springt in ihr Körbchen. Unterwegs füllt sich das Sammelalbum.

![Mitternachtssnack](mitternachtssnack/vorschau.png)

## Als App installieren

Auf der Website lassen sich die Spiele als App installieren und dann ohne Internet spielen:

- **Android und Computer:** auf „Als App installieren“ tippen
- **iPhone und iPad:** in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“

Spielstände liegen nur im Browser des jeweiligen Geräts und sind hier nicht gesichert. Beim Kartenduell kann man den Spielstand in den Optionen als Datei sichern und auf einem anderen Gerät wieder laden.

### Ohne Website

Oben auf „Code“ und dann „Download ZIP“ tippen, entpacken und im Ordner des Spiels die Datei `index.html` im Browser öffnen. Beim Kartenduell müssen alle Dateien im selben Ordner bleiben.

## Dateien

**Kartenduell**

- `index.html`: Seite und Aussehen
- `karten.js`: alle Karten, Regeln und Gegner
- `spiel.js`: Bedienung, Spielstand, Booster und Sprüche
- `bilder.js`: die Pixelbilder
- `wald.js`: Bilder und Texte der Waldtierchen
- `motive.js`: neuere Kartenmotive, Kartenrückseiten, Glitzerfolie und Erzfeinde
- `musik.js`: die Musik für Menüs und Duelle
- `sprache.js`: die englische Übersetzung

**Website**

- `index.html`: Startseite mit beiden Spielen
- `werkzeuge/itch.py`: baut daraus das Paket für itch.io
- `manifest.webmanifest` und `app/`: Name, Farben und Bilder der App
- `sw.js`: speichert die Spiele zum Spielen ohne Internet; neue Spieldateien dort in die Liste eintragen
