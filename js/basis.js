/* Stämmeguessr: kleine Helfer für die Seite. Die Weltdaten kommen aus dem veröffentlichten Karte259, das unter derselben
   Adresse liegt (Dennis 20.12.2026 04:59: eigenes Repo, aber nur ein Sammler). Ein eigener Abruf beim Spiel findet nicht statt. */
const DATEN = "/Karte259/data/";
const $ = id => document.getElementById(id);
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
/* melde(bytes) bekommt laufend, wie viel schon da ist, für den Ladebalken (Review A1). */
async function loadData(name, melde) {
  const r = await fetch(DATEN + name + ".json", {cache: "no-cache"});
  if (!r.ok) throw new Error(name + ": HTTP " + r.status);
  if (!melde || !r.body || !r.body.getReader || !window.TextDecoder) return r.json();
  const leser = r.body.getReader(), teile = [];
  let n = 0;
  for (;;) {
    const {done, value} = await leser.read();
    if (done) break;
    teile.push(value); n += value.length; melde(n);
  }
  const alles = new Uint8Array(n);
  let o = 0;
  teile.forEach(t => { alles.set(t, o); o += t.length; });
  return JSON.parse(new TextDecoder().decode(alles));
}
