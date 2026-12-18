const state = { days: [], dayIndex: 0, sleepMode: "timeline", undoStack: [], redoStack: [] };
const stageColors = { deep: "#6366f1", rem: "#c084fc", light: "#475569", awake: "#fbbf24" };
const stageLabels = { deep: "深眠", rem: "REM", light: "淺眠", awake: "清醒" };
const stageY = { awake: 26, rem: 64, light: 104, deep: 144 };
const zoneColors = ["#38bdf8", "#2dd4bf", "#a3e635", "#fbbf24", "#fb7185"];

const formatSec = (sec) => sec < 60 ? `${sec}s` : (sec % 60 ? `${Math.floor(sec / 60)}m ${sec % 60}s` : `${Math.floor(sec / 60)}m`);
const announce = (msg) => { const el = document.getElementById("live-status"); if (el) el.textContent = msg; };
const currentDay = () => state.days[state.dayIndex];

function updateUndoButtons() {
  document.getElementById("undo-btn").disabled = state.undoStack.length === 0;
  document.getElementById("redo-btn").disabled = state.redoStack.length === 0;
}
function pushUndoSnapshot() {
  state.undoStack.push(JSON.stringify(state.days));
  state.redoStack = [];
  updateUndoButtons();
}

function renderRings(day) {
  const panel = document.getElementById("rings-panel");
  const items = [
    { zh: "睡眠", en: "SLEEP", val: `${day.rings.sleep.score}%`, pct: day.rings.sleep.score, stroke: "#93c5fd", data: day.rings.sleep },
    { zh: "恢復", en: "RECOVERY", val: `${day.rings.recovery.score}%`, pct: day.rings.recovery.score, stroke: "#fbbf24", data: day.rings.recovery },
    { zh: "負荷", en: "STRAIN", val: day.rings.strain.score.toFixed(1), pct: Math.min(100, (day.rings.strain.score / day.rings.strain.max) * 100), stroke: "#38bdf8", data: day.rings.strain },
  ];
  const r = 44, c = 2 * Math.PI * r;
  panel.innerHTML = items.map((item) => {
    const dash = ((item.pct / 100) * c).toFixed(1);
    return `<div class="ring-card"><svg class="ring-svg" viewBox="0 0 112 112" role="img" aria-label="${item.zh} ${item.val}，${item.data.sub}"><circle class="ring-track" cx="56" cy="56" r="${r}"></circle><circle class="ring-arc" cx="56" cy="56" r="${r}" stroke="${item.stroke}" stroke-dasharray="${dash} ${c.toFixed(1)}"></circle><text class="ring-value" x="56" y="63" text-anchor="middle">${item.val}</text></svg><div class="ring-title">${item.zh}<span class="ring-en">${item.en}</span></div><div class="ring-sub">${item.data.sub}</div><span class="ring-delta tone-${item.data.status}">${item.data.debt}</span></div>`;
  }).join("");
}

function renderVitals(day) {
  document.getElementById("vitals-grid").innerHTML = day.vitals.map((v) =>
    `<div class="vital-cell"><div class="vital-head"><span>${v.label}</span><span class="vital-time">${v.time}</span></div><div class="vital-val-row"><span class="vital-val">${v.value}</span><span class="vital-unit">${v.unit}</span></div><div class="vital-delta tone-${v.deltaTone}">${v.delta}</div></div>`
  ).join("");
}

