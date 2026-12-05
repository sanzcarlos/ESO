"use strict";

/* Historial de pruebas del quiz de mapas. Vive solo en este navegador (localStorage): no se envía a ningún
   servidor. Se puede descargar como .json y volver a cargar. Requiere quiz-utils.js. Recibe cada prueba
   terminada mediante el evento "quiz:finished" que lanza quiz.js. */

const HIST_KEY = CFG.key + "History";
const HIST_MAX = 1000;

function loadHistory() {
  try {
    const raw = JSON.parse(store.get(HIST_KEY) || "[]");
    return Array.isArray(raw) ? raw.map(sanitizeAttempt).filter(Boolean) : [];
  } catch { return []; }
}

function saveHistory(list) {
  const sorted = list.sort((a, b) => a.date.localeCompare(b.date)).slice(-HIST_MAX);
  store.set(HIST_KEY, JSON.stringify(sorted));
  return sorted;
}

// Valida un registro (también los importados desde un archivo): nunca se confía en su contenido
function sanitizeAttempt(a) {
  if (!a || typeof a !== "object") return null;
  const n = Number(a.n);
  const ok = Number(a.ok);
  const limit = Number(a.limit);
  const used = Number(a.used);
  const date = new Date(typeof a.date === "string" ? a.date : NaN);
  if (!Number.isInteger(n) || n < 1 || n > TOTAL) return null;
  if (!Number.isInteger(ok) || ok < 0 || ok > n) return null;
  if (!Number.isFinite(limit) || limit < 1 || limit > 86400) return null;
  if (!Number.isFinite(used) || used < 0 || used > limit + 5) return null;
  if (Number.isNaN(date.getTime())) return null;
  const id = typeof a.id === "string" && /^[\w-]{1,40}$/.test(a.id) ? a.id : null;
  if (!id) return null;
  const cats = {};
  for (const c of Object.keys(CATS)) {
    const v = a.cats?.[c];
    if (Array.isArray(v) && v.length === 2 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= TOTAL) && v[0] <= v[1]) cats[c] = [v[0], v[1]];
  }
  return { id, date: date.toISOString(), n, ok, limit: Math.round(limit), used: Math.round(used), timeout: a.timeout === true, cats };
}

function recordAttempt({ qs, results, ok, timeout, limit, startedAt }) {
  const cats = {};
  for (const f of qs) {
    cats[f.cat] ??= [0, 0];
    cats[f.cat][1]++;
    if (results.get(f.id).ok) cats[f.cat][0]++;
  }
  saveHistory([...loadHistory(), {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    date: new Date().toISOString(),
    n: qs.length,
    ok,
    limit,
    used: Math.min(limit, Math.round((Date.now() - startedAt) / 1000)),
    timeout,
    cats,
  }]);
}

document.addEventListener("quiz:finished", (e) => recordAttempt(e.detail));

const pctOf = (a) => Math.round((a.ok / a.n) * 100);

function renderHistory() {
  const list = loadHistory().sort((a, b) => a.date.localeCompare(b.date));
  const summary = $("hist-summary");
  const chart = $("hist-chart");
  const table = $("hist-table");

  if (!list.length) {
    summary.textContent = "Todavía no hay pruebas guardadas. Completa un ejercicio o carga un historial descargado.";
    chart.replaceChildren();
    table.replaceChildren();
    $("histDownload").disabled = true;
    $("histClear").disabled = true;
    return;
  }
  $("histDownload").disabled = false;
  $("histClear").disabled = false;

  const avg = (arr) => Math.round(arr.reduce((s, a) => s + pctOf(a), 0) / arr.length);
  const best = Math.max(...list.map(pctOf));
  let trend = "";
  if (list.length >= 4) {
    const half = Math.floor(list.length / 2);
    const diff = avg(list.slice(-half)) - avg(list.slice(0, half));
    trend = diff === 0 ? " · Evolución: estable" : ` · Evolución: ${diff > 0 ? "+" : ""}${diff} puntos (últimas ${half} frente a las primeras ${half})`;
  }
  summary.textContent = `${list.length} ${list.length === 1 ? "prueba" : "pruebas"} · Media: ${avg(list)} % · Mejor: ${best} %${trend}`;

  drawHistoryChart(chart, list.slice(-60));

  // La fecha es la cabecera de cada fila; en contenedores estrechos las demás celdas muestran su etiqueta (data-label)
  const cols = ["Lugares", "Aciertos", "%", "Tiempo"];
  const head = h("thead", {}, h("tr", {}, ...["Fecha", ...cols].map((t) => h("th", { scope: "col", textContent: t }))));
  const body = h("tbody", {}, ...[...list].reverse().map((a) => {
    const cells = [String(a.n), `${a.ok} / ${a.n}`, `${pctOf(a)} %`, `${fmtTime(a.used)} / ${fmtTime(a.limit)}${a.timeout ? " ⏰" : ""}`];
    return h("tr", {},
      h("th", { scope: "row", textContent: fmtDate(a.date) }),
      ...cells.map((t, i) => h("td", { textContent: t, dataset: { label: cols[i] } })),
    );
  }));
  table.replaceChildren(h("table", {},
    h("caption", { id: "hist-caption", className: "visually-hidden", textContent: "Pruebas realizadas, de la más reciente a la más antigua" }),
    head, body));
}

