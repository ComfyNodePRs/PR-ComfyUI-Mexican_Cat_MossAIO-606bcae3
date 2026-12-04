import { api } from "/scripts/api.js";

export const NODE_NAME = "SystemMonitorPro";
export const STATE_PROP = "sysMonProState";

export const M = {
  padX: 9,
  padY: 7,
  gap: 5,
  titleH: 11,
  rowH: 13,
  barH: 9,
  barR: 3,
  labelW: 38,
  valueW: 88,
  stripH: 12,
  timerH: 30,
  btnH: 20,
  font: 11,
  titleFont: 9,
  stripFont: 10,
  btnFont: 10.5,
};

export const MIN_W = 245;
export const BASE_W = 315;
export const MIN_S = 1;
export const MAX_S = 5;

export const WARN_PCT = 85;
export const CRIT_PCT = 95;
export const WARN_COLOR = "#e8a33d";
export const CRIT_COLOR = "#e05252";
export const DEFAULT_ACCENT = "#f66744";

export const BARS = [
  { key: "vram", label: "VRAM", hint: "Видеопамять видеокарты" },
  { key: "ram", label: "RAM", hint: "Оперативная память ПК" },
  { key: "gpu", label: "GPU", hint: "Загрузка видеокарты" },
  { key: "cpu", label: "CPU", hint: "Загрузка процессора" },
  { key: "comfy", label: "COMFY", hint: "VRAM, занятая самим ComfyUI" },
  { key: "sysram", label: "COMFY R", hint: "RAM, занятая процессом ComfyUI" },
];

export const SCALARS = [
  { key: "temp", label: "TEMP", hint: "Температура видеокарты" },
  { key: "power", label: "PWR", hint: "Энергопотребление видеокарты" },
  { key: "peak", label: "PEAK", hint: "Пик видеопамяти за последний прогон" },
  { key: "gentime", label: "TIME", hint: "Время генерации (мин:сек.мс)" },
];

export const BUTTONS = [
  { key: "free", label: "Free VRAM", hint: "Выгрузить модели и очистить кэш ComfyUI" },
  { key: "unload", label: "Unload", hint: "Выгрузить только модели, оставив кэш" },
  { key: "reset", label: "Reset peak", hint: "Сбросить пиковое значение VRAM" },
  { key: "settings", label: "Settings", icon: "gear", compact: true, hint: "Настройки монитора" },
];

export const DEFAULT_STATE = {
  version: 1,
  layout: "bars",
  scale: 1,
  device: 0,
  accent: DEFAULT_ACCENT,
  show: {
    vram: true,
    ram: true,
    gpu: true,
    cpu: true,
    comfy: false,
    sysram: false,
    temp: true,
    power: true,
    peak: true,
    gentime: true,
  },
  buttons: { free: true, unload: false, reset: true, settings: true },
  interval: 1000,
  fastWhileRunning: true,
  warn: true,
  pauseHidden: true,
  showTitle: true,
};

export function readState(node) {
  const raw = node?.properties?.[STATE_PROP];
  const st = { ...DEFAULT_STATE, ...(raw && typeof raw === "object" ? raw : {}) };
  st.show = { ...DEFAULT_STATE.show, ...(raw?.show || {}) };
  st.buttons = { ...DEFAULT_STATE.buttons, ...(raw?.buttons || {}) };
  if (!st.accent) st.accent = DEFAULT_ACCENT;
  return st;
}

export function writeState(node, patch) {
  if (!node) return readState(node);
  node.properties = node.properties || {};
  const cur = readState(node);
  const next = { ...cur, ...(patch || {}) };
  if (patch?.show) next.show = { ...cur.show, ...patch.show };
  if (patch?.buttons) next.buttons = { ...cur.buttons, ...patch.buttons };
  node.properties[STATE_PROP] = next;
  return next;
}

const GB = 1024 * 1024 * 1024;
const NA = "–";

export function gbNum(bytes) {
  const v = (Number(bytes) || 0) / GB;
  return v >= 100 ? String(Math.round(v)) : v.toFixed(1);
}

function clampPct(v) {
  if (v == null || !isFinite(v)) return null;
  return Math.max(0, Math.min(100, v));
}

