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

let W = null, MB = null, G = null, EBENEN = {}, LAND = null;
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

/* ---------- Klang (Review X1, Dennis 4a; Musik und Klang-Fenster Dennis 21.12.2026 20:09, 1a 2a 3a) ----------
   Geräusche und Musik entstehen im Browser, ohne Klangdateien: Fahne, Federkiel, Münzen, Fanfare und Lunte aus Schwingungen
   und Rauschen, die Musik aus js/musik.js. Zwei getrennte Wege mit eigenem Regler (Geräusche, Musik), ein gemeinsamer
   Hauptregler für „stumm“ und davor eine weiche Sicherung gegen Übersteuern. Neue Spieler hören die Musik leise (30 %)
   ab der ersten Nutzeraktion; wer den alten Schalter auf „aus“ hatte, beginnt stumm. */
const KLANG = (() => {
  const st = {geraeusche: 70, musik: 30, stumm: lesen("k259-staemmeguessr-ton") === false, stueck: "taverne-1"};
  const k = lesen("k259-staemmeguessr-klang"), prozent = x => Math.max(0, Math.min(100, Math.round(x)));
  if (k && typeof k === "object") {
    if (Number.isFinite(k.geraeusche)) st.geraeusche = prozent(k.geraeusche);
    if (Number.isFinite(k.musik)) st.musik = prozent(k.musik);
    if (typeof k.stumm === "boolean") st.stumm = k.stumm;
    if (typeof k.stueck === "string") st.stueck = k.stueck;
  }
  return st;
})();
const GERAEUSCH_PEGEL = 0.43;                       // bei 70 % genau der frühere Pegel 0,3
const TON = {ctx: null, master: null, geraeusche: null, musik: null, ducken: null, kapelle: null, ruhe: null, duckUhr: null};
function klangMerken() { merken("k259-staemmeguessr-klang", KLANG); }
function klangStueck() { const M = window.MUSIK; return M ? M.stueck(KLANG.stueck) || M.STUECKE[0] || null : null; }
function klangZustand() { return KLANG.stumm || (KLANG.geraeusche <= 0 && KLANG.musik <= 0) ? "stumm" : KLANG.musik > 0 && klangStueck() ? "musik" : "geraeusche"; }
/* Der AudioContext entsteht erst bei der ersten Nutzeraktion: vorher erlaubt der Browser keinen Ton. */
function klangKontext() {
  if (TON.ctx) return TON.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const c = new AC({latencyHint: "playback"}), n = 1024, kurve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, a = Math.abs(x); kurve[i] = a < 0.7 ? x : Math.sign(x) * (0.7 + 0.3 * Math.tanh((a - 0.7) / 0.3)); }
    const sicherung = c.createWaveShaper(); sicherung.curve = kurve; sicherung.connect(c.destination);
    TON.master = c.createGain(); TON.master.gain.value = 0; TON.master.connect(sicherung);
    TON.geraeusche = c.createGain(); TON.geraeusche.gain.value = GERAEUSCH_PEGEL * KLANG.geraeusche / 100; TON.geraeusche.connect(TON.master);
    TON.ducken = c.createGain(); TON.ducken.connect(TON.master);
    TON.musik = c.createGain(); TON.musik.gain.value = KLANG.musik / 100; TON.musik.connect(TON.ducken);
    TON.master.gain.setTargetAtTime(KLANG.stumm ? 0 : 1, c.currentTime, 0.05);
    if (window.MUSIK) TON.kapelle = new window.MUSIK.Kapelle(c, TON.musik);
    TON.ctx = c;
    return c;
  } catch (e) { return null; }
}
/* Regler wirken sofort, mit kurzer Rampe gegen Knacken */
function klangPegel() {
  if (!TON.ctx) return;
  const t = TON.ctx.currentTime;
  TON.geraeusche.gain.setTargetAtTime(GERAEUSCH_PEGEL * KLANG.geraeusche / 100, t, 0.03);
  TON.musik.gain.setTargetAtTime(KLANG.musik / 100, t, 0.05);
  TON.master.gain.setTargetAtTime(KLANG.stumm ? 0 : 1, t, 0.05);
}
/* Musik spielt, wenn sie hörbar ist; sonst ruht die Kapelle und kostet keine Rechenzeit. */
function musikAbgleichen() {
  const k = TON.kapelle, S = klangStueck();
  if (!k || !TON.ctx || TON.ctx.state !== "running") return;
  const hoerbar = !KLANG.stumm && KLANG.musik > 0 && !document.hidden && !!S;
  if (hoerbar && (!k.aktuell || k.aktuell.stk.id !== S.id)) k.spiele(S.id, k.aktuell ? 1.5 : 2.5);
  else if (!hoerbar && (k.aktuell || k.kommt)) k.halt(0.6);            // auch ein Stück, das gerade erst vorbereitet wird
}
function klangWecken() {
  if (KLANG.stumm && !TON.ctx || document.hidden) return;   // stumm: kein Kontext, bis der Klang wieder an ist
  const c = klangKontext();
  if (!c) return;
  if (c.state === "suspended") c.resume().then(musikAbgleichen, () => {});
  else musikAbgleichen();
}
["pointerdown", "keydown"].forEach(art => document.addEventListener(art, () => { if (!TON.ctx || TON.ctx.state !== "running" || TON.kapelle && !TON.kapelle.aktuell && !KLANG.stumm && KLANG.musik > 0) klangWecken(); }, {capture: true, passive: true}));
/* Verborgener Tab: leise ausblenden, Kontext anhalten; zurück: weich wieder einblenden */
document.addEventListener("visibilitychange", () => {
  const c = TON.ctx;
  if (!c) return;
  clearTimeout(TON.ruhe);
  if (document.hidden) {
    TON.master.gain.cancelScheduledValues(c.currentTime); TON.master.gain.setTargetAtTime(0, c.currentTime, 0.08);
    if (TON.kapelle) TON.kapelle.angehalten = true;
    TON.ruhe = setTimeout(() => { if (document.hidden && c.state === "running") c.suspend(); }, 450);
  } else {
    const weiter = () => {
      const t = c.currentTime;
      TON.master.gain.cancelScheduledValues(t); TON.master.gain.setValueAtTime(0, t); TON.master.gain.setTargetAtTime(KLANG.stumm ? 0 : 1, t + 0.05, 0.35);
      if (TON.kapelle) { TON.kapelle.angehalten = false; TON.kapelle.laufen(); }
      musikAbgleichen();
    };
    if (c.state === "suspended") c.resume().then(weiter, () => {}); else weiter();
  }
});
/* In den letzten Sekunden der Lunte tritt die Musik etwas zurück, damit das Ticken trägt. */
function musikDucken() {
  if (!TON.ctx) return;
  TON.ducken.gain.setTargetAtTime(0.45, TON.ctx.currentTime, 0.15);
  clearTimeout(TON.duckUhr);
  TON.duckUhr = setTimeout(() => { if (TON.ctx) TON.ducken.gain.setTargetAtTime(1, TON.ctx.currentTime, 0.6); }, 1800);
}
function tonCtx() {
  if (KLANG.stumm || KLANG.geraeusche <= 0) return null;
  const c = klangKontext();
  if (c && c.state === "suspended" && !document.hidden) c.resume();
  return c;
}
function huelle(c, t0, an, ab, spitze) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(spitze, t0 + an); g.gain.exponentialRampToValueAtTime(0.0001, t0 + an + ab);
  g.connect(TON.geraeusche);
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
function ton(name, arg, verzug) {
  if (name === "tick") musikDucken();
  const c = tonCtx(); if (!c) return;
  try { TOENE[name](c, c.currentTime + (verzug || 0), arg); } catch (e) { /* ohne Ton weiter */ }
}
/* Lautsprecher in Kopfleiste und Spielkopf: zeigt den Zustand (stumm, nur Geräusche, Musik läuft) und öffnet das Klang-Fenster. */
const TONBILD = {
  stumm: '<path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  geraeusche: '<path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
  musik: '<path d="M19.2 16V5.2c.4 2.2 3.2 2.8 3.2 5.6"/><ellipse cx="17.2" cy="16.4" rx="2.2" ry="1.7" fill="currentColor" stroke="none" transform="rotate(-20 17.2 16.4)"/>'
};
const TONNAME = {stumm: "stumm", geraeusche: "nur Geräusche", musik: "Musik spielt"};
function tonBild(b) {
  const z = klangZustand();
  b.classList.toggle("aus", z === "stumm"); b.classList.toggle("musik", z === "musik");
  b.title = "Klang: " + TONNAME[z]; b.setAttribute("aria-label", b.title);
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fill-opacity=".25"/>' + TONBILD[z] + "</svg>";
}
function tonSchalter() {
  const b = el("button", "sg-ton");
  b.type = "button"; b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", String(!!KF.d));
  tonBild(b);
  b.addEventListener("click", () => klangFenster(b));
  return b;
}
function tonAuffrischen() { document.querySelectorAll(".sg-ton").forEach(tonBild); }

