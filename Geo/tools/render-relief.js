"use strict";

/* Convierte los SVG de relieve que genera build-continent.js en las texturas WebP del mapa:
     node Geo/tools/render-relief.js <continente> <carpeta-natural-earth> [ancho=1100] [calidad=0.8]
   Lee <carpeta>/relief-<prefijo>-land.svg y -sea.svg y escribe Geo/assets/<prefijo>-land.webp y -sea.webp.
   No necesita librerías: usa Chrome o Edge sin interfaz para rasterizar. Después, vuelve a ejecutar
   build-continent.js para que el mapa use las texturas. */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const [, , name, dir, widthArg, qualityArg] = process.argv;
if (!name || !dir) {
  console.error("Uso: node render-relief.js <continente> <carpeta-natural-earth> [ancho] [calidad]");
  process.exit(1);
}
const cfg = require(path.join(__dirname, "continents", name + ".js"));
const outDir = path.join(__dirname, "..", "assets");
const width = Number(widthArg) || 1100;
const quality = Number(qualityArg) || 0.8;

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const browser = candidates.find((p) => fs.existsSync(p));
if (!browser) {
  console.error("No se encuentra Chrome ni Edge. Indica la ruta con la variable CHROME_PATH.");
  process.exit(1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "relief-"));

for (const kind of ["land", "sea"]) {
  const svg = fs.readFileSync(path.join(dir, `relief-${cfg.prefix}-${kind}.svg`), "utf8");
  const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  const height = Math.round((width * h) / w);
  const b64 = Buffer.from(svg).toString("base64");
  const page = path.join(tmp, `${kind}.html`);
  // El SVG va incrustado como data URL: así el canvas no queda "contaminado" y se puede exportar
  fs.writeFileSync(
    page,
    `<!DOCTYPE html><meta charset="utf-8"><body><textarea id="out"></textarea><script>
const img = new Image();
img.onload = () => {
  const c = document.createElement("canvas");
  c.width = ${width}; c.height = ${height};
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, ${width}, ${height});
  document.getElementById("out").textContent = c.toDataURL("image/webp", ${quality});
};
img.onerror = () => { document.getElementById("out").textContent = "ERROR"; };
img.src = "data:image/svg+xml;base64,${b64}";
</script></body>`
  );
  const res = spawnSync(
    browser,
    [
      "--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
      `--user-data-dir=${path.join(tmp, "profile-" + kind)}`,
      "--virtual-time-budget=20000", "--dump-dom", "file:///" + page.replace(/\\/g, "/"),
    ],
    { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, timeout: 180000 }
  );
  const m = (res.stdout || "").match(/<textarea id="out">data:image\/webp;base64,([^<]+)<\/textarea>/);
  if (!m) {
    console.error(`No se pudo renderizar ${kind}: ${res.error ? res.error.message : (res.stdout || "").slice(0, 200)}`);
    process.exit(1);
  }
  const file = path.join(outDir, `${cfg.prefix}-${kind}.webp`);
  fs.writeFileSync(file, Buffer.from(m[1], "base64"));
  console.log(`${path.basename(file)}: ${width}x${height}px, ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}
fs.rmSync(tmp, { recursive: true, force: true });
