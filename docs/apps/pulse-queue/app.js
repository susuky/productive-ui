(() => {
  const STORAGE_KEY = "pulse-queue-state-v1";
  const STATUS_LABEL = {
    pending: "待處理",
    approved: "已核准",
    snoozed: "已暫緩",
    escalated: "已升級",
    all: "全部"
  };

  const state = {
    defaults: [],
    items: [],
    statusFilter: "pending",
    prioFilter: "all",
    query: "",
    selectedId: null,
    undoStack: [],
    redoStack: []
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const cloneItems = (arr) => arr.map((x) => ({ ...x }));
  const announce = (msg) => { const el = $("live-region"); if (el) el.textContent = msg; };

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        items: state.items,
        statusFilter: state.statusFilter,
        prioFilter: state.prioFilter,
        selectedId: state.selectedId
      }));
    } catch { /* ignore */ }
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const p = JSON.parse(raw);
      if (!Array.isArray(p.items) || !p.items.length) return false;
      state.items = cloneItems(p.items);
      if (STATUS_LABEL[p.statusFilter]) state.statusFilter = p.statusFilter;
      if (["all", "P0", "P1", "P2"].includes(p.prioFilter)) state.prioFilter = p.prioFilter;
      if (typeof p.selectedId === "string") state.selectedId = p.selectedId;
      return true;
    } catch {
      return false;
    }
  }

  function pushUndo() {
    state.undoStack.push(JSON.stringify({ items: state.items, selectedId: state.selectedId }));
    if (state.undoStack.length > 40) state.undoStack.shift();
    state.redoStack = [];
    updateDockBtns();
  }

  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    return state.items.filter((item) => {
      if (state.statusFilter !== "all" && item.status !== state.statusFilter) return false;
      if (state.prioFilter !== "all" && item.priority !== state.prioFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.source} ${item.owner} ${item.summary} ${item.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function ensureSelection(visible) {
    if (!visible.length) {
      state.selectedId = null;
      return null;
    }
    const found = visible.find((x) => x.id === state.selectedId);
    if (found) return found;
    state.selectedId = visible[0].id;
    return visible[0];
  }

  function countByStatus() {
    const c = { pending: 0, approved: 0, snoozed: 0, escalated: 0, all: state.items.length };
    for (const item of state.items) {
      if (c[item.status] !== undefined) c[item.status] += 1;
    }
    return c;
  }

  function renderProgress(counts) {
    const total = Math.max(1, counts.all);
    const wApp = (counts.approved / total) * 360;
    const wSnz = (counts.snoozed / total) * 360;
    const wEsc = (counts.escalated / total) * 360;
    const resolved = counts.approved + counts.snoozed + counts.escalated;
    const pct = Math.round((resolved / total) * 100);
    $("progress-bar-wrap").innerHTML = `
      <svg class="progress-svg" viewBox="0 0 360 28" role="img" aria-label="分流進度：已處置 ${resolved} / ${counts.all} 筆（${pct}%）">
        <defs>
          <clipPath id="queue-progress-clip">
            <rect x="0" y="14" width="360" height="10" rx="5"></rect>
          </clipPath>
        </defs>
        <text x="0" y="10" class="bar-label">已處置 ${resolved} / ${counts.all} 筆（${pct}%）</text>
        <rect x="0" y="14" width="360" height="10" rx="5" fill="#e2e8f0"></rect>
        <g clip-path="url(#queue-progress-clip)">
          <rect x="0" y="14" width="${wApp.toFixed(1)}" height="10" fill="#047857"></rect>
          <rect x="${wApp.toFixed(1)}" y="14" width="${wSnz.toFixed(1)}" height="10" fill="#b45309"></rect>
          <rect x="${(wApp + wSnz).toFixed(1)}" y="14" width="${wEsc.toFixed(1)}" height="10" fill="#b91c1c"></rect>
        </g>
      </svg>
    `;
  }

  function updateDockBtns(selected) {
    if (selected === undefined) {
      selected = state.items.find((x) => x.id === state.selectedId) || null;
    }
    const hasSel = !!selected;
    $("act-approve").disabled = !hasSel || selected.status === "approved";
    $("act-snooze").disabled = !hasSel || selected.status === "snoozed";
    $("act-escalate").disabled = !hasSel || selected.status === "escalated";
    $("undo-btn").disabled = state.undoStack.length === 0;
    $("redo-btn").disabled = state.redoStack.length === 0;
  }

  function renderDetail(item) {
    const wrap = $("detail-body");
    if (!item) {
      wrap.innerHTML = `
        <div class="empty-state">
          <p class="empty-title">此篩選檢視已清空</p>
          <p>沒有符合條件的分流項目。你可以切換其他狀態分頁，或點擊下方復原按鈕檢視先前處置。</p>
        </div>
      `;
      return;
    }
    wrap.innerHTML = `
      <div class="detail-top">
        <span class="prio-tag prio-${esc(item.priority)}">${esc(item.priority)}</span>
        <span class="status-chip status-${esc(item.status)}">${esc(STATUS_LABEL[item.status] || item.status)}</span>
      </div>
      <h2 class="detail-title">${esc(item.title)}</h2>
      <p class="detail-summary">${esc(item.summary)}</p>
      <div class="detail-grid">
        <div class="detail-kv"><span class="kv-label">SLA 剩餘</span><span class="kv-val">${esc(item.sla)}</span></div>
        <div class="detail-kv"><span class="kv-label">風險評分</span><span class="kv-val">${esc(item.riskScore)}</span></div>
        <div class="detail-kv"><span class="kv-label">提出負責人</span><span class="kv-val">${esc(item.owner)}</span></div>
        <div class="detail-kv"><span class="kv-label">來源系統</span><span class="kv-val">${esc(item.source)}</span></div>
        <div class="detail-kv"><span class="kv-label">影響範圍</span><span class="kv-val">${esc(item.impact)}</span></div>
      </div>
      <div class="rec-box"><strong>建議處置：</strong>${esc(item.recommended)}</div>
      <div class="note-group">
        <label class="note-label" for="detail-note">審查備註（自動保存）</label>
        <textarea id="detail-note" class="note-input" placeholder="記錄核准理由、交接事項或追蹤工單號...">${esc(item.note)}</textarea>
      </div>
    `;
    const noteEl = $("detail-note");
    if (noteEl) {
      let noteUndoPushed = false;
      noteEl.addEventListener("focus", () => { noteUndoPushed = false; });
      noteEl.addEventListener("input", (e) => {
        if (!noteUndoPushed && e.target.value !== item.note) {
          pushUndo();
          noteUndoPushed = true;
        }
        item.note = e.target.value;
        saveState();
      });
    }
  }

  function renderAll() {
    const counts = countByStatus();
    $("pending-hero-num").textContent = String(counts.pending);
    $("count-pending").textContent = String(counts.pending);
    $("count-approved").textContent = String(counts.approved);
    $("count-snoozed").textContent = String(counts.snoozed);
    $("count-escalated").textContent = String(counts.escalated);
    document.querySelectorAll("[data-badge]").forEach((b) => {
      const k = b.dataset.badge;
      if (counts[k] !== undefined) b.textContent = String(counts[k]);
    });

    const pendingP2 = state.items.filter((x) => x.status === "pending" && x.priority === "P2").length;
    $("batch-p2-btn").disabled = pendingP2 === 0;
    $("batch-p2-btn").textContent = pendingP2 > 0 ? `批次核准低風險 P2（${pendingP2}）` : "已無待審 P2";

    renderProgress(counts);

    document.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.dataset.status === state.statusFilter;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll(".prio-btn").forEach((b) => {
      const active = b.dataset.prio === state.prioFilter;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });

    const visible = getFiltered();
    const selected = ensureSelection(visible);
    $("feed-status").textContent = `${STATUS_LABEL[state.statusFilter]}佇列（${visible.length} 筆）`;

    const listEl = $("feed-list");
    if (!visible.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <p class="empty-title">目前沒有符合條件的項目</p>
          <p>待處理項目已全數分流完畢，或調整上方篩選條件檢視歷史處置。</p>
        </div>
      `;
    } else {
      listEl.innerHTML = visible.map((item) => {
        const isSel = selected && item.id === selected.id;
        return `
          <div role="listitem">
            <button type="button" class="feed-card${isSel ? " is-selected" : ""}" data-item-id="${esc(item.id)}" aria-current="${isSel ? "true" : "false"}">
              <p class="card-title">${esc(item.title)}</p>
              <div class="card-meta">
                <span class="prio-tag prio-${esc(item.priority)}">${esc(item.priority)}</span>
                <span class="meta-sla">${esc(item.sla)}</span>
                <span class="meta-src">${esc(item.source)}</span>
              </div>
            </button>
          </div>
        `;
      }).join("");
      listEl.querySelectorAll("[data-item-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedId = btn.dataset.itemId;
          saveState();
          renderAll();
        });
      });
    }

    renderDetail(selected);
    updateDockBtns(selected);
  }

  function triageSelected(nextStatus) {
    const visible = getFiltered();
    const idx = visible.findIndex((x) => x.id === state.selectedId);
    if (idx === -1) return;
    const target = visible[idx];
    if (target.status === nextStatus) return;

    pushUndo();
    target.status = nextStatus;

    // Auto-advance selection to next item in current filtered view
    const nextVisible = getFiltered();
    if (nextVisible.length) {
      const nextIdx = Math.min(idx, nextVisible.length - 1);
      state.selectedId = nextVisible[nextIdx].id;
    } else {
      state.selectedId = null;
    }
    saveState();
    renderAll();
    const rem = countByStatus().pending;
    announce(`已將「${target.title}」標記為${STATUS_LABEL[nextStatus]}，尚餘 ${rem} 筆待審。`);
  }

  function batchApproveP2() {
    const targets = state.items.filter((x) => x.status === "pending" && x.priority === "P2");
    if (!targets.length) return;
    pushUndo();
    for (const t of targets) t.status = "approved";
    saveState();
    renderAll();
    announce(`已批次核准 ${targets.length} 筆低風險 P2 項目。`);
  }

  function moveSelection(delta) {
    const visible = getFiltered();
    if (!visible.length) return;
    const idx = visible.findIndex((x) => x.id === state.selectedId);
    const nextIdx = idx === -1 ? 0 : Math.max(0, Math.min(visible.length - 1, idx + delta));
    state.selectedId = visible[nextIdx].id;
    saveState();
    renderAll();
    const sel = visible[nextIdx];
    announce(`已選取：${sel.priority} ${sel.title}`);
  }

  function undo() {
    if (!state.undoStack.length) return;
    state.redoStack.push(JSON.stringify({ items: state.items, selectedId: state.selectedId }));
    const prev = JSON.parse(state.undoStack.pop());
    state.items = cloneItems(prev.items);
    state.selectedId = prev.selectedId;
    saveState();
    renderAll();
    announce("已復原上一筆分流操作");
  }

  function redo() {
    if (!state.redoStack.length) return;
    state.undoStack.push(JSON.stringify({ items: state.items, selectedId: state.selectedId }));
    const next = JSON.parse(state.redoStack.pop());
    state.items = cloneItems(next.items);
    state.selectedId = next.selectedId;
    saveState();
    renderAll();
    announce("已重做分流操作");
  }

  function resetSample() {
    pushUndo();
    state.items = cloneItems(state.defaults);
    state.statusFilter = "pending";
    state.prioFilter = "all";
    state.query = "";
    $("search-input").value = "";
    state.selectedId = state.items[0] ? state.items[0].id : null;
    saveState();
    renderAll();
    announce("已重設為預設範例佇列");
  }

  function exportLog() {
    const payload = {
      tool: "Pulse Queue",
      exportedAt: new Date().toISOString(),
      summary: countByStatus(),
      items: state.items
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pulse-queue-triage-log.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    announce("已匯出分流紀錄 JSON");
  }

  function bindEvents() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.statusFilter = btn.dataset.status;
        saveState();
        renderAll();
        announce(`已切換至${STATUS_LABEL[state.statusFilter]}分頁`);
      });
    });
    document.querySelectorAll(".prio-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.prioFilter = btn.dataset.prio;
        saveState();
        renderAll();
        announce(`已篩選優先級：${state.prioFilter === "all" ? "全部" : state.prioFilter}`);
      });
    });
    $("search-input").addEventListener("input", (e) => {
      state.query = e.target.value;
      renderAll();
    });
    $("act-approve").addEventListener("click", () => triageSelected("approved"));
    $("act-snooze").addEventListener("click", () => triageSelected("snoozed"));
    $("act-escalate").addEventListener("click", () => triageSelected("escalated"));
    $("undo-btn").addEventListener("click", undo);
    $("redo-btn").addEventListener("click", redo);
    $("batch-p2-btn").addEventListener("click", batchApproveP2);
    $("reset-btn").addEventListener("click", resetSample);
    $("export-btn").addEventListener("click", exportLog);

    document.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (document.activeElement && document.activeElement.isContentEditable)) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "j" || e.key === "ArrowDown") { e.preventDefault(); moveSelection(1); }
      else if (k === "k" || e.key === "ArrowUp") { e.preventDefault(); moveSelection(-1); }
      else if (k === "a") { e.preventDefault(); triageSelected("approved"); }
      else if (k === "s") { e.preventDefault(); triageSelected("snoozed"); }
      else if (k === "e") { e.preventDefault(); triageSelected("escalated"); }
      else if (k === "z") { e.preventDefault(); undo(); }
      else if (k === "y") { e.preventDefault(); redo(); }
      else if (e.key === "/") { e.preventDefault(); $("search-input").focus(); }
    });
  }

  async function init() {
    const res = await fetch("sample.json");
    const data = await res.json();
    state.defaults = cloneItems(data.items);
    if (!loadState()) {
      state.items = cloneItems(state.defaults);
      state.selectedId = state.items[0] ? state.items[0].id : null;
    }
    bindEvents();
    renderAll();
  }

  init().catch((err) => console.error("Pulse Queue init failed:", err));
})();