export function pickDevice(st, sample) {
  const list = sample?.devices;
  if (!Array.isArray(list) || !list.length) return null;
  const i = Math.max(0, Math.min(list.length - 1, Number(st?.device) || 0));
  return list[i];
}

export function deviceLabel(dev) {
  if (!dev) return "";
  let s = String(dev.name || "");
  s = s.replace(/^\s*\w+:\d+\s*/, "").replace(/\s*:\s*cuda\w*$/i, "").trim();
  s = s.replace(/^NVIDIA\s+/i, "").replace(/^GeForce\s+/i, "");
  return s || "GPU";
}

export function formatDuration(ms) {
  if (ms == null || ms < 0) return NA;
  const totalMs = Math.floor(ms);
  const mins = Math.floor(totalMs / 60000);
  const secs = Math.floor((totalMs % 60000) / 1000);
  const centis = Math.floor((totalMs % 1000) / 10);
  const mm = mins < 10 ? "0" + mins : String(mins);
  const ss = secs < 10 ? "0" + secs : String(secs);
  const cc = centis < 10 ? "0" + centis : String(centis);
  return mm + ":" + ss + "." + cc;
}
export function barRows(node, st, sample) {
  const dev = pickDevice(st, sample);
  const ram = sample?.ram;
  const out = [];
  const add = (key, label, pct, main, tail, hint) => {
    if (!st.show[key]) return;
    out.push({
      key,
      label,
      pct: clampPct(pct),
      main: main == null ? NA : main,
      tail: main == null ? "" : tail,
      hint,
    });
  };

  add("vram", "VRAM",
    dev && dev.total ? (dev.used / dev.total) * 100 : null,
    dev ? gbNum(dev.used) : null,
    dev ? "/" + gbNum(dev.total) + " GB" : "", BARS[0].hint);
  add("ram", "RAM", ram?.pct ?? null,
    ram ? gbNum(ram.used) : null,
    ram ? "/" + gbNum(ram.total) + " GB" : "", BARS[1].hint);
  add("gpu", "GPU", dev?.util ?? null,
    dev?.util == null ? null : String(Math.round(dev.util)), "%", BARS[2].hint);
  add("cpu", "CPU", sample?.cpu?.pct ?? null,
    sample?.cpu?.pct == null ? null : String(Math.round(sample.cpu.pct)), "%", BARS[3].hint);
  add("comfy", "COMFY",
    dev && dev.torchUsed != null && dev.total ? (dev.torchUsed / dev.total) * 100 : null,
    dev && dev.torchUsed != null ? gbNum(dev.torchUsed) : null, " GB", BARS[4].hint);
  add("sysram", "COMFY R", sample?.proc?.pct ?? null,
    sample?.proc?.used == null ? null : gbNum(sample.proc.used), " GB", BARS[5].hint);
  return out;
}

export function scalarItems(st, sample, peak) {
  const dev = pickDevice(st, sample);
  const out = [];
  if (st.show.temp) {
    out.push({
      key: "temp",
      label: "TEMP",
      text: dev?.temp == null ? NA : Math.round(dev.temp) + "°",
      hot: dev?.temp != null && dev.temp >= 80,
      hint: SCALARS[0].hint,
    });
  }
  if (st.show.power) {
    out.push({
      key: "power",
      label: "PWR",
      text: dev?.power == null ? NA : Math.round(dev.power) + " W",
      hint: SCALARS[1].hint,
    });
  }
  if (st.show.peak) {
    out.push({
      key: "peak",
      label: "PEAK",
      text: peak?.used > 0 ? gbNum(peak.used) + " GB" : NA,
      hint: SCALARS[2].hint,
    });
  }
  return out;
}

let _lwCanvas = null;
const _lwCache = new Map();

export function labelUnitWidth(rows) {
  const key = rows.map((r) => r.label).join("|");
  if (_lwCache.has(key)) return _lwCache.get(key);
  let w = M.labelW;
  try {
    if (!_lwCanvas) _lwCanvas = document.createElement("canvas");
    const c = _lwCanvas.getContext("2d");
    c.font = M.font + 'px ui-monospace, "Cascadia Mono", Consolas, monospace';
    for (const r of rows) {
      w = Math.max(w, Math.ceil(c.measureText(r.label).width) + 3);
    }
  } catch {}
  if (_lwCache.size > 16) _lwCache.clear();
  _lwCache.set(key, w);
  return w;
}

