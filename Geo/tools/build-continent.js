"use strict";

/* Genera los datos de un continente para el quiz del mapa a partir de Natural Earth (dominio público):
     node Geo/tools/build-continent.js <continente> <carpeta-con-los-geojson>
   Lee Geo/tools/continents/<continente>.js y escribe Geo/assets/<prefijo>-data.js y <prefijo>-map.js.
   Ficheros esperados en la carpeta: land, lakes, rivers, borders, regions .json (ver README). */

const fs = require("fs");
const path = require("path");

const [, , name, dir] = process.argv;
if (!name || !dir) {
  console.error("Uso: node build-continent.js <continente> <carpeta-natural-earth>");
  process.exit(1);
}
const cfg = require(path.join(__dirname, "continents", name + ".js"));
const outDir = path.join(__dirname, "..", "assets");
const load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f + ".json"), "utf8"));

const R = 6371;
const rad = Math.PI / 180;
const [lon0, lat0] = cfg.center.map((v) => v * rad);

// Proyección acimutal equivalente de Lambert (unidades: km desde el centro)
function project(lon, lat) {
  const l = lon * rad;
  const p = lat * rad;
  const c = Math.cos(p) * Math.cos(l - lon0);
  const den = 1 + Math.sin(lat0) * Math.sin(p) + Math.cos(lat0) * c;
  const k = Math.sqrt(2 / Math.max(den, 1e-9));
  return [R * k * Math.cos(p) * Math.sin(l - lon0), -R * k * (Math.cos(lat0) * Math.sin(p) - Math.sin(lat0) * c)];
}

// Encuadre: caja que contiene el rectángulo lon/lat indicado
const [[lonA, lonB], [latA, latB]] = cfg.view;
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
for (let i = 0; i <= 200; i++) {
  const t = i / 200;
  for (const [lo, la] of [
    [lonA + (lonB - lonA) * t, latA], [lonA + (lonB - lonA) * t, latB],
    [lonA, latA + (latB - latA) * t], [lonB, latA + (latB - latA) * t],
  ]) {
    const [x, y] = project(lo, la);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
}
const scale = cfg.width / (maxX - minX);
const W = cfg.width;
const H = Math.round((maxY - minY) * scale);
const kmPerPx = 1 / scale;
const px = (lon, lat) => {
  const [x, y] = project(lon, lat);
  return [(x - minX) * scale, (y - minY) * scale];
};

/* ---------- Geometría ---------- */
const rings = (g) => {
  if (!g) return [];
  if (g.type === "Polygon") return [g.coordinates];
  if (g.type === "MultiPolygon") return g.coordinates;
  return [];
};
const lines = (g) => {
  if (!g) return [];
  if (g.type === "LineString") return [g.coordinates];
  if (g.type === "MultiLineString") return g.coordinates;
  return [];
};

// Densifica los tramos largos (la proyección curva las rectas) antes de proyectar
function densify(ring, step = 1) {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    out.push(a);
    const b = ring[i + 1];
    if (!b) break;
    const n = Math.min(60, Math.floor(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / step));
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / (n + 1), a[1] + ((b[1] - a[1]) * k) / (n + 1)]);
  }
  return out;
}

const M = 40; // margen del recorte (px)
function clipRing(pts) {
  const edges = [
    (p) => p[0] >= -M, (p) => p[0] <= W + M, (p) => p[1] >= -M, (p) => p[1] <= H + M,
  ];
  const cut = (a, b, i) => {
    const lim = [-M, W + M, -M, H + M][i];
    const axis = i < 2 ? 0 : 1;
    const t = (lim - a[axis]) / (b[axis] - a[axis]);
    return axis === 0 ? [lim, a[1] + (b[1] - a[1]) * t] : [a[0] + (b[0] - a[0]) * t, lim];
  };
  let out = pts;
  for (let i = 0; i < 4 && out.length; i++) {
    const inp = out;
    out = [];
    for (let j = 0; j < inp.length; j++) {
      const cur = inp[j];
      const prev = inp[(j + inp.length - 1) % inp.length];
      if (edges[i](cur)) {
        if (!edges[i](prev)) out.push(cut(prev, cur, i));
        out.push(cur);
      } else if (edges[i](prev)) out.push(cut(prev, cur, i));
    }
  }
  return out;
}

// Recorte de líneas: se parten los trazos al salir de la caja
function clipLine(pts) {
  const inside = (p) => p[0] >= -M && p[0] <= W + M && p[1] >= -M && p[1] <= H + M;
  const res = [];
  let cur = [];
  for (const p of pts) {
    if (inside(p)) cur.push(p);
    else if (cur.length) { res.push(cur); cur = []; }
  }
  if (cur.length) res.push(cur);
  return res;
}