function renderTelemetry(day) {
  const t = day.telemetry;
  document.getElementById("telemetry-auto").innerHTML =
    `<div class="kpi-inline"><span class="kpi-inline-label">步數</span><span class="kpi-inline-val accent">${t.steps.toLocaleString("en-US")}</span></div>` +
    `<div class="kpi-inline"><span class="kpi-inline-label">已知消耗</span><span class="kpi-inline-val">${t.activeKcal.toLocaleString("en-US")} kcal</span></div>`;
  const logged = [];
  if (t.intakeKcal !== null) {
    const diff = t.intakeKcal - t.activeKcal;
    logged.push(`<div class="kpi-inline"><span class="kpi-inline-label">攝取熱量</span><span class="kpi-inline-val ok">${t.intakeKcal.toLocaleString("en-US")} kcal</span></div>`);
    logged.push(`<div class="kpi-inline"><span class="kpi-inline-label">熱量差額</span><span class="kpi-inline-val">${diff >= 0 ? "+" : ""}${diff.toLocaleString("en-US")} kcal</span></div>`);
  }
  if (t.gripLeftKg !== null || t.gripRightKg !== null) {
    const l = t.gripLeftKg !== null ? `${t.gripLeftKg.toFixed(1)} kg` : "未填";
    const r = t.gripRightKg !== null ? `${t.gripRightKg.toFixed(1)} kg` : "未填";
    logged.push(`<div class="kpi-inline"><span class="kpi-inline-label">握力 (左 / 右)</span><span class="kpi-inline-val">${l} / ${r}</span></div>`);
  }
  document.getElementById("telemetry-logged").innerHTML = logged.join("");
  document.getElementById("zones-strip").innerHTML = t.zones.map((sec, idx) =>
    `<div class="zone-item"><span class="zone-label"><span class="zone-dot" style="background:${zoneColors[idx]}"></span>Zone ${idx + 1}</span><span class="zone-val">${formatSec(sec)}</span></div>`
  ).join("");
}

function renderSleep(day) {
  const s = day.sleep;
  document.getElementById("sleep-window-meta").textContent = `${s.window} · 實睡 ${s.actual}`;
  document.getElementById("deep-rem-total").textContent = s.deepPlusRem;
  document.getElementById("sleep-kpis").innerHTML =
    `<div class="sleep-kpi"><span class="sleep-kpi-label">時數 / 需求</span><span class="sleep-kpi-val ${s.ratioPct < 80 ? "warn" : ""}">${s.ratioPct}%</span><span class="sleep-kpi-sub">${s.debtLabel}</span></div>` +
    `<div class="sleep-kpi"><span class="sleep-kpi-label">睡眠規律</span><span class="sleep-kpi-val">${s.regularity}%</span><span class="sleep-kpi-sub">就寢節律穩定</span></div>` +
    `<div class="sleep-kpi"><span class="sleep-kpi-label">睡眠效率</span><span class="sleep-kpi-val">${s.efficiency}%</span><span class="sleep-kpi-sub">臥床實睡比</span></div>` +
    `<div class="sleep-kpi"><span class="sleep-kpi-label">高睡眠壓力</span><span class="sleep-kpi-val">${s.highPressure}%</span><span class="sleep-kpi-sub">夜間交感比例</span></div>`;

  const stage = document.getElementById("sleep-chart-stage");
  const readout = document.getElementById("sleep-readout");
  if (state.sleepMode === "summary") {
    stage.innerHTML = `<div class="summary-bars">${s.stages.map((st) =>
      `<div class="summary-row"><span>${st.label}</span><div class="summary-track"><div class="summary-fill" style="width:${st.pct}%;background:${stageColors[st.stage]}"></div></div><span>${st.duration} (${st.pct}%)</span></div>`
    ).join("")}</div>`;
    readout.textContent = `深眠 ${s.stages[3].duration} + REM ${s.stages[1].duration} = ${s.deepPlusRem} 修復期`;
    return;
  }

  const pts = s.timeline, w = 540, h = 176, padL = 46, padR = 14;
  const stepX = (w - padL - padR) / Math.max(1, pts.length - 1);
  if (state.sleepMode === "hr") {
    const hrs = pts.map((p) => p.hr);
    const minHr = Math.min(...hrs) - 3, maxHr = Math.max(...hrs) + 3;
    const coords = pts.map((p, i) => ({ x: padL + i * stepX, y: 146 - ((p.hr - minHr) / (maxHr - minHr)) * 118, p }));
    const d = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    stage.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="group" aria-label="夜間睡眠心率曲線"><text x="6" y="32" fill="#8fa0b5" font-size="11">${maxHr} bpm</text><text x="6" y="148" fill="#8fa0b5" font-size="11">${minHr} bpm</text><path d="${d}" fill="none" stroke="#38bdf8" stroke-width="2.5"></path>${coords.map((c, i) => `<circle class="sleep-node" data-idx="${i}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="#38bdf8" tabindex="0" role="button" aria-label="${c.p.t} 心率 ${c.p.hr} bpm (${stageLabels[c.p.stage]})"></circle>`).join("")}</svg>`;
  } else {
    const segs = pts.map((p, i) => ({ x1: padL + i * stepX, width: Math.max(8, (i < pts.length - 1 ? padL + (i + 1) * stepX : w - padR) - (padL + i * stepX) - 2), y: stageY[p.stage], p, i }));
    stage.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="group" aria-label="睡眠分期階梯圖">${Object.entries(stageY).map(([k, y]) => `<line x1="${padL}" y1="${y + 8}" x2="${w - padR}" y2="${y + 8}" stroke="rgba(255,255,255,0.06)" /><text x="4" y="${y + 12}" fill="#a6b4c6" font-size="11">${stageLabels[k]}</text>`).join("")}${segs.map((sg) => `<rect class="sleep-node" data-idx="${sg.i}" x="${sg.x1.toFixed(1)}" y="${sg.y}" width="${sg.width.toFixed(1)}" height="16" rx="4" fill="${stageColors[sg.p.stage]}" tabindex="0" role="button" aria-label="${sg.p.t} ${stageLabels[sg.p.stage]} 心率 ${sg.p.hr} bpm"></rect>`).join("")}<text x="${padL}" y="172" fill="#8fa0b5" font-size="10">${pts[0].t}</text><text x="${w - padR - 32}" y="172" fill="#8fa0b5" font-size="10">${pts[pts.length - 1].t}</text></svg>`;
  }
  stage.querySelectorAll(".sleep-node").forEach((node) => {
    const show = () => { const p = pts[Number(node.dataset.idx)]; readout.textContent = `${p.t} · 分期：${stageLabels[p.stage]} · 心率 ${p.hr} bpm`; };
    node.addEventListener("mouseenter", show); node.addEventListener("focus", show); node.addEventListener("click", show);
  });
}

