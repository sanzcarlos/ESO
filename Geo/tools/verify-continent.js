"use strict";

/* Verifica los lugares de un continente contra Natural Earth y entre sí:
     node Geo/tools/verify-continent.js <continente> <carpeta-natural-earth>
   1) Ríos: distancia de cada vértice al río real (Natural Earth) con el mismo nombre.
   2) Lagos: el punto debe caer dentro del polígono del lago.
   3) Islas: el punto debe caer en una isla de Natural Earth (no en el continente grande).
   4) Solapamientos: pares de lugares tales que la ubicación real de uno queda dentro de la zona aceptada del otro
      (un clic correcto para A también puntuaría como correcto para B). */

const fs = require("fs");
const path = require("path");

const [, , name, dir] = process.argv;
const cfg = require(path.join(__dirname, "continents", name + ".js"));
const load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f + ".json"), "utf8"));

const R = 6371;
const rad = Math.PI / 180;
function km(a, b) {
  const [lo1, la1] = a, [lo2, la2] = b;
  const h = Math.sin(((la2 - la1) * rad) / 2) ** 2 + Math.cos(la1 * rad) * Math.cos(la2 * rad) * Math.sin(((lo2 - lo1) * rad) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Distancia punto-segmento en km (plano local equirrectangular)
function distSeg(p, a, b) {
  const k = Math.cos(p[1] * rad) * 111.195;
  const ax = (a[0] - p[0]) * k, ay = (a[1] - p[1]) * 111.195;
  const bx = (b[0] - p[0]) * k, by = (b[1] - p[1]) * 111.195;
  const dx = bx - ax, dy = by - ay;
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)) : 0;
  return Math.hypot(ax + t * dx, ay + t * dy);
}
const distLine = (p, pts) => {
  if (pts.length === 1) return km(p, pts[0]);
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) best = Math.min(best, distSeg(p, pts[i], pts[i + 1]));
  return best;
};
// Se muestrea la geometría A cada ~40 km y se mide contra la geometría B
function sample(pts) {
  if (pts.length === 1) return pts;
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const n = Math.max(1, Math.ceil(km(pts[i], pts[i + 1]) / 40));
    for (let k = 0; k < n; k++) out.push([pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * k) / n, pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * k) / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function inRing(x, y, ring) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const inPoly = (x, y, poly) => inRing(x, y, poly[0]) && !poly.slice(1).some((h) => inRing(x, y, h));
const polysOf = (g) => (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []);

const rivers = load("rivers").features;
const lakes = load("lakes").features;
const land = load("land").features;
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

let problems = 0;
const warn = (m) => { problems++; console.log("  ! " + m); };

console.log("== 1) Ríos y lagos contra Natural Earth ==");
for (const p of cfg.places) {
  if (p.cat !== "R") continue;
  const key = p.name.replace(/ (River|Lake)|Lake |^Lake /g, "").trim();
  if (/Lake/.test(p.name)) {
    const cand = lakes.filter((f) => norm(f.properties.name || "").includes(norm(key)));
    if (!cand.length) { console.log(`  ? ${p.name}: no hay lago "${key}" en Natural Earth`); continue; }
    const polys = cand.flatMap((f) => polysOf(f.geometry));
    const out = p.pts.filter(([x, y]) => !polys.some((poly) => inPoly(x, y, poly)));
    // Distancia al borde más cercano para los puntos que quedan fuera
    const edge = (pt) => Math.min(...polys.flatMap((poly) => poly[0].slice(1).map((c, i) => distSeg(pt, poly[0][i], c))));
    console.log(`  ${out.length ? "x" : "ok"} ${p.name}: ${p.pts.length - out.length}/${p.pts.length} puntos dentro del lago` + (out.length ? ` (fuera: ${out.map((q) => `${q} a ${edge(q).toFixed(0)} km`).join("; ")})` : ""));
    if (out.length) warn(`${p.name}: punto(s) fuera del lago`);
    continue;
  }
  const lines = rivers.filter((f) => norm(f.properties.name || "").includes(norm(key)) || norm(f.properties.name_alt || "").includes(norm(key)) || norm(f.properties.name_en || "").includes(norm(key)))
    .flatMap((f) => (f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates));
  if (!lines.length) { console.log(`  ? ${p.name}: sin río "${key}" en Natural Earth`); continue; }
  const dist = (pt) => Math.min(...lines.map((l) => distLine(pt, l)));
  const ds = sample(p.pts).map(dist);
  const max = Math.max(...ds);
  const mean = ds.reduce((a, b) => a + b, 0) / ds.length;
  console.log(`  ${max > p.tol ? "x" : "ok"} ${p.name}: desvío medio ${mean.toFixed(0)} km, máximo ${max.toFixed(0)} km (tol ${p.tol})`);
  if (max > p.tol) warn(`${p.name}: la línea se aparta ${max.toFixed(0)} km del río real`);
}

console.log("\n== 2) Islas (deben estar en una isla pequeña, no en el continente) ==");
const bigLand = land.map((f) => polysOf(f.geometry)).flat().sort((a, b) => b[0].length - a[0].length)[0];
for (const p of cfg.places) {
  if (p.cat !== "I") continue;
  const pol = land.flatMap((f) => polysOf(f.geometry));
  const hit = p.pts.filter(([x, y]) => pol.some((poly) => inPoly(x, y, poly) && poly !== bigLand));
  console.log(`  ${hit.length === p.pts.length ? "ok" : "x"} ${p.name}: ${hit.length}/${p.pts.length} puntos en isla`);
  if (hit.length !== p.pts.length) {
    // Islas diminutas (Seychelles, Mauricio) pueden faltar en la escala 1:50m: se mide a la isla más cercana
    const d = Math.min(...pol.flatMap((poly) => poly[0].map((c) => km(p.pts[0], c))));
    console.log(`      distancia a la costa 1:50m más cercana: ${d.toFixed(0)} km`);
    if (d > p.tol) warn(`${p.name}: no hay isla cerca del punto`);
  }
}

console.log("\n== 2b) Regiones y picos reales de Natural Earth ==");
const regions = load("regions").features;
const peaks = load("peaks").features;
for (const p of cfg.places) {
  if (p.peak) {
    const f = peaks.find((q) => (q.properties.name || "").includes(p.peak));
    if (!f) continue;
    const dk = km(p.pts[0], f.geometry.coordinates);
    console.log(`  ${dk <= p.tol / 2 ? "ok" : "x"} ${p.name}: a ${dk.toFixed(1)} km del pico real (${f.geometry.coordinates.map((v) => v.toFixed(2))})`);
    if (dk > p.tol / 2) warn(`${p.name}: pico mal situado`);
  }
  if (!p.region) continue;
  const feats = regions.filter((f) => f.geometry && p.region.test(f.properties.NAME || ""));
  if (!feats.length) { console.log(`  ? ${p.name}: sin región en Natural Earth`); continue; }
  const pol = feats.flatMap((f) => polysOf(f.geometry));
  const inside = sample(p.pts).filter(([x, y]) => pol.some((poly) => inPoly(x, y, poly)));
  const total = sample(p.pts).length;
  const edge = (pt) => Math.min(...pol.flatMap((poly) => poly[0].map((c, i) => distSeg(pt, poly[0][i], poly[0][(i + 1) % poly[0].length]))));
  const out = sample(p.pts).filter(([x, y]) => !pol.some((poly) => inPoly(x, y, poly)));
  const worst = out.length ? Math.max(...out.map(edge)) : 0;
  console.log(`  ${worst > p.tol ? "x" : "ok"} ${p.name}: ${Math.round((inside.length / total) * 100)} % dentro de la región real${out.length ? `; lo que sale se aparta como mucho ${worst.toFixed(0)} km (tol ${p.tol})` : ""}`);
  if (worst > p.tol) warn(`${p.name}: fuera de su región real`);
}

console.log("\n== 3) Solapamientos (clic correcto en A también válido para B) ==");
const geo = cfg.places.map((p) => ({ ...p, s: sample(p.pts) }));
const rows = [];
for (let i = 0; i < geo.length; i++) {
  for (let j = 0; j < geo.length; j++) {
    if (i === j) continue;
    const a = geo[i], b = geo[j];
    // Fracción de la ubicación real de A que quedaría aceptada como B
    const inside = a.s.filter((pt) => distLine(pt, b.pts) <= b.tol).length / a.s.length;
    if (inside > 0) rows.push({ a: a.name, b: b.name, inside, tolA: a.tol, tolB: b.tol });
  }
}
rows.sort((x, y) => y.inside - x.inside);
const seen = new Set();
for (const r of rows) {
  const key = [r.a, r.b].sort().join("|");
  const back = rows.find((x) => x.a === r.b && x.b === r.a);
  if (seen.has(key)) continue;
  seen.add(key);
  const pct = (v) => `${Math.round(v * 100)} %`;
  const allowed = (cfg.overlaps || []).some(([x, y]) => (x === r.a && y === r.b) || (x === r.b && y === r.a));
  const serious = !allowed && (r.inside >= 0.5 || (back && back.inside >= 0.5));
  console.log(`  ${serious ? "x" : allowed ? "=" : "~"} ${r.a} -> ${r.b}: ${pct(r.inside)}${back ? `   | ${r.b} -> ${r.a}: ${pct(back.inside)}` : ""}`);
  if (serious) problems++;
}
console.log(`\n${problems} problema(s)`);
