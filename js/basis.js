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
async function loadData(name) {
  const r = await fetch(DATEN + name + ".json", {cache: "no-cache"});
  if (!r.ok) throw new Error(name + ": HTTP " + r.status);
  return r.json();
}
