const FIELDS = ["route_code","departure_time","vehicle_plate","driver_name","capacity_limit","status","dispatch_notes"];
const HEADER = ["trip_id", ...FIELDS];
let trips = [], selected = new Set(), highlightedId = null, undoStack = [], redoStack = [], dirtyFields = new Set(), seq = 1;
const $ = id => document.getElementById(id);
const rowList = $("rowList"), emptyState = $("emptyState"), statusBar = $("statusBar"), editForm = $("editForm");
const fieldEls = { route_code:[$("fRoute"),$("mRoute")], departure_time:[$("fTime"),$("mTime")], vehicle_plate:[$("fPlate"),$("mPlate")], driver_name:[$("fDriver"),$("mDriver")], capacity_limit:[$("fCap"),$("mCap")], status:[$("fStatus"),$("mStatus")], dispatch_notes:[$("fNotes"),$("mNotes")] };
const setStatus = (m, err=false) => { statusBar.textContent = m; statusBar.classList.toggle("error", err); };
const cloneTrips = arr => arr.map(t => ({ ...t }));
const pushUndo = snap => { undoStack.push(snap); redoStack = []; updateHist(); };
const updateHist = () => { $("undoBtn").disabled = !undoStack.length; $("redoBtn").disabled = !redoStack.length; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));

function renderList() {
  rowList.innerHTML = "";
  emptyState.hidden = trips.length > 0;
  $("countLabel").textContent = `${trips.length} 筆班次｜已選 ${selected.size} 筆`;
  $("selectAll").checked = trips.length > 0 && selected.size === trips.length;
  $("selectAll").indeterminate = selected.size > 0 && selected.size < trips.length;
  for (const t of trips) {
    const li = document.createElement("li");
    li.className = "row"; li.dataset.id = t.trip_id;
    li.dataset.selected = selected.has(t.trip_id) ? "true" : "false";
    li.dataset.highlight = highlightedId === t.trip_id ? "true" : "false";
    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = selected.has(t.trip_id);
    cb.setAttribute("aria-label", `選取班次 ${t.trip_id}`);
    cb.addEventListener("change", () => { highlightedId = t.trip_id; cb.checked ? selected.add(t.trip_id) : selected.delete(t.trip_id); render(); });
    const main = document.createElement("div"); main.className = "row-main";
    const top = document.createElement("div"); top.className = "row-top";
    top.innerHTML = `<span class="trip-id">${esc(t.trip_id)}</span><span class="time">${esc(t.departure_time ?? "待排班")}</span><span class="badge">${esc(t.route_code)}</span><span class="badge">${esc(t.status)}</span>`;
    const meta = document.createElement("div"); meta.className = "meta";
    meta.textContent = `車牌：${t.vehicle_plate ?? "未派車"}｜駕駛：${t.driver_name ?? "未指派"}｜上限：${t.capacity_limit} 人`;
    main.append(top, meta);
    if (t.dispatch_notes) { const n = document.createElement("div"); n.className = "notes"; n.textContent = t.dispatch_notes; main.append(n); }
    const btn = document.createElement("button"); btn.type = "button"; btn.textContent = "編輯"; btn.setAttribute("aria-label", `編輯班次 ${t.trip_id}`);
    btn.addEventListener("click", () => { highlightedId = t.trip_id; selected = new Set([t.trip_id]); render(); $("fRoute").focus(); });
    li.append(cb, main, btn); rowList.append(li);
  }
}

function renderInspector() {
  dirtyFields.clear();
  const selTrips = trips.filter(t => selected.has(t.trip_id));
  const hasSel = selTrips.length > 0;
  $("applyBtn").disabled = !hasSel; $("clearSelBtn").disabled = !hasSel;
  if (!hasSel) {
    $("inspectorTitle").textContent = "情境編輯器";
    $("inspectorHint").textContent = "選取 1 筆或多筆班次即可就地編輯；未修改的混雜欄位將保持原值。";
    for (const f of FIELDS) { const [el, tag] = fieldEls[f]; el.disabled = true; el.value = ""; el.placeholder = ""; tag.textContent = ""; }
    return;
  }
  $("inspectorTitle").textContent = selTrips.length === 1 ? `編輯 ${selTrips[0].trip_id}` : `批次編輯（已選 ${selTrips.length} 筆）`;
  $("inspectorHint").textContent = selTrips.length === 1 ? "修改欄位後按「套用變更」即可更新並支援單步復原。" : "相同欄位顯示共同值，相異欄位標記 Mixed；僅會覆寫您本次修改的欄位。";
  for (const f of FIELDS) {
    const [el, tag] = fieldEls[f]; el.disabled = false;
    const vals = selTrips.map(t => t[f] ?? null);
    const same = vals.every(v => v === vals[0]);
    if (same) { el.value = vals[0] === null ? "" : String(vals[0]); el.placeholder = vals[0] === null ? "（空值）" : ""; tag.textContent = ""; el.dataset.mixed = "false"; }
    else { el.value = ""; el.placeholder = "Mixed"; tag.textContent = "Mixed"; el.dataset.mixed = "true"; }
  }
}

