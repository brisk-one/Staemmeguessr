"""Hängt an spiel.css, die Stildateien in css/ und die Skripte in index.html eine Standkennung (?v=JJJJMMTThhmm) an.

GitHub Pages lässt Browser Dateien 10 Minuten zwischenspeichern. Ohne Kennung bekommt ein Besucher nach einer
Veröffentlichung womöglich die neue Seite mit dem alten Skript, und der Start scheitert. Vor jedem Commit laufen lassen:
    python3 tools/stand.py
"""
import re, pathlib, datetime, zoneinfo
p = pathlib.Path(__file__).resolve().parent.parent / "index.html"
s = p.read_text(encoding="utf-8")
v = datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Berlin")).strftime("%Y%m%d%H%M")
s, n = re.subn(r'(href="(?:spiel|css/[a-z]+)\.css|src="js/[a-z]+\.js)(\?v=\d+)?"', lambda m: m.group(1) + "?v=" + v + '"', s)
assert n >= 5, n
p.write_text(s, encoding="utf-8")
print("Stand", v, "an", n, "Stellen")