/* ---------- Klang-Fenster: zwei Regler, das Musikstück (Stimmung und Variante), alles stumm ---------- */
const KF = {d: null, knopf: null, weg: null};
const SB = "#3a2508";
const STIMMUNGSBILD = {
  taverne: '<path d="M10 14h15v15.5a3 3 0 01-3 3h-9a3 3 0 01-3-3z" fill="#c98b3c" stroke="' + SB + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 19.5h15M10 27.5h15" stroke="' + SB + '" stroke-width="1.5"/>' +
           '<path d="M25 17h3.2a3 3 0 013 3v5.5a3 3 0 01-3 3H25" fill="none" stroke="' + SB + '" stroke-width="2"/><path d="M14 14v18.5" stroke="#f6dca0" stroke-width="1.2" opacity=".7"/>' +
           '<path d="M8.6 14.2c-1.6-2.6.6-5.4 3.2-4.4.9-2.6 4.6-3.1 6-.9 1.6-2 5.1-1.4 5.6 1.1 2.6-.4 4 2.2 2.4 4.2z" fill="#fff8e4" stroke="' + SB + '" stroke-width="1.6" stroke-linejoin="round"/>',
  burghof: '<path d="M7 34V15h3.4v-3.2h3.2V15h3.2v-3.2H20V15h3.2v-3.2h3.2V15h3.2v-3.2h3.4V34z" fill="#e6d3a2" stroke="' + SB + '" stroke-width="1.8" stroke-linejoin="round"/>' +
           '<path d="M14.6 34v-6.8a5.4 5.4 0 0110.8 0V34z" fill="' + SB + '"/><path d="M7 20h25.8" stroke="' + SB + '" stroke-width="1.2" opacity=".5"/>' +
           '<path d="M20 11.8V3.6" stroke="' + SB + '" stroke-width="1.6" stroke-linecap="round"/><path d="M20.4 4l8 2.6-8 2.7z" fill="#a8291a" stroke="' + SB + '" stroke-width="1.2" stroke-linejoin="round"/>',
  lagerfeuer: '<path d="M7.5 32.5l25-6.5M7.5 26l25 6.5" stroke="' + SB + '" stroke-width="4.6" stroke-linecap="round"/><path d="M7.5 32.5l25-6.5M7.5 26l25 6.5" stroke="#8a5424" stroke-width="2.4" stroke-linecap="round"/>' +
              '<path d="M20 5.5c4.6 5.2 8 8.6 8 14a8 8 0 01-16 0c0-3.4 2-5.4 3.4-7.8.1 3.2 1.2 4.6 2.4 4.6-.2-4.4-.8-7 2.2-10.8z" fill="#e8902a" stroke="' + SB + '" stroke-width="1.6" stroke-linejoin="round"/>' +
              '<path d="M20 15.5c2.2 2.8 3.4 4.4 3.4 6.6a3.4 3.4 0 01-6.8 0c0-2.2 1.6-3.4 3.4-6.6z" fill="#f6d56a"/>',
  kloster: '<path d="M9 34V15.5a11 11 0 0122 0V34" fill="#e6d3a2" stroke="' + SB + '" stroke-width="1.8"/><path d="M20 2.8v5.4M17.4 5h5.2" stroke="' + SB + '" stroke-width="1.7" stroke-linecap="round"/>' +
           '<path d="M20 12.2c-4.4 0-6.4 3.4-6.4 7.8v4.8l-2.4 3h17.6l-2.4-3V20c0-4.4-2-7.8-6.4-7.8z" fill="#d9a62e" stroke="' + SB + '" stroke-width="1.7" stroke-linejoin="round"/>' +
           '<path d="M16.4 18.5c.4-2 1.6-3.2 3-3.6" stroke="#fff3c4" stroke-width="1.3" stroke-linecap="round" fill="none"/><circle cx="20" cy="30.2" r="1.9" fill="' + SB + '"/><path d="M7 34h26" stroke="' + SB + '" stroke-width="1.8" stroke-linecap="round"/>'
};
const REGLERBILD = {
  geraeusche: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fill-opacity=".25"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
  musik: '<path d="M9 18V6.5l10-2.5v11.5"/><ellipse cx="7" cy="18" rx="2.3" ry="1.8" fill="currentColor"/><ellipse cx="17" cy="15.5" rx="2.3" ry="1.8" fill="currentColor"/><path d="M9 9.5l10-2.5"/>'
};
function klangVarianten(stimmung) { return window.MUSIK ? window.MUSIK.STUECKE.filter(x => x.stimmung === stimmung) : []; }
function klangFensterZu() {
  const d = KF.d;
  if (!d) return;
  KF.d = null; document.removeEventListener("pointerdown", KF.weg, true); document.removeEventListener("keydown", KF.weg, true);
  d.close(); setTimeout(() => d.remove(), 260);
  document.querySelectorAll(".sg-ton").forEach(b => b.setAttribute("aria-expanded", "false"));
  if (KF.knopf && KF.knopf.isConnected && d.contains(document.activeElement)) KF.knopf.focus({preventScroll: true});
  klangMerken();
}
function klangFenster(quelle) {
  if (KF.d) { const war = KF.knopf; klangFensterZu(); if (war === quelle || !quelle.isConnected) return; }
  klangWecken();
  const d = el("dialog", "sg-dialog sg-klang");
  KF.d = d; KF.knopf = quelle;
  d.setAttribute("aria-label", "Klang");
  /* Regler: Geräusche und Musik getrennt, 0 bis 100 %, sofort wirksam */
  const regler = el("div", "sg-klangregler");
  const zeile = (art, name) => {
    const z = el("label", "sg-reglerzeile"), bild = el("span", "sg-reglerbild"), r = el("input"), wert = el("output", "sg-reglerwert");
    bild.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + REGLERBILD[art] + "</svg>";
    r.type = "range"; r.min = "0"; r.max = "100"; r.step = "1"; r.value = String(KLANG[art]); r.className = "sg-regler"; r.setAttribute("aria-label", name);
    const zeigen = () => { wert.textContent = KLANG[art] + " %"; r.style.setProperty("--wert", KLANG[art] + "%"); r.setAttribute("aria-valuetext", KLANG[art] + " Prozent"); };
    r.addEventListener("input", () => {
      KLANG[art] = +r.value; zeigen(); klangPegel(); tonAuffrischen();
      if (art === "musik") musikAbgleichen();
    });
    r.addEventListener("change", () => { klangMerken(); if (art === "geraeusche") ton("klack"); });
    zeigen();
    z.append(bild, el("span", "sg-reglername", name), r, wert);
    return z;
  };
  regler.append(zeile("geraeusche", "Geräusche"), zeile("musik", "Musik"));
  /* Musikstück: zuerst die Stimmung (Kachel mit Bild), darin die Variante */
  const wahl = el("section", "sg-klangwahl"), kacheln = el("div", "sg-stimmungen"), unter = el("div", "sg-variantenzeile");
  const zeichnen = () => {
    const S = klangStueck();
    kacheln.querySelectorAll(".sg-kachel").forEach(b => b.setAttribute("aria-pressed", String(!!S && b.dataset.stimmung === S.stimmung)));
    unter.replaceChildren();
    if (!S) return;
    const vs = klangVarianten(S.stimmung);
    if (vs.length > 1) {
      const gruppe = el("div", "sg-varianten");
      gruppe.setAttribute("role", "group"); gruppe.setAttribute("aria-label", "Variante");
      vs.forEach(v => {
        const b = el("button", "sg-kachel sg-variante");
        b.type = "button"; b.setAttribute("aria-pressed", String(v.id === S.id)); b.setAttribute("aria-label", "Variante " + v.variante + ": " + v.name);
        b.appendChild(el("span", null, v.variante));
        b.addEventListener("click", () => { KLANG.stueck = v.id; klangMerken(); zeichnen(); musikAbgleichen(); tonAuffrischen(); });
        gruppe.appendChild(b);
      });
      unter.appendChild(gruppe);
    }
    const info = el("div", "sg-stueckinfo");
    info.append(el("b", null, S.name), el("i", null, S.besetzung));
    unter.appendChild(info);
  };
  (window.MUSIK ? window.MUSIK.STIMMUNGEN : []).forEach(st => {
    const vs = klangVarianten(st.id);
    if (!vs.length) return;
    const b = el("button", "sg-kachel sg-stimmung");
    b.type = "button"; b.dataset.stimmung = st.id; b.setAttribute("aria-pressed", "false");
    b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + (STIMMUNGSBILD[st.id] || "") + "</svg>";
    b.appendChild(el("span", null, st.name));
    b.addEventListener("click", () => {
      const jetzt = klangStueck(), stelle = jetzt ? klangVarianten(jetzt.stimmung).indexOf(jetzt) : 0;
      if (jetzt && jetzt.stimmung === st.id) return;
      KLANG.stueck = (vs[stelle] || vs[0]).id; klangMerken(); zeichnen(); musikAbgleichen(); tonAuffrischen();
    });
    kacheln.appendChild(b);
  });
  wahl.append(el("h3", "sg-orn", "Musikstück"), kacheln, unter);
  zeichnen();
  /* Fuß: alles stumm (die Reglerstände bleiben), Fertig */
  const fuss = el("div", "sg-klangfuss"), sch = el("button", "sg-schalter" + (KLANG.stumm ? " an" : ""));
  sch.type = "button"; sch.setAttribute("aria-pressed", String(KLANG.stumm));
  sch.append(el("i"), el("span", null, "Alles stumm"));
  sch.addEventListener("click", () => {
    KLANG.stumm = !KLANG.stumm; klangMerken();
    sch.classList.toggle("an", KLANG.stumm); sch.setAttribute("aria-pressed", String(KLANG.stumm)); d.classList.toggle("stumm", KLANG.stumm);
    if (!KLANG.stumm) klangWecken();
    klangPegel(); musikAbgleichen(); tonAuffrischen();
  });
  fuss.append(sch, knopf("Fertig", "kr-haupt", klangFensterZu));
  d.classList.toggle("stumm", KLANG.stumm);
  d.append(el("h2", null, "Klang"), regler, wahl, fuss, el("i", "sg-zipfel"));
  document.body.appendChild(d);
  d.show();
  /* unter dem Lautsprecher aufhängen, ganz im Bild */
  const r = quelle.getBoundingClientRect(), h = d.offsetHeight, w = d.offsetWidth, breit = innerWidth >= 900 && innerHeight >= 540;
  const oben = Math.max(8, Math.min(r.bottom + (breit ? 34 : 10), innerHeight - h - 8)), rechts = Math.max(8, Math.min(innerWidth - r.right - 6, innerWidth - w - 8));
  d.style.setProperty("--oben", oben + "px"); d.style.setProperty("--rechts", rechts + "px");
  d.style.setProperty("--zipfel", Math.max(24, Math.min(w - 24, w - (innerWidth - rechts - (r.left + r.width / 2)))) + "px");
  document.querySelectorAll(".sg-ton").forEach(b => b.setAttribute("aria-expanded", "true"));
  KF.weg = ev => {
    if (ev.type === "keydown") { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); klangFensterZu(); } return; }
    if (d.contains(ev.target) || (ev.target.closest && ev.target.closest(".sg-ton"))) return;
    /* Der Klick daneben schließt nur: Er setzt keinen Tipp auf der Karte und löst keinen Knopf aus (Prüfung 21.12.2026 23:05) */
    ev.preventDefault(); ev.stopPropagation();
    const schlucken = e => { e.preventDefault(); e.stopPropagation(); };
    document.addEventListener("click", schlucken, {capture: true, once: true});
    setTimeout(() => document.removeEventListener("click", schlucken, true), 700);
    klangFensterZu();
  };
  document.addEventListener("pointerdown", KF.weg, true); document.addEventListener("keydown", KF.weg, true);
  d.querySelector(".sg-regler").focus({preventScroll: true});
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
const HELD = {g: null, n: 0, lauf: false, szene: null, naechste: 0, stand: "", sichtbar: true, bild: 0};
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
function heldGrund(n) { const gen = heldGrundSchritte(n); let r; do { r = gen.next(); } while (!r.done); return r.value; }
function* heldGrundSchritte(n) {                                     // in Schritten, damit er auch im Leerlauf entstehen kann
  const c = document.createElement("canvas"); c.width = c.height = n;
  const h = c.getContext("2d"), pal = PAL(), f = n / MB.seite, lw = Math.max(1, n / 900);
  h.imageSmoothingEnabled = true; h.imageSmoothingQuality = "high";
  h.drawImage(yield* abwarten(ebeneKey("staemme"), () => ebeneSchritte("staemme")), 0, 0, n, n);
  h.fillStyle = "rgba(240,224,180,.34)"; h.fillRect(0, 0, n, n);                  // Stammesflächen als Lasur
  yield;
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
  yield;
  h.globalAlpha = 0.6;                                                             // die Punkte geben Körnung, nicht Rauschen
  for (const [hex, liste] of farben) {
    const k = rgb(hex); h.fillStyle = "rgb(" + Math.round(k[0] * 0.72) + "," + Math.round(k[1] * 0.72) + "," + Math.round(k[2] * 0.72) + ")";
    for (let i = 0; i < liste.length; i += 2) { h.fillRect(liste[i], liste[i + 1], d, d); if (i % 12000 === 11998) yield; }
  }
  h.globalAlpha = 1;
  yield;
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
  if (!HELD.grund || HELD.grund.width !== gn) { HELD.grund = heldGrund(gn); HELD.grundLand = !!LAND; HELD.stand = ""; }   // Grund einmal zeichnen, danach nur kopieren
  else if (HELD.grundLand !== !!LAND) heldGrundNeu(gn);             // Landschaft kam nach: im Leerlauf neu zeichnen, bis dahin den alten Grund zeigen
  if (!(HELD.bild++ % 15)) HELD.sichtbar = !!HELD.g.canvas.offsetParent;   // ausgeblendet (Brett statt Karte)? Nur jedes 15. Bild nachsehen
  if (document.body.classList.contains("buch-offen") || document.hidden || !HELD.sichtbar) { requestAnimationFrame(heldZeichnen); return; }   // verdeckt oder ausgeblendet: nichts zeichnen
  if (!HELD.szene && jetzt >= HELD.naechste) HELD.szene = RUHIG ? heldTipp(jetzt, 3400) : heldTipp(jetzt);
  const e = HELD.szene, a = e ? (jetzt - e.t0) / 1000 : 0;
  /* Flüssigkeit (Dennis 22.12.2026 00:55): Steht das Bild still (zwischen zwei Szenen, oder wenn die Punkte stehen und die Kamera
     noch nicht zurückfährt), wird es nicht Bild für Bild neu gezeichnet. */
  const stand = !e ? "leer" : a >= 3.85 && a <= 4.65 ? "steht" + e.t0 : "";
  if (stand && stand === HELD.stand && HELD.grundGezeigt === HELD.grund) { if (!RUHIG) requestAnimationFrame(heldZeichnen); else HELD.lauf = false; return; }
  HELD.stand = stand; HELD.grundGezeigt = HELD.grund;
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
function heldGrundNeu(gn) {
  if (HELD.neuGeplant) return;
  HELD.neuGeplant = true;
  imLeerlauf(function* () {
    const neu = yield* heldGrundSchritte(gn);
    if (HELD.neuGeplant) { HELD.grund = neu; HELD.grundLand = !!LAND; HELD.neuGeplant = false; }
  });
}
function heldStarten() {
  if (HELD.lauf || !W) return;
  const cv = $("cv-held");

  const soll = Math.min(1040, Math.round(cv.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1)) || 1040);
  if (cv.width !== soll) { cv.width = cv.height = soll; HELD.stand = ""; }       // so fein wie nötig, nicht feiner (neue Größe: neu zeichnen)
  HELD.g = cv.getContext("2d"); HELD.n = cv.width; HELD.lauf = true; HELD.bild = 0;
  requestAnimationFrame(heldZeichnen);
}
function heldStoppen() { HELD.lauf = false; }
function bestwert(modus) { return (lesen("k259-staemmeguessr-best") || {})[modus] || 0; }
function startBauen() {
  const box = $("modi");
  $("logo").innerHTML = logoSvg(true) + logoSvg(false);              // zweizeilig oder einzeilig, je nach Fensterhöhe (CSS)
  /* Tagesrunde ganz links, damit sie sofort ins Auge fällt (Dennis 22.12.2026 00:19); die Lobby ist keine Spielart mehr,
     sie eröffnet man am Aushang (Dennis 21.12.2026 01:27 und 01:39) */
  ["tag"].concat(Object.keys(MODI).filter(id => id !== "lobby" && id !== "tag")).forEach(id => {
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
                     ".kr-endliste .kr-rang .dist, .kr-rangbody .kr-rang .dist, .kr-rz .ort b, .kr-rz .ort small, .kr-rz .dist b, .kr-rz .dist small, .kr-ergebnisband .txt b, .kr-ergebnisband .txt small, " +
                     "button.tw.kr-messing.klein, .kr-leg b, .kr-legende .kr-leg>b, .sg-kachel span, .sg-listenkarte span";
/* Ob ein Text in sein Feld passt, entscheidet der Browser auf Bruchteile eines Pixels: Schon 0,2 px zu viel ergeben „…“.
   scrollWidth und clientWidth sind ganze Zahlen und melden in diesem Fall Gleichstand (Prüfung 21.12.2026 19:05,
   „Der Mann namens LoL“ 175,2 px in 175 px). Felder mit Gleichstand werden deshalb einmal gemeinsam genau vermessen:
   das Attribut data-messen hebt das Kürzen auf, die Breite des Textes kommt aus einem Range. Zwei Layouts für alle Felder zusammen.
   Ein Attribut statt einer Klasse, weil der Beobachter unten auf Klassen hört und sonst jedes Bild neu einpassen ließe. */
function textZuBreit(e) {                                          // nur aufrufen, während data-messen gesetzt ist
  const cs = getComputedStyle(e), g = document.createRange(); g.selectNodeContents(e);
  const innen = e.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
  return g.getBoundingClientRect().width > innen + 0.01;
}
function knappZuBreit(felder) {
  const knapp = felder.filter(e => e.scrollWidth >= e.clientWidth && e.scrollWidth <= e.clientWidth + 1);
  if (!knapp.length) return new Set();
  knapp.forEach(e => { e.dataset.messen = ""; });
  const zuBreit = knapp.filter(textZuBreit);
  knapp.forEach(e => { delete e.dataset.messen; });
  return new Set(zuBreit);
}
function nochZuBreit(e) {                                          // nach dem Verkleinern: ganzzahlig klar zu breit, sonst genau nachmessen
  if (e.scrollWidth > e.clientWidth + 1) return true;
  if (e.scrollWidth < e.clientWidth) return false;
  e.dataset.messen = ""; const r = textZuBreit(e); delete e.dataset.messen; return r;
}
/* Wie nochZuBreit, aber für viele Felder auf einmal: erst alle ganzzahlig lesen, dann die mit Gleichstand gemeinsam genau messen. */
function nochZuBreitAlle(felder) {
  const zuBreit = new Set(), gleich = [];
  felder.forEach(e => { if (e.scrollWidth > e.clientWidth + 1) zuBreit.add(e); else if (e.scrollWidth >= e.clientWidth) gleich.push(e); });
  if (gleich.length) {
    gleich.forEach(e => { e.dataset.messen = ""; });
    gleich.filter(textZuBreit).forEach(e => zuBreit.add(e));
    gleich.forEach(e => { delete e.dataset.messen; });
  }
  return zuBreit;
}
/* Flüssigkeit (Dennis 22.12.2026 00:55, „alles fühlt sich schwerfällig an“): Früher setzte jeder Durchgang alle Namensfelder zurück
   und vermaß sie einzeln, bei jeder Änderung im Dokument, auch bei jeder Sekunde der Lunte (je Feld ein erzwungenes Layout,
   gemessen 5 bis 15 ms je Durchgang). Jetzt merkt sich jedes Feld, für welchen Text und welche Breite es eingepasst ist; nur
   geänderte Felder werden neu eingepasst, und Lesen und Schreiben geschehen gebündelt für alle Felder zugleich (wenige Layouts
   statt eines je Feld und Schritt). Die genaue Messung auf Bruchteile eines Pixels bleibt: Namen erscheinen nie mit „…“. */
const NAMEN_FERTIG = new WeakMap();
function namenBreite(e) { const w = getComputedStyle(e).width; return w && w !== "auto" ? w : String(e.getBoundingClientRect().width); }
function namenEinpassen() {
  const offen = [];
  for (const e of document.querySelectorAll(NAMENSFELDER)) {
    if (!e.offsetParent) continue;
    const f = NAMEN_FERTIG.get(e);
    if (f && f.text === e.textContent && f.breite === namenBreite(e)) continue;   // unverändert: nichts zu tun
    offen.push(e);
  }
  if (!offen.length) return;
  offen.forEach(e => { e.style.fontSize = ""; e.style.whiteSpace = ""; e.style.overflowWrap = ""; e.style.lineHeight = ""; });
  const knapp = knappZuBreit(offen), lauf = [];
  offen.forEach(e => {                                                // lesen
    const fastPassend = knapp.has(e);
    if (!fastPassend && e.scrollWidth <= e.clientWidth + 1) return;
    const voll = parseFloat(getComputedStyle(e).fontSize), min = Math.max(10, voll * 0.6);
    lauf.push({e, fastPassend, min, fs: fastPassend ? voll - 0.5 : Math.max(min, Math.floor(voll * e.clientWidth / e.scrollWidth * 2) / 2)});
  });
  lauf.forEach(x => { x.e.style.fontSize = x.fs + "px"; });          // schreiben
  for (let runde = 0, rest = lauf; rest.length && runde < 80; runde++) {   // kleiner, bis alle passen: je Runde ein Layout für alle Felder
    rest = rest.filter(x => x.e.scrollWidth > x.e.clientWidth + 1 && x.fs > x.min);
    rest.forEach(x => { x.fs = Math.max(x.min, x.fs - 0.5); x.e.style.fontSize = x.fs + "px"; });
  }
  lauf.forEach(x => { if (x.fs > x.min && !x.fastPassend) { x.fs = Math.max(x.min, x.fs - 0.5); x.e.style.fontSize = x.fs + "px"; } });   // halber Pixel Reserve: ganzzahlige Messung lässt sonst bis zu 1 px Überstand
  const umbruch = lauf.filter(x => x.e.matches(".kr-leg b, .kr-rz .dist small, .kr-rz .ort b, .kr-namensschild .txt small, .zwei .kr-rang .wer")).map(x => x.e);
  if (umbruch.length) nochZuBreitAlle(umbruch).forEach(e => { e.style.whiteSpace = "normal"; e.style.overflowWrap = "anywhere"; e.style.lineHeight = "1.1"; });   // in der Legende darf ein sehr langer Name umbrechen
  lauf.forEach(x => { if (!x.e.title) x.e.title = x.e.textContent; });   // falls es auch so nicht reicht, steht der ganze Name im Hinweis
  offen.forEach(e => NAMEN_FERTIG.set(e, {text: e.textContent, breite: namenBreite(e)}));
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
function namenBald() {
  if (!namenPlan) namenPlan = requestAnimationFrame(() => {
    namenPlan = 0; tafelEinpassen();
    namenAenderungen(NAMEN_BEOBACHTER.takeRecords());               // Klassen, die das Einpassen der Tafel gesetzt hat, gelten schon jetzt
    namenEinpassen();
    NAMEN_BEOBACHTER.takeRecords();                                   // die eigenen Änderungen wecken den Beobachter nicht erneut
  });
}
/* Bereiche, die sich laufend ändern und keine Namen enthalten (Lunte, Hinweis über dem Ausschnitt, Rauch, Einblendungen, Münzen,
   Kleckse, Konfetti): Ihre Änderungen lösen kein Einpassen aus. */
const NAMEN_RUHE = "#lunte, #tip, #rauch, #blende, #zielring, .kr-klecks, .kr-flugmuenze, .kr-regen";
function namenAenderungen(liste) {
  let wichtig = false;
  for (const m of liste) {
    const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
    if (!t || t.closest(NAMEN_RUHE)) continue;
    if (m.type === "childList") {
      const knoten = [...m.addedNodes, ...m.removedNodes];
      if (knoten.length && knoten.every(k => k.nodeType === 1 && k.matches(NAMEN_RUHE))) continue;
    } else {                                                          // Klasse oder hidden: Schrift und Breite darunter können sich ändern
      if (t.matches(NAMENSFELDER)) NAMEN_FERTIG.delete(t);
      for (const f of t.querySelectorAll(NAMENSFELDER)) NAMEN_FERTIG.delete(f);
    }
    wichtig = true;
  }
  return wichtig;
}
const NAMEN_BEOBACHTER = new MutationObserver(liste => { if (namenAenderungen(liste)) namenBald(); });
NAMEN_BEOBACHTER.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class"]});
function namenAlle() { for (const f of document.querySelectorAll(NAMENSFELDER)) NAMEN_FERTIG.delete(f); namenBald(); }   // Fenstergröße oder Schrift geändert: alles neu
addEventListener("resize", namenAlle);
if (document.fonts) document.fonts.ready.then(namenAlle);
/* ---------- Aushang der öffentlichen Lobbys (Dennis 20.12.2026 18:54, 1a 19:06, ab Werk öffentlich 19:07) ----------
   Auf dem Start: Zahl auf der Lobby-Karte und ein Siegel „Offene Lobbys“, das eine Liste zum Beitreten öffnet. Geholt wird beim
   Öffnen des Starts und alle 30 Sekunden, solange er sichtbar ist (wenige Kilobyte). */
const AUSHANG = {liste: [], um: 0, laeuft: false, gepflegt: "", gepflegtUm: 0};
function aushangHolen(sofort) {
  if (!L.verfuegbar() || AUSHANG.laeuft || (!sofort && Date.now() - AUSHANG.um < 10000)) return Promise.resolve(AUSHANG.liste);
  AUSHANG.laeuft = true;
  let neu = false;
  return L.Aushang.liste().then(l => {
    const zeichen = JSON.stringify(l);                                // unverändert: das Brett nicht neu aufbauen (alle 30 Sekunden ein Ruck weniger)
    neu = zeichen !== AUSHANG.zeichen; AUSHANG.zeichen = zeichen; AUSHANG.liste = l; AUSHANG.um = Date.now();
  }).catch(() => {}).finally(() => {
    AUSHANG.laeuft = false;
    if (!$("start").hidden && (neu || !$("aushangliste"))) aushangSiegel();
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
/* ziel (art, zeit, gebiet, karte, stufe): Abschnitt, zu dem das Fenster springt; er leuchtet kurz auf und erhält den Fokus. */
function lobbyEinstellen(ziel) {
  if (!LV.raum || !LV.raum.daten || LV.n) return;
  const offen = document.querySelector("dialog.sg-lobbyeinst");
  if (offen) offen.remove();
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
  const sec = ziel && (inhalt.querySelector(".r-" + ziel) || (ziel === "stufe" || ziel === "karte" ? inhalt.querySelector(".r-karte,.r-stufe") : null));
  if (sec) {
    const wahl = sec.querySelector('.sg-kachel[aria-pressed="true"]') || sec.querySelector(".sg-kachel");
    sec.scrollIntoView({block: "nearest"});
    if (wahl) wahl.focus({preventScroll: true});
    sec.classList.add("sg-ziel");
    setTimeout(() => sec.classList.remove("sg-ziel"), 1700);   // nach dem Verklingen, auch bei reduzierter Bewegung
  }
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
    1: ["Dein Ausschnitt", "10 x 10 Spielfelder irgendwo auf Welt 259. Fahre über die Dörfer: Spieler und Stämme verraten, wo das sein könnte.", "Weiter", "rahmen-aus"],
    2: ["Die Weltkarte", "Klicke dorthin, wo du den Ausschnitt vermutest. Das Mausrad vergrößert. Dann oben auf „Tipp abgeben“.", null, "rahmen-welt"],
    3: ["Punkte", "Je näher dein Tipp am Ziel liegt, desto mehr Punkte, höchstens 5.000 je Runde. Gute Runden bringen Medaillen. Ein Spiel hat fünf Runden.", "Verstanden", "ergband"]
  }[n];
  if (!texte) return;
  const ziel = $(texte[3]), r = ziel.getBoundingClientRect(), b = el("div", "sg-blase" + (n === 3 ? " unten" : n === 1 ? " links" : " rechts")), kn = el("div", "zeile");
  b.append(el("span", "schritt", n + " von 3"), el("b", null, texte[0]), el("p", null, texte[1]));
  kn.appendChild(knopf("Beenden", "kr-leise", probeEnde));
  if (texte[2]) kn.appendChild(knopf(texte[2], "kr-messing", () => { if (n === 1) blase(2); else probeEnde(); }));
  b.appendChild(kn);
  document.body.appendChild(b);
  const breit = b.offsetWidth, hoch = b.offsetHeight;
  let x = r.left + r.width / 2 - breit / 2, y = n === 3 ? (ziel.classList.contains("unten") ? r.top - hoch - 14 : r.bottom + 14) : r.top + r.height * 0.32 - hoch / 2;
  if (n === 1) x = Math.min(window.innerWidth - breit - 12, r.right - breit * 0.35);
  if (n === 2) x = Math.max(12, r.left - breit * 0.65);
  const bx = Math.max(12, Math.min(window.innerWidth - breit - 12, x)), by = Math.max(12, Math.min(window.innerHeight - hoch - 12, y));
  b.style.left = bx + "px"; b.style.top = by + "px";
  /* Der Zipfel zeigt auf das, wovon die Blase spricht */
  if (n === 3 && ziel.classList.contains("unten")) b.classList.replace("unten", "oben");
  if (n === 3) b.style.setProperty("--zipfel", Math.max(24, Math.min(breit - 24, r.left + r.width * 0.3 - bx)) + "px");
  else b.style.setProperty("--zipfel", Math.max(22, Math.min(hoch - 22, r.top + r.height * 0.4 - by)) + "px");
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
  /* Aufgedeckt wird erst mit der Auflösung: Beim Warten auf die anderen in der Lobby bleibt alles verdeckt,
     sonst sähe, wer schon getippt hat, die Namen und den Gesuchten, bevor alle fertig sind (Prüfung 22.12.2026) */
  if (S.phase !== "runde" && S.phase !== "warten") return "spieler";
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
  $("buehne").classList.remove("knall");
  S.rest = null; S.letzterTick = 0;
  if (!G.zeit) return;
  S.dauer = G.zeit * 1000;
  S.ende = Date.now() + S.dauer;
  S.timer = setInterval(tick, 200);
  $("lunte").hidden = false;
  tick(); lunteAnimieren();
}
function zeitStoppen() {
  if (S.timer) clearInterval(S.timer);
  S.timer = null;
  lunteHalt();
  $("lunte").hidden = true; $("lunte").classList.remove("knapp", "letzte"); $("buehne").classList.remove("knapp");
}
/* Die Lunte brennt gleichmäßig ab: Asche wandert von rechts heran, am Brandpunkt glüht es, Funken sprühen, die Sekunden
   reiten als Glutsiegel mit (Wunsch Dennis 20.12.2026 03:53, Review E3). Bewegt wird nur per transform.
   Flüssigkeit (Dennis 22.12.2026 00:55, „die Zeitlunte wippt am Ende und fühlt sich clunky an“): Asche, Brand und Siegel laufen als
   je eine durchgehende Animation über die ganze Zeit auf dem Compositor, nicht mehr Bild für Bild aus dem Skript. So brennt die
   Lunte auch dann stetig weiter, wenn die Seite gerade rechnet. Neu gesetzt wird nur, wenn sich die Breite der Schnur oder
   des Siegels ändert (Fenstergröße, eine Ziffer weniger), und dann genau an der Stelle, an der die Lunte gerade steht. */
const LUNTE = {anim: [], siegel: null, breite: 0, siegelBreite: 0, start: 0};
function lunteHalt() {
  LUNTE.anim.forEach(a => a.cancel()); LUNTE.anim = [];
  if (LUNTE.siegel) { LUNTE.siegel.cancel(); LUNTE.siegel = null; }
}
function lunteVorbei() { return Math.max(0, Math.min(S.dauer, S.dauer - (S.ende - Date.now()))); }
function lunteAnimieren() {
  lunteHalt();
  if (!S.timer) return;
  const w = $("lunte-seil").clientWidth, opt = {duration: S.dauer, easing: "linear", fill: "both"}, vorbei = lunteVorbei();
  LUNTE.breite = S.seilBreite = w;
  LUNTE.anim = [$("lunte-asche").animate([{transform: "translateX(100%)"}, {transform: "translateX(0%)"}], opt),
                $("lunte-brand").animate([{transform: "translateX(" + w + "px)"}, {transform: "translateX(0px)"}], opt)];
  LUNTE.start = performance.now() - vorbei;                          // Startzeit fest auf der Uhr der Seite: kein Nachhinken, wenn das erste Bild spät kommt
  LUNTE.anim.forEach(a => { a.startTime = LUNTE.start; });
  lunteSiegel(true);
}
/* Das Glutsiegel läuft links vor dem Brand her (16 px Abstand) und bleibt am Anfang der Schnur stehen. */
function lunteSiegel(neu) {
  const z = $("lunte-zahl"), sw = z.offsetWidth, w = LUNTE.breite;
  if (!neu && LUNTE.siegel && Math.abs(sw - LUNTE.siegelBreite) < 0.5) return;
  if (LUNTE.siegel) LUNTE.siegel.cancel();
  LUNTE.siegelBreite = S.zahlBreite = sw;
  const x0 = Math.max(0, w - 16 - sw), o = w > 0 ? x0 / w : 0, bei = x => ({transform: "translate(" + x + "px,-50%)"});
  const kf = o > 0.0001 ? [bei(x0), Object.assign(bei(0), {offset: o}), bei(0)] : [bei(0), bei(0)];
  LUNTE.siegel = z.animate(kf, {duration: S.dauer, easing: "linear", fill: "both"});
  LUNTE.siegel.startTime = LUNTE.start;
}
function tick() {
  S.rest = Math.max(0, Math.ceil((S.ende - Date.now()) / 1000));
  const knapp = S.rest <= 10;
  if (S.rest > 0 && S.rest <= 5 && S.letzterTick !== S.rest) { S.letzterTick = S.rest; ton("tick", S.rest); }   // die letzten Sekunden ticken (lauter seit Dennis 21.12.2026 01:41)
  const zahl = $("lunte-zahl"), text = S.rest >= 60 ? Math.floor(S.rest / 60) + ":" + String(S.rest % 60).padStart(2, "0") : String(S.rest);
  if (zahl.textContent !== text) { zahl.textContent = text; if (LUNTE.anim.length) lunteSiegel(false); }
  $("lunte").classList.toggle("knapp", knapp); $("lunte").classList.toggle("letzte", S.rest > 0 && S.rest <= 3); $("buehne").classList.toggle("knapp", knapp && S.rest > 0);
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
  ergebnisBand();
  /* Kamerafahrt: Die Karte gleitet von der Sicht des Spielers auf Tipp und Ziel (Wunsch Dennis 20.12.2026 05:03). Beide
     kommen in den freien Teil unter dem Ergebnisband, mit Platz für die Fahnen darüber. */
  const zx = f.x0 + f.gr / 2, zy = f.y0 + f.gr / 2, pins = [S.pin].concat(S.andere).filter(Boolean), seite = WELT.css || 420, band = $("ergband");
  const bh = band && !band.hidden ? band.offsetHeight + 22 : 0, xs = [zx].concat(pins.map(p => p.x)), ys = [zy].concat(pins.map(p => p.y));
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys), kompass = Math.min(62, Math.max(40, seite * 0.13)) + 24;
  /* Freier Bereich: unter dem Band, mit Platz für die Fahnen darüber. Am Rand der Welt kann die Karte nicht weiter rücken: Dann
     wird herausgezoomt, bis Tipp und Ziel frei liegen, auch neben dem Kompass. Liegen sie selbst bei ganzer Karte unter dem Band
     (oberer Weltrand), wandert das Band an den unteren Rand. */
  const versuch = unten => {
    const y0 = (unten ? 0 : bh) + 56, y1 = seite - (unten ? bh : 0) - 32, hochFrei = Math.max(80, y1 - y0);
    const ppfSoll = Math.min((seite - 116) / Math.max(1, bx1 - bx0), hochFrei / Math.max(1, by1 - by0));
    let z = Math.max(1, Math.min(MAX_ZOOM, MB.seite / 40, ppfSoll * MB.seite / seite)), l = null;
    for (let k = 0; k < 14; k++) {
      const p = seite * z / MB.seite, halb = MB.seite / z / 2, mx = (bx0 + bx1) / 2, my = (by0 + by1) / 2 - ((y0 + y1) / 2 - seite / 2) / p;
      const cx = Math.max(MB.x0 + halb, Math.min(MB.x0 + MB.seite - halb, mx)), cy = Math.max(MB.y0 + halb, Math.min(MB.y0 + MB.seite - halb, my));
      const sicht = i => { const sx = seite / 2 + (xs[i] - cx) * p, sy = seite / 2 + (ys[i] - cy) * p;   // nicht unter Kompass, Maßstab, Zoomknöpfen
        return sx >= 30 && sx <= seite - 30 && sy >= y0 && sy <= y1 && (unten || !(sx < kompass && sy > seite - kompass)) && !(sx > seite - 140 && sy > seite - 50) && !(sx > seite - 62 && sy < 150); };
      const ok = xs.every((x, i) => sicht(i));
      l = {z, mx: cx, my: cy, ok, zielOk: sicht(0)};
      if (ok || z <= 1) break;
      z = Math.max(1, z / 1.18);
    }
    return l;
  };
  let lage = versuch(false);
  if (!lage.ok && bh) { const u = versuch(true); if (u.ok || (u.zielOk && !lage.zielOk)) { lage = u; band.classList.add("unten"); } }   // das Ziel geht vor
  const ziel = {z: lage.z, mx: lage.mx, my: lage.my};
  const verzug = G.modus === "wer" ? werAufdecken() : ($("wahl").hidden = true, 0);   // bei „Wer wohnt hier?“ erst die Karten
  if (verzug && band) band.classList.add("spaet");
  if (RUHIG) { WELT.z = ziel.z; WELT.mx = ziel.mx; WELT.my = ziel.my; weltKlemmen(); }
  else { WELT.flug = {t0: performance.now() + verzug, dauer: 950, z0: WELT.z, mx0: WELT.mx, my0: WELT.my, z1: ziel.z, mx1: ziel.mx, my1: ziel.my}; S.aufZeit = performance.now() + 450 + verzug; }
  kopf(); legende(); aktionen(); ausZeichnen(); weltAnim(2600 + verzug);
  if (G.probe) { blaseWeg(); setTimeout(() => blase(3), RUHIG ? 0 : 900); }
  const e1 = S.erg[S.r];
  if (e1 && G.modus !== "wer" && e1.p > 0) {                       // Münzen, dann die Fanfare zur Medaille
    ton("muenzen", Math.max(1, Math.min(6, Math.round(e1.p / 900))), 0.55);
    const med = K.medaille(e1.p, e1.max);
    if (med) ton("fanfare", med, 1.15);
  }
  const sb = document.querySelector("#kr-summe b");
  if (sb && S.erg[S.r] && G.modus !== "wer") {                      // die Münzen fliegen zum Zähler, dann zählt er hoch
    const p = S.erg[S.r].p, pkt = document.querySelector("#ergband .pkt"), dauer = p > 0 ? muenzenFlug(pkt, p) : 0;
    if (dauer) { sb.textContent = K.zahl(vorher); setTimeout(() => { if (sb.isConnected) { zaehlen(sb, vorher, vorher + p, 700); const ks = $("kr-summe"); if (ks) { ks.classList.remove("pling"); void ks.offsetWidth; ks.classList.add("pling"); } } }, dauer - 380); }
    else zaehlen(sb, vorher, vorher + p, 900);
  }
  S.frisch = false;
}
function weiter() {
  if (S.phase !== "aufloesung") return;
  if (G.probe) { probeEnde(); return; }
  if (G.live) { weiterMelden(); return; }                         // auch nach der letzten Runde: „Weiter“ beschleunigt nur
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
    p.innerHTML = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M2 2h16v9c0 6-4 9.5-8 11-4-1.5-8-5-8-11z"/><path class="rand" d="M3.6 3.6h12.8v7.4c0 4.9-3.2 7.8-6.4 9.1-3.2-1.3-6.4-4.2-6.4-9.1z"/><path class="glanz" d="M4 4h5v15c-3-2-5-4.5-5-8z"/><text x="10" y="14.5">' + (i + 1) + "</text></svg>";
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
  r.append(tonSchalter(), knopf("Aufgeben", "kr-leise", aufgeben));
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
  /* Flüssigkeit: Zeilen, die ganz unterhalb des Kastens beginnen, fallen auf einmal weg (einmal messen statt je Zeile ein Layout);
     danach wie bisher Zeile für Zeile, bis nichts mehr übersteht. Das Ergebnis ist dasselbe. */
  const grenze = box.getBoundingClientRect().top + box.clientTop + box.clientHeight + 2;
  let ab = zeilen.length;
  while (ab > 1 && zeilen[ab - 1].getBoundingClientRect().top >= grenze) ab--;
  zeilen.splice(ab).forEach(z => { z.remove(); weg++; });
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
  werLage(null);                                                     // die Lage gehört nur zur offenen Frage bei „Wer wohnt hier?“
  if (art === "neutral") { box.appendChild(hinweis("Noch sind keine Namen aufgedeckt. Fahre mit der Maus über ein Dorf, um seinen Namen zu lesen.")); return; }
  if (art === "wer") {                                               // Schlüssel zur Karte statt Namen: golden der Gesuchte, blass die Nachbarn
    const z = {gold: 0, blass: 0, barbar: 0};
    K.fenster(W, Math.round(v.x0), Math.round(v.y0), v.gr).forEach(i => { const d = K.dorf(W, i); z[d.p < 0 ? "barbar" : d.p === S.wer.ziel ? "gold" : "blass"]++; });
    box.appendChild(legendenZeile(PAL().gold, "Gesuchter Spieler", "", doerfer(z.gold)));
    if (z.blass) box.appendChild(legendenZeile(PAL().blass, "Andere Spieler", "", doerfer(z.blass)));
    if (z.barbar) box.appendChild(legendenZeile(PAL().barbar, "Barbarendörfer", "", doerfer(z.barbar)));
    box.appendChild(hinweis("Fahre mit der Maus über ein Dorf, um seinen Namen zu lesen."));
    werLage(box);
    return;
  }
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
    w.appendChild(el("p", "kr-hinweis kr-wartet", gt.da + " von " + gt.alle + (G.modus === "wer" ? " haben geantwortet" : " haben getippt")));   // kurz, damit er auch über schmalen Karten in eine Zeile passt
    return;
  }
  /* Auflösung: Das Ergebnis steht im Band über der Weltkarte (Review F2), hier bleibt nur der Weg weiter. */
  a.appendChild(hinweis(G.modus === "wer" ? "Hier wohnt " + W.spieler[S.erg[S.r].ziel][1] + "." : "Das Gebiet liegt in " + K.kontinent(f.x0 + f.gr / 2, f.y0 + f.gr / 2) + ". Fahre über die Dörfer, um sie dir anzusehen."));
  if (G.live) { TAKT.sig = ""; taktZeichnen(); }                  // Countdown für alle, jeder kann „Weiter“ drücken (Dennis 22.12.2026 01:38)
  else if (G.probe) w.append(hinweis("Das war die Proberunde."), knopfMit("haken", "Proberunde beenden", "kr-haupt", weiter));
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
/* „Wer wohnt hier?“: Die Antworten sind die Hauptsache und füllen die rechte Tafel, die Weltkarte kommt erst zur Auflösung.
   Design-Überarbeitung Runde: vier Spielkarten, ausgeteilt wie von einem Stapel, mit Eckzeichen (Taste), großem Wappen,
   Name und Stamm. Zur Auflösung dreht sich die richtige Karte auf ihre goldene Seite, eine falsch gewählte wird gestempelt. */
const WER = {t: []};
function werTimerWeg() { WER.t.forEach(clearTimeout); WER.t = []; }
function werWahl() {
  const box = $("wahl");
  werTimerWeg();
  box.replaceChildren(); box.classList.remove("weg");
  S.wer.optionen.forEach((p, i) => {
    const sp = W.spieler[p], st = sp[2] ? W.stamm.get(sp[2]) : null, farbe = stammFarbe(sp[2]);
    const b = el("button", "kr-antwortkarte"), karte = el("span", "karte"), vorne = el("span", "vorne"), hinten = el("span", "hinten");
    b.type = "button"; b.dataset.p = p; b.style.setProperty("--i", i); b.setAttribute("aria-label", "Taste " + (i + 1) + ": " + sp[1]);
    const txt = el("span", "txt");
    const zahlen = el("span", "zahlen");                            // Punkte und Dörfer nebeneinander, auf kleinen Karten untereinander
    zahlen.append(el("small", null, K.zahl(sp[4] || 0) + " Punkte"), el("small", "doerfer", (sp[3] || 0) === 1 ? "1 Dorf" : K.zahl(sp[3] || 0) + " Dörfer"));
    txt.append(el("b", null, sp[1]), el("small", null, st ? "[" + st.tag + "]" : "ohne Stamm"), zahlen);
    const eck = el("span", "eck"); eck.append(el("b", null, String(i + 1)), schild(farbe, "", "klein"));
    const eck2 = eck.cloneNode(true); eck2.classList.add("unten");
    vorne.append(eck, eck2, schild(farbe, sp[1], "gross"), txt);
    const lorbeer = el("span", "lorbeer");
    lorbeer.innerHTML = '<svg viewBox="0 0 80 70" aria-hidden="true"><g fill="#6f8f2e" stroke="#3f5418" stroke-width=".9">' +
      [0, 1, 2, 3, 4, 5].map(k => { const w = 200 - k * 24, r = 30, x = 40 + Math.cos(w * Math.PI / 180) * r, y = 36 - Math.sin(w * Math.PI / 180) * r;
        return '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="6.5" ry="2.8" transform="rotate(' + (90 - w + 35) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>' +
               '<ellipse cx="' + (80 - x).toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="6.5" ry="2.8" transform="rotate(' + (-(90 - w + 35)) + ' ' + (80 - x).toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; }).join("") + "</g></svg>";
    const wap = el("span", "kranz"); wap.append(lorbeer, schild(farbe, sp[1], "gross"));
    const ht = el("span", "txt"); ht.append(el("small", "hier", "Hier wohnt"), el("b", null, sp[1]));
    hinten.append(wap, ht);
    karte.append(vorne, hinten); b.appendChild(karte);
    b.addEventListener("click", () => werAntwort(p));
    box.appendChild(b);
  });
  box.hidden = false;
  requestAnimationFrame(werEinpassen);
}
/* Namen auf den Karten passend machen: erst kleiner, bei mehreren Wörtern höchstens zwei Zeilen, nie abgeschnitten. */
function werEinpassen() {
  document.querySelectorAll(".kr-antwortkarte .txt b, .kr-antwortkarte .txt small").forEach(e => {   // bei small reicht meist der Umbruch zwischen Punkten und Dörfern
    if (!e.offsetParent) return;
    e.style.fontSize = ""; e.style.whiteSpace = "";
    const voll = parseFloat(getComputedStyle(e).fontSize), name = e.tagName === "B";
    let fs = voll;
    while (e.scrollWidth > e.clientWidth + 1 && fs > (name ? 12 : 10.5)) { fs -= 0.5; e.style.fontSize = fs + "px"; }
    if (e.scrollWidth > e.clientWidth + 1 && name && /\s/.test(e.textContent.trim())) { e.style.whiteSpace = "normal"; fs = Math.max(13, voll * 0.82); e.style.fontSize = fs + "px"; }
    while (e.scrollWidth > e.clientWidth + 1 && fs > 9) { fs -= 0.5; e.style.fontSize = fs + "px"; }
  });
}
/* Auflösung bei „Wer wohnt hier?“: Karten kennzeichnen, die richtige dreht sich um, danach geben sie die Karte frei.
   Gibt zurück, wie lange die Karten noch liegen (ms). */
function werAufdecken() {
  const box = $("wahl"), e = S.erg[S.r];
  werTimerWeg();
  if (!e || box.hidden || !box.children.length) { box.hidden = true; return 0; }
  box.querySelectorAll("button").forEach(b => { const p = +b.dataset.p; b.disabled = true; b.classList.add(p === e.ziel ? "richtig" : p === e.wahl ? "falsch" : "aus"); });
  if (RUHIG) { box.hidden = true; return 0; }
  WER.t.push(setTimeout(() => box.classList.add("weg"), 1550), setTimeout(() => { box.hidden = true; box.classList.remove("weg"); }, 1950));
  return 1700;
}
/* „Wer wohnt hier?“: Lage des Ausschnitts auf der Welt (Wunsch Dennis 22.12.2026 01:38, 1a). Eine kleine Weltkarte aus derselben
   Tusche wie die große, darauf der Kontinent golden hervorgehoben und der Ausschnitt mit einer Nadel markiert; darunter der
   Kontinent und die Mitte des Ausschnitts. Sie steht unten in der Legende neben dem Ausschnitt, im schmalen hohen Fenster unter
   dem Kartentisch. Gezeichnet wird einmal je Frage und Größe, danach wird das fertige Blatt nur noch umgehängt. */
const LAGE = {fig: null, schluessel: "", frage: ""};
function werLageBauen() {
  const fig = el("figure", "kr-lage"), blatt = el("div", "blatt"), cv = el("canvas"), nadel = el("i", "nadel"), cap = el("figcaption"), txt = el("span", "txt");
  nadel.setAttribute("aria-hidden", "true");
  nadel.innerHTML = '<svg viewBox="0 0 20 30"><ellipse cx="10.6" cy="28.4" rx="3.6" ry="1.3" fill="rgba(40,20,4,.45)"/><path d="M10 13.5v14.6" stroke="#3a2508" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M10 13.5v14.6" stroke="#d8d2c0" stroke-width=".6" stroke-linecap="round" transform="translate(-.4 0)"/><circle cx="10" cy="8" r="6.6" fill="#b3261e" stroke="#4a0d06" stroke-width="1.2"/>' +
    '<circle cx="10" cy="8" r="6.6" fill="none" stroke="rgba(255,200,180,.35)" stroke-width=".8" transform="translate(-.5 -.5)"/><ellipse cx="7.8" cy="5.6" rx="2.4" ry="1.5" fill="#fff" opacity=".55" transform="rotate(-30 7.8 5.6)"/></svg>';
  blatt.append(cv, nadel);
  txt.append(el("small", "titel", "Lage in der Welt"), el("b", "kont"), el("span", "koord"));
  cap.appendChild(txt);
  fig.append(blatt, cap);
  fig.cv = cv;
  nadel.addEventListener("animationend", () => fig.classList.remove("neu"));   // beim Umhängen (Größenwechsel) nicht erneut einstechen
  return fig;
}
function werLage(box) {
  const welt = $("tafel-welt");
  welt.classList.remove("mitlage");
  if (LAGE.fig && LAGE.fig.parentNode) LAGE.fig.remove();
  const f = S.fenster && S.fenster[S.r];
  if (!box || !G || G.modus !== "wer" || S.phase !== "runde" || !MB || !f) return;
  const fig = LAGE.fig || (LAGE.fig = werLageBauen()), unten = $("buehne").classList.contains("unten");
  const cx = f.x0 + f.gr / 2, cy = f.y0 + f.gr / 2, frage = G.startwert + "|" + S.r + "|" + f.x0 + "|" + f.y0;
  fig.classList.toggle("quer", unten);
  fig.querySelector(".kont").textContent = K.kontinent(cx, cy);
  fig.querySelector(".koord").textContent = "um " + Math.floor(cx) + "|" + Math.floor(cy);
  fig.style.setProperty("--nx", ((cx - MB.x0) / MB.seite).toFixed(4));
  fig.style.setProperty("--ny", ((cy - MB.y0) / MB.seite).toFixed(4));
  let s;
  if (unten) {                                                      // quer unter dem Kartentisch, so hoch wie die Legende links
    welt.appendChild(fig); welt.classList.add("mitlage");
    s = Math.max(60, Math.floor((parseFloat(getComputedStyle(fig).height) || 80) - 8));   // 8: der Holzrahmen
    fig.cv.style.width = fig.cv.style.height = s + "px";
  } else {                                                          // unten in der Legendenspalte, bündig mit dem Ausschnitt
    box.appendChild(fig);
    const breit = box.clientWidth - parseFloat(getComputedStyle(box).paddingLeft) - 14;   // Holzrahmen und etwas Luft
    s = Math.max(60, Math.floor(Math.min(breit, 260)));
    fig.cv.style.width = fig.cv.style.height = s + "px";
    const zuViel = () => box.scrollHeight - box.clientHeight;
    const tipp = box.querySelector(":scope>.kr-hinweis");
    if (zuViel() > 0 && tipp) tipp.remove();                          // erst der Mausratschlag, dann wird das Blatt kleiner
    if (zuViel() > 0) { s = Math.max(60, s - zuViel()); fig.cv.style.width = fig.cv.style.height = s + "px"; }
  }
  fig.classList.toggle("kopfunter", (cy - MB.y0) / MB.seite * s < 24);   // ganz im Norden hängt die Nadel nach unten, statt aus dem Rahmen zu ragen
  const dpr = Math.min(window.devicePixelRatio || 1, 2), schluessel = frage + "|" + s + "|" + dpr;
  if (LAGE.schluessel !== schluessel) { LAGE.schluessel = schluessel; werLageZeichnen(fig.cv, s, dpr, cx, cy); }
  if (LAGE.frage !== frage) {                                       // die Nadel sticht je Frage einmal ein
    LAGE.frage = frage;
    fig.classList.remove("neu"); void fig.offsetWidth; fig.classList.add("neu");
  }
}
function werLageZeichnen(cv, s, dpr, cx, cy) {
  const n = Math.round(s * dpr), g = cv.getContext("2d"), ppf = n / MB.seite, X = x => (x - MB.x0) * ppf, Y = y => (y - MB.y0) * ppf, u = n / 180;
  cv.width = cv.height = n;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  const eb = ebene(G.karte === "staemme" ? "staemme" : "mono");     // dieselbe Ebene wie die große Weltkarte, liegt schon bereit
  g.drawImage(eb.papier || eb, 0, 0, n, n);                          // Pergament mit Weltrand, darauf die Dörfer als lichte Tusche
  if (eb.tusche) { g.globalAlpha = 0.5; g.drawImage(eb.tusche, 0, 0, n, n); g.globalAlpha = 1; }
  g.strokeStyle = "rgba(92,58,18,.4)"; g.lineWidth = Math.max(1, 0.8 * u); g.setLineDash([2.6 * u, 2.4 * u]); g.beginPath();
  for (let k = 100; k < 1000; k += 100) {
    if (X(k) > 0 && X(k) < n) { g.moveTo(Math.round(X(k)) + 0.5, 0); g.lineTo(Math.round(X(k)) + 0.5, n); }
    if (Y(k) > 0 && Y(k) < n) { g.moveTo(0, Math.round(Y(k)) + 0.5); g.lineTo(n, Math.round(Y(k)) + 0.5); }
  }
  g.stroke(); g.setLineDash([]);
  const fs = Math.round(Math.min(100 * ppf * 0.34, 9.5 * u));          // Nummern der Kontinente, blass wie auf einer Seekarte
  if (fs >= 7 * dpr) {
    g.font = "700 " + fs + "px Cinzel, Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "rgba(74,47,10,.38)";
    for (let ky = 0; ky < 10; ky++) for (let kx = 0; kx < 10; kx++) {
      const mx = X(kx * 100 + 50), my = Y(ky * 100 + 50);
      if (mx > fs && mx < n - fs && my > fs && my < n - fs && !(kx === Math.floor(cx / 100) && ky === Math.floor(cy / 100))) g.fillText(String(ky) + kx, mx, my);
    }
  }
  const kx = X(Math.floor(cx / 100) * 100), ky = Y(Math.floor(cy / 100) * 100), kw = 100 * ppf;   // der Kontinent: goldene Lasur, Tuschrand
  g.fillStyle = "rgba(240,192,42,.34)"; g.fillRect(kx, ky, kw, kw);
  g.strokeStyle = "rgba(255,246,214,.85)"; g.lineWidth = 3.2 * u; g.strokeRect(kx, ky, kw, kw);
  g.strokeStyle = "#7a4a06"; g.lineWidth = 1.5 * u; g.strokeRect(kx, ky, kw, kw);
  const px = X(cx), py = Y(cy), r = Math.max(5 * u, 10 * ppf);    // der Ausschnitt: Ring mit hellem Saum
  g.strokeStyle = "rgba(255,246,214,.9)"; g.lineWidth = 3.6 * u; ell(g, px, py, r, r); g.stroke();
  g.strokeStyle = "#a8291a"; g.lineWidth = 1.7 * u; ell(g, px, py, r, r); g.stroke();
  const vg = g.createRadialGradient(n / 2, n / 2, n * 0.4, n / 2, n / 2, n * 0.74);   // gealterte Ränder wie auf der Urkunde
  vg.addColorStop(0, "rgba(90,52,12,0)"); vg.addColorStop(1, "rgba(90,52,12,.34)");
  g.fillStyle = vg; g.fillRect(0, 0, n, n);
}
/* Ergebnisband über der Weltkarte: Medaille, Entfernung, Punktbalken bis 5.000 (Review F2, G2).
   Design-Überarbeitung Runde: ein Pergamentstreifen mit Siegel. Gute Tipps bekommen eine Medaille am Band, Gold mit
   Lichtstrahlen; ohne Medaille drückt ein Wachssiegel mit Kompass (oder Sanduhr, wenn die Zeit ablief) auf das Blatt. */
const BANDMED = {1: ["#f3c690", "#b87333", "#6b3d14"], 2: ["#f8f9fb", "#b9bec6", "#68707a"], 3: ["#fff2a8", "#e0b021", "#8a6508"]};
function bandSiegel(med, ohneTipp) {
  const s = el("span", "kr-bandsiegel" + (med ? " med m" + med : " wachs"));
  if (med) {
    const f = BANDMED[med];
    s.innerHTML = '<i class="strahlen"></i><svg viewBox="0 0 64 74" aria-hidden="true"><defs><radialGradient id="kr-bm" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="' + f[0] + '"/><stop offset=".55" stop-color="' + f[1] + '"/><stop offset="1" stop-color="' + f[2] + '"/></radialGradient></defs>' +
      '<path d="M20 2h10l6 20h-10z" fill="#8e1f12" stroke="#3a0904" stroke-width="1"/><path d="M44 2H34l-6 20h10z" fill="#b3261e" stroke="#3a0904" stroke-width="1"/><path d="M24 2h3l6 20h-3zM37 2h3l-6 20h-3z" fill="#f0c02a" opacity=".8"/>' +
      '<circle cx="32" cy="46" r="24" fill="url(#kr-bm)" stroke="' + f[2] + '" stroke-width="1.6"/><circle cx="32" cy="46" r="19" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.2"/><circle cx="32" cy="46" r="17.6" fill="none" stroke="' + f[2] + '" stroke-width=".8" stroke-dasharray="1.6 1.6" opacity=".7"/>' +
      '<g fill="none" stroke="' + f[2] + '" stroke-width="1.3" stroke-linecap="round" opacity=".85"><path d="M18 50c2 5 6 8 11 9M46 50c-2 5-6 8-11 9"/><path d="M19.5 46.5l-3 1.5M21 51l-3.2.6M23.6 55l-2.8-.6M44.5 46.5l3 1.5M43 51l3.2.6M40.4 55l2.8-.6"/></g>' +
      '<path d="M32 33.5l3.6 7.4 8.1 1.1-5.9 5.6 1.5 8-7.3-3.9-7.3 3.9 1.5-8-5.9-5.6 8.1-1.1z" fill="' + f[0] + '" stroke="' + f[2] + '" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<ellipse cx="24" cy="36" rx="7" ry="3.6" fill="#fff" opacity=".45" transform="rotate(-30 24 36)"/></svg>';
  } else {
    const zeichenWachs = ohneTipp
      ? '<path d="M25 22h14M25 42h14M27 22c0 6 5 7 5 10s-5 4-5 10h10c0-6-5-7-5-10s5-4 5-10z" fill="none" stroke="#f6c9b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<circle cx="32" cy="32" r="10.5" fill="none" stroke="#f6c9b8" stroke-width="1.6"/><path d="M32 19v4M32 41v4M19 32h4M41 32h4" stroke="#f6c9b8" stroke-width="1.6" stroke-linecap="round"/><path d="M38.5 25.5l-4.2 8.8-8.8 4.2 4.2-8.8z" fill="#f6c9b8"/>';
    s.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="kr-bw" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#e0634a"/><stop offset=".55" stop-color="#a8291a"/><stop offset="1" stop-color="#5e1208"/></radialGradient></defs>' +
      '<path d="M32 4c5 0 7 3 11 3.6s7-.4 9 3.4 0 7 2.4 10.6 4.6 6 3.6 10.4-4.2 5.6-4.6 9.8.8 8-2.6 10.6-7 .8-10.6 2.8S35.8 60 32 60s-5.6-3.8-9.2-4.8-7.6.2-10.6-2.8-.8-6.8-2.6-10.6S4 36 5 31.6s3.6-6.8 3.6-10.6-.4-7.6 3-10S18.4 8 22 7s6-3 10-3z" fill="url(#kr-bw)" stroke="#4a0d06" stroke-width="1.2"/>' +
      '<circle cx="32" cy="32" r="18.5" fill="none" stroke="rgba(60,8,4,.55)" stroke-width="2.2"/><circle cx="32" cy="32" r="18.5" fill="none" stroke="rgba(255,190,170,.35)" stroke-width=".8" transform="translate(-.6 -.6)"/>' + zeichenWachs +
      '<ellipse cx="22" cy="17" rx="7" ry="3.4" fill="#fff" opacity=".22" transform="rotate(-32 22 17)"/></svg>';
  }
  return s;
}
/* Münzen fliegen vom Ergebnisband zum Punktezähler im Kopf, je nach Punktzahl eine bis sieben. */
function muenzenFlug(von, p) {
  const ziel = document.querySelector("#kr-summe");
  if (RUHIG || !von || !ziel || !von.animate) return 0;
  const a = von.getBoundingClientRect(), z = ziel.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = z.left + 15, y1 = z.top + z.height / 2;
  const n = Math.max(1, Math.min(7, Math.round(p / 700)));
  for (let i = 0; i < n; i++) {
    const m = el("i", "kr-flugmuenze"), dx = (i - (n - 1) / 2) * 16, hoch = 70 + (i % 3) * 22, dauer = 820 + i * 30, verz = 650 + i * 95;
    document.body.appendChild(m);
    const k = m.animate([
      {transform: "translate(" + (x0 + dx) + "px," + y0 + "px) scale(.5) rotate(0deg)", opacity: 0},
      {transform: "translate(" + (x0 + dx * 1.6) + "px," + (y0 - 26) + "px) scale(1.05) rotate(120deg)", opacity: 1, offset: 0.22},
      {transform: "translate(" + ((x0 + x1) / 2 + dx) + "px," + (Math.min(y0, y1) - hoch) + "px) scale(1) rotate(300deg)", opacity: 1, offset: 0.6},
      {transform: "translate(" + x1 + "px," + y1 + "px) scale(.62) rotate(520deg)", opacity: 1, offset: 0.96},
      {transform: "translate(" + x1 + "px," + y1 + "px) scale(.4) rotate(540deg)", opacity: 0}
    ], {duration: dauer, delay: verz, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "both"});
    k.onfinish = () => m.remove();
    setTimeout(() => m.remove(), dauer + verz + 600);
  }
  return 650 + (n - 1) * 95 + 820;
}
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
    box.classList.add("m" + med);
    const titel = e.d == null ? "Kein Tipp" : e.d < 1 ? "Volltreffer!" : K.zahl(Math.round(e.d)) + (Math.round(e.d) === 1 ? " Spielfeld daneben" : " Spielfelder daneben");
    /* Keine Laufzeit eines Adelsgeschlechts mehr: Der Tipp markiert ein Gebiet, kein einzelnes Dorf (Dennis 21.12.2026 19:53).
       Entfernungen heißen überall Spielfelder: Koordinatenschritte vom Tipp bis zum Rand des Gebiets, nicht die 10x10-Quadrate (Dennis 19:54) */
    const unter = [e.d == null ? "Die Zeit ist abgelaufen." : e.d < 1 ? "Mitten ins gesuchte Gebiet." : "Gemessen bis zum Rand des gesuchten Gebiets.",
                   e.max < K.MAX_PUNKTE ? "Möglich waren höchstens " + K.zahl(e.max) + "." : ""].filter(Boolean).join(" ");
    txt.append(el("b", null, titel));
    if (unter) txt.appendChild(el("small", null, unter));
    const pkt = el("b", "pkt");
    zaehlen(pkt, 0, e.p, RUHIG ? 0 : 1100, x => "+" + K.zahl(x));
    z.append(bandSiegel(med, e.d == null), txt, pkt);
    const bal = el("div", "punktbalken"), fu = el("i", "m" + med);
    bal.appendChild(fu);
    [0.3, 0.6, 0.9].forEach((q, i) => { const k = el("s", "m" + (i + 1)); k.style.left = (q * 100) + "%"; bal.appendChild(k); });
    if (e.max < K.MAX_PUNKTE) { const gs = el("em"); gs.style.left = (e.max / K.MAX_PUNKTE * 100) + "%"; bal.appendChild(gs); }
    const q = Math.max(0, Math.min(1, e.p / K.MAX_PUNKTE));
    if (RUHIG) fu.style.transform = "scaleX(" + q + ")"; else setTimeout(() => { fu.style.transform = "scaleX(" + q + ")"; }, 380);
    box.append(z, bal);
    if (e.p > 0) box.dataset.muenzen = "1";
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
/* Design-Überarbeitung Runde (21.12.2026): Der Ausschnitt ist ein gemaltes Kartenblatt. Das Gelände bekommt eine Farbe je Feld,
   weich hochskaliert, damit Wiese, Wald, Ufer und Hügel ineinander übergehen; darüber eine Grasstruktur, die in Weltkoordinaten
   liegt und beim Verschieben mitwandert. Wälder, Seen, Hügel und Dörfer sind schattierte Zeichnungen mit Licht von links oben.
   Alles Teure wird je Feldgröße einmal vorgezeichnet und danach nur noch kopiert, damit Hover und Verschieben flüssig bleiben. */
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
const MAL = {wiese: ["#87a553", "#7f9d4b", "#8ead5a", "#83a24f"], waldboden: "#5f7f3f", ufer: "#b9b07a", huegelboden: "#a39c62",
             halmDunkel: "rgba(46,74,22,", halmHell: "rgba(232,244,170,", wasser1: "#4f84a8", wasser2: "#6fa3c0", uferlinie: "#3c6680",
             nadel: "#2f5a2a", nadelHell: "#4f8a3c", laub: "#3f7034", laubHell: "#7fae4e", stamm: "#5e3f1a", baumLinie: "#1c3312",
             huegel: "#b5a564", huegelDunkel: "#7b6e3c", huegelLinie: "#4a4220", hof: "#a8865a", hofHell: "#c6a674", putz: "#fbf1d6", putz2: "#d8c59a",
             fachwerk: "#5e3f1a", fenster: "#f6d77a", tuer: "#4a2f12", rauch: "rgba(236,232,222,"};
const BILDER = {c: -1, karte: new Map()};
const FILTER = (() => { try { return "filter" in document.createElement("canvas").getContext("2d"); } catch (e) { return false; } })();
/* Ein Bildchen einmal zeichnen und danach aus dem Zwischenspeicher holen. */
function vorgezeichnet(key, b, h, malen) {
  let s = BILDER.karte.get(key);
  if (s) return s;
  if (BILDER.karte.size > 900) BILDER.karte.clear();
  s = document.createElement("canvas");
  s.width = Math.max(1, Math.ceil(b)); s.height = Math.max(1, Math.ceil(h));
  const g = s.getContext("2d"); g.lineJoin = "round"; g.lineCap = "round";
  malen(g);
  BILDER.karte.set(key, s);
  return s;
}
function bilderFuer(c) { if (Math.abs(BILDER.c - c) > 0.01) { BILDER.karte.clear(); BILDER.c = c; } }
function hexWerte(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function farbeMisch(a, b, t) { const x = hexWerte(a), y = hexWerte(b); return "rgb(" + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",") + ")"; }
function heller(f, t) { return farbeMisch(f, "#ffffff", t); }
function dunkler(f, t) { return farbeMisch(f, "#000000", t); }
function hellig(f) { const c = hexWerte(f); return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000; }
/* Weicher Schlagschatten: im Vorzeichnen darf der Weichzeichner teuer sein. */
function weichSchatten(g, pfad, blur, alpha) {
  g.save();
  if (FILTER && blur > 0.6) g.filter = "blur(" + blur.toFixed(1) + "px)";
  g.fillStyle = "rgba(24,16,4," + alpha + ")"; pfad(); g.fill();
  g.restore();
}
/* Dorfbild: eine kleine Siedlung in Schrägsicht, sechs Ausbaustufen nach Punkten wie auf der Karte im Spiel (unter 300,
   1.000, 3.000, 9.000, 11.000, darüber): Hütten, Zaun, Palisade, Steinmauer mit Türmen. Besitzerfarbe als Ring am Boden, als
   Fahne über dem Hof und als kleines Wappen oben links, Bonusdörfer mit Schein. Eigene Zeichnung in eigenem Stil, bewusst kein
   Nachbau der Grafiken des Spiels (Dennis 20.12.2026 03:56 und 04:17, Entscheidung Claude zum Nachbau). */
function dorfStufe(p) { return p < 300 ? 1 : p < 1000 ? 2 : p < 3000 ? 3 : p < 9000 ? 4 : p < 11000 ? 5 : 6; }
/* Aufbau je Ausbaustufe: Häuser [x, y, Breite] relativ zum Hof (x, y in Hofradien, Breite in Feldern), der Bergfried ab
   Stufe 4 [x, y, Breite], die Fahne bis Stufe 3 am Mast [x, y]. Hinten stehende Häuser zuerst, vorn stehende verdecken sie. */
const DORFBAU = [
  {haeuser: [[-0.42, 0.3, 0.2], [0.46, 0.04, 0.18]], mast: [0.02, -0.32]},
  {haeuser: [[0, -0.36, 0.19], [-0.48, 0.2, 0.18], [0.5, 0.32, 0.17]], mast: [-0.36, -0.36]},
  {haeuser: [[0, -0.36, 0.22], [-0.54, -0.02, 0.16], [0.54, 0.02, 0.16], [-0.3, 0.55, 0.15], [0.32, 0.58, 0.15]], mast: [-0.08, -0.5]},
  {burg: [0, -0.08, 0.19], haeuser: [[-0.56, 0.34, 0.14], [0.56, 0.36, 0.14], [0, 0.66, 0.13]]},
  {burg: [0, -0.12, 0.205], haeuser: [[-0.6, 0.16, 0.135], [0.6, 0.2, 0.135], [-0.32, 0.62, 0.13], [0.34, 0.64, 0.13]]},
  {burg: [0, -0.16, 0.22], haeuser: [[-0.64, 0.06, 0.13], [0.64, 0.1, 0.13], [-0.42, 0.56, 0.13], [0.42, 0.58, 0.13], [0, 0.72, 0.12]]},
];
const TIEFE = [0.15, -0.3];                                         // Blick schräg von vorn: nach hinten geht es nach rechts oben
/* Wohnhaus mit Giebel von schräg vorn: Giebelwand mit Tür, linke Dachseite im Licht, rechte im Schatten, Ziegel- oder
   Strohlagen, auf Wunsch ein Schornstein. (x, y) ist die Mitte der Hauskante am Boden, s die Breite. Gibt die Spitze des
   Schornsteins zurück (für den Rauch). */
function huette(g, x, y, s, pal, lw, dach, kamin, grau) {
  const w = s, h = w * 0.44, gi = w * 0.42, tx = w * TIEFE[0], ty = w * TIEFE[1], e = w * 0.09, fein = w >= 11;
  const df = grau ? farbeMisch(dach, "#8a8576", 0.55) : dach, putz = grau ? "#d6d0c0" : MAL.putz, putz2 = grau ? "#a39d8c" : MAL.putz2;
  g.lineJoin = "round"; g.lineCap = "round";
  g.fillStyle = "rgba(24,16,4,.28)";                                // Schlagschatten nach rechts unten
  g.beginPath(); g.moveTo(x - w * 0.5, y); g.lineTo(x + w * 0.5 + tx, y + ty * 0.2); g.lineTo(x + w * 0.95 + tx, y + ty * 0.15 + w * 0.12); g.lineTo(x + w * 0.2, y + w * 0.16); g.closePath(); g.fill();
  const P = [x, y - h - gi], C = [x + w / 2, y - h], D = [x - w / 2, y - h], Ce = [C[0] + e, C[1] + e * 0.7], De = [D[0] - e, D[1] + e * 0.7];
  // Seitenwand rechts im Schatten
  g.fillStyle = putz2; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2 + tx, y + ty); g.lineTo(C[0] + tx, C[1] + ty); g.lineTo(C[0], C[1]); g.closePath(); g.fill();
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
  // Giebelwand vorn
  const wg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); wg.addColorStop(0, putz); wg.addColorStop(1, farbeMisch(putz, putz2, 0.45));
  g.fillStyle = wg; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(C[0], C[1]); g.lineTo(P[0], P[1]); g.lineTo(D[0], D[1]); g.closePath(); g.fill();
  if (fein) {                                                       // Fachwerk und Fenster
    g.strokeStyle = "rgba(94,63,26,.55)"; g.lineWidth = Math.max(0.7, lw * 0.65); g.beginPath();
    g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.moveTo(x - w * 0.28, y - h); g.lineTo(x - w * 0.28, y); g.moveTo(x + w * 0.28, y - h); g.lineTo(x + w * 0.28, y); g.stroke();
    g.fillStyle = grau ? "#6d6a60" : MAL.fenster; g.strokeStyle = "rgba(60,36,10,.8)"; g.lineWidth = Math.max(0.6, lw * 0.5);
    g.beginPath(); g.rect(x - w * 0.42, y - h * 0.78, w * 0.1, h * 0.3); g.rect(x + w * 0.32, y - h * 0.78, w * 0.1, h * 0.3); g.fill(); g.stroke();
    ell(g, x, y - h - gi * 0.42, w * 0.055, w * 0.055); g.fill(); g.stroke();
  }
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(C[0], C[1]); g.lineTo(P[0], P[1]); g.lineTo(D[0], D[1]); g.closePath(); g.stroke();
  g.fillStyle = MAL.tuer; g.beginPath(); g.moveTo(x - w * 0.1, y); g.lineTo(x - w * 0.1, y - h * 0.5); g.quadraticCurveTo(x, y - h * 0.82, x + w * 0.1, y - h * 0.5); g.lineTo(x + w * 0.1, y); g.closePath(); g.fill();
  // Dach: rechte Seite im Schatten, linke im Licht
  const flaeche = (a, farbe) => {
    g.fillStyle = farbe; g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(a[0], a[1]); g.lineTo(a[0] + tx, a[1] + ty); g.lineTo(P[0] + tx, P[1] + ty); g.closePath(); g.fill();
    if (w >= 8) {                                                   // Ziegelreihen parallel zur Traufe
      g.save(); g.clip(); g.strokeStyle = dunkler(df, 0.42); g.globalAlpha = df === MAL_STROH ? 0.35 : 0.5; g.lineWidth = Math.max(0.6, lw * 0.55); g.beginPath();
      const reihen = w >= 16 ? 4 : 3;
      for (let k = 1; k <= reihen; k++) { const f = k / (reihen + 1), qx = P[0] + (a[0] - P[0]) * f, qy = P[1] + (a[1] - P[1]) * f; g.moveTo(qx, qy); g.lineTo(qx + tx, qy + ty); }
      g.stroke(); g.restore();
    }
    g.lineWidth = lw; g.strokeStyle = pal.umriss; g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(a[0], a[1]); g.lineTo(a[0] + tx, a[1] + ty); g.lineTo(P[0] + tx, P[1] + ty); g.closePath(); g.stroke();
  };
  flaeche(Ce, dunkler(df, 0.2));
  let rauch = null;
  if (kamin) {                                                      // Schornstein auf der Schattenseite
    const kx = P[0] + (Ce[0] - P[0]) * 0.42 + tx * 0.55, ky = P[1] + (Ce[1] - P[1]) * 0.42 + ty * 0.55, kb = w * 0.12, kh = w * 0.26;
    g.fillStyle = grau ? "#9a958a" : "#b3ab98"; g.beginPath(); g.rect(kx - kb / 2, ky - kh, kb, kh); g.fill(); g.lineWidth = lw * 0.8; g.strokeStyle = pal.umriss; g.stroke();
    g.fillStyle = "#3a2a18"; g.fillRect(kx - kb / 2, ky - kh, kb, Math.max(1, lw));
    rauch = [kx, ky - kh];
  }
  flaeche(De, heller(df, 0.12));
  g.strokeStyle = heller(df, 0.5); g.lineWidth = Math.max(0.7, lw * 0.75); g.beginPath(); g.moveTo(P[0] + tx * 0.08, P[1] + ty * 0.08 + lw * 0.5); g.lineTo(P[0] + tx * 0.92, P[1] + ty * 0.92 + lw * 0.5); g.stroke();   // Licht auf dem First
  return rauch;
}
/* Bergfried ab Stufe 4: viereckiger Turm, Front im Licht, Seite im Schatten, Zinnenkranz, Schießscharten, Fahne. */
function bergfried(g, x, y, s, pal, lw, farbe, grau, fahneAuf) {
  const w = s, H = w * 1.12, tx = w * TIEFE[0] * 1.1, ty = w * TIEFE[1] * 1.1, m = w * 0.16, stein = pal.stein, stein2 = pal.stein2;
  g.lineJoin = "round";
  g.fillStyle = "rgba(24,16,4,.3)"; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2 + tx, y + ty * 0.1); g.lineTo(x + w * 1.25 + tx, y + w * 0.12); g.lineTo(x + w * 0.1, y + w * 0.2); g.closePath(); g.fill();
  g.fillStyle = dunkler(stein2, 0.05); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2 + tx, y + ty); g.lineTo(x + w / 2 + tx, y - H + ty); g.lineTo(x + w / 2, y - H); g.closePath(); g.fill();
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
  const fg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); fg.addColorStop(0, heller(stein, 0.22)); fg.addColorStop(1, farbeMisch(stein, stein2, 0.35));
  g.fillStyle = fg; g.beginPath(); g.rect(x - w / 2, y - H, w, H); g.fill();
  if (w >= 9) {                                                     // Steinlagen und Fugen
    g.strokeStyle = "rgba(40,30,15,.28)"; g.lineWidth = Math.max(0.6, lw * 0.5); g.beginPath();
    for (let k = 1; k < 5; k++) { const yy = y - H * k / 5; g.moveTo(x - w / 2, yy); g.lineTo(x + w / 2, yy); for (let q = (k % 2 ? 0.25 : 0.5); q < 1; q += 0.5) { g.moveTo(x - w / 2 + w * q, yy); g.lineTo(x - w / 2 + w * q, yy + H / 5); } }
    g.stroke();
  }
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.beginPath(); g.rect(x - w / 2, y - H, w, H); g.stroke();
  g.fillStyle = "#24180a"; [[-0.22, 0.42], [0.22, 0.42], [0, 0.72]].forEach(([fx, fy]) => g.fillRect(x + fx * w - w * 0.04, y - H * fy - H * 0.09, w * 0.08, H * 0.18));
  g.beginPath(); g.moveTo(x - w * 0.13, y); g.lineTo(x - w * 0.13, y - H * 0.16); g.quadraticCurveTo(x, y - H * 0.3, x + w * 0.13, y - H * 0.16); g.lineTo(x + w * 0.13, y); g.closePath(); g.fill();
  // Plattform oben im Licht, darauf der Zinnenkranz
  g.fillStyle = heller(stein, 0.32); g.beginPath(); g.moveTo(x - w / 2, y - H); g.lineTo(x + w / 2, y - H); g.lineTo(x + w / 2 + tx, y - H + ty); g.lineTo(x - w / 2 + tx, y - H + ty); g.closePath(); g.fill();
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
  g.fillStyle = heller(stein, 0.1);
  for (let k = 0; k < 3; k++) { const zx = x - w / 2 + k * (w - m) / 2; g.beginPath(); g.rect(zx, y - H - m, m, m); g.fill(); g.lineWidth = Math.max(0.7, lw * 0.8); g.stroke(); }
  for (let k = 1; k < 3; k++) { const zx = x + w / 2 + tx * k / 3, zy = y - H + ty * k / 3; g.fillStyle = dunkler(stein2, 0.02); g.beginPath(); g.rect(zx - m * 0.4, zy - m, m * 0.8, m); g.fill(); g.stroke(); }
  if (fahneAuf) fahne(g, x + tx * 0.5, y - H + ty * 0.5, w * 0.95, w * 0.62, farbe, pal, lw);
  return [x + tx * 0.3, y - H + ty * 0.3];
}
/* Runder Mauerturm: links im Licht, rechts im Schatten, Kegeldach mit Ziegeln, Schießscharte. */
function wachturm(g, x, y, s, pal, lw, dach, grau) {
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.lineJoin = "round";
  const kg = g.createLinearGradient(x - s * 0.5, 0, x + s * 0.5, 0);
  kg.addColorStop(0, heller(pal.stein, 0.28)); kg.addColorStop(0.42, pal.stein); kg.addColorStop(1, dunkler(pal.stein2, 0.1));
  g.fillStyle = kg; g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.95); g.lineTo(x - s * 0.5, y); g.quadraticCurveTo(x, y + s * 0.22, x + s * 0.5, y); g.lineTo(x + s * 0.5, y - s * 0.95); g.closePath(); g.fill(); g.stroke();
  if (s >= 6) { g.fillStyle = "#2a1d0e"; g.fillRect(x - s * 0.07, y - s * 0.7, s * 0.14, s * 0.26); }
  const df = grau ? farbeMisch(dach, "#8a8576", 0.55) : dach, top = y - s * 1.75;
  g.fillStyle = heller(df, 0.16); g.beginPath(); g.moveTo(x - s * 0.72, y - s * 0.88); g.quadraticCurveTo(x - s * 0.2, y - s * 0.72, x, y - s * 0.74); g.lineTo(x, top); g.closePath(); g.fill();
  g.fillStyle = dunkler(df, 0.24); g.beginPath(); g.moveTo(x, y - s * 0.74); g.quadraticCurveTo(x + s * 0.2, y - s * 0.72, x + s * 0.72, y - s * 0.88); g.lineTo(x, top); g.closePath(); g.fill();
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.beginPath(); g.moveTo(x - s * 0.72, y - s * 0.88); g.quadraticCurveTo(x, y - s * 0.66, x + s * 0.72, y - s * 0.88); g.lineTo(x, top); g.closePath(); g.stroke();
  if (s >= 8) { g.strokeStyle = "rgba(255,232,205,.5)"; g.lineWidth = Math.max(0.6, lw * 0.6); g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.85); g.lineTo(x - s * 0.08, top + s * 0.18); g.stroke(); }
}
/* Fahne an einer Stange, das Tuch weht in zwei Wellen. */
function fahne(g, x, y, hoehe, breite, farbe, pal, lw) {
  g.strokeStyle = pal.umriss; g.lineWidth = Math.max(1, lw * 1.1);
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - hoehe); g.stroke();
  const o = y - hoehe + lw * 0.5, b = breite, hh = breite * 0.62;
  const fg = g.createLinearGradient(x, 0, x + b, 0);
  fg.addColorStop(0, heller(farbe, 0.2)); fg.addColorStop(0.55, farbe); fg.addColorStop(1, dunkler(farbe, 0.28));
  g.fillStyle = fg; g.beginPath();
  g.moveTo(x, o);
  g.bezierCurveTo(x + b * 0.35, o - hh * 0.24, x + b * 0.65, o + hh * 0.2, x + b, o + hh * 0.02);
  g.lineTo(x + b * 0.8, o + hh * 0.5);
  g.lineTo(x + b, o + hh * 0.98);
  g.bezierCurveTo(x + b * 0.65, o + hh * 1.16, x + b * 0.35, o + hh * 0.76, x, o + hh);
  g.closePath(); g.fill();
  g.lineWidth = Math.max(0.8, lw * 0.8); g.stroke();
  g.fillStyle = "#e9c24a"; ell(g, x, y - hoehe, Math.max(1, lw * 1.2), Math.max(1, lw * 1.2)); g.fill();
}
/* Kleines Wappen in der Ecke des Feldes, wie in der Legende. */
function wappenKlein(g, x, y, b, farbe, pal, lw) {
  const h = b * 1.2;
  const pfad = () => { g.beginPath(); g.moveTo(x - b / 2, y); g.lineTo(x + b / 2, y); g.lineTo(x + b / 2, y + h * 0.45); g.quadraticCurveTo(x + b / 2, y + h * 0.84, x, y + h); g.quadraticCurveTo(x - b / 2, y + h * 0.84, x - b / 2, y + h * 0.45); g.closePath(); };
  g.fillStyle = "rgba(24,16,4,.35)"; g.save(); g.translate(b * 0.08, b * 0.12); pfad(); g.fill(); g.restore();
  pfad(); g.fillStyle = farbe; g.fill();
  g.save(); g.clip(); g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(x - b / 2, y, b * 0.42, h); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x + b * 0.1, y, b * 0.4, h); g.restore();
  pfad(); g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
}
/* Mauerform je Ausbaustufe (Dennis 20.12.2026 04:26: die Form ist das wichtigste Erkennungszeichen): rund bis Stufe 3, dann
   Sechseck, Siebeneck, Achteck, mit wachsender Zahl an Türmchen. Zuordnung der Stufen ist eine Annahme, bis Dennis sie bestätigt.
   MITTE_Y setzt jedes Bild genau mittig ins Feld (gemessen mit tools/dorfmitte.py, ohne die Fahne, die wie der Schatten nur
   Schmuck ist: Mauer, Hof und Gebäude bilden die Mitte). */
