"use strict";

(() => {
  const $ = (id) => document.getElementById(id);
  const HISTORY_KEY = "eso-ingles-vocab-history";
  const HISTORY_MAX = 1000;
  const SECONDS_PER_WORD = 30;

  const words = window.VOCAB;
  const categories = window.VOCAB_CATEGORIES;

  const els = {
    setup: $("setup"), quiz: $("quiz"), results: $("results"),
    setupForm: $("setup-form"), catOptions: $("cat-options"), catCount: $("cat-count"),
    timeInfo: $("time-info"), setupError: $("setup-error"), totalWords: $("total-words"),
    progressText: $("progress-text"), timer: $("timer"), progress: $("progress"),
    qCat: $("q-cat"), qWord: $("q-word"), answerForm: $("answer-form"), answer: $("answer"),
    prev: $("prev"), next: $("next"), finish: $("finish"), qnav: $("qnav-list"),
    resTitle: $("t-results"), resScore: $("res-score"), resPct: $("res-pct"), resMsg: $("res-msg"),
    resTime: $("res-time"), resBody: $("res-body"), retryFails: $("retry-fails"), again: $("again"),
    announcer: $("announcer"),
    history: $("history"), histSummary: $("hist-summary"), histChart: $("hist-chart"),
    histTable: $("hist-table"), histStatus: $("hist-status"), histDownload: $("histDownload"),
    histLoad: $("histLoad"), histClear: $("histClear"), histFile: $("histFile"),
    confirm: $("confirm"), confirmText: $("confirm-text")
  };

  $("year").textContent = new Date().getFullYear();

  let state = null;
  let tick = null;

  /* ---------- Utilidades ---------- */
  const h = (tag, props = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "dataset") Object.assign(node.dataset, v);
      else if (k in node) node[k] = v;
      else node.setAttribute(k, v);
    }
    node.append(...kids);
    return node;
  };

  const svgEl = (tag, attrs = {}, parent) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    parent?.append(node);
    return node;
  };

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const norm = (text) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[()'’.,;:!?]/g, " ")
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^(to|a|an|the|el|la|los|las|un|una)\s+(?=\S)/, "");

  const acceptedAnswers = (w) =>
    new Set(w.es.flatMap((t) => [norm(t), norm(t.replace(/\([^)]*\)/g, ""))]));

  const fmtTime = (s) => {
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  const fmtDate = (iso) => new Date(iso).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
  const limitFor = (n) => n * SECONDS_PER_WORD;
  const announce = (msg) => { els.announcer.textContent = ""; requestAnimationFrame(() => { els.announcer.textContent = msg; }); };

  const show = (section) => {
    for (const s of [els.setup, els.quiz, els.results]) s.hidden = s !== section;
  };

  /* ---------- Configuración ---------- */
  const selectedCats = () =>
    [...els.setupForm.querySelectorAll('input[name="cat"]:checked')].map((i) => i.value);

  const poolSize = () => words.filter((w) => selectedCats().includes(w.cat)).length;

  const selectedCount = () => {
    const val = els.setupForm.elements.count.value;
    return val === "all" ? poolSize() : Math.min(Number(val), poolSize());
  };

  const updateSetupInfo = () => {
    const size = poolSize();
    els.catCount.textContent = `${size} palabras disponibles`;
    els.setupError.hidden = true;
    const n = selectedCount();
    els.timeInfo.textContent = n ? `${n} palabras · tiempo: ${fmtTime(limitFor(n))} (30 segundos por palabra)` : "";
  };

  const buildSetup = () => {
    els.totalWords.textContent = words.length;
    for (const [key, label] of Object.entries(categories)) {
      const count = words.filter((w) => w.cat === key).length;
      els.catOptions.append(h("label", {}, h("input", { type: "checkbox", name: "cat", value: key, checked: true }), ` ${label} (${count})`));
    }
    updateSetupInfo();
  };

  /* ---------- Historial (sessionStorage + descarga/carga) ---------- */
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* sin almacenamiento */ } }
  };

  const sanitizeAttempt = (a) => {
    if (!a || typeof a !== "object") return null;
    const n = Number(a.n), ok = Number(a.ok), limit = Number(a.limit), used = Number(a.used);
    const date = new Date(typeof a.date === "string" ? a.date : NaN);
    if (!Number.isInteger(n) || n < 1 || n > words.length) return null;
    if (!Number.isInteger(ok) || ok < 0 || ok > n) return null;
    if (!Number.isFinite(limit) || limit < 1 || limit > 86400) return null;
    if (!Number.isFinite(used) || used < 0 || used > limit + 5) return null;
    if (Number.isNaN(date.getTime())) return null;
    if (typeof a.id !== "string" || !/^[\w-]{1,40}$/.test(a.id)) return null;
    const cats = {};
    for (const c of Object.keys(categories)) {
      const v = a.cats?.[c];
      if (Array.isArray(v) && v.length === 2 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= words.length) && v[0] <= v[1]) cats[c] = [v[0], v[1]];
    }
    return { id: a.id, date: date.toISOString(), n, ok, limit: Math.round(limit), used: Math.round(used), timeout: a.timeout === true, cats };
  };

  const loadHistory = () => {
    try {
      const raw = JSON.parse(store.get(HISTORY_KEY) || "[]");
      return Array.isArray(raw) ? raw.map(sanitizeAttempt).filter(Boolean) : [];
    } catch { return []; }
  };

  const saveHistory = (list) => {
    const sorted = list.sort((a, b) => a.date.localeCompare(b.date)).slice(-HISTORY_MAX);
    store.set(HISTORY_KEY, JSON.stringify(sorted));
    return sorted;
  };

  const pctOf = (a) => Math.round((a.ok / a.n) * 100);

  const drawChart = (host, list) => {
    const W = 600, H = 180, m = { l: 34, r: 10, t: 10, b: 20 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const x = (i) => m.l + (list.length === 1 ? iw / 2 : (i / (list.length - 1)) * iw);
    const y = (p) => m.t + ih - (p / 100) * ih;
    const s = svgEl("svg", {
      viewBox: `0 0 ${W} ${H}`, role: "img", class: "chart",
      "aria-label": `Evolución del porcentaje de aciertos en las últimas ${list.length} pruebas: de ${pctOf(list[0])} % a ${pctOf(list.at(-1))} %.`
    });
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
  };

  const renderHistory = () => {
    const list = loadHistory().sort((a, b) => a.date.localeCompare(b.date));
    if (!list.length) {
      els.histSummary.textContent = "Todavía no hay pruebas en esta sesión. Completa un cuestionario o carga un historial descargado.";
      els.histChart.replaceChildren();
      els.histTable.replaceChildren();
      els.histDownload.disabled = true;
      els.histClear.disabled = true;
      return;
    }
    els.histDownload.disabled = false;
    els.histClear.disabled = false;

    const avg = (arr) => Math.round(arr.reduce((s, a) => s + pctOf(a), 0) / arr.length);
    let trend = "";
    if (list.length >= 4) {
      const half = Math.floor(list.length / 2);
      const diff = avg(list.slice(-half)) - avg(list.slice(0, half));
      trend = diff === 0 ? " · Evolución: estable" : ` · Evolución: ${diff > 0 ? "+" : ""}${diff} puntos (últimas ${half} frente a las primeras ${half})`;
    }
    els.histSummary.textContent =
      `${list.length} ${list.length === 1 ? "prueba" : "pruebas"} · Media: ${avg(list)} % · Mejor: ${Math.max(...list.map(pctOf))} %${trend}`;

    drawChart(els.histChart, list.slice(-60));

    const cols = ["Palabras", "Aciertos", "%", "Tiempo"];
    const head = h("thead", {}, h("tr", {}, ...["Fecha", ...cols].map((t) => h("th", { scope: "col", textContent: t }))));
    const body = h("tbody", {}, ...[...list].reverse().map((a) => {
      const cells = [String(a.n), `${a.ok} / ${a.n}`, `${pctOf(a)} %`, `${fmtTime(a.used)} / ${fmtTime(a.limit)}${a.timeout ? " ⏰" : ""}`];
      return h("tr", {},
        h("th", { scope: "row", textContent: fmtDate(a.date) }),
        ...cells.map((t, i) => h("td", { textContent: t, dataset: { label: cols[i] } })));
    }));
    els.histTable.replaceChildren(h("table", {},
      h("caption", { id: "hist-caption", className: "visually-hidden", textContent: "Pruebas realizadas, de la más reciente a la más antigua" }),
      head, body));
  };

  const histStatus = (msg) => { els.histStatus.textContent = msg; };

  let clearArmed = false;
  const resetClear = () => { clearArmed = false; els.histClear.textContent = "Borrar"; };

  const openHistory = () => {
    histStatus("");
    resetClear();
    renderHistory();
    els.history.showModal();
  };

  /* ---------- Cuestionario ---------- */
  const startQuiz = (list) => {
    const questions = list.map((w) => ({ word: w, accepted: acceptedAnswers(w), given: "" }));
    state = {
      questions, index: 0,
      limit: limitFor(questions.length),
      startedAt: Date.now(), deadline: Date.now() + limitFor(questions.length) * 1000,
      warned: new Set(), finished: false
    };
    els.progress.max = questions.length;
    buildQnav();
    show(els.quiz);
    renderQuestion();
    clearInterval(tick);
    tick = setInterval(onTick, 250);
    onTick();
    announce(`Cuestionario iniciado: ${questions.length} palabras, ${fmtTime(state.limit)} de tiempo.`);
  };

  const buildQnav = () => {
    els.qnav.replaceChildren(...state.questions.map((_, i) => {
      const b = h("button", { type: "button", className: "qdot", textContent: String(i + 1), dataset: { i } });
      b.setAttribute("aria-label", `Pregunta ${i + 1}`);
      return h("li", {}, b);
    }));
  };

  const answeredCount = () => state.questions.filter((q) => q.given.trim()).length;

  const updateNav = () => {
    [...els.qnav.querySelectorAll(".qdot")].forEach((b, i) => {
      const done = Boolean(state.questions[i].given.trim());
      b.classList.toggle("is-done", done);
      b.setAttribute("aria-label", `Pregunta ${i + 1}${done ? ", respondida" : ", sin responder"}`);
      if (i === state.index) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    els.progress.value = answeredCount();
  };

  const renderQuestion = (focus = true) => {
    const q = state.questions[state.index];
    const total = state.questions.length;
    els.progressText.textContent = `Pregunta ${state.index + 1} de ${total} · ${answeredCount()} respondidas`;
    els.qCat.textContent = categories[q.word.cat];
    els.qWord.replaceChildren(q.word.en);
    if (q.word.pos) els.qWord.append(h("small", { textContent: ` ${q.word.pos}` }));
    els.answer.value = q.given;
    els.prev.disabled = state.index === 0;
    els.next.hidden = state.index === total - 1;
    updateNav();
    if (focus) els.answer.focus({ preventScroll: true });
  };

  const goTo = (i) => {
    if (!state || state.finished) return;
    state.index = Math.min(Math.max(i, 0), state.questions.length - 1);
    renderQuestion();
  };

  const onTick = () => {
    if (!state || state.finished) return;
    const left = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    els.timer.textContent = fmtTime(left);
    els.timer.classList.toggle("is-low", left <= 30);
    for (const mark of [60, 30, 10]) {
      if (left <= mark && left > 0 && !state.warned.has(mark) && state.limit > mark) {
        state.warned.add(mark);
        announce(`Quedan ${mark} segundos`);
      }
    }
    if (left === 0) finishQuiz(true);
  };

  const askFinish = () => {
    if (!state || state.finished) return;
    const missing = state.questions.length - answeredCount();
    els.confirmText.textContent = missing
      ? `Te quedan ${missing} ${missing === 1 ? "palabra" : "palabras"} sin responder; contarán como fallo.`
      : "Has respondido todas las palabras. Se corregirá el cuestionario.";
    els.confirm.returnValue = "";
    els.confirm.showModal();
  };

  const finishQuiz = (timeout = false) => {
    if (!state || state.finished) return;
    state.finished = true;
    clearInterval(tick);
    if (els.confirm.open) els.confirm.close("");
    state.timeout = timeout;
    state.used = Math.min(state.limit, Math.round((Date.now() - state.startedAt) / 1000));

    const cats = {};
    for (const q of state.questions) {
      q.ok = q.accepted.has(norm(q.given));
      cats[q.word.cat] ??= [0, 0];
      cats[q.word.cat][1]++;
      if (q.ok) cats[q.word.cat][0]++;
    }
    state.ok = state.questions.filter((q) => q.ok).length;

    saveHistory([...loadHistory(), {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      date: new Date().toISOString(),
      n: state.questions.length, ok: state.ok,
      limit: state.limit, used: state.used, timeout, cats
    }]);
    showResults();
  };

  const showResults = () => {
    const total = state.questions.length;
    const pct = Math.round((state.ok / total) * 100);
    els.resScore.textContent = `${state.ok}/${total}`;
    els.resPct.textContent = `(${pct}%)`;
    els.resMsg.textContent =
      pct === 100 ? "¡Perfecto! Dominas todo el vocabulario." :
      pct >= 80 ? "¡Muy bien! Repasa los pocos fallos." :
      pct >= 50 ? "Vas por buen camino. Repasa los fallos y repite." :
      "Necesitas repasar más. Vuelve a intentarlo.";
    els.resTime.textContent = state.timeout
      ? `⏰ Se acabó el tiempo (${fmtTime(state.limit)}).`
      : `Tiempo empleado: ${fmtTime(state.used)} de ${fmtTime(state.limit)}.`;

    els.resBody.replaceChildren(...state.questions.map((q) => {
      const given = q.given.trim();
      const status = q.ok ? "✔ Correcto" : given ? "✘ Incorrecto" : "— Sin responder";
      return h("tr", { className: q.ok ? "is-right" : "is-wrong" },
        h("th", { scope: "row", lang: "en", textContent: q.word.en }),
        h("td", { textContent: q.word.es.slice(0, 2).join(", ") }),
        h("td", { textContent: given || "—" }),
        h("td", { textContent: status }));
    }));
    els.retryFails.hidden = state.ok === total;
    show(els.results);
    els.resTitle.focus();
    announce(`Resultado: ${state.ok} de ${total}.`);
  };

  const backToSetup = () => {
    clearInterval(tick);
    state = null;
    show(els.setup);
    els.setup.querySelector("h1").scrollIntoView();
  };

  /* ---------- Eventos ---------- */
  els.setupForm.addEventListener("change", updateSetupInfo);

  els.setupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cats = selectedCats();
    if (!cats.length) { els.setupError.hidden = false; return; }
    const pool = words.filter((w) => cats.includes(w.cat));
    startQuiz(shuffle(pool).slice(0, selectedCount()));
  });

  els.answer.addEventListener("input", () => {
    if (!state || state.finished) return;
    state.questions[state.index].given = els.answer.value;
    updateNav();
    els.progressText.textContent = `Pregunta ${state.index + 1} de ${state.questions.length} · ${answeredCount()} respondidas`;
  });

  els.answerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.index === state.questions.length - 1) askFinish();
    else goTo(state.index + 1);
  });

  els.prev.addEventListener("click", () => goTo(state.index - 1));
  els.finish.addEventListener("click", askFinish);
  els.qnav.addEventListener("click", (e) => {
    const b = e.target.closest(".qdot");
    if (b) goTo(Number(b.dataset.i));
  });

  els.confirm.addEventListener("close", () => {
    if (els.confirm.returnValue === "finish") finishQuiz(false);
    else if (state && !state.finished) els.answer.focus({ preventScroll: true });
  });

  els.retryFails.addEventListener("click", () => {
    startQuiz(shuffle(state.questions.filter((q) => !q.ok).map((q) => q.word)));
  });
  els.again.addEventListener("click", backToSetup);

  $("open-history-setup").addEventListener("click", openHistory);
  $("open-history-results").addEventListener("click", openHistory);

  els.histDownload.addEventListener("click", () => {
    const list = loadHistory();
    const payload = { app: "eso-ingles-vocab-quiz", version: 1, exported: new Date().toISOString(), attempts: list };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const a = h("a", { href: url, download: `eso-ingles-historial-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    histStatus(`Descargadas ${list.length} pruebas.`);
  });

  els.histLoad.addEventListener("click", () => els.histFile.click());

  els.histFile.addEventListener("change", async (e) => {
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

  els.histClear.addEventListener("click", () => {
    if (!clearArmed) {
      clearArmed = true;
      els.histClear.textContent = "¿Seguro?";
      histStatus("Pulsa «¿Seguro?» para borrar el historial de esta sesión. Descárgalo antes si quieres conservarlo.");
      return;
    }
    store.set(HISTORY_KEY, "[]");
    resetClear();
    renderHistory();
    histStatus("Historial borrado.");
  });
  els.history.addEventListener("close", resetClear);

  buildSetup();
})();