function render() { renderList(); renderInspector(); updateHist(); }

for (const f of FIELDS) {
  const [el, tag] = fieldEls[f];
  const mark = () => { dirtyFields.add(f); tag.textContent = "已變更"; el.dataset.mixed = "false"; };
  el.addEventListener("input", mark); el.addEventListener("change", mark);
}

editForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!selected.size || !dirtyFields.size) { setStatus("未偵測到欄位變更，已保留原資料。"); return; }
  const updates = {};
  for (const f of dirtyFields) {
    const raw = fieldEls[f][0].value;
    if (f === "capacity_limit") { const n = Number(raw); if (!Number.isInteger(n) || n < 8 || n > 45) { setStatus("載客上限須為 8 至 45 的整數。", true); fieldEls[f][0].focus(); return; } updates[f] = n; }
    else if (f === "departure_time") { if (raw !== "" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(raw)) { setStatus("發車時間格式須為 HH:mm 或留空。", true); fieldEls[f][0].focus(); return; } updates[f] = raw === "" ? null : raw; }
    else if (f === "route_code" || f === "status") { if (raw !== "") updates[f] = raw; }
    else { updates[f] = raw === "" ? null : raw; }
  }
  const keys = Object.keys(updates);
  if (!keys.length) { setStatus("未選擇有效新值，已保留原資料。"); return; }
  pushUndo(cloneTrips(trips));
  for (const t of trips) { if (selected.has(t.trip_id)) for (const k of keys) t[k] = updates[k]; }
  render(); setStatus(`已套用至 ${selected.size} 筆班次（更新欄位：${keys.join(", ")}）。`);
});

$("addBtn").addEventListener("click", () => {
  pushUndo(cloneTrips(trips));
  const id = `SH-20261216-${String(seq++).padStart(3, "0")}`;
  trips.push({ trip_id:id, route_code:"R1-園區北線", departure_time:"08:00", vehicle_plate:null, driver_name:null, capacity_limit:20, status:"待派車", dispatch_notes:null });
  highlightedId = id; selected = new Set([id]); render(); setStatus(`已新增班次 ${id}。`);
});
$("clearSelBtn").addEventListener("click", () => { selected.clear(); render(); rowList.focus(); });
$("selectAll").addEventListener("change", e => { selected = e.target.checked ? new Set(trips.map(t => t.trip_id)) : new Set(); render(); });
const doUndo = () => { if (!undoStack.length) return; redoStack.push(cloneTrips(trips)); trips = undoStack.pop(); selected = new Set([...selected].filter(id => trips.some(t => t.trip_id === id))); render(); setStatus("已復原上一步變更。"); };
const doRedo = () => { if (!redoStack.length) return; undoStack.push(cloneTrips(trips)); trips = redoStack.pop(); selected = new Set([...selected].filter(id => trips.some(t => t.trip_id === id))); render(); setStatus("已重做變更。"); };
$("undoBtn").addEventListener("click", doUndo); $("redoBtn").addEventListener("click", doRedo);

