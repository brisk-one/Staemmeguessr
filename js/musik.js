/* =====================================================================================================================
   Stämmeguessr: Hintergrundmusik (Dennis 21.12.2026 20:09, 1a 2a 3a: eigene Musik, im Browser erzeugt, vier Stimmungen
   zu je drei Varianten). Keine Klangdateien, keine fremden Melodien: Alles entsteht hier aus Rechnung.

   Klangerzeuger
     Saiten (Laute, Harfe, Hackbrett)   Karplus und Strong mit Bruchteil-Verzögerung, Zupfstelle, doppelten Chören,
                                        Korpusresonanzen und Anschlaggeräusch; einmal je Ton berechnet, dann aus dem Speicher
     Flöten (Blockflöte, Gemshorn, Pfeife)  eigene Wellenform mit Atemrauschen, Zungenstoß, Ansatz, Vibrato, gebundenen Phrasen
     Chor                                Stimmen aus Stimmlippen-Wellenform, je Sänger eigene Verstimmung, Vibrato und Zittern,
                                        Vokale über Formanten, Hauch; Bordun-Ison, Choral, Organum und Chorflächen
     Drehleier                          gestrichene Saite mit Kurbelschwankung, Kolophonium-Rauschen, Korpus
     Rahmentrommel, Tabor               Membranmoden mit Tonhöhenfall, Fellgeräusch, Schnarrsaite
     Glocken                            Teiltöne einer Kirchenglocke als Paare mit Schwebung, Handglocken
     Feuer                              Glut, Zischen und Knistern als Rauschen
   Raum: Hall über eine selbst erzeugte Impulsantwort je Stück (Stube, Burghof, Lichtung, Kirche).

   Die Stücke stehen als Daten in STUECKE (Teile, Melodien, Akkorde, Muster, Besetzung). Der Kapellmeister spielt jedes
   Stück nie zweimal gleich: Reihenfolge der Teile, Besetzung je Durchgang, Verzierungen, Tempo, Anschlag und Zeitgefühl
   wechseln, Form, Motive und Harmonien bleiben. Ein Eintrag lässt sich entfernen, ohne dass sonst etwas zu ändern ist.
   ===================================================================================================================== */