function renderStress(day) {
  const st = day.stress, pts = st.points;
  document.getElementById("stress-updated-meta").textContent = `更新於 ${st.updatedAt} · ${pts[0].t} — ${pts[pts.length - 1].t}`;
  document.getElementById("stress-episode-badge").textContent = `高壓時段 ${st.highEpisodes} / ${st.episodeLimit}`;
  const w = 480, h = 176, padL = 32, padR = 14, stepX = (w - padL - padR) / Math.max(1, pts.length - 1);
  const coords = pts.map((p, i) => ({ x: padL + i * stepX, y: 148 - (Math.min(3, p.v) / 3) * 124, p }));
  const d = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const area = `${d} L${coords[coords.length - 1].x.toFixed(1)},148 L${coords[0].x.toFixed(1)},148 Z`;
  const stage = document.getElementById("stress-chart-stage"), readout = document.getElementById("stress-readout");
  stage.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="group" aria-label="全日壓力分布曲線">${[3, 2, 1, 0].map((tick) => { const y = 148 - (tick / 3) * 124; return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.07)" /><text x="4" y="${(y + 4).toFixed(1)}" fill="#8fa0b5" font-size="10">${tick}.0</text>`; }).join("")}<path d="${area}" fill="rgba(45, 212, 191, 0.12)"></path><path d="${d}" fill="none" stroke="#2dd4bf" stroke-width="2.4"></path>${coords.map((c, i) => `<circle class="stress-node" data-idx="${i}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="${c.p.v >= 2.0 ? "#fbbf24" : "#2dd4bf"}" tabindex="0" role="button" aria-label="${c.p.t} 壓力指數 ${c.p.v.toFixed(2)}"></circle>`).join("")}<text x="${padL}" y="170" fill="#8fa0b5" font-size="10">${pts[0].t}</text><text x="${w - padR - 32}" y="170" fill="#8fa0b5" font-size="10">${pts[pts.length - 1].t}</text></svg>`;
  stage.querySelectorAll(".stress-node").forEach((node) => {
    const show = () => { const p = pts[Number(node.dataset.idx)]; const lv = p.v >= 2.0 ? "高壓" : p.v >= 1.0 ? "中壓" : "低壓"; readout.textContent = `${p.t} · 壓力指數 ${p.v.toFixed(2)} / 3.0（${lv}）`; };
    node.addEventListener("mouseenter", show); node.addEventListener("focus", show); node.addEventListener("click", show);
  });
  document.getElementById("stress-stacked-bar").innerHTML = `<div class="stress-seg-low" style="width:${st.lowPct}%"></div><div class="stress-seg-med" style="width:${st.medPct}%"></div><div class="stress-seg-high" style="width:${st.highPct}%"></div>`;
  document.getElementById("stress-legend").innerHTML = `<div class="stress-stat"><strong>${st.low}</strong><span>低壓力 (${st.lowPct}%)</span></div><div class="stress-stat"><strong>${st.med}</strong><span>中壓力 (${st.medPct}%)</span></div><div class="stress-stat"><strong>${st.high}</strong><span>高壓力 (${st.highPct}%)</span></div>`;
}

function renderAll() {
  const day = currentDay();
  document.getElementById("current-date").textContent = `${day.date} ${day.weekday}`;
  document.getElementById("sidebar-sync-time").textContent = day.syncTime;
  document.getElementById("prev-day").disabled = state.dayIndex >= state.days.length - 1;
  document.getElementById("next-day").disabled = state.dayIndex <= 0;
  renderRings(day); renderVitals(day); renderTelemetry(day); renderSleep(day); renderStress(day); updateUndoButtons();
}

function toggleLogPopover(open) {
  const pop = document.getElementById("quick-log-popover"), btn = document.getElementById("open-log-btn");
  const next = typeof open === "boolean" ? open : pop.hidden;
  pop.hidden = !next; btn.setAttribute("aria-expanded", String(next));
  if (next) {
    const t = currentDay().telemetry;
    document.getElementById("input-intake").value = t.intakeKcal ?? "";
    document.getElementById("input-grip-l").value = t.gripLeftKg ?? "";
    document.getElementById("input-grip-r").value = t.gripRightKg ?? "";
    document.getElementById("input-intake").focus();
  }
}

async function init() {
  const res = await fetch("sample.json");
  state.days = (await res.json()).days;
  renderAll();
  document.getElementById("prev-day").addEventListener("click", () => { if (state.dayIndex < state.days.length - 1) { state.dayIndex += 1; renderAll(); announce(`已切換至 ${currentDay().date}`); } });
  document.getElementById("next-day").addEventListener("click", () => { if (state.dayIndex > 0) { state.dayIndex -= 1; renderAll(); announce(`已切換至 ${currentDay().date}`); } });
  document.querySelectorAll("[data-sleep-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sleepMode = btn.dataset.sleepMode;
      document.querySelectorAll("[data-sleep-mode]").forEach((b) => { const a = b === btn; b.classList.toggle("is-active", a); b.setAttribute("aria-selected", String(a)); });
      renderSleep(currentDay());
    });
  });
  document.getElementById("open-log-btn").addEventListener("click", () => toggleLogPopover());
  document.getElementById("cancel-log-btn").addEventListener("click", () => toggleLogPopover(false));
  document.getElementById("quick-log-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const intakeRaw = document.getElementById("input-intake").value.trim();
    const leftRaw = document.getElementById("input-grip-l").value.trim();
    const rightRaw = document.getElementById("input-grip-r").value.trim();
    pushUndoSnapshot();
    const t = currentDay().telemetry;
    t.intakeKcal = intakeRaw === "" ? null : Number(intakeRaw);
    t.gripLeftKg = leftRaw === "" ? null : Number(leftRaw);
    t.gripRightKg = rightRaw === "" ? null : Number(rightRaw);
    toggleLogPopover(false); renderTelemetry(currentDay()); announce("已更新手動補登指標");
  });
  document.getElementById("undo-btn").addEventListener("click", () => { if (!state.undoStack.length) return; state.redoStack.push(JSON.stringify(state.days)); state.days = JSON.parse(state.undoStack.pop()); renderAll(); announce("已復原上一次補登"); });
  document.getElementById("redo-btn").addEventListener("click", () => { if (!state.redoStack.length) return; state.undoStack.push(JSON.stringify(state.days)); state.days = JSON.parse(state.redoStack.pop()); renderAll(); announce("已重做補登變更"); });
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    if (e.key === "ArrowLeft") document.getElementById("prev-day").click();
    if (e.key === "ArrowRight") document.getElementById("next-day").click();
    if (e.key === "Escape" && !document.getElementById("quick-log-popover").hidden) toggleLogPopover(false);
  });
}
init();
