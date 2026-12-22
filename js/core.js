/* Staemmeguessr (Name Dennis 20.12.2026 03:00): Rechenkern ohne Oberfläche, im Browser und in Node nutzbar.

   Spielidee: Der Spieler sieht einen Kartenausschnitt der Welt ohne Koordinaten und tippt auf der Weltkarte,
   wo er liegt. Gewertet wird die Entfernung, wie beim Vorbild: 5000 · e^(−10 · d / D), d = Abstand des Tipps
   zum Rand des Ausschnitts in Feldern (im Ausschnitt 0), D = Diagonale der bewohnten Fläche.

   Alles, was zwei Spieler gleich sehen müssen (Tagesrunde, Herausforderung per Link, Duell), entsteht aus einem
   Startwert: Der Ort wird aus dem Startwert gewürfelt und nur danach geprüft, ob dort genug Dörfer liegen. Ein
   stündlich neuer Datenstand verschiebt die Auswahl deshalb so gut wie nie.

   Eingangsdaten wie auf der Karte: villages.json (Zeilen [x*1000+y, Spielerzeile, Punkte, Bonus, Name]),
   players.json (Zeilen [id, Name, Stamm, …]) und allies.json (Zeilen [id, Name, Kürzel, Mitglieder, Dörfer, …]). */