(function (root) {
"use strict";
const SKRIPT = typeof document !== "undefined" && document.currentScript ? document.currentScript.src : null;   // dieselbe Datei dient als Worker

/* ---------- Kleinkram: Zufall mit Startwert, Tonhöhen, Leitern ---------- */
function zufall(saat) {
  let a = saat >>> 0;
  const z = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  z.zw = (u, o) => u + (o - u) * z();
  z.ganz = (u, o) => Math.floor(u + (o - u + 1) * z());
  z.wahl = l => l[Math.floor(z() * l.length)];
  z.gauss = () => (z() + z() + z() + z() - 2) * 1.7320508;
  z.ja = p => z() < p;
  return z;
}
const klemm = (x, u, o) => x < u ? u : x > o ? o : x;
const TONNAMEN = {c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11};
function tonhoehe(s) {
  const m = /^([a-g])(#|b)?(\d)$/.exec(s);
  if (!m) throw new Error("Ton " + s);
  return 12 * (+m[3] + 1) + TONNAMEN[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const LEITERN = {ionisch: [0, 2, 4, 5, 7, 9, 11], dorisch: [0, 2, 3, 5, 7, 9, 10], phrygisch: [0, 1, 3, 5, 7, 8, 10],
                 lydisch: [0, 2, 4, 6, 7, 9, 11], mixolydisch: [0, 2, 4, 5, 7, 9, 10], aeolisch: [0, 2, 3, 5, 7, 8, 10]};
function leiterBauen(modus) {
  const [g, art] = modus.split(" "), grund = TONNAMEN[g[0]] + (g[1] === "#" ? 1 : g[1] === "b" ? -1 : 0);
  const pcs = LEITERN[art].map(s => (s + grund) % 12), toene = [];
  for (let m = 12; m < 120; m++) if (pcs.includes(m % 12)) toene.push(m);
  return {grund, pcs, toene};
}
/* k Leiterstufen von m aus; liegt m außerhalb der Leiter, zählt der nächsttiefere Leiterton. */
function schritt(L, m, k) {
  let i = 0;
  while (i < L.toene.length - 1 && L.toene[i + 1] <= m) i++;
  return L.toene[klemm(i + k, 0, L.toene.length - 1)];
}
function stufenAbstand(L, a, b) {
  const ia = L.toene.findIndex(t => t >= a), ib = L.toene.findIndex(t => t >= b);
  return ib - ia;
}
const AKKORDTYP = {"": [0, 4, 7], m: [0, 3, 7], "5": [0, 7], o: [0, 3, 6]};
function akkord(s) {
  const m = /^([A-G])(#|b)?(m|5|o)?$/.exec(s);
  if (!m) throw new Error("Akkord " + s);
  const grund = (TONNAMEN[m[1].toLowerCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12;
  return {grund, int: AKKORDTYP[m[3] || ""], pcs: AKKORDTYP[m[3] || ""].map(i => (i + grund) % 12)};
}

/* Notenzeile: „d4:2 e4:1 _f4 -:2 a4:3'“. Zahl = Dauer in Einheiten des Stücks (gilt weiter, bis eine neue kommt),
   „-“ Pause, „_“ gebunden (Flöte ohne Zungenstoß, Chor auf derselben Silbe), „'“ Atem nach der Note, „|“ nur zur Lesbarkeit. */
const NOTEN_SPEICHER = new Map();
function notenLesen(s, einheit) {
  const k = s + "@" + einheit;
  if (NOTEN_SPEICHER.has(k)) return NOTEN_SPEICHER.get(k);
  const aus = [];
  let q = 0, d = einheit;
  for (const tok of s.trim().split(/\s+/)) {
    if (tok === "|" || !tok) continue;
    const m = /^(_)?(-|[a-g](?:#|b)?\d)(?::([\d.]+))?(')?$/.exec(tok);
    if (!m) throw new Error("Note " + tok);
    if (m[3]) d = parseFloat(m[3]) * einheit;
    aus.push({q, d, m: m[2] === "-" ? null : tonhoehe(m[2]), leg: !!m[1], atem: !!m[4]});
    q += d;
  }
  aus.laenge = q;
  NOTEN_SPEICHER.set(k, aus);
  return aus;
}
/* Akkordzeile: Takte durch „|“ getrennt, je Takt ein oder mehrere Akkorde gleicher Länge, „.“ hält den vorigen. */
function akkordeLesen(s, takt) {
  const aus = [];
  let q = 0, letzter = null;
  for (const t of s.split("|")) {
    const tok = t.trim().split(/\s+/).filter(Boolean), d = takt / tok.length;
    for (const a of tok) {
      if (a !== ".") { letzter = {q, d: 0, akk: akkord(a)}; aus.push(letzter); }
      letzter.d += d; q += d;
    }
  }
  aus.laenge = q;
  return aus;
}

/* ---------- Filter für die Rechnung in Puffern (Kochbuch nach Robert Bristow-Johnson) ---------- */
function bq(typ, f, Q, dB, sr) {
  const w = 2 * Math.PI * Math.min(f, sr * 0.45) / sr, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * Q), A = Math.pow(10, (dB || 0) / 40);
  let b0, b1, b2, a0, a1, a2;
  if (typ === "lp") { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else if (typ === "hp") { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else if (typ === "bp") { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else if (typ === "pk") { b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; }
  else {
    const s = 2 * Math.sqrt(A) * al, v = typ === "hs" ? 1 : -1;
    b0 = A * ((A + 1) + v * (A - 1) * cs + s); b1 = -2 * v * A * ((A - 1) + v * (A + 1) * cs); b2 = A * ((A + 1) + v * (A - 1) * cs - s);
    a0 = (A + 1) - v * (A - 1) * cs + s; a1 = 2 * v * ((A - 1) - v * (A + 1) * cs); a2 = (A + 1) - v * (A - 1) * cs - s;
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
function filtern(x, k, von, bis) {
  const [b0, b1, b2, a1, a2] = k;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = von || 0, n = bis || x.length; i < n; i++) {
    const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
  }
}
function hochpass1(x, f, sr) {          // Gleichanteil weg
  const a = Math.exp(-2 * Math.PI * f / sr);
  let xp = 0, yp = 0;
  for (let i = 0; i < x.length; i++) { const y = a * (yp + x[i] - xp); xp = x[i]; yp = y; x[i] = y; }
}
function blenden(x, an, ab) {            // weiche Ränder, nie ein harter Sprung
  for (let i = 0; i < an && i < x.length; i++) x[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / an);
  for (let i = 0; i < ab && i < x.length; i++) x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / ab);
}

/* ---------- Saiten: Karplus und Strong ----------
   Verzögerungsleitung mit einer Periode Länge, im Kreis eine Mittelung (Helligkeit hell: je größer, desto schneller
   verklingen die Obertöne) und ein Allpass für den Bruchteil der Periode, damit jeder Ton genau stimmt. Die
   Schleifenverstärkung folgt aus der gewünschten Nachklingzeit T60 des Grundtons. */
const SR_SAITE = 32000;
function saite(aus, sr, f0, t60, I, rng, amp, hammer) {
  const P = sr / f0, S = I.hell;
  const N = Math.max(2, Math.floor(P - S - 0.5)), bruch = P - S - N, C = (1 - bruch) / (1 + bruch);
  const w0 = 2 * Math.PI * f0 / sr, H = Math.sqrt((1 - S) * (1 - S) + S * S + 2 * S * (1 - S) * Math.cos(w0));
  const g = Math.min(0.9995, Math.pow(10, -3 / (f0 * t60)) / H);
  const d = new Float32Array(N), pos = Math.max(1, Math.round(I.ort * N));
  if (hammer) {                          // Hackbrett: kurzer Hammerimpuls an der Anschlagstelle, gespiegelt
    const w = Math.max(2, Math.round(hammer * sr / 1000));
    for (let j = -w; j <= w; j++) {
      const h = 0.5 + 0.5 * Math.cos(Math.PI * j / w);
      d[(pos + j + N) % N] += h; d[(N - pos + j + N) % N] -= h * 0.9;
    }
    for (let j = 0; j < N; j++) d[j] += (rng() * 2 - 1) * 0.08;
  } else {                               // Zupfen: Dreieck mit Spitze an der Zupfstelle plus Rauschen, je nach Finger weicher
    const r = new Float32Array(N);
    for (let j = 0; j < N; j++) r[j] = rng() * 2 - 1;
    for (let j = 0; j < N; j++) d[j] = (j < pos ? j / pos : (N - j) / (N - pos)) * 0.8 + (r[j] - r[(j - pos + N) % N]) * 0.35;
    /* weicher Finger: zweimal Tiefpass, je mit einem Vorlauf über die ganze Periode, damit Ende und Anfang der
       Verzögerungsleitung nahtlos aneinanderpassen (sonst entstünde je Periode ein kleiner Sprung, ein Schnarren) */
    const a = I.weich, t = new Float32Array(N);
    for (let k = 0; k < 2; k++) {
      let lp = 0;
      for (let j = 0; j < N; j++) lp = (1 - a) * d[j] + a * lp;
      for (let j = 0; j < N; j++) { lp = (1 - a) * d[j] + a * lp; t[j] = lp; }
      d.set(t);
    }
  }
  let mittel = 0;
  for (let j = 0; j < N; j++) mittel += d[j];
  mittel /= N;
  let spitze = 0;
  for (let j = 0; j < N; j++) { d[j] -= mittel; spitze = Math.max(spitze, Math.abs(d[j])); }
  const sk = amp / (spitze || 1);
  /* Filterzustände so vorbelegen, als liefe die Schleife schon: sonst entstünde am Übergang zur zweiten Periode ein Sprung,
     der als feines Schnarren durch alle Perioden wandert */
  let i = 0, vp = d[N - 1], lpp = (1 - S) * d[N - 1] + S * d[N - 2 >= 0 ? N - 2 : 0], app = lpp;
  for (let k = 0, n = aus.length; k < n; k++) {
    const v = d[i];
    const lp = (1 - S) * v + S * vp; vp = v;
    const ap = C * lp + lpp - C * app; lpp = lp; app = ap;
    d[i] = g * ap;
    aus[k] += sk * v;
    if (++i === N) i = 0;
  }
}
const ZUPF = {
  /* t60: [T bei Bezugston, Bezugston in Hz, Exponent, kleinste, größte Zeit]; chor: Verstimmung der Saiten eines Chors in Cent;
     oktave: unter diesem Ton klingt eine Oktavsaite mit (Lautenbass); koerper: Filter des Korpus [Art, Hz, Q, dB]; anschlag: [Hz, Pegel] */
  laute:     {t60: [2.6, 196, 0.55, 0.75, 3.6], hell: 0.40, ort: 0.15, weich: 0.42, chor: [0, 1.8], oktave: 52,
              koerper: [["hp", 70, 0.7], ["pk", 120, 2.4, 6], ["pk", 255, 3, 3.5], ["pk", 470, 2.5, 2.5], ["pk", 1350, 2, 1.5], ["hs", 3000, 0.7, -7]],
              anschlag: [2800, 0.10], max: 2.6},
  harfe:     {t60: [4.4, 130, 0.5, 1.4, 5.5], hell: 0.30, ort: 0.27, weich: 0.62, chor: [0],
              koerper: [["hp", 55, 0.7], ["pk", 175, 1.8, 4], ["pk", 430, 2, 2], ["hs", 2600, 0.7, -6]],
              anschlag: [1100, 0.03], max: 3.6, ein: 2.4},
  hackbrett: {t60: [5.0, 200, 0.5, 1.8, 5.5], hell: 0.15, ort: 0.125, hammer: 0.9, chor: [-1.6, 0.2, 2.0],
              koerper: [["hp", 90, 0.7], ["pk", 330, 2, 3], ["pk", 950, 2, 2], ["hs", 4800, 0.7, -5]],
              anschlag: [1700, 0.05], max: 3.4},
  psalter:   {t60: [3.6, 300, 0.5, 1.6, 4.5], hell: 0.22, ort: 0.18, weich: 0.5, chor: [0, 2.4],
              koerper: [["hp", 120, 0.7], ["pk", 400, 2, 3], ["pk", 1200, 2, 2], ["hs", 4500, 0.7, -6]],
              anschlag: [2400, 0.05], max: 3.2, ein: 1.2}
};
function zupfRendern(name, m, rr) {
  const I = ZUPF[name], sr = SR_SAITE, rng = zufall(m * 7919 + rr * 104729 + name.length * 31337);
  const f0 = hz(m), [T, fb, ex, tu, to] = I.t60, t60 = klemm(T * Math.pow(fb / f0, ex), tu, to);
  const lang = Math.min(I.max, Math.max(0.5, t60 * 0.8)), x = new Float32Array(Math.ceil(lang * sr));
  I.chor.forEach((c, i) => saite(x, sr, f0 * Math.pow(2, (c + rng.gauss() * 0.4) / 1200), t60 * (i ? rng.zw(0.8, 0.95) : 1), I, rng, [1, 0.7, 0.55][i], I.hammer));
  if (I.oktave && m < I.oktave) saite(x, sr, 2 * f0 * Math.pow(2, rng.gauss() * 0.6 / 1200), t60 * 0.7, I, rng, 0.35, I.hammer);
  for (const [t, f, q, db] of I.koerper) filtern(x, bq(t, f, q, db, sr));
  const na = Math.round(0.006 * sr), [af, ap] = I.anschlag, kl = bq("bp", af, 1.2, 0, sr), r = new Float32Array(na);
  for (let i = 0; i < na; i++) r[i] = (rng() * 2 - 1) * Math.exp(-i / (0.0012 * sr));
  filtern(r, kl);
  hochpass1(x, 25, sr);
  let e = 0; const nm = Math.min(x.length, Math.round(0.2 * sr));
  for (let i = 0; i < nm; i++) e += x[i] * x[i];
  const sk = 0.25 / Math.sqrt(e / nm || 1);
  for (let i = 0; i < x.length; i++) x[i] *= sk;
  for (let i = 0; i < na; i++) x[i] += r[i] * ap * 2;
  blenden(x, Math.round((I.ein || 0.8) / 1000 * sr), Math.round(0.12 * sr));    // Fingerkuppe weicher als Fingernagel oder Hammer
  return {sr, x};
}

/* ---------- Trommeln: Moden einer runden Membran ---------- */
const MEMBRAN = [1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.501, 3.6, 4.06];
const SCHLAEGE = {
  /* f: Grundton, a: Anteil je Mode, tau: Abklingen je Mode (s), fall: Tonhöhenfall, fell: [Rauschen Hz, Pegel, tau], schnarr: Schnarrsaite */
  dum: {f: 74, a: [1, 0.32, 0.2, 0.42, 0.1, 0.07, 0.08, 0.05, 0.16, 0.04], tau: [0.36, 0.2, 0.15, 0.18, 0.1, 0.09, 0.08, 0.07, 0.07, 0.05], fall: 0.05, fell: [450, 0.35, 0.012]},
  tek: {f: 74, a: [0.06, 0.3, 0.5, 0.15, 0.45, 0.42, 0.5, 0.35, 0.2, 0.32], tau: [0.08, 0.07, 0.06, 0.06, 0.05, 0.05, 0.045, 0.04, 0.04, 0.035], fall: 0.02, fell: [2600, 0.5, 0.004]},
  ka:  {f: 74, a: [0.1, 0.25, 0.35, 0.12, 0.3, 0.25, 0.2, 0.15, 0.1, 0.1], tau: [0.07, 0.06, 0.05, 0.05, 0.04, 0.04, 0.035, 0.03, 0.03, 0.03], fall: 0.01, fell: [1500, 0.45, 0.005]},
  tabor: {f: 165, a: [1, 0.4, 0.35, 0.3, 0.2, 0.15, 0.1, 0.08, 0.06, 0.05], tau: [0.16, 0.1, 0.08, 0.08, 0.06, 0.05, 0.05, 0.04, 0.04, 0.03], fall: 0.03, fell: [1800, 0.3, 0.006], schnarr: [4200, 0.16, 0.08]},
  taborrand: {f: 165, a: [0.2, 0.3, 0.4, 0.2, 0.3, 0.3, 0.25, 0.2, 0.15, 0.1], tau: [0.06, 0.05, 0.05, 0.04, 0.04, 0.035, 0.03, 0.03, 0.03, 0.025], fall: 0.01, fell: [3000, 0.35, 0.003], schnarr: [4800, 0.12, 0.05]}
};
function trommelRendern(art, rr) {
  const T = SCHLAEGE[art], sr = SR_SAITE, rng = zufall(art.length * 977 + rr * 7177), lang = 0.7;
  const x = new Float32Array(Math.round(lang * sr)), f1 = T.f * rng.zw(0.98, 1.02);
  for (let k = 0; k < MEMBRAN.length; k++) {
    const a = T.a[k] * rng.zw(0.8, 1.2), tau = T.tau[k] * rng.zw(0.9, 1.1), fk = f1 * MEMBRAN[k];
    if (fk > sr * 0.45) continue;
    let re = Math.cos(rng() * 0.3), im = Math.sin(rng() * 0.3), c = 1, s = 0, h = a;
    const ab = Math.exp(-1 / (tau * sr));
    for (let i = 0; i < x.length; i++) {
      if ((i & 31) === 0) { const w = 2 * Math.PI * fk * (1 + T.fall * Math.exp(-i / sr / 0.045)) / sr; c = Math.cos(w); s = Math.sin(w); }
      const r2 = re * c - im * s; im = re * s + im * c; re = r2;
      x[i] += h * im; h *= ab;
    }
  }
  const [ff, fp, ft] = T.fell, r = new Float32Array(x.length);
  for (let i = 0; i < r.length; i++) r[i] = (rng() * 2 - 1) * Math.exp(-i / (ft * sr));
  filtern(r, bq("bp", ff, 0.9, 0, sr));
  for (let i = 0; i < x.length; i++) x[i] += r[i] * fp * 3;
  if (T.schnarr) {
    const [sf, sp, st] = T.schnarr, s = new Float32Array(x.length);
    for (let i = 0; i < s.length; i++) s[i] = (rng() * 2 - 1) * Math.exp(-i / (st * sr)) * (0.6 + 0.4 * Math.sin(i / sr * 2 * Math.PI * 37));
    filtern(s, bq("bp", sf, 0.8, 0, sr)); filtern(s, bq("hp", 2000, 0.7, 0, sr));
    for (let i = 0; i < x.length; i++) x[i] += s[i] * sp * 3;
  }
  hochpass1(x, 30, sr);
  let sp = 0;
  for (let i = 0; i < x.length; i++) sp = Math.max(sp, Math.abs(x[i]));
  for (let i = 0; i < x.length; i++) x[i] *= 0.7 / (sp || 1);
  blenden(x, Math.round(0.0004 * sr), Math.round(0.08 * sr));
  return {sr, x};
}

/* ---------- Feuer: Glut und Zischen als ruhige Schleife (einmal gerechnet), das Knistern immer neu in leichten Stücken ---------- */
function feuerGlut(sr, sek, rng) {
  const rand = Math.round(0.6 * sr), n = Math.round(sek * sr), L = new Float32Array(n + rand), R = new Float32Array(n + rand);
  let bl = 0, br = 0, hl = 0, hr = 0, mod = 0.5, ziel = 0.5;
  const ab = Math.exp(-2 * Math.PI * 180 / sr), ah = Math.exp(-2 * Math.PI * 5000 / sr);
  for (let i = 0; i < n + rand; i++) {
    if (i % 2048 === 0) ziel = rng.zw(0.25, 1);
    mod += (ziel - mod) * 0.00018;
    const wl = rng() * 2 - 1, wr = rng() * 2 - 1;
    bl = ab * bl + (1 - ab) * wl; br = ab * br + (1 - ab) * wr;
    hl = ah * hl + (1 - ah) * wl; hr = ah * hr + (1 - ah) * wr;
    L[i] = bl * 0.55 * mod + (wl - hl) * 0.0035 * (0.4 + mod);
    R[i] = br * 0.55 * mod + (wr - hr) * 0.0035 * (0.4 + mod);
  }
  for (let i = 0; i < rand; i++) {                   // Schleifennaht: das Ende gleitet gleichleistend in den Anfang
    const g = Math.sin(Math.PI / 2 * i / rand), h = Math.cos(Math.PI / 2 * i / rand);
    L[i] = L[i] * g + L[n + i] * h; R[i] = R[i] * g + R[n + i] * h;
  }
  const l2 = L.subarray(0, n), r2 = R.subarray(0, n);
  hochpass1(l2, 40, sr); hochpass1(r2, 40, sr);
  return [l2, r2];
}
function feuerKnistern(sr, sek, rng) {
  const n = Math.round(sek * sr), L = new Float32Array(n), R = new Float32Array(n);
  let t = rng() * 0.1;
  while (t < sek - 0.06) {
    const knall = rng.ja(0.05), dauer = knall ? rng.zw(0.008, 0.02) : rng.zw(0.0006, 0.004), m = Math.round(dauer * sr);
    const f = knall ? rng.zw(500, 1100) : rng.zw(1400, 6500), amp = knall ? rng.zw(0.25, 0.5) : Math.pow(10, rng.zw(-2.2, -0.6));
    const k = bq("bp", f, knall ? 3 : 1.4, 0, sr), b = new Float32Array(m + 8), pan = rng.zw(0.15, 0.85), i0 = Math.round(t * sr);
    for (let i = 0; i < m; i++) b[i] = (rng() * 2 - 1) * Math.exp(-i / (m * 0.35)) * Math.min(1, i / 4);
    filtern(b, k);
    for (let i = 0; i < b.length && i0 + i < n; i++) { L[i0 + i] += b[i] * amp * (1 - pan) * 2; R[i0 + i] += b[i] * amp * pan * 2; }
    t += rng.ja(0.3) ? rng.zw(0.01, 0.05) : -Math.log(1 - rng()) * 0.16;
  }
  return [L, R];
}

/* ---------- Räume: Impulsantwort mit frühen Reflexionen und einem Nachhall, der mit der Zeit dunkler wird ---------- */
const RAEUME = {
  stube:    {rt: 1.05, vor: 0.006, frueh: [9, 0.004, 0.032, 0.5], hell: [6500, 1400], hp: 140},
  hof:      {rt: 1.8, vor: 0.012, frueh: [7, 0.028, 0.12, 0.42], hell: [9000, 2400], hp: 110},
  lichtung: {rt: 1.3, vor: 0.018, frueh: [3, 0.02, 0.07, 0.2], hell: [7500, 1900], hp: 120},
  kirche:   {rt: 3.3, vor: 0.028, frueh: [11, 0.018, 0.14, 0.35], hell: [6000, 1100], hp: 110, laenge: 1.0}
};
/* Die Rechnung selbst ist von der Wiedergabe getrennt, damit sie auch in einem Worker laufen kann (Flüssigkeit, Dennis 22.12.2026):
   hallDaten liefert die Abtastwerte, hallRendern legt sie in einen Puffer des AudioContext. */
function hallRendern(c, R, rng, kanaele, daten) {
  const d = daten || hallDaten(c.sampleRate, R, rng, kanaele), b = c.createBuffer(kanaele, d[0].length, c.sampleRate);
  d.forEach((x, ch) => b.copyToChannel(x, ch));
  return b;
}
function hallDaten(sr, R, rng, kanaele) {
  const n = Math.ceil((R.rt * (R.laenge || 1.2) + R.vor) * sr), aus = [];
  for (let ch = 0; ch < kanaele; ch++) {
    const x = new Float32Array(n), v0 = Math.round(R.vor * sr), k = 6.91 / R.rt;
    let lp = 0;
    for (let i = v0; i < n; i++) {
      const t = (i - v0) / sr, fc = R.hell[0] * Math.pow(R.hell[1] / R.hell[0], Math.min(1, t / R.rt)), a = Math.exp(-2 * Math.PI * fc / sr);
      lp = (1 - a) * (rng() * 2 - 1) + a * lp;
      x[i] = lp * Math.exp(-k * t) * (1 - Math.exp(-t / 0.014));
    }
    let e = 0;
    for (let i = 0; i < n; i++) e += x[i] * x[i];
    const sk = 1 / Math.sqrt(e || 1);
    for (let i = 0; i < n; i++) x[i] *= sk;
    const [anz, von, bis, pegel] = R.frueh;
    for (let j = 0; j < anz; j++) {
      const i = Math.round((R.vor + rng.zw(von, bis)) * sr), a = pegel * (1 - j / anz * 0.6) * (rng.ja(0.5) ? 1 : -1) * 0.1;
      if (i + 2 < n) { x[i] += a * 0.5; x[i + 1] += a; x[i + 2] += a * 0.5; }
    }
    hochpass1(x, R.hp, sr);
    e = 0;
    for (let i = 0; i < n; i++) e += x[i] * x[i];
    const s2 = 1 / Math.sqrt(e || 1);
    for (let i = 0; i < n; i++) x[i] *= s2;
    blenden(x, 0, Math.round(0.05 * sr));
    aus.push(x);
  }
  return aus;
}
/* Rauschen für Atem, Hauch und Kolophonium: 2,5 Sekunden, je Stück mit eigenem Startwert */
function rauschDaten(sr, saat) {
  const nr = Math.round(2.5 * sr), rd = new Float32Array(nr), rr = zufall(saat + 99);
  for (let i = 0; i < nr; i++) rd[i] = rr() * 2 - 1;
  blenden(rd, 64, 64);
  return rd;
}

/* ---------- Wellenformen für Flöten, Stimmen und Drehleier ---------- */
const WELLEN = {
  floete:   [1, 0.11, 0.17, 0.045, 0.05, 0.016, 0.012, 0.006],
  gemshorn: [1, 0.05, 0.05, 0.012, 0.008, 0.004],
  pfeife:   [1, 0.17, 0.24, 0.085, 0.07, 0.03, 0.022, 0.01],
  stimme:   Array.from({length: 40}, (_, i) => Math.pow(i + 1, -1.2) * (1 + 0.12 * Math.sin(i * 1.7))),
  leier:    Array.from({length: 48}, (_, i) => { const k = i + 1; return (0.55 + 0.45 * Math.abs(Math.sin(Math.PI * k / 7.3))) / k / (1 + Math.pow(k / 14, 2)); })
};
/* Formanten (Mittelwerte gemessener Männerstimmen): Frequenz, Pegel in dB, Bandbreite */
const FORMANTEN = {
  bass: {a: [[600, 1040, 2250, 2450, 2750], [0, -7, -9, -9, -20], [60, 70, 110, 120, 130]],
         e: [[400, 1620, 2400, 2800, 3100], [0, -12, -9, -12, -18], [40, 80, 100, 120, 120]],
         o: [[400, 750, 2400, 2600, 2900], [0, -11, -21, -20, -40], [40, 80, 100, 120, 120]],
         u: [[350, 600, 2400, 2675, 2950], [0, -20, -32, -28, -36], [40, 80, 100, 120, 120]],
         m: [[280, 1000, 2300, 2700, 3000], [0, -26, -36, -40, -46], [60, 100, 120, 120, 120]]},
  tenor: {a: [[650, 1080, 2650, 2900, 3250], [0, -6, -7, -8, -22], [80, 90, 120, 130, 140]],
          e: [[400, 1700, 2600, 3200, 3580], [0, -14, -12, -14, -20], [70, 80, 100, 120, 120]],
          o: [[400, 800, 2600, 2800, 3000], [0, -10, -12, -12, -26], [40, 80, 100, 120, 120]],
          u: [[350, 600, 2700, 2900, 3300], [0, -20, -17, -14, -26], [40, 60, 100, 120, 120]],
          m: [[300, 1100, 2500, 2900, 3200], [0, -26, -34, -38, -44], [60, 100, 120, 120, 120]]}
};
const BLAS = {
  /* an: Einschwingzeit, atem: Rauschanteil, stoss: Zungenstoß (Chiff), vib: [Hz, Cent], lp: Tiefpass, tief: Tiefe des Zungenstoßes */
  floete:   {welle: "floete", an: 0.05, atem: 0.05, atemF: 2.2, atemQ: 0.9, stoss: 3.2, vib: [5.1, 9], lp: 5200, tief: 0.3, laut: 0.26},
  gemshorn: {welle: "gemshorn", an: 0.08, atem: 0.035, atemF: 1.8, atemQ: 0.8, stoss: 2, vib: [4.7, 7], lp: 3000, tief: 0.4, laut: 0.3},
  pfeife:   {welle: "pfeife", an: 0.035, atem: 0.065, atemF: 2.6, atemQ: 1, stoss: 3.6, vib: [5.6, 6], lp: 6500, tief: 0.25, laut: 0.35}
};
const GLOCKEN = {
  /* Teiltöne: [Verhältnis, Pegel, Nachklingzeit T60] */
  turm: {teil: [[0.5, 0.5, 20], [1, 0.42, 13], [1.19, 0.55, 9], [1.5, 0.2, 6.5], [2, 0.7, 5.5], [2.52, 0.2, 3.2], [2.66, 0.26, 2.8], [3.01, 0.24, 2.2], [4.07, 0.12, 1.6], [5.2, 0.06, 1.1]],
         schlag: [1900, 0.18], lp: 2400},
  hand: {teil: [[1, 1, 4.2], [2.01, 0.1, 1.8], [3, 0.42, 2.2], [4.17, 0.09, 1.0], [5.43, 0.07, 0.7], [6.8, 0.04, 0.45]], schlag: [5200, 0.05], lp: 7500}
};

/* Tonhöhe und Verstimmung nur einmal je Block von 128 Abtastwerten (2,7 ms) berechnen: für Vibrato und Gleiten
   unhörbar, halbiert aber die Rechenzeit der Oszillatoren. */
function kRate(...params) { for (const p of params) { try { p.automationRate = "k-rate"; } catch (e) { /* ältere Browser: bleibt a-rate */ } } }

/* ---------- Der Spieler: plant ein Stück in einem AudioContext ----------
   Alles hängt an einer Kette: Spur (Pegel, Panorama, Hallanteil) → trocken und Hall → Summe (Pegelangleich) → Ausgang (Blende). */
const VORLAUF_KOMP = 9;                  // so weit im Voraus werden Teile gesetzt (s)
function Spieler(ctx, ziel, stk, saat, fertig) {                     // fertig: Hall und Rauschen, schon im Worker gerechnet (sonst hier)
  const sp = this, c = ctx;
  sp.ctx = c; sp.stk = stk; sp.rng = zufall(saat); sp.leiter = leiterBauen(stk.modus);
  sp.aus = c.createGain(); sp.aus.gain.value = 0; sp.aus.connect(ziel);
  sp.summe = c.createGain(); sp.summe.gain.value = stk.pegel || 1;
  let kette = sp.summe;
  for (const [t, f, q, db] of (stk.klang || [])) {
    const b = c.createBiquadFilter(); b.type = {lp: "lowpass", hp: "highpass", pk: "peaking", hs: "highshelf", ls: "lowshelf"}[t];
    b.frequency.value = f; b.Q.value = t === "lp" || t === "hp" ? -3 : q; if (db != null) b.gain.value = db;
    kette.connect(b); kette = b;
  }
  kette.connect(sp.aus);
  sp.trocken = c.createGain(); sp.trocken.connect(sp.summe);
  /* Hall einkanalig falten (halbe Rechenzeit) und danach breit machen: links direkt, rechts 17 ms später und etwas dunkler */
  const teiler = c.createChannelSplitter(2), misch = c.createChannelMerger(2), versatz = c.createDelay(0.05), dunkel = c.createBiquadFilter();
  sp.hall = c.createGain(); sp.hall.channelCount = 1; sp.hall.channelCountMode = "explicit";
  if (fertig && fertig.hall) {
    /* Flüssigkeit (Dennis 22.12.2026): Einen langen Hall in einen Faltungsknoten zu laden, kostet den Hauptthread am Stück (der Browser
       zerlegt ihn dort in Spektren, bis zu 25 ms). Deshalb in Stücken von je einer halben Sekunde, jedes um seinen Platz verzögert und
       alle summiert: rechnerisch dieselbe Faltung. Die Stücke werden einzeln geladen (hallLaden), je Aufgabe eines. */
    const ir = fertig.hall[0], L = Math.round(0.5 * c.sampleRate), summe = c.createGain();
    summe.channelCount = 1; summe.channelCountMode = "explicit";
    sp.hallStuecke = [];
    for (let a = 0, k = 0; a < ir.length; a += L, k++) {
      const f = c.createConvolver();
      f.normalize = false;
      let ein = sp.hall;
      if (k) { const v = c.createDelay(k * 0.5 + 0.01); v.delayTime.value = k * 0.5; sp.hall.connect(v); ein = v; }
      ein.connect(f); f.connect(summe);
      sp.hallStuecke.push([f, ir.subarray(a, Math.min(ir.length, a + L))]);
    }
    summe.connect(teiler);
  } else {
    const faltung = c.createConvolver();
    faltung.normalize = false; faltung.buffer = hallRendern(c, RAEUME[stk.raum], zufall(saat ^ 0x5eed), 1);
    sp.hall.connect(faltung); faltung.connect(teiler);
  }
  versatz.delayTime.value = 0.017; dunkel.type = "lowpass"; dunkel.frequency.value = 7000; dunkel.Q.value = -3;
  teiler.connect(misch, 0, 0); teiler.connect(versatz, 0); versatz.connect(dunkel); dunkel.connect(misch, 0, 1);
  const nachHall = c.createGain(); nachHall.gain.value = 1.7;      // gleiche Hallenergie wie zuvor mit zwei Kanälen
  misch.connect(nachHall); nachHall.connect(sp.summe);
  sp.spuren = {};
  for (const [name, S] of Object.entries(stk.spuren)) {
    const ein = c.createGain(), pan = c.createStereoPanner(), send = c.createGain();
    ein.gain.value = S.laut == null ? 1 : S.laut; pan.pan.value = S.pan || 0; send.gain.value = S.hall == null ? 0.25 : S.hall;
    ein.connect(pan); pan.connect(sp.trocken); pan.connect(send); send.connect(sp.hall);
    sp.spuren[name] = {name, S, ein};
  }
  sp.puffer = new Map(); sp.bestellt = new Map(); sp.wellen = {}; sp.knoten = new Set();
  const rd = (fertig && fertig.rauschen) || rauschDaten(c.sampleRate, saat), rb = c.createBuffer(1, rd.length, c.sampleRate);
  rb.copyToChannel(rd, 0); sp.rauschen = rb;
  sp.schlange = []; sp.plan = []; sp.dauer = {}; sp.drift = 0; sp.zyklus = 0; sp.wdh = {};
  sp.zeit = null; sp.feuerBis = null; sp.ende = Infinity;
}
/* Die Hallstücke laden: sofort alle (Prüfung ohne Lautsprecher) oder je Aufgabe eines; das Promise ist erfüllt, wenn alle geladen sind. */
Spieler.prototype.hallLaden = function (sofort) {
  const sp = this, liste = (sp.hallStuecke || []).slice(), c = sp.ctx;
  const eins = () => { const [f, x] = liste.shift(), b = c.createBuffer(1, x.length, c.sampleRate); b.copyToChannel(x, 0); f.buffer = b; };
  if (sofort) { while (liste.length) eins(); return Promise.resolve(); }
  return new Promise(fertig => {
    const weiter = () => { if (sp.abgebaut) { fertig(); return; } if (liste.length) eins(); if (liste.length) setTimeout(weiter, 0); else fertig(); };
    weiter();
  });
};
Spieler.prototype.starten = function (t, blende) {
  this.zeit = t + 0.15; this.feuerBis = t;
  this.aus.gain.setValueAtTime(0, t); this.aus.gain.linearRampToValueAtTime(1, t + (blende || 0.01));
};
Spieler.prototype.beenden = function (t, blende) {
  const g = this.aus.gain;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + blende);
  this.ende = t + blende;
};
Spieler.prototype.abbauen = function () {          // nach dem Ausblenden: alle Knoten lösen
  this.abgebaut = true;
  for (const k of this.knoten) { try { if (k.stop) k.stop(); } catch (e) { /* schon gestoppt */ } try { k.disconnect(); } catch (e) { /* schon gelöst */ } }
  this.knoten.clear(); this.schlange = []; this.puffer.clear();
  try { this.aus.disconnect(); } catch (e) { /* schon gelöst */ }
};
Spieler.prototype.merk = function (q, bis) {        // Quelle merken und nach dem Ende freigeben
  const sp = this, alle = Array.prototype.slice.call(arguments, 2);
  sp.knoten.add(q);
  q.onended = () => { sp.knoten.delete(q); for (const k of alle) { try { k.disconnect(); } catch (e) { /* schon gelöst */ } } try { q.disconnect(); } catch (e) { /* schon gelöst */ } };
  q.stop(bis);
};
Spieler.prototype.welle = function (name) {
  if (!this.wellen[name]) {
    const a = WELLEN[name], re = new Float32Array(a.length + 1), im = new Float32Array(a.length + 1);
    for (let k = 0; k < a.length; k++) im[k + 1] = a[k];
    this.wellen[name] = this.ctx.createPeriodicWave(re, im);
  }
  return this.wellen[name];
};
Spieler.prototype.holePuffer = function (instr, m, rr) {
  const k = instr + ":" + m + ":" + rr;
  let b = this.puffer.get(k);
  if (!b) {
    const r = ZUPF[instr] ? zupfRendern(instr, m, rr) : trommelRendern(m, rr);
    b = this.ctx.createBuffer(1, r.x.length, r.sr); b.copyToChannel(r.x, 0);
    this.puffer.set(k, b);
  }
  return b;
};
/* Ein Ereignis aus der Warteschlange erklingen lassen */
Spieler.prototype.spielen = function (e) {
  const sp = this, c = sp.ctx, spur = sp.spuren[e.spur];
  if (!spur) return;
  if (e.t < c.currentTime) e.t = c.currentTime;
  if (e.typ === "z") {                               // Saite oder Trommel aus dem Speicher
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = sp.holePuffer(spur.S.instr, e.m, e.rr || 0);
    if (e.cent) src.detune.value = e.cent;
    g.gain.value = e.v;
    let bis = e.t + src.buffer.duration;
    if (e.aus && e.aus < bis) { g.gain.setValueAtTime(e.v, e.aus); g.gain.setTargetAtTime(0, e.aus, e.tau || 0.07); bis = Math.min(bis, e.aus + 6 * (e.tau || 0.07)); }
    src.connect(g); g.connect(spur.ein); src.start(e.t); sp.merk(src, bis, g);
  } else if (e.typ === "p") {
    const I = spur.S.instr;
    if (BLAS[I]) sp.blasPhrase(spur, e.noten, BLAS[I]);
    else sp.chorPhrase(spur, e.linien || [e.noten], e.stimmen || spur.S.stimmen || 6, e.register || spur.S.register || "bass", e.vokale);
  } else if (e.typ === "g") sp.glocke(spur, e.t, e.m, e.v, spur.S.instr === "handglocke" ? "hand" : "turm");
  else if (e.typ === "f") {
    const sr = 24000, src = c.createBufferSource(), [L, R] = e.glut ? feuerGlut(sr, 7, sp.rng) : feuerKnistern(sr, e.d, sp.rng), b = c.createBuffer(2, L.length, sr);
    b.copyToChannel(L, 0); b.copyToChannel(R, 1); src.buffer = b; src.connect(spur.ein);
    if (e.glut) {                                    // Glut läuft als Schleife, sanft eingeblendet, bis das Stück endet
      const g = c.createGain(); g.gain.setValueAtTime(0, e.t); g.gain.linearRampToValueAtTime(1, e.t + 2);
      src.loop = true; src.disconnect(); src.connect(g); g.connect(spur.ein); src.start(e.t); sp.knoten.add(src);
    } else { src.start(e.t); sp.merk(src, e.t + e.d); }
  } else if (e.typ === "b") sp.bordunAn(spur, e);
  else if (e.typ === "be") sp.bordunAus(spur, e.t, e.blende);
};

/* Flöte: eine Phrase ist ein durchgehender Luftstrom, Töne mit Zungenstoß oder gebunden, Atemrauschen läuft mit. */
Spieler.prototype.blasPhrase = function (spur, noten, I) {
  const sp = this, c = sp.ctx, rng = sp.rng, t0 = noten[0].t, letzte = noten[noten.length - 1], ende = letzte.t + letzte.d;
  const osc = c.createOscillator(), amp = c.createGain(), lp = c.createBiquadFilter();
  osc.setPeriodicWave(sp.welle(I.welle)); amp.gain.value = 0; kRate(osc.frequency, osc.detune);
  lp.type = "lowpass"; lp.frequency.value = I.lp; lp.Q.value = -3;
  osc.connect(amp); amp.connect(lp); lp.connect(spur.ein);
  const lfo = c.createOscillator(), tiefe = c.createGain(), lfo2 = c.createOscillator(), tiefe2 = c.createGain();
  lfo.frequency.value = I.vib[0] * rng.zw(0.92, 1.08); tiefe.gain.value = 0; lfo.connect(tiefe); tiefe.connect(osc.detune);
  lfo2.frequency.value = rng.zw(0.17, 0.33); tiefe2.gain.value = rng.zw(2, 4); lfo2.connect(tiefe2); tiefe2.connect(osc.detune);
  const rs = c.createBufferSource(), bp = c.createBiquadFilter(), ra = c.createGain();
  rs.buffer = sp.rauschen; rs.loop = true; bp.type = "bandpass"; bp.Q.value = I.atemQ; ra.gain.value = 0;
  rs.connect(bp); bp.connect(ra); ra.connect(lp);
  let fVor = 0;
  noten.forEach((n, i) => {
    const f = hz(n.m), t = n.t, v = n.v * I.laut, gebunden = i > 0 && n.leg;
    if (i === 0) osc.frequency.setValueAtTime(f, t - 0.03);
    else if (gebunden) { osc.frequency.setValueAtTime(fVor, t - 0.016); osc.frequency.exponentialRampToValueAtTime(f, t + 0.01); }
    else { osc.frequency.setValueAtTime(fVor, t - 0.016); osc.frequency.exponentialRampToValueAtTime(f, t - 0.004); }   // auch gestoßen nie ein Sprung
    bp.frequency.setValueAtTime(Math.min(f * I.atemF, 7000), t);
    if (i === 0) { amp.gain.setValueAtTime(0, t - 0.03); amp.gain.setTargetAtTime(v, t - 0.01, I.an / 3); }
    else if (!gebunden) { amp.gain.setTargetAtTime(v * I.tief, t - 0.028, 0.007); amp.gain.setTargetAtTime(v, t, I.an / 3.5); }
    else amp.gain.setTargetAtTime(v, t, 0.03);
    if (n.d > 0.7) amp.gain.setTargetAtTime(v * rng.zw(0.84, 1.02), t + n.d * 0.55, n.d * 0.25);
    if (!gebunden) { osc.detune.setValueAtTime(-16 * rng.zw(0.6, 1.2), t - 0.004); osc.detune.setTargetAtTime(0, t, 0.028); }
    tiefe.gain.setValueAtTime(0, t);
    if (n.d > 0.6) { tiefe.gain.setTargetAtTime(I.vib[1] * rng.zw(0.6, 1.25), t + 0.3, 0.18); tiefe.gain.setTargetAtTime(0, t + n.d - 0.06, 0.04); }
    const a = v * I.atem;
    if (i === 0) ra.gain.setValueAtTime(0, t - 0.03);
    ra.gain.setTargetAtTime(a * (gebunden ? 1.3 : I.stoss), t - 0.006, 0.004); ra.gain.setTargetAtTime(a, t + 0.025, 0.03);
    fVor = f;
  });
  amp.gain.setTargetAtTime(0, ende - 0.03, 0.04); ra.gain.setTargetAtTime(0, ende - 0.05, 0.035);
  const st = t0 - 0.05, bis = ende + 0.35;
  osc.start(st); lfo.start(st); lfo2.start(st); rs.start(st, rng() * 2);
  sp.merk(osc, bis, amp, lp); sp.merk(lfo, bis, tiefe); sp.merk(lfo2, bis, tiefe2); sp.merk(rs, bis, bp, ra);
};

/* Formantbank: fünf feste Bandpässe für einen Vokal, dazu ein Tiefpass für Brust und Grundton und ein steiler Tiefpass
   oben (die Stimme fällt über dem fünften Formanten steil ab). Feste Filter kosten kaum Rechenzeit; Vokalwechsel
   entstehen durch Überblenden zwischen Banken. */
Spieler.prototype.formanten = function (register, vokal, skal, ziel) {
  const c = this.ctx, ein = c.createGain(), aus = c.createGain(), alle = [ein, aus];
  const [F, A, B] = FORMANTEN[register][vokal];
  for (let i = 0; i < 4; i++) {                      // der fünfte Formant liegt 20 bis 46 dB tiefer: entbehrlich
    const f = c.createBiquadFilter(), v = c.createGain(); f.type = "bandpass";
    f.frequency.value = F[i] * skal; f.Q.value = F[i] * skal / B[i]; v.gain.value = Math.pow(10, A[i] / 20) * 1.6;
    ein.connect(f); f.connect(v); v.connect(aus); alle.push(f, v);
  }
  const tp = c.createBiquadFilter(), tg = c.createGain(); tp.type = "lowpass"; tp.frequency.value = 330; tp.Q.value = -3; tg.gain.value = 0.3;
  ein.connect(tp); tp.connect(tg); tg.connect(aus); alle.push(tp, tg);
  aus.connect(ziel);
  return {ein, alle};
};
/* Zwei Tiefpässe hintereinander: die Stimme fällt über dem fünften Formanten steil ab */
Spieler.prototype.stimmFilter = function (ziel, skal, alle) {
  const c = this.ctx, a = c.createBiquadFilter(), b = c.createBiquadFilter();
  for (const l of [a, b]) { l.type = "lowpass"; l.frequency.value = 3600 * skal; l.Q.value = -3; }
  a.connect(b); b.connect(ziel); alle.push(a, b);
  return a;
};
/* Chor: n Sänger je Linie, jeder mit eigener Verstimmung, eigenem Vibrato, Zittern und Einsatz; Vokalwechsel je Silbe. */
Spieler.prototype.chorPhrase = function (spur, linien, n, register, vokale) {
  const sp = this, c = sp.ctx, rng = sp.rng, noten = linien[0];
  const t0 = Math.min(...linien.map(l => l[0].t)), ende = Math.max(...linien.map(l => l[l.length - 1].t + l[l.length - 1].d)), bis = ende + 0.6;
  vokale = (vokale || "aoea").slice(0, 2);          // höchstens zwei Vokale je Phrase: so bleiben es wenige Filter
  const silben = [];
  noten.forEach((nt, i) => { if (i === 0 || !nt.leg) silben.push({t: nt.t, v: vokale[silben.length % vokale.length]}); });
  const vok = [...new Set(silben.map(x => x.v))], alle = [];
  const gruppen = [[-0.35, rng.zw(0.96, 0.985)], [0.35, rng.zw(1.015, 1.04)]].map(([pan, skal]) => {
    const ein = c.createGain(), p = c.createStereoPanner(), w = {}, zit = c.createOscillator(), zt = c.createGain();
    p.pan.value = pan; p.connect(spur.ein); alle.push(ein, p, zt);
    zit.frequency.value = rng.zw(0.13, 0.35); zt.gain.value = rng.zw(3, 6); zit.connect(zt);   // gemeinsames langsames Schwanken der Gruppe
    const filt = sp.stimmFilter(p, skal, alle);
    for (const v of vok) {
      const g = c.createGain(), b = sp.formanten(register, v, skal, filt);
      g.gain.value = 0; ein.connect(g); g.connect(b.ein); alle.push(g, ...b.alle); w[v] = g;
    }
    return {ein, w, zit, zt};
  });
  silben.forEach((s, i) => {
    for (const gr of gruppen) {
      if (i === 0) gr.w[s.v].gain.setValueAtTime(1, s.t - 0.1);
      else if (s.v !== silben[i - 1].v) { gr.w[silben[i - 1].v].gain.setTargetAtTime(0, s.t - 0.05, 0.03); gr.w[s.v].gain.setTargetAtTime(1, s.t - 0.05, 0.03); }
    }
  });
  const hauch = c.createBufferSource(), hg = c.createGain();
  hauch.buffer = sp.rauschen; hauch.loop = true; hg.gain.value = 0;
  hauch.connect(hg); hg.connect(gruppen[0].ein); hg.connect(gruppen[1].ein);
  const saenger = [];
  linien.forEach(l => { for (let s = 0; s < n; s++) saenger.push(l); });
  saenger.forEach((noten, s) => {
    const osc = c.createOscillator(), amp = c.createGain(), vib = c.createOscillator(), vt = c.createGain(), gr = gruppen[s % 2];
    osc.setPeriodicWave(sp.welle("stimme")); amp.gain.value = 0; kRate(osc.frequency, osc.detune);
    osc.detune.value = rng.gauss() * 7;
    vib.frequency.value = rng.zw(4.6, 5.8); vt.gain.value = 0; vib.connect(vt); vt.connect(osc.detune); gr.zt.connect(osc.detune);
    osc.connect(amp); amp.connect(gr.ein);
    const versatz = rng.zw(0, 0.06), lautS = rng.zw(0.75, 1.1) / Math.sqrt(n);
    noten.forEach((nt, i) => {
      const f = hz(nt.m), t = nt.t + (i === 0 ? versatz : rng.zw(-0.02, 0.03));
      if (i === 0) osc.frequency.setValueAtTime(f * Math.pow(2, -rng.zw(10, 30) / 1200), t - 0.02);
      osc.frequency.setTargetAtTime(f, i === 0 ? t : t - 0.035, i === 0 ? 0.06 : 0.028);
      const v = nt.v * lautS;
      if (i === 0) { amp.gain.setValueAtTime(0, t - 0.02); amp.gain.setTargetAtTime(v, t, 0.07); }
      else if (!nt.leg) { amp.gain.setTargetAtTime(v * 0.55, t - 0.05, 0.02); amp.gain.setTargetAtTime(v, t + 0.01, 0.05); }
      else amp.gain.setTargetAtTime(v, t, 0.06);
      vt.gain.setTargetAtTime(nt.d > 0.8 ? rng.zw(6, 14) : 3, t + Math.min(0.35, nt.d * 0.5), 0.25);
    });
    const eigEnde = noten[noten.length - 1].t + noten[noten.length - 1].d;
    amp.gain.setTargetAtTime(0, eigEnde - 0.05 + rng.zw(0, 0.08), 0.09);
    const st = Math.max(0, noten[0].t - 0.05);
    osc.start(st); vib.start(st);
    sp.merk(osc, bis, amp); sp.merk(vib, bis, vt);
  });
  for (const gr of gruppen) { gr.zit.start(Math.max(0, t0 - 0.05)); sp.merk(gr.zit, bis); }
  hg.gain.setValueAtTime(0, t0); hg.gain.setTargetAtTime(0.012, t0, 0.1); hg.gain.setTargetAtTime(0, ende - 0.05, 0.08);
  hauch.start(Math.max(0, t0 - 0.05), rng() * 2); sp.merk(hauch, bis + 0.3, hg, ...alle);
};
/* Bordun: Drehleier (gestrichene Saiten über Kurbelrad) oder Chor-Ison; läuft über Teile hinweg, bis sich die Töne ändern. */
Spieler.prototype.bordunAn = function (spur, e) {
  const sp = this, c = sp.ctx, rng = sp.rng, t = e.t, I = spur.S.instr, env = c.createGain(), alle = [env];
  if (sp.dauer[spur.name]) sp.bordunAus(spur, t + (e.an || 0.6), 1.4);   // neue Töne: der alte Bordun blendet über, statt weiterzuklingen
  env.gain.value = 0; env.connect(spur.ein);
  const quellen = [];
  if (I === "leier") {
    const am = c.createGain(), kurbel = c.createOscillator(), kt = c.createGain(), lp = c.createBiquadFilter();
    am.gain.value = 1; kRate(am.gain); kurbel.frequency.value = rng.zw(0.9, 1.25); kt.gain.value = 0.07; kurbel.connect(kt); kt.connect(am.gain);
    lp.type = "lowpass"; lp.frequency.value = 3400; lp.Q.value = -3;
    let kette = am;
    for (const [f, q, db] of [[290, 2.5, 5], [560, 3, 2.5], [1150, 2.5, 3], [2400, 2, -3]]) {
      const b = c.createBiquadFilter(); b.type = "peaking"; b.frequency.value = f; b.Q.value = q; b.gain.value = db; kette.connect(b); kette = b; alle.push(b);
    }
    kette.connect(lp); lp.connect(env); alle.push(am, kt, lp);
    e.toene.forEach((m, i) => {
      const o = c.createOscillator(), og = c.createGain(), w = c.createOscillator(), wt = c.createGain();
      o.setPeriodicWave(sp.welle("leier")); o.frequency.value = hz(m); o.detune.value = rng.gauss() * 1.5 + (i ? 1.2 : 0); kRate(o.frequency, o.detune);
      w.frequency.value = rng.zw(0.05, 0.12); wt.gain.value = rng.zw(1.5, 3); w.connect(wt); wt.connect(o.detune);
      og.gain.value = (i ? 0.75 : 1) / e.toene.length; o.connect(og); og.connect(am);
      quellen.push(o, w); alle.push(og, wt);
    });
    const rs = c.createBufferSource(), bp = c.createBiquadFilter(), rg = c.createGain();
    rs.buffer = sp.rauschen; rs.loop = true; bp.type = "bandpass"; bp.frequency.value = 2200; bp.Q.value = 0.8; rg.gain.value = 0.035;
    rs.connect(bp); bp.connect(rg); rg.connect(am); quellen.push(rs, kurbel); alle.push(bp, rg);
  } else {                                           // Ison: Chorstimmen auf einem Vokal, wenige Sänger je Ton
    e.toene.forEach((m, i) => {
      const p = c.createStereoPanner(), skal = rng.zw(0.97, 1.03), bank = sp.formanten(spur.S.register || "bass", e.vokal || "o", skal, sp.stimmFilter(p, skal, alle));
      p.pan.value = i % 2 ? 0.3 : -0.3; p.connect(env);
      alle.push(p, ...bank.alle);
      for (let s = 0; s < 2; s++) {                   // zwei Sänger je Ton, leicht gegeneinander verstimmt: die Schwebung lässt den Ton atmen
        const o = c.createOscillator(), og = c.createGain();
        o.setPeriodicWave(sp.welle("stimme")); o.frequency.value = hz(m); o.detune.value = (s ? 1 : -1) * rng.zw(3, 7);
        og.gain.value = 0.4; o.connect(og); og.connect(bank.ein); quellen.push(o); alle.push(og);
      }
    });
  }
  env.gain.setValueAtTime(0, t); env.gain.setTargetAtTime(e.v, t, e.an || 0.6);
  for (const q of quellen) { q.start(t, q.loop ? rng() * 2 : undefined); sp.knoten.add(q); }
  sp.dauer[spur.name] = {quellen, alle, env};
};
Spieler.prototype.bordunAus = function (spur, t, blende) {
  const d = this.dauer[spur.name];
  if (!d) return;
  delete this.dauer[spur.name];
  d.env.gain.cancelScheduledValues(t); d.env.gain.setTargetAtTime(0, t, (blende || 1.2) / 4);
  const bis = t + (blende || 1.2) * 2.2;
  d.quellen.forEach((q, i) => { this.knoten.delete(q); this.merk(q, bis, ...(i === 0 ? d.alle : [])); });
};
/* Glocke: Teiltöne als Paare (leichte Schwebung), ein kurzer Schlag des Klöppels */
Spieler.prototype.glocke = function (spur, t, m, v, art) {
  const sp = this, c = sp.ctx, rng = sp.rng, G = GLOCKEN[art], f = hz(m), sum = c.createGain(), lp = c.createBiquadFilter();
  sum.gain.value = v / G.teil.reduce((a, x) => a + x[1], 0);       // alle Teiltöne zusammen höchstens so laut wie v
  lp.type = "lowpass"; lp.frequency.value = G.lp; lp.Q.value = -3; sum.connect(lp); lp.connect(spur.ein);
  const qs = [];
  for (const [r, a, T] of G.teil) {
    const fr = f * r;
    if (fr > 9000) continue;
    for (const s of [-1, 1]) {
      const o = c.createOscillator(), g = c.createGain(), tau = T / 6.9 * rng.zw(0.85, 1.1);
      o.frequency.value = fr * (1 + s * rng.zw(0.0003, 0.0012));
      const ts = t + rng() * 0.003;                  // Teiltöne nicht phasengleich: kein künstlicher Spitzenwert beim Schlag
      g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(a * 0.5, ts + 0.004); g.gain.setTargetAtTime(0, ts + 0.004, tau);
      o.connect(g); g.connect(sum); o.start(ts); qs.push([o, ts + tau * 7, g]);
    }
  }
  const lang = qs.reduce((a, b) => b[1] > a[1] ? b : a);
  for (const [o, b, g] of qs) { if (o === lang[0]) sp.merk(o, b, g, sum, lp); else sp.merk(o, b, g); }
  const rs = c.createBufferSource(), bp = c.createBiquadFilter(), rg = c.createGain();
  rs.buffer = sp.rauschen; bp.type = "bandpass"; bp.frequency.value = G.schlag[0]; bp.Q.value = 1.2;
  rg.gain.setValueAtTime(0, t); rg.gain.linearRampToValueAtTime(G.schlag[1], t + 0.002); rg.gain.setTargetAtTime(0, t + 0.002, 0.012);
  rs.connect(bp); bp.connect(rg); rg.connect(sum); rs.start(t, rng() * 2); sp.merk(rs, t + 0.15, bp, rg);
};

/* =====================================================================================================================
   Kapellmeister: aus den Daten eines Stücks werden Ereignisse
   ===================================================================================================================== */
const MUSTER = {
  /* [Zeitpunkt im Takt in Vierteln, Auswahl, Stärke]; b Grundton im Bass, q Quinte im Bass, 1 2 3 obere Akkordtöne von unten,
     a alle oberen Töne geschlagen, A Bass und alle oberen Töne */
  bass6:   [[0, "b", 1], [1.5, "q", 0.75]],
  zupf6:   [[0, "b", 1], [0.5, "2", 0.55], [1, "3", 0.6], [1.5, "q", 0.78], [2, "2", 0.52], [2.5, "3", 0.55]],
  schlag6: [[0, "A", 0.88], [1, "a", 0.5], [1.5, "q", 0.8], [2, "a", 0.62], [2.5, "1", 0.45]],
  bass3:   [[0, "b", 1]],
  walzer:  [[0, "b", 1], [1, "a", 0.55], [2, "a", 0.5]],
  zupf3:   [[0, "b", 1], [0.5, "1", 0.5], [1, "2", 0.6], [1.5, "3", 0.55], [2, "2", 0.55], [2.5, "1", 0.5]],
  bass4:   [[0, "b", 1], [2, "q", 0.78]],
  zupf8:   [[0, "b", 1], [0.5, "1", 0.5], [1, "2", 0.58], [1.5, "3", 0.52], [2, "q", 0.8], [2.5, "1", 0.5], [3, "2", 0.56], [3.5, "3", 0.5]],
  schlag4: [[0, "A", 0.88], [1, "a", 0.5], [2, "q", 0.8], [2.5, "a", 0.42], [3, "a", 0.58]],
  harfe3:  [[0, "b", 1], [0.5, "q", 0.58], [1, "1", 0.6], [1.5, "2", 0.62], [2, "3", 0.66], [2.5, "2", 0.55]],
  harfe3l: [[0, "b", 1], [1, "q", 0.6], [2, "2", 0.6]],
  harfe6:  [[0, "b", 1], [0.5, "q", 0.55], [1, "1", 0.58], [1.5, "3", 0.62], [2, "2", 0.6], [2.5, "1", 0.5]],
  harfe6l: [[0, "b", 1], [1, "1", 0.55], [1.5, "q", 0.6], [2.5, "2", 0.5]],
  harfe8:  [[0, "b", 1], [0.5, "q", 0.55], [1, "1", 0.58], [1.5, "2", 0.6], [2, "3", 0.66], [2.5, "2", 0.55], [3, "1", 0.55], [3.5, "q", 0.5]],
  harfe8l: [[0, "b", 1], [1, "q", 0.55], [2, "2", 0.6], [3, "1", 0.5]],
  quinte4: [[0, "b", 1], [0, "q", 0.7]],
  quinte3: [[0, "b", 1], [0, "q", 0.7]]
};
const STAERKE = {D: 0.85, d: 0.62, T: 0.78, t: 0.55, k: 0.34, R: 0.75, r: 0.45};
const SCHLAGART = {D: "dum", d: "dum", T: "tek", t: "tek", k: "ka"};
const TABORART = {D: "tabor", d: "tabor", T: "taborrand", t: "taborrand", k: "taborrand"};

/* Ein Zyklus: Einleitung, drei bis vier Durchgänge (je eine Form in einer Besetzungsstufe), Schluss, Stille. */
Spieler.prototype.zyklusPlanen = function () {
  const sp = this, S = sp.stk, A = S.ablauf || {}, rng = sp.rng, plan = [];
  sp.zyklus++; sp.tempoZyklus = rng.gauss() * 0.015; sp.drift = 0;
  if (A.einleitung) plan.push({teil: A.einleitung, stufe: 1});
  const n = rng.ganz((A.durchgaenge || [3, 4])[0], (A.durchgaenge || [3, 4])[1]);
  const stufen = [];
  for (let i = 0; i < n; i++) stufen.push(i === 0 ? rng.wahl([1, 1, 2]) : i === n - 1 ? rng.wahl([1, 2]) : rng.wahl([2, 3, 3]));
  if (!stufen.includes(3) && n > 2) stufen[1 + Math.floor(rng() * (n - 2))] = 3;
  stufen.forEach((st, i) => {
    if (sp.festeStufe) st = sp.festeStufe;
    const form = rng.wahl(S.formen);
    [...form].forEach((t, j) => plan.push({teil: t, stufe: st, formEnde: j === form.length - 1}));
  });
  if (A.schluss) plan.push({teil: A.schluss, stufe: 1});
  plan[plan.length - 1].ende = true;
  plan.push({pause: rng.zw((A.pause || [3, 6])[0], (A.pause || [3, 6])[1])});
  sp.plan = plan;
};
Spieler.prototype.weiter = function () {              // den nächsten Teil setzen
  const sp = this;
  if (!sp.plan.length) sp.zyklusPlanen();
  const it = sp.plan.shift();
  if (it.pause) {
    for (const name of Object.keys(sp.dauer)) sp.schlange.push({t: sp.zeit, typ: "be", spur: name, blende: 2.5});
    sp.zeit += it.pause; sp.wdh = {};
    return;
  }
  sp.zeit = sp.teilSetzen(it, sp.zeit);
};
/* Komponieren (Teile setzen, Feuer vormerken) ohne schon etwas erklingen zu lassen. sparsam (im Spiel): je Aufruf höchstens ein Teil,
   außer es wird für die nächsten zwei Sekunden gebraucht; der Taktgeber ruft alle 200 ms, der Vorlauf wächst so in kleinen Schritten.
   Ohne sparsam (Prüfung ohne Lautsprecher) wie bisher alles auf einmal. */
Spieler.prototype.komponieren = function (bis, sparsam) {
  const sp = this;
  let n = 0;
  while (sp.zeit < bis + VORLAUF_KOMP && (!sparsam || n++ < 1 || sp.zeit < bis + 2)) sp.weiter();
  if (sp.stk.feuer && sp.spuren[sp.stk.feuer]) {
    if (!sp.glut) { sp.glut = true; sp.schlange.push({t: sp.feuerBis, typ: "f", spur: sp.stk.feuer, glut: true}); }
    while (sp.feuerBis < bis + 2) { sp.schlange.push({t: sp.feuerBis, typ: "f", spur: sp.stk.feuer, d: 4}); sp.feuerBis += 4; }
  }
  sp.schlange.sort((a, b) => a.t - b.t);
};
Spieler.prototype.planen = function (bis, sparsam) {
  const sp = this;
  sp.komponieren(bis, sparsam);
  let i = 0;
  while (i < sp.schlange.length && sp.schlange[i].t < bis) i++;
  const jetzt = sp.schlange.splice(0, i);
  for (const e of jetzt) { if (e.t < sp.ende) try { sp.spielen(e); } catch (err) { /* ein fehlerhaftes Ereignis hält die Musik nicht an */ } }
};
/* Puffer für die nächsten Sekunden schon jetzt berechnen. Mit Worker (Flüssigkeit, Dennis 22.12.2026): dort bestellen, die Seite
   rechnet dann gar nicht; ohne Worker hier, höchstens budget Millisekunden lang. Liefert ein Promise, das erfüllt ist, wenn alles
   Bestellte da ist (ohne Worker sofort). */
Spieler.prototype.vorbereiten = function (bis, budget) {
  const sp = this, t0 = performance.now(), werk = werkHolen(), offen = [];
  let fertig = true;
  for (const e of sp.schlange) {
    if (e.t > bis) break;
    if (e.typ !== "z") continue;
    const instr = sp.spuren[e.spur].S.instr, rr = e.rr || 0, k = instr + ":" + e.m + ":" + rr;
    if (sp.puffer.has(k)) continue;
    if (werk) {
      if (!sp.bestellt.has(k)) sp.bestellt.set(k, imWerk({art: "z", instr, m: e.m, rr}).then(r => {
        sp.bestellt.delete(k);
        if (sp.abgebaut || sp.puffer.has(k)) return;
        const b = sp.ctx.createBuffer(1, r.x.length, r.sr); b.copyToChannel(r.x, 0); sp.puffer.set(k, b);
      }, () => { sp.bestellt.delete(k); }));
      offen.push(sp.bestellt.get(k));
      continue;
    }
    sp.holePuffer(instr, e.m, rr);
    if (performance.now() - t0 > budget) { fertig = false; break; }
  }
  sp.vorbereitet = fertig;
  return Promise.all(offen);
};

Spieler.prototype.teilSetzen = function (it, t0) {
  const sp = this, S = sp.stk, T = S.teile[it.teil], rng = sp.rng, st = it.stufe, takt = S.takt;
  sp.wdh[it.teil] = (sp.wdh[it.teil] || 0) + 1;
  const wdh = sp.wdh[it.teil] > 1;
  const zeilen = Object.keys(T).filter(k => /^mel/.test(k)).map(k => notenLesen(T[k], S.einheit));
  const lange = T.takte ? T.takte * takt : Math.max(...zeilen.map(z => z.laenge));
  const takte = Math.ceil(lange / takt - 1e-6);
  /* Tempo je Takt: leichte Schwankung, am Formende etwas breiter, am Schluss deutlich */
  const spq = [], start = [0];
  for (let b = 0; b < takte; b++) {
    sp.drift = klemm(sp.drift * 0.75 + rng.gauss() * (S.frei ? 0.02 : 0.009), -0.035, 0.035);
    let f = 1 + sp.drift + (sp.tempoZyklus || 0);
    if (it.ende && b >= takte - 2) f *= b === takte - 1 ? 0.84 : 0.94;
    else if (it.formEnde && b === takte - 1 && !S.straff) f *= 0.96;
    spq.push(60 / (S.tempo * f));
    start.push(start[b] + takt * spq[b]);
  }
  const q2s = q => { const b = klemm(Math.floor(q / takt), 0, takte - 1); return start[b] + (q - b * takt) * spq[b]; };
  const aktiv = name => { const R = S.spuren[name]; return (R.ab || 1) <= st && (!R.bis || st <= R.bis) && (!T.nur || T.nur.includes(name)) && !(T.ohne || []).includes(name); };
  const lagen = {}, basis = {};
  /* 1. Melodien */
  for (const [name, R] of Object.entries(S.spuren)) {
    if (R.art !== "melodie" || !aktiv(name) || !T[R.quelle || "mel"]) continue;
    const r = sp.melodieSetzen(R, notenLesen(T[R.quelle || "mel"], S.einheit), st, wdh, spq[0]);
    lagen[name] = r.aus; basis[name] = r.basis;
  }
  /* 2. abgeleitete Stimmen: Kanon, Terzen, Organum, Verdopplung */
  for (const [name, R] of Object.entries(S.spuren)) {
    if (!aktiv(name) || !basis[R.von] && !lagen[R.von]) continue;
    if (R.art === "kanon") lagen[name] = lagen[R.von].map(n => Object.assign({}, n, {q: n.q + R.versatz, m: n.m + (R.transp || 0)})).filter(n => n.q < lange - 0.01);
    else if (R.art === "terzen") lagen[name] = basis[R.von].filter(n => n.d >= (R.mind || 0.5)).map(n => Object.assign({}, n, {m: schritt(sp.leiter, n.m, R.stufen), v: n.v * 0.82}));
    else if (R.art === "doppel") lagen[name] = basis[R.von].map(n => Object.assign({}, n, {m: n.m + (R.transp || 12), v: n.v * 0.9}));
    else if (R.art === "organum") lagen[name] = sp.organum(basis[R.von], R);
  }
  /* 3. Begleitung, Trommel, Flächen */
  const akk = T.akk ? akkordeLesen(T.akk, takt) : null;
  for (const [name, R] of Object.entries(S.spuren)) {
    if (!aktiv(name)) continue;
    if (R.art === "akkorde" && akk) lagen[name] = sp.akkordeSetzen(R, name, akk, st, takte, it.ende);
    else if (R.art === "flaeche" && akk) lagen[name] = sp.flaecheSetzen(R, name, akk);
    else if (R.art === "trommel") lagen[name] = sp.trommelSetzen(R, st, takte, it.ende);
  }
  /* 4. in Sekunden umrechnen und als Ereignisse einreihen */
  for (const [name, noten] of Object.entries(lagen)) {
    const R = S.spuren[name], I = R.instr, phrasig = !!BLAS[I] || I === "chor", glockig = I === "handglocke" || I === "glocke";
    const genau = R.genau == null ? 0.007 : R.genau, spaet = R.spaet || 0;
    const zeit = n => t0 + q2s(n.q) + spaet + (n.fest ? 0 : rng.gauss() * genau) + (n.strum || 0);
    if (glockig) for (const n of noten) sp.schlange.push({t: zeit(n), typ: "g", spur: name, m: n.m, v: n.v});
    else if (R.art === "flaeche") {
      const linien = [0, 1, 2, 3].map(sti => noten.filter(n => n.stimme === sti).map((n, i, l) => {
        const t = zeit(n), d = t0 + q2s(n.q + n.d) - t + (i === l.length - 1 ? (it.ende ? 1.6 : 0.25) : 0.02);
        return {t, d, m: n.m, v: n.v, leg: i > 0};
      })).filter(l => l.length);
      const k = rng.ganz(0, (R.vokale || "o").length - 1);
      if (linien.length) sp.schlange.push({t: linien[0][0].t - 0.1, typ: "p", spur: name, noten: linien[0], linien, stimmen: R.stimmen, vokale: (R.vokale || "o")[k], register: R.register || "tenor"});
    }
    else if (!phrasig) {
      for (const n of noten) {
        const t = zeit(n);
        const trommel = typeof n.m === "string";        // Trommeln: jeder Schlag sitzt etwas anders auf dem Fell
        sp.schlange.push({t, typ: "z", spur: name, m: n.m, v: n.v, rr: rng() < 0.5 ? 0 : 1, cent: rng.gauss() * (trommel ? 25 : 1.8),
                          aus: n.aus != null ? t0 + q2s(n.aus) + (n.nachklang || 0) : null, tau: n.tau});
      }
    } else {
      let phrase = [];
      const fertig = () => {
        if (phrase.length) {
          const k = R.vokale ? rng.ganz(0, R.vokale.length - 1) : 0, sti = phrase.stimme;
          sp.schlange.push({t: phrase[0].t - 0.1, typ: "p", spur: name, noten: phrase, stimmen: R.stimmenJeStufe ? R.stimmenJeStufe[st - 1] : R.stimmen,
                            vokale: R.vokale && R.vokale.slice(k) + R.vokale.slice(0, k), register: sti == null ? R.register : sti === 0 ? "bass" : "tenor"});
        }
        phrase = [];
      };
      noten.forEach((n, i) => {
        const t = zeit(n), nach = noten[i + 1];
        let d = t0 + q2s(n.q + n.d) - t;
        const luecke = nach && nach.stimme === n.stimme ? nach.q - (n.q + n.d) : 99;
        if (n.atem || luecke > 0.05) d -= n.atem ? rng.zw(0.12, 0.2) : 0.04;
        else d += 0.015;
        if (it.ende && !nach) d += 1.2;
        phrase.push({t, d: Math.max(0.06, d), m: n.m, v: n.v, leg: n.leg && phrase.length > 0});
        phrase.stimme = n.stimme;
        if (n.atem || luecke > 0.05 || !nach || nach.stimme !== n.stimme) fertig();
      });
      fertig();
    }
  }
  /* 5. Bordun, Glocken */
  for (const [name, R] of Object.entries(S.spuren)) {
    if (R.art === "bordun") {
      const toene = aktiv(name) ? (T.bordun !== undefined ? T.bordun : S.bordun) : null, alt = sp.bordunToene && sp.bordunToene[name];
      sp.bordunToene = sp.bordunToene || {};
      const gleich = alt && toene && alt.join() === toene.join();
      if (alt && !gleich && !(toene && toene.length)) { sp.schlange.push({t: t0 + 0.05, typ: "be", spur: name, blende: 1.4}); sp.bordunToene[name] = null; }
      if (toene && toene.length && !gleich) {
        sp.schlange.push({t: t0 - (R.vorab || 0.4), typ: "b", spur: name, toene: toene.map(tonhoehe), v: R.pegel || 0.5, an: R.an || 0.6, vokal: R.vokal});
        sp.bordunToene[name] = toene;
      }
    } else if (R.art === "glocke" && aktiv(name) && T.glocke) {
      for (const [q, ton, v] of T.glocke) if (rng.ja(R.chance == null ? 1 : R.chance)) sp.schlange.push({t: t0 + q2s(q) + rng.gauss() * 0.02, typ: "g", spur: name, m: tonhoehe(ton), v: v * rng.zw(0.85, 1.05)});
    }
  }
  let ende = t0 + q2s(lange);
  if (it.ende) {
    ende += S.ausklang || 2.5;
    for (const name of Object.keys(sp.bordunToene || {})) if (sp.bordunToene[name]) { sp.schlange.push({t: ende - 1.5, typ: "be", spur: name, blende: 3}); sp.bordunToene[name] = null; }
  }
  return ende;
};

/* Melodie mit Verzierungen: Durchgang, Pralltriller, Vorschlag, Doppelschlag, Triller. Die Grundgestalt bleibt immer hörbar. */
Spieler.prototype.melodieSetzen = function (R, roh, st, wdh, spq) {
  const sp = this, S = sp.stk, L = sp.leiter, rng = sp.rng, aus = [], basis = [];
  const p = (R.verz || 0) * [0.3, 1, 1.6][st - 1] * (wdh ? 1.25 : 1), o = R.transp || 0;
  const kurz = sek => sek / spq, dyn = [0.86, 0.95, 1][st - 1] * (R.v || 1);
  const toene = roh.filter(n => n.m != null);
  toene.forEach((n, i) => {
    const nach = toene[i + 1], m = n.m + o, pos = n.q % S.takt;
    const bet = pos < 0.01 ? 1 : Math.abs(pos / S.schlag - Math.round(pos / S.schlag)) < 0.01 ? 0.9 : 0.8;
    const bog = 0.92 + 0.12 * Math.sin(Math.PI * ((n.q % (4 * S.takt)) / (4 * S.takt)));
    const v = klemm(dyn * bet * bog * (1 + rng.gauss() * 0.05), 0.2, 1.15);
    const grund = {q: n.q, d: n.d, m, v, leg: n.leg, atem: n.atem, aus: n.q + n.d + (R.klingt || 0.25)};
    basis.push(grund);
    const sek = n.d * spq;
    if (!nach || sek < 0.28 || !rng.ja(p) || R.instr === "chor" && !rng.ja(0.4)) { aus.push(grund); return; }
    const schritte = stufenAbstand(L, n.m, nach.m), ov = v * (R.instr === "chor" ? 0.9 : 0.62), w = rng();
    const ok = kurz(R.instr === "chor" ? 0.16 : 0.075);
    if (Math.abs(schritte) === 2 && w < 0.45) {
      const h = n.d >= 1 ? Math.min(0.5, n.d / 2) : n.d / 2;
      aus.push(Object.assign({}, grund, {d: n.d - h, aus: n.q + n.d - h + 0.15}), {q: n.q + n.d - h, d: h, m: schritt(L, m, Math.sign(schritte)), v: ov * 1.1, leg: true, aus: n.q + n.d + 0.12});
    } else if (sek > 0.9 && !toene[i + 2] && w < 0.8) {
      let q = n.q, k = 0;
      const tr = kurz(0.062), bis = n.q + n.d * 0.55;
      aus.push(Object.assign({}, grund, {d: tr, aus: n.q + tr + 0.05}));
      q += tr;
      while (q < bis) { aus.push({q, d: tr, m: k % 2 ? m : schritt(L, m, 1), v: ov * (k % 2 ? 0.95 : 0.9), leg: true, aus: q + tr + 0.04}); q += tr; k++; }
      aus.push({q, d: n.q + n.d - q, m, v: ov * 1.05, leg: true, aus: n.q + n.d + 0.2});
    } else if (w < 0.6) {
      const nb = schritt(L, m, rng.ja(0.7) ? 1 : -1);
      aus.push(Object.assign({}, grund, {d: ok, aus: n.q + ok + 0.03}), {q: n.q + ok, d: ok, m: nb, v: ov, leg: true, aus: n.q + 2 * ok + 0.03}, {q: n.q + 2 * ok, d: n.d - 2 * ok, m, v: ov * 1.05, leg: true, aus: grund.aus});
    } else if (w < 0.8) {
      aus.push({q: n.q - ok, d: ok, m: schritt(L, m, 1), v: v * 0.8, leg: n.leg, aus: n.q + 0.05, fest: true}, Object.assign({}, grund, {leg: true}));
    } else {
      const ob = schritt(L, m, 1), un = schritt(L, m, -1);
      aus.push(Object.assign({}, grund, {m: ob, d: ok, aus: n.q + ok + 0.03}), {q: n.q + ok, d: ok, m, v: ov, leg: true, aus: n.q + 2 * ok + 0.03},
               {q: n.q + 2 * ok, d: ok, m: un, v: ov, leg: true, aus: n.q + 3 * ok + 0.03}, {q: n.q + 3 * ok, d: n.d - 3 * ok, m, v: ov * 1.05, leg: true, aus: grund.aus});
    }
  });
  return {aus, basis};
};
/* Organum: Gegenstimme in Quarten unter der Melodie; wo die Quarte nicht rein wäre oder unter die Grenze fiele, bleibt sie liegen. */
Spieler.prototype.organum = function (basis, R) {
  const L = this.leiter, boden = tonhoehe(R.boden);
  let vor = null;
  return basis.map(n => {
    let m = schritt(L, n.m, -3);
    if (n.m - m !== 5) m = vor != null ? vor : n.m;
    if (m < boden) m = Math.min(boden, n.m);
    vor = m;
    return Object.assign({}, n, {m, v: n.v * 0.9});
  });
};
/* Akkorde in einer Lage, Stimmen bewegen sich so wenig wie möglich (Stimmführung). */
Spieler.prototype.lage = function (akk, R, name) {
  const sp = this, bu = tonhoehe(R.bass[0]), bo = tonhoehe(R.bass[1]), lu = tonhoehe(R.lage[0]), lo = tonhoehe(R.lage[1]);
  sp.vorLage = sp.vorLage || {};
  const vor = sp.vorLage[name] || {b: (bu + bo) / 2, o: [(lu * 2 + lo) / 3, (lu + lo) / 2, (lu + lo * 2) / 3]};
  let b = null;
  for (let m = bu; m <= bo; m++) if (m % 12 === akk.grund && (b == null || Math.abs(m - vor.b) < Math.abs(b - vor.b))) b = m;
  const kand = [];
  for (let m = lu; m <= lo; m++) if (akk.pcs.includes(m % 12)) kand.push(m);
  let best = null, bw = Infinity;
  for (let i = 0; i < kand.length; i++) for (let j = i + 1; j < kand.length; j++) for (let k = j + 1; k < kand.length; k++) {
    const s = [kand[i], kand[j], kand[k]], pcs = new Set(s.map(x => x % 12));
    if (pcs.size < Math.min(3, akk.pcs.length) || s[2] - s[0] > 14) continue;
    const w = Math.abs(s[0] - vor.o[0]) + Math.abs(s[1] - vor.o[1]) + Math.abs(s[2] - vor.o[2]);
    if (w < bw) { bw = w; best = s; }
  }
  const r = {b, q: b + 7 <= bo + 5 ? b + 7 : b - 5, o: best || kand.slice(0, 3)};
  sp.vorLage[name] = r;
  return r;
};
Spieler.prototype.akkordeSetzen = function (R, name, akk, st, takte, ende) {
  const sp = this, S = sp.stk, rng = sp.rng, aus = [], takt = S.takt;
  const musterName = R.muster[Math.min(st, R.muster.length) - 1], dyn = [0.82, 0.94, 1][st - 1];
  const lagen = akk.map(a => sp.lage(a.akk, R, name));
  const bei = q => { let i = 0; while (i < akk.length - 1 && akk[i + 1].q <= q + 1e-6) i++; return i; };
  for (let b = 0; b < takte; b++) {
    const schluss = ende && b === takte - 1;
    const M = schluss ? [[0, "A", 0.78]] : MUSTER[rng.ja(R.wechsel || 0) && R.alt ? R.alt : musterName];
    for (const [pos, sel, st0] of M) {
      const q = b * takt + pos, ai = bei(q), a = akk[ai], l = lagen[ai];
      const bisWechsel = Math.min(a.q + a.d + (R.klingt || 0.12), q + (R.klingtMax || 1.1) / (60 / S.tempo));   // nie länger als nötig klingen lassen: spart Stimmen
      const v = st0 * dyn * (1 + rng.gauss() * 0.07) * (R.v || 1);
      const ton = (m, stk, extra) => aus.push(Object.assign({q, d: 0.5, m, v: v * stk, aus: schluss ? q + 6 : bisWechsel, tau: R.tau}, extra || {}));
      if (sel === "b") ton(l.b, 1); else if (sel === "q") ton(l.q, 0.85);
      else if (/^[123]$/.test(sel)) ton(l.o[+sel - 1], 0.8);
      else {
        const toene = (sel === "A" ? [l.b] : []).concat(l.o), runter = sel === "A" || rng.ja(0.7), abst = schluss ? 0.055 : rng.zw(0.012, 0.028);
        const reihe = runter ? toene : toene.slice().reverse();
        reihe.forEach((m, i) => ton(m, i === 0 && sel === "A" ? 1 : 0.7, {strum: i * abst, fest: i > 0}));
      }
    }
  }
  return aus;
};
Spieler.prototype.trommelSetzen = function (R, st, takte, ende) {
  const sp = this, S = sp.stk, rng = sp.rng, aus = [], takt = S.takt, liste = R.muster[Math.min(st, R.muster.length) - 1] || [];
  const arten = R.instr === "tabor" ? TABORART : SCHLAGART;
  for (let b = 0; b < takte; b++) {
    let m = b === takte - 1 && R.fill ? rng.wahl(R.fill) : rng.wahl(liste);
    if (ende && b === takte - 1) m = "d" + ".".repeat((m || "..").length - 1);
    if (!m) continue;
    const raster = takt / m.length;
    [...m].forEach((z, i) => {
      if (z === "." || !STAERKE[z]) return;
      aus.push({q: b * takt + i * raster, d: raster, m: arten[z], v: STAERKE[z] * (1 + rng.gauss() * 0.09) * (R.v || 1)});
    });
  }
  return aus;
};
/* Chorfläche: Akkorde in vier Stimmen, jede Stimme eine gebundene Linie über den ganzen Teil */
Spieler.prototype.flaecheSetzen = function (R, name, akk) {
  const sp = this, lagen = akk.map(a => sp.lage(a.akk, R, name)), stimmen = [[], [], [], []];
  akk.forEach((a, i) => {
    const l = lagen[i], toene = [l.b].concat(l.o);
    toene.forEach((m, s) => {
      const st = stimmen[s], vor = st[st.length - 1];
      if (vor && vor.m === m) vor.d += a.d;
      else st.push({q: a.q, d: a.d, m, v: (s === 0 ? 0.95 : 0.8) * (R.v || 1), leg: !!vor});
    });
  });
  return [].concat(...stimmen.map((st, s) => st.map((n, i) => Object.assign(n, {leg: i > 0, stimme: s}))));
};

/* ---------- Die Stücke ---------- */
const STIMMUNGEN = [
  {id: "taverne", name: "Taverne"},
  {id: "burghof", name: "Burghof"},
  {id: "lagerfeuer", name: "Lagerfeuer"},
  {id: "kloster", name: "Kloster"}
];
const STUECKE = [
/* ---------- Taverne: gezupfte Laute, leise Rahmentrommel, gemütlich und leicht tänzerisch ---------- */
{id: "taverne-1", stimmung: "taverne", variante: "I", name: "Zum Goldenen Krug", besetzung: "Zwei Lauten und Rahmentrommel",
 modus: "d dorisch", tempo: 114, takt: 3, schlag: 1.5, einheit: 0.5, raum: "stube", pegel: 0.642, klang: [["hs", 5500, 0.7, -2]],
 spuren: {
   mel: {instr: "laute", art: "melodie", pan: -0.22, laut: 0.77, hall: 0.2, verz: 0.32, klingt: 0.3},
   beg: {instr: "laute", art: "akkorde", pan: 0.26, laut: 0.39, hall: 0.24, muster: ["bass6", "zupf6", "schlag6"], alt: "zupf6", wechsel: 0.25, bass: ["a2", "a3"], lage: ["f3", "e4"], spaet: 0.006},
   tr: {instr: "trommel", art: "trommel", pan: 0.08, laut: 0.5, hall: 0.18, ab: 2,
        muster: [[], ["D..t..", "D..t.k", "D.kt.."], ["D.kt.k", "D.ktkt", "D..tkk", "D.kT.k"]], fill: ["D.kt.t", "D..D.t", "D.ktkk"]}},
 teile: {
   E: {takte: 2, akk: "Dm | Dm", nur: ["beg"]},
   A: {mel: "a4:2 d5:1 c5:2 a4:1 | g4:1 a4:1 g4:1 f4:2 d4:1 | e4:2 f4:1 g4:2 a4:1 | f4:2 g4:1 e4:3 | a4:2 d5:1 c5:2 a4:1 | g4:1 a4:1 b4:1 c5:2 a4:1 | d5:2 c5:1 a4:2 g4:1 | f4:2 e4:1 d4:3",
       akk: "Dm | C Dm | Am C | Dm Am | Dm | G Am | Dm C | C Dm"},
   B: {mel: "f5:2 e5:1 d5:2 c5:1 | d5:2 c5:1 a4:3 | e5:2 d5:1 c5:2 b4:1 | c5:2 b4:1 a4:3 | f5:2 e5:1 d5:2 c5:1 | d5:2 c5:1 a4:2 g4:1 | f4:1 g4:1 a4:1 g4:2 e4:1 | f4:2 e4:1 d4:3",
       akk: "F C | Dm | Am G | C Am | F C | Dm C | F Am | C Dm"}},
 formen: ["AB", "AABB", "ABA", "ABB"], ablauf: {einleitung: "E", durchgaenge: [3, 4], pause: [3, 6]}},

{id: "taverne-2", stimmung: "taverne", variante: "II", name: "Reigen am Kamin", besetzung: "Hackbrett, Laute und Rahmentrommel",
 modus: "a dorisch", tempo: 92, takt: 3, schlag: 1, einheit: 0.5, raum: "stube", pegel: 0.63, klang: [["hs", 6000, 0.7, -2.5]],
 spuren: {
   mel: {instr: "hackbrett", art: "melodie", pan: 0.2, laut: 0.78, hall: 0.22, verz: 0.28, klingt: 0.45},
   beg: {instr: "laute", art: "akkorde", pan: -0.25, laut: 0.59, hall: 0.24, muster: ["bass3", "walzer", "zupf3"], alt: "walzer", wechsel: 0.3, bass: ["e2", "e3"], lage: ["g3", "f#4"]},
   okt: {instr: "laute", art: "doppel", von: "mel", transp: -12, ab: 3, pan: -0.08, laut: 0.45, hall: 0.25},
   tr: {instr: "trommel", art: "trommel", pan: 0.05, laut: 0.55, hall: 0.18, ab: 2,
        muster: [[], ["D.t.t.", "D.t.tk", "D.k.t."], ["D.tkt.", "D.tktk", "Dkt.tk"]], fill: ["D.tktk", "D.T.T."]}},
 teile: {
   E: {takte: 2, akk: "Am | Am", nur: ["beg"]},
   A: {mel: "e5:2 a4:1 b4:1 c5:2 | d5:1 c5:1 b4:2 a4:2 | g4:2 f#4:1 g4:1 a4:2 | b4:2 e4:4 | e5:2 a4:1 b4:1 c5:2 | d5:1 e5:1 f#5:2 g5:2 | e5:2 d5:1 c5:1 b4:2 | a4:6",
       akk: "Am | G | D | Em | Am | D | C . G | Am"},
   B: {mel: "c5:1 d5:1 e5:1 g5:1 e5:1 d5:1 | c5:2 b4:1 a4:1 g4:2 | a4:1 b4:1 c5:1 e5:1 d5:1 c5:1 | b4:2 g4:4 | c5:1 d5:1 e5:1 g5:1 e5:1 d5:1 | e5:2 f#5:1 g5:1 a5:2 | g5:1 e5:1 d5:1 c5:1 b4:2 | a4:6",
       akk: "C | C G . | Am | G | C | Em D . | C G . | Am"}},
 formen: ["AB", "AABB", "ABAB", "AAB"], ablauf: {einleitung: "E", durchgaenge: [3, 4], pause: [3, 6]}},

{id: "taverne-3", stimmung: "taverne", variante: "III", name: "Der Schreittanz", besetzung: "Laute, Hackbrett und Rahmentrommel",
 modus: "e dorisch", tempo: 84, takt: 4, schlag: 1, einheit: 0.5, raum: "stube", pegel: 0.63, klang: [["hs", 5500, 0.7, -2]],
 spuren: {
   mel: {instr: "laute", art: "melodie", pan: -0.2, laut: 0.84, hall: 0.2, verz: 0.35, klingt: 0.3},
   dop: {instr: "hackbrett", art: "doppel", von: "mel", transp: 12, ab: 3, pan: 0.32, laut: 0.51, hall: 0.26},
   beg: {instr: "laute", art: "akkorde", pan: 0.25, laut: 0.55, hall: 0.24, muster: ["bass4", "zupf8", "schlag4"], alt: "zupf8", wechsel: 0.3, bass: ["a2", "a3"], lage: ["g3", "f#4"], spaet: 0.006},
   tr: {instr: "trommel", art: "trommel", pan: 0.08, laut: 0.64, hall: 0.18, ab: 2,
        muster: [[], ["D...t...", "D...t.k.", "D..kt..."], ["D.k.t.k.", "D..kt.kt", "D.ktt.k."]], fill: ["D.k.t.tk", "D..kT.tt"]}},
 teile: {
   E: {takte: 2, akk: "Em . D . | Em", nur: ["beg"]},
   A: {mel: "e4:2 b4:2 a4:1 g4:1 f#4:2 | g4:2 a4:2 b4:4 | d5:2 c#5:1 b4:1 a4:2 b4:2 | a4:2 g4:2 f#4:4 | e4:2 b4:2 a4:1 g4:1 f#4:2 | g4:2 a4:2 b4:2 d5:2 | e5:2 d5:1 b4:1 a4:2 g4:1 a4:1 | f#4:2 g4:1 f#4:1 e4:4",
       akk: "Em . D . | G . Em . | Bm . A . | D . Bm . | Em . D . | Em . G . | Em . D . | D . Em ."},
   B: {mel: "b4:2 b4:1 c#5:1 d5:2 e5:2 | f#5:2 e5:1 d5:1 e5:4 | d5:2 d5:1 c#5:1 b4:2 a4:2 | b4:2 a4:1 g4:1 f#4:4 | b4:2 b4:1 c#5:1 d5:2 e5:2 | f#5:2 a5:2 g5:1 f#5:1 e5:2 | d5:2 b4:1 a4:1 g4:2 f#4:1 g4:1 | f#4:2 g4:1 f#4:1 e4:4",
       akk: "Bm . A . | D . A . | Bm . D . | Em . Bm . | Bm . A . | D . Em . | G . D . | D . Em ."}},
 formen: ["AB", "AABB", "ABA", "ABAB"], ablauf: {einleitung: "E", durchgaenge: [3, 4], pause: [3, 6]}},

/* ---------- Burghof: Flöte über dem Bordun der Drehleier, weit und luftig ---------- */
{id: "burghof-1", stimmung: "burghof", variante: "I", name: "Banner im Morgenwind", besetzung: "Blockflöte, Drehleier und Laute",
 modus: "g mixolydisch", tempo: 72, takt: 3, schlag: 1, einheit: 0.5, raum: "hof", pegel: 0.573, bordun: ["g2", "d3"],
 spuren: {
   mel: {instr: "floete", art: "melodie", pan: -0.12, laut: 0.8, hall: 0.3, verz: 0.3},
   zwei: {instr: "floete", art: "terzen", von: "mel", stufen: -2, mind: 1, ab: 3, pan: 0.32, laut: 0.49, hall: 0.34},
   bor: {instr: "leier", art: "bordun", pan: 0.12, laut: 0.22, hall: 0.3, pegel: 0.5},
   beg: {instr: "laute", art: "akkorde", pan: 0.3, laut: 0.64, hall: 0.32, ab: 2, muster: ["quinte3", "harfe3l", "harfe3l"], bass: ["g2", "g3"], lage: ["g3", "f4"], klingt: 0.5}},
 teile: {
   E: {takte: 2, akk: "G | G", nur: ["bor"]},
   A: {mel: "g4:2 b4:2 d5:2 | e5:3 d5:1 c5:2 | b4:2 a4:2 b4:1 c5:1 | d5:6' | g5:3 f5:1 e5:2 | d5:2 c5:2 e5:2 | d5:1 c5:1 b4:2 a4:2 | g4:6'",
       akk: "G | C | G | D5 | C | Dm . C | G . D5 | G"},
   B: {mel: "f5:4 e5:2 | d5:2 c5:2 d5:2 | e5:3 d5:1 c5:1 b4:1 | a4:6' | f5:4 e5:2 | d5:2 e5:1 f5:1 g5:2 | e5:2 c5:2 a4:2 | g4:6'",
       akk: "F | Dm | C . G | D5 | F | Dm . C | C . D5 | G"}},
 formen: ["AB", "AABB", "ABA"], ablauf: {einleitung: "E", durchgaenge: [3, 4], pause: [4, 7]}},

{id: "burghof-2", stimmung: "burghof", variante: "II", name: "Rundgesang der Wächter", besetzung: "Blockflöte, Gemshorn, Drehleier und Laute",
 modus: "d mixolydisch", tempo: 84, takt: 3, schlag: 1.5, einheit: 0.5, raum: "hof", pegel: 0.613, bordun: ["d3", "a3"], straff: true,
 spuren: {
   mel: {instr: "floete", art: "melodie", pan: -0.28, laut: 0.8, hall: 0.3, verz: 0.22},
   kan: {instr: "gemshorn", art: "kanon", von: "mel", versatz: 6, ab: 2, pan: 0.3, laut: 0.62, hall: 0.32},
   zwei: {instr: "gemshorn", art: "terzen", von: "mel", stufen: -2, mind: 0.9, ab: 3, pan: 0.3, laut: 0.5, hall: 0.32},
   bor: {instr: "leier", art: "bordun", pan: 0.05, laut: 0.22, hall: 0.3, pegel: 0.5},
   beg: {instr: "laute", art: "akkorde", pan: 0.18, laut: 0.5, hall: 0.3, muster: ["harfe6l", "harfe6l", "harfe6"], bass: ["a2", "a3"], lage: ["f#3", "e4"], klingt: 0.4}},
 teile: {
   E: {takte: 2, nur: ["bor"]},
   A: {takte: 10, ohne: ["zwei", "beg"],
       mel: "d5:3 a4:3 | d5:2 e5:1 f#5:3 | a5:2 g5:1 f#5:2 e5:1 | d5:2 c5:1 a4:3 | f#4:1 g4:1 a4:1 a4:2 b4:1 | a4:2 f#4:1 d4:3 | d4:1 e4:1 f#4:1 a4:3 | f#4:2 e4:1 d4:3 | d5:6 | a4:6'"},
   B: {ohne: ["kan"], bordun: null,
       mel: "c5:3 d5:2 e5:1 | d5:2 c5:1 a4:3 | c5:2 b4:1 a4:2 g4:1 | a4:6' | c5:3 d5:2 e5:1 | f#5:2 e5:1 d5:2 c5:1 | b4:2 a4:1 g4:1 f#4:1 e4:1 | d4:6'",
       akk: "C | Am | C G | A5 | C | D C | G D | D"}},
 formen: ["AAB", "AABA", "ABA"], ablauf: {einleitung: "E", durchgaenge: [3, 3], pause: [4, 7]}},

{id: "burghof-3", stimmung: "burghof", variante: "III", name: "Prozession zum Tor", besetzung: "Einhandflöte, Tabor und Drehleier",
 modus: "a mixolydisch", tempo: 80, takt: 4, schlag: 1, einheit: 0.5, raum: "hof", pegel: 0.58, bordun: ["a2", "e3"], straff: true,
 spuren: {
   mel: {instr: "pfeife", art: "melodie", pan: -0.1, laut: 0.62, hall: 0.3, verz: 0.3},
   zwei: {instr: "floete", art: "terzen", von: "mel", stufen: -5, mind: 1, ab: 3, pan: 0.32, laut: 0.5, hall: 0.34},
   tr: {instr: "tabor", art: "trommel", pan: -0.08, laut: 0.5, hall: 0.26,
        muster: [["D...D...", "D...d...", "D.......D...d..."], ["D.t.D.t.", "D.t.D.tt", "D...D.t."], ["D.t.D.tt", "D.ttD.t.", "D.t.Dtt."]], fill: ["D.t.D.tt", "D.ttD.tt"]},
   bor: {instr: "leier", art: "bordun", pan: 0.2, laut: 0.23, hall: 0.3, pegel: 0.5}},
 teile: {
   E: {takte: 2, nur: ["bor", "tr"]},
   A: {mel: "e5:2 a5:2 g5:1 f#5:1 e5:2 | d5:2 e5:2 c#5:4 | d5:2 f#5:2 e5:1 d5:1 c#5:2 | b4:2 c#5:1 d5:1 e5:4' | e5:2 a5:2 g5:1 f#5:1 e5:2 | d5:2 e5:2 f#5:2 g5:2 | a5:2 g5:1 e5:1 f#5:2 d5:1 b4:1 | a4:8'"},
   B: {mel: "c#5:3 b4:1 a4:2 b4:2 | c#5:2 e5:2 d5:4 | b4:3 a4:1 g4:2 a4:2 | b4:6 -:2 | c#5:3 b4:1 a4:2 b4:2 | c#5:2 e5:2 f#5:2 g5:2 | a5:2 f#5:2 e5:2 d5:1 b4:1 | a4:8'"}},
 formen: ["AB", "AABB", "ABA"], ablauf: {einleitung: "E", durchgaenge: [3, 4], pause: [4, 7]}},

/* ---------- Lagerfeuer: Harfe in ruhigen Arpeggien, sehr sanft, dazu das Knistern des Feuers ---------- */
{id: "lagerfeuer-1", stimmung: "lagerfeuer", variante: "I", name: "Glut und Sterne", besetzung: "Harfe und Feuer",
 modus: "a aeolisch", tempo: 66, takt: 3, schlag: 1, einheit: 0.5, raum: "lichtung", pegel: 0.721, feuer: "feu",
 spuren: {
   mel: {instr: "harfe", art: "melodie", pan: -0.08, laut: 0.93, hall: 0.25, verz: 0.22, klingt: 0.9},
   beg: {instr: "harfe", art: "akkorde", pan: 0.12, laut: 0.59, hall: 0.27, muster: ["harfe3l", "harfe3", "harfe3"], bass: ["e2", "e3"], lage: ["a3", "g4"], klingt: 0.6, klingtMax: 1.8, tau: 0.25},
   feu: {instr: "feuer", art: "feuer", laut: 0.73, hall: 0.05}},
 teile: {
   E: {takte: 2, akk: "Am | Am", nur: ["beg"]},
   A: {mel: "a4:2 c5:2 e5:2 | d5:3 c5:1 b4:2 | c5:2 a4:2 f4:2 | e4:6 | a4:2 c5:2 e5:2 | g5:3 f5:1 e5:2 | d5:2 b4:2 c5:1 b4:1 | a4:6",
       akk: "Am | G | F | Em | Am | C | Dm . Em | Am"},
   B: {mel: "e5:2 f5:2 e5:2 | d5:2 c5:2 d5:2 | e5:3 d5:1 c5:2 | b4:6 | c5:2 b4:2 a4:2 | b4:2 g4:2 e4:2 | f4:3 g4:1 a4:1 b4:1 | a4:6",
       akk: "Am | G | C . Am | Em | Am | Em | Dm . G | Am"}},
 formen: ["AB", "AABB", "ABA"], ablauf: {einleitung: "E", durchgaenge: [3, 4], pause: [4, 8]}},

{id: "lagerfeuer-2", stimmung: "lagerfeuer", variante: "II", name: "Nachtwache", besetzung: "Gemshorn, Harfe und Feuer",
 modus: "e aeolisch", tempo: 60, takt: 4, schlag: 1, einheit: 0.5, raum: "lichtung", pegel: 0.673, feuer: "feu",
 spuren: {
   mel: {instr: "gemshorn", art: "melodie", pan: -0.15, laut: 0.72, hall: 0.3, verz: 0.22},
   beg: {instr: "harfe", art: "akkorde", pan: 0.15, laut: 0.66, hall: 0.27, muster: ["harfe8l", "harfe8", "harfe8"], bass: ["d2", "d3"], lage: ["g3", "f#4"], klingt: 0.6, klingtMax: 1.8, tau: 0.25},
   feu: {instr: "feuer", art: "feuer", laut: 0.73, hall: 0.05}},
 teile: {
   E: {takte: 1, akk: "Em", nur: ["beg"]},
   A: {mel: "b4:6 a4:1 g4:1 | a4:4 e4:4' | g4:3 a4:1 b4:2 d5:2 | e5:4 b4:4' | b4:6 a4:1 g4:1 | a4:4 c5:2 b4:2 | a4:3 g4:1 f#4:2 d4:2 | e4:8'",
       akk: "Em | Am | G | Am . Bm . | Em | Am . C . | D . Bm . | Em"},
   B: {takte: 8, nur: ["beg"], akk: "C | D | G | Em | Am | C | D | Em"}},
 formen: ["AB", "AAB", "ABA"], ablauf: {einleitung: "E", durchgaenge: [2, 3], pause: [4, 8]}},

{id: "lagerfeuer-3", stimmung: "lagerfeuer", variante: "III", name: "Wiegenlied am Feuer", besetzung: "Psalter, Harfe, Summstimmen und Feuer",
 modus: "d aeolisch", tempo: 75, takt: 3, schlag: 1.5, einheit: 0.5, raum: "lichtung", pegel: 0.692, feuer: "feu", bordun: ["a2", "d3"],
 spuren: {
   mel: {instr: "psalter", art: "melodie", pan: 0.12, laut: 0.88, hall: 0.27, verz: 0.25, klingt: 0.7},
   beg: {instr: "harfe", art: "akkorde", pan: -0.15, laut: 0.55, hall: 0.27, muster: ["harfe6l", "harfe6", "harfe6"], bass: ["c2", "c3"], lage: ["f3", "e4"], klingt: 0.6, klingtMax: 1.8, tau: 0.3},
   hum: {instr: "chor", art: "bordun", register: "bass", vokal: "m", ab: 3, laut: 0.27, hall: 0.3, pegel: 0.5, an: 1.5},
   feu: {instr: "feuer", art: "feuer", laut: 0.73, hall: 0.05}},
 teile: {
   E: {takte: 2, akk: "Dm | Dm", nur: ["beg"]},
   A: {mel: "a4:3 d5:2 c5:1 | a4:2 g4:1 f4:3 | g4:2 a4:1 bb4:2 a4:1 | g4:3 e4:3 | a4:3 d5:2 e5:1 | f5:2 e5:1 d5:3 | c5:2 a4:1 g4:2 e4:1 | d4:6",
       akk: "Dm | F | Gm | C Am | Dm | Bb Dm | F C | Dm"},
   B: {mel: "f5:3 e5:2 d5:1 | c5:3 a4:3 | bb4:2 a4:1 g4:2 f4:1 | a4:6 | f5:3 e5:2 d5:1 | c5:2 d5:1 e5:2 f5:1 | d5:2 c5:1 a4:2 e4:1 | d4:6",
       akk: "F | Am | Gm | Am | F | Am F | Bb Am | Dm"}},
 formen: ["AB", "AABB", "ABA"], ablauf: {einleitung: "E", durchgaenge: [3, 4], pause: [4, 8]}},

/* ---------- Kloster: getragener Männerchor und Glocken, gregorianische Anmutung, sehr langsam ---------- */
{id: "kloster-1", stimmung: "kloster", variante: "I", name: "Vesper der Mönche", besetzung: "Männerchor, Ison und Turmglocke",
 modus: "d dorisch", tempo: 96, takt: 4, schlag: 1, einheit: 1, raum: "kirche", pegel: 0.545, frei: true, bordun: ["d2", "a2"], ausklang: 4,
 spuren: {
   mel: {instr: "chor", art: "melodie", register: "tenor", stimmen: 5, stimmenJeStufe: [3, 5, 5], vokale: "aeoaea", pan: 0, laut: 0.6, hall: 0.55, verz: 0.12},
   iso: {instr: "chor", art: "bordun", register: "bass", vokal: "o", laut: 0.58, hall: 0.55, pegel: 0.5, an: 2, vorab: 1.5},
   gl: {instr: "glocke", art: "glocke", pan: 0.22, laut: 0.9, hall: 0.7}},
 teile: {
   E: {takte: 3, nur: ["iso", "gl"], glocke: [[0, "d3", 0.9], [6, "d3", 0.55]]},
   A: {mel: "d3:1 f3 _g3 a3:2 | a3:1 _bb3 a3 g3 _a3:2 | g3:1 f3 _g3 a3:3' -:2"},
   B: {mel: "a3:1 c4 d4:2 _c4:1 a3 | bb3 _a3 g3 a3 f3 _g3:3' -:2"},
   C: {mel: "f3:1 g3 a3 a3 a3 g3 f3 _e3 f3:2 | d3:1 e3 f3 _g3 f3 e3:3' -:2", glocke: [[15, "a2", 0.5]]},
   D: {mel: "f3:1 e3 d3 f3 g3 _a3:2 | g3:1 f3 _e3 f3 e3 _d3:4' -:2"}},
 formen: ["ABCD", "ACBD", "ABAD"], ablauf: {einleitung: "E", durchgaenge: [2, 3], pause: [5, 9]}},

{id: "kloster-2", stimmung: "kloster", variante: "II", name: "Organum der Frühe", besetzung: "Männerchor in Quarten und Ison",
 modus: "e phrygisch", tempo: 84, takt: 4, schlag: 1, einheit: 1, raum: "kirche", pegel: 0.465, frei: true, bordun: ["e2"], ausklang: 4,
 spuren: {
   mel: {instr: "chor", art: "melodie", register: "tenor", stimmen: 4, vokale: "aoeoa", pan: -0.12, laut: 0.58, hall: 0.55, verz: 0.1},
   org: {instr: "chor", art: "organum", von: "mel", boden: "e3", register: "bass", stimmen: 4, vokale: "aoeoa", ab: 2, pan: 0.14, laut: 0.52, hall: 0.55},
   iso: {instr: "chor", art: "bordun", register: "bass", vokal: "u", laut: 0.81, hall: 0.55, pegel: 0.5, an: 2, vorab: 1.5},
   gl: {instr: "handglocke", art: "glocke", pan: 0.3, laut: 0.57, hall: 0.7, chance: 0.6}},
 teile: {
   E: {takte: 2, nur: ["iso"]},
   A: {mel: "e3:1 g3 _a3 c4:2 | c4:1 _b3 c4 d4 _c4:2 | b3:1 a3 _c4 b3:3' -:2", glocke: [[16, "e5", 0.7], [16.6, "b4", 0.5]]},
   B: {mel: "c4:1 d4 e4:2 _d4:1 c4 | b3 _c4 a3:3' -:2"},
   C: {mel: "a3:1 g3 a3 _b3 c4:2 | b3:1 a3 g3 _a3 f3 _g3:3' -:2", glocke: [[16, "e5", 0.6]]},
   D: {mel: "g3:1 a3 _g3 f3 e3 _f3 g3:2 | f3:1 _e3:4' -:2", glocke: [[10, "e5", 0.7], [10.7, "b4", 0.55], [11.4, "e5", 0.4]]}},
 formen: ["ABCD", "ACBD", "ABCBD"], ablauf: {einleitung: "E", durchgaenge: [2, 3], pause: [5, 9]}},

{id: "kloster-3", stimmung: "kloster", variante: "III", name: "Abendlicht im Kreuzgang", besetzung: "Chorflächen, Handglocken und Turmglocke",
 modus: "f lydisch", tempo: 48, takt: 4, schlag: 1, einheit: 0.5, raum: "kirche", pegel: 0.521, ausklang: 5,
 spuren: {
   ch: {instr: "chor", art: "flaeche", stimmen: 3, vokale: "ouoa", bass: ["f2", "e3"], lage: ["a2", "d4"], pan: 0, laut: 0.34, hall: 0.6},
   gl: {instr: "handglocke", art: "melodie", pan: 0.2, laut: 0.68, hall: 0.6, verz: 0, ab: 2},
   tu: {instr: "glocke", art: "glocke", pan: -0.25, laut: 1.35, hall: 0.75, chance: 0.6}},
 teile: {
   E: {takte: 1, akk: "F", nur: ["ch", "tu"], glocke: [[0, "f3", 0.8]]},
   A: {mel: "c5:4 a4:4 | b4:6 -:2 | c5:4 e5:4 | c5:8 | a4:4 f4:4 | d5:6 -:2 | e5:2 d5:2 c5:2 b4:2 | a4:8",
       akk: "F | G | Am | F | Dm | G | C | F", glocke: [[0, "f3", 0.7]]},
   B: {mel: "e5:4 c5:4 | d5:6 -:2 | c5:4 a4:4 | g4:8 | a4:4 d5:4 | b4:6 -:2 | d5:2 c5:2 b4:2 g4:2 | a4:8",
       akk: "Am | G | F | C | Dm | Em | G | F"}},
 formen: ["AB", "ABA", "AAB"], ablauf: {einleitung: "E", durchgaenge: [2, 3], pause: [5, 9]}}
];

function stueck(id) { return STUECKE.find(s => s.id === id) || null; }
/* ---------- Worker: dieselbe Datei rechnet in einem eigenen Thread Saiten, Trommeln, Hall und Rauschen ----------
   Gleiche Funktionen, gleiche Startwerte: Die Abtastwerte sind Bit für Bit dieselben wie im Hauptthread. Lässt sich kein Worker
   anlegen (etwa beim Öffnen als Datei), rechnet die Seite wie früher selbst. */
const WERK = {w: null, versucht: false, nr: 0, warten: new Map()};
function werkHolen() {
  if (WERK.w || WERK.versucht) return WERK.w;
  WERK.versucht = true;
  try {
    if (!SKRIPT || typeof Worker === "undefined") return null;
    const w = new Worker(SKRIPT);
    w.onmessage = ev => { const d = ev.data, p = WERK.warten.get(d.id); if (!p) return; WERK.warten.delete(d.id); if (d.fehler) p[1](new Error(d.fehler)); else p[0](d); };
    w.onerror = ev => { if (ev && ev.preventDefault) ev.preventDefault(); WERK.w = null; WERK.warten.forEach(p => p[1](new Error("Worker"))); WERK.warten.clear(); };
    WERK.w = w;
  } catch (e) { WERK.w = null; }
  return WERK.w;
}
function imWerk(auftrag) {
  return new Promise((ja, nein) => {
    if (!WERK.w) { nein(new Error("kein Worker")); return; }
    const id = ++WERK.nr;
    WERK.warten.set(id, [ja, nein]);
    WERK.w.postMessage(Object.assign({id}, auftrag));
  });
}
/* Schaltstelle für die Seite: eine Kapelle spielt im laufenden AudioContext, blendet zwischen Stücken über
   und plant mit Vorlauf (Zeitgeber alle 200 ms, Planung über currentTime, nie über requestAnimationFrame). */
function Kapelle(ctx, ziel) {
  const k = this;
  k.ctx = ctx; k.ziel = ziel; k.aktuell = null; k.alte = []; k.uhr = null; k.angehalten = false; k.auftrag = 0; k.kommt = null;
}
/* Ein neues Stück: Hall und Rauschen rechnet der Worker, dann wird komponiert und die Töne der ersten Sekunden werden dort
   bestellt. Das Stück setzt dafür gut eine Drittelsekunde später ein (unter der Einblende von 1,5 bis 2,5 Sekunden nicht zu
   hören); die Seite selbst rechnet keinen Ton mehr. Ohne Worker wie früher an Ort und Stelle. */
const VORLAUF_START = 0.35;
Kapelle.prototype.spiele = function (id, blende) {
  const k = this, S = stueck(id);
  if (!S || k.kommt === id) return;
  const nr = ++k.auftrag, saat = (Math.random() * 4294967296) >>> 0, werk = werkHolen();
  k.kommt = id;
  const los = fertig => {
    if (nr !== k.auftrag) return;                    // inzwischen ein anderes Stück gewählt oder angehalten
    k.kommt = null;
    const c = k.ctx, t = c.currentTime + 0.05 + (werk ? VORLAUF_START : 0);
    if (k.aktuell) { k.aktuell.beenden(t, blende || 1.5); k.alte.push(k.aktuell); }
    const sp = k.aktuell = new Spieler(c, k.ziel, S, saat, fertig);
    sp.starten(t, blende || 1.5);
    if (!werk) { sp.planen(t); sp.vorbereiten(t + 4, 12); k.laufen(); return; }
    sp.komponieren(t, true);
    let gestartet = false;
    const weiter = () => { if (!gestartet && nr === k.auftrag) { gestartet = true; k.laufen(); } };
    Promise.all([sp.hallLaden(false), sp.vorbereiten(t + 1.6)]).then(weiter, weiter);
    setTimeout(weiter, VORLAUF_START * 800);         // spätestens kurz vor dem Einsatz
  };
  if (!werk) { los(null); return; }
  imWerk({art: "raum", raum: S.raum, sr: k.ctx.sampleRate, saat}).then(los, () => los(null));
};
Kapelle.prototype.halt = function (blende) {
  const k = this, t = k.ctx.currentTime + 0.02;
  k.auftrag++; k.kommt = null;
  if (k.aktuell) { k.aktuell.beenden(t, blende || 0.6); k.alte.push(k.aktuell); k.aktuell = null; }
};
Kapelle.prototype.laufen = function () {
  const k = this;
  if (k.uhr) return;
  const takt = () => {
    k.uhr = null;
    const jetzt = k.ctx.currentTime;
    k.alte = k.alte.filter(s => { if (jetzt > s.ende + 0.3) { s.abbauen(); return false; } return true; });
    if (k.angehalten || k.ctx.state !== "running") { if (k.aktuell || k.alte.length) k.uhr = setTimeout(takt, 400); return; }
    if (k.aktuell) {
      k.aktuell.planen(jetzt + 1.2, true);
      k.aktuell.vorbereiten(jetzt + 6, 4);
      k.uhr = setTimeout(takt, k.aktuell.vorbereitet ? 200 : 90);
    } else if (k.alte.length) k.uhr = setTimeout(takt, 300);
  };
  k.uhr = setTimeout(takt, 0);
};
/* Zum Prüfen: ein Stück ohne Lautsprecher in einen Puffer spielen */
function rendern(id, sek, saat, sr, opt) {
  sr = sr || 48000; opt = opt || {};
  const c = new OfflineAudioContext(2, Math.round(sek * sr), sr), bus = c.createGain();
  bus.connect(c.destination);
  let S = stueck(id);
  if (opt.nur) { S = Object.assign({}, S, {spuren: {}}); for (const n of opt.nur) if (stueck(id).spuren[n]) S.spuren[n] = stueck(id).spuren[n]; }
  saat = saat == null ? 1 : saat;
  const fertig = opt.stueckweise ? {hall: hallDaten(sr, RAEUME[S.raum], zufall(saat ^ 0x5eed), 1), rauschen: rauschDaten(sr, saat)} : null;   // wie im Spiel mit Worker
  const sp = new Spieler(c, bus, S, saat, fertig);
  if (fertig) sp.hallLaden(true);
  if (opt.stufe) sp.festeStufe = opt.stufe;
  if (opt.spuren) for (const [n, s] of Object.entries(sp.spuren)) if (!opt.spuren.includes(n)) s.ein.gain.value = 0;
  if (opt.ohneHall) sp.hall.disconnect();
  if (opt.impuls) {                                  // Impulsantwort des Raums allein
    for (const s of Object.values(sp.spuren)) s.ein.gain.value = 0;
    const b = c.createBuffer(1, 4, sr); b.getChannelData(0)[0] = 1; const q = c.createBufferSource(); q.buffer = b; q.connect(sp.hall); q.start(0.5);
    sp.trocken.disconnect(); sp.aus.gain.value = 1; return c.startRendering();
  }
  sp.starten(0, 1.5);
  /* wie im Spiel: immer nur gut eine Sekunde im Voraus planen (sonst hingen Tausende wartende Knoten im Graphen) */
  sp.planen(1.2);
  for (let t = 1; t < sek; t += 1) c.suspend(t).then(() => { sp.planen(t + 1.2); c.resume(); });
  return c.startRendering();
}

root.MUSIK = {STIMMUNGEN, STUECKE, stueck, Kapelle, Spieler, rendern, _intern: {zupfRendern, trommelRendern, feuerGlut, feuerKnistern, notenLesen, akkordeLesen, leiterBauen, tonhoehe, hallDaten, rauschDaten, RAEUME, zufall, werkHolen, imWerk}};
/* Im Worker: Aufträge der Seite rechnen und die Abtastwerte ohne Kopie zurückgeben */
if (typeof window === "undefined" && typeof importScripts === "function" && typeof self !== "undefined") {
  self.onmessage = ev => {
    const a = ev.data;
    try {
      if (a.art === "z") {
        const r = ZUPF[a.instr] ? zupfRendern(a.instr, a.m, a.rr) : trommelRendern(a.m, a.rr);
        self.postMessage({id: a.id, sr: r.sr, x: r.x}, [r.x.buffer]);
      } else if (a.art === "raum") {
        const hall = hallDaten(a.sr, RAEUME[a.raum], zufall(a.saat ^ 0x5eed), 1), rauschen = rauschDaten(a.sr, a.saat);
        self.postMessage({id: a.id, hall, rauschen}, hall.map(x => x.buffer).concat([rauschen.buffer]));
      }
    } catch (e) { self.postMessage({id: a.id, fehler: String(e)}); }
  };
}
})(typeof window !== "undefined" ? window : globalThis);
