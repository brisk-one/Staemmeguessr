/* Stämmeguessr: Oberfläche. Rechenkern js/core.js, Lobby js/live.js, Helfer und Datenquelle js/basis.js.
   Eigenes Repo seit 20.12.2026 (Dennis 04:59), vorher eine Rubrik von Karte259. Die Weltdaten kommen weiter von dort.
   Für den PC gebaut: Tipp per Mausklick auf die Weltkarte, Mausrad vergrößert, Ziehen verschiebt.
   Alle Zeichnungen sind eigene, es gibt eine Gestaltung (Kartentisch). */
(function () {
"use strict";
const K = window.StaemmeguessrCore, L = window.StaemmeguessrLive;

const MODI = {
  klassik: {name: "Klassisch", text: "Fünf Gebiete, alle Namen sichtbar.", runden: 5},
  aufdecken: {name: "Aufdecken", text: "Erst nur Dorfnamen. Jeder Hinweis kostet Punkte.", runden: 5},
  erkunden: {name: "Erkunden", text: "Sieh dich um: Der Ausschnitt lässt sich verschieben.", runden: 5},
  staemme: {name: "Stämme", text: "Nur Stammesfarben, keine Spielernamen.", runden: 5},
  wer: {name: "Wer wohnt hier?", text: "Ein Spieler ist markiert. Welcher von vieren?", runden: 10},
  tag: {name: "Tagesrunde", text: "Jeden Tag dieselben fünf Gebiete für alle.", runden: 5},
  lobby: {name: "Lobby", text: "Bis zu 20 Spieler gleichzeitig. Wer sammelt die meisten Punkte?", runden: 5},
};
const BILD = {
  klassik: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  aufdecken: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
  erkunden: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  staemme: '<path d="M12 3l7 2.5V11c0 4.5-3 8-7 10-4-2-7-5.5-7-10V5.5z"/><path d="M12 3v18M5 11h14"/>',
  wer: '<circle cx="10" cy="8" r="3.4"/><path d="M3.5 20c.6-3.6 3.2-5.6 6.5-5.6 1.2 0 2.3.3 3.2.8"/><path d="M16.5 14.2c.2-1.4 1.2-2.2 2.4-2.2 1.3 0 2.3.9 2.3 2.1 0 1.8-2.3 1.9-2.3 3.6M18.9 20.5v.1"/>',
  tag: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
  lobby: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M2.5 20c.5-3.4 2.6-5.2 5.5-5.2s5 1.8 5.5 5.2M14.5 15.2c.8-.4 1.6-.6 2.5-.6 2.3 0 4 1.5 4.5 4.4"/>',
};
const ZEITNAME = {0: "Ohne", 10: "10 s", 20: "20 s", 30: "30 s", 40: "40 s", 50: "50 s", 60: "60 s"};
const GEBIETNAME = {welt: "Ganze Welt", front: "Fronten", rand: "Weltrand", stamm: "Ein Stamm"};
const KARTENNAME = {mono: "Nur Dörfer", staemme: "Stammesfarben"};
/* Darstellung der Dörfer im Ausschnitt (Wunsch Dennis 20.12.2026 03:11): reine Ansichtssache, deshalb nicht im Link und nicht im Raum der Lobby. */
const DORFNAME = {bild: "Dorfbilder", kachel: "Kacheln"};
const STUFENNAME = {leicht: "Leicht", mittel: "Mittel", schwer: "Schwer"};
const SPIELERFARBEN = ["#f6f1df", "#1f3f99", "#f0c02a", "#b3261e", "#6a1b9a", "#1b1b1b", "#ef7d1a", "#19a39c",
                       "#e06aa8", "#7a4a1e", "#8fd3ff", "#b9b9b9"];
const STAMMFARBEN = ["#c62828", "#1e4fa8", "#e6a100", "#d81b7a", "#111111", "#6a1b9a", "#00838f", "#e65100", "#5d4037", "#455a64"];
const STAMM_REST = ["#8f7f58", "#7d8f86", "#94809c", "#7f8ea0", "#a08c6a"];
const PALETTEN = {
  classic: {gras: ["#7c9a4e", "#76944a", "#82a054"], halm: "rgba(38,66,18,.34)", gitter: "rgba(0,0,0,.15)", boden: "#c8ab72", wald: "#2f5a2a", wald2: "#3f7436", stamm: "#5e3f1a", wasser: "#5b8fb0", ufer: "#3d6a86", welle: "rgba(255,255,255,.6)", huegel: "#9a9461", huegel2: "#857f50",
            dach: "#b08a4a", ziegel: "#a8452c", holz: "#8a6230", holz2: "#5e3f1a", stein: "#c9c3b2", stein2: "#8f897a", schein: "rgba(255,232,130,.85)",
            wand: "#f3e6c4", umriss: "rgba(35,22,6,.88)", neutral: "#a4472c", barbar: "#8d9482", blass: "#b5a987", gold: "#f2c230",
            pergament: "#e8d6a6", fleck: "rgba(120,84,30,.055)", tinte: "#4a3418", gitterWelt: "rgba(74,52,24,.4)",
            schrift: "rgba(60,40,14,.78)", pin: "#b3261e", gegner: "#1f3f99", ziel: "#1b1408", hell: "#fffbe8"},
};
const PAL = () => PALETTEN.classic;
const MAX_ZOOM = 3.2, UMSEHEN = 15;

let W = null, MB = null, AG_MIN = 35, G = null, EBENEN = {}, LAND = null;
const S = {modus: "klassik", zeit: 30, gebiet: "welt", stamm: 0, karte: "mono", dorf: "bild", werStufe: "mittel", phase: "start", fenster: [], erg: [], r: 0,
           stufe: 0, sicht: null, pin: null, andere: [], hover: -1, farben: new Map(), wer: null, antwort: null,
           timer: null, ende: 0, rest: null, einladung: null, tag: null};
const AUS = {cv: null, g: null, px: 0, css: 0, dpr: 1};
const WELT = {cv: null, g: null, px: 0, css: 0, dpr: 1, z: 1, mx: 500, my: 500, zieh: null, animBis: 0, laeuft: false};
const LV = {raum: null, ich: null, n: 0, aufgeloest: 0, aufgeloestUm: 0, frist: 0, herz: null, wache: null, tabelle: null, zuletzt: {}, gesehen: {}};

/* ---------- Kleinkram ---------- */
function merken(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* Speicher gesperrt */ } }
function lesen(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
function zeige(id) {
  ["lade", "start", "lobby", "spiel", "ende", "halle"].forEach(s => { $(s).hidden = s !== id; });
  document.body.dataset.ansicht = id;                               // im Spiel blendet CSS die Kopfleiste aus (Review E5, E2)
  if (W && id !== "lade") spielerWappen();                          // Name und Rang sind überall aktuell
  window.scrollTo(0, 0);
  setTimeout(namenBald, 50); setTimeout(namenBald, 900);             // ein zweiter Durchgang, wenn Bilder und Einblendungen die Spalten verschoben haben
  if (typeof lobbyBand === "function") lobbyBand();
  if (id === "start") heldStarten(); else { heldStoppen(); regelnZu(); }
}
function knopf(text, cls, fn) { const b = el("button", "tw " + (cls || ""), text); b.type = "button"; b.addEventListener("click", fn); return b; }
function hinweis(text) { return el("p", "kr-hinweis", text); }
/* Rückfrage im Spielstil statt window.confirm: Hauptweg ist immer der sichere (weiterspielen). */
function frage(titel, text, ja, nein, zeichenJa) {
  return new Promise(fertig => {
    const d = el("dialog", "sg-dialog sg-frage"), kn = el("div", "kr-knoepfe");
    let zu = false;
    const schliessen = w => { if (zu) return; zu = true; d.close(); setTimeout(() => d.remove(), 260); fertig(w); };   // erst nach dem Ausblenden aus dem Dokument
    const bleib = knopfMit("flagge", nein, "kr-haupt", () => schliessen(false)), geh = knopfMit(zeichenJa || "haus", ja, "kr-gross", () => schliessen(true));
    kn.append(bleib, geh);
    d.append(el("h2", null, titel), el("p", null, text), kn);
    d.addEventListener("cancel", ev => { ev.preventDefault(); schliessen(false); });
    document.body.appendChild(d); d.showModal(); bleib.focus();
  });
}
function doerfer(n) { return n === 1 ? "1 Dorf" : n + " Dörfer"; }
function datumDe(tag) { const p = tag.split("-"); return p[2] + "." + p[1] + "." + p[0]; }
async function kopieren(text, ziel) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
    const t = el("textarea"); t.value = text; t.style.position = "absolute"; t.style.left = "-9999px"; document.body.appendChild(t); t.select();
    try { ok = document.execCommand("copy"); } catch (f) { ok = false; }
    t.remove();
  }
  if (ziel) ziel.textContent = ok ? "Kopiert." : "Kopieren nicht möglich. Bitte von Hand markieren.";
  return ok;
}
function h2(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; }
function stammFarbe(id) {
  if (!id) return "#cfc7ae";
  const r = W.top.indexOf(id);
  return r >= 0 && r < STAMMFARBEN.length ? STAMMFARBEN[r] : STAMM_REST[id % STAMM_REST.length];
}
function spielerFarbe(p) {
  if (!S.farben.has(p)) S.farben.set(p, S.farben.size % SPIELERFARBEN.length);
  return SPIELERFARBEN[S.farben.get(p)];
}
function effektiv() {
  if (S.modus === "tag") return {zeit: 30, gebiet: "welt", stamm: 0, karte: "mono", stufe: "mittel"};   // Tagesrunde immer mit 30 Sekunden (Dennis 21.12.2026 11:40)
  return {zeit: S.zeit, gebiet: S.gebiet, stamm: S.gebiet === "stamm" ? S.stamm : 0, karte: S.karte, stufe: S.werStufe};
}
function einstText(e) {
  return "Zeitlimit: " + ZEITNAME[e.zeit] + " · Gebiet: " + (e.gebiet === "stamm" && W.stamm.get(e.stamm) ? W.stamm.get(e.stamm).tag : GEBIETNAME[e.gebiet]) +
         (e.modus === "wer" ? " · Schwierigkeit: " + STUFENNAME[e.stufe] : " · Weltkarte: " + KARTENNAME[e.karte]);
}

/* ---------- Schmuck: Symbole, Zähler, Bewegung (Wunsch Dennis 20.12.2026 03:53) ----------
   Alle Zeichnungen sind eigene. Wer im Betriebssystem „Bewegung reduzieren“ eingestellt hat, bekommt keine Animationen. */
const RUHIG = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const ZEICHEN = {
  flagge: '<path d="M6 21V4"/><path d="M6 5h11l-2.5 3.5L17 12H6"/>',
  feder: '<path d="M20 3c-6 1-11 5-13 12l-2 6"/><path d="M20 3c0 6-4 11-11 12"/><path d="M9 9l4 1"/>',
  pokal: '<path d="M7 3h10v5a5 5 0 0 1-10 0zM7 5H3.5c0 3 1.5 4.5 4 4.8M17 5h3.5c0 3-1.5 4.5-4 4.8M12 13v4M8.5 21h7M9.5 17h5v4h-5z"/>',
  pfeil: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  krone: '<path d="M4 19h16"/><path d="M4.5 16L3 7l5 4 4-7 4 7 5-4-1.5 9z"/>',
  leute: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M2.5 20c.5-3.4 2.6-5.2 5.5-5.2s5 1.8 5.5 5.2M14.5 15.2c.8-.4 1.6-.6 2.5-.6 2.3 0 4 1.5 4.5 4.4"/>',
  haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sonne: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.9 1.9M16.8 16.8l1.9 1.9M18.7 5.3l-1.9 1.9M7.2 16.8l-1.9 1.9"/>',
  kreuz: '<path d="M6 6l12 12M18 6L6 18"/>',
  rolle: '<path d="M8 4h10a2 2 0 012 2v1H10"/><path d="M8 4a2 2 0 00-2 2v12a2 2 0 002 2h9a2 2 0 002-2V7"/><path d="M10 11h5M10 15h5"/>',
  kette: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  nochmal: '<path d="M4 12a8 8 0 0113.7-5.7L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 01-13.7 5.7L4 15.5"/><path d="M4 20v-4.5h4.5"/>',
  haus: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-6h4v6"/>',
  wegweiser: '<path d="M12 21V4"/><path d="M12 5h6l2.5 2.5L18 10h-6"/><path d="M12 12H6l-2.5 2.5L6 17h6"/>',
  stiefel: '<path d="M9 3v9l-4 3.2V19h14v-2.6c0-1.6-1-2.4-2.6-2.8L14 12.5V3z"/><path d="M5 19h14"/>',
  auge: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
  kompass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
};
const RANGZEICHEN = ["wegweiser", "stiefel", "auge", "kompass", "krone"];
const MEDFARBE = ["", "#b87333", "#b9bec6", "#e0b021"], MEDNAME = ["", "Bronze", "Silber", "Gold"];
/* 20 gut unterscheidbare Farben für die Spieler einer Lobby */
const LOBBYFARBEN = ["#b3261e", "#1f3f99", "#f0c02a", "#19a39c", "#6a1b9a", "#ef7d1a", "#2e7d32", "#e06aa8", "#7a4a1e", "#8fd3ff",
                     "#1b1b1b", "#b9b9b9", "#9acd32", "#ff7f6e", "#4b0082", "#00695c", "#c2185b", "#827717", "#5c6bc0", "#f6f1df"];
function zeichen(name, cls) {
  const s = el("span", "kr-zeichen " + (cls || ""));
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ZEICHEN[name] + "</svg>";
  return s;
}
function knopfMit(name, text, cls, fn) { const b = knopf(text, cls, fn); b.prepend(zeichen(name)); return b; }
/* Knopf mit kurzer Beschriftung für mittlere Fenster: Beschriftungen bleiben einzeilig (Designregel Dennis). */
function mitKurz(b, kurz) {
  const t = [...b.childNodes].find(n => n.nodeType === 3);
  if (!t) return b;
  const lang = el("span", "lang", t.textContent), k = el("span", "kurz", kurz);
  t.replaceWith(lang, k);
  return b;
}
function medaille(stufe) {
  const s = el("span", "kr-med");
  if (!stufe) return s;
  s.title = MEDNAME[stufe];
  s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 2h3.6l2 6.5H9.6zM16.5 2h-3.6l-2 6.5h3.5z" fill="#8e1f12" stroke="rgba(35,22,6,.7)" stroke-width=".8"/>' +
    '<circle cx="12" cy="15" r="6.6" fill="' + MEDFARBE[stufe] + '" stroke="rgba(35,22,6,.8)" stroke-width="1.2"/><circle cx="12" cy="15" r="4" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1"/></svg>';
  return s;
}
function schild(farbe, name, cls) {
  const s = el("span", "kr-schild " + (cls || "")), c = rgb(farbe), hell = (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 > 150;
  s.innerHTML = '<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M12 1.5l9 3v8.2c0 5.6-3.8 9.6-9 11.8-5.2-2.2-9-6.2-9-11.8V4.5z" fill="' + farbe +
    '" stroke="rgba(35,22,6,.85)" stroke-width="1.4"/><path d="M12 1.5l9 3v8.2c0 5.6-3.8 9.6-9 11.8z" fill="rgba(0,0,0,.13)"/>' +
    '<text x="12" y="16.4" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="10.5" fill="' + (hell ? "#2b1d06" : "#fffbe8") + '"></text></svg>';
  s.querySelector("text").textContent = (String(name || "?").trim()[0] || "?").toUpperCase();
  return s;
}
/* Stoffband als Überschrift: Mittelteil mit Goldborte und Ziernaht, gefaltete Enden dahinter (Wunsch Dennis 20.12.2026 07:23). */
function band(text) {
  const h = el("h2", "sg-band"), t = el("span", "sg-bandtext");
  t.append(el("i", "zier"), el("span", null, text), el("i", "zier rechts"));
  h.appendChild(t);
  return h;
}
/* Siegerpodest für Rangliste und Siegerehrung: drei Stufen aus Metall mit Medaille, für Platz 1 Krone, Lorbeer und Funkeln.
   eintraege: [{name, wert, farbe, platz}] in Reihenfolge der Plätze. */
function treppchenBauen(box, eintraege) {
  box.replaceChildren();
  box.classList.add("sg-podest");
  const zahl = {};
  eintraege.forEach(z => { if (z) zahl[z.platz] = (zahl[z.platz] || 0) + 1; });
  [1, 0, 2].forEach(i => {
    const z = eintraege[i], s = el("div", "stufe s" + (i + 1) + " f" + (z ? Math.min(3, z.platz) : i + 1));   // Farbe folgt dem Platz (Review J3)
    if (z) {
      const kopfz = el("div", "wer"), wappenplatz = el("div", "wappenplatz");
      wappenplatz.appendChild(schild(z.farbe, z.name, "gross"));
      if (i === 0) {
        const krone = el("span", "podestkrone");
        krone.innerHTML = '<svg viewBox="0 0 40 26" aria-hidden="true"><path d="M3 22L1 6l10 7 9-12 9 12 10-7-2 16z" fill="#f0c02a" stroke="#6b4a08" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 22h34v3H3z" fill="#d1a21a" stroke="#6b4a08" stroke-width="1.4"/><circle cx="20" cy="15" r="2.6" fill="#c8402c" stroke="#6b4a08"/><circle cx="10" cy="17" r="1.8" fill="#1f3f99" stroke="#6b4a08" stroke-width=".8"/><circle cx="30" cy="17" r="1.8" fill="#1f3f99" stroke="#6b4a08" stroke-width=".8"/><path d="M5 8l2 11" stroke="#fff6c9" stroke-width="1.2" opacity=".7"/></svg>';
        const lorbeer = el("span", "lorbeer");
        lorbeer.innerHTML = '<svg viewBox="0 0 80 70" aria-hidden="true"><g fill="#6f8f2e" stroke="#3f5418" stroke-width=".9">' +
          [0, 1, 2, 3, 4, 5].map(k => { const w = 200 - k * 24, r = 30, x = 40 + Math.cos(w * Math.PI / 180) * r, y = 36 - Math.sin(w * Math.PI / 180) * r;
            return '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="6.5" ry="2.8" transform="rotate(' + (90 - w + 35) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>' +
                   '<ellipse cx="' + (80 - x).toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="6.5" ry="2.8" transform="rotate(' + (-(90 - w + 35)) + ' ' + (80 - x).toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; }).join("") +
          '</g><path d="M30 66c4-2 7-2 10 0 3-2 6-2 10 0" fill="none" stroke="#c8402c" stroke-width="2.4" stroke-linecap="round"/></svg>';
        wappenplatz.prepend(lorbeer);
        kopfz.appendChild(krone);
        for (let f = 0; f < 4; f++) { const fu = el("i", "funke f" + f); wappenplatz.appendChild(fu); }
      }
      kopfz.append(wappenplatz, el("b", null, z.name), el("span", "wert", z.wert));
      if (zahl[z.platz] > 1) kopfz.appendChild(el("span", "geteilt", "geteilter Platz"));
      s.appendChild(kopfz);
    }
    const sockel = el("div", "sockel"), med = el("span", "podestmedaille");
    med.appendChild(el("b", null, z ? String(z.platz) : String(i + 1)));
    sockel.appendChild(med);
    s.appendChild(sockel);
    box.appendChild(s);
  });
}
/* Zahl hochzählen lassen, etwa die Punkte nach einem Tipp. */
function zaehlen(ziel, von, bis, ms, fmt) {
  fmt = fmt || K.zahl;
  if (RUHIG || !ms || von === bis) { ziel.textContent = fmt(bis); return; }
  const t0 = performance.now();
  const schritt = t => {
    const a = Math.max(0, Math.min(1, (t - t0) / ms)), w = 1 - Math.pow(1 - a, 3);
    ziel.textContent = fmt(von + (bis - von) * w);
    if (a < 1 && ziel.isConnected) requestAnimationFrame(schritt);
  };
  ziel.textContent = fmt(von); requestAnimationFrame(schritt);
  setTimeout(() => { if (ziel.isConnected) ziel.textContent = fmt(bis); }, ms + 400);      // falls der Browser im Hintergrund keine Bilder zeichnet
}
/* Die Weltkarte für eine Weile fortlaufend neu zeichnen (fallender Tipp, wachsende Linie). */
function weltAnim(ms) {
  if (RUHIG) { weltZeichnen(); return; }
  WELT.animBis = Math.max(WELT.animBis || 0, performance.now() + ms);
  if (WELT.laeuft) return;
  WELT.laeuft = true;
  const schritt = () => {
    weltZeichnen();
    if (performance.now() < WELT.animBis && !$("spiel").hidden) requestAnimationFrame(schritt);
    else { WELT.laeuft = false; weltZeichnen(); }
  };
  requestAnimationFrame(schritt);
}
function blende(text) {
  const b = $("blende");
  b.textContent = text; b.classList.remove("an");
  if (RUHIG) return;
  void b.offsetWidth; b.classList.add("an");
}

/* ---------- Ton (Review X1, Dennis 4a): leise Geräusche, im Browser erzeugt, beim ersten Besuch an, ein Schalter stellt sie ab.
   Keine Klangdateien: Fahne, Federkiel, Münzen, Fanfare und Lunte entstehen aus Schwingungen und Rauschen. ---------- */
const TON = {an: lesen("k259-staemmeguessr-ton") !== false, ctx: null, master: null};
function tonCtx() {
  if (!TON.an) return null;
  try {
    if (!TON.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      TON.ctx = new AC(); TON.master = TON.ctx.createGain(); TON.master.gain.value = 0.3; TON.master.connect(TON.ctx.destination);
    }
    if (TON.ctx.state === "suspended") TON.ctx.resume();
    return TON.ctx;
  } catch (e) { return null; }
}
function huelle(c, t0, an, ab, spitze) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(spitze, t0 + an); g.gain.exponentialRampToValueAtTime(0.0001, t0 + an + ab);
  g.connect(TON.master);
  return g;
}
function rauschen(c, dauer) {
  const n = Math.max(1, Math.floor(c.sampleRate * dauer)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const q = c.createBufferSource(); q.buffer = b; return q;
}
function klang(c, t, typ, f0, f1, an, ab, spitze, filter) {
  const o = c.createOscillator();
  o.type = typ; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + an + ab);
  let ziel = huelle(c, t, an, ab, spitze);
  if (filter) { const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = filter; lp.connect(ziel); ziel = lp; }
  o.connect(ziel); o.start(t); o.stop(t + an + ab + 0.05);
}
const TOENE = {
  fahne(c, t) {                                                     // Fahne steckt im Boden
    klang(c, t, "sine", 230, 70, 0.004, 0.16, 0.9);
    const r = rauschen(c, 0.07), f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 800; f.Q.value = 1.2;
    r.connect(f); f.connect(huelle(c, t, 0.002, 0.06, 0.45)); r.start(t);
  },
  feder(c, t) {                                                     // Federkiel kratzt
    const r = rauschen(c, 0.24), f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2600;
    const g = huelle(c, t, 0.03, 0.2, 0.32); r.connect(f); f.connect(g); r.start(t);
  },
  muenzen(c, t, n) {                                                // je tausend Punkte eine Münze
    for (let i = 0; i < n; i++) { const tt = t + i * 0.085, f = 2300 + Math.random() * 700; klang(c, tt, "triangle", f, f * 0.98, 0.002, 0.16, 0.42); klang(c, tt, "sine", f * 1.52, f * 1.5, 0.002, 0.09, 0.16); }
  },
  fanfare(c, t, stufe) {                                            // Bronze zwei, Silber drei, Gold vier Töne
    const noten = [392, 523, 659, 784].slice(0, Math.min(4, stufe + 1));
    noten.forEach((f, i) => { const lang = i === noten.length - 1; klang(c, t + i * 0.13, "sawtooth", f, f, 0.015, lang ? 0.5 : 0.12, 0.3, 2100); klang(c, t + i * 0.13, "square", f / 2, f / 2, 0.015, lang ? 0.5 : 0.12, 0.08, 900); });
  },
  falsch(c, t) { klang(c, t, "triangle", 196, 150, 0.01, 0.34, 0.5, 900); },
  tick(c, t, rest) {                                                // Uhrwerk in den letzten Sekunden: Tick und Tack im Wechsel, die letzten drei lauter
    const laut = rest <= 3 ? 0.95 : 0.6, f = rest % 2 ? 2400 : 1700;
    const r = rauschen(c, 0.03), bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = 6;
    r.connect(bp); bp.connect(huelle(c, t, 0.001, 0.028, laut)); r.start(t);
    klang(c, t, "triangle", f / 2, f / 2.2, 0.001, 0.04, laut * 0.5, 2600);
  },
  klack(c, t) {                                                     // Holz-Klacken beim Klick (Dennis 21.12.2026 01:27, 1a): kurzer Anschlag plus hohler Körper
    const r = rauschen(c, 0.04), f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1900; f.Q.value = 3.5;
    r.connect(f); f.connect(huelle(c, t, 0.001, 0.035, 0.55)); r.start(t);
    klang(c, t, "triangle", 340, 260, 0.001, 0.055, 0.35, 1600);
  },
  knall(c, t) {                                                     // die Lunte ist abgebrannt
    const r = rauschen(c, 0.5), f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 420;
    r.connect(f); f.connect(huelle(c, t, 0.005, 0.42, 1)); r.start(t); klang(c, t, "sine", 90, 40, 0.005, 0.35, 0.7);
  }
};
function ton(name, arg, verzug) { const c = tonCtx(); if (!c) return; try { TOENE[name](c, c.currentTime + (verzug || 0), arg); } catch (e) { /* ohne Ton weiter */ } }
function tonSchalter() {
  const b = el("button", "sg-ton" + (TON.an ? "" : " aus"));
  b.type = "button"; b.title = TON.an ? "Ton aus" : "Ton an"; b.setAttribute("aria-label", b.title); b.setAttribute("aria-pressed", String(TON.an));
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fill-opacity=".25"/>' +
    (TON.an ? '<path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + "</svg>";
  b.addEventListener("click", () => {
    TON.an = !TON.an; merken("k259-staemmeguessr-ton", TON.an);
    document.querySelectorAll(".sg-ton").forEach(x => x.replaceWith(tonSchalter()));
    if (TON.an) ton("muenzen", 2);
  });
  return b;
}

/* Klicks auf Knöpfe, Spielarten und Zettel klacken leise. Kein Hover-Klang (Dennis 1a). Knöpfe mit eigenem Ton (Lautsprecher) bleiben still. */
document.addEventListener("click", ev => {
  const z = ev.target.closest && ev.target.closest("button, .sg-spielkarte, a.sg-marke");
  if (!z || z.disabled || z.closest(".sg-ton")) return;
  ton("klack");
}, true);

/* ---------- Start ---------- */
const SEGS = [];
/* Regeln als bebilderte Kacheln im Regelbuch (Wunsch Dennis 20.12.2026 06:05) */
const I = "#3a2508";
/* Sanduhr mit Zahlensiegel, damit sich die Zeitlimits ohne Text unterscheiden (Review C2). */
const sanduhr = (anteil, zahl) => '<g transform="translate(-4 0)">' + sanduhrBild(anteil) + '</g><circle cx="29.5" cy="28.5" r="8.6" fill="#a8291a" stroke="#4a0d06" stroke-width="1.4"/><circle cx="29.5" cy="28.5" r="6.4" fill="none" stroke="#f3d98a" stroke-width=".8" stroke-dasharray="1.4 1.2" opacity=".8"/>' +
  '<text x="29.5" y="32" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="9.5" fill="#fff6dc">' + zahl + '</text>';
const sanduhrBild = anteil => '<path d="M12 6h16M12 34h16" stroke="' + I + '" stroke-width="2.4" stroke-linecap="round"/><path d="M14 6c0 8 5 10 5 14s-5 6-5 14h12c0-8-5-10-5-14s5-6 5-14z" fill="#f6ecc8" stroke="' + I + '" stroke-width="2" stroke-linejoin="round"/>' +
  (anteil > 0 ? '<path d="M' + (20 - 5.5 * anteil) + ' ' + (34 - 7 * anteil) + 'q' + 5.5 * anteil + ' -' + 3 * anteil + ' ' + 11 * anteil + ' 0V33H' + (20 - 5.5 * anteil) + 'z" fill="#d9a62e"/><path d="M' + (20 - 3.5 * (1 - anteil)) + ' ' + (11 + 6 * anteil) + 'h' + 7 * (1 - anteil) + 'l-3.5 5z" fill="#d9a62e"/><path d="M20 20v' + (13 - 7 * anteil) + '" stroke="#d9a62e" stroke-width="1.2"/>' : '');
const BILDCHEN = {
  zeit: {0: '<path d="M9 20c0-5 4-8 7-8 5 0 8 16 13 16 3 0 6-3 6-8s-3-8-6-8c-5 0-8 16-13 16-3 0-7-3-7-8z" fill="none" stroke="' + I + '" stroke-width="2.6"/>',
         10: sanduhr(1 / 6, 10), 20: sanduhr(2 / 6, 20), 30: sanduhr(3 / 6, 30), 40: sanduhr(4 / 6, 40), 50: sanduhr(5 / 6, 50), 60: sanduhr(1, 60)},
  gebiet: {welt: '<circle cx="20" cy="20" r="14" fill="#c9a865" stroke="' + I + '" stroke-width="2"/><g fill="#7a5426" opacity=".75"><circle cx="15" cy="15" r="1.6"/><circle cx="23" cy="13" r="1.6"/><circle cx="26" cy="21" r="1.6"/><circle cx="18" cy="24" r="1.6"/><circle cx="13" cy="21" r="1.6"/><circle cx="21" cy="29" r="1.6"/><circle cx="28" cy="28" r="1.4"/><circle cx="20" cy="18" r="1.6"/></g>',
           front: '<path d="M8 32L30 8M30 8l-6 1 5 5zM11 29l-3-3M8 26l6 6" stroke="' + I + '" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 32L10 8M10 8l6 1-5 5zM29 29l3-3M32 26l-6 6" stroke="#a8291a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
           rand: '<circle cx="20" cy="20" r="14" fill="#efdcae" stroke="' + I + '" stroke-width="2"/><circle cx="20" cy="20" r="14" fill="none" stroke="#a8291a" stroke-width="4.5" stroke-dasharray="5 3"/><circle cx="20" cy="20" r="7" fill="#c9a865" stroke="' + I + '" stroke-width="1.4"/>',
           stamm: '<path d="M20 5l12 4v9c0 8-5 13-12 17-7-4-12-9-12-17V9z" fill="#1f3f99" stroke="' + I + '" stroke-width="2" stroke-linejoin="round"/><path d="M20 5l12 4v9c0 8-5 13-12 17z" fill="rgba(0,0,0,.18)"/><path d="M15 17l5-5 5 5-5 9z" fill="#f0c02a" stroke="' + I + '" stroke-width="1.2"/>'},
  karte: {mono: '<circle cx="20" cy="20" r="14" fill="#e8d6a6" stroke="' + I + '" stroke-width="2"/><g fill="#4a3418"><circle cx="14" cy="15" r="2"/><circle cx="21" cy="12" r="1.5"/><circle cx="26" cy="18" r="2.2"/><circle cx="17" cy="22" r="2.4"/><circle cx="24" cy="26" r="1.7"/><circle cx="13" cy="26" r="1.4"/><circle cx="20" cy="30" r="1.5"/></g>',
          staemme: '<circle cx="20" cy="20" r="14" fill="#e8d6a6"/><path d="M20 20L20 6A14 14 0 0 1 33 17z" fill="#c62828"/><path d="M20 20L33 17A14 14 0 0 1 24 33.4z" fill="#1e4fa8"/><path d="M20 20L24 33.4A14 14 0 0 1 7 24z" fill="#e6a100"/><path d="M20 20L7 24A14 14 0 0 1 20 6z" fill="#00838f"/><circle cx="20" cy="20" r="14" fill="none" stroke="' + I + '" stroke-width="2"/>'},
  stufe: {leicht: 1, mittel: 2, schwer: 3},
  dorf: {bild: '<path d="M20 7l11 6v12l-11 7-11-7V13z" fill="#c9c3b2" stroke="' + I + '" stroke-width="2" stroke-linejoin="round"/><path d="M20 10.5l8 4.5v9l-8 5-8-5v-9z" fill="#c8ab72" stroke="' + I + '" stroke-width="1.2"/><g stroke="' + I + '" stroke-width="1.2"><path d="M14 19l3-3 3 3z" fill="#a8452c"/><rect x="14.6" y="19" width="4.8" height="3" fill="#f3e6c4"/><path d="M20 23l3-3 3 3z" fill="#a8452c"/><rect x="20.6" y="23" width="4.8" height="3" fill="#f3e6c4"/></g>',
         kachel: '<rect x="7" y="7" width="11" height="11" rx="2" fill="#1f3f99" stroke="' + I + '" stroke-width="1.8"/><rect x="22" y="7" width="11" height="11" rx="2" fill="#f0c02a" stroke="' + I + '" stroke-width="1.8"/><rect x="7" y="22" width="11" height="11" rx="2" fill="#f6f1df" stroke="' + I + '" stroke-width="1.8"/><rect x="22" y="22" width="11" height="11" rx="2" fill="#b3261e" stroke="' + I + '" stroke-width="1.8"/>'},
};
function stern(n) {
  let s = "";
  for (let i = 0; i < 3; i++) {
    const x = 20 + (i - 1) * 11, voll = i < n;
    s += '<path transform="translate(' + x + ' 21)" d="M0-6.5l1.9 4 4.4.5-3.3 3 .9 4.3L0 3.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5z" fill="' + (voll ? "#e0b021" : "#efdcae") + '" stroke="' + I + '" stroke-width="1.3" stroke-linejoin="round"/>';
  }
  return s;
}
function seg(id, liste, holen, setzen) {
  const box = $(id), art = id.slice(2);
  liste.forEach(([wert, text]) => {
    const b = el("button", "sg-kachel");
    b.type = "button"; b.dataset.wert = wert; b.setAttribute("aria-pressed", "false");
    const bild = art === "stufe" ? stern(BILDCHEN.stufe[wert]) : BILDCHEN[art][wert];
    b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + bild + "</svg>";
    b.appendChild(el("span", null, text));
    b.addEventListener("click", () => { setzen(wert); startAktualisieren(); });
    box.appendChild(b);
  });
  SEGS.push([box, holen]);
}
function regelnAuf() {
  const buch = $("einst");
  buch.classList.add("offen", "oeffnet"); setTimeout(() => buch.classList.remove("oeffnet"), 700);   // der Haken wartet nur beim Aufschlagen
  buch.setAttribute("aria-hidden", "false"); $("regeln-dunkel").hidden = false;
  $("regelchips").setAttribute("aria-expanded", "true"); document.body.classList.add("buch-offen");
  setTimeout(() => { const b = buch.querySelector(".sg-kachel[aria-pressed=true]:not(:disabled)") || $("regeln-schliessen"); b.focus({preventScroll: true}); }, 60);
}
function regelnZu() {
  const buch = $("einst");
  if (!buch.classList.contains("offen")) return;
  buch.classList.remove("offen"); buch.setAttribute("aria-hidden", "true"); $("regeln-dunkel").hidden = true;
  $("regelchips").setAttribute("aria-expanded", "false"); document.body.classList.remove("buch-offen");
  $("regelchips").focus({preventScroll: true});
}
/* ---------- Start: Kartentisch mit lebendiger Weltkarte und Spielkarten (Wunsch Dennis 20.12.2026 05:00) ---------- */
const T = "#3a2508";
/* Bilder der Spielarten (Design-Überarbeitung 21.12.2026): kleine Szenen mit Schatten und Licht statt Symbolen. Ohne ids,
   damit dasselbe Bild mehrfach auf der Seite stehen darf. Das Wesentliche liegt in der Mitte, weil niedrige Fenster nur einen
   schmalen Streifen zeigen. Die Klassen „ani …“ tragen die Bewegungen beim Darüberfahren. */
const kartenGrund = (hell, dunkel) => '<rect width="120" height="80" fill="' + dunkel + '"/><ellipse cx="60" cy="38" rx="70" ry="46" fill="' + hell + '"/>' +
  '<path d="M0 12h120M0 28h120M0 44h120M0 60h120M0 76h120" stroke="' + T + '" stroke-opacity=".05" stroke-width="5"/>';
const KARTENBILD = {
  klassik: kartenGrund("#f1e2b8", "#d9c18a") +
    '<ellipse cx="60" cy="69" rx="46" ry="5" fill="' + T + '" opacity=".22"/>' +
    '<g stroke="' + T + '" stroke-width="1.4" stroke-linejoin="round">' +
      '<path d="M16 24l30-7v46l-30 7z" fill="#f7ecce"/><path d="M46 17l29 7v46l-29-7z" fill="#e6d3a3"/><path d="M75 24l30-7v46l-30 7z" fill="#f3e4bd"/></g>' +
    '<path d="M46 17l29 7v46l-29-7z" fill="' + T + '" opacity=".06"/>' +
    '<path d="M18 52c8-3 12 2 19-1s9-9 16-8 10 7 17 5 12-8 20-6 9 4 13 3" fill="none" stroke="#4f86ad" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>' +
    '<g fill="#5f8a3c" stroke="#2f4a1a" stroke-width=".8"><circle cx="24" cy="33" r="3.2"/><circle cx="28.5" cy="30.5" r="3"/><circle cx="27" cy="36" r="2.6"/><circle cx="92" cy="54" r="3"/><circle cx="96" cy="51" r="2.6"/><circle cx="57" cy="34" r="2.4"/></g>' +
    '<g fill="#a89a6a" stroke="' + T + '" stroke-width=".9" stroke-linejoin="round"><path d="M62 32l4-7 4 7z"/><path d="M67 33l3.5-5.5 3.5 5.5z"/></g>' +
    '<g stroke="' + T + '" stroke-width=".8"><rect x="34" y="42" width="3.4" height="3.4" fill="#c62828"/><rect x="40" y="38" width="3" height="3" fill="#1e4fa8"/><rect x="80" y="34" width="3.4" height="3.4" fill="#e6a100"/><rect x="88" y="40" width="3" height="3" fill="#c62828"/></g>' +
    '<path class="ani route" d="M24 62c8-6 12-1 18-7s7-12 15-12 9 6 16 3 9-6 14-6" fill="none" stroke="#a8291a" stroke-width="2" stroke-dasharray="3.5 3" stroke-linecap="round"/>' +
    '<g class="ani pin"><ellipse cx="88" cy="38" rx="4.5" ry="1.6" fill="' + T + '" opacity=".35"/><path d="M88 20c-5.2 0-8.6 3.6-8.6 8.2 0 6 8.6 12.8 8.6 12.8s8.6-6.8 8.6-12.8c0-4.6-3.4-8.2-8.6-8.2z" fill="#b3261e" stroke="' + T + '" stroke-width="1.5"/><path d="M83 25c1.2-2 3-3 5-3" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="88" cy="28.2" r="2.9" fill="#f6ecc8" stroke="' + T + '" stroke-width="1"/></g>',
  aufdecken: kartenGrund("#efe0b6", "#d6bd86") +
    '<ellipse cx="60" cy="66" rx="50" ry="5" fill="' + T + '" opacity=".22"/>' +
    '<g transform="rotate(-6 30 42)"><rect x="16" y="18" width="28" height="44" rx="3" fill="#f7ecce" stroke="' + T + '" stroke-width="1.4"/>' +
      '<rect x="19" y="21" width="22" height="38" rx="1.5" fill="#9cc0d6"/><path d="M19 44c6-3 12-3 22-1v16H19z" fill="#6f9a4a"/><path d="M19 50c8-2 14-1 22 1v8H19z" fill="#5a8238"/>' +
      '<g stroke="' + T + '" stroke-width="1.1" stroke-linejoin="round"><path d="M24 44l6-6 6 6z" fill="#b3402c"/><rect x="25.5" y="44" width="9" height="7" fill="#f3e6c4"/><rect x="29" y="47" width="2.4" height="4" fill="#7a4a1e"/></g>' +
      '<circle cx="36" cy="27" r="3" fill="#f6d36a"/></g>' +
    '<g stroke="' + T + '" stroke-width="1.4"><rect x="46" y="17" width="28" height="44" rx="3" fill="#8e1f12"/><rect x="76" y="19" width="28" height="44" rx="3" fill="#8e1f12" transform="rotate(5 90 41)"/></g>' +
    '<g fill="none" stroke="#e9c25a" stroke-width=".9" opacity=".9"><rect x="49" y="20" width="22" height="38" rx="1.5"/><rect x="79" y="22" width="22" height="38" rx="1.5" transform="rotate(5 90 41)"/></g>' +
    '<g fill="#e9c25a" opacity=".22"><path d="M60 24l6 15-6 15-6-15z"/><path d="M90 26l6 15-6 15-6-15z" transform="rotate(5 90 41)"/></g>' +
    '<g font-family="Georgia,serif" font-weight="700" font-size="22" fill="#f6d36a" stroke="#4a0d06" stroke-width=".8" text-anchor="middle"><text class="ani frage" x="60" y="47">?</text><text class="ani frage f2" x="90.5" y="49" transform="rotate(5 90 41)">?</text></g>',
  erkunden: kartenGrund("#efe0b6", "#d4bb84") +
    '<g stroke="' + T + '" stroke-opacity=".22" stroke-width=".8"><path d="M20 0v80M40 0v80M80 0v80M100 0v80M0 20h120M0 60h120"/></g>' +
    '<g fill="#5f8a3c" opacity=".55"><circle cx="16" cy="18" r="3"/><circle cx="20" cy="15" r="2.6"/><circle cx="104" cy="64" r="3"/><circle cx="100" cy="66" r="2.4"/></g>' +
    '<g fill="none" stroke="' + T + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 40h17M20 34l-6 6 6 6"/><path d="M106 40H89M100 34l6 6-6 6"/></g>' +
    '<ellipse cx="62" cy="61" rx="22" ry="4" fill="' + T + '" opacity=".25"/>' +
    '<circle cx="60" cy="40" r="20" fill="#c99a3a" stroke="' + T + '" stroke-width="1.5"/><circle cx="60" cy="40" r="17.5" fill="none" stroke="#6b4a12" stroke-width="1"/>' +
    '<circle cx="60" cy="40" r="15.5" fill="#fbf1d8" stroke="' + T + '" stroke-width="1.1"/>' +
    '<g stroke="' + T + '" stroke-width="1" stroke-linecap="round"><path d="M60 25.5v3M60 51.5v3M45.5 40h3M71.5 40h3"/><path d="M49.7 29.7l1.6 1.6M70.3 50.3l-1.6-1.6M70.3 29.7l-1.6 1.6M49.7 50.3l1.6-1.6" opacity=".6"/></g>' +
    '<g class="ani nadel"><path d="M60 27l4 13-4 13-4-13z" fill="#f3e6c4" stroke="' + T + '" stroke-width="1.1" stroke-linejoin="round"/><path d="M60 27l4 13h-8z" fill="#b3261e" stroke="' + T + '" stroke-width="1.1" stroke-linejoin="round"/><circle cx="60" cy="40" r="1.8" fill="#c99a3a" stroke="' + T + '" stroke-width=".8"/></g>' +
    '<path d="M48 30a15.5 15.5 0 0 1 20-5c-7 0-14 2-20 5z" fill="#fff" opacity=".6"/>',
  staemme: kartenGrund("#f0dfb2", "#d2b77e") +
    '<path d="M0 62c20-7 40-9 60-6s40 2 60-5v29H0z" fill="#7d9c4e"/><path d="M0 68c24-4 46-3 66 0s38 1 54-3v15H0z" fill="#6a8a40"/>' +
    '<g stroke="' + T + '" stroke-width="1.6" stroke-linecap="round"><path d="M22 22v46M54 18v46M86 22v46"/></g>' +
    '<g fill="#e9c25a" stroke="' + T + '" stroke-width="1"><circle cx="22" cy="21" r="2.2"/><circle cx="54" cy="17" r="2.2"/><circle cx="86" cy="21" r="2.2"/></g>' +
    '<g stroke="' + T + '" stroke-width="1.4" stroke-linejoin="round">' +
      '<path class="ani fahne" d="M23 25h23l-5 9 5 9H23z" fill="#c62828"/><path class="ani fahne f2" d="M55 21h24l-5 9.5 5 9.5H55z" fill="#1e4fa8"/><path class="ani fahne f3" d="M87 25h23l-5 9 5 9H87z" fill="#e6a100"/></g>' +
    '<g fill="#fff3d6" stroke="' + T + '" stroke-width=".7"><path d="M29.5 30h6v2h-1v6h-4v-6h-1z"/><path d="M64 25.5l1.5 3.4 3.6.4-2.7 2.4.8 3.6-3.2-1.9-3.2 1.9.8-3.6-2.7-2.4 3.6-.4z"/></g>' +
    '<path d="M96 29.5v8M92 33.5h8" stroke="#fff3d6" stroke-width="2.4"/>' +
    '<g fill="' + T + '" opacity=".12"><path d="M23 34h23l-5 9H23z"/><path d="M55 30.5h24l-5 9.5H55z"/><path d="M87 34h23l-5 9H87z"/></g>',
  wer: kartenGrund("#f0dfb2", "#d3b880") +
    '<path d="M0 62c30-4 70-4 120 0v18H0z" fill="#7d9c4e"/><path d="M0 70c30-3 70-3 120 0v10H0z" fill="#6a8a40"/>' +
    '<g stroke="' + T + '" stroke-linejoin="round">' +
      '<path d="M18 40l20-18 20 18" fill="#a8452c" stroke-width="1.6"/><path d="M22 38v26h32V38L38 24z" fill="#f3e6c4" stroke-width="1.4"/>' +
      '<path d="M22 46h32M30 38v26M46 38v26M22 38l8 8M54 38l-8 8" stroke="#7a4a1e" stroke-width="1.6" fill="none"/>' +
      '<path d="M14 42l24-22 24 22" fill="none" stroke="#7d2a14" stroke-width="3.2" stroke-linecap="round"/><path d="M14 42l24-22 24 22" fill="none" stroke-width="1" stroke-linecap="round"/>' +
      '<rect x="34" y="52" width="8" height="12" rx="4" ry="4" fill="#7a4a1e" stroke-width="1.2"/><rect x="25" y="49" width="6" height="6" fill="#f6d36a" stroke-width="1"/><rect x="45" y="49" width="6" height="6" fill="#f6d36a" stroke-width="1"/>' +
      '<path d="M44 26v-6h5v10" fill="#8a7a6a" stroke-width="1.1"/></g>' +
    '<path d="M44 16c2-2 3-4 6-5M47 18c2-2 2-4 5-6" stroke="#9a8f80" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M74 14h30" stroke="' + T + '" stroke-width="1.8" stroke-linecap="round"/><path d="M80 14v4M98 14v4" stroke="' + T + '" stroke-width="1"/>' +
    '<g class="ani schild"><path d="M80 18l9 0M98 18l-9 0" stroke="' + T + '" stroke-width=".9"/><path d="M89 18l14 4.6v12.4c0 9.2-6 15.4-14 19-8-3.6-14-9.8-14-19V22.6z" fill="#f0c02a" stroke="' + T + '" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M89 18l14 4.6v12.4c0 9.2-6 15.4-14 19z" fill="' + T + '" opacity=".14"/><path d="M89 22l10 3.4v9.6c0 7-4.4 11.8-10 14.6" fill="none" stroke="#fff6c9" stroke-width="1" opacity=".7"/>' +
      '<text x="89" y="43" font-family="Georgia,serif" font-weight="700" font-size="19" fill="' + T + '" text-anchor="middle">?</text></g>',
  tag: '<rect width="120" height="80" fill="#f3c878"/><rect width="120" height="40" fill="#f6d68f"/><rect width="120" height="22" fill="#f8e2a8"/>' +
    '<g class="ani sonne"><circle cx="60" cy="50" r="24" fill="#fbe7a0" opacity=".55"/><circle cx="60" cy="50" r="16" fill="#f0c02a" stroke="' + T + '" stroke-width="1.5"/>' +
      '<path d="M53 42a10 10 0 0 1 9-4" stroke="#fff6c9" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<g stroke="#c98a14" stroke-width="2" stroke-linecap="round"><path d="M60 22v8M38 30l6 5M82 30l-6 5M28 46h8M92 46h-8"/></g></g>' +
    '<g fill="#fff8e4" opacity=".85"><path d="M14 22c1-4 7-5 9-2 2-3 8-2 8 2 3 0 4 4 0 4H14c-3 0-3-4 0-4z"/><path d="M90 16c1-3 5-4 7-1 2-2 6-1 6 1 2 0 3 3 0 3H90c-2 0-2-3 0-3z"/></g>' +
    '<path d="M30 30l3 2 3-2M40 26l2.4 1.6 2.4-1.6" stroke="' + T + '" stroke-width=".9" fill="none" opacity=".6"/>' +
    '<path d="M0 56c18-10 34-10 50-4s36 6 70-6v34H0z" fill="#86a654" stroke="' + T + '" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M0 66c20-6 40-6 60-1s40 3 60-3v18H0z" fill="#6a8a40"/>' +
    '<g stroke="' + T + '" stroke-width=".9" stroke-linejoin="round"><path d="M86 52l4-4 4 4v5h-8z" fill="#f3e6c4"/><path d="M85 52l5-5 5 5" fill="#a8452c"/><path d="M95 54l3-3 3 3v4h-6z" fill="#f3e6c4"/><path d="M94 54l4-4 4 4" fill="#a8452c"/></g>',
  lobby: '<rect width="120" height="80" fill="#dcc891"/><ellipse cx="60" cy="46" rx="30" ry="15" fill="#8a5a12" stroke="' + T + '" stroke-width="2"/><ellipse cx="60" cy="43" rx="30" ry="15" fill="#b98845" stroke="' + T + '" stroke-width="2"/><g stroke="' + T + '" stroke-width="1.6" stroke-linejoin="round"><path class="ani wappen w1" d="M60 8l8 2.6v7c0 5-3.4 8.4-8 10.4-4.600-2-8-5.400-8-10.400v-7z" fill="#b3261e"/><path class="ani wappen w2" d="M24 22l8 2.6v7c0 5-3.4 8.4-8 10.4-4.600-2-8-5.400-8-10.400v-7z" fill="#1f3f99"/><path class="ani wappen w3" d="M96 22l8 2.600v7c0 5-3.400 8.400-8 10.400-4.600-2-8-5.400-8-10.400v-7z" fill="#f0c02a"/><path class="ani wappen w4" d="M34 50l8 2.600v7c0 5-3.400 8.400-8 10.400-4.600-2-8-5.400-8-10.400v-7z" fill="#19a39c"/><path class="ani wappen w5" d="M86 50l8 2.600v7c0 5-3.400 8.400-8 10.400-4.600-2-8-5.400-8-10.400v-7z" fill="#6a1b9a"/></g>',
};
const MODUSFUSS = {klassik: "5 Runden", aufdecken: "5 Runden", erkunden: "5 Runden", staemme: "5 Runden", wer: "10 Fragen", tag: "Einmal am Tag", lobby: "Bis 20 Spieler"};
/* ---------- Logo (Design-Überarbeitung 21.12.2026): Wappen und Wortmarke als eigene Zeichnung ----------
   Wappen mit Mauerkrone, Kompassstern, gekreuzt Feder und Schwert und dem Schriftband „Welt 259“. Die Wortmarke ist in Gold
   geprägt (Lichtkante aus einem Lichtfilter), darunter drei dunkle Lagen als Schliff und ein weicher Schatten. Zwei Fassungen:
   zweizeilig für hohe Fenster, einzeilig für niedrige. Ein Glanz läuft einmal beim Erscheinen über die Schrift. */
let LOGO_N = 0;
function logoSvg(zwei) {
  const g = "sgl" + (++LOGO_N);
  /* Wappen: Mauerkrone, Schild mit Kompassstern, gekreuzt Feder und Schwert, Schriftband „Welt 259“. Eigene Zeichnung. */
  const wappen = (tx, ty, s) => `
  <g transform="translate(${tx} ${ty}) scale(${s})">
    <path d="M18 34 H102 V74 C102 106 84 126 60 138 C36 126 18 106 18 74 Z" transform="translate(2 7)" fill="#000" opacity=".55" filter="url(#${g}s2)"/>
    <g filter="url(#${g}w)">
      <g transform="rotate(-40 60 78)">
        <path d="M57.6 -26 L62.4 -26 L63 96 L57 96 Z" fill="url(#${g}stahl)" stroke="#2a1704" stroke-width="1.4"/>
        <path d="M60 -32 L62.4 -26 L57.6 -26 Z" fill="#e8e4da" stroke="#2a1704" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M60 -26 V94" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
        <rect x="46" y="94" width="28" height="6" rx="3" fill="url(#${g}gm)" stroke="#2a1704" stroke-width="1.3"/>
        <rect x="57.5" y="100" width="5" height="16" fill="#5a3412" stroke="#2a1704" stroke-width="1.2"/>
        <circle cx="60" cy="119" r="4.2" fill="url(#${g}gm)" stroke="#2a1704" stroke-width="1.2"/>
      </g>
      <g transform="rotate(40 60 78)">
        <path d="M60 120 L60 30" stroke="#2a1704" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M60 -30 C75 -12 77 24 66 66 L60 72 L54 66 C43 24 45 -12 60 -30 Z" fill="url(#${g}feder)" stroke="#2a1704" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M60 -26 V70" stroke="#7d6a4a" stroke-width="1.1"/>
        <path d="M60 -8 L69 -14 M60 4 L71 -2 M60 16 L72 11 M60 28 L72 24 M60 40 L71 37 M60 52 L68 50 M60 -8 L51 -14 M60 4 L49 -2 M60 16 L48 11 M60 28 L48 24 M60 40 L49 37 M60 52 L52 50" stroke="#b9a988" stroke-width=".9"/>
        <path d="M58 116 L60 126 L62 116 Z" fill="#2a1704"/>
      </g>
      <path d="M18 34 H102 V74 C102 106 84 126 60 138 C36 126 18 106 18 74 Z" fill="url(#${g}gm)" stroke="#2a1704" stroke-width="2"/>

      </g>
      <path d="M24.5 40 H95.5 V74 C95.5 101 80.5 118.5 60 129.5 C39.5 118.5 24.5 101 24.5 74 Z" fill="url(#${g}rot)" stroke="#3a0b04" stroke-width="1.4"/>
      <path d="M24.5 40 H95.5 V74 C95.5 101 80.5 118.5 60 129.5 C39.5 118.5 24.5 101 24.5 74 Z" fill="url(#${g}raute)"/>
      <path d="M24.5 40 H95.5 V74 C95.5 101 80.5 118.5 60 129.5 C39.5 118.5 24.5 101 24.5 74 Z" fill="url(#${g}licht)"/>
      <g filter="url(#${g}w)">
      <g transform="translate(60 80)">
        <path d="M0 -30 L5 -5 L30 0 L5 5 L0 30 L-5 5 L-30 0 L-5 -5 Z" fill="url(#${g}gm)" stroke="#2a1704" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M0 -30 L5 -5 L0 0 Z M30 0 L5 5 L0 0 Z M0 30 L-5 5 L0 0 Z M-30 0 L-5 -5 L0 0 Z" fill="rgba(90,50,0,.45)"/>
        <path d="M0 -17 L3 -3 L17 0 L3 3 L0 17 L-3 3 L-17 0 L-3 -3 Z" transform="rotate(45)" fill="#f6e6b0" stroke="#2a1704" stroke-width="1" stroke-linejoin="round"/>
        <circle r="4" fill="#9c2415" stroke="#2a1704" stroke-width="1.1"/>
      </g>
      <g fill="url(#${g}gm)" stroke="#2a1704" stroke-width="1.5" stroke-linejoin="round">
        <path d="M26 33 L30 20 H90 L94 33 Z"/>
        <path d="M31 20 V8 H37 V12 H42 V8 H48 V20 Z"/>
        <path d="M53 20 V3 H59 V7 H61 V3 H67 V20 Z"/>
        <path d="M72 20 V8 H78 V12 H83 V8 H89 V20 Z"/>
      </g>
      <g fill="#3a1d06"><rect x="38.5" y="14" width="3" height="5" rx="1.5"/><rect x="58.5" y="10" width="3" height="7" rx="1.5"/><rect x="78.5" y="14" width="3" height="5" rx="1.5"/></g>
      <path d="M32 27 H88" stroke="#2a1704" stroke-width="1" opacity=".6"/>
      <path d="M2 128 L16 124 L14 134 L20 146 L4 146 L9 137 Z" fill="#6e1309" stroke="#2a1704" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M118 128 L104 124 L106 134 L100 146 L116 146 L111 137 Z" fill="#6e1309" stroke="#2a1704" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M12 122 Q60 132 108 122 L108 140 Q60 150 12 140 Z" fill="url(#${g}band)" stroke="#2a1704" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M15 125.6 Q60 135.4 105 125.6 M15 136.4 Q60 146.2 105 136.4" fill="none" stroke="#f0c64e" stroke-width=".9" opacity=".75"/>
      <path id="${g}bp" d="M20 135.5 Q60 144.5 100 135.5" fill="none"/>
      <text font-family="Cinzel, Georgia, serif" font-weight="800" font-size="9.6" letter-spacing="1.4" fill="#fff1cf" text-anchor="middle"><textPath href="#${g}bp" startOffset="50%">WELT 259</textPath></text>
    </g>
  </g>`;
  const W1 = 509, W2 = 509;
  const zeile = (id, txt, x, y, len) => `<text id="${g}${id}" x="${x}" y="${y}" textLength="${len}" lengthAdjust="spacing" font-family="Cinzel, Georgia, serif" font-weight="900" font-size="100">${txt}</text>`;
  let vb, texte, gold, wap;
  if (zwei) {
    const x = 182;
    texte = [zeile("a", "STÄMME", x, 104, W1), zeile("b", "GUESSR", x, 200, W2)];
    gold = [[30, 104], [126, 200]];
    wap = wappen(0, 2, 1.36);
    vb = "-8 -8 " + (x + W1 + 18) + " 232";
  } else {
    const x = 128;
    texte = [zeile("a", "STÄMMEGUESSR", x, 96, 950)];
    gold = [[26, 96]];
    wap = wappen(0, 0, 0.84);
    vb = "-8 -10 " + (x + 950 + 18) + " 148";
  }
  const defs = `<defs>
    <linearGradient id="${g}gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c2"/><stop offset=".45" stop-color="#e8bb48"/><stop offset=".55" stop-color="#b07c18"/><stop offset="1" stop-color="#e9c25a"/></linearGradient>
    <linearGradient id="${g}rot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3301f"/><stop offset="1" stop-color="#5e0f07"/></linearGradient>
    <radialGradient id="${g}licht" cx=".32" cy=".22" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
    <pattern id="${g}raute" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H10M0 0V10" stroke="#3a0b04" stroke-width=".7" opacity=".35"/><circle cx="5" cy="5" r=".9" fill="#f0c64e" opacity=".35"/></pattern>
    <filter id="${g}s2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
    <linearGradient id="${g}band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c63a26"/><stop offset="1" stop-color="#7d180c"/></linearGradient>
    <linearGradient id="${g}stahl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d949a"/><stop offset=".5" stop-color="#f1f3f4"/><stop offset="1" stop-color="#6f767c"/></linearGradient>
    <linearGradient id="${g}feder" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7f1e2"/><stop offset=".55" stop-color="#fffdf6"/><stop offset="1" stop-color="#d9ceb5"/></linearGradient>
    ${gold.map((y, i) => `<linearGradient id="${g}t${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${y[0]}" x2="0" y2="${y[1] + 4}">
      <stop offset="0" stop-color="#fff8dc"/><stop offset=".3" stop-color="#f6da80"/><stop offset=".52" stop-color="#d8a634"/><stop offset=".545" stop-color="#8f5e0e"/>
      <stop offset=".72" stop-color="#c38c22"/><stop offset=".93" stop-color="#f3d06c"/><stop offset="1" stop-color="#fff0b6"/></linearGradient>`).join("")}
    <linearGradient id="${g}glanzv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fffbe8" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="${g}p" x="-4%" y="-12%" width="108%" height="124%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="b"/>
      <feSpecularLighting in="b" surfaceScale="5" specularConstant="1.05" specularExponent="20" lighting-color="#fff6d2" result="s"><feDistantLight azimuth="235" elevation="46"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3=".8"/>
    </filter>
    <filter id="${g}w" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="b"/>
      <feSpecularLighting in="b" surfaceScale="3" specularConstant=".8" specularExponent="16" lighting-color="#fff6d2" result="s"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3=".55"/>
    </filter>
    <filter id="${g}s" x="-10%" y="-20%" width="120%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
    ${texte.join("")}
    <clipPath id="${g}c">${texte.map((t, i) => `<use href="#${g}${"ab"[i]}"/>`).join("")}</clipPath>
  </defs>`;
  const lagen = texte.map((t, i) => {
    const r = `#${g}${"ab"[i]}`;
    return `<use href="${r}" fill="#000" opacity=".55" transform="translate(2 12)" filter="url(#${g}s)"/>
      <use href="${r}" fill="#1e1003" transform="translate(0 6)"/><use href="${r}" fill="#3a2207" transform="translate(0 4)"/><use href="${r}" fill="#5e3a0c" transform="translate(0 2)"/>
      <use href="${r}" fill="url(#${g}t${i})" stroke="#3a2004" stroke-width="1.6" paint-order="stroke" filter="url(#${g}p)"/>`;
  }).join("");
  return `<svg class="sg-logo-svg${zwei ? " zwei" : ""}" viewBox="${vb}" role="img" aria-label="Stämmeguessr">${defs}${wap}${lagen}
    <g clip-path="url(#${g}c)" class="glanzbahn"><rect class="glanz" x="-240" y="-20" width="120" height="260" fill="url(#${g}glanzv)" transform="skewX(-18)"/></g></svg>`;
}
/* Das Logo nimmt sich die Höhe, die neben Untertitel, Spielen-Knopf und Settings-Karte frei bleibt: zweizeilig, wo es dadurch
   deutlich größer wird, sonst einzeilig in voller Spaltenbreite. So rutscht nie etwas in die Spielarten darunter. */
function logoEinpassen() {
  const h = $("logo"), b = document.querySelector(".sg-buehne"), t = document.querySelector(".sg-titel");
  if (!h || !b || !t) return;
  if ($("start").hidden || innerWidth < 900 || innerHeight < 540) { h.classList.remove("eins", "zwei"); h.style.removeProperty("--lb"); return; }
  const sicht = [...h.querySelectorAll("svg")].find(x => getComputedStyle(x).display !== "none");
  if (!sicht) return;
  const rest = t.scrollHeight - parseFloat(getComputedStyle(sicht).height), frei = b.clientHeight - rest - 18, breit = t.clientWidth;   // etwas Luft, auch für aufspringende Angebote
  const zweiB = Math.min(breit, frei * 3.06, 960), einsB = Math.min(breit, frei * 7.4, 1060);
  const zwei = zweiB >= 300 && zweiB / 3.06 >= 1.75 * einsB / 7.4;
  h.classList.toggle("zwei", zwei); h.classList.toggle("eins", !zwei);
  h.style.setProperty("--lb", Math.max(150, Math.floor(zwei ? zweiB : einsB)) + "px");
}
addEventListener("resize", () => { clearTimeout(logoEinpassen.t); logoEinpassen.t = setTimeout(logoEinpassen, 140); });
if (document.fonts) document.fonts.ready.then(() => logoEinpassen());
if (window.ResizeObserver) {                                         // ändert sich der Block darunter (Schrift geladen, Angebot weg, Hinweis dazu), passt das Logo nach
  const ro = new ResizeObserver(() => { cancelAnimationFrame(logoEinpassen.r); logoEinpassen.r = requestAnimationFrame(logoEinpassen); });
  [".sg-startblock", ".sg-buehne", ".sg-unter"].forEach(q => { const e = document.querySelector(q); if (e) ro.observe(e); });
}
const HELD = {g: null, n: 0, lauf: false, szene: null, naechste: 0};
/* Die Weltkarte auf dem Tisch: Stammesfarben, darauf spielt sich eine Probe-Runde nach der anderen ab. Weniger, dafür
   größere Szenen: Die Kamera fährt auf Tipp und Ziel, die Fahne fällt, die Linie wächst, die Punkte steigen golden auf (Review B2). */
function heldTipp(jetzt, alt) {
  const r = W.rows[Math.floor(Math.random() * W.rows.length)], zx = ((r[0] / 1000) | 0), zy = r[0] % 1000;
  const w = Math.random() * Math.PI * 2, d = 8 + Math.pow(Math.random(), 1.4) * 90;
  const px = Math.max(MB.x0 + 30, Math.min(MB.x0 + MB.seite - 30, zx + Math.cos(w) * d)), py = Math.max(MB.y0 + 30, Math.min(MB.y0 + MB.seite - 30, zy + Math.sin(w) * d));
  return {t0: jetzt - (alt || 0), zx, zy, px, py, p: K.punkte(Math.hypot(px - zx, py - zy), W.D)};
}
const HELD_DAUER = 5.8, glatt = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
/* Grund der Tischkarte (Design-Überarbeitung 21.12.2026): Pergament mit den Stammesflächen als blasse Lasur, darauf jedes Dorf
   als feiner Tintenpunkt in Stammesfarbe, Kontinentnetz mit Beschriftung, eine Windrose mit Kompasslinien wie auf alten
   Seekarten, Kaffeeränder und gealterte Ränder. Wird einmal gezeichnet, danach kopiert die Kamera nur noch daraus. */
function heldGrund(n) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const h = c.getContext("2d"), pal = PAL(), f = n / MB.seite, lw = Math.max(1, n / 900);
  h.imageSmoothingEnabled = true; h.imageSmoothingQuality = "high";
  h.drawImage(ebene("staemme"), 0, 0, n, n);
  h.fillStyle = "rgba(240,224,180,.34)"; h.fillRect(0, 0, n, n);                  // Stammesflächen als Lasur
  /* Kompasslinien und Windrose oben links, wo die Welt Platz lässt */
  const rx = n * 0.125, ry = n * 0.125, rr = n * 0.075;
  heldRose(h, rx, ry, rr, lw, n);
  /* jedes Dorf ein Tintenpunkt, nach Farbe gebündelt */
  const d = Math.max(1.15, f * 0.86), farben = new Map();
  for (let i = 0; i < W.rows.length; i++) {
    const r = W.rows[i], x = ((r[0] / 1000) | 0) - MB.x0, y = r[0] % 1000 - MB.y0, sp = r[1] >= 0 ? W.spieler[r[1]] : null;
    const hex = sp ? stammFarbe(sp[2]) : pal.barbar;
    let liste = farben.get(hex); if (!liste) { liste = []; farben.set(hex, liste); }
    liste.push((x + 0.5) * f - d / 2, (y + 0.5) * f - d / 2);
  }
  h.globalAlpha = 0.6;                                                             // die Punkte geben Körnung, nicht Rauschen
  farben.forEach((liste, hex) => {
    const k = rgb(hex); h.fillStyle = "rgb(" + Math.round(k[0] * 0.72) + "," + Math.round(k[1] * 0.72) + "," + Math.round(k[2] * 0.72) + ")";
    for (let i = 0; i < liste.length; i += 2) h.fillRect(liste[i], liste[i + 1], d, d);
  });
  h.globalAlpha = 1;
  /* Kontinentnetz mit Nummern */
  h.strokeStyle = "rgba(58,37,8,.34)"; h.lineWidth = lw; h.beginPath();
  for (let k = 0; k <= 1000; k += 100) { const a = (k - MB.x0) * f, b = (k - MB.y0) * f; h.moveTo(a, 0); h.lineTo(a, n); h.moveTo(0, b); h.lineTo(n, b); }
  h.stroke();
  h.font = "italic 700 " + Math.max(9, Math.round(n * 0.0165)) + "px Georgia, serif"; h.textBaseline = "top"; h.fillStyle = "rgba(58,37,8,.6)";
  for (let ky = 0; ky < 10; ky++) for (let kx = 0; kx < 10; kx++) {
    const a = (kx * 100 - MB.x0) * f, b = (ky * 100 - MB.y0) * f;
    if (a >= 0 && b >= 0 && a < n - 30 && b < n - 20 && Math.hypot(a - rx, b - ry) > rr * 1.4) h.fillText("K" + ky + kx, a + lw * 4, b + lw * 3);
  }
  /* Kaffeerand und gealterte Ränder */
  h.strokeStyle = "rgba(110,66,18,.12)"; h.lineWidth = n * 0.006;
  h.beginPath(); h.arc(n * 0.83, n * 0.8, n * 0.068, 0.3, 5.9); h.stroke();
  h.lineWidth = n * 0.002; h.beginPath(); h.arc(n * 0.835, n * 0.795, n * 0.061, 1.2, 5.4); h.stroke();
  const k = h.createRadialGradient(0, 0, 0, 0, 0, n * 0.9);                            // Kerzenlicht von oben links, Schatten nach unten rechts
  k.addColorStop(0, "rgba(255,214,140,.22)"); k.addColorStop(0.55, "rgba(255,214,140,0)"); k.addColorStop(1, "rgba(40,20,0,.16)");
  h.fillStyle = k; h.fillRect(0, 0, n, n);
  const v = h.createRadialGradient(n / 2, n * 0.46, n * 0.3, n / 2, n / 2, n * 0.76);
  v.addColorStop(0, "rgba(90,55,15,0)"); v.addColorStop(0.7, "rgba(90,55,15,.12)"); v.addColorStop(1, "rgba(70,40,10,.42)");
  h.fillStyle = v; h.fillRect(0, 0, n, n);
  return c;
}
/* Windrose: 32 Kompasslinien über die Karte, Ring mit Teilung, Stern mit hell und dunkel geteilten Spitzen, Nordspitze rot. */
function heldRose(h, cx, cy, r, lw, n) {
  h.save(); h.translate(cx, cy);
  const linien = ["rgba(58,37,8,.2)", "rgba(46,90,40,.17)", "rgba(168,41,26,.17)", "rgba(46,90,40,.17)"];
  for (let i = 0; i < 32; i++) {
    const w = i * Math.PI / 16;
    h.strokeStyle = linien[i % 4]; h.lineWidth = lw * (i % 4 ? 0.7 : 1.1);
    h.beginPath(); h.moveTo(Math.cos(w) * r, Math.sin(w) * r); h.lineTo(Math.cos(w) * n * 1.6, Math.sin(w) * n * 1.6); h.stroke();
  }
  h.fillStyle = "rgba(247,236,205,.92)"; h.beginPath(); h.arc(0, 0, r * 1.04, 0, Math.PI * 2); h.fill();
  h.strokeStyle = "rgba(58,37,8,.8)"; h.lineWidth = lw * 1.3; h.beginPath(); h.arc(0, 0, r, 0, Math.PI * 2); h.stroke();
  h.lineWidth = lw * 0.7; h.beginPath(); h.arc(0, 0, r * 0.84, 0, Math.PI * 2); h.stroke();
  for (let i = 0; i < 32; i++) {
    const w = i * Math.PI / 16, a = r * 0.84, b = r * (i % 4 ? 0.92 : 1);
    h.beginPath(); h.moveTo(Math.cos(w) * a, Math.sin(w) * a); h.lineTo(Math.cos(w) * b, Math.sin(w) * b); h.stroke();
  }
  const spitze = (w, lang, breit, rot) => {
    const tx = Math.cos(w) * lang, ty = Math.sin(w) * lang, lx = Math.cos(w - Math.PI / 2) * breit, ly = Math.sin(w - Math.PI / 2) * breit;
    h.fillStyle = rot ? "#8e1f12" : "#3a2508"; h.beginPath(); h.moveTo(0, 0); h.lineTo(tx, ty); h.lineTo(lx, ly); h.closePath(); h.fill();
    h.fillStyle = rot ? "#d0503a" : "#f6ead0"; h.beginPath(); h.moveTo(0, 0); h.lineTo(tx, ty); h.lineTo(-lx, -ly); h.closePath(); h.fill();
    h.strokeStyle = "rgba(43,29,6,.85)"; h.lineWidth = lw * 0.8; h.beginPath(); h.moveTo(lx, ly); h.lineTo(tx, ty); h.lineTo(-lx, -ly); h.stroke();
  };
  for (let i = 0; i < 8; i++) if (i % 2) spitze(i * Math.PI / 4 - Math.PI / 2, r * 0.6, r * 0.11, false);
  for (let i = 0; i < 8; i++) if (!(i % 2)) spitze(i * Math.PI / 4 - Math.PI / 2, r * 0.95, r * 0.15, i === 0);
  h.fillStyle = "#c9971f"; h.strokeStyle = "rgba(43,29,6,.9)"; h.lineWidth = lw; h.beginPath(); h.arc(0, 0, r * 0.07, 0, Math.PI * 2); h.fill(); h.stroke();
  h.fillStyle = "#3a2508"; h.font = "700 " + Math.round(r * 0.3) + "px Georgia, serif"; h.textAlign = "center"; h.textBaseline = "bottom";
  h.fillText("N", 0, -r * 1.06);
  h.restore();
}
function heldZeichnen() {
  if (!HELD.lauf || !W) return;
  const g = HELD.g, n = HELD.n, pal = PAL(), jetzt = performance.now(), ppf = 1040 / MB.seite, X = x => (x - MB.x0) * ppf, Y = y => (y - MB.y0) * ppf;
  const gn = Math.min(1560, Math.round(n * 1.5));                                     // etwas feiner als die Leinwand, damit die Kamerafahrt scharf bleibt
  if (!HELD.grund || HELD.grund.width !== gn) HELD.grund = heldGrund(gn);            // Grund einmal zeichnen, danach nur kopieren
  if (document.body.classList.contains("buch-offen") || document.hidden || !HELD.g.canvas.offsetParent) { requestAnimationFrame(heldZeichnen); return; }   // verdeckt oder ausgeblendet (Brett statt Karte): nichts zeichnen
  if (!HELD.szene && jetzt >= HELD.naechste) HELD.szene = RUHIG ? heldTipp(jetzt, 3400) : heldTipp(jetzt);
  const e = HELD.szene, a = e ? (jetzt - e.t0) / 1000 : 0;
  /* Kamera: fährt auf die Szene und wieder zurück */
  const q = e && !RUHIG ? glatt((a - 0.15) / 0.9) - glatt((a - (HELD_DAUER - 1.1)) / 0.9) : 0, z = 1 + 0.45 * q;
  const mx = e ? (X(e.zx) + X(e.px)) / 2 : 520, my = e ? (Y(e.zy) + Y(e.py)) / 2 : 520, sicht = 1040 / z;
  const L = Math.max(0, Math.min(1040 - sicht, 520 + (mx - 520) * q - sicht / 2)), T = Math.max(0, Math.min(1040 - sicht, 520 + (my - 520) * q - sicht / 2));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(HELD.grund, L * gn / 1040, T * gn / 1040, sicht * gn / 1040, sicht * gn / 1040, 0, 0, n, n);
  const sk = n / 1040 * z;
  g.setTransform(sk, 0, 0, sk, -L * sk, -T * sk);
  if (e) {
    const zx = X(e.zx), zy = Y(e.zy), px = X(e.px), py = Y(e.py), aus = a > HELD_DAUER - 0.7 ? Math.max(0, (HELD_DAUER - a) / 0.7) : 1;
    g.globalAlpha = aus;
    const b = 18 * Math.min(1, a / 0.3);                                             // das gesuchte Gebiet
    g.lineWidth = 5; g.strokeStyle = pal.hell; g.strokeRect(zx - b / 2, zy - b / 2, b, b);
    g.lineWidth = 2.6; g.strokeStyle = pal.ziel; g.strokeRect(zx - b / 2, zy - b / 2, b, b);
    if (a > 1.6) {                                                                   // Linie vom Tipp zum Ziel
      const w = 1 - Math.pow(1 - Math.min(1, (a - 1.6) / 0.7), 3);
      g.setLineDash([9, 7]); g.lineWidth = 3.4; g.strokeStyle = pal.pin;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + (zx - px) * w, py + (zy - py) * w); g.stroke(); g.setLineDash([]);
    }
    if (a > 2.1) zielFahne(g, zx, zy - b / 2, 1, 1.5 * Math.min(1, (a - 2.1) / 0.3));
    if (a > 0.9) {                                                                   // der Tipp fällt, doppelt so groß wie früher
      const f = Math.min(1, (a - 0.9) / 0.28);
      pinZeichnen(g, px, py - (1 - f * f) * 70, pal.pin, pal, 4.2);
      if (f >= 1 && a < 1.6) { const r = (a - 1.18) / 0.42; g.globalAlpha = aus * Math.max(0, 1 - r); g.lineWidth = 2.5; g.strokeStyle = pal.pin; ell(g, px, py, 6 + r * 26, (6 + r * 26) * 0.6); g.stroke(); g.globalAlpha = aus; }
    }
    if (a > 2.4) {                                                                   // Punktzahl steigt golden auf
      const r = Math.min(1, (a - 2.4) / 1.4), text = "+" + K.zahl(e.p), gr = Math.round(40 * (0.75 + 0.25 * glatt(r * 3))), tx = Math.max(L + 70 / z, Math.min(L + sicht - 70 / z, zx));
      g.font = "900 " + gr + "px Cinzel, Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "rgba(43,29,6,.9)"; g.strokeText(text, tx, zy - 38 - r * 18);
      const gold = g.createLinearGradient(0, zy - 60 - r * 18, 0, zy - 20 - r * 18); gold.addColorStop(0, "#fff6c9"); gold.addColorStop(0.5, "#f0c02a"); gold.addColorStop(1, "#b8892a");
      g.fillStyle = gold; g.fillText(text, tx, zy - 38 - r * 18);
    }
    g.globalAlpha = 1;
    if (a > HELD_DAUER) { HELD.szene = null; HELD.naechste = jetzt + 600; }
  }
  if (!RUHIG) requestAnimationFrame(heldZeichnen); else HELD.lauf = false;
}
function heldStarten() {
  if (HELD.lauf || !W) return;
  const cv = $("cv-held");
  const soll = Math.min(1040, Math.round(cv.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1)) || 1040);
  if (cv.width !== soll) cv.width = cv.height = soll;                             // so fein wie nötig, nicht feiner
  HELD.g = cv.getContext("2d"); HELD.n = cv.width; HELD.lauf = true;
  requestAnimationFrame(heldZeichnen);
}
function heldStoppen() { HELD.lauf = false; }
function bestwert(modus) { return (lesen("k259-staemmeguessr-best") || {})[modus] || 0; }
function startBauen() {
  const box = $("modi");
  $("logo").innerHTML = logoSvg(true) + logoSvg(false);              // zweizeilig oder einzeilig, je nach Fensterhöhe (CSS)
  Object.keys(MODI).filter(id => id !== "lobby").forEach(id => {      // die Lobby ist keine Spielart mehr, sie eröffnet man am Aushang (Dennis 21.12.2026 01:27 und 01:39)
    const b = el("button", "sg-spielkarte"), bild = el("span", "bild"), fuss = el("span", "fuss");
    b.type = "button"; b.setAttribute("role", "radio"); b.dataset.modus = id;
    bild.innerHTML = '<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + KARTENBILD[id] + "</svg>";
    fuss.append(el("span", null, MODUSFUSS[id]), el("em"));
    b.append(bild, el("b", null, MODI[id].name), el("span", "text", MODI[id].text), fuss, el("span", "greif"));   // hält den Hover, wenn die Karte sich hebt
    if (id === "tag") { b.classList.add("besonders"); b.appendChild(el("span", "tagband", "Täglich neu")); }   // eigene Spielart, abgesetzt von den anderen (Dennis 21.12.2026 11:40)
    b.addEventListener("click", () => { S.modus = id; startAktualisieren(); });
    box.appendChild(b);
  });
  seg("f-zeit", K.ZEITEN.map(z => [z, ZEITNAME[z]]), () => S.zeit, v => { S.zeit = v; });
  seg("f-gebiet", K.GEBIETE.map(g => [g, GEBIETNAME[g]]), () => S.gebiet, v => { S.gebiet = v; });
  const sel = el("select"); sel.id = "stammwahl"; sel.setAttribute("aria-label", "Stamm");
  sel.appendChild(new Option("Stamm wählen", "0"));
  W.top.slice(0, 40).forEach(id => { const s = W.stamm.get(id); sel.appendChild(new Option(s.tag + " (" + doerfer(s.doerfer) + ")", String(id))); });
  sel.addEventListener("change", () => { S.stamm = +sel.value; startAktualisieren(); });
  sel.classList.add("verborgen");                                    // trägt nur noch den Wert, sichtbar ist die Auswahl im Buch-Stil
  $("f-gebiet").append(sel, stammAuswahl(sel));
  seg("f-karte", K.KARTEN.map(k => [k, KARTENNAME[k]]), () => S.karte, v => { S.karte = v; });
  seg("f-stufe", K.WER_STUFEN.map(k => [k, STUFENNAME[k]]), () => S.werStufe, v => { S.werStufe = v; });
  seg("f-dorf", Object.keys(DORFNAME).map(k => [k, DORFNAME[k]]), () => S.dorf, v => { S.dorf = v; });
  $("fuss").textContent = K.zahl(W.rows.length) + " Dörfer, " + K.zahl(W.spieler.filter(s => s && s[3] > 0).length) + " Spieler und " + K.zahl(W.stamm.size) +
    " Stämme liegen auf dieser Karte. Stämmeguessr ist ein inoffizielles Fanprojekt zu Die Stämme.";
  $("regeln-auf").addEventListener("click", () => $("regeln").showModal());
  document.querySelector(".sg-marke").addEventListener("click", ev => { if (imSpiel() || LV.raum) { ev.preventDefault(); aufgeben(); } });
  $("halle-auf").addEventListener("click", () => halleZeigen());
  $("spieler").addEventListener("click", () => spielerFenster());
  $("spieler").after(tonSchalter());
  $("tagsiegel").addEventListener("click", () => {
    const alt = lesen("k259-staemmeguessr-tag");
    if (alt && alt.tag === K.tagBerlin() && L.verfuegbar()) halleZeigen("tag"); else { S.modus = "tag"; startAktualisieren(); }
  });
  setInterval(() => { if (!$("start").hidden) tagSiegel(); }, 60000);
  document.querySelectorAll(".sg-reiterleiste button").forEach(t => t.addEventListener("click", () => { HALLE.art = t.dataset.art; HALLE.seite = 0; HALLE.vergleich = null; halleLaden(); }));
  $("halle-zurueck").addEventListener("click", () => { HALLE.seite--; halleListe(true); });
  $("halle-vor").addEventListener("click", () => { HALLE.seite++; halleListe(true); });
  $("regelchips").addEventListener("click", regelnAuf);
  [$("regeln-schliessen"), $("regeln-fertig"), $("regeln-dunkel")].forEach(x => x.addEventListener("click", regelnZu));
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") regelnZu(); });
  $("regeln-zu").addEventListener("click", () => $("regeln").close());
  $("regeln-probe").addEventListener("click", probeBeginnen);
}
/* Stamm-Auswahl im Stil des Settings-Buchs statt der Liste des Browsers (Dennis 21.12.2026 11:40):
   Knopf mit Stammesfarbe, Kürzel und Dörferzahl, darunter eine Pergamentliste. Bedienbar mit Maus und Tastatur. */
const STAMMWAHL = {box: null, knopf: null, liste: null, sel: null, zeigen: () => {}};
function stammAuswahl(sel) {
  const box = el("div", "sg-auswahl"), kn = el("button", "sg-auswahlknopf"), liste = el("ul", "sg-auswahlliste");
  kn.type = "button"; kn.setAttribute("aria-haspopup", "listbox"); kn.setAttribute("aria-expanded", "false");
  liste.setAttribute("role", "listbox"); liste.setAttribute("aria-label", "Stamm"); liste.tabIndex = -1; liste.hidden = true;
  const zeile = (id, mitPfeil) => {
    const s = W.stamm.get(id), f = el("span", "farbe"), t = el("span", "txt");
    f.style.background = stammFarbe(id);
    t.append(el("b", null, s.tag), el("small", null, doerfer(s.doerfer)));
    return mitPfeil ? [f, t, el("i", "pfeil")] : [f, t];
  };
  const ids = [...sel.options].map(o => +o.value).filter(Boolean);
  ids.forEach(id => {
    const li = el("li"); li.setAttribute("role", "option"); li.dataset.wert = id; li.tabIndex = -1;
    li.append(...zeile(id));
    li.addEventListener("click", () => waehlen(id));
    liste.appendChild(li);
  });
  const offen = () => !liste.hidden;
  const schliessen = (fokus) => { if (!offen()) return; liste.hidden = true; kn.setAttribute("aria-expanded", "false"); box.classList.remove("auf"); if (fokus) kn.focus(); };
  const oeffnen = () => {
    const r = kn.getBoundingClientRect(), unten = innerHeight - r.bottom - 12, oben = r.top - 12, h = Math.min(320, Math.max(unten, oben));
    Object.assign(liste.style, {left: r.left + "px", width: r.width + "px", maxHeight: h + "px", top: (unten >= Math.min(220, oben) ? r.bottom + 4 : r.top - 4 - Math.min(h, liste.scrollHeight || h)) + "px"});
    liste.hidden = false; kn.setAttribute("aria-expanded", "true"); box.classList.add("auf");
    const akt = liste.querySelector('[aria-selected="true"]') || liste.firstChild;
    if (akt) { akt.focus({preventScroll: true}); akt.scrollIntoView({block: "nearest"}); }
  };
  const waehlen = id => { sel.value = String(id); sel.dispatchEvent(new Event("change")); schliessen(true); };
  kn.addEventListener("click", () => offen() ? schliessen(false) : oeffnen());
  kn.addEventListener("keydown", ev => { if (["ArrowDown", "ArrowUp"].includes(ev.key)) { ev.preventDefault(); oeffnen(); } });
  liste.addEventListener("keydown", ev => {
    const alle = [...liste.children], i = alle.indexOf(document.activeElement);
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); const n = alle[Math.max(0, Math.min(alle.length - 1, i + (ev.key === "ArrowDown" ? 1 : -1)))]; if (n) n.focus(); }
    else if (ev.key === "Home" || ev.key === "End") { ev.preventDefault(); alle[ev.key === "Home" ? 0 : alle.length - 1].focus(); }
    else if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); if (i >= 0) waehlen(+alle[i].dataset.wert); }
    else if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); schliessen(true); }
    else if (ev.key === "Tab") schliessen(false);
  });
  document.addEventListener("pointerdown", ev => { if (offen() && !box.contains(ev.target) && !liste.contains(ev.target)) schliessen(false); }, true);
  window.addEventListener("resize", () => schliessen(false));
  box.append(kn);
  document.body.appendChild(liste);                                   // über dem Buch, damit nichts die Liste abschneidet
  STAMMWAHL.zeigen = an => {
    box.hidden = !an; if (!an) schliessen(false);
    const id = +sel.value;
    kn.replaceChildren(...(id && W.stamm.get(id) ? zeile(id, true) : [el("span", "farbe leer"), el("span", "txt platzhalter", "Stamm wählen"), el("i", "pfeil")]));
    [...liste.children].forEach(li => li.setAttribute("aria-selected", String(+li.dataset.wert === id)));
  };
  Object.assign(STAMMWAHL, {box, knopf: kn, liste, sel});
  return box;
}
function startAktualisieren() {
  merken("k259-staemmeguessr-einst", {modus: S.modus, zeit: S.zeit, gebiet: S.gebiet, stamm: S.stamm, karte: S.karte, dorf: S.dorf, stufe: S.werStufe});
  document.querySelectorAll(".sg-spielkarte").forEach(b => {
    b.setAttribute("aria-checked", String(b.dataset.modus === S.modus));
    const best = bestwert(b.dataset.modus), em = b.querySelector(".fuss em"), mod = b.dataset.modus;
    em.replaceChildren();                                           // Bestwert als Medaille auf der Karte (Review B5)
    if (best && mod !== "lobby") { em.append(medaille(K.medaille(best, mod === "wer" ? 10 : MODI[mod].runden * K.MAX_PUNKTE)), mod === "wer" ? best + " richtig" : K.zahl(best)); em.title = "Dein Bestwert"; }
  });
  const fest = S.modus === "tag", e = effektiv();
  SEGS.forEach(([box, holen]) => box.querySelectorAll("button").forEach(b => {
    if (box.id === "f-stufe") { $("r-stufe").hidden = S.modus !== "wer"; b.setAttribute("aria-pressed", String(S.werStufe === b.dataset.wert)); b.disabled = false; return; }
    if (box.id === "f-dorf") { b.setAttribute("aria-pressed", String(S.dorf === b.dataset.wert)); b.disabled = false; return; }
    const wert = box.id === "f-zeit" ? e.zeit : box.id === "f-gebiet" ? e.gebiet : e.karte;
    b.setAttribute("aria-pressed", String(String(wert) === b.dataset.wert));
    b.disabled = fest || (box.id === "f-karte" && S.modus === "wer") || (box.id === "f-zeit" && S.modus === "lobby" && b.dataset.wert === "0");
  }));
  const sel = $("stammwahl");
  sel.hidden = fest || S.gebiet !== "stamm"; sel.value = String(S.stamm || 0);
  STAMMWAHL.zeigen(!sel.hidden);
  /* Regelbuch: für welche Spielart, was hier nicht geht, und die Plaketten unter dem Spielen-Knopf */
  $("regel-fuer").textContent = "Für die Spielart " + MODI[S.modus].name;
  $("h-zeit").textContent = !S.zeit && S.modus !== "tag" ? "Eine Lobby läuft immer mit Zeitlimit, ohne Wahl mit 30 Sekunden." : "";
  $("r-karte").hidden = S.modus === "wer";
  $("h-fest").textContent = fest ? "Die Tagesrunde hat feste Regeln, damit alle dieselbe Runde spielen. Nur die Dörfer kannst du dir anders anzeigen lassen." : "";
  /* Unter jeder Einstellung steht, was sie bewirkt (Review C1) */
  $("w-zeit").textContent = e.zeit ? "Die Lunte brennt " + e.zeit + " Sekunden je Runde. Ist sie abgebrannt, zählt der Tipp, wo er steht." : "Keine Lunte: Du hast für jede Runde alle Zeit der Welt.";
  $("w-gebiet").textContent = {welt: "Die Gebiete kommen aus der ganzen Welt.", front: "Nur Gebiete, in denen sich große Stämme berühren.", rand: "Nur Gebiete am Rand der Welt, wo es ruhiger ist.",
                               stamm: "Nur Gebiete eines Stammes, den du hier wählst."}[e.gebiet] || "";
  $("w-karte").textContent = e.karte === "staemme" ? "Die Weltkarte zeigt die Farben der großen Stämme." : "Die Weltkarte zeigt nur, wo Dörfer stehen. Das ist schwerer.";
  $("w-stufe").textContent = {leicht: "Gesucht sind nur die 50 größten Spieler der Welt.", mittel: "Gesucht sind die 100 größten Spieler der Welt.", schwer: "Alle Spieler ab 100.000 Punkten, auch weniger bekannte."}[S.werStufe] || "";
  $("w-dorf").textContent = S.dorf === "kachel" ? "Dörfer als schlichte Farbkacheln, leicht zuzuordnen." : "Dörfer als Bilder wie im Spiel: Die Mauer zeigt die Ausbaustufe.";
  /* Settings-Karte neben dem Spielen-Knopf: jede Einstellung eine Zeile (Wunsch Dennis 20.12.2026 06:23) */
  const zeileRegel = (art, wert, name, text) => {
    const li = el("li");
    li.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + (art === "stufe" ? stern(BILDCHEN.stufe[wert]) : BILDCHEN[art][wert]) + "</svg>";
    li.append(el("span", null, name), el("b", null, text));
    return li;
  };
  $("regelliste").replaceChildren(zeileRegel("zeit", e.zeit, "Zeitlimit", e.zeit ? e.zeit + " Sekunden" : "Ohne"),
    zeileRegel("gebiet", e.gebiet, "Gebiet", e.gebiet === "stamm" && W.stamm.get(S.stamm) ? W.stamm.get(S.stamm).tag : GEBIETNAME[e.gebiet]),
    S.modus === "wer" ? zeileRegel("stufe", S.werStufe, "Schwierigkeit", STUFENNAME[S.werStufe]) : zeileRegel("karte", e.karte, "Weltkarte", KARTENNAME[e.karte]),
    zeileRegel("dorf", S.dorf, "Dörfer", DORFNAME[S.dorf]));
  const zeile = $("startzeile"), name = MODI[S.modus].name, best = bestwert(S.modus), nameSatz = /\?$/.test(name) ? "„" + name + "“" : name;
  zeile.replaceChildren();
  const fehltStamm = !fest && S.gebiet === "stamm" && !S.stamm;
  if (S.modus === "tag") {
    const heute = K.tagBerlin(), alt = lesen("k259-staemmeguessr-tag");
    if (alt && alt.tag === heute) {
      zeile.append(mitKurz(knopfMit("rolle", "Ergebnis von heute ansehen", "sg-spielen", () => tagZeigen(alt)), "Ergebnis ansehen"),
                   hinweis("Die Tagesrunde vom " + datumDe(heute) + " hast du schon gespielt. Morgen wartet eine neue."));
    } else {
      zeile.append(mitKurz(knopfMit("sonne", "Tagesrunde spielen", "sg-spielen", () => spielBeginnen()), "Spielen"),
                   hinweis("Runde vom " + datumDe(heute) + ". Fünf Gebiete, 30 Sekunden je Runde, für alle gleich."));
    }
  } else {
    const los = mitKurz(knopfMit("flagge", name === "Wer wohnt hier?" ? "Wer wohnt hier? spielen" : name + " spielen", "sg-spielen", () => spielBeginnen()), "Spielen");
    los.disabled = fehltStamm;
    zeile.append(los);
  }
  if (fehltStamm) zeile.append(hinweis("Wähle in den Settings zuerst einen Stamm."));
  tagSiegel(); aushangSiegel(); aushangHolen(); spielerWappen(); probeAngebot(); knopfEinpassen();
  $("halle-auf").classList.toggle("neu", !!lesen("k259-staemmeguessr-neu"));
  const bz = $("bestzeile");
  bz.replaceChildren();
  if (best) bz.append("Dein Bestwert in " + nameSatz + ": ", el("b", null, S.modus === "wer" ? best + " von 10" : K.zahl(best) + " Punkte"),
                           S.modus === "wer" ? "" : " · " + K.rangTitel(best, MODI[S.modus].runden * K.MAX_PUNKTE));
  else bz.textContent = "Noch kein Bestwert in " + nameSatz + ". " + (S.modus === "wer" ? "Zehn Fragen, eine Antwort aus vieren." : "Fünf Runden, höchstens 25.000 Punkte.");
  logoEinpassen();
}
/* Spielen-Knopf passt in seine Spalte: erst kleinere Schrift bis 15 Pixel, dann die kurze Beschriftung. Beschriftungen bleiben einzeilig. */
function knopfEinpassen() {
  const k = document.querySelector("#startzeile button.sg-spielen"), platz = document.querySelector(".sg-startlinks");
  if (!k || !platz || $("start").hidden) return;
  const t = k.querySelector(".lang") || k;                         // nur die Beschriftung wird kleiner, Goldmünze und Rahmen bleiben gleich groß
  t.style.fontSize = ""; k.classList.remove("kurzform");
  const zuBreit = () => platz.scrollWidth > platz.clientWidth + 1;
  let fs = parseFloat(getComputedStyle(t).fontSize);
  while (zuBreit() && fs > 15) { fs -= 1; t.style.fontSize = fs + "px"; }
  if (zuBreit()) { t.style.fontSize = ""; k.classList.add("kurzform"); }
}
addEventListener("resize", () => { clearTimeout(knopfEinpassen.t); knopfEinpassen.t = setTimeout(knopfEinpassen, 120); });
if (document.fonts) document.fonts.ready.then(knopfEinpassen);
/* Spielernamen (bis 20 Zeichen) passen ganz in ihr Feld: In Lobby, Zwischenrangliste, Siegerehrung, Ranglisten und Spielerwappen wird
   ein zu langer Name kleiner gesetzt statt abgeschnitten, höchstens bis auf drei Fünftel der Schrift (Dennis 20.12.2026 18:44). */
const NAMENSFELDER = ".sg-lobbyknopf small, .kr-namensschild .txt small, .sg-regelkarte li b, .kr-mitspieler b, .platte b, .zettel .txt b, .sg-aushangliste .txt b, .kr-rang .wer, .kr-treppchen .wer b, .kr-vz .wer, .sg-ichkarte b, .sg-rz .wer, .sg-podest .wer b, " +
                     ".sg-vergleichkopf b, .sg-halle-leer .sieger b, .sg-spielerwappen b, .kr-gez b, .kr-namensschild .txt b, " +
                     /* weitere einzeilige Texte, die sonst gekürzt würden (Prüfung 20.12.2026 19:50) */
                     ".kr-endliste .kr-rang .dist, .kr-rz .ort b, .kr-rz .ort small, .kr-rz .dist b, .kr-rz .dist small, .kr-ergebnisband .txt b, .kr-ergebnisband .txt small, " +
                     "button.tw.kr-messing.klein, .kr-leg b, .kr-legende .kr-leg>b, .sg-kachel span, .sg-listenkarte span";
function namenEinpassen() {
  document.querySelectorAll(NAMENSFELDER).forEach(e => {
    if (!e.offsetParent) return;
    e.style.fontSize = ""; e.style.whiteSpace = ""; e.style.overflowWrap = ""; e.style.lineHeight = "";
    if (e.scrollWidth <= e.clientWidth + 1) return;
    const voll = parseFloat(getComputedStyle(e).fontSize), min = Math.max(10, voll * 0.6);
    let fs = Math.max(min, Math.floor(voll * e.clientWidth / e.scrollWidth * 2) / 2);
    e.style.fontSize = fs + "px";
    while (e.scrollWidth > e.clientWidth + 1 && fs > min) { fs = Math.max(min, fs - 0.5); e.style.fontSize = fs + "px"; }
    if (e.scrollWidth > e.clientWidth + 1 && e.matches(".kr-leg b, .kr-rz .dist small, .kr-rz .ort b, .kr-namensschild .txt small, .zwei .kr-rang .wer")) { e.style.whiteSpace = "normal"; e.style.overflowWrap = "anywhere"; e.style.lineHeight = "1.1"; }   // in der Legende darf ein sehr langer Name umbrechen
    if (!e.title) e.title = e.textContent;                          // falls es auch so nicht reicht, steht der ganze Name im Hinweis
  });
}
/* Schilder der Tafelrunde: so viele Spalten, dass alle in die verfügbare Höhe passen, zuletzt enger gesetzt.
   Die Tafel selbst nimmt die Höhe, die das Fenster übrig lässt (CSS gibt die Wunschgröße vor, hier wird sie nur begrenzt). */
function tafelEinpassen() {
  document.querySelectorAll(".kr-tafelrunde").forEach(r => {
    const l = r.querySelector(".kr-tafelliste"), bild = r.querySelector(".kr-tafelbild svg");
    if (!l || !r.offsetParent) return;
    /* Nur neu einpassen, wenn sich Fenster, Platz oder Spielerzahl geändert haben: Jede Klassenänderung weckt den Beobachter,
       der dieses Einpassen aufruft; ohne diese Sperre lief es Bild für Bild weiter (gemessen 21.12.2026: 60 Änderungen je Sekunde). */
    const schluessel = () => [innerWidth, innerHeight, r.clientWidth, r.clientHeight, l.children.length].join(",");
    if (l.dataset.passt && l.dataset.passt === schluessel()) return;
    if (bild) {
      bild.style.width = "";
      const h = r.clientHeight;
      if (bild.getBoundingClientRect().height > h + 1 && innerWidth >= 900) bild.style.width = Math.max(200, Math.floor(h)) + "px";
    }
    l.classList.remove("dicht", "gross");
    const passt = () => l.getBoundingClientRect().height <= r.clientHeight + 1;
    /* Große Messingschilder, wo das Fenster Platz hat; dann breite Schilder, enger gesetzt, erst danach mehr Spalten:
       lange Namen brauchen die Breite (Prüfung 21.12.2026 02:20) */
    for (const [m, art] of [[340, "gross"], [270, "gross"], [270, ""], [235, ""], [270, "dicht"], [235, "dicht"], [200, ""], [200, "dicht"], [170, "dicht"]]) {
      l.classList.remove("dicht", "gross"); if (art) l.classList.add(art);
      l.style.gridTemplateColumns = "repeat(auto-fill,minmax(" + m + "px,1fr))";
      if (art === "gross" && (innerWidth < 1400 || innerHeight < 800)) continue;
      if (passt()) break;
    }
    l.dataset.passt = schluessel();
  });
}
let namenPlan = 0;
function namenBald() { if (!namenPlan) namenPlan = requestAnimationFrame(() => { namenPlan = 0; tafelEinpassen(); namenEinpassen(); }); }
new MutationObserver(namenBald).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class"]});
addEventListener("resize", namenBald);
if (document.fonts) document.fonts.ready.then(namenBald);
/* ---------- Aushang der öffentlichen Lobbys (Dennis 20.12.2026 18:54, 1a 19:06, ab Werk öffentlich 19:07) ----------
   Auf dem Start: Zahl auf der Lobby-Karte und ein Siegel „Offene Lobbys“, das eine Liste zum Beitreten öffnet. Geholt wird beim
   Öffnen des Starts und alle 30 Sekunden, solange er sichtbar ist (wenige Kilobyte). */
const AUSHANG = {liste: [], um: 0, laeuft: false, gepflegt: "", gepflegtUm: 0};
function aushangHolen(sofort) {
  if (!L.verfuegbar() || AUSHANG.laeuft || (!sofort && Date.now() - AUSHANG.um < 10000)) return Promise.resolve(AUSHANG.liste);
  AUSHANG.laeuft = true;
  return L.Aushang.liste().then(l => { AUSHANG.liste = l; AUSHANG.um = Date.now(); }).catch(() => {}).finally(() => {
    AUSHANG.laeuft = false;
    if (!$("start").hidden) aushangSiegel();
  }).then(() => AUSHANG.liste);
}
setInterval(() => { if ($("start") && !$("start").hidden && document.visibilityState === "visible") aushangHolen(true); }, 30000);
function aushangText(n) { return n ? (n === 1 ? "Eine wartet auf Mitspieler" : n + " warten auf Mitspieler") : "Gerade keine offen"; }
/* Aushang auf dem Start, sobald die Lobby gewählt ist (Dennis 20.12.2026 19:19 und 19:24): links neben der Settings-Karte, wo die
   Titelspalte breit genug ist; sonst als Brett rechts statt der Karte. Jede offene Lobby ist ein Zettel, ein Klick tritt bei. */
function aushangSiegel() {
  const tisch = document.querySelector(".sg-tisch"), block = document.querySelector(".sg-startblock"), an = L.verfuegbar();   // der Aushang hängt immer (2a)
  if (!tisch || !block) return;
  document.body.classList.toggle("lobbymodus", an);
  let brett = $("aushangbrett"), liste = $("aushangliste");
  if (!brett) { brett = el("div", "sg-brett"); brett.id = "aushangbrett"; tisch.appendChild(brett); }
  if (!liste) { liste = el("div", "sg-brett mitte"); liste.id = "aushangliste"; tisch.before(liste); }
  if (!an) { tisch.classList.remove("aushang"); brett.hidden = liste.hidden = true; return; }
  liste.hidden = false; brett.hidden = true; tisch.classList.remove("aushang");
  const links = innerWidth >= 1300 && innerHeight >= 540 && liste.getBoundingClientRect().width >= 270;   // Platz für Titel, Karte und Brett nebeneinander? Sonst trägt die Karte das Brett
  tisch.classList.toggle("aushang", !links);
  document.body.classList.toggle("lobbymodus", links);              // ohne Platz in der Mitte bleibt die Karte groß und trägt das Brett
  brett.hidden = links; liste.hidden = !links;
  aushangFuellen(links ? liste : brett, false);
  (links ? brett : liste).replaceChildren();
  logoEinpassen();
}
function aushangFuellen(box, klein) {
  const n = AUSHANG.liste.length, kopf = el("div", "sg-brettkopf"), zettel = el("div", "sg-zettel"), mehr = el("div", "sg-brettfuss");
  kopf.append(el("b", null, "Aushang"), el("span", null, n ? (n === 1 ? "Eine Lobby wartet auf Mitspieler" : n + " Lobbys warten auf Mitspieler") : "Offene Lobbys"));
  const gesehen = AUSHANG.gesehen || (AUSHANG.gesehen = new Set());   // nur neue Zettel werden angeheftet, ein Klick auf eine Spielart lässt die alten ruhig hängen
  if (!n) {
    const z = el("div", "zettel leer" + (gesehen.has("leer") ? "" : " neu"));
    gesehen.add("leer");
    z.style.setProperty("--dreh", "-1.2deg");
    z.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M30 5c-9 2-16 9-19 21l-3 8" fill="none" stroke="#3a2508" stroke-width="2" stroke-linecap="round"/><path d="M30 5c0 10-7 17-18 19" fill="#e9d6a6" stroke="#3a2508" stroke-width="1.6"/><path d="M15 15l7 2" stroke="#3a2508" stroke-width="1.4"/></svg>';
    z.append(el("b", null, "Noch keine offene Lobby"), el("span", null, klein ? "Eröffne die erste, sie hängt dann hier." : "Eröffne die erste. Sie hängt dann hier für alle, die mitspielen wollen."));
    zettel.appendChild(z);
  }
  AUSHANG.liste.slice(0, 6).forEach((e, i) => {
    const z = el("button", "zettel"), t = el("span", "txt"), unter = el("span", "unter"), bild = el("span", "bildchen"), siegel = el("span", "siegel");
    z.type = "button"; z.title = "Der Lobby von " + (e.n || "Spieler") + " beitreten";
    if (!gesehen.has(e.id)) { z.classList.add("neu"); gesehen.add(e.id); }
    z.style.setProperty("--dreh", [-1.4, 1.1, 0.7, -0.9, 1.3, -0.6][i] + "deg");
    const ic = (svg, titel) => { const x = el("span"); x.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + svg + "</svg>"; x.title = titel; return x; };
    bild.append(ic(BILDCHEN.zeit[e.z] || BILDCHEN.zeit[0], e.z ? e.z + " Sekunden" : "Ohne Zeitlimit"),
                ic(BILDCHEN.gebiet[e.g] || BILDCHEN.gebiet.welt, e.g === "stamm" && W.stamm.get(e.a) ? W.stamm.get(e.a).tag : GEBIETNAME[e.g] || GEBIETNAME.welt),
                ic(BILDCHEN.karte[e.k] || BILDCHEN.karte.mono, KARTENNAME[e.k] || KARTENNAME.mono));
    const m = LOBBYARTEN.includes(e.m) ? e.m : "klassik", art = el("span", "art");
    art.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="' + I + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + BILD[m] + "</svg>";
    art.title = MODI[m].name;
    bild.prepend(art);
    unter.append(el("small", null, MODI[m].name + " · " + e.s + " von " + K.LOBBY_MAX), bild);
    t.append(el("b", null, e.n || "Spieler"), unter);
    siegel.appendChild(zeichen("pfeil"));
    z.append(schild(LOBBYFARBEN[i % LOBBYFARBEN.length], e.n), t, siegel, el("span", "greif"));
    z.addEventListener("click", () => lobbyBeitreten(e.id));
    zettel.appendChild(z);
  });
  const alle = knopf(n > 1 ? "Alle " + n + " ansehen" : "Liste öffnen", "kr-messing klein", aushangFenster);
  mehr.append(alle, lobbyKnopf());
  /* Anschlagbrett (Dennis 21.12.2026 11:40): Vordach, eiserne Eckbeschläge, Schild an Ketten, Korkfläche, Lobby-Knopf auf der Leiste */
  const dach = el("span", "dach"), schmuck = ["lo", "ro", "lu", "ru"].map(x => el("i", "beschlag " + x));
  box.replaceChildren(dach, ...schmuck, kopf, zettel, mehr);
  const passen = () => {                                             // was nicht hineinpasst, steckt hinter „Alle ansehen“
    if (!box.isConnected || !box.offsetParent) return;
    const zs = [...zettel.children], leer = zettel.querySelector(".zettel.leer");
    zs.forEach(z => { z.hidden = false; });
    if (leer) {                                                       // der leere Zettel wird kleiner statt zu verschwinden
      alle.hidden = true;                                             // ohne offene Lobby gibt es keine Liste (vor dem Messen, damit die Fläche stimmt)
      const h = zettel.clientHeight, schief = () => leer.offsetTop + leer.offsetHeight + 16 + leer.offsetWidth * 0.012 > h + 1;   // schräg gehängt, darunter das Siegel
      leer.classList.remove("knapp", "winzig");
      if (schief()) leer.classList.add("knapp");
      if (schief()) leer.classList.add("winzig");
      return;
    }
    alle.hidden = false;
    zs.forEach(z => {                                                 // schmale Zettel: Bildchen weichen, bevor sie unter das Siegel rutschen (zuerst die Spielart, sie steht schon im Text)
      const bc = z.querySelector(".bildchen"), sg = z.querySelector(".siegel");
      if (!bc || !sg) return;
      const kids = [...bc.children], folge = [kids[0], kids[kids.length - 1], kids[kids.length - 2]].filter(Boolean);
      kids.forEach(k => { k.hidden = false; });
      for (const k of folge) { if (bc.getBoundingClientRect().right <= sg.getBoundingClientRect().left - 4) break; k.hidden = true; }
    });
    const h = zettel.clientHeight, weg = zs.filter(z => z.offsetTop + z.offsetHeight > h + 1);
    weg.forEach(z => { z.hidden = true; });
    alle.hidden = !(n > 6 || (n > 0 && weg.length > 0));
  };
  passen();                                                          // sofort, damit kein Bild mit überlaufendem Brett entsteht
  requestAnimationFrame(passen);                                     // und noch einmal, falls Schrift oder Breite sich gesetzt haben
}
addEventListener("resize", () => { clearTimeout(aushangSiegel.t); aushangSiegel.t = setTimeout(() => { if (!$("start").hidden) aushangSiegel(); }, 150); });
/* „Lobby eröffnen“ am Aushang (Dennis 21.12.2026 01:39, 6c): Gildensiegel in Blau, gleichrangig zum roten Spielen-Knopf.
   Die Lobby übernimmt Spielart und Settings vom Start, die Tagesrunde spielt jeder allein. */
function lobbyBeitreten(id) { ichRang() ? lobbyGast(id, true) : nameErfragen(() => lobbyGast(id, true)); }   // Zettel und Link setzen direkt an die Tafel
function lobbyAufmachen() { if (S.modus === "tag") return; ichRang() ? lobbyEroeffnen() : nameErfragen(() => lobbyEroeffnen()); }
/* Wartesaal: Der Gastgeber ändert Spielart und Settings, solange das Spiel nicht begonnen hat (Dennis 21.12.2026 01:29, 3a; auch in der Revanche). */
function lobbyEinstellen() {
  if (!LV.raum || !LV.raum.daten || LV.n) return;
  const d = el("dialog", "sg-dialog sg-lobbyeinst"), inhalt = el("div", "inhalt"), kn = el("div", "kr-knoepfe");
  const zu = () => { d.close(); d.remove(); };
  const reihe = (titel, art, liste, aktuell, setzen) => {
    const sec = el("section", "sg-regel r-" + art), box = el("div", "sg-wahl");
    liste.forEach(([wert, text]) => {
      const b = el("button", "sg-kachel");
      b.type = "button"; b.setAttribute("aria-pressed", String(wert === aktuell));
      b.innerHTML = art === "art" ? '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="' + I + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + BILD[wert] + "</svg>"
                                  : '<svg viewBox="0 0 40 40" aria-hidden="true">' + (art === "stufe" ? stern(BILDCHEN.stufe[wert]) : BILDCHEN[art][wert]) + "</svg>";
      b.appendChild(el("span", null, text));
      b.addEventListener("click", () => setzen(wert));
      box.appendChild(b);
    });
    sec.append(el("h3", null, titel), box);
    return sec;
  };
  const zeichnen = () => {
    if (!LV.raum || !LV.raum.daten || LV.n || !lobbyLeiter()) { zu(); return; }
    const dd = LV.raum.daten, c = Object.assign({}, dd.cfg), m = lobbyArt(dd);
    const schreiben = neu => {
      const cfg = Object.assign({}, c, neu, {m: lobbyArt({cfg: Object.assign({}, c, neu)}), s: lobbyStufe({cfg: Object.assign({}, c, neu)})});
      LV.raum.ergaenzen("cfg", cfg).then(() => setTimeout(zeichnen, 60)).catch(() => liveFehler("Die Änderung hat nicht geklappt."));
    };
    const gebiete = ["welt", "front", "rand"].map(g => [g, GEBIETNAME[g]]);
    if (c.g === "stamm") gebiete.push(["stamm", W.stamm.get(c.a) ? W.stamm.get(c.a).tag : GEBIETNAME.stamm]);
    inhalt.replaceChildren(
      reihe("Spielart", "art", LOBBYARTEN.map(x => [x, MODI[x].name]), m, x => schreiben({m: x})),
      reihe("Zeitlimit", "zeit", K.ZEITEN.filter(z => z > 0).map(z => [z, ZEITNAME[z]]), c.z, x => schreiben({z: x})),
      reihe("Gebiet", "gebiet", gebiete, c.g, x => schreiben({g: x, a: x === "stamm" ? c.a : 0})),
      m === "wer" ? reihe("Schwierigkeit", "stufe", K.WER_STUFEN.map(x => [x, STUFENNAME[x]]), lobbyStufe(dd), x => schreiben({s: x}))
                  : reihe("Weltkarte", "karte", K.KARTEN.map(x => [x, KARTENNAME[x]]), c.k || "mono", x => schreiben({k: x})));
  };
  d.append(el("h2", null, "Lobby einstellen"), el("p", "unter", "Alle in der Lobby sehen die Änderung sofort."), inhalt, kn);
  kn.appendChild(knopfMit("haken", "Fertig", "kr-haupt", zu));
  d.addEventListener("cancel", ev => { ev.preventDefault(); zu(); });
  document.body.appendChild(d); d.showModal();
  zeichnen();
}
function lobbyKnopf() {
  const b = el("button", "sg-lobbyknopf"), t = el("span", "txt"), tag = S.modus === "tag";
  b.type = "button";
  t.append(el("b", null, "Lobby eröffnen"), el("small", null, tag ? "Die Tagesrunde spielt jeder allein" : MODI[S.modus].name + " · bis " + K.LOBBY_MAX + " Spieler"));
  b.append(zeichen("leute"), t, el("span", "greif"));
  b.disabled = tag || (S.gebiet === "stamm" && !S.stamm);
  b.title = tag ? "Wähle eine andere Spielart, um sie mit anderen zu spielen" : "Eine Lobby mit diesen Einstellungen eröffnen und Mitspieler einladen";
  b.addEventListener("click", lobbyAufmachen);
  return b;
}
function aushangFenster() {
  const d = el("dialog", "sg-dialog sg-aushang"), liste = el("div", "sg-aushangliste"), kn = el("div", "kr-knoepfe");
  const zu = () => { d.close(); d.remove(); };
  const zeichnen = () => {
    liste.replaceChildren();
    if (!AUSHANG.liste.length) {
      liste.appendChild(el("p", "leer", "Gerade wartet keine öffentliche Lobby auf Mitspieler. Eröffne selbst eine, dann erscheint sie hier."));
      return;
    }
    AUSHANG.liste.forEach((e, i) => {
      const z = el("div", "zeile"), t = el("div", "txt"), chips = el("div", "kr-chips");
      const chip = (svg, txt) => { const c = el("span", "chip"); c.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + svg + "</svg>"; c.appendChild(el("span", null, txt)); return c; };
      const art = el("span", "chip art"), m = LOBBYARTEN.includes(e.m) ? e.m : "klassik";
      art.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="' + I + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + BILD[m] + "</svg>";
      art.appendChild(el("span", null, MODI[m].name + (m === "wer" && STUFENNAME[e.st] ? ", " + STUFENNAME[e.st] : "")));
      chips.append(art, chip(BILDCHEN.zeit[e.z] || BILDCHEN.zeit[0], e.z ? e.z + " s" : "Ohne Zeitlimit"),
                   chip(BILDCHEN.gebiet[e.g] || BILDCHEN.gebiet.welt, e.g === "stamm" && W.stamm.get(e.a) ? W.stamm.get(e.a).tag : GEBIETNAME[e.g] || GEBIETNAME.welt),
                   chip(BILDCHEN.karte[e.k] || BILDCHEN.karte.mono, KARTENNAME[e.k] || KARTENNAME.mono));
      t.append(el("b", null, e.n || "Spieler"), el("small", null, e.s + " von " + K.LOBBY_MAX + " Plätzen besetzt"), chips);
      z.append(schild(LOBBYFARBEN[i % LOBBYFARBEN.length], e.n), t, knopfMit("leute", "Beitreten", "kr-haupt", () => { zu(); lobbyBeitreten(e.id); }));
      liste.appendChild(z);
    });
  };
  const selbst = knopfMit("leute", "Selbst eröffnen", "kr-messing", () => { zu(); lobbyAufmachen(); });
  selbst.disabled = S.modus === "tag";
  kn.append(selbst,
            knopf("Schließen", "kr-gross", zu));
  d.append(el("h2", null, "Offene Lobbys"), hinweis("Öffentliche Lobbys, die gerade auf Mitspieler warten. Ein Klick, und du sitzt mit an der Tafel."), liste, kn);
  d.addEventListener("cancel", ev => { ev.preventDefault(); zu(); });
  document.body.appendChild(d); d.showModal();
  zeichnen();
  aushangHolen(true).then(() => { if (d.open) zeichnen(); });
}
/* Pflege durch die Leitung des Raums: Eintrag setzen, solange der Raum öffentlich, offen und nicht voll ist, sonst entfernen. */
function aushangPflegen(d) {
  if (!LV.raum || !L.verfuegbar() || !lobbyLeiter()) return;
  const id = LV.raum.id, ids = lobbyIds(d), c = (d && d.cfg) || {};
  const zeigen = !!d && d.v === 2 && !d.runde && !d.ende && !LV.n && d.o !== false && ids.length < K.LOBBY_MAX;
  if (!zeigen) { if (AUSHANG.gepflegt !== "weg:" + id) { AUSHANG.gepflegt = "weg:" + id; L.Aushang.entfernen(id).catch(() => {}); } return; }
  const host = (d.spieler[d.host] && d.spieler[d.host].name) || meinName();
  const e = {n: String(host).slice(0, 20), s: ids.length, z: c.z || 0, g: c.g || "welt", a: c.a || 0, k: c.k || "mono", m: lobbyArt(d)}, schluessel = id + JSON.stringify(e);
  if (e.m === "wer") e.st = lobbyStufe(d);
  if (schluessel === AUSHANG.gepflegt && Date.now() - AUSHANG.gepflegtUm < 20000) return;
  AUSHANG.gepflegt = schluessel; AUSHANG.gepflegtUm = Date.now();
  L.Aushang.setzen(id, e).catch(() => { AUSHANG.gepflegt = ""; });
}
function aushangAbnehmen() {
  if (LV.raum && L.verfuegbar() && !LV.n && lobbyLeiter()) { L.Aushang.entfernen(LV.raum.id).catch(() => {}); AUSHANG.gepflegt = "weg:" + LV.raum.id; }
}
/* Angebot der Proberunde: nur bei Neuen, die noch nichts gespielt und das Angebot nicht weggeklickt haben. */
function probeAngebot() {
  const alt = $("probe-angebot"), neu = !lesen("k259-staemmeguessr-probe") && !Object.keys(lesen("k259-staemmeguessr-best") || {}).length;
  $("bestzeile").hidden = neu;                                      // für Neue ersetzt das Angebot die Zeile „Noch kein Bestwert“
  if (!neu) { if (alt) alt.remove(); return; }
  if (alt) return;
  const z = el("div", "sg-angebot"), t = el("div");
  z.id = "probe-angebot";
  t.append(el("b", null, "Neu hier?"), el("span", null, "Eine Proberunde mit kurzen Erklärungen, sie zählt nirgends."));
  const x = knopf("×", "sg-angebot-zu", () => { merken("k259-staemmeguessr-probe", 1); z.remove(); $("bestzeile").hidden = false; });
  x.setAttribute("aria-label", "Angebot schließen");
  z.append(t, knopf("Proberunde", "kr-messing", probeBeginnen), x);
  document.querySelector(".sg-startlinks").appendChild(z);
}
/* Tagesrunde als eigenes Siegel neben dem Spielen-Knopf: offen mit Zeit bis zur nächsten, gespielt mit Platz (Review B4). */
const TAGPLATZ = {tag: null, platz: 0, von: 0, laeuft: false};
function bisMorgen() {
  const t = new Intl.DateTimeFormat("de-DE", {timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23"}).format(new Date()).split(":");
  const rest = 24 * 60 - (+t[0] * 60 + +t[1]);
  return rest >= 60 ? Math.floor(rest / 60) + " Std." : rest + " Min.";
}
function tagPlatzHolen(heute) {
  const ich = ichRang();
  if (!ich || !L.verfuegbar() || TAGPLATZ.laeuft || TAGPLATZ.tag === heute) return;
  TAGPLATZ.laeuft = true;
  L.Rangliste.tag(heute).then(d => {
    const tab = K.ranglisteOrdnen(d), z = tab.find(x => x.k === ich.k);
    Object.assign(TAGPLATZ, {tag: heute, platz: z ? z.platz : 0, von: tab.length});
  }).catch(() => {}).finally(() => { TAGPLATZ.laeuft = false; if (!$("start").hidden) { tagSiegel(); spielerWappen(); } });
}
function tagSiegel() {
  const b = $("tagsiegel"), heute = K.tagBerlin(), alt = lesen("k259-staemmeguessr-tag"), gespielt = !!alt && alt.tag === heute;
  b.hidden = S.modus === "tag";
  if (gespielt) tagPlatzHolen(heute);
  if (b.hidden) return;
  /* derselbe Goldsiegel-Knopf wie „Spielen“, nur mit der Sonne und etwas kleiner (Dennis 21.12.2026 11:40) */
  const siegel = zeichen("sonne"), t = el("span", "txt"), unter = el("small"), sonne = siegel.querySelector("svg"), dreh = el("i", "dreh");
  sonne.replaceWith(dreh); dreh.appendChild(sonne);                 // die Sonne dreht sich auf eigener Ebene, der Knopf wird dabei nicht neu gemalt
  b.className = "tw sg-spielen sg-tagknopf";
  if (gespielt) {
    const summe = (alt.erg || []).reduce((x, e) => x + (e.p || 0), 0);
    unter.append(TAGPLATZ.tag === heute && TAGPLATZ.platz ? "Heute Platz " + TAGPLATZ.platz + " von " + TAGPLATZ.von : "Heute gespielt", el("span", "mehr", " · " + K.zahl(summe) + " Punkte"));
  } else unter.append("Noch offen", el("span", "mehr", " · neue in " + bisMorgen()));   // der Zusatz entfällt in schmalen Fenstern statt abgeschnitten zu werden
  t.append(el("b", null, gespielt ? "Tagesrunde geschafft" : "Tagesrunde"), unter);
  b.replaceChildren(siegel, t);
  b.classList.toggle("fertig", gespielt);
  b.type = "button";
  b.title = gespielt ? "Zur Tageswertung" : "Tagesrunde auswählen";
}
/* Spielerwappen oben rechts: Name, Rang und heutiger Platz (Review B5). Der Rang richtet sich nach dem besten Spiel. */
function besterRang() {
  const beste = lesen("k259-staemmeguessr-best") || {};
  let q = 0;
  Object.keys(beste).forEach(m => { if (MODI[m] && m !== "lobby") q = Math.max(q, (beste[m] || 0) / (m === "wer" ? 10 : MODI[m].runden * K.MAX_PUNKTE)); });
  return K.rang(Math.round(q * 1000), 1000);
}
/* Das Wappen liegt auf einer Messingscheibe (Kopfleiste und Spielerfenster). */
function wappenScheibe(s) { const m = el("span", "sg-wappenscheibe"); m.appendChild(s); return m; }
function spielerWappen() {
  const b = $("spieler"), ich = ichRang(), r = besterRang(), t = el("span", "txt"), unter = el("small");
  unter.append(zeichen(RANGZEICHEN[r.stufe]), r.name + (TAGPLATZ.tag === K.tagBerlin() && TAGPLATZ.platz ? " · heute Platz " + TAGPLATZ.platz : ""));
  t.append(el("b", null, ich ? ich.name : "Gast"), unter);
  b.replaceChildren(wappenScheibe(schild(ich ? rangFarbe(ich.k) : "#9a7a3e", ich ? ich.name : "?")), t);
  b.title = ich ? "Dein Spielername, dein Rang und dein Platz heute" : "Du spielst noch ohne Namen";
  b.hidden = false;
}
function einladungZeigen(l) {
  const box = $("einladung-body");
  box.replaceChildren();
  $("einladung").hidden = false;
  if (l.live) {
    /* Erst nachsehen, ob die Lobby noch offen ist (Fund Dennis 20.12.2026 18:53): alte Links zeigen kein Einladungsband mehr. */
    const warte = el("p", "kr-hinweis kr-wartet", "Einladung wird geprüft");
    box.appendChild(warte);
    const weg = text => {
      box.replaceChildren(hinweis(text), knopf("Schließen", "kr-gross", () => { $("einladung").hidden = true; }));
      history.replaceState(null, "", location.pathname + location.search);   // der alte Link verschwindet aus der Adresszeile
    };
    if (!L.verfuegbar()) { weg("Die Lobby ist gerade nicht erreichbar."); return; }
    L.raumPruefen(l.live).then(z => {
      if (l.zurueck) {                                               // eigene Lobby aus einem früheren Besuch: nur zeigen, solange sie wartet
        if (z.offen) box.replaceChildren(hinweis("Du sitzt noch in einer Lobby."), knopfMit("leute", "Zurück zur Lobby", "kr-haupt", () => lobbyGast(l.live)));
        else { merken(AKTIV, null); $("einladung").hidden = true; }
        return;
      }
      if (z.weg) weg("Diese Lobby gibt es nicht mehr.");
      else if (z.vorbei) weg("Diese Lobby ist schon vorbei.");
      else if (z.laeuft) weg("In dieser Lobby läuft das Spiel schon, ein Beitritt ist nicht mehr möglich.");
      else if (z.spieler >= K.LOBBY_MAX) weg("Diese Lobby ist voll.");
      else {                                                         // der Link holt direkt an die Tafel, ohne Zwischenschritt (Dennis 21.12.2026 01:30)
        const rein = () => { $("einladung").hidden = true; lobbyGast(l.live, true); };
        box.replaceChildren(hinweis("Du wurdest in eine Lobby eingeladen."), knopfMit("leute", "Lobby beitreten", "kr-haupt", () => ichRang() ? rein() : nameErfragen(rein)));
        if (ichRang()) rein(); else nameErfragen(rein);              // ohne Namen erst der Name, dann sofort hinein
      }
    }).catch(() => weg("Die Lobby ist gerade nicht erreichbar."));
    return;
  }
  box.append(hinweis("Jemand fordert dich heraus: " + MODI[l.modus].name + ", " + MODI[l.modus].runden + " Runden. " + einstText(l) + "."),
             knopf("Herausforderung annehmen", "kr-haupt", () => {
               S.modus = l.modus; S.zeit = l.zeit; S.gebiet = l.gebiet; S.stamm = l.stamm; S.karte = l.karte; S.werStufe = l.stufe;
               spielBeginnen(l.startwert);
             }));
}

/* ---------- Spielablauf ---------- */
/* ---------- Proberunde für Neue (Review D3, Dennis: nur anbieten, nie erzwingen) ----------
   Eine Runde Klassisch ohne Zeitlimit, drei Sprechblasen erklären Ausschnitt, Weltkarte und Punkte. Sie zählt nirgends. */
const PROBE = {an: false, schritt: 0};
function probeBeginnen() {
  const d = $("regeln"); if (d.open) d.close();
  merken("k259-staemmeguessr-probe", 1);
  PROBE.an = true; PROBE.schritt = 0;
  const alt = {modus: S.modus, zeit: S.zeit, gebiet: S.gebiet, karte: S.karte};
  Object.assign(S, {modus: "klassik", zeit: 0, gebiet: "welt", karte: "mono"});
  spielBeginnen(null, 1);
  Object.assign(S, alt);
  blase(1);
}
function blaseWeg() { document.querySelectorAll(".sg-blase").forEach(b => b.remove()); }
/* Sprechblase an einem Element; ohne Knopf geht es mit der passenden Handlung weiter. */
function blase(n) {
  blaseWeg();
  if (!PROBE.an || !G || !G.probe) return;
  PROBE.schritt = n;
  const texte = {
    1: ["Dein Ausschnitt", "10 x 10 Felder irgendwo auf Welt 259. Fahre über die Dörfer: Spieler und Stämme verraten, wo das sein könnte.", "Weiter", "rahmen-aus"],
    2: ["Die Weltkarte", "Klicke dorthin, wo du den Ausschnitt vermutest. Das Mausrad vergrößert. Dann oben auf „Tipp abgeben“.", null, "rahmen-welt"],
    3: ["Punkte", "Je näher dein Tipp am Ziel liegt, desto mehr Punkte, höchstens 5.000 je Runde. Gute Runden bringen Medaillen. Ein Spiel hat fünf Runden.", "Verstanden", "ergband"]
  }[n];
  if (!texte) return;
  const ziel = $(texte[3]), r = ziel.getBoundingClientRect(), b = el("div", "sg-blase" + (n === 3 ? " unten" : "")), kn = el("div", "zeile");
  b.append(el("span", "schritt", n + " von 3"), el("b", null, texte[0]), el("p", null, texte[1]));
  kn.appendChild(knopf("Beenden", "kr-leise", probeEnde));
  if (texte[2]) kn.appendChild(knopf(texte[2], "kr-messing", () => { if (n === 1) blase(2); else probeEnde(); }));
  b.appendChild(kn);
  document.body.appendChild(b);
  const breit = b.offsetWidth, hoch = b.offsetHeight;
  let x = r.left + r.width / 2 - breit / 2, y = n === 3 ? r.bottom + 14 : r.top + r.height * 0.32 - hoch / 2;
  if (n === 1) x = Math.min(window.innerWidth - breit - 12, r.right - breit * 0.35);
  if (n === 2) x = Math.max(12, r.left - breit * 0.65);
  b.style.left = Math.max(12, Math.min(window.innerWidth - breit - 12, x)) + "px";
  b.style.top = Math.max(12, Math.min(window.innerHeight - hoch - 12, y)) + "px";
}
function probeEnde() {
  blaseWeg(); PROBE.an = false;
  if (G && G.probe) zumStart();
}
function spielBeginnen(startwert, nurRunden) {
  if (imWartesaal()) { lobbyWechsel("Wenn du jetzt allein spielst, gibst du deinen Platz dort auf.").then(ja => { if (ja) spielBeginnen(startwert, nurRunden); }); return; }
  const e = effektiv(), m = MODI[S.modus];
  S.tag = S.modus === "tag" ? K.tagBerlin() : null;
  if (S.tag) startwert = null;                                    // die Tagesrunde kommt immer aus dem Datum
  G = {modus: S.modus, startwert: startwert || (S.tag ? K.tagesStartwert(S.tag) : K.neuerStartwert()), zeit: e.zeit, gebiet: e.gebiet,
       stamm: e.stamm, karte: e.karte, stufe: e.stufe, runden: m.runden, D: W.D, live: false, ausLink: !!startwert};
  G.minPunkte = G.modus === "wer" ? K.werGrenze(W, G.stufe) : 0;
  S.fenster = K.runden(G.startwert, W, {gebiet: G.gebiet, stamm: G.stamm, minEigene: G.modus === "wer" ? 3 : 0, minPunkte: G.minPunkte, stufe: G.modus === "wer" ? G.stufe : ""}, m.runden).filter(Boolean);
  G.probe = !!nurRunden && PROBE.an;
  if (nurRunden) S.fenster = S.fenster.slice(0, nurRunden);
  if (!S.fenster.length) return;
  S.erg = []; S.r = 0;
  $("spiel").classList.toggle("ohnezeit", !G.zeit);                // ohne Zeitlimit keine Lunte, die Karten werden größer
  zeige("spiel"); groesse(); rundeBeginnen();
}
function sichtArt() {
  if (S.phase !== "runde") return "spieler";                      // nach dem Tipp liegt alles offen
  if (G.modus === "staemme") return "staemme";
  if (G.modus === "wer") return "wer";
  if (G.modus === "aufdecken") return S.stufe === 0 ? "neutral" : S.stufe === 1 ? "staemme" : "spieler";
  return "spieler";
}
function rundeBeginnen() {
  const f = S.fenster[S.r];
  S.phase = "runde"; S.stufe = 0; S.pin = null; S.andere = []; S.meinTipp = null; S.hover = -1; S.antwort = null; S.farben = new Map();
  S.sicht = {x0: f.x0, y0: f.y0, gr: f.gr};
  S.wer = G.modus === "wer" ? K.werFrage(K.zufall(G.startwert + "|wer|" + S.r), W, f, G.minPunkte) : null;
  WELT.flug = null; WELT.z = 1; WELT.mx = MB.x0 + MB.seite / 2; WELT.my = MB.y0 + MB.seite / 2;
  $("koord").hidden = true; $("tip").hidden = true;
  $("aus-titel").textContent = G.modus === "wer" ? "Wer wohnt hier?" : "Wo liegt dieses Gebiet?";
  AUS.cv.classList.toggle("zieh", G.modus === "erkunden");
  zeitStarten(); kopf(); legende(); stammLegende(); aktionen(); ausZeichnen(); weltZeichnen();
  blende("Runde " + (S.r + 1));
  if (!RUHIG) { const ra = $("rahmen-aus"); ra.classList.remove("neu"); void ra.offsetWidth; ra.classList.add("neu"); }
  $("ergband").hidden = true; $("zielring").hidden = true; $("wahl").hidden = G.modus !== "wer";
}
function zeitStarten() {
  zeitStoppen();
  S.rest = null; S.letzterTick = 0;
  if (!G.zeit) return;
  S.dauer = G.zeit * 1000;
  S.ende = Date.now() + S.dauer;
  S.timer = setInterval(tick, 200);
  $("lunte").hidden = false;
  tick(); zeitBild();
}
function zeitStoppen() {
  if (S.timer) clearInterval(S.timer);
  S.timer = null;
  $("lunte").hidden = true; $("lunte").classList.remove("knapp"); $("buehne").classList.remove("knapp");
}
/* Die Lunte brennt gleichmäßig ab, der Ring der Uhr leert sich: So sieht man die Zeit laufen (Wunsch Dennis 20.12.2026 03:53). */
function zeitBild() {
  if (!S.timer) return;
  const a = Math.max(0, Math.min(1, (S.ende - Date.now()) / S.dauer));
  $("lunte-rest").style.width = (a * 100) + "%";
  const glut = $("lunte-zahl");                                     // die Sekunden glühen am brennenden Ende (Review E3)
  glut.style.left = (a * 100) + "%"; glut.style.transform = "translate(-" + (a * 100).toFixed(1) + "%,-50%)";
  requestAnimationFrame(zeitBild);
}
function tick() {
  S.rest = Math.max(0, Math.ceil((S.ende - Date.now()) / 1000));
  const knapp = S.rest <= 10;
  if (S.rest > 0 && S.rest <= 5 && S.letzterTick !== S.rest) { S.letzterTick = S.rest; ton("tick", S.rest); }   // die letzten Sekunden ticken (lauter seit Dennis 21.12.2026 01:41)
  $("lunte-zahl").textContent = S.rest >= 60 ? Math.floor(S.rest / 60) + ":" + String(S.rest % 60).padStart(2, "0") : String(S.rest);
  $("lunte").classList.toggle("knapp", knapp); $("buehne").classList.toggle("knapp", knapp && S.rest > 0);
  if (Date.now() >= S.ende) {
    zeitStoppen();
    if (!RUHIG) { const b = $("buehne"); b.classList.remove("knall"); void b.offsetWidth; b.classList.add("knall"); }
    ton("knall");
    if (G.modus === "wer") werAntwort(-1); else tippAbgeben();
  }
}
function tippAbgeben() {
  if (S.phase !== "runde" || G.modus === "wer") return;
  if (S.pin) ton("feder");
  zeitStoppen();
  const f = S.fenster[S.r], max = G.modus === "aufdecken" ? K.AUFDECK_STUFEN[S.stufe] : K.MAX_PUNKTE;
  const d = S.pin ? K.abstand(S.pin.x, S.pin.y, f) : null, p = K.punkte(d, G.D, max);
  if (G.live) { liveTipp(p); return; }
  S.erg[S.r] = {f, d, p, max, pin: S.pin};
  aufloesen();
}
function werAntwort(p) {
  if (S.phase !== "runde") return;
  zeitStoppen();
  if (G.live) {                                                     // in der Lobby: Antwort abgeben, aufgelöst wird für alle zugleich
    S.antwort = p;
    $("wahl").querySelectorAll("button").forEach(b => { b.disabled = true; b.classList.toggle("gewaehlt", +b.dataset.p === p); });
    liveTipp(p === S.wer.ziel ? 1 : 0, p);
    return;
  }
  S.antwort = p;
  S.erg[S.r] = {f: S.fenster[S.r], p: p === S.wer.ziel ? 1 : 0, ziel: S.wer.ziel, wahl: p};
  if (p === S.wer.ziel) ton("fanfare", 2, 0.35); else ton("falsch", null, 0.3);
  aufloesen();
}
function aufloesen() {
  const f = S.fenster[S.r];
  const vorher = S.erg.reduce((sum, e, i) => sum + (e && i !== S.r ? e.p : 0), 0);
  S.phase = "aufloesung"; S.farben = new Map(); S.aufZeit = performance.now(); S.frisch = true;
  S.sicht = {x0: f.x0, y0: f.y0, gr: f.gr};
  const k = $("koord");
  k.textContent = K.kontinent(f.x0 + f.gr / 2, f.y0 + f.gr / 2) + " · " + f.x0 + "|" + f.y0 + " bis " + (f.x0 + f.gr - 1) + "|" + (f.y0 + f.gr - 1);
  k.hidden = false; $("tip").hidden = true;
  AUS.cv.classList.remove("zieh");
  // Karte so legen, dass Tipp und Ziel beide zu sehen sind
  const zx = f.x0 + f.gr / 2, zy = f.y0 + f.gr / 2, pins = [S.pin].concat(S.andere).filter(Boolean);
  let weit = 30, sx = zx, sy = zy;
  pins.forEach(p => { weit = Math.max(weit, Math.abs(p.x - zx) * 2 + 30, Math.abs(p.y - zy) * 2 + 30); });
  if (pins.length === 1) { sx = (zx + pins[0].x) / 2; sy = (zy + pins[0].y) / 2; weit = Math.max(40, Math.abs(pins[0].x - zx) * 1.5 + 30, Math.abs(pins[0].y - zy) * 1.5 + 30); }
  /* Kamerafahrt: Die Karte gleitet von der Sicht des Spielers auf Tipp und Ziel (Wunsch Dennis 20.12.2026 05:03). */
  const ziel = {z: Math.max(1, Math.min(MAX_ZOOM, MB.seite / weit)), mx: sx, my: sy};
  if (RUHIG) { WELT.z = ziel.z; WELT.mx = ziel.mx; WELT.my = ziel.my; weltKlemmen(); }
  else { WELT.flug = {t0: performance.now(), dauer: 950, z0: WELT.z, mx0: WELT.mx, my0: WELT.my, z1: ziel.z, mx1: ziel.mx, my1: ziel.my}; S.aufZeit = performance.now() + 450; }
  $("wahl").hidden = true;
  kopf(); legende(); aktionen(); ausZeichnen(); weltAnim(2600); ergebnisBand();
  if (G.probe) { blaseWeg(); setTimeout(() => blase(3), RUHIG ? 0 : 900); }
  const e1 = S.erg[S.r];
  if (e1 && G.modus !== "wer" && e1.p > 0) {                       // Münzen, dann die Fanfare zur Medaille
    ton("muenzen", Math.max(1, Math.min(6, Math.round(e1.p / 900))), 0.55);
    const med = K.medaille(e1.p, e1.max);
    if (med) ton("fanfare", med, 1.15);
  }
  const sb = document.querySelector("#kr-summe b");
  if (sb && S.erg[S.r] && G.modus !== "wer") zaehlen(sb, vorher, vorher + S.erg[S.r].p, 900);
  S.frisch = false;
}
function weiter() {
  if (S.phase !== "aufloesung") return;
  if (G.probe) { probeEnde(); return; }
  if (G.live) { if (LV.n >= G.runden) lobbyEnde(); else lobbyNaechste(); return; }
  if (S.r + 1 < S.fenster.length) { S.r++; rundeBeginnen(); } else ende();
}

/* ---------- Kopfzeile, Legenden, Aktionen ---------- */
function wert(label, text, cls, id) {
  const s = el("span", "wert " + (cls || ""));
  if (id) s.id = id;
  s.append(el("small", null, label), el("b", null, text));        // Zahl groß, Beschriftung klein darüber (Review E4)
  return s;
}
/* Ein Punkt je Runde, gefärbt wie die Medaille der Runde. */
/* Rundenschilde: leer, die laufende Runde leuchtet, gespielte färben sich wie ihre Medaille (Wunsch Dennis 20.12.2026 06:39). */
function pips() {
  const box = el("span", "kr-pips"), n = G.live ? G.runden : S.fenster.length;
  box.classList.toggle("viele", n > 6);
  for (let i = 0; i < n; i++) {
    const e = S.erg[i], p = el("i");
    if (e) p.className = (G.modus === "wer" ? (e.p ? "m3" : "m0") : "m" + K.medaille(e.p, e.max || K.MAX_PUNKTE)) + (i === S.r && S.phase !== "runde" ? " neu" : "");
    else if (i === S.r) p.className = "jetzt";
    p.innerHTML = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M2 2h16v9c0 6-4 9.5-8 11-4-1.5-8-5-8-11z"/><path class="glanz" d="M4 4h5v15c-3-2-5-4.5-5-8z"/><text x="10" y="14.5">' + (i + 1) + "</text></svg>";
    box.appendChild(p);
  }
  return box;
}
function kopf() {
  const box = $("kopf"), summe = S.erg.reduce((s, e) => s + (e ? e.p : 0), 0);
  const karte = el("span", "kr-modkarte");
  karte.innerHTML = '<svg viewBox="0 0 120 80" aria-hidden="true">' + (KARTENBILD[G.modus] || KARTENBILD.klassik) + "</svg>";
  box.replaceChildren(karte, el("span", "name", MODI[G.modus].name));
  box.append(wert("Runde", (S.r + 1) + " von " + (G.live ? G.runden : S.fenster.length)), pips(),
             G.modus === "wer" ? wert("Richtig", String(summe)) : wert("Punkte", K.zahl(summe), "", "kr-summe"));
  if (G.live && LV.tabelle && LV.tabelle.length) {
    const ich = LV.tabelle.find(z => z.k === LV.ich);
    if (ich) box.append(wert("Platz", ich.platz + " von " + LV.tabelle.length));
  }
  const r = el("span", "rechts");
  r.append(tonSchalter(), knopf("Aufgeben", "", aufgeben));
  box.appendChild(r);
  if (S.timer) tick();
  if (S.phase === "aufloesung" && $("kr-summe")) $("kr-summe").classList.add("pling");
}
function wappen(farbe, art) {
  const i = el("i", "kr-wappen " + (art || ""));
  i.innerHTML = art === "wimpel"
    ? '<svg viewBox="0 0 22 18" aria-hidden="true"><path d="M1.5 1v16" stroke="#3a2508" stroke-width="1.6" stroke-linecap="round"/><path d="M2.5 2h17l-4 4.5 4 4.5h-17z" fill="' + farbe + '" stroke="rgba(35,22,6,.85)" stroke-width="1.1" stroke-linejoin="round"/></svg>'
    : '<svg viewBox="0 0 16 19" aria-hidden="true"><path d="M1.5 1.5h13v7c0 4.8-3.2 7.6-6.5 8.8-3.3-1.2-6.5-4-6.5-8.8z" fill="' + farbe + '" stroke="rgba(35,22,6,.85)" stroke-width="1.2" stroke-linejoin="round"/><path d="M3 3h5v12c-2.4-1.5-5-3.5-5-6.8z" fill="rgba(255,255,255,.24)"/></svg>';
  return i;
}
function legendenZeile(farbe, fett, neben, anzahl) {
  const z = el("div", "kr-leg");
  z.append(wappen(farbe), el("b", null, fett));
  if (neben) z.appendChild(el("span", null, neben));
  z.appendChild(el("em", null, anzahl));
  return z;
}
/* Die Legende hat eine feste Höhe, damit nichts gescrollt werden muss (Dennis 20.12.2026 05:32). Was nicht passt,
   wird zu einer Zeile „und N weitere“ zusammengefasst. */
function legendeKuerzen(box) {
  if (!box.clientHeight || box.scrollHeight <= box.clientHeight + 1) return;
  const zeilen = [...box.querySelectorAll(".kr-leg")];
  let weg = 0;
  while (zeilen.length > 1 && box.scrollHeight > box.clientHeight + 1) { zeilen.pop().remove(); weg++; }
  if (!weg) return;
  zeilen.pop().remove(); weg++;
  const z = el("div", "kr-leg kr-mehr");
  z.append(el("span", null, "und " + weg + (G.modus === "staemme" || sichtArt() === "staemme" ? " weitere Stämme" : " weitere Spieler")));
  box.appendChild(z);
}
function legende() {
  const box = $("legende"), art = sichtArt(), v = S.sicht;
  box.replaceChildren();
  if (art === "neutral") { box.appendChild(hinweis("Noch sind keine Namen aufgedeckt. Fahre mit der Maus über ein Dorf, um seinen Namen zu lesen.")); return; }
  if (art === "wer") { box.appendChild(hinweis("Gesucht ist der Spieler mit den goldenen Dörfern. Fahre mit der Maus über ein Dorf, um seinen Namen zu lesen.")); return; }
  const gruppen = new Map();
  K.fenster(W, Math.round(v.x0), Math.round(v.y0), v.gr).forEach(i => {
    const d = K.dorf(W, i), key = d.p < 0 ? "b" : art === "staemme" ? "s" + d.stammId : "p" + d.p;
    if (!gruppen.has(key)) gruppen.set(key, {d, n: 0});
    gruppen.get(key).n++;
  });
  [...gruppen.values()].sort((a, b) => b.n - a.n || (a.d.p - b.d.p)).forEach(({d, n}) => {
    if (d.p < 0) box.appendChild(legendenZeile(PAL().barbar, "Barbarendörfer", "", doerfer(n)));
    else if (art === "staemme") box.appendChild(legendenZeile(stammFarbe(d.stammId), d.tag || "Ohne Stamm", d.stamm, doerfer(n)));
    else box.appendChild(legendenZeile(spielerFarbe(d.p), d.spieler, d.tag ? "[" + d.tag + "]" : "", doerfer(n)));
  });
  legendeKuerzen(box);
}
function stammLegende() {
  const box = $("stammlegende");
  box.replaceChildren();
  box.hidden = G.karte !== "staemme";
  if (box.hidden) return;
  W.top.slice(0, STAMMFARBEN.length).forEach((id, i) => {
    const z = el("div", "kr-leg");
    z.append(wappen(STAMMFARBEN[i], "wimpel"), el("b", null, W.stamm.get(id).tag));
    box.appendChild(z);
  });
}
function aktionen() {
  const a = $("aktion-aus"), w = $("aktion-welt");
  a.replaceChildren(); w.replaceChildren();
  const f = S.fenster[S.r];
  if (S.phase === "runde") {
    if (G.modus === "aufdecken") {
      const naechste = ["Stammesfarben", "Spielernamen", "größerer Ausschnitt"][S.stufe];
      if (naechste) {
        a.append(hinweis("Als Nächstes: " + naechste + ". Danach gibt es höchstens " + K.zahl(K.AUFDECK_STUFEN[S.stufe + 1]) + " Punkte."), knopf("Hinweis aufdecken", "kr-gross", aufdecken));
      } else a.appendChild(hinweis("Alle Hinweise sind aufgedeckt. Höchstens " + K.zahl(K.AUFDECK_STUFEN[S.stufe]) + " Punkte."));
    } else if (G.modus === "erkunden") {
      a.append(hinweis("Ziehe den Ausschnitt mit der Maus. Gesucht ist der Ausgangspunkt."), knopf("Zurück zum Start", "kr-gross", () => { S.sicht = {x0: f.x0, y0: f.y0, gr: f.gr}; legende(); ausZeichnen(); }));
    } else if (G.modus === "staemme") a.appendChild(hinweis("Fahre mit der Maus über ein Dorf, um seinen Stamm zu sehen."));
    else if (G.modus === "wer") a.appendChild(hinweis("Gesucht ist der Spieler mit den goldenen Dörfern."));
    else a.appendChild(hinweis("Fahre mit der Maus über ein Dorf, um mehr zu erfahren."));
    if (G.modus === "wer") {
      w.appendChild(hinweis("Wähle einen der vier Spieler, mit der Maus oder den Tasten 1 bis 4."));
      werWahl();
    } else {
      const b = knopfMit("flagge", "Tipp abgeben", "kr-haupt", tippAbgeben);
      b.id = "tipp"; b.disabled = !S.pin;
      w.append(hinweis(S.pin ? "Tipp gesetzt. Ein Klick versetzt ihn." : "Ein Klick auf die Karte setzt deinen Tipp."), b);
    }
    return;
  }
  if (S.phase === "warten") {
    const gt = lobbyGetippt();
    w.appendChild(el("p", "kr-hinweis kr-wartet", (G.modus === "wer" ? "Deine Antwort ist abgegeben. " + gt.da + " von " + gt.alle + " haben geantwortet" : "Dein Tipp ist abgegeben. " + gt.da + " von " + gt.alle + " haben getippt")));
    return;
  }
  /* Auflösung: Das Ergebnis steht im Band über der Weltkarte (Review F2), hier bleibt nur der Weg weiter. */
  a.appendChild(hinweis(G.modus === "wer" ? "Hier wohnt " + W.spieler[S.erg[S.r].ziel][1] + "." : "Das Gebiet liegt in " + K.kontinent(f.x0 + f.gr / 2, f.y0 + f.gr / 2) + ". Fahre über die Dörfer, um sie dir anzusehen."));
  if (G.live) {
    if (LV.n >= G.runden) w.appendChild(knopfMit("krone", "Zur Siegerehrung", "kr-haupt", lobbyEnde));
    else if (lobbyLeiter()) w.append(hinweis("Weiter mit Enter oder Leertaste."), knopfMit("pfeil", "Nächste Runde", "kr-haupt", weiter));
    else w.appendChild(el("p", "kr-hinweis kr-wartet", "Der Gastgeber startet die nächste Runde"));
  } else if (G.probe) w.append(hinweis("Das war die Proberunde."), knopfMit("haken", "Proberunde beenden", "kr-haupt", weiter));
  else w.append(hinweis("Weiter mit Enter oder Leertaste."), knopfMit(S.r + 1 < S.fenster.length ? "pfeil" : "krone", S.r + 1 < S.fenster.length ? "Nächste Runde" : "Zur Auswertung", "kr-haupt", weiter));
}
/* Namensschild eines Spielers: Wappen in Stammesfarbe, Name, Stamm, Punkte (Review G1). */
function namensSchild(p, cls, tag) {
  const sp = W.spieler[p], st = sp[2] ? W.stamm.get(sp[2]) : null, b = el(tag || "div", "kr-namensschild " + (cls || ""));
  const t = el("span", "txt"), kurz = /richtig/.test(cls || "");     // im Ergebnisband ist wenig Platz: ohne Dörfer
  t.append(el("b", null, sp[1]), el("small", null, (st ? "[" + st.tag + "]" : "ohne Stamm") + " · " + K.zahl(sp[4] || 0) + " Punkte" + (kurz ? "" : " · " + doerfer(sp[3] || 0))));
  b.append(schild(stammFarbe(sp[2]), sp[1], "gross"), t);
  return b;
}
/* „Wer wohnt hier?“: Die Antworten sind die Hauptsache und füllen die rechte Tafel, die Weltkarte kommt erst zur Auflösung. */
function werWahl() {
  const box = $("wahl");
  box.replaceChildren();
  S.wer.optionen.forEach((p, i) => {
    const b = namensSchild(p, "", "button");
    b.dataset.p = p;
    b.type = "button"; b.style.animationDelay = (0.08 + i * 0.07) + "s";
    b.prepend(el("span", "taste", String(i + 1)));
    b.addEventListener("click", () => werAntwort(p));
    box.appendChild(b);
  });
  box.hidden = false;
}
/* Ergebnisband über der Weltkarte: Medaille, Entfernung, Punktbalken bis 5.000 (Review F2, G2). */
function ergebnisBand() {
  const box = $("ergband"), e = S.erg[S.r];
  box.replaceChildren(); box.className = "kr-ergebnisband" + (G.modus === "wer" ? " wer" : "");
  if (!e) { box.hidden = true; return; }
  if (G.modus === "wer") {
    const ok = !!e.p, st = el("span", "stempel " + (ok ? "ja" : "nein"), ok ? "Richtig" : e.wahl < 0 ? "Zeit um" : "Falsch"), z = el("div", "zeile");
    st.prepend(zeichen(ok ? "haken" : "kreuz"));
    z.append(st, namensSchild(e.ziel, "richtig"));
    box.appendChild(z);
    if (!ok && e.wahl >= 0) { const g = el("div", "getippt"); g.append("Getippt: ", el("s", null, W.spieler[e.wahl][1])); box.appendChild(g); }
  } else {
    const med = K.medaille(e.p, e.max), z = el("div", "zeile"), txt = el("div", "txt");
    const titel = e.d == null ? "Kein Tipp" : e.d < 1 ? "Volltreffer!" : K.zahl(Math.round(e.d)) + (Math.round(e.d) === 1 ? " Feld daneben" : " Felder daneben");
    const unter = (e.d == null ? "Die Zeit ist abgelaufen." : e.d < 1 ? "Mitten ins gesuchte Gebiet." : "Ein Adelsgeschlecht wäre " + K.laufzeit(e.d, AG_MIN) + " Stunden unterwegs.") +
                  (e.max < K.MAX_PUNKTE ? " Möglich waren höchstens " + K.zahl(e.max) + "." : "");
    txt.append(el("b", null, titel), el("small", null, unter));
    const m = medaille(med);
    m.classList.add("gross"); if (!med) m.classList.add("leer");
    const pkt = el("b", "pkt");
    zaehlen(pkt, 0, e.p, RUHIG ? 0 : 1100, x => "+" + K.zahl(x));
    z.append(m, txt, pkt);
    const bal = el("div", "punktbalken"), fu = el("i", "m" + med);
    bal.appendChild(fu);
    [0.3, 0.6, 0.9].forEach((q, i) => { const k = el("s", "m" + (i + 1)); k.style.left = (q * 100) + "%"; bal.appendChild(k); });
    if (e.max < K.MAX_PUNKTE) { const gs = el("em"); gs.style.left = (e.max / K.MAX_PUNKTE * 100) + "%"; bal.appendChild(gs); }
    setTimeout(() => { fu.style.width = (e.p / K.MAX_PUNKTE * 100) + "%"; }, RUHIG ? 0 : 380);
    box.append(z, bal);
  }
  box.hidden = false;
  if (!RUHIG) { void box.offsetWidth; box.classList.add("an"); }
}
function aufdecken() {
  if (S.phase !== "runde" || S.stufe >= 3) return;
  S.stufe++;
  const f = S.fenster[S.r];
  S.sicht = S.stufe === 3 ? {x0: f.x0 - 5, y0: f.y0 - 5, gr: 20} : {x0: f.x0, y0: f.y0, gr: f.gr};
  S.farben = new Map();
  legende(); aktionen(); ausZeichnen();
}
/* Im Spiel führt kein Klick ohne Rückfrage hinaus (Review E5). */
function imSpiel() { return !!G && ["runde", "aufloesung", "warten"].includes(S.phase); }
async function aufgeben() {
  const spiel = imSpiel();
  if (!spiel) { zumStart(); return; }                               // aus dem Wartesaal geht es ohne Rückfrage zur Startseite, der Platz bleibt
  const lobby = G && G.live;
  const ok = await frage(lobby ? "Lobby verlassen?" : "Spiel aufgeben?",
    lobby ? "Das Spiel läuft ohne dich weiter, zurück kannst du nicht." : "Dieses Spiel wird nicht gewertet, deine bisherigen Punkte verfallen.",
    lobby ? "Lobby verlassen" : "Aufgeben", "Weiterspielen");
  if (ok) zumStart();
}
function zumStart() {
  zeitStoppen(); if (!imWartesaal()) liveSchliessen(); blaseWeg(); PROBE.an = false;   // aus dem Wartesaal heraus bleibt man in der Lobby
  S.phase = "start"; G = null;
  zeige("start"); startAktualisieren();
}

/* ---------- Ausschnitt zeichnen ---------- */
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
/* Dorfbild: eine kleine Siedlung in Schrägsicht, sechs Ausbaustufen nach Punkten wie auf der Karte im Spiel (unter 300,
   1.000, 3.000, 9.000, 11.000, darüber): Hütten, Zaun, Palisade, Steinmauer mit Türmen. Besitzerfarbe als Punkt oben links
   und als Ring am Boden, Bonusdörfer mit Schein. Eigene Zeichnung in eigenem Stil, bewusst kein Nachbau der Grafiken des
   Spiels (Dennis 20.12.2026 03:56 und 04:17, Entscheidung Claude zum Nachbau). */
function dorfStufe(p) { return p < 300 ? 1 : p < 1000 ? 2 : p < 3000 ? 3 : p < 9000 ? 4 : p < 11000 ? 5 : 6; }
const HUETTEN = [
  [[-0.32, 0.1], [0.3, -0.05]],
  [[-0.42, 0.05], [0.36, 0.2], [0.02, -0.38]],
  [[-0.46, -0.08], [0.44, 0.02], [0, -0.5], [-0.05, 0.42]],
  [[-0.54, -0.1], [0.54, -0.02], [-0.12, -0.56], [0.3, 0.42], [-0.38, 0.4]],
  [[-0.6, -0.1], [0.6, -0.04], [-0.3, -0.56], [0.28, -0.52], [-0.4, 0.4], [0.4, 0.42]],
  [[-0.64, -0.08], [0.64, -0.04], [-0.34, -0.58], [0.32, -0.56], [-0.46, 0.38], [0.46, 0.4], [0, 0.56]],
];
/* Ein Haus von schräg vorn: Wand, Giebeldach, kleine Tür. */
function huette(g, x, y, s, pal, lw, dach) {
  const w = s, h = s * 0.34, d = s * 0.4;
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.lineJoin = "round";
  g.fillStyle = pal.wand; g.beginPath(); g.rect(x - w / 2, y - h, w, h); g.fill(); g.stroke();
  g.fillStyle = dach; g.beginPath(); g.moveTo(x - w * 0.64, y - h + lw * 0.3); g.lineTo(x - w * 0.22, y - h - d); g.lineTo(x + w * 0.22, y - h - d); g.lineTo(x + w * 0.64, y - h + lw * 0.3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = pal.umriss; g.fillRect(x - w * 0.09, y - h * 0.62, w * 0.18, h * 0.62);
}
function wachturm(g, x, y, s, pal, lw, dach) {
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.lineJoin = "round";
  g.fillStyle = pal.stein; g.beginPath(); g.rect(x - s * 0.5, y - s * 0.95, s, s * 0.95); g.fill(); g.stroke();
  g.fillStyle = pal.stein2; g.fillRect(x + s * 0.08, y - s * 0.95 + lw / 2, s * 0.42 - lw / 2, s * 0.95 - lw);
  g.fillStyle = dach; g.beginPath(); g.moveTo(x - s * 0.7, y - s * 0.92); g.lineTo(x, y - s * 1.55); g.lineTo(x + s * 0.7, y - s * 0.92); g.closePath(); g.fill(); g.stroke();
}
/* Mauerform je Ausbaustufe (Dennis 20.12.2026 04:26: die Form ist das wichtigste Erkennungszeichen): rund bis Stufe 3, dann
   Sechseck, Siebeneck, Achteck, mit wachsender Zahl an Türmchen. Zuordnung der Stufen ist eine Annahme, bis Dennis sie bestätigt. */
const MAUER_ECKEN = [0, 0, 0, 6, 7, 8], MAUER_TUERME = [0, 0, 0, 3, 7, 8], MITTE_Y = [-0.01, -0.0112, -0.01, 0.0125, 0.0238, 0.0112];
function mauerEcken(mx, my, rx, ry, n) {
  const out = [];
  for (let k = 0; k < n; k++) { const a = Math.PI / 2 + Math.PI / n + 2 * Math.PI * k / n; out.push([mx + Math.cos(a) * rx, my + Math.sin(a) * ry]); }
  return out;
}
function mauerPfad(g, mx, my, rx, ry, n) {
  g.beginPath();
  if (!n) { g.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2); return; }
  mauerEcken(mx, my, rx, ry, n).forEach((p, k) => g[k ? "lineTo" : "moveTo"](p[0], p[1]));
  g.closePath();
}
function dorfZeichnen(g, sx, sy, c, farbe, d, pal, stark) {
  /* Genau mittig im Feld (Dennis 20.12.2026 05:32): MITTE_Y gleicht je Stufe aus, dass Gebäude über die Mauer ragen; die Werte
     sind an der tatsächlich gezeichneten Fläche ausgemessen (tools/dorfmitte, Abweichung unter 1 Prozent des Feldes). */
  const st = dorfStufe(d.punkte), mx = sx + c * 0.5, my = sy + c * (0.5 + MITTE_Y[st - 1]), lw = Math.max(1, c * 0.022), n = MAUER_ECKEN[st - 1];
  const rx = c * [0.2, 0.26, 0.3, 0.34, 0.37, 0.39][st - 1], ry = rx * 0.8, hoch = c * [0, 0.012, 0.04, 0.048, 0.056, 0.064][st - 1];
  const stein = st >= 4, wandf = stein ? pal.stein : pal.holz, wandd = stein ? pal.stein2 : pal.holz2;
  g.lineJoin = "round";
  if (d.bonus) {                                                    // Bonusdorf: heller Schein
    const s = g.createRadialGradient(mx, my, rx * 0.5, mx, my, rx * 1.7);
    s.addColorStop(0, pal.schein); s.addColorStop(1, "rgba(255,236,150,0)");
    g.fillStyle = s; ell(g, mx, my, rx * 1.7, ry * 2.2); g.fill();
  }
  g.fillStyle = "rgba(0,0,0,.26)"; mauerPfad(g, mx + c * 0.03, my + c * 0.06, rx * 1.14, ry * 1.2, n); g.fill();
  // Ring am Boden in der Farbe des Besitzers
  g.fillStyle = farbe; mauerPfad(g, mx, my + c * 0.012, rx * 1.17, ry * 1.22, n); g.fill();
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
  if (stark) { g.lineWidth = Math.max(2, c * 0.055); g.strokeStyle = pal.hell; mauerPfad(g, mx, my + c * 0.012, rx * 1.17 + c * 0.05, ry * 1.22 + c * 0.05, n); g.stroke(); }
  // Mauer als Körper: Außenwand unten, Hof oben eingesetzt
  if (st >= 3) {
    g.fillStyle = wandd; mauerPfad(g, mx, my, rx, ry, n); g.fill(); g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
    g.fillStyle = wandf; mauerPfad(g, mx, my - hoch, rx, ry, n); g.fill(); g.stroke();
    g.fillStyle = pal.boden; mauerPfad(g, mx, my - hoch, rx - c * 0.05, ry - c * 0.042, n); g.fill(); g.stroke();
    g.strokeStyle = pal.umriss; g.lineWidth = Math.max(1, lw * 0.8); g.beginPath();
    if (n) mauerEcken(mx, my, rx, ry, n).forEach(p => { if (p[1] > my - ry * 0.2) { g.moveTo(p[0], p[1] - hoch); g.lineTo(p[0], p[1]); } });       // Kanten der Vorderseite
    else for (let k = 1; k < 12; k++) { const a = Math.PI * k / 12, px = mx + Math.cos(a) * rx, py = my + Math.sin(a) * ry; g.moveTo(px, py - hoch + lw); g.lineTo(px, py - lw * 0.5); }
    g.stroke();
    g.fillStyle = pal.umriss; g.beginPath(); g.rect(mx - c * 0.035, my + ry * (n ? Math.cos(Math.PI / n) : 1) - hoch * 0.78, c * 0.07, hoch * 0.78); g.fill();          // Tor
  } else {
    g.fillStyle = pal.boden; ell(g, mx, my, rx, ry); g.fill(); g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
    if (st === 2) { g.setLineDash([c * 0.035, c * 0.03]); g.lineWidth = Math.max(1.5, c * 0.03); g.strokeStyle = pal.holz2; ell(g, mx, my, rx * 0.9, ry * 0.9); g.stroke(); g.setLineDash([]); }
  }
  // Gebäude und Türmchen von hinten nach vorn
  const hs = c * [0.17, 0.155, 0.14, 0.125, 0.115, 0.112][st - 1], dach = st >= 4 ? pal.ziegel : pal.dach, cy = my - hoch, bau = [];
  HUETTEN[st - 1].forEach(o => { const hy = cy + o[1] * (ry - c * 0.05) + hs * 0.3; bau.push({y: hy, f: () => huette(g, mx + o[0] * (rx - c * 0.07), hy, hs, pal, lw, dach)}); });
  if (st >= 4) bau.push({y: cy + hs * 0.35, f: () => {
    const s = hs * (st >= 5 ? 1.4 : 1.2), by = cy + hs * 0.35;
    huette(g, mx, by, s, pal, lw, pal.ziegel);
    if (st >= 5) {                                                  // Fahne in der Farbe des Besitzers
      g.lineWidth = lw; g.strokeStyle = pal.umriss; g.beginPath(); g.moveTo(mx, by - s * 0.74); g.lineTo(mx, by - s * 1.22); g.stroke();
      g.fillStyle = farbe; g.beginPath(); g.moveTo(mx, by - s * 1.22); g.lineTo(mx + s * 0.46, by - s * 1.07); g.lineTo(mx, by - s * 0.92); g.closePath(); g.fill(); g.stroke();
    }
  }});
  if (n) {
    const ecken = mauerEcken(mx, my, rx, ry, n), jede = MAUER_TUERME[st - 1] >= n ? 1 : 2, ts = c * (st === 6 ? 0.07 : 0.064);
    ecken.forEach((p, k) => { if (k % jede === 0) bau.push({y: p[1] + (p[1] > my ? 2 : -c), f: () => wachturm(g, p[0], p[1] + ts * 0.2, ts, pal, lw, pal.ziegel)}); });
  }
  bau.sort((a, b) => a.y - b.y).forEach(b => b.f());
  // Punkt des Besitzers oben links in der Ecke, außerhalb der Mitte
  if (d.ohnePunkt) return;
  g.fillStyle = farbe; g.strokeStyle = pal.umriss; g.lineWidth = Math.max(1, c * 0.028);
  ell(g, sx + c * 0.1, sy + c * 0.1, c * 0.07, c * 0.07); g.fill(); g.stroke();
}
/* Schlichte Kachel in der Farbe des Besitzers, Bonusdorf mit Punkt in der Ecke. */
function kachelZeichnen(g, sx, sy, c, farbe, d, pal, stark) {
  const r = c * 0.13, a = c - 2 * r, lw = Math.max(1, c * 0.03);
  const form = (x, y, w, rad) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, w, rad); else g.rect(x, y, w, w); };
  g.fillStyle = "rgba(0,0,0,.22)"; form(sx + r + c * 0.03, sy + r + c * 0.05, a, c * 0.09); g.fill();
  g.fillStyle = farbe; form(sx + r, sy + r, a, c * 0.09); g.fill();
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
  if (stark) { g.lineWidth = Math.max(2, c * 0.06); g.strokeStyle = pal.hell; form(sx + r - c * 0.05, sy + r - c * 0.05, a + c * 0.1, c * 0.12); g.stroke(); }
  if (d.bonus) { g.beginPath(); g.arc(sx + c - r, sy + r, c * 0.09, 0, Math.PI * 2); g.fillStyle = pal.gold; g.fill(); g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke(); }
}
/* Landschaft der Karte (Dennis 20.12.2026 04:03 bis 04:45): Wälder, Seen und Hügel an ihren echten Stellen, aus
   data/landschaft.json (0 Gras, 1 Wald, 2 See, 3 Hügel je Feld, in Abschnitten von 20 x 20). Der Sammler holt die Abschnitte
   nach und nach, was fehlt, bleibt Gras. Die Symbole sind eigene Zeichnungen. */
function landKlasse(x, y) {
  if (!LAND || x < 0 || y < 0) return 0;
  const n = LAND.n, a = LAND.abschnitte[Math.floor(x / n) + "_" + Math.floor(y / n)];
  return a ? a.charCodeAt((y % n) * n + (x % n)) - 48 : 0;
}
function baum(g, x, y, s, pal, lw) {
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.lineJoin = "round";
  g.fillStyle = pal.stamm; g.fillRect(x - s * 0.07, y - s * 0.16, s * 0.14, s * 0.18);
  g.fillStyle = pal.wald; g.beginPath(); g.moveTo(x - s * 0.36, y - s * 0.12); g.lineTo(x, y - s * 0.72); g.lineTo(x + s * 0.36, y - s * 0.12); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = pal.wald2; g.beginPath(); g.moveTo(x - s * 0.27, y - s * 0.48); g.lineTo(x, y - s); g.lineTo(x + s * 0.27, y - s * 0.48); g.closePath(); g.fill(); g.stroke();
}
function landZeichnen(g, sx, sy, c, kl, h, pal, nachbar) {
  const lw = Math.max(1, c * 0.02), r = k => ((h >>> k) % 1000) / 1000;
  if (kl === 1) {                                                   // Wald: Nadelbäume, von hinten nach vorn
    const orte = [[0.22, 0.42], [0.62, 0.36], [0.86, 0.56], [0.4, 0.68], [0.12, 0.86], [0.7, 0.92]];
    orte.forEach((o, i) => baum(g, sx + (o[0] + (r(i * 3) - 0.5) * 0.14) * c, sy + (o[1] + (r(i * 3 + 7) - 0.5) * 0.1) * c, c * (0.36 + r(i * 5 + 2) * 0.1), pal, lw));
  } else if (kl === 2) {                                            // See
    g.fillStyle = pal.wasser; g.strokeStyle = pal.ufer; g.lineWidth = Math.max(1.5, c * 0.045);
    g.beginPath(); g.ellipse(sx + c * 0.5, sy + c * 0.54, c * (nachbar.l || nachbar.r ? 0.5 : 0.42), c * 0.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = pal.welle; g.lineWidth = lw; g.beginPath();
    [[0.34, 0.48], [0.56, 0.6], [0.48, 0.42]].forEach(o => { g.moveTo(sx + o[0] * c, sy + o[1] * c); g.quadraticCurveTo(sx + (o[0] + 0.05) * c, sy + (o[1] - 0.04) * c, sx + (o[0] + 0.11) * c, sy + o[1] * c); });
    g.stroke();
  } else if (kl === 3) {                                            // Hügel
    g.lineWidth = lw; g.strokeStyle = pal.umriss; g.lineJoin = "round";
    [[0.36, 0.7, 0.34, 0.36], [0.66, 0.8, 0.3, 0.3]].forEach((o, i) => {
      g.fillStyle = i ? pal.huegel2 : pal.huegel;
      g.beginPath(); g.moveTo(sx + (o[0] - o[2]) * c, sy + o[1] * c); g.quadraticCurveTo(sx + o[0] * c, sy + (o[1] - o[3] * 2) * c, sx + (o[0] + o[2]) * c, sy + o[1] * c); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(sx + (o[0] - 0.05) * c, sy + (o[1] - o[3] * 0.72) * c); g.lineTo(sx + (o[0] + 0.02) * c, sy + (o[1] - o[3] * 0.4) * c); g.stroke();
    });
  }
}
function dorfFarbe(d, art) {
  if (d.p < 0) return PAL().barbar;
  if (art === "neutral") return PAL().neutral;
  if (art === "staemme") return stammFarbe(d.stammId);
  if (art === "wer") return d.p === S.wer.ziel ? PAL().gold : PAL().blass;
  return spielerFarbe(d.p);
}
function ausZeichnen() {
  const g = AUS.g, n = AUS.px;
  if (!g || !n || !S.sicht || !G) return;
  const v = S.sicht, c = n / v.gr, pal = PAL(), art = sichtArt(), fx0 = Math.floor(v.x0), fy0 = Math.floor(v.y0);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, n, n);
  for (let fy = fy0; fy <= fy0 + v.gr; fy++) {
    for (let fx = fx0; fx <= fx0 + v.gr; fx++) {
      const sx = (fx - v.x0) * c, sy = (fy - v.y0) * c, h = h2(fx, fy);
      g.fillStyle = pal.gras[h % 3];
      g.fillRect(Math.floor(sx), Math.floor(sy), Math.ceil(c) + 1, Math.ceil(c) + 1);
      g.strokeStyle = pal.halm; g.lineWidth = Math.max(1, c * 0.025);
      for (let k = 0; k < 3; k++) {
        const hx = sx + ((h >>> (k * 5 + 2)) % 97) / 97 * c, hy = sy + ((h >>> (k * 7 + 4)) % 89) / 89 * c;
        g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + c * 0.03, hy - c * 0.09); g.moveTo(hx + c * 0.05, hy); g.lineTo(hx + c * 0.07, hy - c * 0.07); g.stroke();
      }
    }
  }
  g.strokeStyle = pal.gitter; g.lineWidth = Math.max(1, AUS.dpr);
  g.beginPath();
  for (let i = 0; i <= v.gr + 1; i++) {
    const p = Math.round((fx0 + i - v.x0) * c) + 0.5, q = Math.round((fy0 + i - v.y0) * c) + 0.5;
    g.moveTo(p, 0); g.lineTo(p, n); g.moveTo(0, q); g.lineTo(n, q);
  }
  g.stroke();
  if (LAND) for (let fy = fy0; fy <= fy0 + v.gr; fy++) for (let fx = fx0; fx <= fx0 + v.gr; fx++) {
    const kl = landKlasse(fx, fy);
    if (kl && W.gitter[fy * 1000 + fx] < 0) landZeichnen(g, (fx - v.x0) * c, (fy - v.y0) * c, c, kl, h2(fx, fy), pal, {l: landKlasse(fx - 1, fy) === kl, r: landKlasse(fx + 1, fy) === kl});
  }
  K.fenster(W, fx0, fy0, v.gr + 1).forEach(i => {
    const d = K.dorf(W, i);
    (S.dorf === "kachel" ? kachelZeichnen : dorfZeichnen)(g, (d.x - v.x0) * c, (d.y - v.y0) * c, c, dorfFarbe(d, art), d, pal, i === S.hover);
  });
  const f = S.fenster[S.r];
  if (f && (v.gr !== f.gr || G.modus === "erkunden") && S.phase === "runde") {      // der gesuchte Ausgangspunkt
    g.setLineDash([c * 0.3, c * 0.2]); g.lineWidth = Math.max(2, AUS.dpr * 2); g.strokeStyle = pal.hell;
    g.strokeRect((f.x0 - v.x0) * c, (f.y0 - v.y0) * c, f.gr * c, f.gr * c);
    g.setLineDash([]);
  }
}
function tipInhalt(d) {
  const art = sichtArt();
  if (d.p < 0) return ["Barbarendorf", [["Punkte", K.zahl(d.punkte)]]];
  if (G.modus === "staemme" && art === "staemme") return [d.tag || "Ohne Stamm", d.stamm ? [["Stamm", d.stamm]] : []];
  const verdeckt = G.modus === "aufdecken" && S.phase === "runde" && S.stufe < 2, z = [];
  if (art === "spieler") z.push(["Spieler", d.spieler]);
  if (art === "spieler" || art === "staemme") z.push(["Stamm", d.tag || "ohne"]);
  z.push(["Punkte", K.zahl(d.punkte)]);
  if (d.bonus) z.push(["Bonusdorf", "ja"]);
  if (S.phase !== "runde") z.push(["Koordinaten", d.x + "|" + d.y]);
  return [verdeckt ? K.ziffernVerdecken(d.name) : d.name, z];
}
function ausMaus(ev) {
  if (!G || !S.sicht || AUS.zieh) return;
  const r = AUS.cv.getBoundingClientRect(), v = S.sicht, c = r.width / v.gr;
  const fx = Math.floor(v.x0 + (ev.clientX - r.left) / c), fy = Math.floor(v.y0 + (ev.clientY - r.top) / c);
  const i = fx >= 0 && fx < 1000 && fy >= 0 && fy < 1000 ? W.gitter[fy * 1000 + fx] : -1, tip = $("tip");
  if (i !== S.hover) { S.hover = i; ausZeichnen(); }
  if (i < 0) { tip.hidden = true; return; }
  const [kopfzeile, zeilen] = tipInhalt(K.dorf(W, i));
  tip.replaceChildren(el("b", null, kopfzeile));
  zeilen.forEach(([k, w]) => { const z = el("div"); z.append(el("span", null, k + ": "), w); tip.appendChild(z); });
  tip.hidden = false;
  const tx = ev.clientX - r.left + 16, ty = ev.clientY - r.top + 14;
  tip.style.left = Math.max(4, tx + tip.offsetWidth > r.width ? ev.clientX - r.left - tip.offsetWidth - 12 : tx) + "px";
  tip.style.top = Math.max(4, ty + tip.offsetHeight > r.height ? ev.clientY - r.top - tip.offsetHeight - 10 : ty) + "px";
}
function ausZiehen() {
  const cv = AUS.cv;
  cv.addEventListener("mousemove", ausMaus);
  cv.addEventListener("mouseleave", () => { $("tip").hidden = true; if (S.hover !== -1) { S.hover = -1; ausZeichnen(); } });
  cv.addEventListener("pointerdown", ev => {
    if (!G || G.modus !== "erkunden" || S.phase !== "runde") return;
    AUS.zieh = {x: ev.clientX, y: ev.clientY, x0: S.sicht.x0, y0: S.sicht.y0};
    cv.setPointerCapture(ev.pointerId); cv.classList.add("aktiv"); $("tip").hidden = true;
  });
  cv.addEventListener("pointermove", ev => {
    if (!AUS.zieh) return;
    const f = S.fenster[S.r], c = cv.getBoundingClientRect().width / S.sicht.gr;
    S.sicht.x0 = Math.max(f.x0 - UMSEHEN, Math.min(f.x0 + UMSEHEN, AUS.zieh.x0 - (ev.clientX - AUS.zieh.x) / c));
    S.sicht.y0 = Math.max(f.y0 - UMSEHEN, Math.min(f.y0 + UMSEHEN, AUS.zieh.y0 - (ev.clientY - AUS.zieh.y) / c));
    ausZeichnen();
  });
  const los = () => { if (!AUS.zieh) return; AUS.zieh = null; cv.classList.remove("aktiv"); legende(); ausZeichnen(); };
  cv.addEventListener("pointerup", los);
  cv.addEventListener("pointercancel", los);
}

/* ---------- Weltkarte ---------- */
function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
/* Die Weltkarte als gezeichnete Karte (Review E1, F1): Die Dichte der Dörfer liegt als weiche Tusche auf dem Pergament,
   je Feld gerechnet und zweimal weichgezeichnet, damit sie auch stark vergrößert nicht in Blöcke zerfällt. Darunter
   Wälder, Seen und Hügel, soweit der Sammler sie schon geholt hat, und Kontinente im Wechsel leicht getönt. Einzelne
   Dörfer bleiben bewusst unscharf: Die Karte lädt zum Schätzen ein, nicht zum Abzählen. */
function weich(a, m, r) {                                           // Kastenweichzeichner, erst waagrecht, dann senkrecht
  const t = new Float32Array(a.length), q = 1 / (2 * r + 1), k = i => Math.min(m - 1, Math.max(0, i));
  for (let y = 0; y < m; y++) {
    const o = y * m; let s = 0;
    for (let x = -r; x <= r; x++) s += a[o + k(x)];
    for (let x = 0; x < m; x++) { t[o + x] = s * q; s += a[o + k(x + r + 1)] - a[o + k(x - r)]; }
  }
  for (let x = 0; x < m; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[k(y) * m + x];
    for (let y = 0; y < m; y++) { a[y * m + x] = s * q; s += t[k(y + r + 1) * m + x] - t[k(y - r) * m + x]; }
  }
}
const LANDFARBE = {1: [70, 112, 50, 92], 2: [78, 128, 168, 150], 3: [150, 138, 84, 70]};
function ebene(art) {
  const key = art + (LAND ? "|land" : "");
  if (EBENEN[key]) return EBENEN[key];
  const pal = PAL(), m = MB.seite, N = m * m, farbig = art === "staemme", A = new Float32Array(N);
  const R = farbig ? new Float32Array(N) : null, Gr = farbig ? new Float32Array(N) : null, Bl = farbig ? new Float32Array(N) : null, cache = new Map();
  for (let i = 0; i < W.rows.length; i++) {
    const r = W.rows[i], x = ((r[0] / 1000) | 0) - MB.x0, y = r[0] % 1000 - MB.y0;
    if (x < 0 || y < 0 || x >= m || y >= m) continue;
    const k = y * m + x;
    A[k] = 1;
    if (farbig) {
      const sp = r[1] >= 0 ? W.spieler[r[1]] : null, hex = sp ? stammFarbe(sp[2]) : pal.barbar;
      if (!cache.has(hex)) cache.set(hex, rgb(hex));
      const c = cache.get(hex); R[k] = c[0]; Gr[k] = c[1]; Bl[k] = c[2];
    }
  }
  [2, 2].forEach(r => [A, R, Gr, Bl].forEach(f => { if (f) weich(f, m, r); }));
  const tusche = document.createElement("canvas"), tg = tusche.getContext("2d");
  tusche.width = tusche.height = m;
  const bild = tg.createImageData(m, m), tinte = rgb(pal.tinte);
  for (let k = 0; k < N; k++) {
    const a = A[k];
    if (a < 0.012) continue;
    const o = k * 4;
    if (farbig) { bild.data[o] = R[k] / a; bild.data[o + 1] = Gr[k] / a; bild.data[o + 2] = Bl[k] / a; }
    else { bild.data[o] = tinte[0]; bild.data[o + 1] = tinte[1]; bild.data[o + 2] = tinte[2]; }
    bild.data[o + 3] = (farbig ? 246 : 232) * (1 - Math.exp(-(farbig ? 4.6 : 3.8) * a));
  }
  tg.putImageData(bild, 0, 0);
  const n = m * 2, cv = document.createElement("canvas"), g = cv.getContext("2d");
  cv.width = cv.height = n;
  g.fillStyle = pal.pergament; g.fillRect(0, 0, n, n);
  const rand = K.zufall("pergament");
  for (let i = 0; i < 260; i++) {                                   // Flecken, damit das Pergament nicht glatt wirkt
    g.fillStyle = pal.fleck;
    ell(g, rand() * n, rand() * n, 20 + rand() * 90, 14 + rand() * 60); g.fill();
  }
  const f = n / m;
  g.fillStyle = "rgba(122,84,30,.06)";                              // Kontinente im Wechsel leicht getönt
  for (let ky = 0; ky < 10; ky++) for (let kx = 0; kx < 10; kx++) if ((kx + ky) % 2) g.fillRect((kx * 100 - MB.x0) * f, (ky * 100 - MB.y0) * f, 100 * f, 100 * f);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  if (LAND && LAND.abschnitte) {                                    // Landschaft grob eingefärbt, nur wo kein Dorf steht
    const land = document.createElement("canvas"), lg = land.getContext("2d"), ln = LAND.n;
    land.width = land.height = m;
    const lb = lg.createImageData(m, m);
    Object.keys(LAND.abschnitte).forEach(key => {
      const teil = key.split("_"), sx = +teil[0] * ln - MB.x0, sy = +teil[1] * ln - MB.y0, z = LAND.abschnitte[key];
      for (let j = 0; j < z.length; j++) {
        const kl = z.charCodeAt(j) - 48, x = sx + j % ln, y = sy + ((j / ln) | 0);
        if (!LANDFARBE[kl] || x < 0 || y < 0 || x >= m || y >= m || W.gitter[(y + MB.y0) * 1000 + x + MB.x0] >= 0) continue;
        const o = (y * m + x) * 4, c = LANDFARBE[kl];
        lb.data[o] = c[0]; lb.data[o + 1] = c[1]; lb.data[o + 2] = c[2]; lb.data[o + 3] = c[3];
      }
    });
    lg.putImageData(lb, 0, 0);
    g.globalAlpha = farbig ? 0.55 : 0.8; g.drawImage(land, 0, 0, n, n); g.globalAlpha = 1;
  }
  g.drawImage(tusche, 0, 0, n, n);
  EBENEN[key] = cv;
  return cv;
}
/* Zielfahne am gesuchten Gebiet: golden, mit Schwalbenschwanz, damit sie sich von den roten Tipps abhebt (Review F3). */
function zielFahne(g, x, y, dpr, k) {
  k = (k || 1) * dpr;
  g.lineJoin = "round";
  g.lineWidth = 2.2 * k; g.strokeStyle = "#1e1105";
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 30 * k); g.stroke();
  g.fillStyle = "#f0c02a"; g.lineWidth = 1.5 * k;
  g.beginPath(); g.moveTo(x, y - 30 * k); g.lineTo(x + 20 * k, y - 30 * k); g.lineTo(x + 14 * k, y - 24.5 * k); g.lineTo(x + 20 * k, y - 19 * k); g.lineTo(x, y - 19 * k); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#a8291a"; ell(g, x + 7 * k, y - 24.5 * k, 2.6 * k, 2.6 * k); g.fill();
  g.fillStyle = "#1e1105"; ell(g, x, y - 31 * k, 2 * k, 2 * k); g.fill();
}
function weltKlemmen() {
  WELT.z = Math.max(1, Math.min(MAX_ZOOM, WELT.z));
  const halb = MB.seite / WELT.z / 2;
  WELT.mx = Math.max(MB.x0 + halb, Math.min(MB.x0 + MB.seite - halb, WELT.mx));
  WELT.my = Math.max(MB.y0 + halb, Math.min(MB.y0 + MB.seite - halb, WELT.my));
}
function pinZeichnen(g, x, y, farbe, pal, dpr, k) {
  k = (k || 1) * dpr;
  g.lineWidth = 1.5 * k; g.strokeStyle = pal.umriss;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 20 * k); g.stroke();
  g.fillStyle = farbe;
  g.beginPath(); g.moveTo(x, y - 20 * k); g.lineTo(x + 13 * k, y - 15.5 * k); g.lineTo(x, y - 11 * k); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = pal.hell; ell(g, x, y, 4.5 * k, 4.5 * k); g.fill(); g.stroke();
  g.fillStyle = farbe; ell(g, x, y, 2.4 * k, 2.4 * k); g.fill();
}
function weltZeichnen() {
  const g = WELT.g, n = WELT.px;
  if (!g || !n || !MB) return;
  if (WELT.flug) {                                                  // Kamerafahrt zur Auflösung
    const fl = WELT.flug, a = Math.min(1, (performance.now() - fl.t0) / fl.dauer), w = a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
    WELT.z = Math.exp(Math.log(fl.z0) + (Math.log(fl.z1) - Math.log(fl.z0)) * w);
    WELT.mx = fl.mx0 + (fl.mx1 - fl.mx0) * w; WELT.my = fl.my0 + (fl.my1 - fl.my0) * w;
    weltKlemmen();
    if (a >= 1) WELT.flug = null;
  }
  const pal = PAL(), dpr = WELT.dpr, ppf = n / (MB.seite / WELT.z), links = WELT.mx - n / 2 / ppf, oben = WELT.my - n / 2 / ppf;
  const X = fx => (fx - links) * ppf, Y = fy => (fy - oben) * ppf;
  g.setTransform(1, 0, 0, 1, 0, 0);
  /* Nah herangezoomt werden die Blöcke scharf gezeichnet, sonst verschwimmt die Karte (Rückmeldung Dennis 20.12.2026 03:32). */
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  g.drawImage(ebene(G && G.karte === "staemme" ? "staemme" : "mono"), (links - MB.x0) * 2, (oben - MB.y0) * 2, n / ppf * 2, n / ppf * 2, 0, 0, n, n);
  // Kontinente
  g.strokeStyle = pal.gitterWelt; g.lineWidth = dpr; g.fillStyle = pal.schrift;
  g.font = "700 " + Math.round(12.5 * dpr) + "px Georgia, 'Palatino Linotype', serif"; g.textBaseline = "top";
  g.beginPath();
  for (let k = 0; k <= 1000; k += 100) {
    if (X(k) >= 0 && X(k) <= n) { g.moveTo(Math.round(X(k)) + 0.5, 0); g.lineTo(Math.round(X(k)) + 0.5, n); }
    if (Y(k) >= 0 && Y(k) <= n) { g.moveTo(0, Math.round(Y(k)) + 0.5); g.lineTo(n, Math.round(Y(k)) + 0.5); }
  }
  g.stroke();
  /* Kontinentnummern groß als Wasserzeichen in der Mitte (Review E1) */
  const ks = Math.max(16 * dpr, Math.min(110 * dpr, ppf * 100 * 0.3));
  g.font = "700 " + Math.round(ks) + "px Cinzel, Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  for (let ky = 0; ky < 10; ky++) for (let kx = 0; kx < 10; kx++) {
    const x = X(kx * 100 + 50), y = Y(ky * 100 + 50);
    if (x < ks * 0.9 || x > n - ks * 0.9 || y < ks * 0.4 || y > n - ks * 0.4) continue;
    g.lineWidth = Math.max(2, ks * 0.08); g.strokeStyle = "rgba(255,248,225,.22)"; g.strokeText("K" + ky + kx, x, y);
    g.fillStyle = "rgba(74,52,24,.17)"; g.fillText("K" + ky + kx, x, y);
  }
  g.textAlign = "left"; g.textBaseline = "top";
  // Auflösung: Linien wachsen vom Tipp zum Ziel, dann erscheint das Ziel mit einem Ring (Wunsch Dennis 20.12.2026 03:53)
  const f = S.fenster[S.r], offen = G && S.phase !== "runde" && S.phase !== "warten" && f, jetzt = performance.now();
  if (offen) {
    const a = RUHIG ? 1 : Math.max(0, Math.min(1, (jetzt - (S.aufZeit || 0)) / 850)), w = 1 - Math.pow(1 - Math.min(1, a / 0.7), 3);
    const zx = X(f.x0 + f.gr / 2), zy = Y(f.y0 + f.gr / 2);
    const linie = (p, farbe, breite) => {
      const px = X(p.x), py = Y(p.y);
      g.setLineDash([6 * dpr, 5 * dpr]); g.lineWidth = breite * dpr; g.strokeStyle = farbe;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + (zx - px) * w, py + (zy - py) * w); g.stroke(); g.setLineDash([]);
    };
    S.andere.forEach(p => linie(p, p.farbe, 1.4));
    if (S.pin) linie(S.pin, pal.pin, 2.2);
    const zr = $("zielring");
    if (a > 0.6) {
      const t = (a - 0.6) / 0.4, b = Math.max(f.gr * ppf, 10 * dpr);
      g.globalAlpha = t;
      g.fillStyle = "rgba(240,192,42,.28)"; g.fillRect(zx - b / 2, zy - b / 2, b, b);
      g.lineWidth = 4.5 * dpr; g.strokeStyle = pal.hell; g.strokeRect(zx - b / 2, zy - b / 2, b, b);
      g.lineWidth = 2.2 * dpr; g.strokeStyle = pal.ziel; g.strokeRect(zx - b / 2, zy - b / 2, b, b);
      zielFahne(g, zx, zy - b / 2 + 1 * dpr, dpr, Math.min(1.3, 0.8 + t * 0.4));
      g.globalAlpha = 1;
      if (zr && zx > -20 && zx < n + 20 && zy > -20 && zy < n + 20) {
        zr.hidden = false; zr.style.left = (zx / dpr) + "px"; zr.style.top = (zy / dpr) + "px"; zr.style.setProperty("--d", Math.round(b / dpr + 16) + "px");
      } else if (zr) zr.hidden = true;
    } else if (zr) zr.hidden = true;
    /* Funkenregen am Ziel, umso stärker, je mehr Punkte der Tipp bringt */
    const e = S.erg[S.r], tf = (jetzt - (S.aufZeit || 0) - 600) / 1300;
    if (!RUHIG && e && e.p > 0 && G.modus !== "wer" && tf > 0 && tf < 1) {
      const q = e.p / (e.max || K.MAX_PUNKTE), zahl = Math.round(8 + q * 46);
      for (let i = 0; i < zahl; i++) {
        const h = h2(i * 7 + 3, S.r * 13 + 5), w0 = (h % 6283) / 1000, tempo = (40 + (h >>> 8) % 90) * (0.5 + q) * dpr;
        const fx = zx + Math.cos(w0) * tempo * tf, fy = zy + Math.sin(w0) * tempo * tf + 70 * dpr * tf * tf - 18 * dpr * tf;
        g.globalAlpha = Math.max(0, 1 - tf * tf);
        g.fillStyle = (h >>> 5) % 3 ? pal.gold : (q >= 0.9 ? "#fff6c9" : pal.pin);
        const gr = (1.6 + (h >>> 12) % 3) * dpr * (1 - tf * 0.5);
        g.beginPath(); g.moveTo(fx, fy - gr * 1.6); g.lineTo(fx + gr, fy); g.lineTo(fx, fy + gr * 1.6); g.lineTo(fx - gr, fy); g.closePath(); g.fill();
      }
      g.globalAlpha = 1;
    }
    S.andere.forEach(p => pinZeichnen(g, X(p.x), Y(p.y), p.farbe, pal, dpr, 0.78));
  }
  if (S.pin) {
    const t = jetzt - (S.pinZeit || 0), px = X(S.pin.x), py = Y(S.pin.y);
    let dy = 0;
    if (!RUHIG && t < 240) { const q = t / 240; dy = -(1 - q * q) * 24 * dpr; }
    if (!RUHIG && t >= 180 && t < 640) {                              // der Tipp landet: ein Ring läuft aus
      const q = (t - 180) / 460;
      g.globalAlpha = 1 - q; g.lineWidth = 2 * dpr; g.strokeStyle = pal.pin; ell(g, px, py, 4 * dpr + q * 18 * dpr, (4 * dpr + q * 18 * dpr) * 0.6); g.stroke(); g.globalAlpha = 1;
    }
    pinZeichnen(g, px, py + dy, pal.pin, pal, dpr);
  }
  /* Zierrand wie auf alten Karten: Leiste mit abwechselnden Feldern, zugleich ein Maßstab (Review E1) */
  const kante = 6 * dpr, schritt = ppf * 10 >= 8 * dpr ? 10 : ppf * 50 >= 8 * dpr ? 50 : 100;
  g.fillStyle = "#f4e4bc";
  g.fillRect(0, 0, n, kante); g.fillRect(0, n - kante, n, kante); g.fillRect(0, 0, kante, n); g.fillRect(n - kante, 0, kante, n);
  g.fillStyle = "#3a2508";
  for (let k = Math.floor(links / schritt) * schritt; k < links + n / ppf; k += schritt) {
    if (((k / schritt) % 2 + 2) % 2) continue;
    const a0 = Math.max(0, X(k)), a1 = Math.min(n, X(k + schritt));
    if (a1 > a0) { g.fillRect(a0, 0, a1 - a0, kante / 2); g.fillRect(a0, n - kante / 2, a1 - a0, kante / 2); }
  }
  for (let k = Math.floor(oben / schritt) * schritt; k < oben + n / ppf; k += schritt) {
    if (((k / schritt) % 2 + 2) % 2) continue;
    const a0 = Math.max(0, Y(k)), a1 = Math.min(n, Y(k + schritt));
    if (a1 > a0) { g.fillRect(0, a0, kante / 2, a1 - a0); g.fillRect(n - kante / 2, a0, kante / 2, a1 - a0); }
  }
  g.strokeStyle = "#3a2508"; g.lineWidth = Math.max(1, dpr);
  g.strokeRect(kante + 0.5, kante + 0.5, n - 2 * kante - 1, n - 2 * kante - 1);
  g.strokeRect(kante / 2, kante / 2, n - kante, n - kante);
  // Windrose und Maßstab
  const mass = [100, 50, 20, 10].find(m => m * ppf <= n * 0.3) || 10, mx = n - 14 * dpr, my = n - 16 * dpr;
  g.globalAlpha = 0.86; g.fillStyle = pal.pergament;
  g.fillRect(mx - mass * ppf - 8 * dpr, my - 24 * dpr, mass * ppf + 16 * dpr, 32 * dpr);
  g.globalAlpha = 1;
  g.fillStyle = pal.schrift; g.strokeStyle = pal.schrift; g.lineWidth = dpr;
  g.lineWidth = 2 * dpr; g.beginPath(); g.moveTo(mx - mass * ppf, my - 4 * dpr); g.lineTo(mx - mass * ppf, my); g.lineTo(mx, my); g.lineTo(mx, my - 4 * dpr); g.stroke();
  g.font = "700 " + Math.round(11 * dpr) + "px Georgia, 'Palatino Linotype', serif"; g.textAlign = "right"; g.textBaseline = "bottom";
  g.fillText(mass + " Felder", mx, my - 6 * dpr); g.textAlign = "left";
}
function weltFeld(ev) {
  const r = WELT.cv.getBoundingClientRect(), ppf = r.width / (MB.seite / WELT.z);
  return {x: WELT.mx + (ev.clientX - r.left - r.width / 2) / ppf, y: WELT.my + (ev.clientY - r.top - r.height / 2) / ppf, ppf};
}
function zoomen(faktor, ev) {
  WELT.flug = null;
  const vor = ev ? weltFeld(ev) : null;
  WELT.z *= faktor; weltKlemmen();
  if (vor) { const nach = weltFeld(ev); WELT.mx += vor.x - nach.x; WELT.my += vor.y - nach.y; weltKlemmen(); }
  weltZeichnen();
}
/* Der Kompass in der Ecke der Weltkarte zeigt zur Maus (Spielerei, Wunsch Dennis 20.12.2026 06:39). Die Nadel dreht
   immer den kurzen Weg, die Federung macht CSS. */
const NADEL = {w: 0};
function nadelDrehen(ziel) {
  const n = $("nadel");
  if (!n) return;
  const d = ((ziel - NADEL.w) % 360 + 540) % 360 - 180;
  NADEL.w += d;
  n.style.transform = "rotate(" + NADEL.w.toFixed(1) + "deg)";
}
function nadelZiel(ev) {
  const k = $("kompass");
  if (!k) return;
  const r = k.getBoundingClientRect(), dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < r.width / 2) return;
  nadelDrehen(Math.atan2(dx, -dy) * 180 / Math.PI);
}
function klecks(ev) {
  if (RUHIG) return;
  const r = WELT.cv.getBoundingClientRect(), k = el("i", "kr-klecks");
  k.style.left = (ev.clientX - r.left) + "px"; k.style.top = (ev.clientY - r.top) + "px";
  k.style.setProperty("--dreh", Math.round(Math.random() * 360) + "deg");
  $("rahmen-welt").appendChild(k);
  setTimeout(() => k.remove(), 900);
}
function weltBedienen() {
  const cv = WELT.cv;
  cv.addEventListener("pointerdown", ev => { WELT.flug = null; WELT.zieh = {x: ev.clientX, y: ev.clientY, mx: WELT.mx, my: WELT.my, bewegt: false}; cv.setPointerCapture(ev.pointerId); });
  cv.addEventListener("pointermove", ev => {
    nadelZiel(ev);
    const z = WELT.zieh;
    if (!z) return;
    const dx = ev.clientX - z.x, dy = ev.clientY - z.y;
    if (!z.bewegt && Math.abs(dx) + Math.abs(dy) < 5) return;
    z.bewegt = true;
    const ppf = cv.getBoundingClientRect().width / (MB.seite / WELT.z);
    WELT.mx = z.mx - dx / ppf; WELT.my = z.my - dy / ppf; weltKlemmen(); weltZeichnen();
  });
  cv.addEventListener("pointerup", ev => {
    const z = WELT.zieh;
    WELT.zieh = null;
    if (!z || z.bewegt || !G || S.phase !== "runde" || G.modus === "wer") return;
    const p = weltFeld(ev);
    S.pin = {x: Math.max(MB.x0, Math.min(MB.x0 + MB.seite, p.x)), y: Math.max(MB.y0, Math.min(MB.y0 + MB.seite, p.y))};
    S.pinZeit = performance.now();
    klecks(ev); ton("fahne");
    aktionen(); weltAnim(700);
  });
  cv.addEventListener("pointercancel", () => { WELT.zieh = null; });
  cv.addEventListener("pointerleave", () => nadelDrehen(0));
  cv.addEventListener("wheel", ev => { ev.preventDefault(); zoomen(ev.deltaY < 0 ? 1.25 : 0.8, ev); }, {passive: false});
  $("zoom-rein").addEventListener("click", () => zoomen(1.4));
  $("zoom-raus").addEventListener("click", () => zoomen(1 / 1.4));
  $("zoom-0").addEventListener("click", () => { WELT.flug = null; WELT.z = 1; weltKlemmen(); weltZeichnen(); });
}
function groesse() {
  if (typeof namenBald === "function") setTimeout(namenBald, 0);       // Größen ändern sich, Namen neu einpassen
  if ($("spiel").hidden) return;
  /* Das Spielfeld ist das größte Bild (Review E2): Die Karten werden so groß, wie Breite und Höhe es zulassen, die Legende
     steht als schmale Spalte neben dem Ausschnitt. Gemessen wird, wo der Rahmen wirklich beginnt. */
  const bu = $("buehne"), ta = $("tafel-aus"), cs = getComputedStyle(ta), bs = getComputedStyle(bu), schmal = window.innerWidth < 900;
  $("stammlegende").hidden = !G || G.karte !== "staemme";
  const neben = Math.round(Math.max(170, Math.min(240, window.innerWidth * 0.115)));
  const stamm = $("stammlegende").hidden ? 0 : Math.round(Math.max(120, Math.min(150, window.innerWidth * 0.075)));
  bu.style.setProperty("--kr-neben", neben + "px"); bu.style.setProperty("--kr-neben-stamm", stamm + "px");
  $("tafel-welt").classList.toggle("mitleg", !!stamm);
  const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), rand = 16, lueck = schmal ? 0 : parseFloat(bs.columnGap) || 26;
  const innen = bu.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight);
  const nachBreite = schmal ? innen - pad - rand - neben : (innen - lueck - 2 * pad - 2 * rand - neben - stamm) / 2;
  const oben = $("rahmen-aus").getBoundingClientRect().top + window.scrollY;
  const nachHoehe = schmal ? 640 : window.innerHeight - oben - rand - parseFloat(cs.paddingBottom) - 16;
  const seite = Math.floor(Math.max(260, Math.min(nachBreite, nachHoehe, 940)));
  bu.style.setProperty("--kr-seite", seite + "px");
  $("spiel").style.setProperty("--kr-breite", (schmal ? innen : 2 * (seite + rand + pad + 2) + neben + stamm + lueck) + "px");
  [AUS, WELT].forEach(c => {
    c.dpr = Math.min(window.devicePixelRatio || 1, 2); c.css = seite; c.px = Math.round(seite * c.dpr);
    if (c.cv.width !== c.px) c.cv.width = c.cv.height = c.px;
  });
  if (G && S.sicht) legende();
  ausZeichnen(); weltZeichnen();
}

/* ---------- Auswertung ---------- */
function ort(f) { return K.kontinent(f.x0 + f.gr / 2, f.y0 + f.gr / 2) + " · " + f.x0 + "|" + f.y0; }
/* Kleine Weltkarte mit allen Zielen und Tipps eines Spiels, wie ein eingeklebtes Kartenblatt: Tinte auf Pergament, Windrose,
   die gesuchten Gebiete als goldgefasste Marken. Die Runden werden nacheinander nachgespielt. */
function miniKarte(erg) {
  const fig = el("figure", "kr-mini"), rahmen = el("div", "blatt"), cv = el("canvas"), dpr = Math.min(window.devicePixelRatio || 1, 2), css = 560, n = Math.round(css * dpr), u = n / 300;
  cv.width = cv.height = n;
  const g = cv.getContext("2d"), pal = PAL(), ppf = n / MB.seite, X = x => (x - MB.x0) * ppf, Y = y => (y - MB.y0) * ppf, t0 = performance.now() + 700;
  /* Grund einmal zeichnen: Pergament, Dörfer als blasse Tinte, Gitter, Windrose, dunkle Ränder */
  const grund = document.createElement("canvas"); grund.width = grund.height = n;
  const q = grund.getContext("2d");
  const pg = q.createRadialGradient(n * .4, n * .35, n * .1, n * .5, n * .5, n * .75);
  pg.addColorStop(0, "#f6e9c4"); pg.addColorStop(1, "#dcc187");
  q.fillStyle = pg; q.fillRect(0, 0, n, n);
  q.globalAlpha = 0.42; q.globalCompositeOperation = "multiply"; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = "high";
  q.drawImage(ebene("staemme", false), 0, 0, n, n);
  q.globalAlpha = 1; q.globalCompositeOperation = "source-over";
  q.strokeStyle = "rgba(92,58,18,.3)"; q.lineWidth = u * 0.8; q.setLineDash([3 * u, 3 * u]); q.beginPath();
  for (let k = 100; k < 1000; k += 100) { q.moveTo(X(k), 0); q.lineTo(X(k), n); q.moveTo(0, Y(k)); q.lineTo(n, Y(k)); }
  q.stroke(); q.setLineDash([]);
  const rx = n - 30 * u, ry = 30 * u, rr = 19 * u;                // Windrose oben rechts
  q.save(); q.translate(rx, ry); q.globalAlpha = 0.85;
  q.strokeStyle = "#5c3a0e"; q.lineWidth = u; q.beginPath(); q.arc(0, 0, rr * 0.62, 0, Math.PI * 2); q.stroke();
  for (let k = 0; k < 8; k++) {
    const l = k % 2 ? rr * 0.55 : rr, b = k % 2 ? rr * 0.12 : rr * 0.18;
    q.beginPath(); q.moveTo(0, -l); q.lineTo(b, 0); q.lineTo(-b, 0); q.closePath();
    q.fillStyle = k === 0 ? "#a8291a" : k % 2 ? "#8a6a2e" : "#3a2508"; q.fill(); q.rotate(Math.PI / 4);
  }
  q.rotate(Math.PI / 4 * 0); q.fillStyle = "#3a2508"; q.font = "700 " + Math.round(9 * u) + "px Georgia, serif"; q.textAlign = "center"; q.textBaseline = "middle";
  q.fillText("N", 0, -rr - 6 * u); q.restore();
  const vg = q.createRadialGradient(n / 2, n / 2, n * .42, n / 2, n / 2, n * .74);
  vg.addColorStop(0, "rgba(90,52,12,0)"); vg.addColorStop(1, "rgba(90,52,12,.42)");
  q.fillStyle = vg; q.fillRect(0, 0, n, n);
  const bild = () => {
    const t = RUHIG ? 1e9 : performance.now() - t0;
    g.drawImage(grund, 0, 0);
    g.font = "700 " + Math.round(10.5 * u) + "px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    erg.forEach((e, i) => {
      if (!e) return;
      const a = Math.max(0, Math.min(1, (t - i * 520) / 480)), zx = X(e.f.x0 + e.f.gr / 2), zy = Y(e.f.y0 + e.f.gr / 2);
      if (a <= 0) return;
      if (e.pin) {
        const px = X(e.pin.x), py = Y(e.pin.y), w = 1 - Math.pow(1 - a, 3);
        g.setLineDash([4 * u, 3 * u]); g.lineWidth = 1.6 * u; g.strokeStyle = "rgba(168,41,26,.85)";
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + (zx - px) * w, py + (zy - py) * w); g.stroke(); g.setLineDash([]);
        g.fillStyle = pal.pin; g.strokeStyle = "#fff6e0"; g.lineWidth = 1.2 * u; ell(g, px, py, 3.6 * u, 3.6 * u); g.fill(); g.stroke();
      }
      if (a < 0.6 && e.pin) return;
      const gr = 8.6 * u * (a < 1 ? 1 + (1 - a) * 0.9 : 1);
      g.fillStyle = "rgba(40,22,4,.35)"; ell(g, zx + u, zy + 1.6 * u, gr, gr); g.fill();
      g.fillStyle = "#3a2508"; g.strokeStyle = "#e0b021"; g.lineWidth = 2 * u; ell(g, zx, zy, gr, gr); g.fill(); g.stroke();
      g.fillStyle = "#fbe9b0"; g.fillText(String(i + 1), zx, zy + 0.5 * u);
    });
    if (t < erg.length * 520 + 600 && cv.isConnected) requestAnimationFrame(bild);
  };
  rahmen.appendChild(cv);
  fig.append(rahmen, el("figcaption", null, erg.some(e => e && e.pin) ? "Nummern: die gesuchten Gebiete. Rote Punkte: deine Tipps." : "Nummern: die gesuchten Gebiete."));
  requestAnimationFrame(bild);
  setTimeout(bild, 1200 + erg.length * 520);
  return fig;
}
/* Konfetti über der Urkunde: ein einziger Schauer aus Papierschnipseln, Goldflittern und Bändchen, die im Fallen trudeln.
   Jedes Stück bekommt Drift, Drehung und Dauer als Variablen; bewegt wird nur transform und opacity. */
function konfetti(wo) {
  const reg = el("div", "kr-regen"), farben = ["#e0b021", "#c8402c", "#f6ecc8", "#1f3f99", "#2e7d32", "#f3d768"];
  for (let i = 0; i < 42; i++) {
    const s = el("i", ["", "flitter", "band"][i % 3]), z = (i * 37) % 100;
    s.style.left = ((i * 2.41 + (i % 5) * 1.3) % 100) + "%";
    s.style.background = farben[(i * 5) % farben.length];
    s.style.setProperty("--x", ((z - 50) * 2.2).toFixed(0) + "px");
    s.style.setProperty("--r", (360 + (i * 47) % 540) + "deg");
    s.style.setProperty("--d", (2.6 + (i % 7) * 0.22).toFixed(2) + "s");
    s.style.animationDelay = (((i * 7) % 17) / 10).toFixed(1) + "s";
    reg.appendChild(s);
  }
  wo.appendChild(reg);
  requestAnimationFrame(() => reg.style.setProperty("--fall", Math.max(240, reg.clientHeight - 26) + "px"));   // die Schnipsel landen auf dem Blatt, nicht darunter
  setTimeout(() => reg.remove(), 6500);
}
/* Rangzeichen als kleine Bilder: Wegweiser, Stiefel, Auge, Kompass, Krone (Rangfortschritt auf der Urkunde). */
const RANGBILD = [
  '<path d="M12.5 34.5c3-2.4 12-2.4 15 0" fill="#7d9a3e" stroke="#3f5418" stroke-width="1.1"/><path d="M15 34l-1.2-3.4M17.4 34l-.2-4M24 34l1.2-3.6M22 34l.3-3" stroke="#3f5418" stroke-width="1" stroke-linecap="round"/>' +
  '<path d="M18.8 6.5h2.4v27.5h-2.4z" fill="#8a5426" stroke="#3a2508" stroke-width="1"/><path d="M21 9h10.5l3.3 3.4-3.3 3.4H21z" fill="#e0b070" stroke="#3a2508" stroke-width="1.2" stroke-linejoin="round"/>' +
  '<path d="M19 17.5H8.6l-3.3 3.4 3.3 3.4H19z" fill="#cf9550" stroke="#3a2508" stroke-width="1.2" stroke-linejoin="round"/><path d="M23.4 12.4h6.4M10.4 20.9h6.2" stroke="#6b4310" stroke-width="1" stroke-linecap="round" stroke-dasharray="2.2 1.2"/>',
  '<path d="M14.5 6h10v14.6l6.6 4.2c1.9 1.2 2.9 2.7 2.9 4.9V32H8v-5.6c0-1.9.9-2.9 2-3.8l4.5-3.4z" fill="#9a5f2c" stroke="#3a2508" stroke-width="1.3" stroke-linejoin="round"/>' +
  '<path d="M13.6 5.5h11.8v4.6H13.6z" fill="#6b3d17" stroke="#3a2508" stroke-width="1.1"/><path d="M8 29.6h26V33H8z" fill="#3a2508"/><path d="M14.6 15.3h9.9" stroke="#3a2508" stroke-width="2.6"/>' +
  '<rect x="17.2" y="13.6" width="4.4" height="3.4" rx=".6" fill="none" stroke="#f3d768" stroke-width="1.1"/><path d="M24.4 21.6l2 1.4M26.6 20.2l2 1.4" stroke="#f6ecc8" stroke-width="1" stroke-linecap="round"/><path d="M17 11.8v4" stroke="rgba(255,230,180,.5)" stroke-width="1.6" stroke-linecap="round"/>',
  '<path d="M4 20c4-6.6 9.6-9.6 16-9.6S32 13.4 36 20c-4 6.6-9.6 9.6-16 9.6S8 26.6 4 20z" fill="#fbf3dc" stroke="#3a2508" stroke-width="1.4" stroke-linejoin="round"/>' +
  '<circle cx="20" cy="20" r="6.4" fill="#3a7ca5" stroke="#1d3c52" stroke-width="1"/><circle cx="20" cy="20" r="2.9" fill="#14202a"/><circle cx="22.1" cy="17.8" r="1.5" fill="#fff"/>' +
  '<path d="M9.2 13.4l-1.9-2.5M14.2 11l-1.1-2.9M20 10.1V7M25.8 11l1.1-2.9M30.8 13.4l1.9-2.5" stroke="#3a2508" stroke-width="1.3" stroke-linecap="round"/>',
  '<circle cx="20" cy="5.4" r="2.3" fill="none" stroke="#4a300c" stroke-width="1.5"/><circle cx="20" cy="21" r="14" fill="#d9a62e" stroke="#4a300c" stroke-width="1.4"/><circle cx="20" cy="21" r="11" fill="#f6ecc8" stroke="#4a300c" stroke-width="1"/>' +
  '<path d="M20 11.6v2.4M20 28v2.4M10.6 21H13M27 21h2.4" stroke="#4a300c" stroke-width="1.2" stroke-linecap="round"/><g transform="rotate(28 20 21)"><path d="M20 12.2l3.1 8.8h-6.2z" fill="#b3261e" stroke="#4a0d06" stroke-width=".7" stroke-linejoin="round"/><path d="M20 29.8l3.1-8.8h-6.2z" fill="#3a2508"/></g>' +
  '<circle cx="20" cy="21" r="1.7" fill="#f0d97a" stroke="#4a300c" stroke-width=".8"/><path d="M11 16.5a10 10 0 0 1 5-4.6" stroke="#fff" stroke-width="1.2" opacity=".7" fill="none" stroke-linecap="round"/>',
  '<path d="M7 29.5L5 12.5l8 6.2 7-11 7 11 8-6.2-2 17z" fill="#f0c02a" stroke="#6b4a08" stroke-width="1.4" stroke-linejoin="round"/><path d="M7 29.5h26v4.3H7z" fill="#d1a21a" stroke="#6b4a08" stroke-width="1.2"/>' +
  '<circle cx="20" cy="22.6" r="2.5" fill="#c8402c" stroke="#6b4a08" stroke-width=".8"/><circle cx="12.6" cy="24.4" r="1.7" fill="#1f3f99"/><circle cx="27.4" cy="24.4" r="1.7" fill="#1f3f99"/>' +
  '<circle cx="5" cy="12.5" r="1.9" fill="#f0c02a" stroke="#6b4a08" stroke-width=".8"/><circle cx="20" cy="7.4" r="2.1" fill="#f0c02a" stroke="#6b4a08" stroke-width=".8"/><circle cx="35" cy="12.5" r="1.9" fill="#f0c02a" stroke="#6b4a08" stroke-width=".8"/>' +
  '<path d="M9.3 16.5l1.6 10.5" stroke="#fff6c9" stroke-width="1.3" opacity=".75" stroke-linecap="round"/><path d="M9 31.6h22" stroke="#fff3b0" stroke-width=".9" opacity=".6"/>'
];
/* Rangfortschritt als Reiseroute auf der Karte: Die Stationen sind Medaillons mit den Rangzeichen, der zurückgelegte Weg ist mit roter
   Tinte gezogen, der Weg zum nächsten Rang ist so weit eingezeichnet, wie die Punkte reichen; der heutige Rang leuchtet. */
let ROUTE_NR = 0;
function rangLeiter(stufe, anteil) {
  const box = el("div", "kr-route"), n = K.RAENGE.length, abst = 66, x0 = 21, y = 22, id = "kr-routeclip" + (++ROUTE_NR);
  const px = i => x0 + i * abst, bogen = i => (i % 2 ? 9 : -9);
  const seg = i => "M" + px(i) + " " + y + "Q" + (px(i) + abst / 2) + " " + (y + bogen(i)) + " " + px(i + 1) + " " + y;
  let svg = '<svg class="weg" viewBox="0 0 ' + (px(n - 1) + x0) + ' 44" aria-hidden="true"><defs><clipPath id="' + id + '"><rect class="zieh" x="0" y="0" width="' + (px(n - 1) + x0) + '" height="44"/></clipPath></defs>';
  for (let i = 0; i < n - 1; i++) svg += '<path class="spur" d="' + seg(i) + '"/>';
  let tinte = "";
  for (let i = 0; i < Math.min(stufe, n - 1); i++) tinte += '<path class="tinte" d="' + seg(i) + '"/>';
  if (stufe < n - 1 && anteil > 0.04) {
    const t = (23 + Math.min(1, anteil) * (abst - 40)) / abst, a = px(stufe), c = px(stufe) + abst / 2, e = px(stufe + 1), cy = y + bogen(stufe);
    const bx = (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * e, by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * y;
    const qx = (1 - t) * a + t * c, qy = (1 - t) * y + t * cy;           // Teilkurve nach de Casteljau
    tinte += '<path class="tinte teil" d="M' + a + " " + y + "Q" + qx.toFixed(1) + " " + qy.toFixed(1) + " " + bx.toFixed(1) + " " + by.toFixed(1) + '"/><circle class="spitze" cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="2.6"/>';
  }
  box.innerHTML = svg + '<g clip-path="url(#' + id + ')">' + tinte + "</g></svg>";
  box.style.width = (px(n - 1) + x0) + "px";
  K.RAENGE.forEach((r, i) => {
    const s = el("span", "sprosse" + (i < stufe ? " war" : i === stufe ? " ist" : ""));
    s.title = r.name; s.style.left = px(i) + "px";
    s.style.animationDelay = (0.55 + i * 0.13) + "s";
    s.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + RANGBILD[i] + "</svg>";
    box.appendChild(s);
  });
  return box;
}
/* Wachssiegel der Urkunde: unregelmäßig geflossener Lack mit eingeprägtem Ring und Umschrift, dahinter zwei Seidenbänder
   mit Schwalbenschwanz. Die Zahl liegt als Text darüber und zählt hoch. */
const WACHSRAND = (() => {
  const n = 46, p = [];
  for (let k = 0; k < n; k++) {
    const w = k / n * Math.PI * 2, r = 64 + 2.1 * Math.sin(k * 1.73) + 1.5 * Math.sin(k * 0.61 + 2) + (Math.abs(w - 2.1) < 0.18 ? 4.5 : 0) + (Math.abs(w - 0.9) < 0.14 ? 3 : 0);
    p.push([70 + Math.cos(w) * r, 70 + Math.sin(w) * r]);
  }
  const m = (a, b) => ((a[0] + b[0]) / 2).toFixed(1) + " " + ((a[1] + b[1]) / 2).toFixed(1);
  let d = "M" + m(p[n - 1], p[0]);
  for (let k = 0; k < n; k++) d += "Q" + p[k][0].toFixed(1) + " " + p[k][1].toFixed(1) + " " + m(p[k], p[(k + 1) % n]);
  return d + "Z";
})();
function wachsSiegel() {
  const band = (x) => '<g transform="translate(' + x + ' 0)"><path d="M-12 96h24l9 92-12.5-11-12.5 13z" fill="url(#kr-wband)" stroke="#4a0d06" stroke-width="1.1" stroke-linejoin="round"/>' +
    '<path d="M-8.5 98l7.6 80M8.5 98l7.4 76" stroke="#e8c24a" stroke-width="1" stroke-dasharray="3 2" opacity=".75"/><path d="M-1 96l3 82" stroke="rgba(0,0,0,.18)" stroke-width="5"/></g>';
  return '<svg class="wachs" viewBox="0 0 140 200" aria-hidden="true"><defs>' +
    '<radialGradient id="kr-wlack" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#e2654b"/><stop offset=".42" stop-color="#b3301f"/><stop offset="1" stop-color="#6a1208"/></radialGradient>' +
    '<radialGradient id="kr-wmulde" cx="62%" cy="68%" r="72%"><stop offset="0" stop-color="#c33c27"/><stop offset="1" stop-color="#861a0c"/></radialGradient>' +
    '<linearGradient id="kr-wband" x1="0" x2="1"><stop offset="0" stop-color="#7a160a"/><stop offset=".45" stop-color="#c8402c"/><stop offset=".6" stop-color="#d9583f"/><stop offset="1" stop-color="#861a0c"/></linearGradient>' +
    '<path id="kr-wring" d="M70 70m-55.5 0a55.5 55.5 0 1 1 111 0a55.5 55.5 0 1 1-111 0"/></defs>' +
    '<g transform="rotate(16 70 96)">' + band(58) + '</g><g transform="rotate(-16 70 96)">' + band(82) + "</g>" +
    '<path d="' + WACHSRAND + '" fill="url(#kr-wlack)" stroke="#5a0f06" stroke-width="1"/>' +
    '<path d="' + WACHSRAND + '" fill="none" stroke="rgba(255,190,160,.35)" stroke-width="1.6" transform="translate(-1 -1.2)"/>' +
    '<circle cx="70" cy="70" r="49" fill="url(#kr-wmulde)"/><circle cx="70" cy="70" r="49" fill="none" stroke="rgba(40,4,0,.45)" stroke-width="2.4" transform="translate(-1 -1)"/>' +
    '<circle cx="70" cy="70" r="49" fill="none" stroke="rgba(255,196,170,.4)" stroke-width="1.4" transform="translate(1.1 1.2)"/>' +
    '<circle cx="70" cy="70" r="61.5" fill="none" stroke="rgba(255,200,180,.28)" stroke-width="1"/>' +
    '<text class="umschrift" font-size="9.6"><textPath href="#kr-wring" startOffset="0" textLength="346" lengthAdjust="spacing">STÄMMEGUESSR · WELT 259 · STÄMMEGUESSR · WELT 259 ·</textPath></text>' +
    '<circle cx="70" cy="70" r="43" fill="none" stroke="rgba(255,200,180,.32)" stroke-width="1" stroke-dasharray=".1 4.2" stroke-linecap="round"/>' +
    '<ellipse cx="46" cy="32" rx="20" ry="9" fill="#fff" opacity=".16" transform="rotate(-32 46 32)"/></svg>';
}
/* Bestwert oder Rangaufstieg: Lichtstrahlen hinter dem Siegel und Funken, die beim Aufdrücken nach außen fliegen (einmalig). */
function siegelFeiern(s) {
  if (RUHIG) return;
  s.classList.add("feiert");
  s.prepend(el("i", "strahlen"));
  for (let i = 0; i < 12; i++) {
    const f = el("i", "glanz"), w = i / 12 * Math.PI * 2 + 0.3, r = 92 + (i % 3) * 22;
    f.style.setProperty("--dx", (Math.cos(w) * r).toFixed(0) + "px"); f.style.setProperty("--dy", (Math.sin(w) * r).toFixed(0) + "px");
    f.style.animationDelay = (0.62 + (i % 4) * 0.05) + "s";
    s.appendChild(f);
  }
}
/* Stempel der Kartenkammer neben der Unterschrift: Tinte mit Lücken, schräg aufgesetzt. */
let STEMPEL_NR = 0;
function stempel(tag) {
  const s = el("span", "kr-tintenstempel"), id = "kr-stp" + (++STEMPEL_NR);
  s.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="' + id + 'r" d="M50 50m-35 0a35 35 0 1 1 70 0a35 35 0 1 1-70 0"/>' +
    '<filter id="' + id + 'f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="' + (STEMPEL_NR * 7 % 50) + '"/>' +
    '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.9"/><feComposite in="SourceGraphic" operator="in"/></filter></defs>' +
    '<g filter="url(#' + id + 'f)" fill="none" stroke="currentColor"><circle cx="50" cy="50" r="46" stroke-width="3.6"/><circle cx="50" cy="50" r="41.5" stroke-width="1.3"/><circle cx="50" cy="50" r="27.5" stroke-width="1.6"/>' +
    '<text font-size="9.4" letter-spacing=".8" fill="currentColor" stroke="none"><textPath href="#' + id + 'r" textLength="216" lengthAdjust="spacing">KARTENKAMMER · WELT 259 ·</textPath></text>' +
    '<path d="M30 41h40M30 61h40" stroke-width="1"/><text x="50" y="38" text-anchor="middle" font-size="6.6" letter-spacing=".9" fill="currentColor" stroke="none">BEGLAUBIGT</text>' +
    '<text class="datum" x="50" y="55" text-anchor="middle" font-size="11" fill="currentColor" stroke="none">' + datumDe(tag).slice(0, 6) + '</text>' +
    '<text class="datum" x="50" y="70" text-anchor="middle" font-size="8.4" fill="currentColor" stroke="none">' + tag.slice(0, 4) + "</text></g></svg>";
  return s;
}
/* Kopf der Urkunde: Wachssiegel mit Bändern, Rang mit Zierinitiale, Reiseroute der Ränge. */
function urkunde(titel, siegel, ueberschrift, text, rangStufe, fehlt, anteil) {
  const p = el("section", "panel kr-urkunde"), b = el("div", "body"), k = el("div", "kr-urkopf"), s = el("div", "kr-siegel"), u = el("div", "kr-urtext");
  const zahl = el("b");
  if (siegel.zahl != null) zaehlen(zahl, 0, siegel.zahl, 1100); else zahl.textContent = siegel.text;
  s.innerHTML = wachsSiegel();
  s.append(el("i", "aufprall"), zahl, el("span", null, siegel.unter));
  const zeile = el("div", "kr-rangzeile"), h = el("h3");
  const erstes = /^\p{L}/u.test(ueberschrift) ? ueberschrift[0] : "";
  if (erstes) h.append(el("span", "initiale", erstes), ueberschrift.slice(1)); else h.textContent = ueberschrift;
  if (rangStufe != null) h.title = ueberschrift;
  zeile.appendChild(h);
  u.append(zeile, el("p", null, text));
  if (rangStufe != null) { u.appendChild(rangLeiter(rangStufe, anteil || 0)); if (fehlt) u.appendChild(el("p", "kr-fehlt", fehlt)); }
  k.append(s, u); b.appendChild(k);
  p.append(band(titel), b);
  $("ende").replaceChildren(p);
  return b;
}
/* Rundenzeile der Urkunde (Review H6): Medaille vorn, Kontinent groß, Entfernung als Wort, Koordinaten klein dahinter. */
function abstandWort(d) { return d == null ? "kein Tipp" : d < 1 ? "Volltreffer" : d < 6 ? "fast getroffen" : d < 20 ? "knapp daneben" : d < 50 ? "nah dran" : d < 120 ? "daneben" : "weit daneben"; }
function rundenZeile(i, ort, ortKlein, dist, distKlein, anteil, med, rechts, gut) {
  const z = el("div", "kr-rz"), bal = el("span", "balken"), fuell = el("i"), o = el("span", "ort"), w = el("span", "dist");
  z.style.animationDelay = (0.25 + i * 0.12) + "s";
  bal.appendChild(fuell);
  if (gut != null) fuell.className = gut ? "gut" : "schlecht";
  setTimeout(() => { fuell.style.width = Math.max(0, Math.min(100, anteil * 100)) + "%"; }, RUHIG ? 0 : 420 + i * 120);
  o.append(el("b", null, ort), el("small", null, ortKlein));
  w.append(el("b", null, dist), el("small", null, distKlein));
  med.classList.add("vorn");
  const pkt = el("b", "pkt", rechts), wert = /^[0-9.]+$/.test(rechts) ? +rechts.replace(/\./g, "") : null;
  if (wert && !RUHIG) { pkt.textContent = "0"; setTimeout(() => zaehlen(pkt, 0, wert, 800), 420 + i * 120); }   // Punkte zählen mit dem Balken hoch
  if (med.title === MEDNAME[3]) med.classList.add("glaenzt");                // Goldmedaillen bekommen einen Glanzlauf
  z.append(el("span", "nr", String(i + 1)), med, o, w, bal, pkt);
  return z;
}
function ende() {
  zeitStoppen();
  S.phase = "ende";
  const wer = G.modus === "wer", pl = S.erg.map(e => e.p), summe = pl.reduce((s, p) => s + p, 0), n = S.erg.length;
  const max = wer ? n : n * K.MAX_PUNKTE, e = {modus: G.modus, startwert: G.startwert, zeit: G.zeit, gebiet: G.gebiet, stamm: G.stamm, karte: G.karte, stufe: G.stufe};
  if (S.tag && (lesen("k259-staemmeguessr-tag") || {}).tag !== S.tag)
    merken("k259-staemmeguessr-tag", {tag: S.tag, erg: S.erg.map(x => ({x0: x.f.x0, y0: x.f.y0, d: x.d, p: x.p, px: x.pin ? Math.round(x.pin.x) : null, py: x.pin ? Math.round(x.pin.y) : null}))});
  const r = K.rang(summe, max), beste = lesen("k259-staemmeguessr-best") || {}, vorher = beste[G.modus] || 0, neuBest = !S.gezeigt && summe > vorher;
  if (neuBest) { beste[G.modus] = summe; merken("k259-staemmeguessr-best", beste); }
  /* Gefeiert wird nur Verdientes (Review H4): Bestwert erst ab dem zweiten Spiel, Konfetti erst ab der Hälfte der Punkte. */
  const feiern = neuBest && vorher > 0, aufstieg = feiern && K.rang(vorher, max).stufe < r.stufe;
  const naechst = K.RAENGE[r.stufe + 1], anteil = naechst ? (summe / max - K.RAENGE[r.stufe].ab) / (naechst.ab - K.RAENGE[r.stufe].ab) : 1;
  const b = urkunde("Auswertung · " + MODI[G.modus].name + (S.tag ? " vom " + datumDe(S.tag) : ""),
                    wer ? {text: summe + " / " + n, unter: "richtig"} : {zahl: summe, unter: "Punkte"}, r.name,
                    wer ? "Du hast " + summe + " von " + n + " Spielern erkannt." : K.zahl(summe) + " von " + K.zahl(max) + " Punkten. " + einstText(e) + ".",
                    r.stufe, r.fehlt ? "Noch " + (wer ? r.fehlt + (r.fehlt === 1 ? " Treffer" : " Treffer") : K.zahl(r.fehlt) + " Punkte") + " bis zum Rang „" + r.naechster + "“." : "Höher geht es nicht.", anteil);
  const liste = el("div", "kr-runden" + (wer ? " zwei ohnebalken" : ""));
  S.erg.forEach((x, i) => {
    const kont = K.kontinent(x.f.x0 + x.f.gr / 2, x.f.y0 + x.f.gr / 2), koord = x.f.x0 + "|" + x.f.y0;
    if (wer) {
      const ok = !!x.p, m = el("span", "kr-med " + (ok ? "ja" : "nein"));
      m.appendChild(zeichen(ok ? "haken" : "kreuz"));
      liste.appendChild(rundenZeile(i, W.spieler[x.ziel][1], kont + " · " + koord, x.wahl < 0 ? "keine Antwort" : ok ? "erkannt" : "verwechselt",
                                    x.wahl >= 0 && !ok ? "getippt: " + W.spieler[x.wahl][1] : "", 1, m, ok ? "richtig" : "falsch", ok));
    } else {
      const d = x.d == null ? null : Math.round(x.d);
      liste.appendChild(rundenZeile(i, kont, koord, abstandWort(x.d), d == null ? "" : d === 1 ? "1 Feld" : K.zahl(d) + " Felder",
                                    x.p / (x.max || K.MAX_PUNKTE), medaille(K.medaille(x.p, x.max || K.MAX_PUNKTE)), K.zahl(x.p)));
    }
  });
  b.append(liste, miniKarte(S.erg));
  if (feiern || r.stufe >= 3) ton("fanfare", 3, 0.4);
  if (feiern) { const nb = el("div", "kr-neubest" + (aufstieg ? " aufstieg" : "")); nb.append(zeichen(aufstieg ? RANGZEICHEN[r.stufe] : "krone"), aufstieg ? "Neuer Rang erreicht" : "Neuer Bestwert in " + MODI[G.modus].name); b.querySelector(".kr-urtext").appendChild(nb); }
  if (aufstieg) b.querySelector(".kr-route .ist").classList.add("neu");
  if (feiern || r.stufe >= 3) siegelFeiern(b.querySelector(".kr-siegel"));
  if (((feiern && summe >= max * 0.5) || r.stufe >= 3) && !RUHIG) konfetti(b.parentNode);
  /* Eine Hauptaktion (Review H1): Rot für weiterspielen, Messing für die Rangliste, „Zum Start“ leise.
     Unterschrift und Platz gehören zur Urkunde, nicht zu den Knöpfen (Review H2, H3). */
  const kn = el("div", "kr-knoepfe"), zurListe = K.ranglisteListe(G), art = S.tag ? "tag" : "best", mitListe = L.verfuegbar();
  if (S.tag) {
    if (mitListe) kn.append(knopfMit("pokal", "Zur Tageswertung", "kr-haupt", () => halleZeigen("tag", null, S.tag)));
    kn.appendChild(knopfMit("haus", "Zum Start", mitListe ? "kr-leise" : "kr-haupt", zumStart));
  } else {
    kn.appendChild(knopfMit("nochmal", "Noch eine Runde", "kr-haupt", () => { S.modus = G.modus; spielBeginnen(); }));
    if (mitListe) kn.appendChild(knopfMit("pokal", "Zur Rangliste", "kr-messing", () => halleZeigen(art, zurListe, null)));
    kn.appendChild(knopfMit("haus", "Zum Start", "kr-leise", zumStart));
  }
  if (mitListe) {
    const sig = el("div", "kr-unterschrift"), platz = el("div", "kr-platz");
    platz.hidden = true;
    b.querySelector(".kr-urtext").appendChild(sig);
    b.querySelector(".kr-urkopf").insertBefore(platz, b.querySelector(".kr-urtext"));
    if (!S.gezeigt) ergebnisMelden(pl, summe, sig, platz);
    else {
      const ich = ichRang();
      if (ich) sig.appendChild(gezeichnet(ich.name));
      if (ich && S.tag) { const t = S.tag; L.Rangliste.tag(t).then(d => { const tab = K.ranglisteOrdnen(d), z = tab.find(x => x.k === ich.k); if (z && platz.isConnected) platzZeigen(platz, z.platz, tab.length, "Tageswertung"); }).catch(() => {}); }
    }
  }
  kn.appendChild(stempel(S.tag || K.tagBerlin()));                   // Stempel der Kartenkammer unten rechts auf dem Blatt
  b.appendChild(kn);
  zeige("ende");
}
function tagZeigen(alt) {
  S.modus = "tag"; S.tag = alt.tag;
  G = {modus: "tag", startwert: K.tagesStartwert(alt.tag), zeit: 0, gebiet: "welt", stamm: 0, karte: "mono", runden: 5, D: W.D, live: false};
  S.erg = alt.erg.map(x => ({f: {x0: x.x0, y0: x.y0, gr: 10}, d: x.d, p: x.p, max: K.MAX_PUNKTE, pin: x.px != null ? {x: x.px, y: x.py} : null}));
  S.fenster = S.erg.map(x => x.f);
  S.gezeigt = true; ende(); S.gezeigt = false;
}

/* ---------- Rangliste (Wunsch Dennis 20.12.2026 06:39; Entscheidungen 1a, 2b, 3a) ----------
   Tageswertung der Tagesrunde und Bestenliste je Spielart. Den Namen legt man einmal fest, danach landet jedes
   Ergebnis von selbst in der Liste. Die Liste wird geblättert, nie gescrollt. */
const HALLE = {art: "tag", liste: "klassik", zeit: 0, karte: "mono", datum: null, seite: 0, daten: [], vergleich: null, laeuft: 0};
const LISTENNAME = {klassik: "Klassisch", aufdecken: "Aufdecken", erkunden: "Erkunden", staemme: "Stämme", "wer-leicht": "Wer wohnt hier? · Leicht", "wer-mittel": "Wer wohnt hier? · Mittel", "wer-schwer": "Wer wohnt hier? · Schwer"};
function ichRang() { const r = lesen("k259-staemmeguessr-rang"); return r && r.k && r.name ? r : null; }
function rangFarbe(k) { return LOBBYFARBEN[K.hashText(String(k)) % LOBBYFARBEN.length]; }
function tagVerschieben(tag, d) { const t = new Date(tag + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 10); }
/* Ein Spielername für Rangliste und Lobby (Review B8, Anmerkung Dennis zu H2). Er gehört einer Kennung; ein Geheimnis im
   Browser schützt Name und Einträge (Dennis 3a), der Übertragungscode aus beiden holt ihn auf ein anderes Gerät. */
async function rangAnmelden(roh) {
  const name = K.ranglisteName(roh);
  if (!name) throw new Error("Bitte 2 bis 20 Zeichen, ohne Punkt, #, $, eckige Klammern und Schrägstrich.");
  const belegt = await L.Rangliste.nameBelegt(name).catch(() => null);
  const alt = lesen("k259-staemmeguessr-rang") || {};
  if (belegt && belegt !== alt.k) throw new Error("Diesen Namen trägt schon jemand. Bitte wähle einen anderen.");
  const ich = alt.k && !alt.name ? {k: alt.k, g: alt.g || L.neuesGeheim()} : {k: L.neueId(), g: L.neuesGeheim()};
  merken("k259-staemmeguessr-rang", ich);
  await L.Rangliste.anmelden(ich, name);
  const fertig = {k: ich.k, g: ich.g, name};
  merken("k259-staemmeguessr-rang", fertig); NAMEN.zeit = 0; spielerWappen();
  return fertig;
}
/* Ältere Einträge ohne Geheimnis bekommen es beim ersten Schreiben nachgetragen. */
async function sicherGeheim(ich) {
  if (!ich || ich.g) return ich;
  const neu = Object.assign({}, ich, {g: L.neuesGeheim()});
  await L.Rangliste.geheimNachtragen(neu);
  merken("k259-staemmeguessr-rang", neu);
  return neu;
}
async function rangUmbenennen(roh) {
  const ich = await sicherGeheim(ichRang()), name = K.ranglisteName(roh);
  if (!name) throw new Error("Bitte 2 bis 20 Zeichen, ohne Punkt, #, $, eckige Klammern und Schrägstrich.");
  if (name === ich.name) return ich;
  if (name.toLowerCase() !== ich.name.toLowerCase()) {
    const belegt = await L.Rangliste.nameBelegt(name).catch(() => null);
    if (belegt && belegt !== ich.k) throw new Error("Diesen Namen trägt schon jemand. Bitte wähle einen anderen.");
  }
  const sp = await L.Rangliste.spieler(ich.k).catch(() => null);
  await L.Rangliste.umbenennen(ich, ich.name, name, (sp && sp.seit) || Date.now());
  const neu = Object.assign({}, ich, {name});
  merken("k259-staemmeguessr-rang", neu); NAMEN.zeit = 0;
  return neu;
}
function uebertragungsCode(ich) { return (ich.k + ich.g).toUpperCase().match(/.{1,4}/g).join("-"); }
async function codeUebernehmen(roh) {
  const z = String(roh || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (z.length !== 28) throw new Error("Der Code hat 28 Zeichen in Vierergruppen, etwa ABCD-EFGH-…");
  const ich = {k: z.slice(0, 12), g: z.slice(12)};
  try { await L.Rangliste.pruefen(ich); } catch (e) { throw new Error(e.message === "HTTP 401" ? "Dieser Code passt zu keinem Spieler." : "Das hat nicht geklappt. Bitte versuch es gleich noch einmal."); }
  const sp = await L.Rangliste.spieler(ich.k).catch(() => null);
  if (!sp || !sp.name) throw new Error("Zu diesem Code gibt es keinen Namen.");
  const neu = {k: ich.k, g: ich.g, name: sp.name};
  merken("k259-staemmeguessr-rang", neu);
  return neu;
}
/* Aktuelle Namen aller Spieler, damit Umbenennungen auch in älteren Einträgen erscheinen; höchstens einmal je Minute geholt. */
const NAMEN = {daten: {}, zeit: 0};
async function namenHolen() {
  if (Date.now() - NAMEN.zeit < 60000) return NAMEN.daten;
  try { NAMEN.daten = (await L.Rangliste.alleSpieler()) || {}; NAMEN.zeit = Date.now(); } catch (e) { /* alte Namen bleiben */ }
  return NAMEN.daten;
}
/* Eingabe mit Feder und Unterschriftslinie statt weißem Standardfeld (Review B8, H2). */
function feld(platzhalter, wert, aria) {
  const f = el("input", "sg-feld");
  f.type = "text"; f.maxLength = 20; f.placeholder = platzhalter; f.value = wert || ""; f.setAttribute("aria-label", aria || platzhalter); f.autocomplete = "off"; f.spellcheck = false;
  return f;
}
function namensFormular(fertig, text, knopfText, unter) {
  const box = el("div", "sg-namensform"), f = feld("Dein Name", (lesen("k259-staemmeguessr-name") || "").slice(0, 20), "Dein Spielername"), meld = el("span", "kr-meldung");
  const los = knopfMit("feder", knopfText || "Eintragen", "kr-messing", async () => {
    los.disabled = true; meld.textContent = "";
    try { const r = await rangAnmelden(f.value); fertig(r); } catch (e) { meld.textContent = e.message.startsWith("HTTP") ? "Das hat nicht geklappt. Bitte versuch es gleich noch einmal." : e.message; los.disabled = false; }
  });
  f.addEventListener("keydown", ev => { if (ev.key === "Enter") los.click(); });
  box.append(el("b", null, text || "Trag dich in die Rangliste ein"), hinweis(unter || "Ein Name für Rangliste und Lobby. Einmal festlegen, danach zählt jedes Ergebnis von selbst."), f, los, meld);
  return box;
}
/* Unterschrift auf der Urkunde: der Name in Handschrift auf der Linie. */
function gezeichnet(name) { const g = el("div", "kr-gez"); g.append(el("span", null, "gez."), el("b", null, name)); return g; }
/* Platz als Medaille neben dem Siegel; die Zahl zählt hoch, unter den ersten zehn mit Lorbeer (Review H3). */
function platzZeigen(box, platz, von, wo) {
  box.replaceChildren();
  const m = el("div", "medaille" + (platz <= 10 ? " lorbeer" : "") + (platz <= 3 ? " p" + platz : "")), zahl = el("b");
  m.appendChild(zahl);
  box.append(m, el("span", "wo", wo), el("span", "von", "von " + von));
  box.hidden = false;
  zaehlen(zahl, Math.min(von, platz + 25), platz, RUHIG ? 0 : 1300, x => Math.round(x) + ".");
}
/* Nach dem Spiel: Ergebnis eintragen, wenn es zählt. Ohne Namen wird die Urkunde unterschrieben, danach nachgetragen (Review H2). */
async function ergebnisMelden(pl, summe, sig, platzBox) {
  const liste = K.ranglisteListe(G), tag = S.tag, wer = G.modus === "wer";
  sig.replaceChildren();
  if (!liste && !tag) { sig.appendChild(hinweis(G.ausLink ? "Herausforderungen per Link zählen nicht für die Rangliste." : "Für die Bestenliste zählen nur Spiele auf der ganzen Welt.")); return; }
  let ich = ichRang();
  if (!ich) {
    const form = namensFormular(() => ergebnisMelden(pl, summe, sig, platzBox), "Unterschreibe die Urkunde", "Unterschreiben", "und sieh deinen Platz in der Rangliste. Der Name gilt auch für die Lobby.");
    form.classList.add("unterschrift");
    sig.appendChild(form);
    return;
  }
  const zeile = el("p", "sg-rangmeldung kr-wartet", "Wird in die Rangliste eingetragen");
  sig.append(gezeichnet(ich.name), zeile);
  const e = {n: ich.name, p: summe};
  if (!wer) e.r = pl.slice(0, 5);
  if (liste && !wer) e.z = G.zeit || 0;
  try {
    ich = await sicherGeheim(ich);
    if (tag) {
      await L.Rangliste.tagEintragen(tag, ich, e);
      TAGPLATZ.tag = null; merken("k259-staemmeguessr-neu", 1);
      const tab = K.ranglisteOrdnen(await L.Rangliste.tag(tag)), z = tab.find(x => x.k === ich.k);
      zeile.className = "sg-rangmeldung"; zeile.replaceChildren(zeichen("pokal"), "In der Tageswertung eingetragen.");
      if (z) platzZeigen(platzBox, z.platz, tab.length, "Tageswertung");
    } else {
      const alt = await L.Rangliste.eigener(liste, ich.k).catch(() => null);
      zeile.className = "sg-rangmeldung";
      if (alt && alt.p >= summe) {
        zeile.replaceChildren(zeichen("pokal"), "Dein Bestwert in der Bestenliste bleibt " + (wer ? alt.p + " richtig" : K.zahl(alt.p) + " Punkte") + ".");
        return;
      }
      await L.Rangliste.eintragen(liste, ich, e);
      merken("k259-staemmeguessr-neu", 1);
      const tab = K.ranglisteOrdnen(await L.Rangliste.bestenliste(liste)), z = tab.find(x => x.k === ich.k);
      zeile.classList.add("neu");
      zeile.replaceChildren(zeichen("pokal"), "Neuer Bestwert in der Bestenliste.");
      if (z) platzZeigen(platzBox, z.platz, tab.length, "Bestenliste");
    }
  } catch (err) {
    zeile.className = "sg-rangmeldung";
    zeile.replaceChildren(tag ? "Für heute steht schon ein Ergebnis in der Tageswertung." : "Die Rangliste ist gerade nicht erreichbar.");
  }
}
function halleZeigen(art, liste, datum) {
  if (!L.verfuegbar()) return;
  merken("k259-staemmeguessr-neu", null); $("halle-auf").classList.remove("neu");
  zeitStoppen(); if (!imWartesaal()) liveSchliessen(); G = null; S.phase = "halle";
  if (art) HALLE.art = art;
  const teil = K.ranglisteTeilen(liste);                             // Liste je Zeitlimit (Dennis 1c)
  if (teil) { HALLE.liste = teil.basis; HALLE.zeit = teil.zeit; HALLE.karte = teil.karte; }
  else if (!liste) { HALLE.zeit = K.ZEITEN.indexOf(S.zeit) >= 0 ? S.zeit : 0; HALLE.karte = K.KARTENLISTE.hasOwnProperty(S.karte) ? S.karte : "mono"; }
  HALLE.datum = datum || K.tagBerlin(); HALLE.seite = 0; HALLE.vergleich = null;
  zeige("halle");
  halleLaden();
}
async function halleLaden() {
  const nr = ++HALLE.laeuft;
  document.querySelectorAll(".sg-reiterleiste button").forEach(t => t.setAttribute("aria-selected", String(t.dataset.art === HALLE.art)));
  halleWahl();
  $("halle-liste").replaceChildren(el("p", "sg-halle-leer kr-wartet", "Die Liste wird geholt"));
  $("halle-treppchen").replaceChildren(); $("halle-ich").replaceChildren(); $("halle-blaettern").hidden = true;
  let daten = [];
  try {
    const [roh, namen] = await Promise.all([HALLE.art === "tag" ? L.Rangliste.tag(HALLE.datum) : L.Rangliste.bestenliste(halleSchluessel()), namenHolen()]);
    daten = K.ranglisteOrdnen(roh);
    daten.forEach(e => { if (namen[e.k] && namen[e.k].name) e.n = namen[e.k].name; });   // umbenannte Spieler erscheinen mit neuem Namen
  }
  catch (e) { if (nr === HALLE.laeuft) $("halle-liste").replaceChildren(el("p", "sg-halle-leer", "Die Rangliste ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal.")); return; }
  if (nr !== HALLE.laeuft) return;
  HALLE.daten = daten;
  halleStatistik(); halleTreppchen(); halleIch(); halleKnoepfe(); halleListe(false);
}
/* Schlüssel der gezeigten Bestenliste: Spielart, Weltkarte (außer bei Wer wohnt hier?), Zeitlimit */
function halleSchluessel() { return HALLE.liste + (HALLE.liste.startsWith("wer") ? "" : K.KARTENLISTE[HALLE.karte] || "") + "-" + HALLE.zeit; }
function halleWahl() {
  const box = $("halle-wahl");
  box.replaceChildren();
  if (HALLE.art === "tag") {
    const heute = K.tagBerlin(), z = el("div", "sg-datumwahl");
    const zur = knopf("‹", "sg-pfeilknopf", () => { HALLE.datum = tagVerschieben(HALLE.datum, -1); HALLE.seite = 0; HALLE.vergleich = null; halleLaden(); });
    const vor = knopf("›", "sg-pfeilknopf", () => { HALLE.datum = tagVerschieben(HALLE.datum, 1); HALLE.seite = 0; HALLE.vergleich = null; halleLaden(); });
    zur.setAttribute("aria-label", "Vortag"); vor.setAttribute("aria-label", "Nächster Tag"); vor.disabled = HALLE.datum >= heute;
    z.append(zur, el("b", null, HALLE.datum === heute ? "Heute, " + datumDe(HALLE.datum) : HALLE.datum === tagVerschieben(heute, -1) ? "Gestern, " + datumDe(HALLE.datum) : datumDe(HALLE.datum)), vor);
    box.appendChild(z);
    return;
  }
  const modi = el("div", "sg-listenwahl");
  ["klassik", "aufdecken", "erkunden", "staemme", "wer"].forEach(m => {
    const b = el("button", "sg-listenkarte"), an = m === "wer" ? HALLE.liste.startsWith("wer") : HALLE.liste === m;
    b.type = "button"; b.setAttribute("aria-pressed", String(an)); b.title = MODI[m].name;
    b.innerHTML = '<svg viewBox="0 0 120 80" aria-hidden="true">' + KARTENBILD[m] + "</svg>";
    b.appendChild(el("span", null, m === "wer" ? "Wer wohnt hier?" : MODI[m].name));
    b.addEventListener("click", () => { HALLE.liste = m === "wer" ? (HALLE.liste.startsWith("wer") ? HALLE.liste : "wer-mittel") : m; HALLE.seite = 0; halleLaden(); });
    modi.appendChild(b);
  });
  box.appendChild(modi);
  if (HALLE.liste.startsWith("wer")) {
    const st = el("div", "sg-stufenwahl");
    K.WER_STUFEN.forEach(w => { const b = knopf(STUFENNAME[w], "", () => { HALLE.liste = "wer-" + w; HALLE.seite = 0; halleLaden(); }); b.setAttribute("aria-pressed", String(HALLE.liste === "wer-" + w)); st.appendChild(b); });
    box.appendChild(st);
  }
  /* Jede Weltkarte hat ihre eigene Liste (Dennis 21.12.2026, 1b) */
  if (!HALLE.liste.startsWith("wer")) {
    const kw = el("div", "sg-stufenwahl sg-kartenwahl");
    K.KARTEN.forEach(k => {
      const b = el("button", "tw"); b.type = "button"; b.setAttribute("aria-pressed", String(HALLE.karte === k));
      b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + BILDCHEN.karte[k] + "</svg>";
      b.appendChild(el("span", null, KARTENNAME[k]));
      b.addEventListener("click", () => { HALLE.karte = k; HALLE.seite = 0; halleLaden(); });
      kw.appendChild(b);
    });
    box.appendChild(kw);
  }
  /* Jedes Zeitlimit hat seine eigene Liste (Dennis 1c) */
  const zw = el("div", "sg-zeitwahl");
  K.ZEITEN.forEach(z => {
    const b = el("button", "sg-zeitknopf");
    b.type = "button"; b.setAttribute("aria-pressed", String(HALLE.zeit === z)); b.title = z ? "Zeitlimit " + z + " Sekunden" : "Ohne Zeitlimit";
    b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + (z ? sanduhrBild(z / 90) : BILDCHEN.zeit[0]) + "</svg>";   // die Zahl steht daneben
    b.appendChild(el("span", null, ZEITNAME[z]));
    b.addEventListener("click", () => { HALLE.zeit = z; HALLE.seite = 0; halleLaden(); });
    zw.appendChild(b);
  });
  box.appendChild(zw);
  box.appendChild(hinweis(HALLE.liste.startsWith("wer") ? "Es zählt der beste Lauf je Name, bei dieser Schwierigkeit und diesem Zeitlimit."
                                                       : "Es zählt der beste Lauf je Name. Gewertet werden Spiele auf der ganzen Welt mit dieser Weltkarte und diesem Zeitlimit."));
}
/* Drei Messingmarken mit Zahlen zur Liste: wie viele dabei sind, der Schnitt, das Beste. */
function halleStatistik() {
  const d = HALLE.daten, box = $("halle-statistik"), wer = HALLE.art === "best" && HALLE.liste.startsWith("wer");
  box.replaceChildren();
  if (!d.length) return;
  const schnitt = d.reduce((s, e) => s + e.p, 0) / d.length;
  const marke = (zahl, text) => {
    const m = el("div", "sg-statmarke"), z = el("b", null, zahl), n = +String(zahl).replace(/\./g, "");
    if (Number.isInteger(n) && n > 1 && /^[0-9.]+$/.test(zahl)) zaehlen(z, 0, n, 900);
    m.append(z, el("span", null, text)); return m;
  };
  box.append(marke(String(d.length), d.length === 1 ? "Teilnehmer" : "Teilnehmer"),
             marke(wer ? schnitt.toFixed(1).replace(".", ",") : K.zahl(Math.round(schnitt)), "im Schnitt"),
             HALLE.art === "tag" ? marke(String(d.reduce((s, e) => s + (e.r || []).filter(p => p >= 4500).length, 0)), "Runden über 4.500") : marke(wertText(d[0]), "Bestwert"));
}
function wertText(e) { return HALLE.art === "best" && HALLE.liste.startsWith("wer") ? e.p + " richtig" : K.zahl(e.p); }
function halleTreppchen() {
  const tr = $("halle-treppchen"), d = HALLE.daten;
  tr.replaceChildren();
  if (!d.length) return;
  treppchenBauen(tr, d.slice(0, 3).map(z => ({name: z.n, wert: wertText(z), farbe: rangFarbe(z.k), platz: z.platz})));
}
function halleIch() {
  const box = $("halle-ich"), ich = ichRang(), d = HALLE.daten;
  box.replaceChildren();
  $("halle-links").classList.toggle("vergleicht", !!HALLE.vergleich);
  if (HALLE.vergleich) { box.appendChild(vergleichBild(HALLE.vergleich)); return; }
  if (!ich) { box.appendChild(namensFormular(() => halleLaden(), "Noch nicht in der Rangliste")); return; }
  const z = d.find(x => x.k === ich.k), k = el("div", "sg-ichkarte" + (z ? " mitplatz" : ""));
  k.append(schild(rangFarbe(ich.k), ich.name), el("b", null, ich.name));
  if (z) { const pz = el("strong", "platzzahl" + (z.platz <= 3 ? " p" + z.platz : "")); zaehlen(pz, Math.min(d.length, z.platz + 12), z.platz, RUHIG ? 0 : 900, x => Math.round(x) + "."); k.appendChild(pz); }   // Dein Platz groß (Review J2)
  if (z) k.append(el("span", null, "Platz " + z.platz + " von " + d.length + " · " + wertText(z) + (HALLE.art === "best" && !HALLE.liste.startsWith("wer") ? " Punkte" : "")));
  else k.append(el("span", null, HALLE.art === "tag" ? (HALLE.datum === K.tagBerlin() ? "Heute noch nicht gespielt." : "An diesem Tag nicht gespielt.") : "Noch kein Lauf in dieser Liste."));
  box.appendChild(k);
  if (HALLE.art === "tag" && d.length > 1) box.appendChild(hinweis(z ? "Klicke auf einen Namen, um Runde für Runde zu vergleichen." : "Klicke auf einen Namen, um seine Runden zu sehen."));
}
/* Vergleich Runde für Runde: nur in der Tageswertung, dort haben alle dieselben Gebiete gespielt. */
function vergleichBild(andere) {
  const ich = ichRang(), mein = ich && HALLE.daten.find(x => x.k === ich.k), box = el("div", "sg-vergleich");
  const kopf = el("div", "sg-vergleichkopf");
  kopf.append(el("b", null, mein && mein.k !== andere.k ? "Du gegen " + andere.n : andere.n), knopf("×", "sg-vergleichzu", () => { HALLE.vergleich = null; halleIch(); halleListe(false); }));
  box.appendChild(kopf);
  const reihen = [[mein && mein.k !== andere.k ? mein : null, "Du"], [andere, andere.n]].filter(x => x[0]);
  for (let r = 0; r < 5; r++) {
    const z = el("div", "sg-vz");
    z.appendChild(el("span", "nr", String(r + 1)));
    const spalte = el("div", "balkenpaar");
    reihen.forEach(([e]) => {
      const bal = el("span", "balken"), fu = el("i"), p = (e.r || [])[r] || 0;
      fu.style.background = rangFarbe(e.k); bal.appendChild(fu);
      setTimeout(() => { fu.style.width = (p / K.MAX_PUNKTE * 100) + "%"; }, RUHIG ? 0 : 60 + r * 70);
      const zeile = el("span", "bz"); zeile.append(schild(rangFarbe(e.k), e.n, "mini"), bal, el("em", null, K.zahl(p))); spalte.appendChild(zeile);   // Wappen vor jedem Balken (Review J6)
    });
    z.appendChild(spalte);
    box.appendChild(z);
  }
  const summe = el("div", "sg-vsumme");
  reihen.forEach(([e, name]) => summe.append(schild(rangFarbe(e.k), e.n), el("span", null, name + ": "), el("b", null, K.zahl(e.p))));
  box.appendChild(summe);
  if (reihen.length === 2) box.appendChild(hinweis(reihen[0][0].p > andere.p ? "Du liegst vorn, " + K.zahl(reihen[0][0].p - andere.p) + " Punkte." : reihen[0][0].p < andere.p ? andere.n + " liegt vorn, " + K.zahl(andere.p - reihen[0][0].p) + " Punkte." : "Gleichstand."));
  return box;
}
/* Leere Liste: ein Siegerpodest, auf dem die Krone auf ihrem Kissen wartet; an vergangenen Tagen liegt es still unter dem Mond. */
function leerBild(ruhe) {
  const stufe = (x, y, w, farbe, zahl) => '<path d="M' + x + " " + y + "h" + w + "v" + (110 - y) + "h-" + w + 'z" fill="#d8c69c" stroke="#5c3a0e" stroke-width="1.4"/>' +
    '<path d="M' + (x - 3) + " " + y + "h" + (w + 6) + "l-3 -6h-" + w + 'z" fill="#efe2bd" stroke="#5c3a0e" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<rect x="' + (x + w / 2 - 9) + '" y="' + (y + 8) + '" width="18" height="15" rx="2" fill="' + farbe + '" stroke="#5c3a0e"/>' +
    '<text x="' + (x + w / 2) + '" y="' + (y + 19.5) + '" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="11" fill="#3a2508">' + zahl + "</text>";
  let s = '<svg viewBox="0 0 200 122" aria-hidden="true"><ellipse cx="100" cy="112" rx="86" ry="6" fill="rgba(60,30,0,.2)"/>' +
    stufe(32, 80, 38, "#cfd3d9", "2") + stufe(130, 90, 38, "#d39462", "3") + stufe(70, 62, 60, "#f0c64e", "1");
  if (ruhe) s += '<path d="M156 14a14 14 0 1 0 12 22 11 11 0 1 1-12-22z" fill="#f3d768" stroke="#8a6414"/><g fill="#e0b021"><circle cx="128" cy="18" r="1.6"/><circle cx="176" cy="48" r="1.3"/><circle cx="140" cy="38" r="1.1"/></g>' +
    '<g stroke="#8a7a5a" stroke-width=".7" fill="none" opacity=".8"><path d="M70 56l16 16M70 56v18M70 56h18"/><path d="M70 63c3 0 6 2 7 4M70 69c5 0 9 0 11 3M76 56c0 3 2 6 4 7M82 56c0 5 0 9 3 11"/></g>' +
    '<path d="M93 61q7-5 14 0" fill="none" stroke="#7d9a3e" stroke-width="2" stroke-linecap="round"/>';
  else s += '<g class="kissen"><path d="M80 56c0-5 40-5 40 0 0 5-40 5-40 0z" fill="#a8291a" stroke="#4a0d06" stroke-width="1.2"/><path d="M82 56c10 2.5 26 2.5 36 0" stroke="#e0b021" stroke-width=".9" fill="none" stroke-dasharray="2 1.6"/>' +
    '<circle cx="80" cy="57" r="2.2" fill="#e0b021" stroke="#6b4a08" stroke-width=".7"/><circle cx="120" cy="57" r="2.2" fill="#e0b021" stroke="#6b4a08" stroke-width=".7"/>' +
    '<path d="M86 51L83 30l9 7 8-13 8 13 9-7-3 21z" fill="#f0c02a" stroke="#6b4a08" stroke-width="1.5" stroke-linejoin="round"/><path d="M86 51h28v3.5H86z" fill="#d1a21a" stroke="#6b4a08" stroke-width="1.2"/>' +
    '<circle cx="100" cy="43" r="2.6" fill="#c8402c" stroke="#6b4a08" stroke-width=".8"/><circle cx="91" cy="45" r="1.7" fill="#1f3f99"/><circle cx="109" cy="45" r="1.7" fill="#1f3f99"/>' +
    '<circle cx="100" cy="23" r="2.2" fill="#f0c02a" stroke="#6b4a08" stroke-width=".8"/><path d="M88.5 36l1.4 11" stroke="#fff6c9" stroke-width="1.2" opacity=".7" stroke-linecap="round"/></g>' +
    '<g class="funkeln" fill="#fff3b0" stroke="#d6a91f" stroke-width=".5"><path d="M70 30l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z"/><path d="M130 22l1.2 3.6 3.6 1.2-3.6 1.2-1.2 3.6-1.2-3.6-3.6-1.2 3.6-1.2z"/><path d="M124 46l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></g>' +
    '<g fill="#6f8f2e" stroke="#3f5418" stroke-width=".7"><ellipse cx="62" cy="76" rx="6" ry="2.4" transform="rotate(-40 62 76)"/><ellipse cx="57" cy="70" rx="6" ry="2.4" transform="rotate(-70 57 70)"/><ellipse cx="138" cy="86" rx="6" ry="2.4" transform="rotate(40 138 86)"/><ellipse cx="143" cy="80" rx="6" ry="2.4" transform="rotate(70 143 80)"/></g>';
  return s + "</svg>";
}
function halleListe(blaettern) {
  const box = $("halle-liste"), d = HALLE.daten, ich = ichRang();
  if (!d.length) {
    const leer = el("div", "sg-halle-leer"), bild = el("span");
    const heute = HALLE.art === "tag" && HALLE.datum === K.tagBerlin(), ruhe = HALLE.art === "tag" && !heute;
    bild.className = "leerbild" + (ruhe ? " ruhe" : "");
    bild.innerHTML = leerBild(ruhe);
    leer.append(bild, el("b", null, heute ? "Heute hat noch niemand gespielt." : HALLE.art === "tag" ? "An diesem Tag hat niemand gespielt." : "Diese Liste ist noch leer."),
                el("p", "aufruf", heute ? "Wer heute als Erster spielt, steht ganz oben." : HALLE.art === "tag" ? "Blättere zu einem anderen Tag." : "Der erste Lauf mit diesen Settings steht sofort auf Platz 1."));
    const kn = $("halle-knoepfe").querySelector("button.kr-haupt");
    if (kn && (heute || HALLE.art !== "tag")) leer.appendChild(knopfMit("flagge", kn.textContent, "kr-haupt", () => kn.click()));
    box.replaceChildren(leer); $("halle-blaettern").hidden = true;
    if (heute) {                                                    // die Sieger von gestern als Anreiz
      const gestern = tagVerschieben(HALLE.datum, -1), nr = HALLE.laeuft;
      Promise.all([L.Rangliste.tag(gestern), namenHolen()]).then(([roh, namen]) => {
        const tab = K.ranglisteOrdnen(roh).slice(0, 3);
        if (!tab.length || nr !== HALLE.laeuft || !leer.isConnected) return;
        const g = el("div", "gestern");
        g.appendChild(el("span", "titel", "Gestern vorn"));
        tab.forEach(z => { const n = namen[z.k] && namen[z.k].name || z.n, zl = el("span", "sieger p" + Math.min(3, z.platz)); zl.append(el("i", null, z.platz + "."), schild(rangFarbe(z.k), n), el("b", null, n), el("em", null, K.zahl(z.p))); g.appendChild(zl); });
        leer.appendChild(g);
      }).catch(() => {});
    }
    return;
  }
  const meinIdx = ich ? d.findIndex(x => x.k === ich.k) : -1;
  $("halle-blaettern").hidden = false;                              // erst mit Blätterleiste messen, sonst passt eine Zeile zu viel
  /* Auf breiten Tafeln steht die Liste in zwei Spalten wie auf einer Ehrentafel (volle Breite, Dennis 1a) */
  const hoehe = box.clientHeight || 400, platz = Math.max(4, Math.floor((hoehe + 6) / 44)), spalten = box.clientWidth >= 980 && d.length > platz ? 2 : 1;
  const zeilen = meinIdx >= platz * spalten ? platz - 1 : platz, proSeite = zeilen * spalten, seiten = Math.ceil(d.length / proSeite);
  HALLE.seite = Math.max(0, Math.min(seiten - 1, HALLE.seite));
  const teil = d.slice(HALLE.seite * proSeite, (HALLE.seite + 1) * proSeite);
  const neu = el("div", "sg-seitenblatt" + (blaettern && !RUHIG ? " blatt" : "") + (spalten > 1 ? " zwei" : ""));
  if (spalten > 1) neu.style.gridTemplateRows = "repeat(" + zeilen + ", 38px)";
  teil.forEach((e, i) => {
    const z = el("button", "sg-rz" + (e.platz <= 3 ? " r" + e.platz : "") + (ich && e.k === ich.k ? " ich" : "") + (HALLE.vergleich && HALLE.vergleich.k === e.k ? " gewaehlt" : ""));
    z.type = "button"; z.disabled = HALLE.art !== "tag";
    z.style.animationDelay = (blaettern ? 0 : 0.05 + (i % zeilen) * 0.035 + Math.floor(i / zeilen) * 0.12) + "s";
    const pl = el("span", "platz p" + Math.min(e.platz, 4), String(e.platz));
    const mitte = el("span", "runden");
    if (HALLE.art === "tag" && e.r) (e.r || []).slice(0, 5).forEach((p, j) => { const m = el("i", "m" + K.medaille(p, K.MAX_PUNKTE)); m.title = "Runde " + (j + 1) + ": " + K.zahl(p); mitte.appendChild(m); });
    else if (e.t) mitte.appendChild(el("em", null, "am " + new Date(e.t).toLocaleDateString("de-DE", {day: "2-digit", month: "2-digit", year: "numeric"})));
    z.append(pl, schild(rangFarbe(e.k), e.n), el("b", "wer", e.n + (ich && e.k === ich.k ? " (du)" : "")), mitte, el("b", "summe", wertText(e)));
    if (HALLE.art === "tag") z.addEventListener("click", () => { HALLE.vergleich = e; halleIch(); halleListe(false); });
    neu.appendChild(z);
  });
  box.replaceChildren(neu);
  const mein = ich && d.find(x => x.k === ich.k);
  if (mein && !teil.includes(mein)) {
    const z = el("div", "sg-rz ich angeheftet");
    const rd = el("span", "runden");
    if (HALLE.art === "tag" && mein.r) mein.r.slice(0, 5).forEach(p => rd.appendChild(el("i", "m" + K.medaille(p, K.MAX_PUNKTE))));
    z.append(el("span", "platz p4", String(mein.platz)), schild(rangFarbe(mein.k), mein.n), el("b", "wer", mein.n + " (du)"), rd, el("b", "summe", wertText(mein)));
    box.appendChild(z);
  }
  $("halle-blaettern").hidden = seiten < 2;
  $("halle-seite").textContent = "Seite " + (HALLE.seite + 1) + " von " + seiten;
  $("halle-zurueck").disabled = HALLE.seite === 0; $("halle-vor").disabled = HALLE.seite >= seiten - 1;
}
function halleKnoepfe() {
  const kn = $("halle-knoepfe");
  kn.replaceChildren();
  if (HALLE.art === "tag") {
    const alt = lesen("k259-staemmeguessr-tag") || {};
    if (HALLE.datum === K.tagBerlin() && alt.tag !== HALLE.datum) kn.appendChild(knopfMit("sonne", "Tagesrunde spielen", "sg-spielen klein", () => { S.modus = "tag"; spielBeginnen(); }));   // derselbe Goldsiegel-Knopf wie auf dem Start
  } else if (!HALLE.liste.startsWith("wer")) kn.appendChild(knopfMit("flagge", MODI[HALLE.liste].name + " spielen", "kr-haupt", () => { S.modus = HALLE.liste; S.gebiet = "welt"; S.karte = HALLE.karte; S.zeit = HALLE.zeit; spielBeginnen(); }));
  else kn.appendChild(knopfMit("flagge", "Wer wohnt hier? spielen", "kr-haupt", () => { S.modus = "wer"; S.werStufe = HALLE.liste.slice(4); S.zeit = HALLE.zeit; spielBeginnen(); }));
  kn.appendChild(knopfMit("haus", "Zum Start", "kr-leise", zumStart));      // wie auf der Urkunde: „Zum Start“ leise (Review H1)
}

/* Spielerfenster hinter dem Wappen oben rechts: Name festlegen oder ändern (Dennis 2a), Übertragungscode (Dennis 3a). */
function spielerFenster() {
  const d = el("dialog", "sg-dialog sg-spielerfenster"), ich = ichRang(), r = besterRang();
  const zu = sofort => { d.close(); if (sofort) d.remove(); else setTimeout(() => d.remove(), 260); if (!$("start").hidden) startAktualisieren(); else spielerWappen(); };
  const neu = () => { zu(true); spielerFenster(); };
  const kopfz = el("div", "sg-sfkopf"), t = el("div"), unter = el("p");
  unter.append(zeichen(RANGZEICHEN[r.stufe]), "Rang: " + r.name + (TAGPLATZ.tag === K.tagBerlin() && TAGPLATZ.platz ? " · heute Platz " + TAGPLATZ.platz + " von " + TAGPLATZ.von : ""));
  t.append(el("h2", null, ich ? ich.name : "Dein Spielername"), unter);
  kopfz.append(wappenScheibe(schild(ich ? rangFarbe(ich.k) : "#9a7a3e", ich ? ich.name : "?", "gross")), t);
  d.append(el("h2", null, "Dein Wappen"), kopfz);
  const teil = (titel, ...inhalt) => { const s = el("section", "sg-sfteil"); s.append(el("h3", "sg-orn", titel), ...inhalt); d.appendChild(s); };
  if (!L.verfuegbar()) teil("Name", hinweis("Rangliste und Lobby sind gerade nicht erreichbar."));
  else if (!ich) {
    teil("Namen festlegen", namensFormular(neu, "Ein Name für Rangliste und Lobby", "Festlegen", "Einmal festlegen, danach zählt jedes Ergebnis von selbst."));
    teil("Schon einen Namen auf einem anderen Gerät?", codeFormular(neu));
  } else {
    const box = el("div", "sg-namensform"), f = feld("Neuer Name", ich.name, "Neuer Spielername"), meld = el("span", "kr-meldung");
    const los = knopfMit("feder", "Ändern", "kr-messing", async () => {
      los.disabled = true; meld.textContent = "";
      try { await rangUmbenennen(f.value); neu(); } catch (e) { meld.textContent = e.message.startsWith("HTTP") ? "Das hat nicht geklappt. Bitte versuch es gleich noch einmal." : e.message; los.disabled = false; }
    });
    f.addEventListener("keydown", ev => { if (ev.key === "Enter") los.click(); });
    box.append(hinweis("Der alte Name wird frei, deine Bestwerte ziehen mit um."), f, los, meld);
    teil("Namen ändern", box);
    const code = el("div", "sg-code"), cm = el("span", "kr-meldung"), cz = el("code", null, ich.g ? uebertragungsCode(ich) : "");
    if (ich.g) code.append(cz, knopfMit("kette", "Kopieren", "kr-messing", () => kopieren(uebertragungsCode(ich), cm)), cm);
    else code.append(hinweis("Der Code entsteht mit deinem nächsten Eintrag in die Rangliste."));
    teil("Übertragungscode", hinweis("Damit holst du deinen Namen auf einen anderen PC oder in einen anderen Browser. Gib ihn niemandem: Wer ihn kennt, spielt unter deinem Namen."), code);
    teil("Code von einem anderen Gerät", codeFormular(neu));
  }
  const kn = el("div", "kr-knoepfe");
  kn.appendChild(knopf("Fertig", "kr-haupt", () => zu()));
  d.appendChild(kn);
  d.addEventListener("cancel", ev => { ev.preventDefault(); zu(); });
  document.body.appendChild(d); d.showModal();
}
/* Name vor dem Eröffnen einer Lobby als eigenes Fenster, damit der Startbereich nicht wächst (Fund 20.12.2026 17:55). */
function nameErfragen(weiter) {
  const d = el("dialog", "sg-dialog sg-spielerfenster sg-namefrage");
  const zu = () => { d.close(); d.remove(); };
  const ok = () => { zu(); startAktualisieren(); weiter(); };
  const teil = (titel, ...inhalt) => { const s = el("section", "sg-sfteil"); s.append(el("h3", "sg-orn", titel), ...inhalt); d.appendChild(s); };
  d.appendChild(el("h2", null, "Wie heißt du?"));
  teil("Dein Name", namensFormular(ok, "Unter diesem Namen sehen dich deine Mitspieler", "Name festlegen", "Er gilt auch für die Rangliste. Ändern kannst du ihn jederzeit über dein Wappen oben rechts."));
  teil("Schon einen Namen auf einem anderen Gerät?", codeFormular(ok));
  const kn = el("div", "kr-knoepfe");
  kn.appendChild(knopf("Abbrechen", "kr-gross", zu));
  d.appendChild(kn);
  d.addEventListener("cancel", ev => { ev.preventDefault(); zu(); });
  document.body.appendChild(d); d.showModal();
  const f = d.querySelector("input"); if (f) f.focus();
}
function codeFormular(fertig) {
  const box = el("div", "sg-namensform"), f = feld("ABCD-EFGH-…", "", "Übertragungscode"), meld = el("span", "kr-meldung");
  f.maxLength = 40;
  const los = knopfMit("kette", "Übernehmen", "kr-messing", async () => {   // Formulare senden überall mit Messing ab
    los.disabled = true; meld.textContent = "";
    try { await codeUebernehmen(f.value); fertig(); } catch (e) { meld.textContent = e.message; los.disabled = false; }
  });
  f.addEventListener("keydown", ev => { if (ev.key === "Enter") los.click(); });
  box.append(f, los, meld);
  return box;
}

/* ---------- Lobby: bis zu 20 Spieler, Rangliste nach Punkten (Dennis 20.12.2026 03:53) ---------- */
function meinName() { const r = ichRang(); return r ? r.name : (lesen("k259-staemmeguessr-name") || "").trim().slice(0, 20) || "Spieler"; }
/* Eigener Platz je Raum, im Browser gemerkt (höchstens 30 Räume); ohne Eintrag zählt ein Platz unter dem eigenen Ranglisten-Namen */
const SITZE = "k259-staemmeguessr-sitze";
function sitzMerken(id, k) { const s = lesen(SITZE) || {}; delete s[id]; s[id] = k; const ks = Object.keys(s); while (ks.length > 30) delete s[ks.shift()]; merken(SITZE, s); }
function meinSitz(id, d) {
  const s = (lesen(SITZE) || {})[id];
  if (s && (d.host === s || (d.spieler && d.spieler[s]))) return s;
  if (!ichRang()) return null;
  const n = meinName().toLowerCase();
  return lobbyIds(d).find(k => String(d.spieler[k].name || "").toLowerCase() === n) || null;
}
/* Lobby für jede Spielart außer der Tagesrunde (Dennis 21.12.2026 01:27, 2a und 3a): Spielart und Stufe stehen im Raum,
   die Regeln je Spielart sind die des Einzelspiels. Alte Räume ohne Spielart gelten als Klassisch. */
const LOBBYARTEN = ["klassik", "aufdecken", "erkunden", "staemme", "wer"];
function lobbyArt(d) { const m = d && d.cfg && d.cfg.m; return LOBBYARTEN.includes(m) ? m : "klassik"; }
function lobbyStufe(d) { const st = d && d.cfg && d.cfg.s; return STUFENNAME[st] ? st : "mittel"; }
function lobbyRunden(d) { return MODI[lobbyArt(d)].runden; }
function lobbyCfg() {                                               // aus Spielart und Settings des Starts
  const e = effektiv(), m = LOBBYARTEN.includes(S.modus) ? S.modus : "klassik";
  return {z: e.zeit || 30, g: e.gebiet, a: e.stamm, k: e.karte, m, s: e.stufe};
}
/* Reihenfolge am Tisch: der Gastgeber zuerst, dann alle in der Reihenfolge ihres Beitritts (Dennis 21.12.2026 01:40). */
function lobbyIds(d) {
  const ids = Object.keys((d && d.spieler) || {}).sort(), h = ids.indexOf(d && d.host);
  if (h > 0) ids.unshift(ids.splice(h, 1)[0]);
  return ids;
}
function lobbyFarbe(d, k) { const i = lobbyIds(d).indexOf(k); return LOBBYFARBEN[(i < 0 ? 0 : i) % LOBBYFARBEN.length]; }
function lobbyLebt(k, frist) { return k === LV.ich || Date.now() - (LV.zuletzt[k] || 0) < (frist || 50000); }
/* In der Lobby bleiben, auch auf der Startseite, in der Rangliste oder mit dem Tab im Hintergrund (Dennis 21.12.2026 01:21):
   Der Platz bleibt, bis man „Lobby verlassen“ drückt. Wer länger als drei Minuten nichts von sich hören lässt, gilt beim Start als weg. */
const AKTIV = "k259-staemmeguessr-lobby", WARTEFRIST = 180000;
function imWartesaal() { return !!LV.raum && !LV.n && S.phase !== "ende"; }
function lobbyVerlassen() { merken(AKTIV, null); liveSchliessen(); zumStart(); }
function zurLobby() { if (LV.raum && LV.raum.daten) { S.phase = "lobby"; lobbyZeichnen(LV.raum.daten); zeige("lobby"); } }
/* Wer in einer Lobby sitzt und etwas anderes beginnt, wird gefragt, ob er den Platz aufgibt. */
async function lobbyWechsel(text) {
  const ja = await frage("Lobby verlassen?", "Du sitzt noch in einer Lobby. " + text, "Lobby verlassen", "In der Lobby bleiben", "leute");
  if (ja) { merken(AKTIV, null); liveSchliessen(); }
  return ja;
}
function lobbyBand() {
  let b = $("lobbyband");
  if (!b) {
    b = el("button", "sg-lobbyband"); b.type = "button"; b.id = "lobbyband";
    b.addEventListener("click", zurLobby);
    document.querySelector(".sg-leiste .sg-marke").after(b);
  }
  const an = imWartesaal() && document.body.dataset.ansicht !== "lobby";
  b.hidden = !an;
  if (!an) return;
  const n = lobbyIds(LV.raum.daten).length;
  b.replaceChildren(zeichen("leute"), el("span", null, "Du sitzt in der Lobby · " + n + " von " + K.LOBBY_MAX), el("b", null, "Zurück"));
  b.title = "Zurück in den Wartesaal. Startet das Spiel, holt es dich automatisch in die Runde.";
}
document.addEventListener("visibilitychange", () => {                // zurück im Tab: sofort melden, dass man da ist
  if (document.visibilityState === "visible" && LV.raum && LV.ich) LV.raum.ergaenzen("spieler/" + LV.ich, {seen: Date.now()}).catch(() => {});
});
/* Wer das Spiel leitet: der Gastgeber, solange er sich meldet, sonst der erste Spieler, der noch da ist. */
function lobbyLeiter() {
  const d = LV.raum && LV.raum.daten;
  if (!d) return false;
  if (d.host && d.spieler && d.spieler[d.host] && lobbyLebt(d.host, LV.n ? 50000 : WARTEFRIST)) return d.host === LV.ich;   // im Wartesaal bleibt der Gastgeber Gastgeber
  return lobbyIds(d).find(lobbyLebt) === LV.ich;
}
function liveSchliessen(bleiben) {
  if (!bleiben) aushangAbnehmen();                                  // wer als Leitung vor dem Start geht, nimmt den Aushang ab
  if (LV.herz) clearInterval(LV.herz);
  if (LV.wache) clearInterval(LV.wache);
  if (LV.raum) {
    if (!bleiben && LV.ich && !LV.n) LV.raum.loeschen("spieler/" + LV.ich);       // wer vor dem Start geht, räumt seinen Platz
    LV.raum.schliessen();
  }
  LV.raum = null; LV.herz = null; LV.wache = null; LV.ich = null; LV.n = 0; LV.aufgeloest = 0; LV.tabelle = null; LV.zuletzt = {}; LV.gesehen = {}; LV.merkRang = null; LV.plaetze = {};
  $("rangliste").hidden = true;
}
function liveFehler(text) {
  liveSchliessen(true);
  zeitStoppen();
  const p = el("section", "panel kr-lobby kr-lobbyfehler"), b = el("div", "body"), bild = el("span", "bruch");
  /* gebrochenes Lacksiegel an zerrissener Schnur */
  bild.innerHTML = '<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M8 40c14-2 22 3 30 9" fill="none" stroke="#c9a24a" stroke-width="3" stroke-linecap="round"/><path d="M112 36c-13 1-21 6-28 13" fill="none" stroke="#c9a24a" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M8 40c14-2 22 3 30 9M112 36c-13 1-21 6-28 13" fill="none" stroke="#7a5a1a" stroke-width="1" stroke-dasharray="2 3"/>' +
    '<g transform="rotate(-9 42 44)"><path d="M58 16c-5-3-12-3-17 0-6 0-11 4-13 9-5 3-7 9-6 15-3 5-2 12 2 16 1 6 6 10 12 11 5 4 12 4 17 1l-4-9 6-8-5-9 7-8-4-9z" fill="#a8291a" stroke="#5e1208" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M50 26a17 17 0 0 0-2 34" fill="none" stroke="#5e1208" stroke-opacity=".55" stroke-width="2"/><path d="M36 30c3-5 8-7 13-7" stroke="#ff9e86" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
    '<g transform="rotate(11 78 44)"><path d="M66 16c5-2 11-2 15 1 6 1 11 5 12 10 5 3 7 9 5 15 3 5 1 12-3 15-1 6-6 10-12 10-5 4-11 4-16 1l3-9-6-8 5-9-7-8 4-9z" fill="#a8291a" stroke="#5e1208" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M74 26a17 17 0 0 1 1 34" fill="none" stroke="#5e1208" stroke-opacity=".55" stroke-width="2"/></g></svg>';
  b.append(bild, hinweis(text), knopfMit("haus", "Zum Start", "kr-haupt", zumStart));
  p.append(band("Lobby"), b);
  $("lobby").replaceChildren(p);
  zeige("lobby");
}
async function lobbyEroeffnen(cfg) {
  if (imWartesaal() && !(await lobbyWechsel("Wenn du eine neue eröffnest, gibst du deinen Platz dort auf."))) return null;
  liveSchliessen();
  const e = effektiv(), raum = new L.Raum(L.neueId()), ich = L.neueKennung(), spieler = {};
  const c = cfg && typeof cfg.g === "string" ? {z: cfg.z, g: cfg.g, a: cfg.a, k: cfg.k, m: lobbyArt({cfg}), s: lobbyStufe({cfg})} : lobbyCfg();   // Revanche übernimmt die Regeln
  spieler[ich] = {name: meinName(), seen: Date.now()};
  try {
    await raum.schreiben("", {v: 2, erstellt: Date.now(), D: W.D, cfg: c, host: ich, spieler});
    await raum.verbinden();
  } catch (f) { liveFehler("Die Lobby ist gerade nicht erreichbar. Bitte versuche es später noch einmal."); return null; }
  sitzMerken(raum.id, ich); lobbyStarten(raum, ich);
  return raum.id;
}
async function lobbyGast(id, sofort, leitung) {   // leitung: kommt als Gastgeber der vorigen Lobby zur Revanche und übernimmt die Leitung (Dennis 7a)
  if (imWartesaal() && LV.raum.id === id) { zurLobby(); return; }   // der eigene Zettel am Aushang oder das Band führen zurück an den Platz
  if (imWartesaal() && !(await lobbyWechsel("Wenn du einer anderen beitrittst, gibst du deinen Platz dort auf."))) return;
  liveSchliessen();
  if (!L.verfuegbar()) { liveFehler("Die Lobby ist gerade nicht erreichbar."); return; }
  const raum = new L.Raum(id);
  let d;
  try { d = await raum.verbinden(); } catch (f) { liveFehler("Die Lobby ist gerade nicht erreichbar."); return; }
  if (!d || d.v !== 2 || d.ende) { raum.schliessen(); liveFehler("Diese Lobby gibt es nicht mehr."); return; }
  if (d.runde) { raum.schliessen(); liveFehler("Dieses Spiel hat schon begonnen."); return; }
  if (Date.now() - Math.max(0, ...lobbyIds(d).map(k => d.spieler[k].seen || 0)) > L.VERLASSEN) { raum.schliessen(); liveFehler("Diese Lobby gibt es nicht mehr."); return; }
  /* Wer schon einen Platz an dieser Tafel hat, kehrt auf ihn zurück, statt ein zweites Mal beizutreten. Der Gastgeber bleibt
     so dauerhaft Gastgeber, auch nach „Lobby verlassen“ oder einem geschlossenen Tab (Dennis 21.12.2026 01:18 und 01:20). */
  const sitz = meinSitz(id, d);
  if (sitz) {
    try { await raum.ergaenzen("spieler/" + sitz, {name: meinName(), seen: Date.now()}); if (leitung && d.host !== sitz) await raum.ergaenzen("", {host: sitz}); }
    catch (f) { raum.schliessen(); liveFehler("Der Beitritt hat nicht geklappt."); return; }
    sitzMerken(id, sitz); lobbyStarten(raum, sitz);
    return;
  }
  if (lobbyIds(d).length >= K.LOBBY_MAX) { raum.schliessen(); liveFehler("Diese Lobby ist voll."); return; }
  if (sofort && ichRang()) {                                        // Revanche: ohne Umweg beitreten
    const ich = L.neueKennung();
    try { await raum.ergaenzen("spieler/" + ich, {name: meinName(), seen: Date.now()}); if (leitung) await raum.ergaenzen("", {host: ich}); }
    catch (f) { raum.schliessen(); liveFehler("Der Beitritt hat nicht geklappt."); return; }
    sitzMerken(id, ich); lobbyStarten(raum, ich);
    return;
  }
  const p = el("section", "panel kr-lobby"), b = el("div", "body"), z = el("div", "zeile");
  const gastgeber = (d.spieler && d.spieler[d.host] && d.spieler[d.host].name) || "Jemand";
  if (!ichRang()) z.append(namensFormular(() => { raum.schliessen(); lobbyGast(id); }, "Wie heißt du?", "Name festlegen", "Unter diesem Namen sehen dich deine Mitspieler. Er gilt auch für die Rangliste."),
                           knopf("Ablehnen", "kr-gross", () => { raum.schliessen(); zumStart(); }));
  else z.append(knopfMit("leute", "Als " + meinName() + " beitreten", "kr-haupt", async () => {
    const ich = L.neueKennung();
    try { await raum.ergaenzen("spieler/" + ich, {name: meinName(), seen: Date.now()}); } catch (f) { raum.schliessen(); liveFehler("Der Beitritt hat nicht geklappt."); return; }
    sitzMerken(id, ich); lobbyStarten(raum, ich);
  }), knopf("Ablehnen", "kr-gross", () => { raum.schliessen(); zumStart(); }));
  b.classList.add("tafelsaal");
  b.append(lobbyKopf(gastgeber + " lädt dich in eine Lobby ein.", d), tafelrunde(d, null, id), z);
  p.append(band("Lobby"), b);
  $("lobby").replaceChildren(p);
  zeige("lobby");
}
function lobbyStarten(raum, ich) {
  LV.raum = raum; LV.ich = ich; LV.n = 0; LV.aufgeloest = 0; LV.tabelle = null; LV.zuletzt = {}; LV.gesehen = {};
  merken(AKTIV, {raum: raum.id, um: Date.now()});
  S.phase = "lobby";             // sonst hielt lobbyStand den Raum nach einem vorigen Spiel („ende“) für beendet, und neue Mitspieler blieben unsichtbar (Dennis 21.12. 01:17)
  raum.bei(lobbyStand);
  LV.herz = setInterval(() => { raum.ergaenzen("spieler/" + ich, {seen: Date.now()}).catch(() => {}); aushangPflegen(raum.daten); }, 20000);
  LV.wache = setInterval(lobbyWache, 1000);
  zeige("lobby");
  lobbyStand(raum.daten);
}
function lobbyKopf(text, d) {
  const k = el("div", "kr-lobbykopf"), t = el("div"), chips = el("div", "kr-chips"), c = d.cfg || {};
  const chip = (svg, txt) => { const s = el("span", "chip"); s.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + svg + "</svg>"; s.appendChild(el("span", null, txt)); return s; };
  const m = lobbyArt(d), art = el("span", "chip art");
  art.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="' + I + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + BILD[m] + "</svg>";
  art.appendChild(el("span", null, MODI[m].name));
  chips.append(art, chip(BILDCHEN.zeit[c.z] || BILDCHEN.zeit[0], c.z ? c.z + " Sekunden" : "Ohne Zeitlimit"),
               chip(BILDCHEN.gebiet[c.g] || BILDCHEN.gebiet.welt, c.g === "stamm" && W.stamm.get(c.a) ? W.stamm.get(c.a).tag : GEBIETNAME[c.g] || GEBIETNAME.welt),
               m === "wer" ? chip(stern(BILDCHEN.stufe[lobbyStufe(d)]), STUFENNAME[lobbyStufe(d)]) : chip(BILDCHEN.karte[c.k] || BILDCHEN.karte.mono, KARTENNAME[c.k] || KARTENNAME.mono),
               chip('<path d="M12 33V7" stroke="' + I + '" stroke-width="2.4" stroke-linecap="round"/><path d="M12 8h17l-4 5.5 4 5.5H12z" fill="#a8291a" stroke="' + I + '" stroke-width="2" stroke-linejoin="round"/>',
                    m === "wer" ? lobbyRunden(d) + " Fragen" : lobbyRunden(d) + " Runden"));
  const letzter = chips.lastChild.lastChild;                          // der Zusatz entfällt in schmalen Fenstern, damit die Chips in einer Reihe bleiben
  letzter.appendChild(el("span", "mehr", m === "wer" ? ", die meisten richtigen gewinnen" : ", die meisten Punkte gewinnen"));
  t.append(el("b", null, text), chips);
  k.append(zeichen("leute", "gross"), t);
  return k;
}
/* ---------- Wartesaal als Tafelrunde (Dennis 20.12.2026 18:45: „deutlich schöner aufhübschen“) ----------
   Links eine runde Tafel mit 20 Stühlen auf einem Teppich: Wer beitritt, setzt sein Wappen in seiner Farbe auf einen Stuhl, der
   Gastgeber trägt die Krone, der eigene Platz leuchtet golden. Rechts die Namen als Holzschilder. Neue Gäste springen auf ihren Platz. */
const TAFEL = {raum: null, gesehen: new Set()};
/* Tafelrunde neu gezeichnet (Design-Überarbeitung 21.12.2026): Tafel aus Dielen mit dunklem Rand und Messingnieten, warmes Kerzenlicht,
   Stühle mit Samtkissen und geschwungener Lehne, das Wappen sitzt auf der Lehne. Leere Stühle stehen leicht abgerückt und schräg da,
   als warteten sie auf einen Gast; wer neu dazukommt, rückt seinen Stuhl heran und setzt sein Wappen auf die Lehne. */
function tafelBild(d, ich, neu) {
  const ids = lobbyIds(d), N = K.LOBBY_MAX, R = 150, esc = x => String(x).replace(/[&<>"]/g, z => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[z]));
  const f1 = x => x.toFixed(1);
  let s = '<svg viewBox="0 0 400 400" class="tafelbild" role="img" aria-label="Runde Tafel, ' + ids.length + " von " + N + ' Plätzen besetzt"><defs>' +
    '<radialGradient id="tr-teppich"><stop offset="0" stop-color="#8e2c1a"/><stop offset=".62" stop-color="#76200f"/><stop offset=".9" stop-color="#5a160a"/><stop offset="1" stop-color="#3e0e05"/></radialGradient>' +
    '<linearGradient id="tr-diele" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".12" stop-color="#fff" stop-opacity=".06"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>' +
    '<radialGradient id="tr-schatten" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#2a1203" stop-opacity="0"/><stop offset="1" stop-color="#2a1203" stop-opacity=".62"/></radialGradient>' +
    '<radialGradient id="tr-warm" cx=".5" cy=".52" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".42"/><stop offset=".55" stop-color="#ffb347" stop-opacity=".16"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="tr-rand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e3e16"/><stop offset=".5" stop-color="#4a250a"/><stop offset="1" stop-color="#2e1604"/></linearGradient>' +
    '<linearGradient id="tr-sitz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c08a4c"/><stop offset="1" stop-color="#7a4a1c"/></linearGradient>' +
    '<radialGradient id="tr-polster" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>' +
    '<radialGradient id="tr-raum" cx=".5" cy=".5" r=".5"><stop offset=".5" stop-color="#ffcf6a" stop-opacity=".1"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="tr-kerze" x1="0" x2="1"><stop offset="0" stop-color="#e6d6ae"/><stop offset=".45" stop-color="#fff8e6"/><stop offset="1" stop-color="#d8c393"/></linearGradient>' +
    '<radialGradient id="tr-licht"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".8"/><stop offset=".45" stop-color="#ffcf6a" stop-opacity=".32"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="tr-gold"><stop offset="0" stop-color="#fff3bd"/><stop offset=".55" stop-color="#f0c64e" stop-opacity=".9"/><stop offset="1" stop-color="#f0c64e" stop-opacity="0"/></radialGradient>' +
    '<clipPath id="tr-platte"><circle cx="200" cy="200" r="106"/></clipPath></defs>';
  /* Teppich mit doppelter Goldborte, Rautenfries und Rosette unter der Tafel */
  s += '<circle cx="200" cy="200" r="197" fill="url(#tr-teppich)" stroke="#2e0a04" stroke-width="2"/>' +
       '<circle cx="200" cy="200" r="189" fill="none" stroke="#e0b64a" stroke-width="2.4"/><circle cx="200" cy="200" r="184.5" fill="none" stroke="#e0b64a" stroke-opacity=".55" stroke-width=".9"/>' +
       '<circle cx="200" cy="200" r="179" fill="none" stroke="#e0b64a" stroke-opacity=".8" stroke-width="1.1" stroke-dasharray="1.5 5.5" stroke-linecap="round"/>' +
       Array.from({length: 40}, (_, i) => { const a = (i + 0.5) * Math.PI / 20, x = 200 + 186.8 * Math.cos(a), y = 200 + 186.8 * Math.sin(a);
         return '<path transform="translate(' + f1(x) + " " + f1(y) + ") rotate(" + f1(a * 180 / Math.PI) + ')" d="M0-2.6l1.6 2.6L0 2.6l-1.6-2.6z" fill="#f0c64e" opacity=".85"/>'; }).join("") +
       [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = (i + 0.5) * Math.PI / 4, x = 200 + 186.8 * Math.cos(a), y = 200 + 186.8 * Math.sin(a);
         return '<path transform="translate(' + f1(x) + " " + f1(y) + ") rotate(" + f1(a * 180 / Math.PI) + ')" d="M0-6l3.8 6L0 6l-3.8-6z" fill="#f6d06a" stroke="#5a3a08" stroke-width=".8"/>'; }).join("") +
       '<circle cx="200" cy="200" r="128" fill="none" stroke="#e0b64a" stroke-opacity=".42" stroke-width="1.2" stroke-dasharray="10 5"/><circle cx="200" cy="200" r="196" fill="url(#tr-raum)"/>';
  /* Stühle; an jedem besetzten sitzt ein Wappen auf der Lehne */
  let stuehle = "", wappen = "";
  for (let i = 0; i < N; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / N, x = 200 + R * Math.cos(a), y = 200 + R * Math.sin(a), k = ids[i], nr = k ? neu.indexOf(k) : -1;
    const schraeg = [-7, 5, -4, 8, -6, 3, 6, -8, 4, -5][i % 10];             // leere Stühle stehen abgerückt und etwas schräg
    stuehle += '<g transform="translate(' + f1(x) + " " + f1(y) + ") rotate(" + f1(a * 180 / Math.PI + 90) + ')"><g class="stuhl' + (k ? "" : " leer") + (nr >= 0 ? " neu" : "") + '"' +
      (k ? (nr >= 0 ? ' style="animation-delay:' + (nr * 0.07).toFixed(2) + 's"' : "") : ' transform="translate(0 -6) rotate(' + schraeg + ')"') + ">" +
      '<ellipse cy="3" rx="17" ry="15" fill="#1e0702" opacity=".38"/>' +
      '<rect x="-12.5" y="-8.5" width="25" height="20" rx="5" fill="url(#tr-sitz)" stroke="#2a1404" stroke-width="1.3"/>' +
      '<rect x="-9.5" y="-5.5" width="19" height="14.5" rx="4.5" fill="' + (k ? lobbyFarbe(d, k) : "#c9a25a") + '"/><rect x="-9.5" y="-5.5" width="19" height="14.5" rx="4.5" fill="url(#tr-polster)" stroke="#2a1404" stroke-opacity=".7" stroke-width=".8"/>' +
      '<path d="M-6-2.5l12 0M-6 2l12 0M-6 6.5l12 0" stroke="#000" stroke-opacity=".13" stroke-width=".8"/>' +
      '<path d="M-17-12.5Q0-26 17-12.5L14.5-7Q0-17.5-14.5-7z" fill="#5e3412" stroke="#24110a" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<path d="M-13-12Q0-21.5 13-12" fill="none" stroke="#c99a5a" stroke-opacity=".55" stroke-width="1"/>' +
      '<circle cx="-15.6" cy="-10" r="2.7" fill="#e6bf5c" stroke="#4a2f08" stroke-width=".9"/><circle cx="15.6" cy="-10" r="2.7" fill="#e6bf5c" stroke="#4a2f08" stroke-width=".9"/></g></g>';
    if (!k) continue;
    const farbe = lobbyFarbe(d, k), c = rgb(farbe), hell = (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 > 150, name = d.spieler[k].name || "Spieler";
    const wx = 200 + (R + 9) * Math.cos(a), wy = 200 + (R + 9) * Math.sin(a);
    wappen += '<g transform="translate(' + f1(wx) + " " + f1(wy) + ')"><g class="sitz' + (nr >= 0 ? " neu" : "") + (k === ich ? " ich" : "") + '"' +
      (nr >= 0 ? ' style="--dx:' + f1(Math.cos(a) * 34) + ";--dy:" + f1(Math.sin(a) * 34) + ";animation-delay:" + (nr * 0.07 + 0.12).toFixed(2) + 's"' : "") + "><title>" + esc(name) + (k === d.host ? " (Gastgeber)" : "") + "</title>" +
      (k === ich ? '<circle r="22" fill="url(#tr-gold)" class="glanz"/>' : "") +
      '<g transform="scale(1.3)"><path d="M0-11.5l9 3v8.2c0 5.6-3.8 9.6-9 11.8-5.2-2.2-9-6.2-9-11.8v-8.2z" fill="' + farbe + '" stroke="#24160a" stroke-width="1.3"/>' +
      '<path d="M0-11.5l9 3v8.2c0 5.6-3.8 9.6-9 11.8z" fill="rgba(0,0,0,.14)"/><path d="M-6.5-6.6l6.5-2.2" stroke="rgba(255,255,255,.5)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M0-10.3l7.8 2.6v7.3c0 4.9-3.3 8.4-7.8 10.3-4.5-1.9-7.8-5.4-7.8-10.3v-7.3z" fill="none" stroke="#f0d68a" stroke-opacity=".55" stroke-width=".6"/>' +
      '<text y="4.6" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="10.5" fill="' + (hell ? "#2b1d06" : "#fffbe8") + '">' + esc((String(name).trim()[0] || "?").toUpperCase()) + "</text></g>" +
      (k === d.host ? '<g class="krone" transform="translate(0 -24)"><path d="M-9.5 4h19l1.6-9.5-5.3 4.2L0-9.5l-5.8 8.2-5.3-4.2z" fill="#f0c64e" stroke="#5a3a08" stroke-width="1.3" stroke-linejoin="round"/>' +
                       '<path d="M-9.5 4h19" stroke="#b8861c" stroke-width="2"/><circle cy="-9.5" r="1.6" fill="#fff3bd" stroke="#5a3a08" stroke-width=".7"/><circle cx="-1" cy="1.2" r="1.3" fill="#a8291a"/></g>' : "") + "</g></g>";
  }
  s += stuehle;
  /* Tafel aus Dielen: dunkler Rand mit Messingnieten, Maserung, Schatten zum Rand hin und warmes Licht in der Mitte */
  const dielen = [];
  for (let j = 0; j < 8; j++) {
    const x0 = 94 + j * 27, ton = ["#b47a3e", "#a86f36", "#bb8546", "#a26a32", "#b07640", "#a97238", "#b98244", "#a46c34"][j];
    dielen.push('<rect x="' + x0 + '" y="90" width="27" height="220" fill="' + ton + '"/><rect x="' + x0 + '" y="90" width="27" height="220" fill="url(#tr-diele)"/>' +
      '<path d="M' + (x0 + 8 + (j % 3) * 4) + " 92c3 40-4 70 1 110s-3 70 2 106M" + (x0 + 17 - (j % 2) * 5) + ' 92c-2 36 5 66 0 104s4 72-1 112" fill="none" stroke="#5a3010" stroke-opacity=".2" stroke-width=".9"/>' +
      (j % 3 === 1 ? '<ellipse cx="' + (x0 + 13) + '" cy="' + (130 + j * 19) + '" rx="3.2" ry="5.5" fill="none" stroke="#5a3010" stroke-opacity=".28" stroke-width=".9"/>' : "") +
      '<path d="M' + x0 + ' 90v220" stroke="#3e1f08" stroke-opacity=".55" stroke-width="1"/>');
  }
  s += '<ellipse cx="205" cy="212" rx="124" ry="121" fill="rgba(20,6,0,.45)"/>' +
       '<circle cx="200" cy="200" r="117" fill="url(#tr-rand)" stroke="#24110a" stroke-width="2"/>' +
       '<circle cx="200" cy="200" r="113.5" fill="none" stroke="#a8743a" stroke-opacity=".55" stroke-width="1"/>' +
       Array.from({length: 16}, (_, i) => { const a = i * Math.PI / 8 + Math.PI / 16; return '<circle cx="' + f1(200 + 111.5 * Math.cos(a)) + '" cy="' + f1(200 + 111.5 * Math.sin(a)) + '" r="1.9" fill="#f0cf72" stroke="#4a2f08" stroke-width=".6"/>'; }).join("") +
       '<g clip-path="url(#tr-platte)">' + dielen.join("") + '<circle cx="200" cy="200" r="106" fill="url(#tr-schatten)"/><circle cx="200" cy="200" r="106" fill="url(#tr-warm)"/></g>' +
       '<circle cx="200" cy="200" r="106" fill="none" stroke="#2a1404" stroke-width="1.6"/>' +
       '<path d="M116 170a88 88 0 0 1 108-70" fill="none" stroke="#fff2cf" stroke-opacity=".08" stroke-width="5" stroke-linecap="round"/>';
  /* Auf der Tafel: Karte mit Fahne, ein Becher und drei Kerzen */
  s += '<g transform="rotate(-8 200 200)"><rect x="161" y="175" width="80" height="58" rx="3" fill="rgba(30,10,0,.35)"/><rect x="158" y="171" width="80" height="58" rx="3" fill="#f0deae" stroke="#8a6a2e" stroke-width="1.6"/>' +
       '<path d="M158 189q20-6 40 2t40-4M158 211q22-8 42 0t38-2" stroke="#c7a466" stroke-width="1" fill="none"/>' +
       '<g fill-opacity=".85"><circle cx="174" cy="185" r="5" fill="#c62828"/><circle cx="185" cy="193" r="4" fill="#c62828"/><circle cx="212" cy="182" r="5" fill="#1e4fa8"/><circle cx="222" cy="196" r="4.5" fill="#1e4fa8"/>' +
       '<circle cx="178" cy="213" r="4.5" fill="#e6a100"/><circle cx="206" cy="217" r="5" fill="#2e7d32"/><circle cx="224" cy="213" r="3.5" fill="#6a1b9a"/></g>' +
       '<path d="M199 203V183" stroke="#2b1d06" stroke-width="1.8" stroke-linecap="round"/><path d="M199 183h13l-3.5 4 3.5 4h-13z" fill="#a8291a" stroke="#2b1d06" stroke-width="1.1" stroke-linejoin="round"/>' +
       '<circle cx="199" cy="204" r="3" fill="#fff" stroke="#a8291a" stroke-width="1.6"/></g>' +
       '<g transform="translate(252 178)"><ellipse cx="2" cy="3" rx="9" ry="8" fill="rgba(30,10,0,.35)"/><circle r="8" fill="#d9b55a" stroke="#5a3a08" stroke-width="1.2"/><circle r="6" fill="none" stroke="#8a6414" stroke-width=".8"/><circle r="5.2" fill="#7e1a10"/><ellipse cx="-1.4" cy="-1.6" rx="2.2" ry="1.2" fill="#c84a36" opacity=".6"/><path d="M-4-3.5a5.6 5.6 0 0 1 5-2" stroke="#fff3c4" stroke-opacity=".7" stroke-width="1" fill="none"/></g>';
  [[200, 122], [136, 244], [264, 244]].forEach(([x, y], i) => {
    s += '<g class="kerze" transform="translate(' + x + " " + y + ')">' +
         '<ellipse cx="3" cy="11" rx="11" ry="4" fill="rgba(30,10,0,.4)"/><ellipse cy="9" rx="10" ry="4" fill="#d9b55a" stroke="#5a3a08" stroke-width="1"/><ellipse cy="8" rx="6.5" ry="2.2" fill="#f2d98a" opacity=".7"/>' +
         '<rect x="-4.2" y="-8" width="8.4" height="17" rx="2" fill="url(#tr-kerze)" stroke="#8a6a2e" stroke-width=".9"/><path d="M-4.2-6c1.5 0 1.5 4 2.6 4s.8-3 2.2-3 1 2.4 2 2.4 1.2-3.4 1.6-3.4" fill="none" stroke="#e9dcb8" stroke-width="1.2" stroke-linecap="round"/>' +
         '<path d="M0-8v-2.2" stroke="#2b1d06" stroke-width="1.2"/></g>';
  });
  return s + wappen + "</svg>";
}
function tafelrunde(d, ich, raumId) {
  const ids = lobbyIds(d), w = el("div", "kr-tafelrunde"), bild = el("div", "kr-tafelbild");
  if (TAFEL.raum !== raumId) { TAFEL.raum = raumId; TAFEL.gesehen = new Set(); }
  const neu = RUHIG ? [] : ids.filter(k => !TAFEL.gesehen.has(k));
  ids.forEach(k => TAFEL.gesehen.add(k));
  bild.innerHTML = tafelBild(d, ich, neu);
  /* Flammen und Kerzenschein liegen als eigene Ebenen über der Zeichnung: Sie flackern, ohne dass die ganze Tafel neu gezeichnet wird */
  [[200, 122], [136, 244], [264, 244]].forEach(([x, y], i) => {
    const schein = el("span", "tr-schein"), flamme = el("span", "tr-flamme");
    schein.style.cssText = "left:" + (x - 36) / 4 + "%;top:" + (y - 52) / 4 + "%;animation-delay:" + (i * 0.5) + "s";
    flamme.style.cssText = "left:" + (x - 5) / 4 + "%;top:" + (y - 24) / 4 + "%;animation-delay:" + (i * 0.37) + "s";
    flamme.innerHTML = '<svg viewBox="0 0 10 14" aria-hidden="true"><path d="M5 .5c3.8 4.4 4.6 7.8 0 12.6C.4 8.3 1.2 4.9 5 .5z" fill="#ffc94a" stroke="#e8771a" stroke-width=".9"/><path d="M5 5c1.6 2 2 3.6 0 5.8-2-2.2-1.6-3.8 0-5.8z" fill="#fff6d0"/></svg>';
    bild.append(schein, flamme);
  });
  const ol = el("ol", "kr-tafelliste" + (ids.length > 8 ? " viele" : "") + (ids.length > 14 ? " voll" : ""));
  ids.forEach(k => {
    const weg = LV.raum && LV.raum.id === raumId && k !== ich && !lobbyLebt(k, 100000);  // gerade nicht im Tab (Hintergrund-Tabs melden sich nur etwa einmal pro Minute)
    const li = el("li", "platte" + (k === ich ? " ich" : "") + (k === d.host ? " host" : "") + (neu.includes(k) ? " neu" : "") + (weg ? " weg" : ""));
    if (weg) li.title = "Gerade nicht da, der Platz bleibt frei für die Rückkehr";
    li.style.setProperty("--farbe", lobbyFarbe(d, k));
    li.append(schild(lobbyFarbe(d, k), d.spieler[k].name), el("b", null, d.spieler[k].name || "Spieler"));
    if (k === ich) li.appendChild(el("small", "du", "du"));
    if (k === d.host) { const kr = zeichen("krone", "krone"); kr.title = "Gastgeber"; li.appendChild(kr); }
    ol.appendChild(li);
  });
  const frei = K.LOBBY_MAX - ids.length;
  if (ids.length < 4) ol.appendChild(el("li", "tafelhinweis", ich ? "Schick deinen Mitspielern den Link unten. Wer beitritt, setzt sich mit seinem Wappen an die Tafel."
                                                                  : "Wenn du beitrittst, setzt du dich mit deinem Wappen an die Tafel."));
  if (frei > 0) {
    const f = el("li", "platte frei");
    f.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14l-1 7H6z" fill="#b98a4e" stroke="#5a3a08" stroke-width="1.4" stroke-linejoin="round"/><rect x="4" y="11" width="16" height="4" rx="1.5" fill="#8f5a28" stroke="#5a3a08" stroke-width="1.4"/><path d="M6 15v6M18 15v6" stroke="#5a3a08" stroke-width="1.8" stroke-linecap="round"/></svg>';
    f.appendChild(el("span", null, frei === 1 ? "Noch ein Platz frei" : "Noch " + frei + " Plätze frei"));
    ol.appendChild(f);
  }
  w.append(bild, ol);
  return w;
}
function lobbyZeichnen(d) {
  const p = el("section", "panel kr-lobby"), b = el("div", "body"), meld = el("span", "kr-meldung"), n = lobbyIds(d).length;
  const link = location.origin + location.pathname + "#lobby=" + LV.raum.id;
  b.classList.add("tafelsaal");
  const kopf = lobbyKopf("Wartesaal · " + n + " von " + K.LOBBY_MAX + " Spielern", d), offen = d.o !== false;
  if (lobbyLeiter()) {                                                // öffentlich ab Werk (Dennis 20.12.2026 19:07), jederzeit umschaltbar
    const sch = el("button", "sg-schalter" + (offen ? " an" : "")), raum = LV.raum;
    sch.type = "button"; sch.setAttribute("aria-pressed", String(offen));
    sch.title = offen ? "Die Lobby steht im Aushang auf der Startseite, jeder kann beitreten" : "Nur wer den Link hat, kann beitreten";
    sch.append(el("i"), el("span", null, "Öffentlich zeigen"));
    sch.addEventListener("click", () => { sch.disabled = true; raum.ergaenzen("", {o: !offen}).catch(() => { sch.disabled = false; }); });
    const aendern = knopfMit("feder", "Lobby einstellen", "kr-messing klein kr-cfgknopf", lobbyEinstellen);   // Gastgeber ändert bis zum Start (Dennis 3a)
    aendern.title = "Spielart und Settings der Lobby ändern. Alle sehen die Änderung sofort.";
    const rechts = el("div", "kr-kopfrechts");
    rechts.append(sch, aendern);
    kopf.appendChild(rechts);
  } else kopf.appendChild(el("span", "sg-oeffentlich", offen ? "Öffentlich" : "Nur per Link"));
  b.append(kopf, tafelrunde(d, LV.ich, LV.raum.id));
  /* Einladung als versiegelte Rolle mit Kopierknopf (Review I4) */
  const z = el("div", "kr-einladung"), siegel = el("span", "siegel"), text = el("div", "text");
  siegel.appendChild(zeichen("kette"));
  text.append(el("small", null, "Einladung · über diesen Link treten deine Mitspieler bei"), el("code", null, link));
  /* Beim Kopieren drückt sich das Siegel ein und ein roter Stempel „Kopiert“ landet auf der Rolle */
  const stempel = el("span", "stempel", "Kopiert");
  text.appendChild(stempel);
  z.append(siegel, text, knopfMit("kette", "Link kopieren", "kr-messing", () => kopieren(link, meld).then(ok => {
    z.classList.remove("kopiert"); void z.offsetWidth; z.classList.toggle("kopiert", ok);
  })), meld);
  b.appendChild(z);
  const unten = el("div", "zeile");
  if (lobbyLeiter()) {
    const los = knopfMit("flagge", "Spiel beginnen", "kr-haupt", lobbyNaechste);
    los.disabled = n < 2;
    unten.append(los, hinweis(n < 2 ? "Sobald ein Mitspieler da ist, kannst du beginnen." : "Wer später kommt, kann nicht mehr einsteigen."));
  } else { const w = el("p", "kr-hinweis kr-wartet", "Du bist dabei. Der Gastgeber beginnt das Spiel"); unten.appendChild(w); }
  const fort = knopfMit("haus", "Zur Startseite", "kr-gross", zumStart);
  fort.title = "Dein Platz bleibt. Oben bringt dich das Band zurück, und beginnt das Spiel, holt es dich automatisch in die Runde.";
  unten.append(fort, knopf("Lobby verlassen", "kr-gross", lobbyVerlassen));
  b.appendChild(unten);
  p.append(band("Lobby"), b);
  $("lobby").replaceChildren(p);
}
function lobbyStand(d) {
  if (!LV.raum) return;
  if (S.phase === "ende" && LV.n > 0) { revancheKnopf(d); return; } // nach dem Spiel hört der Raum nur noch auf eine Revanche
  if (!d) { liveFehler("Diese Lobby wurde geschlossen."); return; }
  lobbyIds(d).forEach(k => { const s = d.spieler[k].seen; if (LV.gesehen[k] !== s) { LV.gesehen[k] = s; LV.zuletzt[k] = Date.now(); } });
  aushangPflegen(d);
  if (!d.runde) { if (S.phase !== "ende") { lobbyZeichnen(d); lobbyBand(); } return; }
  const n = d.runde.n;
  if (n > LV.n) {                                                   // neue Runde
    LV.n = n;
    const m = lobbyArt(d), st = lobbyStufe(d);
    G = {modus: m, startwert: LV.raum.id, zeit: d.cfg.z || 30, gebiet: d.cfg.g, stamm: d.cfg.a, karte: d.cfg.k, stufe: st, runden: lobbyRunden(d), D: d.D || W.D, live: true,
         minPunkte: m === "wer" ? K.werGrenze(W, st) : 0};
    if (n === 1) { S.erg = []; S.fenster = []; }
    S.r = n - 1; S.fenster[S.r] = {x0: d.runde.x0, y0: d.runde.y0, gr: 10};
    LV.frist = Date.now() + G.zeit * 1000 + 6000;
    $("rangliste").hidden = true;
    $("spiel").classList.remove("ohnezeit");
    zeige("spiel"); groesse(); rundeBeginnen();
    return;
  }
  if (S.phase === "warten") aktionen();
  if (LV.aufgeloest === n && S.phase === "aufloesung") { LV.tabelle = K.rangliste(d.spieler, d.tipps, n); ranglisteZeichnen(d); }   // ein später Tipp kam noch an
  lobbyPruefen();
}
function lobbyGetippt() {
  const d = LV.raum.daten || {}, t = (d.tipps && d.tipps[LV.n]) || {}, ids = lobbyIds(d);
  return {da: ids.filter(k => t[k]).length, alle: ids.length};
}
/* Aufgelöst wird, sobald alle getippt haben, spätestens sechs Sekunden nach Ablauf der Zeit (für Spieler, die weg sind). */
function lobbyPruefen() {
  if (!LV.raum || !LV.n || LV.aufgeloest >= LV.n || S.phase !== "warten") return;
  const g = lobbyGetippt();
  if (g.da >= g.alle || Date.now() > LV.frist) { LV.aufgeloest = LV.n; lobbyAufloesen(LV.raum.daten); }
}
function lobbyWache() {
  if (!LV.raum) return;
  lobbyPruefen();
  if (S.phase === "aufloesung" && LV.aufgeloest === LV.n && LV.n < G.runden && lobbyLeiter() && Date.now() > LV.aufgeloestUm + 20000) lobbyNaechste();
  if (S.phase === "aufloesung" && !$("aktion-welt").querySelector("button") && LV.n < G.runden && lobbyLeiter()) aktionen();   // die Leitung ist auf mich übergegangen
}
function liveTipp(p, wahl) {
  S.phase = "warten";
  const tipp = {x: S.pin ? Math.round(S.pin.x * 100) / 100 : -1, y: S.pin ? Math.round(S.pin.y * 100) / 100 : -1, p};
  if (wahl != null) tipp.w = wahl;
  S.meinTipp = tipp;
  LV.raum.schreiben("tipps/" + LV.n + "/" + LV.ich, tipp).then(lobbyPruefen).catch(() => liveFehler("Die Verbindung zur Lobby ist abgerissen."));
  kopf(); aktionen(); legende(); ausZeichnen(); weltZeichnen();
}
function lobbyAufloesen(d) {
  zeitStoppen();
  const n = LV.n, t = (d.tipps && d.tipps[n]) || {}, f = S.fenster[S.r], meins = t[LV.ich] || S.meinTipp || {x: -1, y: -1, p: 0};
  S.pin = meins.x >= 0 ? {x: meins.x, y: meins.y} : null;
  S.andere = lobbyIds(d).filter(k => k !== LV.ich && t[k] && t[k].x >= 0).map(k => ({x: t[k].x, y: t[k].y, farbe: lobbyFarbe(d, k)}));
  if (G.modus === "wer") {
    const wahl = typeof meins.w === "number" ? meins.w : -1;
    S.antwort = wahl; S.erg[S.r] = {f, p: wahl === S.wer.ziel ? 1 : 0, ziel: S.wer.ziel, wahl};
    if (wahl === S.wer.ziel) ton("fanfare", 2, 0.35); else ton("falsch", null, 0.3);
  } else S.erg[S.r] = {f, d: S.pin ? K.abstand(S.pin.x, S.pin.y, f) : null, p: meins.p, max: G.modus === "aufdecken" ? Math.max(meins.p || 0, K.AUFDECK_STUFEN[S.stufe] || K.MAX_PUNKTE) : K.MAX_PUNKTE, pin: S.pin};
  LV.tabelle = K.rangliste(d.spieler, d.tipps, n);
  LV.aufgeloestUm = Date.now();
  aufloesen();
  ranglisteZeichnen(d);
}
function ranglisteZeichnen(d) {
  const box = $("rangliste"), b = el("div", "body kr-rangbody"), n = LV.n, t = (d.tipps && d.tipps[n]) || {}, f = S.fenster[n - 1];
  const beste = Math.max(1, ...LV.tabelle.map(z => z.summe)), vor = (LV.plaetze || {})[n - 1] || {};
  LV.plaetze = LV.plaetze || {}; LV.plaetze[n] = {};
  LV.tabelle.forEach(z => { LV.plaetze[n][z.k] = z.platz; });
  LV.tabelle.forEach((z, i) => {
    const r = el("div", "kr-rang" + (z.k === LV.ich ? " ich" : "")), bal = el("span", "balken"), fu = el("i"), tp = t[z.k];
    r.dataset.k = z.k;
    if (vor[z.k] && vor[z.k] > z.platz) r.classList.add("steigt");    // Aufsteiger leuchten kurz auf, nachdem sie an ihren Platz geglitten sind
    if (LV.n > 1) r.style.animation = "none"; else r.style.animationDelay = (i * 0.05) + "s";
    fu.style.background = lobbyFarbe(d, z.k); fu.style.width = (z.summe / beste * 100) + "%"; bal.appendChild(fu);
    const dist = G.modus === "wer" ? (!tp || typeof tp.w !== "number" || tp.w < 0 ? "keine Antwort" : tp.p ? "richtig" : "falsch") :
                 !tp ? "kein Tipp" : tp.x < 0 ? "kein Tipp" : (() => { const a = K.abstand(tp.x, tp.y, f); return a < 1 ? "getroffen" : K.zahl(Math.round(a)) + (Math.round(a) === 1 ? " Feld" : " Felder"); })();
    const w = vor[z.k] ? vor[z.k] - z.platz : 0, wechsel = el("span", "wechsel" + (w > 0 ? " auf" : w < 0 ? " ab" : ""), w > 0 ? "▲" + w : w < 0 ? "▼" + (-w) : "");   // Überholen sichtbar (Review I2)
    r.append(el("span", "platz p" + Math.min(z.platz, 4), String(z.platz)), wechsel, schild(lobbyFarbe(d, z.k), z.name), el("b", "wer", z.name + (z.k === LV.ich ? " (du)" : "")),
             el("span", "dist", dist), el("span", "plus", G.modus === "wer" ? (z.letzte ? "+1" : "±0") : "+" + K.zahl(z.letzte)), bal, el("b", "summe", K.zahl(z.summe)));
    b.appendChild(r);
  });
  const kopfz = el("div", "kr-rangkopf"), aus = mitKurz(knopf("Ausschnitt zeigen", "kr-messing klein", () => {
    box.hidden = true;
    if (!$("aktion-aus").querySelector(".kr-zurueck")) $("aktion-aus").prepend(knopfMit("leute", "Rangliste zeigen", "kr-gross kr-zurueck", () => { box.hidden = false; $("aktion-aus").querySelector(".kr-zurueck").remove(); }));
  }), "Ausschnitt");
  kopfz.append(band((G.modus === "wer" ? "Nach Frage " : "Nach Runde ") + n + " von " + G.runden), aus);   // Band statt flacher Kopfzeile (Review I1, X2)
  b.style.gridTemplateRows = "repeat(" + LV.tabelle.length + ", minmax(0, min(46px, " + (100 / LV.tabelle.length).toFixed(3) + "%)))";
  b.classList.toggle("eng", LV.tabelle.length > 10);
  box.replaceChildren(kopfz, b);
  box.hidden = false;
  rangZweispaltig(b, LV.tabelle.length, 46);
  if (!RUHIG && LV.merkRang) b.querySelectorAll(".kr-rang").forEach(z => {      // von der alten Stelle an die neue gleiten
    const alt = LV.merkRang[z.dataset.k];
    if (alt == null || !z.animate) return;
    const dy = alt - z.offsetTop;
    if (dy) z.animate([{transform: "translateY(" + dy + "px)", zIndex: 2}, {transform: "none", zIndex: 2}], {duration: 900, delay: 500, fill: "backwards", easing: "cubic-bezier(.2,.8,.2,1)"});
  });
  LV.merkRang = {};
  b.querySelectorAll(".kr-rang").forEach(z => { LV.merkRang[z.dataset.k] = z.offsetTop; });
  kopf();
}
function lobbyNaechste() {
  if (!LV.raum || !lobbyLeiter()) return;
  const d = LV.raum.daten, n = LV.n;
  if (n >= lobbyRunden(d)) return;
  if (!n) lobbyIds(d).filter(k => !lobbyLebt(k, WARTEFRIST)).forEach(k => LV.raum.loeschen("spieler/" + k).catch(() => {}));
  if (!n && lobbyIds(d).filter(k => lobbyLebt(k, WARTEFRIST)).length < 2) return;
  const wer = lobbyArt(d) === "wer", st = lobbyStufe(d);
  const f = K.rundeNr(LV.raum.id, W, {gebiet: d.cfg.g, stamm: d.cfg.a, minEigene: wer ? 3 : 0, minPunkte: wer ? K.werGrenze(W, st) : 0, stufe: wer ? st : ""}, n);
  if (!f) return;
  LV.raum.schreiben("runde", {n: n + 1, x0: f.x0, y0: f.y0}).catch(() => liveFehler("Die Verbindung zur Lobby ist abgerissen."));
}
function lobbyEnde() {
  if (S.phase === "ende" || !LV.raum) return;
  merken(AKTIV, null);
  zeitStoppen();
  S.phase = "ende";
  const d = LV.raum.daten || {}, tab = K.rangliste(d.spieler, d.tipps, LV.n), ich = tab.find(z => z.k === LV.ich) || {platz: tab.length, summe: 0, name: "Du"};
  if (lobbyLeiter()) LV.raum.ergaenzen("", {ende: true}).catch(() => {});
  const sieger = tab.filter(z => z.platz === 1).map(z => z.name), wer = G && G.modus === "wer", N = (G && G.runden) || 5;
  const mit = x => wer ? x + (x === 1 ? " richtigen Antwort" : " richtigen Antworten") : K.zahl(x) + " Punkten";
  const b = urkunde("Siegerehrung · Lobby", {text: ich.platz + ".", unter: "Platz"}, ich.platz === 1 ? (sieger.length > 1 ? "Geteilter Sieg" : "Sieg") : ich.platz + ". Platz",
                    ich.platz === 1 ? "Du gewinnst mit " + mit(ich.summe) + (tab[1] && tab[1].platz > 1 ? ", " + (wer ? ich.summe - tab[1].summe : K.zahl(ich.summe - tab[1].summe)) + " vor " + tab[1].name + "." : ".")
                      : sieger.join(" und ") + (sieger.length > 1 ? " gewinnen" : " gewinnt") + " mit " + mit(tab[0] ? tab[0].summe : 0) + "." +
                        (wer ? " Du hast " + ich.summe + " von " + N + " richtig." : " Du hast " + K.zahl(ich.summe) + " Punkte gesammelt."));
  if (ich.platz === 1 && !RUHIG) konfetti(b.parentNode);
  ton("fanfare", ich.platz === 1 ? 3 : ich.platz <= 3 ? 2 : 1, 0.3);
  const tr = el("div", "kr-treppchen");
  treppchenBauen(tr, tab.slice(0, 3).map(z => ({name: z.name, wert: wer ? z.summe + " richtig" : K.zahl(z.summe), farbe: lobbyFarbe(d, z.k), platz: z.platz})));
  b.appendChild(tr);
  b.parentNode.classList.add("lobby");
  const liste = el("div", "kr-runden kr-endliste" + (tab.length > 10 ? " eng" : "")), beste = Math.max(1, tab[0] ? tab[0].summe : 1);
  tab.forEach((z, i) => {
    const r = el("div", "kr-rang" + (z.k === LV.ich ? " ich" : "")), bal = el("span", "balken"), fu = el("i");
    r.style.animationDelay = (0.3 + i * 0.06) + "s";
    fu.style.background = lobbyFarbe(d, z.k); bal.appendChild(fu);
    setTimeout(() => { fu.style.width = (z.summe / beste * 100) + "%"; }, RUHIG ? 0 : 500 + i * 60);
    r.append(el("span", "platz p" + Math.min(z.platz, 4), String(z.platz)), schild(lobbyFarbe(d, z.k), z.name), el("b", "wer", z.name + (z.k === LV.ich ? " (du)" : "")),
             el("span", "dist", wer ? z.runden.map(p => p ? "✓" : "✗").join(" ") : z.runden.map(p => K.zahl(p)).join(" · ")), bal, el("b", "summe", K.zahl(z.summe)));
    liste.appendChild(r);
  });
  liste.style.gridTemplateRows = "repeat(" + tab.length + ", minmax(0, min(44px, " + (100 / Math.max(1, tab.length)).toFixed(3) + "%)))";
  b.appendChild(liste);
  /* Eigene Platzierung als Plakette, Revanche mit denselben Spielern als Hauptweg (Review I3). Der Raum bleibt offen, damit
     alle sehen, wenn jemand zur Revanche einlädt. */
  const pl = el("div", "kr-eigenplatz"), med = el("div", "medaille" + (ich.platz <= 3 ? " p" + ich.platz : "") + (ich.platz <= 10 ? " lorbeer" : ""));
  med.appendChild(el("b", null, ich.platz + "."));
  const pt = el("div", "text");
  pt.append(el("b", null, ich.platz === 1 ? "Du hast gewonnen!" : "Dein Platz: " + ich.platz + " von " + tab.length), el("span", null, wer ? ich.summe + " von " + N + " richtig" : K.zahl(ich.summe) + " Punkte · beste Runde " + K.zahl(Math.max(0, ...((ich.runden || [0]))))));
  pl.append(med, pt);
  b.appendChild(pl);
  const kn = el("div", "kr-knoepfe");
  kn.id = "lobby-ende-knoepfe";
  kn.append(knopfMit("nochmal", "Revanche", "kr-haupt", revanche), knopfMit("haus", "Zum Start", "kr-leise", zumStart));
  b.appendChild(kn);
  if (LV.herz) clearInterval(LV.herz);
  if (LV.wache) clearInterval(LV.wache);
  LV.herz = null; LV.wache = null; LV.revancheVon = d.revanche || null;
  zeige("ende");
  rangZweispaltig(liste, tab.length, 44);
  revancheKnopf(d);
}
/* Revanche: Wer zuerst klickt, eröffnet eine neue Lobby mit denselben Regeln und hinterlegt sie im alten Raum; die anderen treten bei. */
async function revanche() {
  const alt = LV.raum, d = (alt && alt.daten) || {}, warGastgeber = !!LV.ich && d.host === LV.ich;
  if (d.revanche) { const id = d.revanche; liveSchliessen(true); lobbyGast(id, true, warGastgeber); return; }
  if (!alt) { zumStart(); return; }
  const cfg = d.cfg;
  liveSchliessen(true);
  const neu = await lobbyEroeffnen(cfg);
  if (neu) alt.ergaenzen("", {revanche: neu}).catch(() => {});
}
/* Viele Spieler in einem niedrigen Fenster: zwei Spalten statt zerquetschter Zeilen (Prüfung 21.12.2026 02:05). */
function rangZweispaltig(liste, n, hoch) {
  liste.classList.remove("zwei");
  if (n <= 10 || liste.clientHeight / n >= 32) return;
  const z = Math.ceil(n / 2);
  liste.classList.add("zwei");
  liste.style.gridTemplateRows = "repeat(" + z + ", minmax(0, min(" + hoch + "px, " + (100 / z).toFixed(3) + "%)))";
}
function revancheKnopf(d) {
  const kn = $("lobby-ende-knoepfe");
  if (!kn || !d || !d.revanche) return;
  const b = kn.querySelector("button.kr-haupt");
  b.replaceChildren(zeichen("nochmal"), "Zur Revanche");
  b.classList.add("lockt");
}

/* ---------- Start der Seite ----------
   Laden: Die Pergamentrolle entrollt sich mit dem Fortschritt (Review A1). Gemessen wird in Bytes; die Größen vom letzten
   Besuch helfen beim nächsten Mal, sonst gelten Erfahrungswerte. */
const LADEN = {ziel: 0.03, ist: 0, fertig: false, bytes: {}, soll: Object.assign({villages: 1900000, players: 430000, allies: 19000}, lesen("k259-staemmeguessr-groesse") || {})};
function ladeMelden(name) {
  return n => {
    LADEN.bytes[name] = n;
    const da = Object.keys(LADEN.soll).reduce((s, k) => s + Math.min(LADEN.bytes[k] || 0, LADEN.soll[k]), 0), soll = Object.keys(LADEN.soll).reduce((s, k) => s + LADEN.soll[k], 0);
    LADEN.ziel = Math.max(LADEN.ziel, Math.min(0.97, 0.03 + 0.94 * da / soll));
  };
}
/* Ladebildschirm (Design-Überarbeitung 21.12.2026): Logo, die Rolle entrollt sich, eine Feder zieht die Tintenlinie mit, der Satz darunter
   sagt, woran gerade gezeichnet wird. Bewegt werden nur transform und clip-path. */
function ladeBild() {
  if (LADEN.fertig) return;
  if (!LADEN.logo) { LADEN.logo = true; const l = $("lade-logo"); if (l) l.innerHTML = logoSvg(true); }
  LADEN.ist += (LADEN.ziel - LADEN.ist) * (RUHIG ? 1 : 0.14);
  $("rolle").style.setProperty("--p", LADEN.ist.toFixed(3));
  $("lade-pz").textContent = Math.round(LADEN.ist * 100) + " %";
  const satz = LADEN.ist < 0.36 ? "Die Karte wird entrollt" : LADEN.ist < 0.74 ? "Die Dörfer werden eingezeichnet" : "Die Stämme werden eingefärbt";
  if (satz !== LADEN.satz) { LADEN.satz = satz; $("lade-satz").textContent = satz; }
  requestAnimationFrame(ladeBild);
}
requestAnimationFrame(ladeBild);
AUS.cv = $("cv-aus"); AUS.g = AUS.cv.getContext("2d");
WELT.cv = $("cv-welt"); WELT.g = WELT.cv.getContext("2d");
Promise.all([loadData("villages", ladeMelden("villages")), loadData("players", ladeMelden("players")), loadData("allies", ladeMelden("allies")), loadData("units").catch(() => null),
             fetch("live.json", {cache: "no-cache"}).then(r => r.ok ? r.json() : {}).catch(() => ({}))])
  .then(([v, p, a, u, live]) => {
    LADEN.fertig = true; $("rolle").style.setProperty("--p", "1"); $("lade-pz").textContent = "100 %";
    merken("k259-staemmeguessr-groesse", {villages: LADEN.bytes.villages || LADEN.soll.villages, players: LADEN.bytes.players || LADEN.soll.players, allies: LADEN.bytes.allies || LADEN.soll.allies});
    W = K.welt(v, p, a);
    let seite = Math.ceil(Math.max(W.box.x1 - W.box.x0, W.box.y1 - W.box.y0)) + 26;
    seite += seite % 2;
    MB = {x0: Math.round(W.cx - seite / 2), y0: Math.round(W.cy - seite / 2), seite};
    const snob = u && (u.units || []).find(x => x.id === "snob");
    if (snob && snob.min_per_field > 0) AG_MIN = snob.min_per_field;
    L.setzeDb(live && live.db);
    $("halle-auf").hidden = !L.verfuegbar();
    const alt = lesen("k259-staemmeguessr-einst") || {};
    if (!lesen("k259-staemmeguessr-zeit30")) { alt.zeit = 30; merken("k259-staemmeguessr-zeit30", true); }   // einmalig alle auf 30 Sekunden (Dennis 21.12.2026 01:39, 5b)
    if (MODI[alt.modus] && alt.modus !== "lobby") S.modus = alt.modus;   // die Lobby ist keine Spielart mehr (2a)
    const e = K.einstellungen({modus: S.modus, startwert: "xxxx", zeit: alt.zeit, gebiet: alt.gebiet, stamm: alt.stamm, karte: alt.karte});
    S.zeit = e.zeit; S.gebiet = e.gebiet; S.karte = e.karte; if (DORFNAME[alt.dorf]) S.dorf = alt.dorf; if (STUFENNAME[alt.stufe]) S.werStufe = alt.stufe; S.stamm = W.stamm.has(e.stamm) ? e.stamm : 0;
    startBauen(); ausZiehen(); weltBedienen();
    loadData("landschaft").then(d => { if (d && d.abschnitte && d.n) { LAND = d; EBENEN = {}; HELD.grund = null; ausZeichnen(); weltZeichnen(); } }).catch(() => {});
    const l = K.linkLesen(location.hash), aktiv = lesen(AKTIV);
    if (l) einladungZeigen(l);
    else if (aktiv && aktiv.raum && Date.now() - (aktiv.um || 0) < 3 * 3600000) einladungZeigen({live: aktiv.raum, zurueck: true});
    zeige("start"); startAktualisieren();
    window.addEventListener("resize", groesse);
    /* Tab zu: Der Platz bleibt (Dennis 21.12.2026 01:21). Wer zurückkommt, sitzt wieder dort; wer wegbleibt, fällt beim Spielstart heraus. */
    document.addEventListener("keydown", ev => {
      if (G && S.phase === "runde" && G.modus === "wer" && /^[1-4]$/.test(ev.key) && !/^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName) && !document.querySelector("dialog[open]")) {
        werAntwort(S.wer.optionen[+ev.key - 1]); return;                 // Tasten 1 bis 4 wählen ein Namensschild
      }
      if (!G || /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(ev.target.tagName) || (ev.key !== "Enter" && ev.key !== " ")) return;
      if (S.phase === "runde" && S.pin) { ev.preventDefault(); tippAbgeben(); }
      else if (S.phase === "aufloesung") { ev.preventDefault(); weiter(); }
    });
  })
  .catch(() => { LADEN.fertig = true; $("lade-text").textContent = "Die Karte konnte nicht geladen werden. Bitte lade die Seite neu."; $("lade").classList.add("fehler"); });
})();