function simplify(pts, eps) {
  if (pts.length < 3) return pts;
  const a0 = pts[0], z = pts[pts.length - 1];
  if (a0[0] === z[0] && a0[1] === z[1] && pts.length > 3) {
    const mid = pts.length >> 1;
    return simplify(pts.slice(0, mid + 1), eps).concat(simplify(pts.slice(mid), eps).slice(1));
  }
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    let dmax = 0, idx = -1;
    const [ax, ay] = pts[s];
    const [bx, by] = pts[e];
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1e-9;
    for (let i = s + 1; i < e; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len;
      if (d > dmax) { dmax = d; idx = i; }
    }
    if (dmax > eps) { keep[idx] = 1; stack.push([s, idx], [idx, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// Trazado relativo con 1 decimal sin acumular error de redondeo
function d(parts, closed) {
  let s = "";
  for (const pts of parts) {
    if (pts.length < 2) continue;
    let cx = Math.round(pts[0][0] * 10) / 10;
    let cy = Math.round(pts[0][1] * 10) / 10;
    s += `M${cx} ${cy}l`;
    const seg = [];
    for (let i = 1; i < pts.length; i++) {
      const dx = Math.round((pts[i][0] - cx) * 10) / 10;
      const dy = Math.round((pts[i][1] - cy) * 10) / 10;
      cx += dx; cy += dy;
      cx = Math.round(cx * 10) / 10; cy = Math.round(cy * 10) / 10;
      if (dx || dy) seg.push(`${dx} ${dy}`);
    }
    s += seg.join(" ") + (closed ? "z" : "");
  }
  return s;
}

const inBox = (coords, pad = 5) => {
  const xs = [], ys = [];
  const walk = (a) => (typeof a[0] === "number" ? (xs.push(a[0]), ys.push(a[1])) : a.forEach(walk));
  walk(coords);
  return Math.max(...xs) >= lonA - pad && Math.min(...xs) <= lonB + pad && Math.max(...ys) >= latA - pad && Math.min(...ys) <= latB + pad;
};

function polys(features, eps = 0.6, filter) {
  const parts = [];
  for (const f of features) {
    if (filter && !filter(f)) continue;
    for (const poly of rings(f.geometry)) {
      if (!inBox(poly)) continue;
      for (const ring of poly) {
        const p = clipRing(densify(ring).map(([lo, la]) => px(lo, la)));
        const s = simplify(p, eps);
        if (s.length >= 3) parts.push(s);
      }
    }
  }
  return parts;
}

function strokes(features, eps = 0.6, filter) {
  const parts = [];
  for (const f of features) {
    if (filter && !filter(f)) continue;
    for (const ln of lines(f.geometry)) {
      if (!inBox(ln)) continue;
      for (const seg of clipLine(densify(ln).map(([lo, la]) => px(lo, la)))) parts.push(simplify(seg, eps));
    }
  }
  return parts;
}

/* ---------- Capas ---------- */
const land = load("land").features;
const lakes = load("lakes").features;
const rivers = load("rivers").features;
const borders = load("borders").features;
const regions = load("regions").features;
const optional = (f) => (fs.existsSync(path.join(dir, f + ".json")) ? load(f).features : []);
const peaks = optional("peaks");
const glaciers = optional("glaciers");

const landD = d(polys(land, 0.5), true);
const lakesD = d(polys(lakes, 0.4), true);
const riversD = d(strokes(rivers, 0.5, (f) => !/Lake Centerline/.test(f.properties.featurecla)), false);
const bordersD = d(strokes(borders, 0.7), false);

const regionLayer = (cls, fill) => {
  const set = regions.filter((f) => cls.includes(f.properties.FEATURECLA) && f.geometry);
  const dd = d(polys(set, 1.2), true);
  return dd ? `<path d="${dd}" fill="${fill}"/>` : "";
};

// Gratícula cada 10 grados
const grat = [];
for (let lo = Math.ceil(lonA / 10) * 10 - 10; lo <= lonB + 10; lo += 10) {
  const l = [];
  for (let la = latA - 10; la <= latB + 10; la += 2) l.push(px(lo, la));
  grat.push(...clipLine(l));
}
for (let la = Math.ceil(latA / 10) * 10 - 10; la <= latB + 10; la += 10) {
  const l = [];
  for (let lo = lonA - 10; lo <= lonB + 10; lo += 2) l.push(px(lo, la));
  grat.push(...clipLine(l));
}
const gratD = d(grat, false);

// Si existen las texturas de relieve (assets/<prefijo>-land.webp y -sea.webp) se usan como fondo; si no, manchas vectoriales
const textured = ["land", "sea"].every((n) => fs.existsSync(path.join(outDir, `${cfg.prefix}-${n}.webp`)));
const texId = `${cfg.prefix}-land-tex`;

const markupTex = [
  `<defs>`,
  `<path id="${cfg.prefix}-land" d="${landD}"/>`,
  `<pattern id="${texId}" patternUnits="userSpaceOnUse" width="${W}" height="${H}"><image width="${W}" height="${H}" preserveAspectRatio="none" href="assets/${cfg.prefix}-land.webp"/></pattern>`,
  `</defs>`,
  `<image width="${W}" height="${H}" preserveAspectRatio="none" href="assets/${cfg.prefix}-sea.webp"/>`,
  `<path d="${gratD}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".8" vector-effect="non-scaling-stroke"/>`,
  `<use href="#${cfg.prefix}-land" fill="url(#${texId})"/>`,
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round">`,
  `<path d="${bordersD}" stroke="#4a4a52" stroke-opacity=".75" stroke-width=".9" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/>`,
  `<path d="${lakesD}" fill="#bfdcec" stroke="#2a2f36" stroke-width=".9" vector-effect="non-scaling-stroke"/>`,
  `<path d="${riversD}" stroke="#2468b0" stroke-width="1.1" vector-effect="non-scaling-stroke"/>`,
  `<use href="#${cfg.prefix}-land" stroke="#2a2f36" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`,
  `</g>`,
].join("\n");

const markupVec = [
  `<defs>`,
  `<linearGradient id="${cfg.prefix}-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfdcec"/><stop offset="1" stop-color="#a9cfe6"/></linearGradient>`,
  `<path id="${cfg.prefix}-land" d="${landD}"/>`,
  `<clipPath id="${cfg.prefix}-landclip"><use href="#${cfg.prefix}-land"/></clipPath>`,
  `</defs>`,
  `<rect width="${W}" height="${H}" fill="url(#${cfg.prefix}-sea)"/>`,
  `<path d="${gratD}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".8" vector-effect="non-scaling-stroke"/>`,
  `<use href="#${cfg.prefix}-land" fill="#e6e8c4"/>`,
  `<g clip-path="url(#${cfg.prefix}-landclip)">`,
  regionLayer(["Plateau", "Plain"], "rgba(196,170,110,.28)"),
  regionLayer(["Desert"], "rgba(235,205,120,.42)"),
  regionLayer(["Range/mtn"], "rgba(150,100,60,.38)"),
  `</g>`,
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round">`,
  `<path d="${bordersD}" stroke="#4a4a52" stroke-opacity=".7" stroke-width=".9" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/>`,
  `<path d="${lakesD}" fill="#bfdcec" stroke="#2a2f36" stroke-width=".9" vector-effect="non-scaling-stroke"/>`,
  `<path d="${riversD}" stroke="#2468b0" stroke-width="1.1" vector-effect="non-scaling-stroke"/>`,
  `<use href="#${cfg.prefix}-land" stroke="#2a2f36" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`,
  `</g>`,
].join("\n");
const markup = textured ? markupTex : markupVec;

/* ---------- Relieve: imágenes de origen para render-relief.js ---------- */
const blob = (cls) => regions.filter((f) => cls.includes(f.properties.FEATURECLA) && f.geometry);
const regD = (cls, eps = 1.5) => d(polys(blob(cls), eps), true);
const peakDots = peaks
  .filter((f) => Number.isFinite(f.properties.elevation) && f.properties.elevation >= 1200)
  .map((f) => ({ e: f.properties.elevation, p: px(f.geometry.coordinates[0], f.geometry.coordinates[1]) }))
  .filter(({ p }) => p[0] > -50 && p[0] < W + 50 && p[1] > -50 && p[1] < H + 50)
  .map(({ e, p }) => {
    const r = 40 + e / 80;
    const hi = e >= 4500;
    return `<circle cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="${r.toFixed(0)}" fill="url(#${hi ? "pkw" : "pk"})"/>`;
  })
  .join("");
const reliefLand = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">`,
  `<defs>`,
  `<filter id="b1" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="34"/></filter>`,
  `<filter id="b2" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="55"/></filter>`,
  `<radialGradient id="pk"><stop offset="0" stop-color="#8c5d30" stop-opacity=".45"/><stop offset="1" stop-color="#8c5d30" stop-opacity="0"/></radialGradient>`,
  `<radialGradient id="pkw"><stop offset="0" stop-color="#f4f1ea" stop-opacity=".85"/><stop offset=".4" stop-color="#a98259" stop-opacity=".5"/><stop offset="1" stop-color="#7a4a22" stop-opacity="0"/></radialGradient>`,
  `</defs>`,
  `<rect width="${W}" height="${H}" fill="#a9d18f"/>`,
  `<g filter="url(#b2)">`,
  `<path d="${regD(["Plain", "Lowland", "Basin", "Delta", "Wetlands", "Valley", "Depression"])}" fill="#79bc66" fill-opacity=".75"/>`,
  `<path d="${regD(["Tundra"])}" fill="#cdd9b8" fill-opacity=".9"/>`,
  `<path d="${regD(["Plateau", "Foothills"])}" fill="#d9c58a" fill-opacity=".8"/>`,
  `<path d="${regD(["Desert"])}" fill="#eed78c" fill-opacity=".92"/>`,
  `</g>`,
  `<g filter="url(#b1)">`,
  `<path d="${regD(["Range/mtn"], 1)}" fill="#b58957" fill-opacity=".6"/>`,
  peakDots,
  `<path d="${d(polys(glaciers, 1.5), true)}" fill="#f2f4f6" fill-opacity=".95"/>`,
  `</g>`,
  `</svg>`,
].join("\n");
const reliefSea = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">`,
  `<defs>`,
  `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3cbe3"/><stop offset="1" stop-color="#86b5d6"/></linearGradient>`,
  `<filter id="h1" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="90"/></filter>`,
  `<filter id="h2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="35"/></filter>`,
  `<path id="l" d="${landD}"/>`,
  `</defs>`,
  `<rect width="${W}" height="${H}" fill="url(#g)"/>`,
  `<use href="#l" fill="#cfe6f3" stroke="#cfe6f3" stroke-width="300" stroke-linejoin="round" filter="url(#h1)"/>`,
  `<use href="#l" fill="#e4f1f8" stroke="#e4f1f8" stroke-width="90" stroke-linejoin="round" filter="url(#h2)"/>`,
  `</svg>`,
].join("\n");
fs.writeFileSync(path.join(dir, `relief-${cfg.prefix}-land.svg`), reliefLand);
fs.writeFileSync(path.join(dir, `relief-${cfg.prefix}-sea.svg`), reliefSea);

/* ---------- Lugares ---------- */
const features = cfg.places.map((p, i) => {
  const pts = p.pts.map(([lo, la]) => px(lo, la).map((v) => Math.round(v * 10) / 10));
  return { id: i + 1, name: p.name, cat: p.cat, tol: Math.round((p.tol / kmPerPx) * 10) / 10, pts };
});

fs.writeFileSync(
  path.join(outDir, `${cfg.prefix}-data.js`),
  `/* Datos del quiz de ${cfg.title}: coordenadas en píxeles del mapa (${W}×${H}). Cargado como script clásico para funcionar también con file:// */\n` +
    `window.QUIZ_DATA = ${JSON.stringify({ kmPerPx, w: W, h: H, f: features })};\n`
);
fs.writeFileSync(
  path.join(outDir, `${cfg.prefix}-map.js`),
  `/* Mapa base de ${cfg.title} (vectorial): costas, lagos, ríos, fronteras y gratícula; relieve y desiertos como manchas de color.\n` +
    `   Proyección acimutal equivalente de Lambert. Generado a partir de Natural Earth (dominio público).\n` +
    `   Se carga como script clásico para funcionar también con file://. */\n` +
    `window.QUIZ_MAP_MARKUP = ${JSON.stringify(markup)};\n`
);
console.log(`${cfg.prefix}: ${W}x${H}px, ${kmPerPx.toFixed(2)} km/px, ${features.length} lugares, mapa ${(markup.length / 1024).toFixed(0)} KB${textured ? " (con texturas de relieve)" : " (vectorial; ejecuta render-relief.js para crear las texturas)"}`);

/* ---------- Comprobaciones: los puntos puntuales deben caer donde toca ---------- */
function inPoly(x, y, ring) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const landPolys = [];
for (const f of land) for (const poly of rings(f.geometry)) landPolys.push(poly);
const onLand = (lo, la) => landPolys.some((poly) => inPoly(lo, la, poly[0]) && !poly.slice(1).some((h) => inPoly(lo, la, h)));
for (const p of cfg.places) {
  if (p.cat === "W") continue;
  const bad = p.pts.filter(([lo, la]) => !onLand(lo, la));
  if (bad.length && !p.water) console.warn(`  AVISO ${p.name}: ${bad.length} punto(s) fuera de tierra`, JSON.stringify(bad));
}
