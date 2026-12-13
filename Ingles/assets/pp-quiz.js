"use strict";

(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.QUIZ_CFG || {};
  const HISTORY_KEY = cfg.historyKey || "eso-ingles-pp-history";
  const APP_SLUG = cfg.slug || "present-perfect";
  const HISTORY_MAX = 1000;

  const exercises = window.PP_EXERCISES;
  const types = window.PP_TYPES;
  const seconds = window.PP_SECONDS;

  const els = {
    setup: $("setup"), quiz: $("quiz"), results: $("results"),
    setupForm: $("setup-form"), typeOptions: $("type-options"), typeCount: $("type-count"),
    timeInfo: $("time-info"), setupError: $("setup-error"), totalEx: $("total-ex"),
    progressText: $("progress-text"), timer: $("timer"), progress: $("progress"),
    qTopic: $("q-topic"), qInstr: $("q-instr"), qText: $("q-text"), note: $("note"),
    answerForm: $("answer-form"), choiceArea: $("choice-area"), answer: $("answer"),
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

  const INSTRUCTIONS = {
    choose: "Choose the correct alternative.",
    fill: "Complete the sentence with the correct form of the verb in brackets.",
    write: "Look at the list. Write a sentence in the present perfect with already, yet or just.",
    judge: "Is this sentence correct or not? If not, correct it.",
    vowels: "Complete the parts of the body with the correct vowels. Write the whole word.",
    health: "Complete the sentence with one of these words.",
    compound: "Complete the compound noun."
  };

  const CONTRACTIONS = [["hasn't", "has not"], ["haven't", "have not"], ["didn't", "did not"], ["wasn't", "was not"], ["weren't", "were not"]];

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
    text.toLowerCase()
      .replace(/[’`´]/g, "'")
      .replace(/[.!?,;:]+\s*$/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const fmtDate = (iso) => new Date(iso).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
  const announce = (msg) => { els.announcer.textContent = ""; requestAnimationFrame(() => { els.announcer.textContent = msg; }); };
  const show = (section) => { for (const s of [els.setup, els.quiz, els.results]) s.hidden = s !== section; };

  /* ---------- Respuestas esperadas ---------- */
  const writeStatusMark = (ex) => (ex.status === "yet" ? "✗" : "✓");

  const canonicalWrite = (ex) => {
    const who = cap(ex.who);
    if (ex.status === "yet") return `${who} ${ex.aux === "has" ? "hasn't" : "haven't"} ${ex.pp} ${ex.rest} yet.`;
    return `${who} ${ex.aux} ${ex.status} ${ex.pp} ${ex.rest}.`;
  };

  const acceptedWrite = (ex) => {
    const ok = new Set();
    const subjects = [...new Set([ex.who, ex.pron].map((s) => s.toLowerCase()))];
    const contraction = ex.aux === "has" ? "'s" : "'ve";
    for (const sub of subjects) {
      const positives = [`${sub} ${ex.aux}`];
      if (!sub.includes(" ")) positives.push(`${sub}${contraction}`);
      if (ex.status === "yet") {
        const negs = ex.aux === "has" ? ["hasn't", "has not"] : ["haven't", "have not"];
        for (const n of negs) ok.add(`${sub} ${n} ${ex.pp} ${ex.rest} yet`);
      } else {
        for (const p of positives) {
          ok.add(`${p} ${ex.status} ${ex.pp} ${ex.rest}`);
          if (ex.status === "already") ok.add(`${p} ${ex.pp} ${ex.rest} already`);
        }
      }
    }
    return ok;
  };

  const variants = (text) => {
    let set = [norm(text)];
    for (const [short, full] of CONTRACTIONS) {
      set = set.flatMap((s) => [s, s.replaceAll(short, full), s.replaceAll(full, short)]);
    }
    return set;
  };

  const isAnswered = (q) => (q.ex.type === "judge" ? Boolean(q.verdict) : Boolean(q.given.trim()));

  const prepare = (ex) => {
    if (ex.type === "choose") return { ex, accepted: new Set([norm(ex.answer)]), shown: ex.answer, given: "" };
    if (ex.type !== "choose" && ex.type !== "judge" && ex.type !== "write") {
      return { ex, accepted: new Set(ex.answers.flatMap(variants)), shown: ex.answers[0], given: "" };
    }
    if (ex.type === "judge") {
      return {
        ex, verdict: "", given: "",
        accepted: new Set((ex.fixes || []).flatMap(variants)),
        shown: ex.correct ? "✔ Correct" : `✘ Not correct → ${ex.fixes[0]}`
      };
    }
    return { ex, accepted: acceptedWrite(ex), shown: canonicalWrite(ex), given: "" };
  };

  const listOwner = (ex) => {
    if (ex.who === "I") return "My list";
    if (ex.who === "We") return "Our list";
    return `${ex.who}'s list`;
  };

  const exerciseText = (ex) => {
    if (ex.type === "write") return `${listOwner(ex)}: ${ex.task} ${writeStatusMark(ex)}${ex.when ? ` — ${ex.when}!` : ""}`;
    if (ex.type === "judge") return ex.q;
    return ex.q.replaceAll("___", "_____");
  };

  /* ---------- Configuración ---------- */
  const selectedTypes = () =>
    [...els.setupForm.querySelectorAll('input[name="type"]:checked')].map((i) => i.value);
  const pool = () => exercises.filter((e) => selectedTypes().includes(e.type));

  const limitFor = (list, n) => {
    if (!list.length) return 0;
    const avg = list.reduce((s, e) => s + seconds[e.type], 0) / list.length;
    return Math.max(10, Math.round((n * avg) / 10) * 10);
  };

  const selectedCount = () => {
    const val = els.setupForm.elements.count.value;
    const size = pool().length;
    return val === "all" ? size : Math.min(Number(val), size);
  };

  const updateSetupInfo = () => {
    const p = pool();
    els.typeCount.textContent = `${p.length} ejercicios disponibles`;
    els.setupError.hidden = true;
    const n = selectedCount();
    els.timeInfo.textContent = n ? `${n} ejercicios · tiempo: ${fmtTime(limitFor(p, n))}` : "";
  };

  const buildSetup = () => {
    els.totalEx.textContent = exercises.length;
    for (const [key, label] of Object.entries(types)) {
      const count = exercises.filter((e) => e.type === key).length;
      els.typeOptions.append(h("label", {}, h("input", { type: "checkbox", name: "type", value: key, checked: true }), ` ${label} (${count})`));
    }
    updateSetupInfo();
  };

  /* ---------- Historial ---------- */
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* sin almacenamiento */ } }
  };

  const sanitizeAttempt = (a) => {
    if (!a || typeof a !== "object") return null;
    const n = Number(a.n), ok = Number(a.ok), limit = Number(a.limit), used = Number(a.used);
    const date = new Date(typeof a.date === "string" ? a.date : NaN);
    if (!Number.isInteger(n) || n < 1 || n > exercises.length) return null;
    if (!Number.isInteger(ok) || ok < 0 || ok > n) return null;
    if (!Number.isFinite(limit) || limit < 1 || limit > 86400) return null;
    if (!Number.isFinite(used) || used < 0 || used > limit + 5) return null;
    if (Number.isNaN(date.getTime())) return null;
    if (typeof a.id !== "string" || !/^[\w-]{1,40}$/.test(a.id)) return null;
    const cats = {};
    for (const c of Object.keys(types)) {
      const v = a.cats?.[c];
      if (Array.isArray(v) && v.length === 2 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= exercises.length) && v[0] <= v[1]) cats[c] = [v[0], v[1]];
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

    const cols = ["Ejercicios", "Aciertos", "%", "Tiempo"];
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
  const openHistory = () => { histStatus(""); resetClear(); renderHistory(); els.history.showModal(); };

  /* ---------- Cuestionario ---------- */
  const startQuiz = (list, limit) => {
    const items = list.map(prepare);
    state = {
      items, index: 0, limit,
      startedAt: Date.now(), deadline: Date.now() + limit * 1000,
      warned: new Set(), finished: false
    };
    els.progress.max = items.length;
    els.qnav.replaceChildren(...items.map((_, i) => {
      const b = h("button", { type: "button", className: "qdot", textContent: String(i + 1), dataset: { i } });
      return h("li", {}, b);
    }));
    show(els.quiz);
    renderQuestion();
    clearInterval(tick);
    tick = setInterval(onTick, 250);
    onTick();
    announce(`Cuestionario iniciado: ${items.length} ejercicios, ${fmtTime(limit)} de tiempo.`);
  };

  const answeredCount = () => state.items.filter(isAnswered).length;

  const updateNav = () => {
    [...els.qnav.querySelectorAll(".qdot")].forEach((b, i) => {
      const done = isAnswered(state.items[i]);
      b.classList.toggle("is-done", done);
      b.setAttribute("aria-label", `Ejercicio ${i + 1}${done ? ", respondido" : ", sin responder"}`);
      if (i === state.index) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    els.progress.value = answeredCount();
    els.progressText.textContent = `Ejercicio ${state.index + 1} de ${state.items.length} · ${answeredCount()} respondidos`;
  };

  const renderSentence = (text) => {
    const parts = text.split("___");
    const nodes = parts.flatMap((part, i) => (i < parts.length - 1
      ? [part, h("span", { className: "blank", "aria-hidden": "true" }, "\u00a0")]
      : [part]));
    els.qText.replaceChildren(...nodes);
    els.qText.setAttribute("aria-label", text.replaceAll("___", "blank"));
  };

  const renderNote = (ex) => {
    els.note.className = "note";
    const mark = writeStatusMark(ex);
    const yes = mark === "✓";
    els.note.replaceChildren(
      h("p", { className: "who", textContent: listOwner(ex) }),
      h("p", {},
        h("span", { className: "task", textContent: `${ex.task} ` }),
        h("span", { className: `mark ${yes ? "yes" : "no"}` }, mark,
          h("span", { className: "visually-hidden", textContent: yes ? " (done)" : " (not done)" })),
        ex.when ? h("span", { className: "when", textContent: ` — ${ex.when}!` }) : ""),
    );
    els.note.hidden = false;
  };

  const renderBank = (ex) => {
    els.note.className = "note bank";
    els.note.replaceChildren(h("p", {}, ex.bank.join(" • ")));
    els.note.hidden = false;
  };

  const renderQuestion = (focus = true) => {
    const item = state.items[state.index];
    const ex = item.ex;
    const last = state.index === state.items.length - 1;
    els.qTopic.textContent = ex.topic;
    els.qInstr.textContent = ex.instr || INSTRUCTIONS[ex.type];
    els.qText.classList.toggle("spelling", ex.type === "vowels");
    els.note.hidden = true;
    const isChoice = ex.type === "choose" || ex.type === "judge";
    els.choiceArea.hidden = !isChoice;
    els.answer.hidden = ex.type === "choose" || (ex.type === "judge" && item.verdict !== "ko");
    els.prev.disabled = state.index === 0;
    els.next.hidden = last;

    if (ex.type === "write") {
      renderNote(ex);
      els.qText.replaceChildren();
      els.qText.removeAttribute("aria-label");
      els.answer.setAttribute("aria-labelledby", "q-instr note");
      els.answer.placeholder = "Escribe la frase completa";
    } else if (ex.type === "judge") {
      els.qText.textContent = ex.q;
      els.qText.removeAttribute("aria-label");
      els.answer.setAttribute("aria-labelledby", "q-instr q-text");
      els.answer.placeholder = "Escribe la frase corregida";
    } else {
      renderSentence(ex.q);
      if (ex.bank) {
        renderBank(ex);
        els.answer.setAttribute("aria-labelledby", "q-instr note q-text");
      } else {
        els.answer.setAttribute("aria-labelledby", "q-instr q-text");
      }
      els.answer.placeholder = ex.type === "vowels" ? "Escribe la palabra completa" : "";
    }

    if (isChoice) {
      const opts = ex.type === "judge"
        ? [["ok", "✔ Correct"], ["ko", "✘ Not correct"]]
        : ex.options.map((o) => [o, o]);
      els.choiceArea.replaceChildren(...opts.map(([val, label]) => {
        const checked = ex.type === "judge" ? item.verdict === val : item.given === val;
        return h("label", {}, h("input", { type: "radio", name: "opt", value: val, checked }), ` ${label}`);
      }));
    }
    if (ex.type !== "choose") els.answer.value = item.given;
    updateNav();
    if (focus) {
      const target = isChoice ? (els.choiceArea.querySelector("input:checked") || els.choiceArea.querySelector("input")) : els.answer;
      target.focus({ preventScroll: true });
    }
  };

  const goTo = (i) => {
    if (!state || state.finished) return;
    state.index = Math.min(Math.max(i, 0), state.items.length - 1);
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
    const missing = state.items.length - answeredCount();
    els.confirmText.textContent = missing
      ? `Te quedan ${missing} ${missing === 1 ? "ejercicio" : "ejercicios"} sin responder; contarán como fallo.`
      : "Has respondido todos los ejercicios. Se corregirá el cuestionario.";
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
    for (const q of state.items) {
      q.ok = q.ex.type === "judge"
        ? (q.ex.correct ? q.verdict === "ok" : q.verdict === "ko" && q.accepted.has(norm(q.given)))
        : q.accepted.has(norm(q.given));
      cats[q.ex.type] ??= [0, 0];
      cats[q.ex.type][1]++;
      if (q.ok) cats[q.ex.type][0]++;
    }
    state.ok = state.items.filter((q) => q.ok).length;

    saveHistory([...loadHistory(), {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      date: new Date().toISOString(),
      n: state.items.length, ok: state.ok,
      limit: state.limit, used: state.used, timeout, cats
    }]);
    showResults();
  };

  const showResults = () => {
    const total = state.items.length;
    const pct = Math.round((state.ok / total) * 100);
    els.resScore.textContent = `${state.ok}/${total}`;
    els.resPct.textContent = `(${pct}%)`;
    els.resMsg.textContent =
      pct === 100 ? (cfg.perfectMsg || "¡Perfecto! Dominas el present perfect.") :
      pct >= 80 ? "¡Muy bien! Repasa los pocos fallos." :
      pct >= 50 ? "Vas por buen camino. Repasa los fallos y repite." :
      "Necesitas repasar más. Vuelve a intentarlo.";
    els.resTime.textContent = state.timeout
      ? `⏰ Se acabó el tiempo (${fmtTime(state.limit)}).`
      : `Tiempo empleado: ${fmtTime(state.used)} de ${fmtTime(state.limit)}.`;

    els.resBody.replaceChildren(...state.items.map((q) => {
      const typed = q.given.trim();
      const given = q.ex.type === "judge"
        ? (q.verdict === "ok" ? "✔ Correct" : q.verdict === "ko" ? `✘ Not correct${typed ? ` → ${typed}` : ""}` : "")
        : typed;
      const status = q.ok ? "✔ Correcto" : isAnswered(q) ? "✘ Incorrecto" : "— Sin responder";
      return h("tr", { className: q.ok ? "is-right" : "is-wrong" },
        h("th", { scope: "row", lang: "en", textContent: exerciseText(q.ex) }),
        h("td", { lang: "en", textContent: given || "—" }),
        h("td", { lang: "en", className: "ans", textContent: q.shown }),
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
    if (!selectedTypes().length) { els.setupError.hidden = false; return; }
    const p = pool();
    const n = selectedCount();
    startQuiz(shuffle(p).slice(0, n), limitFor(p, n));
  });

  els.choiceArea.addEventListener("change", (e) => {
    if (!state || state.finished || !(e.target instanceof HTMLInputElement)) return;
    const item = state.items[state.index];
    if (item.ex.type === "judge") {
      item.verdict = e.target.value;
      els.answer.hidden = item.verdict !== "ko";
      if (!els.answer.hidden) els.answer.value = item.given;
    } else {
      item.given = e.target.value;
    }
    updateNav();
  });

  els.answer.addEventListener("input", () => {
    if (!state || state.finished) return;
    state.items[state.index].given = els.answer.value;
    updateNav();
  });

  els.answerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.index === state.items.length - 1) askFinish();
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
    else if (state && !state.finished) renderQuestion();
  });

  els.retryFails.addEventListener("click", () => {
    const failed = state.items.filter((q) => !q.ok).map((q) => q.ex);
    startQuiz(shuffle(failed), limitFor(failed, failed.length));
  });
  els.again.addEventListener("click", backToSetup);

  $("open-history-setup").addEventListener("click", openHistory);
  $("open-history-results").addEventListener("click", openHistory);

  els.histDownload.addEventListener("click", () => {
    const list = loadHistory();
    const payload = { app: `eso-ingles-${APP_SLUG}-quiz`, version: 1, exported: new Date().toISOString(), attempts: list };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const a = h("a", { href: url, download: `eso-ingles-${APP_SLUG}-historial-${new Date().toISOString().slice(0, 10)}.json` });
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