const MAUER_ECKEN = [0, 0, 0, 6, 7, 8], MAUER_TUERME = [0, 0, 0, 3, 7, 8], MITTE_Y = [-0.0013, 0.0238, 0.0413, 0.045, 0.06, 0.0525];
const MAUER_RX = [0.2, 0.26, 0.3, 0.34, 0.37, 0.39], MAUER_HOCH = [0, 0.014, 0.06, 0.075, 0.085, 0.095], TURM = [0, 0, 0, 0.082, 0.086, 0.09];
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
const DORF_RAND = 0.5;                                              // Bildchen reichen ein halbes Feld über das Feld hinaus
/* Wo bei einem Dorf der Schornstein raucht, relativ zur linken oberen Ecke des Feldes in Feldern (dieselbe Rechnung wie beim Zeichnen). */
function dorfMasse(st, c, sx, sy) {
  const mx = sx + c * 0.5, my = sy + c * (0.5 + MITTE_Y[st - 1]), rx = c * MAUER_RX[st - 1], ry = rx * 0.8, hoch = c * MAUER_HOCH[st - 1];
  return {mx, my, rx, ry, hoch, cy: my - hoch, yrx: rx - c * (st >= 3 ? 0.06 : 0), yry: ry - c * (st >= 3 ? 0.05 : 0)};
}
function rauchPunkt(st, c) {
  const m = dorfMasse(st, c, 0, 0), bau = DORFBAU[st - 1];
  const o = bau.haeuser[0], w = c * o[2], x = m.mx + o[0] * m.yrx, y = m.cy + o[1] * m.yry, P = [x, y - w * 0.86], Ce = [x + w * 0.59, y - w * 0.377];
  return [(P[0] + (Ce[0] - P[0]) * 0.42 + w * TIEFE[0] * 0.55) / c, (P[1] + (Ce[1] - P[1]) * 0.42 + w * TIEFE[1] * 0.55 - w * 0.26) / c];
}
function dorfMalen(g, sx, sy, c, farbe, st, bonus, barbar, schildchen, pal, stark) {
  const {mx, my, rx, ry, hoch, cy, yrx, yry} = dorfMasse(st, c, sx, sy), lw = Math.max(1, c * 0.019), n = MAUER_ECKEN[st - 1];
  const stein = st >= 4, wandf = stein ? pal.stein : pal.holz, wandd = stein ? pal.stein2 : pal.holz2, fein = c >= 44;
  g.lineJoin = "round"; g.lineCap = "round";
  if (bonus) {                                                      // Bonusdorf: warmer Schein
    const s = g.createRadialGradient(mx, my, rx * 0.4, mx, my, rx * 1.75);
    s.addColorStop(0, "rgba(255,236,150,.95)"); s.addColorStop(0.55, "rgba(255,222,110,.45)"); s.addColorStop(1, "rgba(255,236,150,0)");
    g.fillStyle = s; ell(g, mx, my, rx * 1.75, ry * 2.2); g.fill();
  }
  if (stark) {                                                      // Hover: goldener Schein und heller Ring
    g.save(); g.shadowColor = "rgba(255,226,120,.95)"; g.shadowBlur = c * 0.16;
    g.lineWidth = Math.max(2, c * 0.05); g.strokeStyle = pal.hell; mauerPfad(g, mx, my + c * 0.012, rx * 1.17 + c * 0.05, ry * 1.22 + c * 0.05, n); g.stroke(); g.restore();
  }
  weichSchatten(g, () => mauerPfad(g, mx + c * 0.05, my + c * 0.075, rx * 1.18, ry * 1.24, n), c * 0.035, 0.38);
  // Ring am Boden in der Farbe des Besitzers: das wichtigste Erkennungszeichen neben Fahne und Wappen
  const ringg = g.createLinearGradient(mx - rx, my - ry, mx + rx, my + ry);
  ringg.addColorStop(0, heller(farbe, 0.24)); ringg.addColorStop(0.5, farbe); ringg.addColorStop(1, dunkler(farbe, 0.3));
  g.fillStyle = ringg; mauerPfad(g, mx, my + c * 0.012, rx * 1.17, ry * 1.22, n); g.fill();
  g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
  const hofg = g.createRadialGradient(mx - rx * 0.25, cy - ry * 0.3, rx * 0.1, mx, cy, rx * 1.05);
  hofg.addColorStop(0, barbar ? "#b9ad8c" : MAL.hofHell); hofg.addColorStop(1, barbar ? "#968a6c" : MAL.hof);
  if (st >= 3) {
    g.fillStyle = dunkler(wandd, 0.08); mauerPfad(g, mx, my, rx, ry, n); g.fill(); g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
    const unten = n ? mauerEcken(mx, my, rx, ry, n) : Array.from({length: 24}, (_, k) => { const a = 2 * Math.PI * k / 24; return [mx + Math.cos(a) * rx, my + Math.sin(a) * ry]; }), m = unten.length;
    for (let k = 0; k < m; k++) {                                   // Vorderseiten: links im Licht, rechts im Schatten
      const a = unten[k], b = unten[(k + 1) % m], mxx = (a[0] + b[0]) / 2 - mx, myy = (a[1] + b[1]) / 2 - my;
      if (myy < -ry * 0.05) continue;
      const t = (mxx / Math.hypot(mxx, myy) + 1) / 2;
      g.fillStyle = farbeMisch(heller(wandf, 0.14), dunkler(wandd, 0.14), t);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(b[0], b[1] - hoch); g.lineTo(a[0], a[1] - hoch); g.closePath(); g.fill();
      if (n) { g.lineWidth = Math.max(0.8, lw * 0.8); g.strokeStyle = pal.umriss; g.stroke(); }
      if (fein && n) { g.strokeStyle = "rgba(40,30,15,.3)"; g.lineWidth = Math.max(0.6, lw * 0.5); g.beginPath(); g.moveTo(a[0], a[1] - hoch * 0.5); g.lineTo(b[0], b[1] - hoch * 0.5); g.stroke(); }
    }
    if (!n) {                                                       // Palisade: Pfähle
      g.strokeStyle = "rgba(35,22,6,.6)"; g.lineWidth = Math.max(0.7, lw * 0.7); g.beginPath();
      for (let k = 1; k < 20; k++) { const a = Math.PI * k / 20, px = mx + Math.cos(a) * rx, py = my + Math.sin(a) * ry; g.moveTo(px, py - hoch + lw * 0.4); g.lineTo(px, py - lw * 0.3); }
      g.stroke();
      g.lineWidth = lw; g.strokeStyle = pal.umriss; ell(g, mx, my, rx, ry); g.stroke();
    }
    const kg = g.createLinearGradient(mx - rx, my - ry, mx + rx, my + ry);
    kg.addColorStop(0, heller(wandf, 0.24)); kg.addColorStop(1, dunkler(wandf, 0.04));
    g.fillStyle = kg; mauerPfad(g, mx, cy, rx, ry, n); g.fill(); g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
    g.fillStyle = hofg; mauerPfad(g, mx, cy, yrx, yry, n); g.fill();
    g.save(); g.clip(); g.strokeStyle = "rgba(40,26,8,.32)"; g.lineWidth = c * 0.04; mauerPfad(g, mx + c * 0.01, cy + c * 0.02, yrx, yry, n); g.stroke(); g.restore();   // Schatten der Mauer im Hof
    g.lineWidth = Math.max(0.8, lw * 0.8); g.strokeStyle = pal.umriss; mauerPfad(g, mx, cy, yrx, yry, n); g.stroke();
    if (!n) {                                                       // Spitzen der Palisade auf der Krone
      g.fillStyle = dunkler(wandf, 0.25);
      for (let k = 0; k < 26; k++) { const a = 2 * Math.PI * k / 26, px = mx + Math.cos(a) * (rx + yrx) / 2, py = cy + Math.sin(a) * (ry + yry) / 2; ell(g, px, py, lw * 0.85, lw * 0.85); g.fill(); }
    } else if (fein) {                                              // Zinnen auf der Mauerkrone
      const oben = mauerEcken(mx, cy, rx - c * 0.012, ry - c * 0.01, n);
      g.fillStyle = heller(wandf, 0.3); g.strokeStyle = "rgba(35,22,6,.6)"; g.lineWidth = Math.max(0.6, lw * 0.5);
      for (let k = 0; k < n; k++) {
        const a = oben[k], b = oben[(k + 1) % n];
        for (let q = 0.22; q < 0.95; q += 0.28) { const px = a[0] + (b[0] - a[0]) * q, py = a[1] + (b[1] - a[1]) * q; g.beginPath(); g.rect(px - c * 0.012, py - c * 0.018, c * 0.024, c * 0.022); g.fill(); g.stroke(); }
      }
    }
    const ty = my + ry * (n ? Math.cos(Math.PI / n) : 1);           // Tor mit Rundbogen
    g.fillStyle = "#2a1a0a"; g.beginPath(); g.moveTo(mx - c * 0.04, ty); g.lineTo(mx - c * 0.04, ty - hoch * 0.6); g.quadraticCurveTo(mx, ty - hoch * 1.15, mx + c * 0.04, ty - hoch * 0.6); g.lineTo(mx + c * 0.04, ty); g.closePath(); g.fill();
  } else {
    g.fillStyle = hofg; ell(g, mx, my, rx, ry); g.fill(); g.lineWidth = lw; g.strokeStyle = pal.umriss; g.stroke();
    if (st === 2) {                                                 // Zaun: Latte mit Pfosten
      g.strokeStyle = pal.holz2; g.lineWidth = Math.max(1, c * 0.014); ell(g, mx, my - c * 0.014, rx * 0.92, ry * 0.92); g.stroke();
      g.fillStyle = pal.holz; g.strokeStyle = pal.umriss; g.lineWidth = Math.max(0.6, lw * 0.6);
      for (let k = 0; k < 16; k++) { const a = 2 * Math.PI * k / 16, px = mx + Math.cos(a) * rx * 0.92, py = my + Math.sin(a) * ry * 0.92; g.beginPath(); g.rect(px - c * 0.008, py - c * 0.03, c * 0.016, c * 0.032); g.fill(); g.stroke(); }
    }
  }
  // Gebäude, Türmchen und Fahne von hinten nach vorn
  const bau = [], plan = DORFBAU[st - 1], dach = stein ? pal.ziegel : MAL_STROH;
  plan.haeuser.forEach((o, i) => { const x = mx + o[0] * yrx, y = cy + o[1] * yry; bau.push({y, f: () => huette(g, x, y, c * o[2], pal, lw, dach, i === 0 && !barbar, barbar)}); });
  if (plan.burg) { const x = mx + plan.burg[0] * yrx, y = cy + plan.burg[1] * yry; bau.push({y, f: () => bergfried(g, x, y, c * plan.burg[2], pal, lw, farbe, barbar, !barbar)}); }
  else if (!barbar) { const x = mx + plan.mast[0] * yrx, y = cy + plan.mast[1] * yry; bau.push({y, f: () => fahne(g, x, y, c * 0.27, c * 0.13, farbe, pal, lw)}); }
  if (n) {
    const ecken = mauerEcken(mx, cy, rx, ry, n), jede = MAUER_TUERME[st - 1] >= n ? 1 : 2, ts = c * TURM[st - 1];
    ecken.forEach((p, k) => { if (k % jede === 0) bau.push({y: p[1] + (p[1] > cy ? c : -c), f: () => wachturm(g, p[0], p[1] + hoch * 0.9, ts, pal, lw, pal.ziegel, barbar)}); });
  }
  bau.sort((a, b) => a.y - b.y).forEach(b => b.f());
  if (schildchen) wappenKlein(g, sx + c * 0.105, sy + c * 0.035, c * 0.15, farbe, pal, Math.max(1, c * 0.018));
}
const MAL_STROH = "#b98431";
function dorfZeichnen(g, sx, sy, c, farbe, d, pal, stark) {
  const st = dorfStufe(d.punkte), barbar = d.p < 0, key = "d" + Math.round(c * 4) + "|" + st + "|" + farbe + "|" + (d.bonus ? 1 : 0) + (stark ? 1 : 0) + (barbar ? 1 : 0) + (d.ohnePunkt ? 1 : 0);
  const bild = vorgezeichnet(key, c * (1 + 2 * DORF_RAND), c * (1 + 2 * DORF_RAND), gg => dorfMalen(gg, c * DORF_RAND, c * DORF_RAND, c, farbe, st, d.bonus, barbar, !d.ohnePunkt, pal, stark));
  g.drawImage(bild, sx - c * DORF_RAND, sy - c * DORF_RAND);
}
/* Kachel in der Farbe des Besitzers: gewölbt wie ein bemalter Spielstein, darauf ein Zeichen der Ausbaustufe (Hütte, zwei
   Hütten, Palisade, Turm, Turm mit Fahne, Burg), Bonusdörfer mit goldenem Stern. */
