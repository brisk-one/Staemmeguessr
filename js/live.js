/* Stämmeguessr, Lobby (Wunsch Dennis 20.12.2026 03:36 und 03:53): bis zu 20 Browser teilen sich einen Raum in einer
   Firebase Realtime Database. Die Seite spricht nur die offene REST-Schnittstelle: Schreiben per fetch (PUT, PATCH,
   DELETE), Mitlesen per EventSource. Es wird kein fremdes Skript geladen, und die Verbindung entsteht erst, wenn
   jemand eine Lobby eröffnet oder einer beitritt.

   Die Adresse der Datenbank steht in live.json ({"db": "https://…"}). Ohne Adresse gibt es keine Lobby.

   Aufbau eines Raums unter lobbys/<id> (id: 12 Zeichen a bis z und 0 bis 9, wirkt als Schlüssel zum Raum):
     v: 2, erstellt, D (Diagonale der bewohnten Fläche beim Gastgeber, damit alle gleich rechnen),
     cfg: {z: Zeitlimit, g: Gebiet, a: Stamm, k: Weltkarte},
     host: Kennung des Gastgebers,
     spieler: {<kennung>: {name, seen}}        Kennung: p und 7 Zeichen, je Browser neu gewürfelt
     runde: {n, x0, y0}                        wer das Spiel leitet, startet jede Runde mit dem Ausschnitt
     tipps: {<n>: {<kennung>: {x, y, p}}}      x und y in Feldern, −1 ohne Tipp; p = Punkte
     takt: {<n>: Serverzeit}                   wann die Auflösung von Runde n begann; danach läuft für alle derselbe Countdown
     bereit: {<n>: {<kennung>: true}}          wer nach der Auflösung von Runde n weiter will
     ende: true */