(function (root) {
"use strict";

const MODI = ["klassik", "aufdecken", "erkunden", "staemme", "wer", "tag", "lobby"];
const GEBIETE = ["welt", "front", "rand", "stamm"];
const KARTEN = ["mono", "staemme"];
const ZEITEN = [0, 10, 20, 30, 40, 50, 60];   // Zeitstufen (Dennis 21.12.2026 01:39, 4a abgewandelt): 90 entfällt, 10, 30 und 50 kommen dazu
const MAX_PUNKTE = 5000;
const AUFDECK_STUFEN = [5000, 4000, 3000, 2000];   // Höchstpunktzahl je aufgedeckter Stufe
/* „Wer wohnt hier?“ (Wunsch Dennis 20.12.2026 03:32): gesucht werden nur bekannte Spieler. Je Stufe eine Mindestpunktzahl:
   leicht die 50 größten, mittel die 100 größten, schwer alle ab 100.000 Punkten. Darunter geht keine Stufe. */
const WER_STUFEN = ["leicht", "mittel", "schwer"], WER_MIN = 100000;
function werGrenze(w, stufe) {
  const n = stufe === "leicht" ? 50 : stufe === "mittel" ? 100 : 0;
  if (!n) return WER_MIN;
  const pk = w.spieler.map(s => (s && s[4]) || 0).sort((a, b) => b - a);
  return Math.max(WER_MIN, pk[Math.min(n, pk.length) - 1] || 0);
}

/* ---------- Zufall mit Startwert ---------- */
function hashText(s) {
  s = String(s);
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
function zufall(start) {
  let a = (typeof start === "number" ? start : hashText(start)) >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mischen(rand, liste) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = liste[i]; liste[i] = liste[j]; liste[j] = t;
  }
  return liste;
}
function neuerStartwert() {
  let s = "";
  for (let i = 0; i < 8; i++) s += "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)];
  return s;
}

/* ---------- Welt ---------- */
function welt(villages, players, allies) {
  const rows = villages.rows, n = rows.length;
  const gitter = new Int32Array(1000 * 1000).fill(-1);
  let x0 = 999, y0 = 999, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) {
    const xy = rows[i][0], x = (xy / 1000) | 0, y = xy % 1000;
    gitter[y * 1000 + x] = i;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const stamm = new Map();
  (allies.rows || []).forEach(a => stamm.set(a[0], {id: a[0], name: a[1], tag: a[2], doerfer: a[4]}));
  const top = (allies.rows || []).slice().sort((a, b) => b[4] - a[4]).map(a => a[0]);
  const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2;
  let R = 0;
  for (let i = 0; i < n; i++) {
    const xy = rows[i][0], d = Math.hypot(((xy / 1000) | 0) + 0.5 - cx, (xy % 1000) + 0.5 - cy);
    if (d > R) R = d;
  }
  return {rows, spieler: players.rows || [], stamm, top, gitter, box: {x0, y0, x1, y1}, cx, cy, R,
          D: Math.hypot(x1 - x0, y1 - y0)};
}
function dorf(w, i) {
  const r = w.rows[i], p = r[1] >= 0 ? w.spieler[r[1]] : null;
  const sid = p ? p[2] : 0, st = sid ? w.stamm.get(sid) : null;
  return {i, x: (r[0] / 1000) | 0, y: r[0] % 1000, punkte: r[2], bonus: r[3], name: r[4], p: p ? r[1] : -1,
          spieler: p ? p[1] : null, stammId: st ? sid : 0, tag: st ? st.tag : "", stamm: st ? st.name : ""};
}
function fenster(w, x0, y0, gr) {
  const out = [];
  for (let y = Math.max(0, y0); y < Math.min(1000, y0 + gr); y++) {
    for (let x = Math.max(0, x0); x < Math.min(1000, x0 + gr); x++) {
      const i = w.gitter[y * 1000 + x];
      if (i >= 0) out.push(i);
    }
  }
  return out;
}
function kontinent(x, y) { return "K" + Math.floor(y / 100) + Math.floor(x / 100); }

/* ---------- Ausschnitt wählen ---------- */
function passt(w, idx, opt) {
  if (idx.length < opt.minDoerfer) return false;
  const sp = new Map(), st = new Map();
  for (const i of idx) {
    const p = w.rows[i][1];
    if (p < 0 || !w.spieler[p]) continue;
    sp.set(p, (sp.get(p) || 0) + 1);
    const a = w.spieler[p][2];
    if (a) st.set(a, (st.get(a) || 0) + 1);
  }
  if (sp.size < opt.minSpieler) return false;
  if (opt.minEigene) {
    let ok = false;
    sp.forEach((c, p) => { if (c >= opt.minEigene && (w.spieler[p][4] || 0) >= (opt.minPunkte || 0)) ok = true; });
    if (!ok) return false;
  }
  if (opt.gebiet === "front") {
    let gross = 0;
    st.forEach(c => { if (c >= idx.length * 0.25) gross++; });
    if (gross < 2) return false;
  }
  if (opt.gebiet === "stamm" && (st.get(opt.stamm) || 0) < idx.length * 0.5) return false;
  return true;
}
function wahlOptionen(opt) {
  const o = Object.assign({groesse: 10, gebiet: "welt", stamm: 0, minSpieler: 2, minEigene: 0}, opt || {});
  if (GEBIETE.indexOf(o.gebiet) < 0) o.gebiet = "welt";
  if (o.minDoerfer == null) o.minDoerfer = o.gebiet === "rand" ? 8 : 15;
  return o;
}
/* Würfelt einen Ort und prüft ihn. null, wenn nach vielen Versuchen nichts passt (etwa ein zu kleiner Stamm). */
function waehleFenster(rand, w, opt) {
  const o = wahlOptionen(opt), b = w.box, gr = o.groesse;
  const bx = Math.max(1, b.x1 - b.x0 + 2 - gr), by = Math.max(1, b.y1 - b.y0 + 2 - gr);
  for (let n = 0; n < 8000; n++) {
    const x0 = b.x0 + Math.floor(rand() * bx), y0 = b.y0 + Math.floor(rand() * by);
    if (o.gebiet === "rand" && Math.hypot(x0 + gr / 2 - w.cx, y0 + gr / 2 - w.cy) < 0.78 * w.R) continue;
    if (passt(w, fenster(w, x0, y0, gr), o)) return {x0, y0, gr};
  }
  return null;
}
/* Die Ausschnitte eines Spiels. Jede Runde hat ihren eigenen Würfel, damit Runde 3 nicht davon abhängt,
   wie oft in Runde 1 gewürfelt wurde. Passt das Gebiet nirgends, fällt die Runde auf die ganze Welt zurück. */
function runden(startwert, w, opt, anzahl) {
  const o = wahlOptionen(opt), out = [];
  for (let i = 0; i < anzahl; i++) out.push(rundeNr(startwert, w, o, i));
  return out;
}
function rundeNr(startwert, w, opt, i) {
  const o = wahlOptionen(opt);
  const schluessel = [startwert, o.gebiet, o.stamm || 0, o.groesse, o.minEigene || 0, i].concat(o.stufe ? [o.stufe] : []).join("|");
  let f = waehleFenster(zufall(schluessel), w, o);
  if (!f) {
    f = waehleFenster(zufall(schluessel + "|welt"), w, Object.assign({}, o, {gebiet: "welt", stamm: 0, minDoerfer: 15}));
    if (f) f.ersatz = true;
  }
  return f;
}

/* ---------- Wertung ---------- */
function abstand(px, py, f) {
  const dx = Math.max(f.x0 - px, 0, px - (f.x0 + f.gr)), dy = Math.max(f.y0 - py, 0, py - (f.y0 + f.gr));
  return Math.hypot(dx, dy);
}
function punkte(d, D, max) {
  if (!(D > 0) || d == null || !isFinite(d)) return 0;
  return Math.round((max == null ? MAX_PUNKTE : max) * Math.exp(-10 * d / D));
}
const RAENGE = [{ab: 0, name: "Ortsfremder"}, {ab: 0.25, name: "Wanderer"}, {ab: 0.5, name: "Späher"},
                {ab: 0.75, name: "Erfahrener Kundschafter"}, {ab: 0.9, name: "Kartograf des Königs"}];
/* Rang zur Summe: Stufe 0 bis 4, Name, und was bis zum nächsten Rang fehlt (0 auf der höchsten Stufe). */
function rang(summe, max) {
  const q = max > 0 ? summe / max : 0;
  let i = 0;
  RAENGE.forEach((r, k) => { if (q >= r.ab) i = k; });
  const naechster = RAENGE[i + 1] || null;
  return {stufe: i, name: RAENGE[i].name, naechster: naechster ? naechster.name : "", fehlt: naechster ? Math.max(1, Math.ceil(naechster.ab * max - summe)) : 0};
}
function rangTitel(summe, max) { return rang(summe, max).name; }
/* Medaille einer Runde: 3 Gold, 2 Silber, 1 Bronze, 0 keine. */
function medaille(p, max) { const q = max > 0 ? p / max : 0; return q >= 0.9 ? 3 : q >= 0.6 ? 2 : q >= 0.3 ? 1 : 0; }

/* ---------- Lobby: Rangliste ----------
   Viele Spieler, dieselben Gebiete, gewertet wird die Summe der Punkte (Dennis 20.12.2026 03:53). spieler: {kennung: {name}},
   tipps: je Runde {kennung: {x, y, p}}; die Datenbank liefert die Runden als Liste ab Stelle 1. Gleiche Summe, gleicher Platz. */
const LOBBY_MAX = 20, LOBBY_RUNDEN = 5;
function rangliste(spieler, tipps, bisRunde) {
  const zeilen = Object.keys(spieler || {}).sort().map(k => {
    const runden = [];
    for (let n = 1; n <= bisRunde; n++) { const t = tipps && tipps[n] && tipps[n][k]; runden.push(t ? Math.max(0, Math.min(MAX_PUNKTE, Math.round(+t.p || 0))) : 0); }
    return {k, name: String((spieler[k] && spieler[k].name) || "Spieler").slice(0, 20), runden, letzte: runden.length ? runden[runden.length - 1] : 0,
            summe: runden.reduce((s, p) => s + p, 0)};
  });
  zeilen.sort((a, b) => b.summe - a.summe || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || (a.k < b.k ? -1 : 1));
  zeilen.forEach((z, i) => { z.platz = i > 0 && zeilen[i - 1].summe === z.summe ? zeilen[i - 1].platz : i + 1; });
  return zeilen;
}

/* ---------- Tagesrunde ---------- */
function tagBerlin(d) {
  return new Intl.DateTimeFormat("sv-SE", {timeZone: "Europe/Berlin", year: "numeric", month: "2-digit",
                                           day: "2-digit"}).format(d || new Date());
}
function tagesStartwert(tag) { return "tag-" + tag; }
function teilenText(titel, punkteListe, max) {
  const feld = p => p >= max * 0.9 ? "🟩" : p >= max * 0.6 ? "🟨" : p >= max * 0.3 ? "🟧" : "🟥";
  const summe = punkteListe.reduce((s, p) => s + p, 0);
  return titel + "\n" + punkteListe.map(feld).join("") + " " + zahl(summe) + " von " + zahl(max * punkteListe.length);
}
function zahl(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

/* ---------- Link und Ergebniscode ---------- */
function einstellungen(c) {
  c = c || {};
  const z = +c.zeit || 0, st = +c.stamm || 0;
  return {
    modus: MODI.indexOf(c.modus) >= 0 ? c.modus : "klassik",
    startwert: /^[a-z0-9-]{4,24}$/.test(c.startwert || "") ? c.startwert : "",
    zeit: ZEITEN.indexOf(z) >= 0 ? z : 0,
    gebiet: GEBIETE.indexOf(c.gebiet) >= 0 ? c.gebiet : "welt",
    stamm: st > 0 && st < 1e7 ? Math.floor(st) : 0,
    karte: KARTEN.indexOf(c.karte) >= 0 ? c.karte : "mono",
    stufe: WER_STUFEN.indexOf(c.stufe) >= 0 ? c.stufe : "mittel",
  };
}
function linkBauen(c) {
  const e = einstellungen(c);
  let s = "m=" + e.modus + "&s=" + e.startwert + "&z=" + e.zeit + "&g=" + e.gebiet + "&k=" + e.karte;
  if (e.gebiet === "stamm") s += "&a=" + e.stamm;
  if (e.modus === "wer") s += "&w=" + e.stufe;
  return s;
}
function linkLesen(hash) {
  const q = {};
  String(hash || "").replace(/^#/, "").split("&").forEach(t => {
    const i = t.indexOf("=");
    if (i > 0) q[t.slice(0, i)] = decodeURIComponent(t.slice(i + 1));
  });
  if (q.lobby) return /^[a-z0-9]{12}$/.test(q.lobby) ? {live: q.lobby} : null;
  if (!q.m || !q.s) return null;
  const e = einstellungen({modus: q.m, startwert: q.s, zeit: q.z, gebiet: q.g, stamm: q.a, karte: q.k, stufe: q.w});
  return e.startwert ? e : null;
}
function codeErzeugen(c, punkteListe) {
  const e = einstellungen(c);
  const kern = ["SG1", e.modus, e.startwert, punkteListe.map(p => Math.max(0, Math.round(p)).toString(36)).join(".")].join(":");
  return kern + ":" + (hashText(kern) % 1296).toString(36).padStart(2, "0");
}
function codeLesen(text) {
  const t = String(text || "").trim(), teile = t.split(":");
  if (teile.length !== 5 || teile[0] !== "SG1") return null;
  const kern = teile.slice(0, 4).join(":");
  if ((hashText(kern) % 1296).toString(36).padStart(2, "0") !== teile[4]) return null;
  const pl = teile[3].split(".").map(s => parseInt(s, 36));
  if (!pl.length || pl.some(p => !(p >= 0 && p <= MAX_PUNKTE))) return null;
  return {modus: teile[1], startwert: teile[2], punkte: pl, summe: pl.reduce((s, p) => s + p, 0)};
}

/* ---------- Kleinkram für einzelne Modi ---------- */
function ziffernVerdecken(name) { return String(name).replace(/\d/g, "•"); }
/* „Wer wohnt hier?“: ein Spieler mit mindestens drei Dörfern im Ausschnitt und mindestens minPunkte Punkten, dazu drei
   falsche Antworten. Die richtige darf sich nicht von selbst verraten (Befund Dennis 21.12.2026: „sehr oft ist der Spieler
   mit den meisten Punkten der richtige“, gemessen leicht 68 %, mittel 55 %, schwer 40 % statt 25 %). Deshalb:
   · Die falschen Antworten kommen aus demselben Kreis wie das Ziel (mindestens minPunkte, mindestens 100.000 Punkte).
   · Der Platz des Ziels unter den vier nach Punkten wird gewürfelt (1 bis 4, jeder gleich wahrscheinlich): So viele
     falsche Antworten sind größer, der Rest kleiner. Nur ganz oben oder unten im Kreis fehlt eine Seite.
   · Je Seite gewinnen Spieler ähnlicher Größe (Abstand im Logarithmus der Punkte) und Spieler aus der Nähe des Ausschnitts
     (bis 25 Felder), weil sie dort glaubhaft sind. Reicht die Nähe nicht, kommen sie aus dem ganzen Kreis.
   · Stämme: Nachbarn sind meist Stammesbrüder des Ziels, darum stand das Ziel sonst auffällig oft in dem Stamm, der unter
     den vier doppelt vorkommt. Jetzt wird erst das Muster gewürfelt (zweimal zwei, zwei und zwei einzelne, vier einzelne,
     Gewichte 1 : 2 : 1) und danach der Platz des Ziels darin, jeder gleich wahrscheinlich. So hat das Ziel in der Hälfte
     der Fragen einen Stammesbruder unter den Antworten, wie jede falsche Antwort auch. Drei oder vier aus einem Stamm
     gibt es nicht: Die Frage bleibt über den Stamm eingrenzbar, aber nie allein über ihn lösbar. Fehlt die Auswahl,
     wird die Regel gelockert.
   Ist der Kreis zu klein (Testwelten), helfen alle Spieler mit Dörfern aus. */
const WER_NAH = 25;
function werFrage(rand, w, f, minPunkte) {
  const pkt = p => w.spieler[p][4] || 0;
  const zaehl = new Map();
  fenster(w, f.x0, f.y0, f.gr).forEach(i => { const p = w.rows[i][1]; if (p >= 0 && w.spieler[p]) zaehl.set(p, (zaehl.get(p) || 0) + 1); });
  const kand = [...zaehl].filter(e => e[1] >= 3 && pkt(e[0]) >= (minPunkte || 0)).map(e => e[0]).sort((x, y) => x - y);
  if (!kand.length) return null;
  const ziel = kand[Math.floor(rand() * kand.length)];
  const nah = new Set();
  fenster(w, f.x0 - WER_NAH, f.y0 - WER_NAH, f.gr + 2 * WER_NAH).forEach(i => { const p = w.rows[i][1]; if (p >= 0) nah.add(p); });
  const grenze = Math.max(minPunkte || 0, WER_MIN);
  const lebt = p => p !== ziel && w.spieler[p] && w.spieler[p][3] > 0;
  let kreis = [];
  w.spieler.forEach((s, p) => { if (lebt(p) && pkt(p) >= grenze) kreis.push(p); });
  if (kreis.length < 3) { kreis = []; w.spieler.forEach((s, p) => { if (lebt(p)) kreis.push(p); }); }
  if (kreis.length < 3) return null;                    // keine vier verschiedenen Antworten möglich
  const lz = Math.log(pkt(ziel) + 1);
  const gewicht = p => Math.exp(-Math.abs(Math.log(pkt(p) + 1) - lz) / 0.5) * (nah.has(p) ? 20 : 1);
  const istOben = p => pkt(p) > pkt(ziel) || (pkt(p) === pkt(ziel) && p > ziel);
  const oben = kreis.filter(istOben), unten = kreis.filter(p => !istOben(p));
  let k = Math.floor(rand() * 4);                       // so viele falsche Antworten sind größer als das Ziel
  k = Math.min(k, oben.length); if (3 - k > unten.length) k = 3 - unten.length;
  const seiten = mischen(rand, [0, 1, 2].map(i => i < k ? oben : unten));
  // Stammesmuster: Platz 0 ist das Ziel, 1 bis 3 die falschen; gleiche Zahl = gleicher Stamm
  const muster = [[0, 0, 1, 1], [0, 0, 1, 2], [0, 1, 2, 3]][[0, 1, 1, 2][Math.floor(rand() * 4)]];
  const plaetze = mischen(rand, muster.slice());
  const stamm = p => w.spieler[p][2] || 0;
  const wahl = [ziel];
  for (let i = 1; i < 4; i++) {
    const gruppe = plaetze[i], vorbild = plaetze.slice(0, i).indexOf(gruppe);
    const passend = p => {
      const s = stamm(p);
      if (vorbild >= 0) return s && s === stamm(wahl[vorbild]) && wahl.filter(q => stamm(q) === s).length < 2;
      return !s || wahl.every(q => stamm(q) !== s);
    };
    const pool = seiten[i - 1];
    let frei = pool.filter(p => wahl.indexOf(p) < 0 && passend(p));
    const hoechstensZwei = p => !stamm(p) || wahl.filter(q => stamm(q) === stamm(p)).length < 2;
    if (!frei.length) frei = pool.filter(p => wahl.indexOf(p) < 0 && hoechstensZwei(p));
    if (!frei.length) frei = pool.filter(p => wahl.indexOf(p) < 0);
    if (!frei.length) frei = kreis.filter(p => wahl.indexOf(p) < 0);
    const g = frei.map(gewicht), summe = g.reduce((x, y) => x + y, 0);
    let r = rand() * summe, j = 0;
    while (j < frei.length - 1 && r >= g[j]) { r -= g[j]; j++; }
    wahl.push(frei[j]);
  }
  return {ziel, optionen: mischen(rand, wahl)};
}

/* ---------- Rangliste (Wunsch Dennis 20.12.2026 06:39, Entscheidungen 1a, 2b, 3a) ----------
   Tageswertung: jeder Name einmal je Tag. Bestenliste: je Liste der beste Lauf eines Namens. Damit die Bestenliste fair
   bleibt, zählt sie nur Spiele auf der ganzen Welt mit Weltkarte „Nur Dörfer“, keine Spiele aus geteilten Links, und jedes
   Zeitlimit hat seine eigene Liste (Dennis 1c, 07:43). „Wer wohnt hier?“ hat je Schwierigkeit und Zeitlimit eine Liste.
   Name einer Liste: <spielart>-<zeit>, etwa klassik-60 oder wer-mittel-0. */
const RANGLISTEN = ["klassik", "aufdecken", "erkunden", "staemme", "wer-leicht", "wer-mittel", "wer-schwer"];
function ranglisteListe(g) {
  if (!g || g.live || g.ausLink || g.modus === "tag" || g.modus === "lobby") return null;
  const zeit = ZEITEN.indexOf(g.zeit || 0) >= 0 ? (g.zeit || 0) : null;
  if (zeit === null) return null;
  if (g.modus === "wer") return WER_STUFEN.indexOf(g.stufe) >= 0 ? "wer-" + g.stufe + "-" + zeit : null;
  return RANGLISTEN.indexOf(g.modus) >= 0 && g.gebiet === "welt" && KARTENLISTE.hasOwnProperty(g.karte) ? g.modus + KARTENLISTE[g.karte] + "-" + zeit : null;
}
/* Eigene Bestenlisten je Weltkarte (Dennis 21.12.2026 01:14, 1b): „Nur Dörfer“ ohne Zusatz, wie bisher, „Stammesfarben“ mit „-farben“ */
const KARTENLISTE = {mono: "", staemme: "-farben"};
function ranglisteTeilen(liste) {
  const m = /^(.+?)(-farben)?-(\d+)$/.exec(String(liste || ""));
  if (!m || RANGLISTEN.indexOf(m[1]) < 0 || ZEITEN.indexOf(+m[3]) < 0 || (m[2] && m[1].startsWith("wer"))) return null;
  return {basis: m[1], zeit: +m[3], karte: m[2] ? "staemme" : "mono"};
}
/* Ein Name für die Rangliste: 2 bis 20 Zeichen, ohne die Zeichen, die die Datenbank in Schlüsseln verbietet. Schlüssel = klein geschrieben. */
function ranglisteName(text) {
  const n = String(text || "").replace(/\s+/g, " ").trim();
  return n.length >= 2 && n.length <= 20 && !/[.#$\[\]\/]/.test(n) ? n : null;
}
/* Einträge sortieren und Plätze vergeben: mehr Punkte zuerst, bei Gleichstand wer früher dran war; gleiche Punkte, gleicher Platz. */
function ranglisteOrdnen(obj) {
  const z = Object.keys(obj || {}).map(k => Object.assign({k}, obj[k])).filter(e => typeof e.p === "number" && typeof e.n === "string");
  z.sort((a, b) => b.p - a.p || (a.t || 0) - (b.t || 0) || (a.k < b.k ? -1 : 1));
  z.forEach((e, i) => { e.platz = i > 0 && z[i - 1].p === e.p ? z[i - 1].platz : i + 1; });
  return z;
}

const api = {RANGLISTEN, KARTENLISTE, ranglisteListe, ranglisteTeilen, ranglisteName, ranglisteOrdnen, MODI, GEBIETE, KARTEN, ZEITEN, WER_STUFEN, WER_MIN, werGrenze, MAX_PUNKTE, AUFDECK_STUFEN, LOBBY_MAX, LOBBY_RUNDEN, RAENGE, rang, medaille, rangliste, hashText, zufall, mischen, neuerStartwert,
             welt, dorf, fenster, kontinent, passt, wahlOptionen, waehleFenster, runden, rundeNr, abstand, punkte,
             rangTitel, tagBerlin, tagesStartwert, teilenText, zahl, einstellungen, linkBauen,
             linkLesen, codeErzeugen, codeLesen, ziffernVerdecken, werFrage};
if (typeof module !== "undefined" && module.exports) module.exports = api;
else root.StaemmeguessrCore = api;
})(typeof window !== "undefined" ? window : globalThis);
