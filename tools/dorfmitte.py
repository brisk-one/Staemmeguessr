"""Misst die gezeichnete Fläche jedes Dorfbilds aus und gibt die Verschiebung zurück, die es genau mittig ins Feld setzt.
Aufruf: python3 tools/dorfmitte.py (braucht Playwright). Ergebnis in js/spiel.js als MITTE_Y eintragen."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

HIER = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(HIER, "..", "js", "spiel.js"), encoding="utf-8").read()
i = s.index("function ell(g, x, y, rx, ry)"); j = s.index("function dorfFarbe(")
a = s.index("classic: {") + 9; b = s.index("},\n};", a) + 1
mitte = sys.argv[1] if len(sys.argv) > 1 else "null"
SEITE = """<!doctype html><canvas id="c" width="400" height="400"></canvas><script>
const S = {dorf: "bild"}, pal = %s, W = {gitter: {}}, LAND = null;
function h2(x, y) { return 1; }
%s
const MITTE_ERSATZ = %s; if (MITTE_ERSATZ) MITTE_Y.splice(0, 6, ...MITTE_ERSATZ);
const c = 400, g = document.getElementById("c").getContext("2d"), aus = [];
[150, 600, 2000, 6000, 10000, 11800].forEach(p => {
  g.clearRect(0, 0, c, c);
  dorfZeichnen(g, 0, 0, c, "#1f3f99", {punkte: p, bonus: false, ohnePunkt: true}, pal, false);
  const d = g.getImageData(0, 0, c, c).data;
  let x0 = c, y0 = c, x1 = -1, y1 = -1;
  for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) if (d[(y * c + x) * 4 + 3] > 140) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  aus.push({mx: ((x0 + x1) / 2 - c / 2) / c, my: ((y0 + y1) / 2 - c / 2) / c, breite: (x1 - x0) / c, hoehe: (y1 - y0) / c});
});
window.ERG = aus;
</script>""" % (s[a:b], s[i:j], mitte)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page()
        await pg.set_content(SEITE); erg = await pg.evaluate("window.ERG"); await br.close()
    print(json.dumps([{k: round(v, 4) for k, v in e.items()} for e in erg]))

asyncio.run(main())