(function (root) {
"use strict";

let DB = "";
function setzeDb(u) { DB = /^https?:\/\/[^\s"'<>]+$/.test(String(u || "")) ? String(u).replace(/\/+$/, "") : ""; }
function verfuegbar() { return !!DB && typeof EventSource !== "undefined" && typeof fetch !== "undefined"; }
/* Kennung eines Lobbyplatzes: Beitrittszeit vorn, damit die Plätze in Beitrittsreihenfolge sortieren (Dennis 21.12.2026 01:40). */
function neueKennung() { return ("p" + Date.now().toString(36).padStart(8, "0") + neueId().slice(0, 1)).slice(0, 10); }
function neueId() {
  const z = "abcdefghijklmnopqrstuvwxyz0123456789", a = new Uint8Array(12);
  (root.crypto || require("node:crypto").webcrypto).getRandomValues(a);
  return Array.from(a, b => z[b % 36]).join("");
}
/* Wert an einem Pfad setzen, wie die Datenbank es meldet: "/" ersetzt alles, null löscht. Liefert den neuen Stand. */
function setzen(stand, pfad, wert) {
  const teile = String(pfad || "/").split("/").filter(Boolean);
  if (!teile.length) return wert;
  const neu = stand && typeof stand === "object" ? stand : {};
  let o = neu;
  for (let i = 0; i < teile.length - 1; i++) {
    if (!o[teile[i]] || typeof o[teile[i]] !== "object") o[teile[i]] = {};
    o = o[teile[i]];
  }
  if (wert === null) delete o[teile[teile.length - 1]]; else o[teile[teile.length - 1]] = wert;
  return neu;
}
function flicken(stand, pfad, werte) {
  let neu = stand;
  Object.keys(werte || {}).forEach(k => { neu = setzen(neu, String(pfad || "/").replace(/\/+$/, "") + "/" + k, werte[k]); });
  return neu;
}

class Raum {
  constructor(id) { this.id = id; this.daten = null; this.hoerer = []; this.es = null; }
  url(p) { return DB + "/lobbys/" + this.id + (p ? "/" + p : "") + ".json"; }
  /* Mitlesen. Erfüllt sich mit dem ersten Stand (null, wenn es den Raum nicht gibt). Danach verbindet der Browser
     nach einer Unterbrechung selbst neu und bekommt wieder den ganzen Stand. */
  verbinden() {
    return new Promise((ok, nein) => {
      const es = new EventSource(this.url());
      let erst = true;
      const anwenden = (e, patch) => {
        let m;
        try { m = JSON.parse(e.data); } catch (f) { return; }
        if (!m) return;
        this.daten = patch ? flicken(this.daten, m.path, m.data) : setzen(this.daten, m.path, m.data);
        if (erst) { erst = false; ok(this.daten); }
        this.hoerer.forEach(h => h(this.daten));
      };
      es.addEventListener("put", e => anwenden(e, false));
      es.addEventListener("patch", e => anwenden(e, true));
      es.onerror = () => { if (erst) { erst = false; es.close(); nein(new Error("keine Verbindung")); } };
      this.es = es;
    });
  }
  async senden(methode, p, wert) {
    const r = await fetch(this.url(p), {method: methode, headers: {"Content-Type": "application/json"}, body: JSON.stringify(wert)});
    if (!r.ok) throw new Error("HTTP " + r.status);
  }
  schreiben(p, wert) { return this.senden("PUT", p, wert); }
  loeschen(p) { return fetch(this.url(p), {method: "DELETE", keepalive: true}).catch(() => {}); }
  ergaenzen(p, wert) { return this.senden("PATCH", p, wert); }
  /* Serverzeit unter p/feld eintragen. Die Antwort enthält den eingetragenen Zeitstempel; daraus folgt, wie weit die eigene Uhr
     von der Serveruhr abweicht (Mitte der Laufzeit als Zeitpunkt des Eintrags). Liefert {t, abstand, dauer} oder null. */
  async zeitstempel(p, feld) {
    const t0 = Date.now(), r = await fetch(this.url(p), {method: "PATCH", headers: {"Content-Type": "application/json"}, body: JSON.stringify({[feld]: {".sv": "timestamp"}})});
    if (!r.ok) throw new Error("HTTP " + r.status);
    const t1 = Date.now(), d = await r.json().catch(() => null), t = d && d[feld];
    return typeof t === "number" ? {t, abstand: t - (t0 + t1) / 2, dauer: t1 - t0} : null;
  }
  bei(h) { this.hoerer.push(h); }
  schliessen() { if (this.es) this.es.close(); this.es = null; this.hoerer = []; }
}

/* Rangliste unter rangliste/ (Wunsch Dennis 20.12.2026 06:39):
     namen/<name klein>: Kennung            ein Name gehört genau einem Spieler; wer umbenennt, gibt den alten frei (Dennis 2a)
     spieler/<kennung>: {name, seit}        Kennung: 12 Zeichen, im Browser gemerkt
     geheim/<kennung>: 16 Zeichen           nicht lesbar; nur wer es kennt, kann unter der Kennung schreiben (Dennis 3a)
     beweis/<kennung>: {g, t}               wird bei jedem Schreiben mitgeschickt; die Regeln prüfen g gegen geheim und t gegen die Serverzeit
     allzeit/<liste>/<kennung>: {n, p, r, t, z}   bester Lauf; die Regeln lassen nur Verbesserungen zu
     tag/<JJJJ-MM-TT>/<kennung>: {n, p, r, t}     Tagesrunde, nur ein Eintrag je Name und Tag
   Gelesen werden höchstens die besten 100 einer Liste. Der Übertragungscode ist Kennung und Geheimnis zusammen. */
async function jsonHolen(pfad, frage) {
  const r = await fetch(DB + "/" + pfad + ".json" + (frage || ""), {cache: "no-store"});
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
async function jsonSenden(methode, pfad, wert) {
  const r = await fetch(DB + "/" + pfad + ".json", {method: methode, headers: {"Content-Type": "application/json"}, body: JSON.stringify(wert)});
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
function neuesGeheim() { return (neueId() + neueId()).slice(0, 16); }
const BESTE = '?orderBy="p"&limitToLast=100', SV = {".sv": "timestamp"};
const mitBeweis = (ich, werte) => jsonSenden("PATCH", "rangliste", Object.assign({["beweis/" + ich.k]: {g: ich.g, t: SV}}, werte));
const Rangliste = {
  nameBelegt: name => jsonHolen("rangliste/namen/" + encodeURIComponent(name.toLowerCase())),
  spieler: k => jsonHolen("rangliste/spieler/" + k),
  alleSpieler: () => jsonHolen("rangliste/spieler"),
  anmelden: (ich, name) => mitBeweis(ich, {["geheim/" + ich.k]: ich.g, ["namen/" + name.toLowerCase()]: ich.k, ["spieler/" + ich.k]: {name, seit: SV}}),
  geheimNachtragen: ich => mitBeweis(ich, {["geheim/" + ich.k]: ich.g}),
  pruefen: ich => mitBeweis(ich, {}),
  umbenennen: (ich, alt, neu, seit) => {
    const w = {["spieler/" + ich.k]: {name: neu, seit}};
    if (alt.toLowerCase() !== neu.toLowerCase()) { w["namen/" + alt.toLowerCase()] = null; w["namen/" + neu.toLowerCase()] = ich.k; }
    return mitBeweis(ich, w);
  },
  bestenliste: liste => jsonHolen("rangliste/allzeit/" + liste, BESTE),
  tag: datum => jsonHolen("rangliste/tag/" + datum, BESTE),
  eigener: (liste, kennung) => jsonHolen("rangliste/allzeit/" + liste + "/" + kennung),
  eintragen: (liste, ich, e) => mitBeweis(ich, {["allzeit/" + liste + "/" + ich.k]: Object.assign({}, e, {t: SV})}),
  tagEintragen: (datum, ich, e) => mitBeweis(ich, {["tag/" + datum + "/" + ich.k]: Object.assign({}, e, {t: SV})})
};

/* Kurzer Blick auf einen Lobbyraum, ohne ihn ganz zu laden (shallow liefert nur die obersten Schlüssel): ob es ihn gibt,
   ob er läuft oder vorbei ist und wie viele Spieler drin sind. */
const VERLASSEN = 20 * 60000;
async function raumPruefen(id) {
  const k = await jsonHolen("lobbys/" + encodeURIComponent(id), "?shallow=true");
  if (!k || !k.v || !k.spieler) return {weg: true};                 // shallow liefert für jeden Schlüssel nur true, nie den Wert
  if (k.ende || k.runde) return {vorbei: !!k.ende, laeuft: !k.ende};
  const sp = await jsonHolen("lobbys/" + encodeURIComponent(id) + "/spieler", "") || {};   // höchstens 20 kleine Einträge
  const zuletzt = Math.max(0, ...Object.values(sp).map(x => (x && x.seen) || 0));
  if (Date.now() - zuletzt > VERLASSEN) return {weg: true};          // seit 20 Minuten meldet sich niemand: die Lobby gilt als aufgegeben
  return {offen: true, spieler: Object.keys(sp).length};
}
/* Aushang der öffentlichen Lobbys (Dennis 20.12.2026 19:06, 1a; ab Werk öffentlich, 19:07): je Raum ein kleiner Eintrag
   offen/<raum>: {n: Gastgeber, s: Spielerzahl, z, g, a, k: Settings, t: Serverzeit}. Die Leitung des Raums pflegt ihn und
   frischt t alle 20 Sekunden auf; wer länger als zwei Minuten schweigt, gilt als weg. Gelesen werden höchstens 30 Einträge. */
const Aushang = {
  setzen: (id, e) => jsonSenden("PUT", "offen/" + encodeURIComponent(id), Object.assign({}, e, {t: SV})),
  entfernen: id => jsonSenden("DELETE", "offen/" + encodeURIComponent(id)),
  liste: async () => {
    const d = await jsonHolen("offen", '?orderBy="t"&limitToLast=30') || {};
    const jetzt = Date.now();
    return Object.keys(d).map(id => Object.assign({id}, d[id])).filter(e => e && typeof e.t === "number" && jetzt - e.t < 120000 && e.s < 20).sort((x, y) => y.t - x.t);
  }
};
const api = {setzeDb, verfuegbar, neueId, neueKennung, neuesGeheim, setzen, flicken, Raum, Rangliste, raumPruefen, Aushang, VERLASSEN};
if (typeof module !== "undefined" && module.exports) module.exports = api;
else root.StaemmeguessrLive = api;
})(typeof window !== "undefined" ? window : globalThis);
