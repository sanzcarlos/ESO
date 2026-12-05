"use strict";

/* Utilidades y configuración compartidas del quiz de mapas (Europa, América...).
   Cada página puede definir antes window.QUIZ_CFG = { key, name, slug } (por defecto, Europa).
   Se carga antes que quiz.js y quiz-history.js. Son scripts clásicos (sin módulos) para que la
   página funcione también abierta con doble clic (file://); comparten el ámbito global de scripts. */

const CFG = Object.assign({ key: "euQuiz", name: "Europa", slug: "europa" }, window.QUIZ_CFG);
const DATA = window.QUIZ_DATA || window.EU_QUIZ_DATA;
const NS = "http://www.w3.org/2000/svg";

/* ---------- Configuración ---------- */

const STEP = 14;                                     // el número de lugares va de 14 en 14
const BASE_TIME = 15 * 60;                           // segundos por cada STEP lugares
const TOTAL = DATA.f.length;

// Opciones: 14, 28, 42... y siempre el total (todos los lugares) aunque no sea múltiplo exacto
const COUNTS = (() => {
  const list = [];
  for (let n = STEP; n < TOTAL; n += STEP) list.push(n);
  list.push(TOTAL);
  return list;
})();
const timeFor = (n) => Math.round((BASE_TIME * n) / STEP);   // proporcional al número de lugares

const CATS = {
  W: { icon: "🌊", label: "Océanos y mares" },
  R: { icon: "💧", label: "Lagos y ríos" },
  M: { icon: "⛰️", label: "Relieve" },
  C: { icon: "🧭", label: "Costas" },
  I: { icon: "🏝️", label: "Islas" },
  D: { icon: "🏜️", label: "Desiertos" },
};

/* ---------- DOM ---------- */

const $ = (id) => document.getElementById(id);

function svgEl(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.appendChild(e);
  return e;
}

function h(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "dataset") Object.assign(e.dataset, v);
    else if (k in e && k !== "list") e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...children);
  return e;
}

// Abre un diálogo modal (las órdenes declarativas command="show-modal" no existen en navegadores antiguos)
function openModal(dialog) {
  if (!dialog.open) dialog.showModal();
}

/* ---------- Almacenamiento ---------- */

// Si localStorage está bloqueado, se usa memoria
const store = (() => {
  const mem = {};
  let ls = null;
  try {
    ls = window.localStorage;
    ls.setItem("__t", "1");
    ls.removeItem("__t");
  } catch { ls = null; }
  return {
    get: (k) => { try { return ls ? ls.getItem(k) : (mem[k] ?? null); } catch { return mem[k] ?? null; } },
    set: (k, v) => { mem[k] = String(v); try { ls?.setItem(k, v); } catch { /* sin espacio o bloqueado */ } },
  };
})();

/* ---------- Formato ---------- */

const fmtTime = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
const fmtKm = (km) => Math.round(km).toLocaleString("es-ES");
const fmtLimit = (s) => {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} min ${r} s` : `${m} minutos`;
};
const fmtDate = (iso) => new Date(iso).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });

/* ---------- Anuncios para lectores de pantalla ---------- */

let announceTimer = 0;
function announce(msg) {
  const a = $("announcer");
  a.textContent = "";
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => { a.textContent = msg; }, 60);
}

/* ---------- Diálogos: cerrar al pulsar fuera donde falta `closedby` (Safari) ---------- */

if (!("closedBy" in HTMLDialogElement.prototype)) {
  // Se mide la posición del puntero, no event.target: el propio <dialog> es el destino de sus márgenes
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, dialog); });
    // Pulsar y soltar fuera: arrastrar para seleccionar texto hasta el fondo no debe cerrar
    dialog.addEventListener("pointerup", (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
  }
}