rowList.addEventListener("keydown", e => {
  if (!trips.length) return;
  let idx = trips.findIndex(t => t.trip_id === highlightedId);
  if (e.key === "ArrowDown") { e.preventDefault(); idx = Math.min(trips.length - 1, idx < 0 ? 0 : idx + 1); highlightedId = trips[idx].trip_id; renderList(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); idx = Math.max(0, idx <= 0 ? 0 : idx - 1); highlightedId = trips[idx].trip_id; renderList(); }
  else if (e.key === " ") { e.preventDefault(); if (idx < 0) { idx = 0; highlightedId = trips[0].trip_id; } const id = trips[idx].trip_id; selected.has(id) ? selected.delete(id) : selected.add(id); render(); }
  else if (e.key === "Enter" && selected.size) { e.preventDefault(); $("fStatus").focus(); }
  else if (e.key === "Escape" && selected.size) { e.preventDefault(); selected.clear(); render(); }
});
document.addEventListener("keydown", e => {
  const inText = document.activeElement?.matches("input[type=text],input[type=number],textarea");
  if ((e.ctrlKey || e.metaKey) && !inText && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); }
  else if ((e.ctrlKey || e.metaKey) && !inText && e.key.toLowerCase() === "y") { e.preventDefault(); doRedo(); }
  else if (e.key === "Escape" && document.activeElement?.closest("#inspector")) { e.preventDefault(); rowList.focus(); }
});

function wantsVisible(c) { return c instanceof HTMLElement && c.matches("input:not([type=checkbox]),select,textarea,:focus-visible"); }
function keepVisible(c) {
  if (!(c instanceof HTMLElement) || !c.isConnected) return;
  const b = (c.closest(".field") || c).getBoundingClientRect();
  const top = 6, bottom = innerHeight - 6;
  if (b.height > bottom - top || b.top < top) window.scrollBy(0, b.top - top);
  else if (b.bottom > bottom) window.scrollBy(0, b.bottom - bottom);
}
document.addEventListener("focusin", e => { if (!wantsVisible(e.target)) return; keepVisible(e.target); requestAnimationFrame(() => { if (document.activeElement === e.target) keepVisible(e.target); }); });
const obs = new ResizeObserver(() => { const el = document.activeElement; if (!wantsVisible(el)) return; keepVisible(el); requestAnimationFrame(() => { if (document.activeElement === el) keepVisible(el); }); });
for (const t of [document.body, document.querySelector("header"), document.querySelector("main"), $("inspector")]) if (t) obs.observe(t);

const csvEscape = v => { if (v === null || v === undefined) return ""; const s = String(v); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s; };
const toCsv = rows => "\uFEFF" + [HEADER.join(","), ...rows.map(r => HEADER.map(h => csvEscape(r[h])).join(","))].join("\r\n");
function parseCsv(text) {
  const s = text.replace(/^\uFEFF/, ""); const rows = []; let row = [], cell = "", inQ = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQ) { if (ch === "\"" && s[i+1] === "\"") { cell += "\""; i++; } else if (ch === "\"") inQ = false; else cell += ch; }
    else { if (ch === "\"") inQ = true; else if (ch === ",") { row.push(cell); cell = ""; } else if (ch === "\r" && s[i+1] === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; i++; } else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else cell += ch; }
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const [hdr, ...body] = rows;
  return body.filter(r => r.some(c => c !== "")).map(r => { const o = {}; hdr.forEach((h, i) => { const v = r[i] ?? ""; o[h] = h === "capacity_limit" ? Number(v) : (v === "" ? null : v); }); return o; });
}
const dl = (n, m, c) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([c], {type:m})); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
$("exportCsvBtn").addEventListener("click", () => dl("shuttle-dispatch.csv", "text/csv;charset=utf-8", toCsv(trips)));
$("exportJsonBtn").addEventListener("click", () => dl("shuttle-dispatch.json", "application/json;charset=utf-8", JSON.stringify(trips, null, 2)));
$("importBtn").addEventListener("click", () => $("fileInput").click());
$("fileInput").addEventListener("change", async e => { const f = e.target.files?.[0]; if (!f) return; const txt = await f.text(); pushUndo(cloneTrips(trips)); trips = f.name.endsWith(".json") ? JSON.parse(txt) : parseCsv(txt); selected.clear(); highlightedId = trips[0]?.trip_id ?? null; e.target.value = ""; render(); setStatus(`已匯入 ${trips.length} 筆班次。`); });
window.__shuttleApi = { load(d){ trips = cloneTrips(d); selected.clear(); highlightedId = trips[0]?.trip_id ?? null; undoStack = []; redoStack = []; render(); }, dump(){ return cloneTrips(trips); }, toCsv(){ return toCsv(trips); }, parseCsv };
render();