function kachelMalen(g, sx, sy, c, farbe, st, bonus, pal, stark) {
  const r = c * 0.13, a = c - 2 * r, lw = Math.max(1, c * 0.028), x0 = sx + r, y0 = sy + r;
  const form = (x, y, w, rad) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, w, rad); else g.rect(x, y, w, w); };
  if (stark) { g.save(); g.shadowColor = "rgba(255,226,120,.95)"; g.shadowBlur = c * 0.16; g.lineWidth = Math.max(2, c * 0.055); g.strokeStyle = pal.hell; form(x0 - c * 0.05, y0 - c * 0.05, a + c * 0.1, c * 0.13); g.stroke(); g.restore(); }
  weichSchatten(g, () => form(x0 + c * 0.04, y0 + c * 0.06, a, c * 0.1), c * 0.03, 0.4);
  const fg = g.createLinearGradient(x0, y0, x0 + a, y0 + a);
  fg.addColorStop(0, heller(farbe, 0.2)); fg.addColorStop(0.5, farbe); fg.addColorStop(1, dunkler(farbe, 0.22));
  g.fillStyle = fg; form(x0, y0, a, c * 0.1); g.fill();
  g.save(); form(x0, y0, a, c * 0.1); g.clip();
  const gl = g.createLinearGradient(0, y0, 0, y0 + a * 0.5); gl.addColorStop(0, "rgba(255,255,255,.34)"); gl.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gl; g.fillRect(x0, y0, a, a * 0.5);
  g.lineWidth = Math.max(1, c * 0.02); g.strokeStyle = "rgba(255,255,255,.4)"; form(x0 + c * 0.05, y0 + c * 0.05, a - c * 0.1, c * 0.06); g.stroke();
  g.restore();
  g.lineWidth = lw; g.strokeStyle = pal.umriss; form(x0, y0, a, c * 0.1); g.stroke();
  // Zeichen der Ausbaustufe, hell auf dunkel und dunkel auf hell
  const hell = hellig(farbe) > 150, z = hell ? "rgba(43,29,6,.62)" : "rgba(255,248,224,.78)", mx = sx + c * 0.5, my = sy + c * 0.54, e = a * 0.2;
  g.fillStyle = z;
  const haus = (x, y, s) => { g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s, y - s * 0.9); g.lineTo(x, y - s * 1.75); g.lineTo(x + s, y - s * 0.9); g.lineTo(x + s, y); g.closePath(); g.fill(); };
  const turm = (x, y, s, fahneAuf) => {
    g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s, y - s * 2.1); g.lineTo(x - s * 0.6, y - s * 2.1); g.lineTo(x - s * 0.6, y - s * 1.8); g.lineTo(x - s * 0.2, y - s * 1.8); g.lineTo(x - s * 0.2, y - s * 2.1);
    g.lineTo(x + s * 0.2, y - s * 2.1); g.lineTo(x + s * 0.2, y - s * 1.8); g.lineTo(x + s * 0.6, y - s * 1.8); g.lineTo(x + s * 0.6, y - s * 2.1); g.lineTo(x + s, y - s * 2.1); g.lineTo(x + s, y); g.closePath(); g.fill();
    if (fahneAuf) { g.fillRect(x - s * 0.06, y - s * 3.1, s * 0.12, s); g.beginPath(); g.moveTo(x + s * 0.06, y - s * 3.1); g.lineTo(x + s * 0.8, y - s * 2.85); g.lineTo(x + s * 0.06, y - s * 2.6); g.closePath(); g.fill(); }
  };
  const ux = my + e * 0.95;
  if (st === 1) haus(mx, ux, e);
  else if (st === 2) { haus(mx - e * 0.9, ux, e * 0.8); haus(mx + e * 0.9, ux, e * 0.8); }
  else if (st === 3) { haus(mx, ux - e * 0.25, e * 0.85); g.fillRect(mx - e * 1.5, ux - e * 0.25, e * 3, e * 0.35); }
  else if (st === 4) turm(mx, ux, e * 0.85, false);
  else if (st === 5) turm(mx, ux, e * 0.8, true);
  else { turm(mx - e * 0.75, ux, e * 0.55, false); turm(mx + e * 0.75, ux, e * 0.55, false); g.fillRect(mx - e * 0.75, ux - e * 0.9, e * 1.5, e * 0.9); }
  if (bonus) {                                                      // goldener Stern in der Ecke
    const sx2 = sx + c - r * 1.05, sy2 = sy + r * 1.05, R = c * 0.1;
    g.beginPath();
    for (let k = 0; k < 10; k++) { const w = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * 0.45 : R; g[k ? "lineTo" : "moveTo"](sx2 + Math.cos(w) * rr, sy2 + Math.sin(w) * rr); }
    g.closePath(); g.fillStyle = pal.gold; g.fill(); g.lineWidth = Math.max(1, lw * 0.8); g.strokeStyle = pal.umriss; g.stroke();
  }
}
function kachelZeichnen(g, sx, sy, c, farbe, d, pal, stark) {
  const st = dorfStufe(d.punkte), key = "k" + Math.round(c * 4) + "|" + st + "|" + farbe + "|" + (d.bonus ? 1 : 0) + (stark ? 1 : 0);
  const bild = vorgezeichnet(key, c * (1 + 2 * DORF_RAND), c * (1 + 2 * DORF_RAND), gg => kachelMalen(gg, c * DORF_RAND, c * DORF_RAND, c, farbe, st, d.bonus, pal, stark));
  g.drawImage(bild, sx - c * DORF_RAND, sy - c * DORF_RAND);
}
/* Landschaft der Karte (Dennis 20.12.2026 04:03 bis 04:45): Wälder, Seen und Hügel an ihren echten Stellen, aus
   data/landschaft.json (0 Gras, 1 Wald, 2 See, 3 Hügel je Feld, in Abschnitten von 20 x 20). Der Sammler holt die Abschnitte
   nach und nach, was fehlt, bleibt Gras. Die Zeichnungen sind eigene. */