const STRIP_MAX_VAL = {
  vram: "888.8", ram: "888.8", comfy: "888.8", sysram: "888.8",
  gpu: "100%", cpu: "100%",
};
const _swCache = new Map();

export function stripUnitWidth(st) {
  const segs = [];
  for (const b of BARS) {
    if (st.show[b.key]) segs.push({ label: b.label + " ", mini: true, val: STRIP_MAX_VAL[b.key] || "888.8" });
  }
  if (st.show.temp) segs.push({ label: "TEMP ", mini: false, val: "100°" });
  if (st.show.power) segs.push({ label: "", mini: false, val: "888 W" });
  if (st.show.peak) segs.push({ label: "", mini: false, val: "88.8 GB" });
  if (st.show.gentime) segs.push({ label: "TIME ", mini: false, val: "00:00.00" });
  const key = segs.map((x) => x.label + "|" + x.val).join(";");
  if (_swCache.has(key)) return _swCache.get(key);
  let w = M.padX * 2;
  try {
    if (!_lwCanvas) _lwCanvas = document.createElement("canvas");
    const c = _lwCanvas.getContext("2d");
    c.font = M.font + 'px ui-monospace, "Cascadia Mono", Consolas, monospace';
    segs.forEach((sg, i) => {
      if (i) w += c.measureText(" · ").width;
      w += c.measureText(sg.label).width;
      if (sg.mini) w += 30 + 5;
      w += c.measureText(sg.val).width;
    });
    w = Math.ceil(w) + 8;
  } catch {
    w = MIN_W;
  }
  w = Math.max(w, MIN_W);
  if (_swCache.size > 16) _swCache.clear();
  _swCache.set(key, w);
  return w;
}

export function barColor(pct, accent, warn) {
  if (!warn || pct == null) return accent;
  if (pct >= CRIT_PCT) return CRIT_COLOR;
  if (pct >= WARN_PCT) return WARN_COLOR;
  return accent;
}

export function visibleButtons(st) {
  return BUTTONS.filter((b) => st.buttons[b.key]);
}

export function faceBlocks(node, st, sample, peak) {
  const blocks = [];
  const dev = pickDevice(st, sample);
  if (st.layout === "strip") {
    blocks.push({ kind: "strip1", h: M.stripH + 2 });
  } else {
    if (st.show.gentime) blocks.push({ kind: "timer", h: M.timerH, text: formatDuration(getElapsedMs()), hot: _running });
    if (st.showTitle) blocks.push({ kind: "title", h: M.titleH, text: deviceLabel(dev) });
    for (const r of barRows(node, st, sample)) blocks.push({ kind: "bar", h: M.rowH, row: r });
    const sc = scalarItems(st, sample, peak);
    if (sc.length) blocks.push({ kind: "strip", h: M.stripH, items: sc });
  }
  const btns = visibleButtons(st);
  if (btns.length) blocks.push({ kind: "buttons", h: M.btnH, items: btns });
  return blocks;
}

export function contentHeight(node, st, sample, peak) {
  const blocks = faceBlocks(node, st, sample, peak);
  let h = M.padY * 2;
  blocks.forEach((b, i) => {
    h += b.h + (i ? M.gap : 0);
  });
  return Math.max(h, M.padY * 2 + M.rowH);
}

const _nodes = new Set();
let _timer = null;
let _runClock = null;
let _inflight = false;
let _sample = null;
let _running = false;
let _runStartMs = 0;
let _lastRunMs = null;
let _listeners = false;
const _peaks = new Map();

function devKey(dev) {
  return String(dev?.index ?? dev?.name ?? 0);
}

export function getElapsedMs() {
  if (_running && _runStartMs > 0) return Math.max(0, performance.now() - _runStartMs);
  return _lastRunMs;
}

export function peakFor(st, sample) {
  const dev = pickDevice(st, sample || _sample);
  if (!dev) return null;
  return _peaks.get(devKey(dev)) || null;
}

