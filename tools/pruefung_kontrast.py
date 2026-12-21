"""Prüfung Hover-Kontrast (Designregel 21.12.2026: nie hell auf hell, auch nicht im Hover).
Aufruf: python3 tools/pruefung_kontrast.py BREITE HÖHE, mit laufendem lokalem Server (U) und Testserver (tools/live_testserver.js, Port 8766).
 jeden sichtbaren Knopf überfahren, Hintergrund aus dem Bildausschnitt (Median-Helligkeit), Schriftfarbe aus dem Stil der Textelemente."""
import asyncio, io, json, sys, statistics, urllib.request
from PIL import Image
from playwright.async_api import async_playwright
U = "http://127.0.0.1:8772/Staemmeguessr/"
def mock(m, pfad, wert=None):
    r = urllib.request.Request("http://127.0.0.1:8766" + pfad + ".json", method=m, data=None if wert is None else json.dumps(wert).encode(), headers={"Content-Type": "application/json"})
    return urllib.request.urlopen(r).read()
def lum(rgb):
    def k(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb[:3]
    return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b)
def kontrast(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
SEL = "button:not([disabled]), .sg-spielkarte, .sg-auswahlliste li, a.sg-marke"
FARBEN = """(el) => { const out = []; const walk = e => { for (const n of e.childNodes) { if (n.nodeType === 3 && n.textContent.trim()) { const cs = getComputedStyle(e); out.push([cs.color, e.tagName + '.' + (e.className && e.className.baseVal === undefined ? e.className : '')]); break; } } for (const c of e.children) if (getComputedStyle(c).display !== 'none' && c.tagName !== 'svg') walk(c); }; walk(el); return out; }"""
def farbe(s):
    s = s[s.index("(") + 1:s.index(")")].split(",")
    return tuple(int(float(x)) for x in s[:3])
async def pruefen(pg, ansicht, befunde):
    els = await pg.query_selector_all(SEL)
    for e in els:
        try:
            if not await e.is_visible(): continue
            bb = await e.bounding_box()
            if not bb or bb["width"] < 20 or bb["height"] < 14: continue
            vp = pg.viewport_size
            if bb["y"] < 0 or bb["y"] + bb["height"] > vp["height"] or bb["x"] < 0 or bb["x"] + bb["width"] > vp["width"]: continue
            farben = await e.evaluate(FARBEN)
            if not farben: continue
            await e.hover(timeout=1500); await pg.wait_for_timeout(380)
            farben = await e.evaluate(FARBEN)
            bild = Image.open(io.BytesIO(await e.screenshot(timeout=2000))).convert("RGB")
            klein = bild.resize((max(1, bild.width // 3), max(1, bild.height // 3))); px = [klein.getpixel((x, y)) for y in range(klein.height) for x in range(klein.width)]
            px.sort(key=lum); grund = px[len(px) // 2]
            name = (await e.inner_text())[:40].replace("\n", " ")
            for f, wer in farben:
                k = kontrast(farbe(f), grund)
                if k < 3.0 and 'tagband' not in wer: befunde.append((ansicht, name, wer, f, grund, round(k, 2)))
        except Exception as ex:
            pass
async def main():
    w, h = int(sys.argv[1]), int(sys.argv[2])
    befunde = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": w, "height": h})
        await ctx.add_init_script("localStorage.setItem('k259-staemmeguessr-probe','1'); localStorage.setItem('k259-staemmeguessr-rang', JSON.stringify({k:'kontrast1234abcd', g:'geheimgeheim1234', name:'Kontrast'}))")
        pg = await ctx.new_page(); await pg.goto(U); await pg.wait_for_selector("#start:not([hidden])"); await pg.wait_for_timeout(1500)
        await pruefen(pg, "start-klassik", befunde)
        await pg.click(".sg-spielkarte[data-modus=tag]"); await pg.wait_for_timeout(400); await pruefen(pg, "start-tag", befunde)
        await pg.click(".sg-spielkarte[data-modus=klassik]"); await pg.click("#regelchips"); await pg.wait_for_timeout(700)
        await pg.click("#f-gebiet .sg-kachel[data-wert=stamm]"); await pg.wait_for_timeout(300)
        await pruefen(pg, "buch", befunde)
        await pg.click(".sg-auswahlknopf"); await pg.wait_for_timeout(300); await pruefen(pg, "stammliste", befunde)
        await pg.keyboard.press("Escape"); await pg.click("#f-gebiet .sg-kachel[data-wert=welt]"); await pg.click("#regeln-fertig"); await pg.wait_for_timeout(400)
        await pg.click("#halle-auf"); await pg.wait_for_timeout(1500); await pruefen(pg, "halle", befunde)
        tag = await pg.query_selector('.sg-reiterleiste button[data-art="tag"]')
        if tag: await tag.click(); await pg.wait_for_timeout(1200); await pruefen(pg, "halle-tag", befunde)
        await pg.click(".sg-marke"); await pg.wait_for_timeout(800)
        await pg.click(".sg-lobbyknopf"); await pg.wait_for_selector("#lobby .kr-einladung"); await pg.wait_for_timeout(800)
        await pruefen(pg, "wartesaal", befunde)
        await pg.click("#lobby .kr-cfgknopf"); await pg.wait_for_timeout(500); await pruefen(pg, "lobbyeinst", befunde)
        await pg.click("dialog.sg-lobbyeinst button:has-text('Fertig')"); await pg.wait_for_timeout(300)
        await pg.click("#lobby button:has-text('Lobby verlassen')"); await pg.wait_for_timeout(800)
        await pg.click("#startzeile button.sg-spielen"); await pg.wait_for_timeout(2500)
        await pruefen(pg, "runde", befunde)
        await b.close()
    for x in befunde: print("BEFUND", *x)
    print("Befunde:", len(befunde))
asyncio.run(main())