function landKlasse(x, y) {
  if (!LAND || x < 0 || y < 0) return 0;
  const n = LAND.n, a = LAND.abschnitte[Math.floor(x / n) + "_" + Math.floor(y / n)];
  return a ? a.charCodeAt((y % n) * n + (x % n)) - 48 : 0;
}
/* Ein Baum: Nadelbaum in drei Lagen oder Laubbaum aus mehreren Kronenballen, beide mit Schatten nach rechts unten. */
function baum(g, x, y, s, pal, lw, laub) {
  g.lineJoin = "round";
  g.fillStyle = "rgba(20,30,8,.3)"; ell(g, x + s * 0.2, y - s * 0.02, s * 0.36, s * 0.11); g.fill();
  g.fillStyle = MAL.stamm; g.fillRect(x - s * 0.05, y - s * 0.2, s * 0.1, s * 0.22);
  g.strokeStyle = MAL.baumLinie; g.lineWidth = lw;
  if (laub) {
    const ballen = [[0, -0.52, 0.3], [-0.2, -0.42, 0.22], [0.2, -0.4, 0.22], [0.02, -0.7, 0.22]];
    g.fillStyle = MAL.laub; g.beginPath(); ballen.forEach(([bx, by, br]) => { g.moveTo(x + (bx + br) * s, y + by * s); g.arc(x + bx * s, y + by * s, br * s, 0, Math.PI * 2); }); g.fill(); g.stroke();
    g.fillStyle = MAL.laub; g.beginPath(); ballen.forEach(([bx, by, br]) => { g.moveTo(x + (bx + br) * s, y + by * s); g.arc(x + bx * s, y + by * s, br * s, 0, Math.PI * 2); }); g.fill();
    g.fillStyle = MAL.laubHell; g.globalAlpha = 0.7; g.beginPath(); [[-0.1, -0.62, 0.12], [-0.24, -0.47, 0.08], [0.06, -0.78, 0.08]].forEach(([bx, by, br]) => { g.moveTo(x + (bx + br) * s, y + by * s); g.arc(x + bx * s, y + by * s, br * s, 0, Math.PI * 2); }); g.fill(); g.globalAlpha = 1;
  } else {
    [[0.38, -0.14, -0.56], [0.3, -0.42, -0.8], [0.21, -0.66, -1.02]].forEach(([b, u, o]) => {
      g.fillStyle = MAL.nadel; g.beginPath(); g.moveTo(x - b * s, y + u * s); g.lineTo(x, y + o * s); g.lineTo(x + b * s, y + u * s); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = MAL.nadelHell; g.beginPath(); g.moveTo(x - b * s * 0.86, y + u * s - lw * 0.4); g.lineTo(x, y + o * s + lw); g.lineTo(x - b * s * 0.05, y + u * s - lw * 0.4); g.closePath(); g.fill();
    });
  }
}
/* Ein Waldfeld als Bildchen: dunkler Waldboden, acht Bäume, gemischt, an Waldnachbarn rücken sie an den Rand und verbinden sich. */
function waldMalen(g, o, c, v, nb, pal) {
  const lw = Math.max(0.8, c * 0.013), r = k => (h2(v * 31 + k, k * 17 + 3) % 1000) / 1000;
  const bg = g.createRadialGradient(o + c * 0.5, o + c * 0.55, c * 0.1, o + c * 0.5, o + c * 0.55, c * 0.62);
  bg.addColorStop(0, "rgba(38,66,22,.42)"); bg.addColorStop(1, "rgba(38,66,22,0)");
  g.fillStyle = bg; ell(g, o + c * 0.5 + (nb.r ? 0.08 : 0) * c - (nb.l ? 0.08 : 0) * c, o + c * 0.56, c * (0.56 + (nb.l || nb.r ? 0.14 : 0)), c * (0.5 + (nb.u ? 0.1 : 0))); g.fill();
  const liste = [];
  for (let k = 0; k < 9; k++) {
    if (k === v % 9) continue;
    const gx = (k % 3) / 3 + 1 / 6, gy = Math.floor(k / 3) / 3 + 0.2;
    let x = gx + (r(k) - 0.5) * 0.2, y = gy + (r(k + 9) - 0.5) * 0.14;
    if (nb.l && gx < 0.3) x -= 0.1; if (nb.r && gx > 0.7) x += 0.1; if (nb.u && gy < 0.3) y -= 0.08;
    liste.push([x, y + 0.12, 0.3 + r(k + 20) * 0.13, r(k + 40) < 0.42]);
  }
  liste.sort((a, b) => a[1] - b[1]).forEach(t => baum(g, o + t[0] * c, o + t[1] * c, c * t[2], pal, lw, t[3]));
}
/* Hügel wie auf alten Karten: gewölbter Buckel, Licht links, rechts schraffiert. */
function huegelMalen(g, o, c, v) {
  const lw = Math.max(0.8, c * 0.016), r = k => (h2(v * 13 + k, k * 7 + 11) % 1000) / 1000;
  const buckel = v % 2 ? [[0.34, 0.74, 0.36, 0.42], [0.72, 0.88, 0.28, 0.3]] : [[0.5, 0.82, 0.44, 0.48], [0.14, 0.94, 0.2, 0.2]];
  buckel.forEach(([bx, by, bw, bh], i) => {
    const x = o + (bx + (r(i) - 0.5) * 0.06) * c, y = o + by * c, w = bw * c, h = bh * c;
    const pfad = () => { g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 0.62, y - h * 1.32, x + w * 0.5, y - h * 1.38, x + w, y); g.closePath(); };
    g.fillStyle = "rgba(30,26,8,.26)"; ell(g, x + w * 0.25, y, w * 1.05, h * 0.16); g.fill();
    const hg = g.createLinearGradient(x - w, 0, x + w, 0); hg.addColorStop(0, heller(MAL.huegel, 0.18)); hg.addColorStop(0.55, MAL.huegel); hg.addColorStop(1, MAL.huegelDunkel);
    g.fillStyle = hg; pfad(); g.fill();
    g.save(); pfad(); g.clip(); g.strokeStyle = "rgba(60,52,20,.45)"; g.lineWidth = Math.max(0.6, lw * 0.6); g.beginPath();
    for (let k = 0; k < 6; k++) { const xx = x + w * (0.12 + k * 0.15); g.moveTo(xx, y - h * 0.08); g.lineTo(xx - w * 0.16, y - h * (0.75 - k * 0.08)); }
    g.stroke(); g.restore();
    g.strokeStyle = MAL.huegelLinie; g.lineWidth = lw; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 0.62, y - h * 1.32, x + w * 0.5, y - h * 1.38, x + w, y); g.stroke();
    g.fillStyle = "rgba(110,150,60,.8)"; ell(g, x - w * 0.15, y - h * 0.96, w * 0.16, h * 0.07); g.fill();
  });
}
/* Kleinkram auf der Wiese, nur zur Belebung: Büsche, Blumen, Steine. */
function kleinMalen(g, o, c, art, v) {
  const lw = Math.max(0.7, c * 0.012), r = k => (h2(v * 7 + k, k * 5 + art) % 1000) / 1000;
  if (art === 0) {                                                  // Busch
    const s = c * (0.1 + r(1) * 0.05), x = o + c * 0.5, y = o + c * 0.5;
    g.fillStyle = "rgba(20,30,8,.25)"; ell(g, x + s * 0.4, y + s * 0.55, s * 1.1, s * 0.35); g.fill();
    g.fillStyle = "#4f7a34"; g.strokeStyle = MAL.baumLinie; g.lineWidth = lw; g.beginPath();
    [[-0.5, 0.1, 0.6], [0.4, 0.15, 0.55], [0, -0.25, 0.65]].forEach(([bx, by, br]) => { g.moveTo(x + (bx + br) * s, y + by * s); g.arc(x + bx * s, y + by * s, br * s, 0, Math.PI * 2); });
    g.fill(); g.stroke(); g.fill();
    g.fillStyle = "rgba(160,200,90,.7)"; ell(g, x - s * 0.2, y - s * 0.4, s * 0.3, s * 0.2); g.fill();
    if (r(3) < 0.5) { g.fillStyle = "#c8402c"; [[0.2, -0.1], [-0.4, 0.1], [0.5, 0.25]].forEach(([bx, by]) => { ell(g, x + bx * s, y + by * s, lw * 0.9, lw * 0.9); g.fill(); }); }
  } else if (art === 1) {                                           // Blumen
    const farben = ["#f6f1df", "#f0c02a", "#c886d8", "#f6f1df"];
    for (let k = 0; k < 7; k++) { g.fillStyle = farben[k % 4]; ell(g, o + c * (0.3 + r(k) * 0.4), o + c * (0.3 + r(k + 9) * 0.4), Math.max(0.9, c * 0.014), Math.max(0.9, c * 0.014)); g.fill(); }
  } else {                                                          // Steine
    [[0.42, 0.55, 0.06], [0.56, 0.6, 0.04]].forEach(([bx, by, br]) => {
      const x = o + bx * c, y = o + by * c, s = br * c;
      g.fillStyle = "rgba(20,20,8,.25)"; ell(g, x + s * 0.3, y + s * 0.45, s * 1.1, s * 0.4); g.fill();
      g.fillStyle = "#b9b3a2"; g.strokeStyle = "rgba(50,40,20,.7)"; g.lineWidth = lw; ell(g, x, y, s, s * 0.7); g.fill(); g.stroke();
      g.fillStyle = "rgba(255,255,255,.45)"; ell(g, x - s * 0.3, y - s * 0.25, s * 0.35, s * 0.2); g.fill();
    });
  }
}
/* Grasstruktur: Halme, Blüten und Steinchen auf einer Kachel von drei Feldern, als Muster wiederholt. */
function grasMuster(g, c) {
  const T = Math.round(c * 3), bild = vorgezeichnet("gras" + T, T, T, gg => {
    const rand = K.zufall("gras" + T), lw = Math.max(0.8, c * 0.016);
    for (let i = 0; i < 9 * 34; i++) {
      const x = rand() * T, y = rand() * T, l = c * (0.04 + rand() * 0.05), dunkel = rand() < 0.62;
      gg.strokeStyle = (dunkel ? MAL.halmDunkel : MAL.halmHell) + (dunkel ? 0.32 : 0.22) + ")"; gg.lineWidth = lw;
      gg.beginPath(); gg.moveTo(x, y); gg.quadraticCurveTo(x + l * 0.15, y - l * 0.6, x + l * (rand() - 0.3) * 0.7, y - l); gg.moveTo(x + l * 0.35, y); gg.quadraticCurveTo(x + l * 0.5, y - l * 0.5, x + l * 0.75, y - l * 0.8); gg.stroke();
    }
    for (let i = 0; i < 26; i++) { gg.fillStyle = ["rgba(255,250,230,.55)", "rgba(240,200,60,.5)", "rgba(110,80,40,.22)"][i % 3]; ell(gg, rand() * T, rand() * T, Math.max(0.7, c * 0.011), Math.max(0.7, c * 0.011)); gg.fill(); }
    for (let i = 0; i < 14; i++) { gg.fillStyle = "rgba(60,90,30,.12)"; ell(gg, rand() * T, rand() * T, c * (0.08 + rand() * 0.12), c * (0.05 + rand() * 0.08)); gg.fill(); }
  });
  if (AUS.musterBild !== bild) { AUS.musterBild = bild; AUS.muster = g.createPattern(bild, "repeat"); }
  return AUS.muster;
}
/* Seen: alle Seefelder als eine Fläche aus Rundungen und Verbindungen, Ufersand und Uferlinie außen, innen Schatten unter
   dem oberen Ufer, Licht am unteren, Wellen und Glanz, Schilf an Land grenzenden Ufern. Innenkanten zwischen den Feldern
   entstehen nicht, weil jede Lage die ganze Fläche in einer Farbe malt. */
function seenZeichnen(g, felder, c, ist) {
  if (!felder.length) return;
  const r0 = c * 0.44, breit = c * 0.66, mitte = (fx, fy, sx, sy) => { const h = h2(fx * 3 + 1, fy * 5 + 2); return [sx + c * (0.5 + ((h % 9) - 4) * 0.014), sy + c * (0.5 + (((h >>> 5) % 9) - 4) * 0.014)]; };
  const formen = (gg, mehr) => {
    gg.beginPath();
    felder.forEach(([sx, sy, fx, fy]) => { const [x, y] = mitte(fx, fy, sx, sy), r = r0 * (0.92 + (h2(fx, fy) % 9) * 0.02) + mehr; gg.moveTo(x + r, y); gg.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2); });
    gg.fill();
    gg.lineWidth = breit + 2 * mehr; gg.lineCap = "round"; gg.beginPath();
    felder.forEach(([sx, sy, fx, fy]) => {
      const [x, y] = mitte(fx, fy, sx, sy);
      [[1, 0], [0, 1], [1, 1], [-1, 1]].forEach(([dx, dy]) => {
        if (!ist(fx + dx, fy + dy) || (dx && dy && !(ist(fx + dx, fy) && ist(fx, fy + dy)))) return;
        const z = mitte(fx + dx, fy + dy, sx + dx * c, sy + dy * c); gg.moveTo(x, y); gg.lineTo(z[0], z[1]);
      });
    });
    gg.stroke();
  };
  const n = g.canvas.width, h = g.canvas.height;
  if (!AUS.see || AUS.see.width !== n || AUS.see.height !== h) { AUS.see = document.createElement("canvas"); AUS.see.width = n; AUS.see.height = h; AUS.seeG = AUS.see.getContext("2d"); }
  const L = AUS.seeG, lage = (farbe, dy, alpha) => {                // Rand innen: Fläche minus verschobene Fläche
    L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = "source-over"; L.clearRect(0, 0, n, h);
    L.fillStyle = L.strokeStyle = farbe; formen(L, 0);
    L.globalCompositeOperation = "destination-out"; L.translate(0, dy); formen(L, 0);
    L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = "source-over";
    g.globalAlpha = alpha; g.drawImage(AUS.see, 0, 0); g.globalAlpha = 1;
  };
  g.save();
  g.fillStyle = g.strokeStyle = "rgba(200,188,128,.92)"; formen(g, c * 0.075);
  g.fillStyle = g.strokeStyle = MAL.uferlinie; formen(g, Math.max(1, c * 0.022));
  const wg = g.createLinearGradient(0, 0, 0, h); wg.addColorStop(0, MAL.wasser1); wg.addColorStop(1, MAL.wasser2);
  g.fillStyle = g.strokeStyle = wg; formen(g, 0);
  lage("#163048", c * 0.07, 0.34);
  lage("#e8f4ff", -c * 0.04, 0.3);
  // Wellen und Glanz nur innerhalb des Wassers
  L.clearRect(0, 0, n, h); L.strokeStyle = "rgba(255,255,255,.62)"; L.lineWidth = Math.max(1, c * 0.015); L.lineCap = "round"; L.beginPath();
  felder.forEach(([sx, sy, fx, fy]) => {
    const z = h2(fx, fy);
    [[0.22 + (z % 7) * 0.03, 0.4, 0.2], [0.46 + ((z >>> 4) % 5) * 0.03, 0.66, 0.16]].forEach(([ox, oy, l]) => { const x = sx + ox * c, y = sy + oy * c; L.moveTo(x, y); L.quadraticCurveTo(x + c * l * 0.25, y - c * 0.03, x + c * l * 0.5, y); L.quadraticCurveTo(x + c * l * 0.75, y + c * 0.03, x + c * l, y); });
  });
  L.stroke();
  L.fillStyle = "rgba(255,255,255,.3)"; felder.forEach(([sx, sy, fx, fy]) => { if (h2(fy, fx) % 3 === 0) { ell(L, sx + c * 0.36, sy + c * 0.28, c * 0.14, c * 0.03); L.fill(); } });
  L.globalCompositeOperation = "destination-in"; L.fillStyle = L.strokeStyle = "#000"; formen(L, -c * 0.02); L.globalCompositeOperation = "source-over";
  g.drawImage(AUS.see, 0, 0);
  g.restore();
  g.strokeStyle = "#4d6b2a"; g.lineWidth = Math.max(0.8, c * 0.014); g.lineCap = "round"; g.beginPath();   // Schilf
  felder.forEach(([sx, sy, fx, fy]) => {
    if (ist(fx, fy + 1) || h2(fx * 3, fy) % 2) return;
    const x = sx + c * (0.28 + (h2(fx, fy * 7) % 36) / 100), y = sy + c * 0.9;
    for (let k = 0; k < 5; k++) { g.moveTo(x + k * c * 0.03, y); g.lineTo(x + k * c * 0.03 + (k - 2) * c * 0.012, y - c * (0.09 + (k % 2) * 0.06)); }
  });
  g.stroke();
  g.fillStyle = "#6b4a22"; felder.forEach(([sx, sy, fx, fy]) => { if (ist(fx, fy + 1) || h2(fx * 3, fy) % 2) return; const x = sx + c * (0.28 + (h2(fx, fy * 7) % 36) / 100); ell(g, x + c * 0.03, sy + c * 0.9 - c * 0.13, c * 0.012, c * 0.03); g.fill(); });
}
function dorfFarbe(d, art) {
  if (d.p < 0) return PAL().barbar;
  if (art === "neutral") return PAL().neutral;
  if (art === "staemme") return stammFarbe(d.stammId);
  if (art === "wer") return d.p === S.wer.ziel ? PAL().gold : PAL().blass;
  return spielerFarbe(d.p);
}
const LANDGRUND = {0: null, 1: MAL.waldboden, 2: MAL.ufer, 3: MAL.huegelboden};
/* Das ruhende Bild (Gelände, Landschaft, Dörfer) liegt vorgezeichnet in einem eigenen Bild mit Rand. Hover und Verschieben
   kopieren es nur noch und setzen das überfahrene Dorf hell darüber; neu gezeichnet wird erst, wenn sich Ausschnitt, Ansicht,
   Farben oder Feldgröße ändern oder das Verschieben über den Rand hinausgeht. */