export function lastSample() { return _sample; }
export function isRunning() { return _running; }

export function resetPeak(st) {
  const dev = pickDevice(st, _sample);
  if (dev) _peaks.delete(devKey(dev));
  else _peaks.clear();
  repaintAll();
}

function notePeak(sample) {
  for (const dev of sample?.devices || []) {
    if (!(dev.total > 0) || dev.used == null) continue;
    const k = devKey(dev);
    const cur = _peaks.get(k);
    if (!cur || dev.used > cur.used) {
      _peaks.set(k, { used: dev.used, total: dev.total, pct: (dev.used / dev.total) * 100 });
    }
  }
}

export function addNode(node) {
  _nodes.add(node);
  installRunListeners();
  kick();
}

export function removeNode(node) {
  _nodes.delete(node);
  if (!_nodes.size) {
    if (_timer != null) { clearTimeout(_timer); _timer = null; }
    if (_runClock != null) { clearInterval(_runClock); _runClock = null; }
  }
}

function repaintAll() {
  for (const node of _nodes) {
    try { node._smpRepaint?.(); } catch {}
  }
}

function nextDelay() {
  let ms = 5000;
  let fast = false;
  for (const node of _nodes) {
    const st = readState(node);
    ms = Math.min(ms, Math.max(250, Number(st.interval) || 1000));
    if (st.fastWhileRunning) fast = true;
  }
  if (!_nodes.size) return 2000;
  if (_running && fast) ms = Math.max(300, Math.round(ms / 3));
  return ms;
}

function shouldPause() {
  if (typeof document === "undefined" || !document.hidden) return false;
  if (!_nodes.size) return true;
  for (const node of _nodes) if (!readState(node).pauseHidden) return false;
  return true;
}

async function tick() {
  _timer = null;
  if (!_nodes.size) return;
  if (_inflight || shouldPause()) {
    schedule();
    return;
  }
  _inflight = true;
  const aborter = typeof AbortController !== "undefined" ? new AbortController() : null;
  const abortT = aborter ? setTimeout(() => aborter.abort(), 15000) : null;
  try {
    const res = await api.fetchApi("/aio_studio/api/stats", {
      cache: "no-store",
      signal: aborter ? aborter.signal : undefined,
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.ok) {
        _sample = data;
        notePeak(data);
      }
    }
  } catch {} finally {
    if (abortT != null) clearTimeout(abortT);
    _inflight = false;
  }
  repaintAll();
  schedule();
}

function schedule() {
  if (_timer != null || !_nodes.size) return;
  _timer = setTimeout(tick, nextDelay());
}

export function kick() {
  if (_timer != null) {
    clearTimeout(_timer);
    _timer = null;
  }
  tick();
}

function installRunListeners() {
  if (_listeners) return;
  _listeners = true;
  try {
    api.addEventListener("execution_start", () => {
      _running = true;
      _runStartMs = performance.now();
      _peaks.clear();
      if (_runClock == null) {
        _runClock = setInterval(repaintAll, 50);
      }
      kick();
    });
    const done = () => {
      if (!_running) return;
      _running = false;
      if (_runStartMs > 0) {
        _lastRunMs = performance.now() - _runStartMs;
      }
      if (_runClock != null) {
        clearInterval(_runClock);
        _runClock = null;
      }
      kick();
    };
    api.addEventListener("execution_success", done);
    api.addEventListener("execution_error", done);
    api.addEventListener("execution_interrupted", done);
    api.addEventListener("status", (e) => {
      const rem = e?.detail?.exec_info?.queue_remaining;
      if (rem === 0) done();
    });
  } catch {}
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) kick();
    });
  }
}

export async function freeMemory({ unloadOnly = false } = {}) {
  const body = unloadOnly ? { unload_models: true } : { unload_models: true, free_memory: true };
  try {
    const res = await api.fetchApi("/free", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
if (!res.ok) throw new Error("HTTP " + res.status);
} catch (e) {
return { ok: false, message: String(e?.message || e) };
}
setTimeout(kick, 350);
setTimeout(kick, 1400);
return { ok: true };
}