// Gráfico de evolución (% de aciertos por prueba); la tabla de debajo contiene los mismos datos
function drawHistoryChart(host, list) {
  const W = 600;
  const H = 180;
  const m = { l: 34, r: 10, t: 10, b: 20 };
  const iw = W - m.l - m.r;
  const ih = H - m.t - m.b;
  const x = (i) => m.l + (list.length === 1 ? iw / 2 : (i / (list.length - 1)) * iw);
  const y = (p) => m.t + ih - (p / 100) * ih;

  const s = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", class: "chart",
    "aria-label": `Evolución del porcentaje de aciertos en las últimas ${list.length} pruebas: de ${pctOf(list[0])} % a ${pctOf(list.at(-1))} %.` });
  for (const p of [0, 25, 50, 75, 100]) {
    svgEl("line", { x1: m.l, x2: W - m.r, y1: y(p), y2: y(p), class: "grid" }, s);
    svgEl("text", { x: m.l - 6, y: y(p) + 4, "text-anchor": "end", class: "lbl" }, s).textContent = `${p}`;
  }
  svgEl("polyline", { points: list.map((a, i) => `${x(i)},${y(pctOf(a))}`).join(" "), class: "line", fill: "none" }, s);
  list.forEach((a, i) => {
    const c = svgEl("circle", { cx: x(i), cy: y(pctOf(a)), r: 4, class: "dot" }, s);
    svgEl("title", {}, c).textContent = `${fmtDate(a.date)}: ${a.ok}/${a.n} (${pctOf(a)} %)`;
  });
  svgEl("text", { x: m.l, y: H - 4, class: "lbl" }, s).textContent = fmtDate(list[0].date);
  if (list.length > 1) svgEl("text", { x: W - m.r, y: H - 4, "text-anchor": "end", class: "lbl" }, s).textContent = fmtDate(list.at(-1).date);
  host.replaceChildren(s);
}

function histStatus(msg) { $("hist-status").textContent = msg; }

// El botón abre el diálogo con command="show-modal"; este manejador solo prepara el contenido (y abre
// el diálogo a mano en navegadores sin órdenes declarativas). Cerrar es un botón de <form method="dialog">.
$("btnHistory").addEventListener("click", () => {
  histStatus("");
  resetClearButton();
  renderHistory();
  if (!("commandForElement" in HTMLButtonElement.prototype)) openModal($("history"));
});

$("histDownload").addEventListener("click", () => {
  const list = loadHistory();
  const payload = { app: `eso-${CFG.slug}-quiz`, version: 1, exported: new Date().toISOString(), attempts: list };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = h("a", { href: url, download: `eso-${CFG.slug}-historial-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  histStatus(`Descargadas ${list.length} pruebas.`);
});

$("histLoad").addEventListener("click", () => $("histFile").click());

$("histFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { histStatus("El archivo es demasiado grande."); return; }
  try {
    const data = JSON.parse(await file.text());
    const incoming = Array.isArray(data) ? data : data?.attempts;
    if (!Array.isArray(incoming)) throw new Error("formato");
    const valid = incoming.map(sanitizeAttempt).filter(Boolean);
    if (!valid.length) throw new Error("vacío");
    const current = loadHistory();
    const known = new Set(current.map((a) => a.id));
    const fresh = valid.filter((a) => !known.has(a.id));
    saveHistory([...current, ...fresh]);
    renderHistory();
    const skipped = incoming.length - valid.length;
    histStatus(`Cargadas ${fresh.length} pruebas nuevas${valid.length - fresh.length ? `, ${valid.length - fresh.length} ya existían` : ""}${skipped ? `, ${skipped} no válidas descartadas` : ""}.`);
  } catch {
    histStatus("No se pudo cargar: el archivo no es un historial válido.");
  }
});

// Borrar pide una segunda pulsación para evitar pérdidas accidentales
let clearArmed = false;
function resetClearButton() {
  clearArmed = false;
  $("histClear").textContent = "Borrar";
}
$("histClear").addEventListener("click", () => {
  if (!clearArmed) {
    clearArmed = true;
    $("histClear").textContent = "¿Seguro?";
    histStatus("Pulsa «¿Seguro?» para borrar el historial de este navegador. Descárgalo antes si quieres conservarlo.");
    return;
  }
  store.set(HIST_KEY, "[]");
  resetClearButton();
  renderHistory();
  histStatus("Historial borrado.");
});
$("history").addEventListener("close", resetClearButton);