function ausGrund(v, c, art) {
  const fx0 = Math.floor(v.x0), fy0 = Math.floor(v.y0), marg = G.modus === "erkunden" ? 2 : 0, B = v.gr + 1 + 2 * marg;
  const alt = AUS.basis, key = [v.gr, Math.round(c * 100), art, S.dorf, LAND ? 1 : 0, G.modus, S.r, S.phase, S.stufe].join("|");
  if (alt && alt.key === key && alt.farben === S.farben && fx0 >= alt.bx0 && fy0 >= alt.by0 && fx0 + v.gr + 1 <= alt.bx0 + alt.B && fy0 + v.gr + 1 <= alt.by0 + alt.B) return alt;
  const bx0 = fx0 - marg, by0 = fy0 - marg, n = Math.ceil(B * c), m = B + 2, pal = PAL();
  const basis = alt && alt.cv.width === n ? alt : {cv: document.createElement("canvas")};
  if (basis.cv.width !== n) basis.cv.width = basis.cv.height = n;
  Object.assign(basis, {key, farben: S.farben, bx0, by0, B});
  const g = basis.cv.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  // 1. Grundfarbe je Feld, weich hochskaliert: Wiese, Waldboden, Ufersand und Hügel gehen ineinander über
  if (!AUS.grund || AUS.grund.width !== m) { AUS.grund = document.createElement("canvas"); AUS.grund.width = AUS.grund.height = m; AUS.grundG = AUS.grund.getContext("2d"); }
  const bild = AUS.grundG.createImageData(m, m), land = [];
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
    const fx = bx0 - 1 + i, fy = by0 - 1 + j, h = h2(fx, fy), kl = landKlasse(fx, fy), frei = fx >= 0 && fy >= 0 && fx < 1000 && fy < 1000 && W.gitter[fy * 1000 + fx] < 0;
    const f = rgb(kl && frei ? LANDGRUND[kl] : MAL.wiese[(h % 3) + (h2(fx >> 2, fy >> 2) % 4 === 0 ? 1 : 0)]), o = (j * m + i) * 4, z = ((h >>> 9) % 9 - 4) * 1.6;
    bild.data[o] = f[0] + z; bild.data[o + 1] = f[1] + z; bild.data[o + 2] = f[2] + z * 0.6; bild.data[o + 3] = 255;
    if (kl && frei && i > 0 && j > 0 && i < m - 1 && j < m - 1) land.push([kl, fx, fy, h]);
  }
  AUS.grundG.putImageData(bild, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  g.drawImage(AUS.grund, -c, -c, m * c, m * c);
  // 2. Grasstruktur in Weltkoordinaten
  const muster = grasMuster(g, c), T = Math.round(c * 3);
  if (muster.setTransform && window.DOMMatrix) muster.setTransform(new DOMMatrix([1, 0, 0, 1, -(((bx0 * c) % T) + T) % T, -(((by0 * c) % T) + T) % T]));
  g.fillStyle = muster; g.fillRect(0, 0, n, n);
  // 3. Feldgitter, fein wie Bleistift
  g.strokeStyle = "rgba(34,48,12,.17)"; g.lineWidth = Math.max(1, AUS.dpr);
  g.beginPath();
  for (let i = 0; i <= B; i++) { const p = Math.round(i * c) + 0.5; g.moveTo(p, 0); g.lineTo(p, n); g.moveTo(0, p); g.lineTo(n, p); }
  g.stroke();
  // 4. Seen als eine Fläche
  const istSee = (fx, fy) => landKlasse(fx, fy) === 2 && fx >= 0 && fy >= 0 && W.gitter[fy * 1000 + fx] < 0;
  seenZeichnen(g, land.filter(l => l[0] === 2).map(l => [(l[1] - bx0) * c, (l[2] - by0) * c, l[1], l[2]]), c, istSee);
  // 5. Wald, Hügel, Kleinkram und Dörfer Reihe für Reihe, damit Vorderes Hinteres verdeckt
  const reihen = new Map(), dazu = (fy, f) => { if (!reihen.has(fy)) reihen.set(fy, []); reihen.get(fy).push(f); };
  land.forEach(([kl, fx, fy]) => {
    if (kl === 2) return;
    const sx = (fx - bx0) * c, sy = (fy - by0) * c, o = c * 0.3, vari = h2(fx * 5, fy * 3) % 6;
    if (kl === 1) {
      const nb = {l: landKlasse(fx - 1, fy) === 1, r: landKlasse(fx + 1, fy) === 1, u: landKlasse(fx, fy - 1) === 1};
      const b = vorgezeichnet("w" + vari + (nb.l ? 1 : 0) + (nb.r ? 1 : 0) + (nb.u ? 1 : 0), c * 1.6, c * 1.6, gg => waldMalen(gg, o, c, vari, nb, pal));
      dazu(fy, () => g.drawImage(b, sx - o, sy - o));
    } else if (kl === 3) {
      const b = vorgezeichnet("h" + (vari % 4), c * 1.6, c * 1.6, gg => huegelMalen(gg, o, c, vari % 4));
      dazu(fy, () => g.drawImage(b, sx - o, sy - o));
    }
  });
  for (let fy = by0; fy < by0 + B; fy++) for (let fx = bx0; fx < bx0 + B; fx++) {
    const h = h2(fx * 11 + 7, fy * 13 + 5), wahl = h % 100;
    if (wahl > 16 || fx < 0 || fy < 0 || fx >= 1000 || fy >= 1000 || W.gitter[fy * 1000 + fx] >= 0 || landKlasse(fx, fy)) continue;
    const art2 = wahl < 8 ? 0 : wahl < 13 ? 1 : 2, vari = (h >>> 8) % 5, b = vorgezeichnet("z" + art2 + vari, c, c, gg => kleinMalen(gg, 0, c, art2, vari));
    const dx = (((h >>> 12) % 50) - 25) / 100 * c, dy = (((h >>> 18) % 50) - 25) / 100 * c;
    dazu(fy, () => g.drawImage(b, (fx - bx0) * c + dx, (fy - by0) * c + dy));
  }
  const malDorf = S.dorf === "kachel" ? kachelZeichnen : dorfZeichnen;
  K.fenster(W, bx0, by0, B).forEach(i => {
    const d = K.dorf(W, i);
    dazu(d.y, () => malDorf(g, (d.x - bx0) * c, (d.y - by0) * c, c, dorfFarbe(d, art), d, pal, false));
  });
  [...reihen.keys()].sort((a, b) => a - b).forEach(fy => reihen.get(fy).forEach(f => f()));
  AUS.basis = basis;
  return basis;
}
function ausZeichnen() {
  const g = AUS.g, n = AUS.px;
  if (!g || !n || !S.sicht || !G) return;
  const v = S.sicht, c = n / v.gr, pal = PAL(), art = sichtArt();
  bilderFuer(c);
  const basis = ausGrund(v, c, art);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  g.imageSmoothingEnabled = true;
  g.drawImage(basis.cv, Math.round((basis.bx0 - v.x0) * c * 100) / 100, Math.round((basis.by0 - v.y0) * c * 100) / 100);
  if (S.hover >= 0) {                                               // das überfahrene Dorf hell darüber
    const d = K.dorf(W, S.hover);
    if (d.x >= v.x0 - 1 && d.y >= v.y0 - 1 && d.x <= v.x0 + v.gr && d.y <= v.y0 + v.gr)
      (S.dorf === "kachel" ? kachelZeichnen : dorfZeichnen)(g, (d.x - v.x0) * c, (d.y - v.y0) * c, c, dorfFarbe(d, art), d, pal, true);
  }
  // der gesuchte Ausgangspunkt (Erkunden, größerer Ausschnitt beim Aufdecken): Winkel an den Ecken, gestrichelt dazwischen
  const f = S.fenster[S.r];
  if (f && (v.gr !== f.gr || G.modus === "erkunden") && S.phase === "runde") {
    const x = (f.x0 - v.x0) * c, y = (f.y0 - v.y0) * c, b = f.gr * c, l = c * 0.7, w = Math.max(2, AUS.dpr * 2);
    g.setLineDash([c * 0.22, c * 0.16]); g.lineWidth = w; g.strokeStyle = "rgba(43,29,6,.55)"; g.strokeRect(x + w, y + w, b, b);
    g.strokeStyle = "rgba(255,251,232,.95)"; g.strokeRect(x, y, b, b); g.setLineDash([]);
    g.lineWidth = w * 2.2; g.lineCap = "round"; g.beginPath();
    [[x, y, 1, 1], [x + b, y, -1, 1], [x, y + b, 1, -1], [x + b, y + b, -1, -1]].forEach(([ex, ey, sxg, syg]) => { g.moveTo(ex + sxg * l, ey); g.lineTo(ex, ey); g.lineTo(ex, ey + syg * l); });
    g.strokeStyle = "rgba(43,29,6,.7)"; g.save(); g.translate(w * 0.8, w * 0.8); g.stroke(); g.restore(); g.strokeStyle = "#fffbe8"; g.stroke();
  }
  // Kartenblatt: Licht von links oben und dunklere Ränder, einmal je Größe vorgezeichnet
  if (!AUS.licht || AUS.licht.width !== n) {
    AUS.licht = document.createElement("canvas"); AUS.licht.width = AUS.licht.height = n;
    const lg = AUS.licht.getContext("2d"), l1 = lg.createLinearGradient(0, 0, n, n), l2 = lg.createRadialGradient(n / 2, n / 2, n * 0.4, n / 2, n / 2, n * 0.76);
    l1.addColorStop(0, "rgba(255,244,200,.1)"); l1.addColorStop(0.5, "rgba(255,244,200,0)"); l1.addColorStop(1, "rgba(30,20,0,.1)");
    l2.addColorStop(0, "rgba(40,26,6,0)"); l2.addColorStop(1, "rgba(40,26,6,.32)");
    lg.fillStyle = l1; lg.fillRect(0, 0, n, n); lg.fillStyle = l2; lg.fillRect(0, 0, n, n);
  }
  g.drawImage(AUS.licht, 0, 0);
  // Rand des Kartenblatts: Maßleiste mit Feldern im Wechsel wie auf der Weltkarte
  const k = Math.max(3, Math.round(4 * AUS.dpr)), fx0 = Math.floor(v.x0), fy0 = Math.floor(v.y0);
  g.fillStyle = "rgba(244,228,188,.92)"; g.fillRect(0, 0, n, k); g.fillRect(0, n - k, n, k); g.fillRect(0, 0, k, n); g.fillRect(n - k, 0, k, n);
  g.fillStyle = "#3a2508";
  for (let fx = fx0; fx <= fx0 + v.gr; fx++) if (((fx % 2) + 2) % 2) { const a0 = Math.max(0, (fx - v.x0) * c), a1 = Math.min(n, (fx + 1 - v.x0) * c); if (a1 > a0) { g.fillRect(a0, 0, a1 - a0, k / 2); g.fillRect(a0, n - k / 2, a1 - a0, k / 2); } }
  for (let fy = fy0; fy <= fy0 + v.gr; fy++) if (((fy % 2) + 2) % 2) { const a0 = Math.max(0, (fy - v.y0) * c), a1 = Math.min(n, (fy + 1 - v.y0) * c); if (a1 > a0) { g.fillRect(0, a0, k / 2, a1 - a0); g.fillRect(n - k / 2, a0, k / 2, a1 - a0); } }
  g.strokeStyle = "rgba(58,37,8,.85)"; g.lineWidth = Math.max(1, AUS.dpr); g.strokeRect(k + 0.5, k + 0.5, n - 2 * k - 1, n - 2 * k - 1);
  rauchSetzen(v, c, art);
}
/* Rauch aus den Schornsteinen der größten Dörfer: wenige Wölkchen als eigene Ebene über dem Bild, sie bewegen sich nur per
   transform und opacity. Beim Verschieben ausgeblendet, danach neu gesetzt. */
function rauchSetzen(v, c, art) {
  const rahmen = $("rahmen-aus");
  if (!rahmen) return;
  let box = $("rauch");
  if (!box) { box = el("div", "kr-rauch"); box.id = "rauch"; box.setAttribute("aria-hidden", "true"); rahmen.insertBefore(box, $("blende")); }
  const key = [v.x0, v.y0, v.gr, c, S.dorf, art === "neutral" ? 1 : 0].join("|");
  if (AUS.zieh) { box.classList.add("weg"); return; }
  box.classList.remove("weg");
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.replaceChildren();
  if (RUHIG || S.dorf === "kachel") return;
  const dpr = AUS.dpr, kand = K.fenster(W, Math.floor(v.x0), Math.floor(v.y0), v.gr + 1).map(i => K.dorf(W, i))
    .filter(d => d.p >= 0 && d.x >= v.x0 && d.y >= v.y0 + 0.4 && d.x < v.x0 + v.gr && d.y < v.y0 + v.gr).sort((a, b) => b.punkte - a.punkte).slice(0, 3);
  kand.forEach((d, i) => {
    const st = dorfStufe(d.punkte), p = rauchPunkt(st, c), r = el("i");
    r.style.left = (((d.x - v.x0) * c + p[0] * c) / dpr).toFixed(1) + "px";
    r.style.top = (((d.y - v.y0) * c + p[1] * c) / dpr).toFixed(1) + "px";
    r.style.setProperty("--s", Math.max(0.6, Math.min(1.3, c / dpr / 52)).toFixed(2));
    for (let k = 0; k < 2; k++) { const b = el("b"); b.style.animationDelay = (-(i * 0.9 + k * 2.1)).toFixed(2) + "s"; r.appendChild(b); }
    box.appendChild(r);
  });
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
  if (S.phase !== "runde" && S.phase !== "warten") z.push(["Koordinaten", d.x + "|" + d.y]);   // erst in der Auflösung
  return [verdeckt ? K.ziffernVerdecken(d.name) : d.name, z];
}
/* Hinweis über dem Ausschnitt (Flüssigkeit, Dennis 22.12.2026 00:55): Inhalt und Größe des Hinweises entstehen nur neu, wenn ein
   anderes Dorf unter der Maus liegt; bei jeder Bewegung wird er nur verschoben. Die Lage der Leinwand wird gemerkt, nicht je
   Bewegung neu vermessen. */
const TIP = {schluessel: "", b: 0, h: 0};
function ausLage() {                                                // höchstens alle 400 ms neu vermessen (Einblendungen bewegen den Rahmen kurz)
  const t = performance.now();
  if (!AUS.lage || t - AUS.lageZeit > 400) { AUS.lage = AUS.cv.getBoundingClientRect(); AUS.lageZeit = t; }
  return AUS.lage;
}
addEventListener("scroll", () => { AUS.lage = null; }, {passive: true, capture: true});
addEventListener("resize", () => { AUS.lage = null; }, {passive: true});
function ausMaus(ev) {
  if (!G || !S.sicht || AUS.zieh) return;
  const r = ausLage(), v = S.sicht, c = r.width / v.gr;
  const fx = Math.floor(v.x0 + (ev.clientX - r.left) / c), fy = Math.floor(v.y0 + (ev.clientY - r.top) / c);
  const i = fx >= 0 && fx < 1000 && fy >= 0 && fy < 1000 ? W.gitter[fy * 1000 + fx] : -1, tip = $("tip");
  if (i !== S.hover) { S.hover = i; ausZeichnen(); }
  if (i < 0) { tip.hidden = true; TIP.schluessel = ""; return; }
  const art = sichtArt(), schluessel = [i, art, S.phase, S.stufe, G.modus].join("|");
  if (schluessel !== TIP.schluessel || tip.hidden) {
    const dorf = K.dorf(W, i), [kopfzeile, zeilen] = tipInhalt(dorf), kz = el("b");
    kz.append(wappen(dorfFarbe(dorf, art)), kopfzeile);
    tip.replaceChildren(kz);
    zeilen.forEach(([k, w]) => { const z = el("div"); z.append(el("span", null, k + ": "), w); tip.appendChild(z); });
    tip.hidden = false;
    TIP.schluessel = schluessel; TIP.b = tip.offsetWidth; TIP.h = tip.offsetHeight;   // einmal je Dorf vermessen
  }
  const tx = ev.clientX - r.left + 16, ty = ev.clientY - r.top + 14;
  tip.style.left = Math.max(4, tx + TIP.b > r.width ? ev.clientX - r.left - TIP.b - 12 : tx) + "px";
  tip.style.top = Math.max(4, ty + TIP.h > r.height ? ev.clientY - r.top - TIP.h - 10 : ty) + "px";
}
function ausZiehen() {
  const cv = AUS.cv;
  cv.addEventListener("mousemove", ausMaus);
  cv.addEventListener("mouseenter", () => { AUS.lage = null; });
  cv.addEventListener("mouseleave", () => { $("tip").hidden = true; TIP.schluessel = ""; if (S.hover !== -1) { S.hover = -1; ausZeichnen(); } });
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
function* weich(a, m, r) {                                          // Kastenweichzeichner, erst waagrecht, dann senkrecht (Generator: Pause dazwischen)
  const t = new Float32Array(a.length), q = 1 / (2 * r + 1), k = i => Math.min(m - 1, Math.max(0, i));
  for (let y = 0; y < m; y++) {
    const o = y * m; let s = 0;
    for (let x = -r; x <= r; x++) s += a[o + k(x)];
    for (let x = 0; x < m; x++) { t[o + x] = s * q; s += a[o + k(x + r + 1)] - a[o + k(x - r)]; }
  }
  yield;
  for (let x = 0; x < m; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[k(y) * m + x];
    for (let y = 0; y < m; y++) { a[y * m + x] = s * q; s += t[k(y + r + 1) * m + x] - t[k(y - r) * m + x]; }
  }
}
const LANDFARBE = {1: [70, 112, 50, 92], 2: [78, 128, 168, 150], 3: [150, 138, 84, 70]};
/* Höhenlinie durch ein Feld von Werten (Marching Squares): hängt die Teilstücke an den aktuellen Pfad an. */
function* hoehenlinie(g, B, m, t, f) {                             // Generator: gibt alle 160 Zeilen die Hand ab (Vorzeichnen im Leerlauf)
  const P = (x, y) => [(x + 0.5) * f, (y + 0.5) * f], zw = (u, v) => (t - u) / (v - u);
  for (let y = 0; y < m - 1; y++) {
    if (y % 160 === 159) yield;
    for (let x = 0; x < m - 1; x++) {
      const a = B[y * m + x], b = B[y * m + x + 1], c = B[(y + 1) * m + x + 1], d = B[(y + 1) * m + x];
      const i = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
      if (!i || i === 15) continue;
      const O = () => P(x + zw(a, b), y), R = () => P(x + 1, y + zw(b, c)), U = () => P(x + zw(d, c), y + 1), L = () => P(x, y + zw(a, d));
      const s = (p, q) => { g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); };
      switch (i) {
        case 1: case 14: s(L(), U()); break;
        case 2: case 13: s(U(), R()); break;
        case 3: case 12: s(L(), R()); break;
        case 4: case 11: s(O(), R()); break;
        case 6: case 9: s(O(), U()); break;
        case 7: case 8: s(L(), O()); break;
        case 5: s(L(), O()); s(U(), R()); break;
        case 10: s(O(), R()); s(L(), U()); break;
      }
    }
  }
}
/* Die Weltkarte als gezeichnete Karte (Review E1, F1): Die Dichte der Dörfer liegt als weiche Tusche auf dem Pergament,
   je Feld gerechnet und zweimal weichgezeichnet, damit sie auch stark vergrößert nicht in Blöcke zerfällt. Darunter
   Wälder, Seen und Hügel, soweit der Sammler sie schon geholt hat, und Kontinente im Wechsel leicht getönt. Einzelne
   Dörfer bleiben bewusst unscharf: Die Karte lädt zum Schätzen ein, nicht zum Abzählen.
   Design-Überarbeitung Runde (21.12.2026): Pergament mit Faser, Körnung und gealterten Rändern, der Rand der besiedelten
   Welt als Tuschelinie mit auslaufenden Begleitlinien wie die Küsten alter Karten. */
/* Flüssigkeit (Dennis 22.12.2026 00:55): Die großen Kartenbilder entstehen in Schritten (Generatoren). Im Leerlauf auf dem Start
   werden sie Schritt für Schritt vorgezeichnet (vorzeichnen), sodass „Spielen“ sofort reagiert; wird ein Bild vorher gebraucht,
   rechnet dieselbe Folge an Ort und Stelle zu Ende. Das Ergebnis ist in beiden Fällen dasselbe Bild. */
const EBENEN_LAUF = {};
/* Arbeit im Leerlauf: eine Warteschlange von Generatoren, je Leerlaufzeit so viele Schritte, wie hineinpassen (mindestens einer). */
const LEER = {liste: [], gen: null, geplant: false};
function imLeerlauf(fabrik) { LEER.liste.push(fabrik); leerPlanen(); }
function leerPlanen() {
  if (LEER.geplant || (!LEER.gen && !LEER.liste.length)) return;
  LEER.geplant = true;
  if (window.requestIdleCallback) requestIdleCallback(leerSchritt, {timeout: 250});   // spätestens nach 250 ms ein kleiner Schritt, auch wenn die Seite nie ganz ruht
  else setTimeout(() => leerSchritt({timeRemaining: () => 6}), 40);
}
function leerSchritt(frist) {
  LEER.geplant = false;
  if (!$("spiel").hidden) { LEER.geplant = true; setTimeout(() => { LEER.geplant = false; leerPlanen(); }, 1000); return; }   // nie während einer Runde vorarbeiten
  const t0 = performance.now();
  let n = 0;
  while ((LEER.gen || LEER.liste.length) && (n++ === 0 || (frist.timeRemaining() > 4 && performance.now() - t0 < 6))) {
    if (!LEER.gen) LEER.gen = LEER.liste.shift()();
    if (LEER.gen.next().done) LEER.gen = null;
  }
  leerPlanen();
}
/* Außerhalb der Runden die Kartenbilder vorzeichnen: zuerst, was „Spielen“ braucht (die eingestellte Weltkarte, fern), dann die
   Stammeskarte (Tisch auf dem Start, Karte der Urkunde), dann die nahe Ansicht. Die Weltkarte der anderen Einstellung entsteht
   erst, wenn jemand sie wählt. */
function vorzeichnen() {
  if (!W || !MB) return;
  const eigen = S.karte === "staemme" ? "staemme" : "mono";
  const eb = art => imLeerlauf(() => abwarten(ebeneKey(art), () => ebeneSchritte(art)));
  const wg = (art, stufe) => imLeerlauf(() => abwarten(weltGrundKey(art, stufe), () => weltGrundSchritte(art, stufe)));
  eb(eigen); wg(eigen, 0); if (eigen !== "staemme") eb("staemme"); wg(eigen, 1);
}
function fertigRechnen(key, macher) {
  if (EBENEN[key]) return EBENEN[key];
  const gen = EBENEN_LAUF[key] || (EBENEN_LAUF[key] = macher());
  while (!gen.next().done) { /* weiter */ }
  delete EBENEN_LAUF[key];
  return EBENEN[key];
}
function* abwarten(key, macher) {                                    // innerhalb eines anderen Generators: Schritt für Schritt mitrechnen
  while (!EBENEN[key]) {
    const gen = EBENEN_LAUF[key] || (EBENEN_LAUF[key] = macher());
    if (gen.next().done) delete EBENEN_LAUF[key]; else yield;
  }
  return EBENEN[key];
}
function ebeneKey(art) { return art + (LAND ? "|land" : ""); }
function ebene(art) { return fertigRechnen(ebeneKey(art), () => ebeneSchritte(art)); }
function* ebeneSchritte(art) {
  const key = ebeneKey(art), LAND_HIER = LAND;
  const pal = PAL(), m = MB.seite, N = m * m, farbig = art === "staemme", A = new Float32Array(N);
  const R = farbig ? new Float32Array(N) : null, Gr = farbig ? new Float32Array(N) : null, Bl = farbig ? new Float32Array(N) : null, cache = new Map();
  yield;
  for (let i = 0; i < W.rows.length; i++) {
    if (i % 25000 === 24999) yield;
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
  yield;
  const B = new Float32Array(A);                                    // stark geglättet: daraus die Linie am Rand der Welt
  yield;
  for (const r of [2, 2]) for (const f of [A, R, Gr, Bl]) if (f) { yield* weich(f, m, r); yield; }
  for (const r of [5, 5, 4]) { yield* weich(B, m, r); yield; }
  const tusche = document.createElement("canvas"), tg = tusche.getContext("2d");
  tusche.width = tusche.height = m;
  const bild = tg.createImageData(m, m), tinte = rgb(pal.tinte);
  for (let k = 0; k < N; k++) {
    if (k % 262144 === 262143) yield;
    const a = A[k];
    if (a < 0.012) continue;
    const o = k * 4;
    if (farbig) { bild.data[o] = R[k] / a; bild.data[o + 1] = Gr[k] / a; bild.data[o + 2] = Bl[k] / a; }
    else { bild.data[o] = tinte[0]; bild.data[o + 1] = tinte[1]; bild.data[o + 2] = tinte[2]; }
    bild.data[o + 3] = (farbig ? 246 : 222) * (1 - Math.exp(-(farbig ? 4.6 : 3.8) * a));
  }
  tg.putImageData(bild, 0, 0);
  yield;
  const n = m * 2, cv = document.createElement("canvas"), g = cv.getContext("2d"), rand = K.zufall("pergament");
  cv.width = cv.height = n;
  const grund = g.createRadialGradient(n * 0.45, n * 0.42, n * 0.1, n / 2, n / 2, n * 0.75);
  grund.addColorStop(0, "#efe0b6"); grund.addColorStop(0.7, pal.pergament); grund.addColorStop(1, "#d7bf86");
  g.fillStyle = grund; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 260; i++) {                                   // Flecken, damit das Pergament nicht glatt wirkt
    g.fillStyle = pal.fleck;
    ell(g, rand() * n, rand() * n, 20 + rand() * 90, 14 + rand() * 60); g.fill();
  }
  yield;
  const korn = document.createElement("canvas"), kg = korn.getContext("2d"), kw = Math.ceil(n / 2);   // Körnung des Pergaments
  korn.width = korn.height = kw;
  const kb = kg.createImageData(kw, kw);
  for (let i = 0; i < kw * kw; i++) { const o = i * 4, z = rand(); kb.data[o] = 96; kb.data[o + 1] = 66; kb.data[o + 2] = 24; kb.data[o + 3] = z < 0.5 ? z * 34 : 0; if (i % 262144 === 262143) yield; }
  kg.putImageData(kb, 0, 0);
  yield;
  g.drawImage(korn, 0, 0, n, n);
  yield;
  g.lineCap = "round";
  for (let i = 0; i < 520; i++) {                                   // Fasern
    const x = rand() * n, y = rand() * n, l = 6 + rand() * 22, w = rand() * Math.PI;
    g.strokeStyle = rand() < 0.5 ? "rgba(120,84,30,.07)" : "rgba(255,250,230,.12)"; g.lineWidth = 0.6 + rand() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(w) * l * 0.5 + 3, y + Math.sin(w) * l * 0.5 - 2, x + Math.cos(w) * l, y + Math.sin(w) * l); g.stroke();
  }
  for (let i = 0; i < 3; i++) {                                     // zwei, drei Ringe von einem Becher
    const x = n * (0.12 + rand() * 0.76), y = n * (0.12 + rand() * 0.76), r = n * (0.04 + rand() * 0.03);
    g.strokeStyle = "rgba(120,80,28,.1)"; g.lineWidth = 2 + rand() * 2; g.beginPath(); g.arc(x, y, r, rand() * 6, rand() * 6 + 4.6); g.stroke();
  }
  const alt = g.createRadialGradient(n / 2, n / 2, n * 0.42, n / 2, n / 2, n * 0.74);   // gealterte Ränder
  alt.addColorStop(0, "rgba(120,80,26,0)"); alt.addColorStop(1, "rgba(120,80,26,.28)");
  g.fillStyle = alt; g.fillRect(0, 0, n, n);
  const f = n / m;
  g.fillStyle = "rgba(122,84,30,.06)";                              // Kontinente im Wechsel leicht getönt
  for (let ky = 0; ky < 10; ky++) for (let kx = 0; kx < 10; kx++) if ((kx + ky) % 2) g.fillRect((kx * 100 - MB.x0) * f, (ky * 100 - MB.y0) * f, 100 * f, 100 * f);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  yield;
  if (LAND_HIER && LAND_HIER.abschnitte) {                          // Landschaft grob eingefärbt, nur wo kein Dorf steht
    const land = document.createElement("canvas"), lg = land.getContext("2d"), ln = LAND_HIER.n;
    land.width = land.height = m;
    const lb = lg.createImageData(m, m);
    Object.keys(LAND_HIER.abschnitte).forEach(key => {
      const teil = key.split("_"), sx = +teil[0] * ln - MB.x0, sy = +teil[1] * ln - MB.y0, z = LAND_HIER.abschnitte[key];
      for (let j = 0; j < z.length; j++) {
        const kl = z.charCodeAt(j) - 48, x = sx + j % ln, y = sy + ((j / ln) | 0);
        if (!LANDFARBE[kl] || x < 0 || y < 0 || x >= m || y >= m || W.gitter[(y + MB.y0) * 1000 + x + MB.x0] >= 0) continue;
        const o = (y * m + x) * 4, c = LANDFARBE[kl];
        lb.data[o] = c[0]; lb.data[o + 1] = c[1]; lb.data[o + 2] = c[2]; lb.data[o + 3] = c[3];
      }
    });
    lg.putImageData(lb, 0, 0);
    g.globalAlpha = farbig ? 0.55 : 0.8; g.drawImage(land, 0, 0, n, n); g.globalAlpha = 1;
    yield;
  }
  // Rand der besiedelten Welt: kräftige Tuschelinie, außen drei auslaufende Begleitlinien
  for (const [t, alpha, b] of [[0.012, 0.16, 1], [0.024, 0.24, 1.1], [0.045, 0.36, 1.3]]) { g.beginPath(); yield* hoehenlinie(g, B, m, t, f); g.strokeStyle = "rgba(74,52,24," + alpha + ")"; g.lineWidth = b; g.stroke(); yield; }
  g.beginPath(); yield* hoehenlinie(g, B, m, 0.075, f); g.strokeStyle = "rgba(58,37,8,.62)"; g.lineWidth = 2.2; g.stroke();
  yield;
  const papier = document.createElement("canvas");                  // die Weltkarte im Spiel legt die Tusche selbst auf (schraffiert)
  papier.width = papier.height = n; papier.getContext("2d").drawImage(cv, 0, 0);
  g.drawImage(tusche, 0, 0, n, n);
  cv.papier = papier; cv.tusche = tusche;
  EBENEN[key] = cv;
  return cv;
}
/* Nur auf der Weltkarte im Spiel: Windrosenlinien wie auf einer Portolankarte, eine Kartusche mit dem Namen der Welt und die
   Dichte der Dörfer schraffiert wie ein Kupferstich (Linien voll, dazwischen ein lichterer Ton). Die Schraffur liegt fest auf der
   Karte und wird je Zoomstufe (fern, nah) einmal vorgezeichnet, damit Verschieben und Zoomen nur ein Bild kopieren. */
