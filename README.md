# Stämmeguessr

Ortsratespiel für Welt 259 von Die Stämme: Du siehst ein Stück der Karte ohne Koordinaten und zeigst auf der Weltkarte, wo es liegt. Inoffizielles Fanprojekt.

Seite: https://brisk-one.github.io/Staemmeguessr/

## Aufbau

- `index.html`, `spiel.css`: Seite und Gestaltung
- `js/core.js`: Rechenkern (Auswahl der Ausschnitte, Wertung, Link, Ergebniscode, Rangliste)
- `js/spiel.js`: Oberfläche und Spielablauf
- `js/live.js`, `live.json`: Lobby für bis zu 20 Spieler über eine Echtzeit-Datenbank, die Adresse steht in `live.json`
- `js/basis.js`: Helfer und Datenquelle
- `schrift/`: Schrift Cinzel (SIL Open Font License, Lizenztext liegt bei)
- `tests/`, `tools/`: Tests des Rechenkerns, Nachbau der Datenbank-Schnittstelle für lokale Tests, Zugriffsregeln der Datenbank

## Daten

Das Spiel ruft selbst nichts beim Spiel Die Stämme ab. Dörfer, Spieler, Stämme und Landschaft kommen aus den veröffentlichten Daten von Karte259 (`/Karte259/data/`), die unter derselben Adresse liegen. Es gibt keinen Bauschritt: Was im Repo liegt, ist die Seite.

## Tests

```
node --test tests/core.test.js
```
