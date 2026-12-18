(() => {
  const STORAGE_KEY = "plan-foundry-state-v1";
  const MAX_SNAPSHOTS = 12;
  const state = {
    data: null,
    seats: 45,
    tokens: 180,
    billing: "annual",
    cat: "all",
    diffOnly: false,
    snapshots: [],
    undoStack: [],
    redoStack: []
  };

  const $ = (id) => document.getElementById(id);
  const fmt = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
  const announce = (msg) => { const el = $("live-region"); if (el) el.textContent = msg; };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        seats: state.seats, tokens: state.tokens, billing: state.billing, snapshots: state.snapshots
      }));
    } catch { /* ignore */ }
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (typeof p.seats === "number") state.seats = Math.min(250, Math.max(5, p.seats));
      if (typeof p.tokens === "number") state.tokens = Math.min(500, Math.max(10, p.tokens));
      if (p.billing === "monthly" || p.billing === "annual") state.billing = p.billing;
      if (Array.isArray(p.snapshots)) state.snapshots = p.snapshots.slice(0, MAX_SNAPSHOTS);
    } catch { /* ignore */ }
  }

  function pushUndo() {
    state.undoStack.push(JSON.stringify({ seats: state.seats, tokens: state.tokens, billing: state.billing, snapshots: state.snapshots }));
    if (state.undoStack.length > 30) state.undoStack.shift();
    state.redoStack = [];
    updateUndoBtns();
  }

  function updateUndoBtns() {
    $("undo-btn").disabled = state.undoStack.length === 0;
    $("redo-btn").disabled = state.redoStack.length === 0;
  }

  function calcTier(tier, seats, tokens, billing) {
    const extraSeats = Math.max(0, seats - tier.includedSeats);
    const extraTokens = Math.max(0, tokens - tier.includedTokens);
    const baseCost = tier.baseMonthly;
    const seatCost = extraSeats * tier.extraSeatMonthly;
    const tokenCost = extraTokens * tier.overagePerM;
    const rawMonthly = baseCost + seatCost + tokenCost;
    const annualMonthly = Math.round(rawMonthly * (1 - state.data.annualDiscount));
    const effectiveMonthly = billing === "annual" ? annualMonthly : rawMonthly;
    const annualTotal = effectiveMonthly * 12;
    const annualSavings = (rawMonthly - annualMonthly) * 12;
    const overCap = seats > tier.maxRecommendedSeats;
    return {
      tier, baseCost, seatCost, tokenCost, rawMonthly,
      effectiveMonthly, annualTotal, annualSavings,
      perSeat: effectiveMonthly / seats, overCap
    };
  }

  function getOptimalResult(results) {
    const eligible = results.filter((r) => !r.overCap);
    const pool = eligible.length ? eligible : results;
    return pool.reduce((best, cur) => (cur.effectiveMonthly < best.effectiveMonthly ? cur : best), pool[0]);
  }

  function renderCostBar(opt) {
    const total = Math.max(1, opt.rawMonthly);
    const wBase = (opt.baseCost / total) * 100;
    const wSeat = (opt.seatCost / total) * 100;
    const wTok = Math.max(0, 100 - wBase - wSeat);
    $("sim-bar-wrap").innerHTML = `
      <svg class="cost-svg" viewBox="0 0 360 42" role="img" aria-label="成本構成：基本費 ${fmt(opt.baseCost)}、超額席位 ${fmt(opt.seatCost)}、超額推論 ${fmt(opt.tokenCost)}">
        <text x="0" y="13" class="bar-label">月費構成（未折算 ${fmt(opt.rawMonthly)}）</text>
        <defs>
          <clipPath id="cost-bar-clip">
            <rect x="0" y="22" width="360" height="14" rx="5"></rect>
          </clipPath>
        </defs>
        <rect x="0" y="22" width="360" height="14" rx="5" fill="#e2e8f0"></rect>
        <g clip-path="url(#cost-bar-clip)">
          <rect x="0" y="22" width="${(wBase * 3.6).toFixed(1)}" height="14" fill="#1d4ed8"></rect>
          <rect x="${(wBase * 3.6).toFixed(1)}" y="22" width="${(wSeat * 3.6).toFixed(1)}" height="14" fill="#047857"></rect>
          <rect x="${((wBase + wSeat) * 3.6).toFixed(1)}" y="22" width="${(wTok * 3.6).toFixed(1)}" height="14" fill="#b45309"></rect>
        </g>
      </svg>
      <div class="bar-legend">
        <span class="legend-item"><span class="legend-swatch" style="background:#1d4ed8"></span>基本費 ${fmt(opt.baseCost)}</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#047857"></span>超額席位 ${fmt(opt.seatCost)}</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#b45309"></span>超額推論 ${fmt(opt.tokenCost)}</span>
      </div>
    `;
  }

  function renderAll() {
    $("seats-slider").value = state.seats;
    $("tokens-slider").value = state.tokens;
    $("seats-out").textContent = `${state.seats} 席`;
    $("tokens-out").textContent = `${state.tokens} M`;

    document.querySelectorAll(".bill-btn").forEach((b) => {
      const active = b.dataset.billing === state.billing;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll(".preset-chip").forEach((btn) => {
      const p = state.data.presets.find((x) => x.id === btn.dataset.preset);
      const active = !!(p && p.seats === state.seats && p.tokens === state.tokens && p.billing === state.billing);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const results = state.data.tiers.map((t) => calcTier(t, state.seats, state.tokens, state.billing));
    const opt = getOptimalResult(results);

    $("sim-rec-title").textContent = `最適方案：${opt.tier.name}`;
    $("sim-monthly").textContent = fmt(opt.effectiveMonthly);
    $("sim-billing-note").textContent = state.billing === "annual" ? "年繳折算" : "月繳計費";
    $("sim-savings-badge").textContent = state.billing === "annual"
      ? `年繳已省 ${fmt(opt.annualSavings)}`
      : `改年繳可省 ${fmt(opt.annualSavings)}`;
    $("sim-reason").textContent = `依目前 ${state.seats} 席與 ${state.tokens}M tokens/月計算，${opt.tier.name} 平均每席 ${fmt(opt.perSeat)}/月，總年費 ${fmt(opt.annualTotal)} 為最經濟且無席位上限風險之選擇。`;
    renderCostBar(opt);

    $("tiers-grid").innerHTML = results.map((r) => {
      const isOpt = r.tier.id === opt.tier.id;
      return `
        <article class="tier-card${isOpt ? " is-optimal" : ""}" data-tier-id="${r.tier.id}">
          <div class="tier-head">
            <h3 class="tier-name">${esc(r.tier.name)}</h3>
            ${isOpt ? `<span class="tier-badge">最適方案</span>` : ""}
          </div>
          <p class="tier-tagline">${esc(r.tier.tagline)}</p>
          <div class="tier-price-row">
            <span class="tier-price">${fmt(r.effectiveMonthly)}</span>
            <span class="tier-unit">/ 月</span>
          </div>
          <p class="tier-sub-meta">平均 ${fmt(r.perSeat)}/席 · 年總計 ${fmt(r.annualTotal)}</p>
          <div class="tier-breakdown">
            <span>基本費：${fmt(r.baseCost)}（含 ${r.tier.includedSeats} 席 / ${r.tier.includedTokens}M）</span>
            <span>超額席位：${fmt(r.seatCost)} · 超額推論：${fmt(r.tokenCost)}</span>
          </div>
          ${r.overCap ? `<p class="tier-warn">目前 ${state.seats} 席超出 ${r.tier.name} 建議上限（${r.tier.maxRecommendedSeats} 席），建議升級。</p>` : ""}
          <ul class="tier-highlights">
            ${r.tier.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
          </ul>
          <button type="button" class="tier-pin-btn" data-pin-tier="${r.tier.id}">鎖定 ${esc(r.tier.name)} 比較快照</button>
        </article>
      `;
    }).join("");

    $("tiers-grid").querySelectorAll("[data-pin-tier]").forEach((btn) => {
      btn.addEventListener("click", () => pinSnapshot(btn.dataset.pinTier));
    });

    renderMatrix();
    renderSnapshots();
    updateUndoBtns();
  }

  function renderMatrix() {
    const filtered = state.data.features.filter((f) => {
      if (state.cat !== "all" && f.category !== state.cat) return false;
      if (state.diffOnly && f.starter === f.scale && f.scale === f.enterprise) return false;
      return true;
    });
    $("matrix-status").textContent = state.diffOnly
      ? `僅顯示差異項目：${filtered.length} / ${state.data.features.length} 項`
      : `顯示 ${filtered.length} / ${state.data.features.length} 項規格`;
    $("matrix-body").innerHTML = filtered.map((f) => {
      const same = f.starter === f.scale && f.scale === f.enterprise;
      const cls = same ? "cell-muted" : "diff-cell";
      return `
        <tr>
          <td>${esc(f.label)}</td>
          <td class="${cls}">${esc(f.starter)}</td>
          <td class="${cls}">${esc(f.scale)}</td>
          <td class="${cls}">${esc(f.enterprise)}</td>
        </tr>
      `;
    }).join("");
  }

  function pinSnapshot(tierId) {
    const tier = state.data.tiers.find((t) => t.id === tierId);
    if (!tier) return;
    if (state.snapshots.length >= MAX_SNAPSHOTS) {
      announce(`最多可鎖定 ${MAX_SNAPSHOTS} 筆比較快照，請先移除既有快照。`);
      return;
    }
    pushUndo();
    const r = calcTier(tier, state.seats, state.tokens, state.billing);
    state.snapshots.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tierId: tier.id,
      tierName: tier.name,
      seats: state.seats,
      tokens: state.tokens,
      billing: state.billing,
      effectiveMonthly: r.effectiveMonthly,
      annualTotal: r.annualTotal
    });
    saveState();
    renderSnapshots();
    announce(`已鎖定 ${tier.name} 快照（${fmt(r.effectiveMonthly)}/月）`);
  }

  function removeSnapshot(id) {
    pushUndo();
    state.snapshots = state.snapshots.filter((s) => s.id !== id);
    saveState();
    renderSnapshots();
    announce("已移除比較快照");
  }

  function renderSnapshots() {
    const list = $("snapshots-list");
    const statusEl = $("snapshots-status");
    if (!state.snapshots.length) {
      if (statusEl) statusEl.textContent = "鎖定不同團隊階段的工作負載，直接比對月費差額與年費總計。";
      list.innerHTML = `<div class="snap-empty">尚未鎖定比較快照。調整上方席位與推論量後，點擊任一方案的「鎖定比較快照」即可並列比對差額。</div>`;
      return;
    }
    if (statusEl) statusEl.textContent = `已鎖定 ${state.snapshots.length} / ${MAX_SNAPSHOTS} 筆比較快照（以第 1 筆為比較基準）。`;
    const base = state.snapshots[0].effectiveMonthly;
    list.innerHTML = state.snapshots.map((s, idx) => {
      const diff = s.effectiveMonthly - base;
      const deltaHtml = idx === 0
        ? `<span class="snap-delta delta-base">比較基準（Baseline）</span>`
        : diff === 0
          ? `<span class="snap-delta delta-even">與基準同價（$0/月）</span>`
          : diff > 0
            ? `<span class="snap-delta delta-up">較基準多 ${fmt(diff)}/月（+${fmt(diff * 12)}/年）</span>`
            : `<span class="snap-delta delta-down">較基準省 ${fmt(Math.abs(diff))}/月（-${fmt(Math.abs(diff) * 12)}/年）</span>`;
      return `
        <article class="snap-card">
          <div class="snap-top">
            <span class="snap-title">${esc(s.tierName)} · ${s.billing === "annual" ? "年繳" : "月繳"}</span>
            <button type="button" class="snap-remove-btn" data-remove-snap="${s.id}" aria-label="移除 ${esc(s.tierName)} 快照">移除</button>
          </div>
          <span class="snap-meta">${s.seats} 席位 · ${s.tokens}M tokens/月</span>
          <span class="snap-price">${fmt(s.effectiveMonthly)} / 月</span>
          <span class="snap-meta">年總計 ${fmt(s.annualTotal)}</span>
          ${deltaHtml}
        </article>
      `;
    }).join("");

    list.querySelectorAll("[data-remove-snap]").forEach((btn) => {
      btn.addEventListener("click", () => removeSnapshot(btn.dataset.removeSnap));
    });
  }

  function undo() {
    if (!state.undoStack.length) return;
    state.redoStack.push(JSON.stringify({ seats: state.seats, tokens: state.tokens, billing: state.billing, snapshots: state.snapshots }));
    const prev = JSON.parse(state.undoStack.pop());
    Object.assign(state, prev);
    saveState(); renderAll(); announce("已復原變更");
  }

  function redo() {
    if (!state.redoStack.length) return;
    state.undoStack.push(JSON.stringify({ seats: state.seats, tokens: state.tokens, billing: state.billing, snapshots: state.snapshots }));
    const next = JSON.parse(state.redoStack.pop());
    Object.assign(state, next);
    saveState(); renderAll(); announce("已重做變更");
  }

  function exportQuote() {
    const results = state.data.tiers.map((t) => calcTier(t, state.seats, state.tokens, state.billing));
    const opt = getOptimalResult(results);
    const payload = {
      tool: "Plan Foundry",
      exportedAt: new Date().toISOString(),
      currentWorkload: { seats: state.seats, tokensM: state.tokens, billing: state.billing, recommendedTier: opt.tier.id, effectiveMonthlyUSD: opt.effectiveMonthly },
      pinnedSnapshots: state.snapshots
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "plan-foundry-quote.json";
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    announce("已匯出報價 JSON");
  }

  function bindEvents() {
    let draggingSlider = null;
    const bindSlider = (id, key) => {
      const el = $(id);
      el.addEventListener("pointerdown", () => { draggingSlider = { id, pushed: false }; });
      const clearDrag = () => { if (draggingSlider && draggingSlider.id === id) draggingSlider = null; };
      el.addEventListener("pointerup", clearDrag);
      el.addEventListener("pointercancel", clearDrag);
      el.addEventListener("change", clearDrag);
      el.addEventListener("blur", clearDrag);
      el.addEventListener("input", (e) => {
        const nextVal = Number(e.target.value);
        if (nextVal === state[key]) return;
        if (draggingSlider && draggingSlider.id === id) {
          if (!draggingSlider.pushed) {
            pushUndo();
            draggingSlider.pushed = true;
          }
        } else {
          pushUndo();
        }
        state[key] = nextVal;
        saveState();
        renderAll();
      });
    };
    bindSlider("seats-slider", "seats");
    bindSlider("tokens-slider", "tokens");
    document.querySelectorAll(".bill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.billing === btn.dataset.billing) return;
        pushUndo(); state.billing = btn.dataset.billing; saveState(); renderAll();
      });
    });
    document.querySelectorAll(".preset-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = state.data.presets.find((x) => x.id === btn.dataset.preset);
        if (!p) return;
        pushUndo(); state.seats = p.seats; state.tokens = p.tokens; state.billing = p.billing; saveState(); renderAll();
        announce(`已套用預設：${p.label}`);
      });
    });
    $("pin-optimal-btn").addEventListener("click", () => {
      const results = state.data.tiers.map((t) => calcTier(t, state.seats, state.tokens, state.billing));
      pinSnapshot(getOptimalResult(results).tier.id);
    });
    document.querySelectorAll(".cat-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cat = btn.dataset.cat;
        document.querySelectorAll(".cat-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderMatrix();
        announce($("matrix-status").textContent);
      });
    });
    $("diff-only-toggle").addEventListener("change", (e) => {
      state.diffOnly = e.target.checked;
      renderMatrix();
      announce($("matrix-status").textContent);
    });
    $("undo-btn").addEventListener("click", undo);
    $("redo-btn").addEventListener("click", redo);
    $("export-btn").addEventListener("click", exportQuote);
  }

  async function init() {
    const res = await fetch("sample.json");
    state.data = await res.json();
    loadState();
    bindEvents();
    renderAll();
  }

  init().catch((err) => console.error("Plan Foundry init failed:", err));
})();