function weltGrundKey(art, stufe) { return "welt|" + art + (LAND ? "|land" : "") + "|" + stufe; }
function weltGrund(art, stufe) { return fertigRechnen(weltGrundKey(art, stufe), () => weltGrundSchritte(art, stufe)); }
function* weltGrundSchritte(art, stufe) {
  const key = weltGrundKey(art, stufe);
  const basis = yield* abwarten(ebeneKey(art), () => ebeneSchritte(art)), n = basis.width, cv = document.createElement("canvas"), g = cv.getContext("2d");
  cv.width = cv.height = n;
  g.drawImage(basis.papier || basis, 0, 0);
  if (basis.tusche) {
    const s = stufe ? 5 : 9, mu = document.createElement("canvas"), mg = mu.getContext("2d"), sch = document.createElement("canvas"), sg = sch.getContext("2d");
    mu.width = mu.height = s; mg.fillStyle = "rgba(0,0,0,.6)"; mg.fillRect(0, 0, s, s);
    mg.strokeStyle = "#000"; mg.lineWidth = stufe ? 1.3 : 2.3; mg.beginPath(); mg.moveTo(-1, s + 1); mg.lineTo(s + 1, -1); mg.moveTo(-1, 1); mg.lineTo(1, -1); mg.moveTo(s - 1, s + 1); mg.lineTo(s + 1, s - 1); mg.stroke();
    sch.width = sch.height = n; sg.imageSmoothingEnabled = true; sg.imageSmoothingQuality = "high";
    sg.drawImage(basis.tusche, 0, 0, n, n);
    yield;
    sg.globalCompositeOperation = "destination-in"; sg.fillStyle = sg.createPattern(mu, "repeat"); sg.fillRect(0, 0, n, n);
    yield;
    g.drawImage(sch, 0, 0);
  }
  yield;
  // Kartusche oben links: Schriftband mit eingerollten Enden
  const kx = n * 0.035, ky = n * 0.03, kb = n * 0.25, kh = n * 0.062;
  g.save(); g.shadowColor = "rgba(60,36,8,.35)"; g.shadowBlur = 6; g.shadowOffsetY = 2;
  const kgr = g.createLinearGradient(0, ky, 0, ky + kh); kgr.addColorStop(0, "#f8ecc8"); kgr.addColorStop(1, "#e2cb92");
  g.fillStyle = kgr; g.beginPath(); g.moveTo(kx + kh * 0.4, ky); g.lineTo(kx + kb - kh * 0.4, ky); g.quadraticCurveTo(kx + kb, ky + kh * 0.5, kx + kb - kh * 0.4, ky + kh); g.lineTo(kx + kh * 0.4, ky + kh); g.quadraticCurveTo(kx, ky + kh * 0.5, kx + kh * 0.4, ky); g.closePath(); g.fill();
  g.restore();
  g.strokeStyle = "#5a3d12"; g.lineWidth = 2; g.stroke();
  g.strokeStyle = "rgba(90,61,18,.55)"; g.lineWidth = 1; g.strokeRect(kx + kh * 0.5, ky + kh * 0.14, kb - kh, kh * 0.72);
  [[kx + kh * 0.4, 1], [kx + kb - kh * 0.4, -1]].forEach(([x, s]) => { g.fillStyle = "#c9a865"; g.beginPath(); g.arc(x, ky + kh * 0.5, kh * 0.36, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#5a3d12"; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.arc(x + s * kh * 0.06, ky + kh * 0.5, kh * 0.16, 0, Math.PI * 2); g.stroke(); });
  g.fillStyle = "#4a2f0a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "700 " + Math.round(kh * 0.46) + "px Cinzel, Georgia, serif";
  g.fillText("WELT 259", kx + kb / 2, ky + kh * 0.54);
  EBENEN[key] = cv;
  return cv;
}
/* Zielfahne am gesuchten Gebiet: golden, mit Schwalbenschwanz, damit sie sich von den roten Tipps abhebt (Review F3).
   Gedrechselte Stange mit Knauf, Tuch mit Falte und Licht, darauf ein rotes Siegel mit Stern. */
function zielFahne(g, x, y, dpr, k) {
  k = (k || 1) * dpr;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  g.fillStyle = "rgba(40,24,6,.3)"; ell(g, x + 7 * k, y + 0.5 * k, 9 * k, 2.6 * k); g.fill();
  g.strokeStyle = "#1e1105"; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 30 * k); g.stroke();
  g.strokeStyle = "#b8892a"; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(x - 0.4 * k, y - 1 * k); g.lineTo(x - 0.4 * k, y - 29 * k); g.stroke();
  const o = y - 30 * k, b = 21 * k, h = 12 * k, tuch = () => { g.beginPath(); g.moveTo(x, o); g.bezierCurveTo(x + b * 0.4, o - 2.4 * k, x + b * 0.7, o + 1.6 * k, x + b, o); g.lineTo(x + b * 0.74, o + h * 0.5); g.lineTo(x + b, o + h); g.bezierCurveTo(x + b * 0.7, o + h + 1.4 * k, x + b * 0.4, o + h - 2 * k, x, o + h); g.closePath(); };
  const tg = g.createLinearGradient(x, o, x + b, o + h); tg.addColorStop(0, "#fff0a8"); tg.addColorStop(0.45, "#f0c02a"); tg.addColorStop(1, "#b8860f");
  tuch(); g.fillStyle = tg; g.fill(); g.lineWidth = 1.4 * k; g.strokeStyle = "#3a2508"; g.stroke();
  g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1 * k; g.beginPath(); g.moveTo(x + 2 * k, o + 2.2 * k); g.bezierCurveTo(x + b * 0.4, o + 0.2 * k, x + b * 0.6, o + 3 * k, x + b * 0.86, o + 2 * k); g.stroke();
  g.fillStyle = "#a8291a"; ell(g, x + 8 * k, o + h * 0.5, 3.4 * k, 3.4 * k); g.fill(); g.lineWidth = 0.9 * k; g.strokeStyle = "#4a0d06"; g.stroke();
  g.fillStyle = "#fbe9b0"; g.beginPath();
  for (let i = 0; i < 10; i++) { const w = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.9 : 2.1) * k; g[i ? "lineTo" : "moveTo"](x + 8 * k + Math.cos(w) * r, o + h * 0.5 + Math.sin(w) * r); }
  g.closePath(); g.fill();
  g.fillStyle = "#f0c02a"; ell(g, x, o - 1.6 * k, 2.6 * k, 2.6 * k); g.fill(); g.lineWidth = 1 * k; g.strokeStyle = "#3a2508"; g.stroke();
  g.restore();
}
function weltKlemmen() {
  WELT.z = Math.max(1, Math.min(MAX_ZOOM, WELT.z));
  const halb = MB.seite / WELT.z / 2;
  WELT.mx = Math.max(MB.x0 + halb, Math.min(MB.x0 + MB.seite - halb, WELT.mx));
  WELT.my = Math.max(MB.y0 + halb, Math.min(MB.y0 + MB.seite - halb, WELT.my));
}
/* Tippfahne: Stange mit Licht, Wimpel mit Schwalbenschwanz und Falte, Knauf, Schatten am Boden, Einstich mit Ring. */
function pinZeichnen(g, x, y, farbe, pal, dpr, k) {
  k = (k || 1) * dpr;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  g.fillStyle = "rgba(40,24,6,.3)"; ell(g, x + 6 * k, y + 0.6 * k, 7.5 * k, 2.2 * k); g.fill();
  g.strokeStyle = "#24160a"; g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 21 * k); g.stroke();
  g.strokeStyle = "rgba(214,170,100,.8)"; g.lineWidth = 0.9 * k; g.beginPath(); g.moveTo(x - 0.35 * k, y - 2 * k); g.lineTo(x - 0.35 * k, y - 20 * k); g.stroke();
  const o = y - 21 * k, b = 14.5 * k, h = 9.5 * k, tuch = () => { g.beginPath(); g.moveTo(x, o); g.bezierCurveTo(x + b * 0.4, o - 2 * k, x + b * 0.7, o + 1.4 * k, x + b, o + 0.3 * k); g.lineTo(x + b * 0.72, o + h * 0.52); g.lineTo(x + b, o + h); g.bezierCurveTo(x + b * 0.7, o + h + 1.2 * k, x + b * 0.4, o + h - 1.6 * k, x, o + h); g.closePath(); };
  const tg = g.createLinearGradient(x, o, x + b, o + h); tg.addColorStop(0, heller(farbe, 0.28)); tg.addColorStop(0.5, farbe); tg.addColorStop(1, dunkler(farbe, 0.32));
  tuch(); g.fillStyle = tg; g.fill(); g.lineWidth = 1.2 * k; g.strokeStyle = "#24160a"; g.stroke();
  g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 0.9 * k; g.beginPath(); g.moveTo(x + 1.6 * k, o + 1.8 * k); g.bezierCurveTo(x + b * 0.4, o + 0.4 * k, x + b * 0.6, o + 2.6 * k, x + b * 0.84, o + 1.8 * k); g.stroke();
  g.fillStyle = "#e9c24a"; ell(g, x, o - 1.2 * k, 2 * k, 2 * k); g.fill(); g.lineWidth = 0.9 * k; g.strokeStyle = "#24160a"; g.stroke();
  g.fillStyle = pal.hell; ell(g, x, y, 3.6 * k, 2 * k); g.fill(); g.lineWidth = 1 * k; g.strokeStyle = "#24160a"; g.stroke();
  g.fillStyle = farbe; ell(g, x, y, 1.6 * k, 0.9 * k); g.fill();
  g.restore();
}
/* Strecke vom Tipp zum Ziel als von Hand gezogene Tuschelinie: leicht gebogen, Striche wie mit der Feder, wächst vom Tipp aus. */
function tuscheWeg(p0, p1, gegen) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, s = (gegen ? -1 : 1) * Math.min(0.14 * l, 60);
  return {p0, p1, q: [(p0[0] + p1[0]) / 2 - dy / l * s, (p0[1] + p1[1]) / 2 + dx / l * s], l};
}
function wegPunkt(w, t) { const u = 1 - t; return [u * u * w.p0[0] + 2 * u * t * w.q[0] + t * t * w.p1[0], u * u * w.p0[1] + 2 * u * t * w.q[1] + t * t * w.p1[1]]; }
function tuscheLinie(g, w, anteil, farbe, breite, dpr, schlicht) {
  if (anteil <= 0) return;
  if (schlicht) {                                                   // Linien der Mitspieler: ein Pfad, gestrichelt (bis zu 19 je Bild)
    const k = Math.max(8, Math.min(40, Math.round(w.l / (12 * dpr)))), ende = anteil * k;
    g.save(); g.lineCap = "round"; g.strokeStyle = farbe; g.lineWidth = breite * dpr; g.setLineDash([5 * dpr, 4 * dpr]); g.beginPath(); g.moveTo(w.p0[0], w.p0[1]);
    for (let i = 1; i <= Math.ceil(ende); i++) { const q = wegPunkt(w, Math.min(ende, i) / k); g.lineTo(q[0], q[1]); }
    g.stroke(); g.restore();
    return;
  }
  const schritte = Math.max(12, Math.min(160, Math.round(w.l / (5 * dpr)))), ende = Math.round(schritte * anteil);
  g.save(); g.lineCap = "round"; g.strokeStyle = farbe;
  let strich = 0;
  for (let i = 0; i < ende; i++) {
    const a = wegPunkt(w, i / schritte), b = wegPunkt(w, (i + 1) / schritte);
    if ((strich++ % 3) === 2) continue;                             // Lücke nach zwei Teilstücken
    g.lineWidth = breite * dpr * (0.8 + 0.35 * Math.sin(i * 1.7));
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  }
  if (anteil < 1) { const s = wegPunkt(w, anteil); g.fillStyle = farbe; ell(g, s[0], s[1], breite * dpr * 0.9, breite * dpr * 0.9); g.fill(); }
  g.restore();
}
/* Wachssiegel mit der Entfernung in der Mitte der Strecke. */
function abstandSiegel(g, x, y, zahl, dpr, t) {
  const k = dpr * (t < 1 ? 1 + (1 - t) * 0.7 : 1), r = 17 * k;
  g.save(); g.globalAlpha *= Math.min(1, t * 1.6); g.lineJoin = "round";
  g.fillStyle = "rgba(40,10,4,.35)"; ell(g, x + 2 * k, y + 3 * k, r * 1.02, r); g.fill();
  g.beginPath();
  for (let i = 0; i <= 24; i++) { const w = i / 24 * Math.PI * 2, rr = r * (1 + (i % 2 ? 0.06 : -0.02) + Math.sin(i * 2.3) * 0.03); g[i ? "lineTo" : "moveTo"](x + Math.cos(w) * rr, y + Math.sin(w) * rr); }
  g.closePath();
  const wg = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); wg.addColorStop(0, "#de5a42"); wg.addColorStop(0.6, "#a8291a"); wg.addColorStop(1, "#6d1409");
  g.fillStyle = wg; g.fill(); g.lineWidth = 1 * k; g.strokeStyle = "#4a0d06"; g.stroke();
  g.strokeStyle = "rgba(255,220,190,.35)"; g.lineWidth = 1.2 * k; ell(g, x, y, r * 0.74, r * 0.74); g.stroke();
  g.fillStyle = "#fbe9d0"; g.textAlign = "center"; g.textBaseline = "middle";
  /* Nur die Zahl: „Spielfelder“ passt nicht lesbar ins Siegel, die Einheit steht im Ergebnisband darüber (Dennis 21.12.2026 19:54) */
  const text = K.zahl(zahl), gr = text.length > 4 ? 11 : text.length > 3 ? 13 : 15;
  g.font = "700 " + Math.round(gr * k) + "px Cinzel, Georgia, serif"; g.fillText(text, x, y + 0.5 * k);
  g.restore();
}
/* Staubwolke, wenn die Fahne einschlägt. */
function staub(g, x, y, q, dpr) {
  g.save();
  for (let i = 0; i < 9; i++) {
    const w = Math.PI * (1.05 + i / 8 * 0.9) + (i % 2) * 0.12, d = (6 + q * 22 + (i % 3) * 3) * dpr, r = (3 + q * 6 + (i % 2) * 1.5) * dpr;
    g.globalAlpha = Math.max(0, 0.55 * (1 - q)); g.fillStyle = i % 2 ? "#c9ad78" : "#b0925a";
    ell(g, x + Math.cos(w) * d * 1.3, y + Math.sin(w) * d * 0.45 - q * 6 * dpr, r, r * 0.75); g.fill();
  }
  g.restore();
}
/* Ecke des Zierrahmens: kleines Quadrat mit Raute. */
function rahmenEcke(g, x, y, s) {
  g.fillStyle = "#f4e4bc"; g.fillRect(x - s / 2, y - s / 2, s, s);
  g.strokeStyle = "#3a2508"; g.lineWidth = Math.max(1, s * 0.08); g.strokeRect(x - s / 2 + 0.5, y - s / 2 + 0.5, s - 1, s - 1);
  g.fillStyle = "#a8291a"; g.beginPath(); g.moveTo(x, y - s * 0.34); g.lineTo(x + s * 0.34, y); g.lineTo(x, y + s * 0.34); g.lineTo(x - s * 0.34, y); g.closePath(); g.fill();
  g.fillStyle = "#f0c02a"; ell(g, x, y, s * 0.1, s * 0.1); g.fill();
}
function weltZeichnen() {
  const g = WELT.g, n = WELT.px;
  if (!g || !n || !MB) return;
  if (WELT.flug) {                                                  // Kamerafahrt zur Auflösung
    const fl = WELT.flug, a = Math.max(0, Math.min(1, (performance.now() - fl.t0) / fl.dauer)), w = a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
    WELT.z = Math.exp(Math.log(fl.z0) + (Math.log(fl.z1) - Math.log(fl.z0)) * w);
    WELT.mx = fl.mx0 + (fl.mx1 - fl.mx0) * w; WELT.my = fl.my0 + (fl.my1 - fl.my0) * w;
    weltKlemmen();
    if (a >= 1) WELT.flug = null;
  }
  const pal = PAL(), dpr = WELT.dpr, ppf = n / (MB.seite / WELT.z), links = WELT.mx - n / 2 / ppf, oben = WELT.my - n / 2 / ppf;
  const X = fx => (fx - links) * ppf, Y = fy => (fy - oben) * ppf, gross = Math.max(1, Math.min(1.45, (WELT.css || 420) / 560));   // Fahnen wachsen mit großen Karten
  g.setTransform(1, 0, 0, 1, 0, 0);
  /* Nah herangezoomt werden die Blöcke scharf gezeichnet, sonst verschwimmt die Karte (Rückmeldung Dennis 20.12.2026 03:32). */
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  const art = G && G.karte === "staemme" ? "staemme" : "mono", stufe = n / (2 * MB.seite) * WELT.z > 1.05 ? 1 : 0;   // nah: feinere Schraffur
  g.drawImage(weltGrund(art, stufe), (links - MB.x0) * 2, (oben - MB.y0) * 2, n / ppf * 2, n / ppf * 2, 0, 0, n, n);
  // Kontinente
  g.strokeStyle = pal.gitterWelt; g.lineWidth = dpr;
  g.beginPath();
  for (let k = 0; k <= 1000; k += 100) {
    if (X(k) >= 0 && X(k) <= n) { g.moveTo(Math.round(X(k)) + 0.5, 0); g.lineTo(Math.round(X(k)) + 0.5, n); }
    if (Y(k) >= 0 && Y(k) <= n) { g.moveTo(0, Math.round(Y(k)) + 0.5); g.lineTo(n, Math.round(Y(k)) + 0.5); }
  }
  g.stroke();
  /* Kontinentnummern groß als Wasserzeichen in der Mitte (Review E1), gestochen wie auf alten Karten */
  const ks = Math.max(16 * dpr, Math.min(110 * dpr, ppf * 100 * 0.3));
  g.font = "700 " + Math.round(ks) + "px Cinzel, Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  for (let ky = 0; ky < 10; ky++) for (let kx = 0; kx < 10; kx++) {
    const x = X(kx * 100 + 50), y = Y(ky * 100 + 50);
    if (x < ks * 0.9 || x > n - ks * 0.9 || y < ks * 0.4 || y > n - ks * 0.4) continue;
    g.lineWidth = Math.max(2, ks * 0.08); g.strokeStyle = "rgba(255,248,225,.24)"; g.strokeText("K" + ky + kx, x, y);
    g.fillStyle = "rgba(74,52,24,.17)"; g.fillText("K" + ky + kx, x, y);
  }
  g.textAlign = "left"; g.textBaseline = "top";
  // Auflösung: Linien wachsen vom Tipp zum Ziel, dann erscheint das Ziel mit einem Ring (Wunsch Dennis 20.12.2026 03:53)
  const f = S.fenster[S.r], offen = G && S.phase !== "runde" && S.phase !== "warten" && f, jetzt = performance.now();
  if (offen) {
    const a = RUHIG ? 1 : Math.max(0, Math.min(1, (jetzt - (S.aufZeit || 0)) / 850)), w = 1 - Math.pow(1 - Math.min(1, a / 0.7), 3);
    const zx = X(f.x0 + f.gr / 2), zy = Y(f.y0 + f.gr / 2), e = S.erg[S.r];
    S.andere.forEach((p, i) => tuscheLinie(g, tuscheWeg([X(p.x), Y(p.y)], [zx, zy], i % 2), w, p.farbe, 1.5, dpr, true));
    const meinWeg = S.pin ? tuscheWeg([X(S.pin.x), Y(S.pin.y)], [zx, zy], false) : null;
    if (meinWeg) tuscheLinie(g, meinWeg, w, "#8e1f12", 2.4, dpr);
    const zr = $("zielring");
    if (a > 0.6) {
      const t = (a - 0.6) / 0.4, b = Math.max(f.gr * ppf, 10 * dpr);
      g.globalAlpha = t;
      g.fillStyle = "rgba(240,192,42,.3)"; g.fillRect(zx - b / 2, zy - b / 2, b, b);
      g.lineWidth = 4.5 * dpr; g.strokeStyle = pal.hell; g.strokeRect(zx - b / 2, zy - b / 2, b, b);
      g.lineWidth = 2.2 * dpr; g.strokeStyle = pal.ziel; g.strokeRect(zx - b / 2, zy - b / 2, b, b);
      zielFahne(g, zx, zy - b / 2 + 1 * dpr, dpr, Math.min(1.3, 0.8 + t * 0.4) * gross);
      g.globalAlpha = 1;
      if (zr && zx > -20 && zx < n + 20 && zy > -20 && zy < n + 20) {
        zr.hidden = false; zr.style.left = (zx / dpr) + "px"; zr.style.top = (zy / dpr) + "px"; zr.style.setProperty("--d", Math.round(b / dpr + 16) + "px");
      } else if (zr) zr.hidden = true;
    } else if (zr) zr.hidden = true;
    /* Funkenregen am Ziel, umso stärker, je mehr Punkte der Tipp bringt */
    const tf = (jetzt - (S.aufZeit || 0) - 600) / 1300;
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
    S.andere.forEach(p => pinZeichnen(g, X(p.x), Y(p.y), p.farbe, pal, dpr, 0.78 * gross));
    if (meinWeg && e && e.d != null && e.d >= 1 && a > 0.62) {      // Entfernung als Siegel in der Mitte der Strecke
      let s = wegPunkt(meinWeg, 0.5);
      if (meinWeg.l < 110 * dpr) { const nx = -(meinWeg.p1[1] - meinWeg.p0[1]) / meinWeg.l, ny = (meinWeg.p1[0] - meinWeg.p0[0]) / meinWeg.l; s = [s[0] + nx * 34 * dpr, s[1] + ny * 34 * dpr]; }
      abstandSiegel(g, s[0], s[1], Math.round(e.d), dpr * gross, RUHIG ? 1 : Math.min(1, (a - 0.62) / 0.2));
    }
  }
  if (S.pin) {
    const t = jetzt - (S.pinZeit || 0), px = X(S.pin.x), py = Y(S.pin.y);
    let dy = 0;
    if (!RUHIG && t < 240) { const q = t / 240; dy = -(1 - q * q) * 24 * dpr; }
    if (!RUHIG && t >= 200 && t < 820) staub(g, px, py, (t - 200) / 620, dpr);   // die Fahne schlägt ein: Staub wirbelt auf
    if (!RUHIG && t >= 180 && t < 640) {                            // und ein Ring läuft aus
      const q = (t - 180) / 460;
      g.globalAlpha = 1 - q; g.lineWidth = 2 * dpr; g.strokeStyle = pal.pin; ell(g, px, py, 4 * dpr + q * 18 * dpr, (4 * dpr + q * 18 * dpr) * 0.6); g.stroke(); g.globalAlpha = 1;
    }
    pinZeichnen(g, px, py + dy, pal.pin, pal, dpr, gross);
  }
  /* Zierrand wie auf alten Karten: Leiste mit abwechselnden Feldern, zugleich ein Maßstab (Review E1), Ecken mit Raute */
  const kante = 7 * dpr, schritt = ppf * 10 >= 8 * dpr ? 10 : ppf * 50 >= 8 * dpr ? 50 : 100;
  g.fillStyle = "#f4e4bc";
  g.fillRect(0, 0, n, kante); g.fillRect(0, n - kante, n, kante); g.fillRect(0, 0, kante, n); g.fillRect(n - kante, 0, kante, n);
  g.fillStyle = "#3a2508";
  for (let k = Math.floor(links / schritt) * schritt; k < links + n / ppf; k += schritt) {
    if (((k / schritt) % 2 + 2) % 2) continue;
    const a0 = Math.max(0, X(k)), a1 = Math.min(n, X(k + schritt));
    if (a1 > a0) { g.fillRect(a0, kante * 0.2, a1 - a0, kante * 0.45); g.fillRect(a0, n - kante * 0.65, a1 - a0, kante * 0.45); }
  }
  for (let k = Math.floor(oben / schritt) * schritt; k < oben + n / ppf; k += schritt) {
    if (((k / schritt) % 2 + 2) % 2) continue;
    const a0 = Math.max(0, Y(k)), a1 = Math.min(n, Y(k + schritt));
    if (a1 > a0) { g.fillRect(kante * 0.2, a0, kante * 0.45, a1 - a0); g.fillRect(n - kante * 0.65, a0, kante * 0.45, a1 - a0); }
  }
  g.strokeStyle = "#3a2508"; g.lineWidth = Math.max(1, dpr);
  g.strokeRect(kante + 0.5, kante + 0.5, n - 2 * kante - 1, n - 2 * kante - 1);
  g.strokeRect(kante * 0.2, kante * 0.2, n - kante * 0.4, n - kante * 0.4);
  g.strokeStyle = "rgba(168,41,26,.55)"; g.strokeRect(kante + 3.5 * dpr, kante + 3.5 * dpr, n - 2 * kante - 7 * dpr, n - 2 * kante - 7 * dpr);
  [[kante / 2, kante / 2], [n - kante / 2, kante / 2], [kante / 2, n - kante / 2], [n - kante / 2, n - kante / 2]].forEach(([x, y]) => rahmenEcke(g, x, y, kante * 2.1));
  // Maßstab als Leiste mit Feldern im Wechsel, in einer kleinen Kartusche. Liegt das Ergebnisband unten, entfällt er:
  // das Band deckt ihn sonst halb zu, und die Entfernung steht ohnehin darin (Prüfung 22.12.2026)
  const eb = $("ergband");
  if (S.phase === "aufloesung" && eb && !eb.hidden && eb.classList.contains("unten")) return;
  const mass = [100, 50, 20, 10].find(m => m * ppf <= n * 0.28) || 10, lang = mass * ppf, mx = n - 18 * dpr, my = n - 20 * dpr;
  g.font = "700 " + Math.round(10.5 * dpr) + "px Georgia, 'Palatino Linotype', serif";
  const tw = g.measureText(mass + " Spielfelder").width, breit = Math.max(lang, tw + (lang > tw + 16 * dpr ? 0 : 4 * dpr));
  g.fillStyle = "rgba(40,24,6,.22)"; g.fillRect(mx - breit - 8 * dpr, my - 20 * dpr, breit + 20 * dpr, 30 * dpr);
  g.fillStyle = "rgba(246,233,198,.95)"; g.fillRect(mx - breit - 10 * dpr, my - 22 * dpr, breit + 20 * dpr, 30 * dpr);
  g.strokeStyle = "rgba(58,37,8,.6)"; g.lineWidth = dpr; g.strokeRect(mx - breit - 10 * dpr + 0.5, my - 22 * dpr + 0.5, breit + 20 * dpr - 1, 30 * dpr - 1);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f6ecc8" : "#3a2508"; g.fillRect(mx - lang + lang * i / 4, my - 1 * dpr, lang / 4, 4 * dpr); }
  g.strokeStyle = "#3a2508"; g.strokeRect(mx - lang + 0.5, my - 1 * dpr + 0.5, lang - 1, 4 * dpr);
  g.fillStyle = pal.schrift; g.textBaseline = "bottom";
  g.textAlign = "right"; g.fillText(mass + " Spielfelder", mx, my - 4 * dpr);
  if (lang > tw + 16 * dpr) { g.textAlign = "left"; g.fillText("0", mx - lang, my - 4 * dpr); }
  g.textAlign = "left";
}
function weltFeld(ev) {
  const r = WELT.cv.getBoundingClientRect(), ppf = r.width / (MB.seite / WELT.z);
  return {x: WELT.mx + (ev.clientX - r.left - r.width / 2) / ppf, y: WELT.my + (ev.clientY - r.top - r.height / 2) / ppf, ppf};
}
/* Mausrad und Ziehen zeichnen höchstens einmal je Bild (Flüssigkeit, Dennis 22.12.2026 00:55): Ein Rad oder Touchpad meldet oft
   mehrere Schritte je Bild, gezeichnet wird dann nur der letzte Stand. Läuft gerade eine Animation der Karte, zeichnet sie ohnehin. */
