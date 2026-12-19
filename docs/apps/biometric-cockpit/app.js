(() => {
  const STORAGE_KEY = "biometric-cockpit-overrides-v1";
  const STAGE_META = {
    awake: { label: "清醒", color: "#fbbf24", stroke: "#fde68a", y: 24 },
    rem:   { label: "REM",  color: "#c084fc", stroke: "#e9d5ff", y: 66 },
    light: { label: "淺眠", color: "#64748b", stroke: "#94a3b8", y: 108 },
    deep:  { label: "深眠", color: "#6366f1", stroke: "#a5b4fc", y: 150 }
  };
  const VIEW_META = {
    health: {
      title: "健康遙測",
      subtitle: "對齊個人 7 日基準的恢復、睡眠債與壓力分布"
    },
    analytics: {
      title: "趨勢分析",
      subtitle: "檢視 7 日恢復、睡眠缺口、高負荷日與缺漏偵測"
    },
    coach: {
      title: "負荷建議",
      subtitle: "依據當日 HRV、睡眠修復與活動負荷產生訓練調整指引"
    }
  };

  const state = {
    data: null,
    dayIndex: 0,
    activeView: "health",
    sleepMode: "timeline",
    overrides: {},
    undoStack: [],
    redoStack: []
  };

  const $ = (id) => document.getElementById(id);

  function loadOverrides() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveOverrides() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.overrides));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function cloneOverrides(obj) {
    return JSON.parse(JSON.stringify(obj || {}));
  }

  function announce(msg) {
    const el = $("live-status");
    if (el) el.textContent = msg;
  }

  function currentDay() {
    return state.data.days[state.dayIndex];
  }

  function mergedTelemetry(day) {
    const ov = state.overrides[day.date] || {};
    return {
      ...day.telemetry,
      intakeKcal: ov.intakeKcal !== undefined ? ov.intakeKcal : day.telemetry.intakeKcal,
      gripLeftKg: ov.gripLeftKg !== undefined ? ov.gripLeftKg : day.telemetry.gripLeftKg,
      gripRightKg: ov.gripRightKg !== undefined ? ov.gripRightKg : day.telemetry.gripRightKg
    };
  }

  function formatDurationSec(sec) {
    if (!sec) return "0s";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  function bindRovingNodes(svg, selector, onActivate) {
    const nodes = Array.from(svg.querySelectorAll(selector));
    if (!nodes.length) return;
    nodes.forEach((node, idx) => {
      node.setAttribute("tabindex", idx === 0 ? "0" : "-1");
      node.addEventListener("focus", () => onActivate(idx, node));
      node.addEventListener("click", () => {
        nodes.forEach((n, i) => n.setAttribute("tabindex", i === idx ? "0" : "-1"));
        node.focus();
        onActivate(idx, node);
      });
      node.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % nodes.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + nodes.length) % nodes.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = nodes.length - 1;
        else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onActivate(idx, node);
          return;
        }
        if (next !== null) {
          e.preventDefault();
          e.stopPropagation();
          nodes[idx].setAttribute("tabindex", "-1");
          nodes[next].setAttribute("tabindex", "0");
          nodes[next].focus();
          onActivate(next, nodes[next]);
        }
      });
    });
  }

  function renderRings(day) {
    const { sleep, recovery, strain } = day.rings;
    const items = [
      {
        label: "SLEEP",
        value: sleep.score == null ? "—" : `${sleep.score}%`,
        pct: sleep.score == null ? 0 : Math.min(100, sleep.score),
        color: "#60a5fa",
        sub: sleep.sub,
        debt: sleep.debt
      },
      {
        label: "RECOVERY",
        value: recovery.score == null ? "—" : `${recovery.score}%`,
        pct: recovery.score == null ? 0 : Math.min(100, recovery.score),
        color: recovery.status === "warn" ? "#f59e0b" : "#34d399",
        sub: recovery.sub,
        debt: recovery.debt
      },
      {
        label: "STRAIN",
        value: strain.score == null ? "—" : strain.score.toFixed(1),
        pct: strain.score == null ? 0 : Math.min(100, (strain.score / (strain.max || 21)) * 100),
        color: "#22d3ee",
        sub: strain.sub,
        debt: strain.debt
      }
    ];
    const r = 42;
    const circ = 2 * Math.PI * r;
    $("rings-panel").innerHTML = items.map((item) => {
      const dash = ((item.pct / 100) * circ).toFixed(1);
      return `
        <div class="ring-card">
          <svg class="ring-svg" viewBox="0 0 100 100" role="img" aria-label="${item.label} ${item.value}">
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="#1e293b" stroke-width="8"></circle>
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="${item.color}" stroke-width="8"
              stroke-linecap="round" stroke-dasharray="${dash} ${circ.toFixed(1)}"
              transform="rotate(-90 50 50)"></circle>
            <text x="50" y="54" text-anchor="middle" class="ring-val">${item.value}</text>
          </svg>
          <div class="ring-label">${item.label}</div>
          <div class="ring-sub">${item.sub}</div>
          <div class="ring-debt">${item.debt}</div>
        </div>
      `;
    }).join("");
  }

  function renderVitals(day) {
    $("vitals-grid").innerHTML = day.vitals.map((v) => `
      <div class="vital-cell">
        <div class="vital-top">
          <span class="vital-label">${v.label}</span>
          <span class="vital-time">${v.time}</span>
        </div>
        <div class="vital-main">
          <strong class="vital-value">${v.value}</strong>
          <span class="vital-unit">${v.unit}</span>
        </div>
        <div class="vital-delta tone-${v.deltaTone || "ok"}">${v.delta}</div>
      </div>
    `).join("");
  }

  function renderTelemetry(day) {
    const t = mergedTelemetry(day);
    $("telemetry-auto").innerHTML = `
      <div class="tele-item"><span class="tele-label">步數</span><strong class="tele-val accent-blue">${t.steps.toLocaleString("en-US")}</strong></div>
      <div class="tele-item"><span class="tele-label">已知消耗</span><strong class="tele-val">${t.activeKcal.toLocaleString("en-US")} <small>kcal</small></strong></div>
    `;

    const logged = [];
    if (t.intakeKcal != null) {
      const balance = t.intakeKcal - t.activeKcal;
      const sign = balance > 0 ? "+" : "";
      logged.push(`<div class="tele-item"><span class="tele-label">攝取</span><strong class="tele-val">${t.intakeKcal.toLocaleString("en-US")} <small>kcal</small></strong></div>`);
      logged.push(`<div class="tele-item"><span class="tele-label">淨熱量</span><strong class="tele-val">${sign}${balance.toLocaleString("en-US")} <small>kcal</small></strong></div>`);
    }
    if (t.gripLeftKg != null || t.gripRightKg != null) {
      const l = t.gripLeftKg != null ? `${t.gripLeftKg} kg` : "—";
      const r = t.gripRightKg != null ? `${t.gripRightKg} kg` : "—";
      logged.push(`<div class="tele-item"><span class="tele-label">握力 L / R</span><strong class="tele-val">${l} / ${r}</strong></div>`);
    }
    $("telemetry-logged").innerHTML = logged.length
      ? logged.join("")
      : `<span class="empty-slot-hint">尚未補登飲食與握力（未填欄位已收摺）</span>`;

    const zoneColors = ["#60a5fa", "#34d399", "#fbbf24", "#fb923c", "#f43f5e"];
    $("zones-strip").innerHTML = (t.zones || [0, 0, 0, 0, 0]).map((sec, i) => `
      <div class="zone-chip">
        <span class="zone-dot" style="background:${zoneColors[i]}" aria-hidden="true"></span>
        <span class="zone-name">Z${i + 1}</span>
        <strong class="zone-val">${formatDurationSec(sec)}</strong>
      </div>
    `).join("");
  }

  function renderSleep(day) {
    const sl = day.sleep;
    const stage = $("sleep-chart-stage");
    const readout = $("sleep-readout");
    if (sl.missing) {
      $("sleep-window-meta").textContent = "感測器未佩戴 · 無睡眠區間資料";
      $("sleep-kpis").innerHTML = "";
      $("deep-rem-total").textContent = "未記錄";
      stage.innerHTML = `<div class="empty-chart-state" role="status"><strong>無睡眠感測資料</strong><p>${sl.missingReason || "當日夜間未偵測到穿戴裝置資料。"}</p></div>`;
      readout.textContent = "此日期無睡眠分期節點可供檢視";
      return;
    }
    $("sleep-window-meta").textContent = `${sl.window} · 實睡 ${sl.actual}`;
    $("deep-rem-total").textContent = sl.deepPlusRem;
    $("sleep-kpis").innerHTML = `
      <div class="sleep-kpi"><span>時數 / 需求</span><strong>${sl.ratioPct}% <small>${sl.actual} / ${sl.need}</small></strong></div>
      <div class="sleep-kpi"><span>睡眠規律</span><strong>${sl.regularity}%</strong></div>
      <div class="sleep-kpi"><span>睡眠效率</span><strong>${sl.efficiency}%</strong></div>
      <div class="sleep-kpi"><span>高壓比例</span><strong>${sl.highPressure}%</strong></div>
    `;
    const tl = sl.timeline || [];
    if (state.sleepMode === "summary") {
      stage.innerHTML = `<div class="stage-bars">${sl.stages.map((s) => {
        const meta = STAGE_META[s.stage] || STAGE_META.light;
        return `<div class="stage-bar-row"><span class="stage-bar-label">${s.label}</span><div class="stage-bar-track"><div class="stage-bar-fill" style="width:${s.pct}%;background:${meta.color};border:1px solid ${meta.stroke}"></div></div><span class="stage-bar-val">${s.duration} (${s.pct}%)</span></div>`;
      }).join("")}</div>`;
      readout.textContent = `修復總量 ${sl.deepPlusRem} · ${sl.debtLabel}`;
      return;
    }
    const W = 540, H = 196, padL = 46, padR = 16, plotW = W - padL - padR;
    if (state.sleepMode === "hr") {
      const hrs = tl.map((p) => p.hr);
      const minHr = Math.min(...hrs) - 4, maxHr = Math.max(...hrs) + 4;
      const pts = tl.map((p, i) => ({
        ...p,
        x: padL + (i / Math.max(1, tl.length - 1)) * plotW,
        y: 22 + ((maxHr - p.hr) / Math.max(1, maxHr - minHr)) * (H - 50)
      }));
      const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
      stage.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="夜間心率曲線，使用左右方向鍵巡覽節點">
        <line x1="${padL}" y1="22" x2="${W - padR}" y2="22" stroke="#1f2937" stroke-dasharray="3 3"/>
        <line x1="${padL}" y1="${H - 28}" x2="${W - padR}" y2="${H - 28}" stroke="#1f2937" stroke-dasharray="3 3"/>
        <text x="6" y="26" class="axis-text">${Math.round(maxHr)}</text>
        <text x="6" y="${H - 24}" class="axis-text">${Math.round(minHr)}</text>
        <polyline fill="none" stroke="#f472b6" stroke-width="2.5" points="${poly}"/>
        ${pts.map((p, i) => `<g class="chart-node" data-idx="${i}" role="button" aria-label="${p.t} 心率 ${p.hr} bpm"><rect x="${(p.x - 23).toFixed(1)}" y="${(p.y - 23).toFixed(1)}" width="46" height="46" fill="transparent"></rect><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="#f472b6" stroke="#0b0e12" stroke-width="1.5"></circle></g>`).join("")}
        <text x="${padL}" y="${H - 6}" class="axis-text">${tl[0]?.t || ""}</text>
        <text x="${W - padR}" y="${H - 6}" text-anchor="end" class="axis-text">${tl[tl.length - 1]?.t || ""}</text>
      </svg>`;
      bindRovingNodes(stage.querySelector("svg"), ".chart-node", (idx) => {
        const p = pts[idx], meta = STAGE_META[p.stage] || STAGE_META.light;
        readout.textContent = `${p.t} · 心率 ${p.hr} bpm（${meta.label}）`;
      });
      return;
    }
    const segW = plotW / Math.max(1, tl.length);
    const rects = tl.map((p, i) => {
      const meta = STAGE_META[p.stage] || STAGE_META.light, x = padL + i * segW;
      return `<g class="chart-node" data-idx="${i}" role="button" aria-label="${p.t} ${meta.label} 心率 ${p.hr} bpm"><rect x="${(x - 8).toFixed(1)}" y="${Math.max(0, meta.y - 11)}" width="${Math.max(46, segW).toFixed(1)}" height="46" fill="transparent"></rect><rect x="${x.toFixed(1)}" y="${meta.y}" width="${Math.max(6, segW - 2).toFixed(1)}" height="24" rx="4" fill="${meta.color}" stroke="${meta.stroke}" stroke-width="1.2"></rect></g>`;
    }).join("");
    stage.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="睡眠分期時間軸，使用左右方向鍵巡覽時段">
      ${Object.values(STAGE_META).map((m) => `<line x1="${padL}" y1="${m.y + 12}" x2="${W - padR}" y2="${m.y + 12}" stroke="#1c2430"/><text x="4" y="${m.y + 16}" class="axis-text">${m.label}</text>`).join("")}
      ${rects}
      <text x="${padL}" y="${H - 4}" class="axis-text">${tl[0]?.t || ""}</text>
      <text x="${W - padR}" y="${H - 4}" text-anchor="end" class="axis-text">${tl[tl.length - 1]?.t || ""}</text>
    </svg>`;
    bindRovingNodes(stage.querySelector("svg"), ".chart-node", (idx) => {
      const p = tl[idx], meta = STAGE_META[p.stage] || STAGE_META.light;
      readout.textContent = `${p.t} · ${meta.label} · 心率 ${p.hr} bpm`;
    });
  }

  function renderStress(day) {
    const st = day.stress, pts = st.points || [];
    $("stress-updated-meta").textContent = `更新於 ${st.updatedAt} · ${pts[0]?.t || ""} — ${pts[pts.length - 1]?.t || ""}`;
    $("stress-episode-badge").textContent = `高壓時段 ${st.highEpisodes} / ${st.episodeLimit}`;
    const W = 540, H = 196, padL = 34, padR = 16, padT = 18, padB = 26, plotW = W - padL - padR, plotH = H - padT - padB;
    const mapped = pts.map((p, i) => ({
      ...p,
      x: padL + (i / Math.max(1, pts.length - 1)) * plotW,
      y: padT + ((3 - Math.min(3, Math.max(0, p.v))) / 3) * plotH
    }));
    const linePts = mapped.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPts = `${padL},${padT + plotH} ${linePts} ${padL + plotW},${padT + plotH}`;
    const stage = $("stress-chart-stage");
    stage.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="日間壓力分布曲線，使用左右方向鍵巡覽節點">
      ${[0, 1, 2, 3].map((v) => {
        const y = padT + ((3 - v) / 3) * plotH;
        return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#1c2430"/><text x="6" y="${(y + 4).toFixed(1)}" class="axis-text">${v.toFixed(1)}</text>`;
      }).join("")}
      <polygon points="${areaPts}" fill="rgba(45,212,191,0.14)"/>
      <polyline fill="none" stroke="#2dd4bf" stroke-width="2.5" stroke-linejoin="round" points="${linePts}"/>
      ${mapped.map((p, i) => `<g class="chart-node" data-idx="${i}" role="button" aria-label="${p.t} 壓力指數 ${p.v}"><rect x="${(p.x - 23).toFixed(1)}" y="${(p.y - 23).toFixed(1)}" width="46" height="46" fill="transparent"></rect><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="#2dd4bf" stroke="#0b0e12" stroke-width="1.5"></circle></g>`).join("")}
      <text x="${padL}" y="${H - 6}" class="axis-text">${pts[0]?.t || ""}</text>
      <text x="${W - padR}" y="${H - 6}" text-anchor="end" class="axis-text">${pts[pts.length - 1]?.t || ""}</text>
    </svg>`;
    const readout = $("stress-readout");
    bindRovingNodes(stage.querySelector("svg"), ".chart-node", (idx) => {
      const p = mapped[idx], level = p.v >= 2.0 ? "高壓" : p.v >= 1.2 ? "中壓" : "低壓";
      readout.textContent = `${p.t} · 壓力指數 ${p.v.toFixed(2)}（${level}）`;
    });
    $("stress-stacked-bar").innerHTML = `<span style="width:${st.lowPct}%;background:#38bdf8"></span><span style="width:${st.medPct}%;background:#10b981"></span><span style="width:${st.highPct}%;background:#f59e0b"></span>`;
    $("stress-legend").innerHTML = `<div><strong>${st.low}</strong><span>低 (${st.lowPct}%)</span></div><div><strong>${st.med}</strong><span>中 (${st.medPct}%)</span></div><div><strong>${st.high}</strong><span>高 (${st.highPct}%)</span></div>`;
  }

  function renderAnalytics() {
    const rows = state.data.days.map((d, idx) => {
      const t = mergedTelemetry(d), isCur = idx === state.dayIndex;
      const note = d.sleep.missing ? "感測器缺漏" : t.steps >= 20000 ? "高負荷極值日" : d.rings.strain.score >= 15 ? "高強度訓練日" : "正常同步";
      return `<tr class="${isCur ? "is-current-row" : ""}">
        <td><button type="button" class="row-jump-btn" data-jump-day="${idx}">${d.date} ${d.weekday}</button></td>
        <td>${d.rings.sleep.score == null ? "缺漏" : d.rings.sleep.score + "%"}</td>
        <td>${d.rings.recovery.score == null ? "—" : d.rings.recovery.score + "%"}</td>
        <td>${d.rings.strain.score.toFixed(1)}</td>
        <td>${t.steps.toLocaleString("en-US")}</td>
        <td>${t.activeKcal.toLocaleString("en-US")} kcal</td>
        <td>${note}</td>
      </tr>`;
    }).join("");
    $("trend-table").innerHTML = `<thead><tr><th>日期</th><th>睡眠</th><th>恢復</th><th>負荷</th><th>步數</th><th>消耗</th><th>資料狀態</th></tr></thead><tbody>${rows}</tbody>`;
    $("trend-table").querySelectorAll("[data-jump-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dayIndex = Number(btn.dataset.jumpDay);
        setView("health");
      });
    });
  }

  function renderCoach(day) {
    const t = mergedTelemetry(day);
    $("coach-heading").textContent = `${day.date} ${day.weekday} · 負荷與恢復決策建議`;
    const cards = [];
    if (day.sleep.missing) {
      cards.push({ tag: "資料缺漏提醒", title: "感測器夜間未佩戴，建議保守安排負荷", body: (day.sleep.missingReason || "") + " 建議維持 Zone 1–2 有氧並檢查穿戴貼合度。" });
    } else if (day.rings.sleep.score < 70) {
      cards.push({ tag: "睡眠修復優先", title: "深眠與睡眠時數偏低", body: `${day.sleep.debtLabel}，今晚提早 45 分鐘入睡並避免晚間高強度刺激。` });
    } else {
      cards.push({ tag: "恢復狀態良好", title: "可承接目標訓練負荷", body: `實睡 ${day.sleep.actual}、修復總量 ${day.sleep.deepPlusRem}，神經疲勞可控。` });
    }
    if (t.steps >= 20000 || day.rings.strain.score >= 15) {
      cards.push({ tag: "高負荷警示", title: "單日活動量處於高檔區間", body: `當日步數 ${t.steps.toLocaleString("en-US")}、消耗 ${t.activeKcal.toLocaleString("en-US")} kcal，隔日建議補足碳水與電解質並安排主動恢復。` });
    } else {
      cards.push({ tag: "負荷區間建議", title: `目前 Strain ${day.rings.strain.score.toFixed(1)}`, body: `${day.rings.strain.sub}（${day.rings.strain.debt}），可依體感安排中低強度基礎耐力或技術課表。` });
    }
    cards.push({
      tag: "手動指標同步",
      title: t.intakeKcal != null ? `已補登攝取 ${t.intakeKcal.toLocaleString("en-US")} kcal` : "尚未補登飲食與握力",
      body: t.intakeKcal != null ? `淨熱量差為 ${t.intakeKcal - t.activeKcal} kcal，資料已寫入本機瀏覽器。` : "可於「健康遙測」視圖補登攝取熱量與左右手握力，建立能量平衡基準。"
    });
    $("coach-grid").innerHTML = cards.map((c) => `<article class="coach-card"><span class="coach-tag">${c.tag}</span><h3>${c.title}</h3><p>${c.body}</p></article>`).join("");
  }

  function updateUndoButtons() {
    $("undo-btn").disabled = state.undoStack.length === 0;
    $("redo-btn").disabled = state.redoStack.length === 0;
  }

  function setView(viewName) {
    if (!VIEW_META[viewName]) return;
    state.activeView = viewName;
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    $("view-health").hidden = viewName !== "health";
    $("view-analytics").hidden = viewName !== "analytics";
    $("view-coach").hidden = viewName !== "coach";
    $("view-heading").textContent = VIEW_META[viewName].title;
    $("view-subtitle").textContent = VIEW_META[viewName].subtitle;
    render();
    announce(`已切換至${VIEW_META[viewName].title}`);
  }

  function render() {
    const day = currentDay();
    $("current-date").textContent = `${day.date} ${day.weekday}`;
    $("sidebar-sync-time").textContent = day.syncTime;
    $("prev-day").disabled = state.dayIndex >= state.data.days.length - 1;
    $("next-day").disabled = state.dayIndex <= 0;
    updateUndoButtons();
    renderRings(day);
    renderVitals(day);
    renderTelemetry(day);
    renderSleep(day);
    renderStress(day);
    renderAnalytics();
    renderCoach(day);
  }

  function openLogPopover() {
    const pop = $("quick-log-popover"), t = mergedTelemetry(currentDay());
    $("input-intake").value = t.intakeKcal != null ? t.intakeKcal : "";
    $("input-grip-l").value = t.gripLeftKg != null ? t.gripLeftKg : "";
    $("input-grip-r").value = t.gripRightKg != null ? t.gripRightKg : "";
    $("log-error").textContent = "";
    pop.hidden = false;
    $("open-log-btn").setAttribute("aria-expanded", "true");
    $("input-intake").focus();
  }

  function closeLogPopover(restoreFocus = true) {
    const pop = $("quick-log-popover");
    if (pop.hidden) return;
    pop.hidden = true;
    $("open-log-btn").setAttribute("aria-expanded", "false");
    $("log-error").textContent = "";
    if (restoreFocus) $("open-log-btn").focus();
  }

  function parseOptionalNumber(inputEl, label, min, max) {
    const raw = inputEl.value.trim();
    if (raw === "") return { ok: true, value: null };
    const n = Number(raw);
    if (!Number.isFinite(n) || n < min || n > max) {
      return { ok: false, error: `${label}必須介於 ${min} 至 ${max} 之間。`, el: inputEl };
    }
    return { ok: true, value: n };
  }

  function commitOverride(dateKey, patch) {
    state.undoStack.push(cloneOverrides(state.overrides));
    state.redoStack = [];
    state.overrides[dateKey] = { ...(state.overrides[dateKey] || {}), ...patch };
    saveOverrides();
    render();
  }

  function undo() {
    if (!state.undoStack.length) return;
    state.redoStack.push(cloneOverrides(state.overrides));
    state.overrides = state.undoStack.pop();
    saveOverrides();
    render();
    announce("已復原上一筆補登變更");
  }

  function redo() {
    if (!state.redoStack.length) return;
    state.undoStack.push(cloneOverrides(state.overrides));
    state.overrides = state.redoStack.pop();
    saveOverrides();
    render();
    announce("已重做補登變更");
  }

  function bindEvents() {
    $("prev-day").addEventListener("click", () => {
      if (state.dayIndex < state.data.days.length - 1) { state.dayIndex += 1; render(); announce(`已切換至 ${currentDay().date}`); }
    });
    $("next-day").addEventListener("click", () => {
      if (state.dayIndex > 0) { state.dayIndex -= 1; render(); announce(`已切換至 ${currentDay().date}`); }
    });
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => btn.addEventListener("click", () => setView(btn.dataset.view)));
    document.querySelectorAll(".nav-item[aria-disabled=\"true\"]").forEach((btn) => btn.addEventListener("click", () => announce("此模組屬於外部應用程式，本範例儀表板未展開。")));
    document.querySelectorAll("[data-sleep-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sleepMode = btn.dataset.sleepMode;
        document.querySelectorAll("[data-sleep-mode]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        renderSleep(currentDay());
      });
    });
    $("open-log-btn").addEventListener("click", () => {
      if ($("quick-log-popover").hidden) openLogPopover();
      else closeLogPopover(true);
    });
    $("cancel-log-btn").addEventListener("click", () => closeLogPopover(true));
    $("quick-log-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const checks = [
        parseOptionalNumber($("input-intake"), "攝取熱量", 0, 10000),
        parseOptionalNumber($("input-grip-l"), "左手握力", 0, 150),
        parseOptionalNumber($("input-grip-r"), "右手握力", 0, 150)
      ];
      const bad = checks.find((c) => !c.ok);
      if (bad) { $("log-error").textContent = bad.error; bad.el.focus(); return; }
      commitOverride(currentDay().date, { intakeKcal: checks[0].value, gripLeftKg: checks[1].value, gripRightKg: checks[2].value });
      closeLogPopover(true);
      announce("已儲存手動補登指標");
    });
    $("undo-btn").addEventListener("click", undo);
    $("redo-btn").addEventListener("click", redo);
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "Escape" && !$("quick-log-popover").hidden) { e.preventDefault(); closeLogPopover(true); return; }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
        return;
      }
      if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.closest("svg")) return;
      if (e.key === "ArrowLeft") $("prev-day").click();
      else if (e.key === "ArrowRight") $("next-day").click();
    });
  }

  async function init() {
    state.overrides = loadOverrides();
    const res = await fetch("sample.json");
    state.data = await res.json();
    bindEvents();
    render();
  }

  init().catch((err) => console.error("Biometric Cockpit init failed:", err));
})();