function weltBald() {
  if (WELT.laeuft || WELT.bald) return;
  WELT.bald = requestAnimationFrame(() => { WELT.bald = 0; if (!WELT.laeuft) weltZeichnen(); });
}
function zoomen(faktor, ev) {
  WELT.flug = null;
  const vor = ev ? weltFeld(ev) : null;
  WELT.z *= faktor; weltKlemmen();
  if (vor) { const nach = weltFeld(ev); WELT.mx += vor.x - nach.x; WELT.my += vor.y - nach.y; weltKlemmen(); }
  weltBald();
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
  const t = performance.now();                                      // Lage höchstens alle 400 ms neu messen (nach jedem Drehen wäre der Stil sonst erzwungen)
  if (!NADEL.lage || t - NADEL.lageZeit > 400) { NADEL.lage = k.getBoundingClientRect(); NADEL.lageZeit = t; }
  const r = NADEL.lage, dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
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
    if (!z.breite) z.breite = cv.getBoundingClientRect().width;       // beim Ziehen bewegt sich die Leinwand nicht: einmal messen
    const ppf = z.breite / (MB.seite / WELT.z);
    WELT.mx = z.mx - dx / ppf; WELT.my = z.my - dy / ppf; weltKlemmen(); weltBald();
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
  $("zoom-0").addEventListener("click", () => { WELT.flug = null; WELT.z = 1; weltKlemmen(); weltBald(); });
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
  const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), rand = 16, lueck = schmal ? 0 : parseFloat(bs.columnGap) || 26;
  const innen = bu.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight);
  const oben = $("rahmen-aus").getBoundingClientRect().top + window.scrollY;
  /* Schmale, hohe Fenster (etwa 1024 x 768): Steht die Legende unter dem Ausschnitt statt daneben, werden beide Karten
     deutlich größer. Das lohnt sich erst ab einem merklichen Gewinn, sonst bleibt die Spalte. */
  const legUnten = 104, hoeheFrei = window.innerHeight - oben - rand - parseFloat(cs.paddingBottom) - 16;
  const sNeben = Math.min((innen - lueck - 2 * pad - 2 * rand - neben - stamm) / 2, hoeheFrei, 940), sUnten = Math.min((innen - lueck - 2 * pad - 2 * rand) / 2, hoeheFrei - legUnten, 940);
  const unten = !schmal && !(G && G.live) && sUnten > sNeben + 36;      // in der Lobby bleibt die Spalte: dort braucht die Zwischenrangliste die Breite
  bu.classList.toggle("unten", unten);
  bu.style.setProperty("--kr-neben", neben + "px"); bu.style.setProperty("--kr-neben-stamm", (unten ? 0 : stamm) + "px"); bu.style.setProperty("--kr-legunten", (legUnten - 12) + "px");
  $("tafel-welt").classList.toggle("mitleg", !!stamm && !unten);
  const nachBreite = schmal ? innen - pad - rand - neben : 0;
  const seite = Math.floor(Math.max(260, schmal ? Math.min(nachBreite, 640, 940) : unten ? sUnten : sNeben));
  bu.style.setProperty("--kr-seite", seite + "px");
  requestAnimationFrame(() => { if (S.timer && $("lunte-seil").clientWidth !== LUNTE.breite) lunteAnimieren(); });   // neue Breite der Schnur: Lunte an derselben Stelle neu ansetzen
  $("spiel").style.setProperty("--kr-breite", (schmal ? innen : 2 * (seite + rand + pad + 2) + (unten ? 0 : neben + stamm) + lueck) + "px");
  [AUS, WELT].forEach(c => {
    c.dpr = Math.min(window.devicePixelRatio || 1, 2); c.css = seite; c.px = Math.round(seite * c.dpr);
    if (c.cv.width !== c.px) c.cv.width = c.cv.height = c.px;
  });
  if (G && S.sicht) legende();
  ausZeichnen(); weltZeichnen();
  if (G && G.modus === "wer" && !$("wahl").hidden) requestAnimationFrame(werEinpassen);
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
      liste.appendChild(rundenZeile(i, kont, koord, abstandWort(x.d), d == null ? "" : d === 1 ? "1 Spielfeld" : K.zahl(d) + " Spielfelder",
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
  taktStoppen();
  if (LV.raum) {
    if (!bleiben && LV.ich && !LV.n) LV.raum.loeschen("spieler/" + LV.ich);       // wer vor dem Start geht, räumt seinen Platz
    if (!bleiben && LV.ich && LV.n && G && G.live && S.phase !== "ende") {   // wer während des Spiels geht, hält niemanden auf: er will für alle übrigen Runden weiter
      const w = {};
      for (let r = LV.n; r <= G.runden; r++) w["bereit/" + r + "/" + LV.ich] = true;
      LV.raum.ergaenzen("", w).catch(() => {});
    }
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
/* Im Wartesaal sind die Schilder des Gastgebers Knöpfe: Ein Klick öffnet „Lobby einstellen“ beim passenden Abschnitt (Dennis 22.12.2026 00:55).
   Gäste und die Einladungsvorschau sehen reine Anzeigen. */
function lobbyKopf(text, d, aenderbar) {
  const k = el("div", "kr-lobbykopf"), t = el("div"), chips = el("div", "kr-chips" + (aenderbar ? " aenderbar" : "")), c = d.cfg || {};
  const schild = (cls, ziel) => {
    if (!aenderbar) return el("span", cls);
    const b = el("button", cls);
    b.type = "button"; b.dataset.ziel = ziel; b.title = "Klicken zum Ändern";
    b.addEventListener("click", () => lobbyEinstellen(ziel));
    return b;
  };
  const chip = (svg, txt, ziel) => { const s = schild("chip", ziel); s.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + svg + "</svg>"; s.appendChild(el("span", null, txt)); return s; };
  const m = lobbyArt(d), art = schild("chip art", "art");
  art.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="' + I + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + BILD[m] + "</svg>";
  art.appendChild(el("span", null, MODI[m].name));
  chips.append(art, chip(BILDCHEN.zeit[c.z] || BILDCHEN.zeit[0], c.z ? c.z + " Sekunden" : "Ohne Zeitlimit", "zeit"),
               chip(BILDCHEN.gebiet[c.g] || BILDCHEN.gebiet.welt, c.g === "stamm" && W.stamm.get(c.a) ? W.stamm.get(c.a).tag : GEBIETNAME[c.g] || GEBIETNAME.welt, "gebiet"),
               m === "wer" ? chip(stern(BILDCHEN.stufe[lobbyStufe(d)]), STUFENNAME[lobbyStufe(d)], "stufe") : chip(BILDCHEN.karte[c.k] || BILDCHEN.karte.mono, KARTENNAME[c.k] || KARTENNAME.mono, "karte"),
               chip('<path d="M12 33V7" stroke="' + I + '" stroke-width="2.4" stroke-linecap="round"/><path d="M12 8h17l-4 5.5 4 5.5H12z" fill="#a8291a" stroke="' + I + '" stroke-width="2" stroke-linejoin="round"/>',
                    m === "wer" ? lobbyRunden(d) + " Fragen" : lobbyRunden(d) + " Runden", "art"));   // die Rundenzahl folgt aus der Spielart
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
  const kopf = lobbyKopf("Wartesaal · " + n + " von " + K.LOBBY_MAX + " Spielern", d, !LV.n && lobbyLeiter()), offen = d.o !== false;
  if (lobbyLeiter()) {                                                // öffentlich ab Werk (Dennis 20.12.2026 19:07), jederzeit umschaltbar
    const sch = el("button", "sg-schalter" + (offen ? " an" : "")), raum = LV.raum;
    sch.type = "button"; sch.setAttribute("aria-pressed", String(offen));
    sch.title = offen ? "Die Lobby steht im Aushang auf der Startseite, jeder kann beitreten" : "Nur wer den Link hat, kann beitreten";
    sch.append(el("i"), el("span", null, "Öffentlich zeigen"));
    sch.addEventListener("click", () => { sch.disabled = true; raum.ergaenzen("", {o: !offen}).catch(() => { sch.disabled = false; }); });
    const aendern = knopfMit("feder", "Lobby einstellen", "kr-messing klein kr-cfgknopf", () => lobbyEinstellen());   // Gastgeber ändert bis zum Start (Dennis 3a)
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
  unten.append(fort, knopfMit("kreuz", "Lobby verlassen", "kr-gross", lobbyVerlassen));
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
    setTimeout(uhrAbgleichen, 2500);                                // abgleichen, wenn die Runde fertig aufgebaut ist
    $("rangliste").hidden = true;
    $("spiel").classList.remove("ohnezeit");
    zeige("spiel"); groesse(); rundeBeginnen();
    return;
  }
  if (S.phase === "warten") aktionen();
  if (LV.aufgeloest === n && S.phase === "aufloesung") {
    const tab = K.rangliste(d.spieler, d.tipps, n);
    if (JSON.stringify(tab) !== JSON.stringify(LV.tabelle)) { LV.tabelle = tab; ranglisteZeichnen(d); }   // ein später Tipp kam noch an
    else taktZeichnen();                                            // sonst hat sich nur der Stand von „Weiter“ geändert: nichts neu aufbauen
  }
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
  taktZeichnen();                                                   // Countdown nach der Auflösung, wer gerade da ist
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
                 !tp ? "kein Tipp" : tp.x < 0 ? "kein Tipp" : (() => { const a = K.abstand(tp.x, tp.y, f); return a < 1 ? "getroffen" : K.zahl(Math.round(a)) + (Math.round(a) === 1 ? " Spielfeld" : " Spielfelder"); })();
    const w = vor[z.k] ? vor[z.k] - z.platz : 0, wechsel = el("span", "wechsel" + (w > 0 ? " auf" : w < 0 ? " ab" : ""), w > 0 ? "▲" + w : w < 0 ? "▼" + (-w) : "");   // Überholen sichtbar (Review I2)
    const wap = schild(lobbyFarbe(d, z.k), z.name);
    wap.appendChild(weiterHaken());                                   // Haken am Wappen, sobald der Spieler weiter will
    r.append(el("span", "platz p" + Math.min(z.platz, 4), String(z.platz)), wechsel, wap, el("b", "wer", z.name + (z.k === LV.ich ? " (du)" : "")),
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
  taktZeichnen();
}
/* Takt nach der Auflösung (Dennis 22.12.2026 01:06 und 01:38): Nach jeder Auflösung läuft für alle derselbe Countdown von
   WEITER_NACH, danach beginnt die nächste Runde von selbst, nach der letzten die Siegerehrung. Niemand hat einen eigenen Knopf
   für den Start, auch der Gastgeber nicht. Jeder kann „Weiter“ drücken (bereit/<runde>/<kennung>: true); wollen alle anwesenden
   Spieler weiter (lobbyLebt), geht es sofort weiter. Grundlage für alle ist takt/<runde>: die Serverzeit, zu der die Auflösung
   begann. LV.uhr schätzt den Abstand der eigenen Uhr zur Serveruhr. Den Start schreibt die Leitung; bleibt er aus, springt
   nach je zwei Sekunden der Nächste in der Reihe ein (alle schreiben dieselbe Runde, ein zweiter Eintrag ändert nichts). */
const WEITER_NACH = 15000;
const TAKT = {n: 0, sig: "", uhr: null, los: 0, alleSeit: 0, gesetzt: 0, frist: "", zahl: "", text: ""};
function serverJetzt() { return Date.now() + (LV.uhr ? LV.uhr.abstand : 0); }
/* Die Messung mit der kürzesten Laufzeit gilt. Messungen mit langer Laufzeit (etwa während die Seite gerade zeichnet) sind zu
   ungenau und werden verworfen; ohne brauchbare Messung gilt die eigene Uhr. */
function uhrMerken(m) { if (m && m.dauer <= 600 && (!LV.uhr || m.dauer <= LV.uhr.dauer)) LV.uhr = m; }
function uhrAbgleichen() { if (LV.raum && LV.ich) LV.raum.zeitstempel("spieler/" + LV.ich, "seen").then(uhrMerken).catch(() => {}); }
function lobbyBereit(d) {
  const b = (d && d.bereit && d.bereit[LV.n]) || {}, aktiv = lobbyIds(d || {}).filter(k => lobbyLebt(k)), da = aktiv.filter(k => b[k] === true);
  return {b, aktiv, da, ich: b[LV.ich] === true, alle: aktiv.length > 0 && da.length >= aktiv.length};
}
function taktStoppen() { if (TAKT.uhr) clearInterval(TAKT.uhr); TAKT.uhr = null; }
function weiterHaken() {
  const h = el("i", "kr-bereithaken");
  h.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/><path d="M4.6 8.3l2.3 2.3 4.6-4.9"/></svg>';
  return h;
}
function weiterMelden() {
  const d = LV.raum && LV.raum.daten;
  if (!d || !G || !G.live || S.phase !== "aufloesung" || LV.aufgeloest !== LV.n || lobbyBereit(d).ich) return;
  const pfad = "bereit/" + LV.n + "/" + LV.ich;
  LV.raum.daten = L.setzen(d, pfad, true);                          // sofort zeigen, die Datenbank bestätigt gleich
  taktZeichnen();
  LV.raum.schreiben(pfad, true).catch(() => { if (LV.raum && LV.raum.daten) { LV.raum.daten = L.setzen(LV.raum.daten, pfad, null); taktZeichnen(); } });
}
function taktZeichnen() {
  const w = $("aktion-welt"), d = LV.raum && LV.raum.daten;
  if (!d || !G || !G.live || S.phase !== "aufloesung" || LV.aufgeloest !== LV.n) { taktStoppen(); return; }
  if (TAKT.n !== LV.n) { taktStoppen(); TAKT.n = LV.n; TAKT.sig = ""; TAKT.los = 0; TAKT.alleSeit = 0; }
  if (!TAKT.uhr) TAKT.uhr = setInterval(taktZeichnen, 250);
  const letzte = LV.n >= G.runden, st = lobbyBereit(d), leiter = lobbyLeiter(), t = d.takt && d.takt[LV.n];
  if (typeof t !== "number" && TAKT.gesetzt !== LV.n) {           // den gemeinsamen Zeitpunkt setzt, wer zuerst auflöst; die Regeln lassen keinen zweiten Eintrag zu
    TAKT.gesetzt = LV.n;
    LV.raum.zeitstempel("takt", String(LV.n)).then(uhrMerken).catch(() => {});
  }
  const basis = typeof t === "number" ? t : LV.aufgeloestUm + (LV.uhr ? LV.uhr.abstand : 0);
  const rest = Math.min(WEITER_NACH, basis + WEITER_NACH - serverJetzt());
  /* Knopf und Leiste entstehen nur neu, wenn sich die eigene Lage ändert */
  if (TAKT.sig !== (st.ich ? "j" : "n") || !w.querySelector(".kr-taktstand")) {
    TAKT.sig = st.ich ? "j" : "n"; TAKT.frist = TAKT.zahl = TAKT.text = "";
    const stand = el("p", "kr-taktstand"), zahl = el("b", "zahl");
    zahl.hidden = true;
    stand.append(el("span", "frist"), zahl, el("i", "trenn"), el("i", "siegel"), el("span", "text"));
    const k = st.ich ? knopfMit("haken", "Weiter gemeldet", "kr-haupt kr-weiterknopf", weiterMelden)
                     : knopfMit(letzte ? "krone" : "pfeil", letzte ? "Zur Siegerehrung" : "Weiter", "kr-haupt kr-weiterknopf", weiterMelden);
    k.disabled = st.ich;
    k.title = "Wollen alle weiter, geht es sofort weiter.";
    w.replaceChildren(hinweis(st.ich ? "Es geht weiter, sobald alle so weit sind." : "Weiter mit Enter oder Leertaste."), stand, k);
  }
  const ziel = letzte ? "Siegerehrung" : (G.modus === "wer" ? "Frage " : "Runde ") + (LV.n + 1), sek = Math.ceil(rest / 1000);
  const zahl = st.alle || sek <= 0 ? "" : String(sek), frist = st.alle ? "Alle wollen weiter" : zahl ? ziel + " in" : ziel + " beginnt";
  const text = st.da.length + " von " + st.aktiv.length + (st.da.length === 1 ? " will weiter" : " wollen weiter");
  const stand = w.querySelector(".kr-taktstand");
  stand.classList.toggle("alle", st.alle);
  if (frist !== TAKT.frist) { TAKT.frist = frist; stand.querySelector(".frist").textContent = frist; }
  if (text !== TAKT.text) { TAKT.text = text; stand.querySelector(".text").textContent = text; }
  if (zahl !== TAKT.zahl) {                                         // jede Sekunde ein neues Siegel mit der Zahl
    TAKT.zahl = zahl;
    const neu = el("b", "zahl", zahl);
    neu.hidden = !zahl; stand.querySelector(".zahl").replaceWith(neu);
    if (zahl && +zahl <= 3) ton("tick", +zahl);
  }
  document.querySelectorAll("#rangliste .kr-rang[data-k]").forEach(r => {
    r.classList.toggle("bereit", st.b[r.dataset.k] === true);
    r.classList.toggle("abwesend", !st.aktiv.includes(r.dataset.k));
  });
  if (st.alle) { if (!TAKT.alleSeit) TAKT.alleSeit = Date.now(); } else TAKT.alleSeit = 0;
  const faellig = Math.max(st.alle ? Date.now() - TAKT.alleSeit : -Infinity, -rest);   // seit wann es weitergehen soll
  if (faellig < 0) return;
  if (letzte) { taktStoppen(); lobbyEnde(); return; }               // die Siegerehrung zeigt jeder selbst
  const rang = leiter ? 0 : Math.max(1, st.aktiv.indexOf(LV.ich));
  if (faellig >= 2000 * rang && TAKT.los !== LV.n) { TAKT.los = LV.n; rundeSchreiben(); }
}
function lobbyNaechste() {
  if (!LV.raum || !lobbyLeiter()) return;
  rundeSchreiben();
}
function rundeSchreiben() {
  if (!LV.raum || !LV.raum.daten) return;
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
Promise.all([loadData("villages", ladeMelden("villages")), loadData("players", ladeMelden("players")), loadData("allies", ladeMelden("allies")),
             fetch("live.json", {cache: "no-cache"}).then(r => r.ok ? r.json() : {}).catch(() => ({}))])
  .then(([v, p, a, live]) => {
    LADEN.fertig = true; $("rolle").style.setProperty("--p", "1"); $("lade-pz").textContent = "100 %";
    merken("k259-staemmeguessr-groesse", {villages: LADEN.bytes.villages || LADEN.soll.villages, players: LADEN.bytes.players || LADEN.soll.players, allies: LADEN.bytes.allies || LADEN.soll.allies});
    W = K.welt(v, p, a);
    let seite = Math.ceil(Math.max(W.box.x1 - W.box.x0, W.box.y1 - W.box.y0)) + 26;
    seite += seite % 2;
    MB = {x0: Math.round(W.cx - seite / 2), y0: Math.round(W.cy - seite / 2), seite};
    L.setzeDb(live && live.db);
    $("halle-auf").hidden = !L.verfuegbar();
    const alt = lesen("k259-staemmeguessr-einst") || {};
    if (!lesen("k259-staemmeguessr-zeit30")) { alt.zeit = 30; merken("k259-staemmeguessr-zeit30", true); }   // einmalig alle auf 30 Sekunden (Dennis 21.12.2026 01:39, 5b)
    if (MODI[alt.modus] && alt.modus !== "lobby") S.modus = alt.modus;   // die Lobby ist keine Spielart mehr (2a)
    const e = K.einstellungen({modus: S.modus, startwert: "xxxx", zeit: alt.zeit, gebiet: alt.gebiet, stamm: alt.stamm, karte: alt.karte});
    S.zeit = e.zeit; S.gebiet = e.gebiet; S.karte = e.karte; if (DORFNAME[alt.dorf]) S.dorf = alt.dorf; if (STUFENNAME[alt.stufe]) S.werStufe = alt.stufe; S.stamm = W.stamm.has(e.stamm) ? e.stamm : 0;
    startBauen(); ausZiehen(); weltBedienen();
    loadData("landschaft").then(d => {
      if (!d || !d.abschnitte || !d.n) return;
      LAND = d; EBENEN = {}; Object.keys(EBENEN_LAUF).forEach(k => delete EBENEN_LAUF[k]); LEER.liste = []; LEER.gen = null; HELD.neuGeplant = false;
      ausZeichnen(); if (!$("spiel").hidden) weltZeichnen();          // der Start zeigt den alten Grund weiter, bis der neue im Leerlauf fertig ist
    }).catch(() => {}).finally(vorzeichnen);
    /* Klang im Leerlauf vorbereiten (Flüssigkeit): Den AudioContext anzulegen kostet einige Dutzend Millisekunden, der Worker der Musik
       muss geladen werden. Beides geschieht jetzt statt beim ersten Klick; der Ton selbst beginnt wie bisher erst mit der ersten Aktion. */
    if (!KLANG.stumm && (KLANG.musik > 0 || KLANG.geraeusche > 0)) imLeerlauf(function* () {
      klangKontext(); yield;
      if (KLANG.musik > 0 && window.MUSIK && window.MUSIK._intern.werkHolen) window.MUSIK._intern.werkHolen();
    });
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
