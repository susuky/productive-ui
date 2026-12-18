(() => {
  "use strict";

  const STORAGE_KEY = "audit-lens-state-v1";
  const MAX_HISTORY = 40;
  const BOTS = ["Googlebot", "bingbot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "GPTBot", "ClaudeBot"];
  const TRAINING_BOTS = new Set(["GPTBot", "ClaudeBot"]);

  const DIFF_LABELS = { resolved: "已修復", open: "待處理", regression: "新增回歸" };
  const SEV_LABELS = { high: "高風險", medium: "中風險", review: "檢視" };
  const TRIAGE_LABELS = { pending: "待確認", scheduled: "已排程修復", accepted: "刻意保留" };

  let sampleData = null;
  let state = {
    presetId: "saas-docs",
    customCase: null,
    diffFilter: "all",
    sevFilter: "all",
    search: "",
    selectedKey: null,
    triage: {},
    undoStack: [],
    redoStack: [],
  };

  let noteUndoArmed = true;
  const $ = (id) => document.getElementById(id);

  function announce(msg) {
    const el = $("live-region");
    if (!el) return;
    el.textContent = "";
    requestAnimationFrame(() => { el.textContent = msg; });
  }

  function cloneTriage(map) {
    return JSON.parse(JSON.stringify(map || {}));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        presetId: state.presetId,
        customCase: state.customCase,
        diffFilter: state.diffFilter,
        sevFilter: state.sevFilter,
        search: state.search,
        selectedKey: state.selectedKey,
        triage: state.triage,
      }));
    } catch { /* ignore quota errors */ }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.presetId === "string") state.presetId = parsed.presetId;
        if (parsed.customCase && typeof parsed.customCase === "object") state.customCase = parsed.customCase;
        if (["all", "open", "regression", "resolved"].includes(parsed.diffFilter)) state.diffFilter = parsed.diffFilter;
        if (["all", "high", "medium", "review"].includes(parsed.sevFilter)) state.sevFilter = parsed.sevFilter;
        if (typeof parsed.search === "string") state.search = parsed.search;
        if (typeof parsed.selectedKey === "string") state.selectedKey = parsed.selectedKey;
        if (parsed.triage && typeof parsed.triage === "object") state.triage = parsed.triage;
      }
    } catch { /* ignore malformed storage */ }
  }

  function activeCase() {
    if (state.presetId === "custom" && state.customCase) return state.customCase;
    const found = sampleData.presets.find((p) => p.id === state.presetId);
    return found || sampleData.presets[0];
  }

  function findingKey(f) {
    return f.id || `${f.code || "finding"}::${f.url || ""}`;
  }

  function normalizeSeverity(sev) {
    const s = String(sev || "review").toLowerCase();
    if (s === "high" || s === "error" || s === "critical") return "high";
    if (s === "medium" || s === "warn" || s === "warning") return "medium";
    return "review";
  }

  function computeDiff(cur) {
    const beforeMap = new Map();
    const afterMap = new Map();
    for (const f of (cur.before.findings || [])) {
      beforeMap.set(findingKey(f), { ...f, severity: normalizeSeverity(f.severity) });
    }
    for (const f of (cur.after.findings || [])) {
      afterMap.set(findingKey(f), { ...f, severity: normalizeSeverity(f.severity) });
    }

    const items = [];
    for (const [key, bf] of beforeMap.entries()) {
      if (afterMap.has(key)) {
        const af = afterMap.get(key);
        items.push({ ...af, key, diffStatus: "open" });
      } else {
        items.push({ ...bf, key, diffStatus: "resolved" });
      }
    }
    for (const [key, af] of afterMap.entries()) {
      if (!beforeMap.has(key)) {
        items.push({ ...af, key, diffStatus: "regression" });
      }
    }

    const rankDiff = { regression: 0, open: 1, resolved: 2 };
    const rankSev = { high: 0, medium: 1, review: 2 };
    items.sort((a, b) => (rankDiff[a.diffStatus] - rankDiff[b.diffStatus]) || (rankSev[a.severity] - rankSev[b.severity]));
    return items;
  }

  function triageStorageKey(caseId, key) {
    return `${caseId}::${key}`;
  }

  function getTriage(caseId, key) {
    const rec = state.triage[triageStorageKey(caseId, key)];
    return {
      status: rec && ["pending", "scheduled", "accepted"].includes(rec.status) ? rec.status : "pending",
      note: rec && typeof rec.note === "string" ? rec.note : "",
    };
  }

  function pushUndo() {
    state.undoStack.push(cloneTriage(state.triage));
    if (state.undoStack.length > MAX_HISTORY) state.undoStack.shift();
    state.redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    $("undo-btn").disabled = state.undoStack.length === 0;
    $("redo-btn").disabled = state.redoStack.length === 0;
  }

  function applyUndo() {
    if (state.undoStack.length === 0) return;
    state.redoStack.push(cloneTriage(state.triage));
    state.triage = state.undoStack.pop();
    noteUndoArmed = true;
    saveState();
    render();
    announce("已復原上一筆審查變更");
  }

  function applyRedo() {
    if (state.redoStack.length === 0) return;
    state.undoStack.push(cloneTriage(state.triage));
    state.triage = state.redoStack.pop();
    noteUndoArmed = true;
    saveState();
    render();
    announce("已重做審查變更");
  }

  function formatShortDate(iso) {
    if (!iso) return "—";
    const m = String(iso).match(/(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[2]}/${m[3]}` : String(iso).slice(0, 10);
  }

  function renderHero(cur, allItems) {
    const resolvedItems = allItems.filter((i) => i.diffStatus === "resolved");
    const openItems = allItems.filter((i) => i.diffStatus === "open");
    const regItems = allItems.filter((i) => i.diffStatus === "regression");
    const beforeCount = resolvedItems.length + openItems.length;

    const rate = beforeCount > 0 ? Math.round((resolvedItems.length / beforeCount) * 100) : 100;
    $("kpi-rate").textContent = `${rate}%`;
    $("kpi-delta-sub").textContent = `已修復 ${resolvedItems.length} / ${beforeCount} 項`;

    const openHigh = openItems.filter((i) => i.severity === "high").length;
    const openMed = openItems.filter((i) => i.severity === "medium").length;
    const openRev = openItems.filter((i) => i.severity === "review").length;
    $("kpi-open").textContent = String(openItems.length);
    $("kpi-open-sub").textContent = `高 ${openHigh} · 中 ${openMed} · 檢視 ${openRev}`;

    $("kpi-reg").textContent = String(regItems.length);
    $("kpi-reg-sub").textContent = regItems.length > 0 ? "請優先檢視新增回歸" : "發布後零回歸";

    const llms = cur.after.llms_txt || { status: "unobserved", present: null };
    if (llms.html_fallback) {
      $("kpi-llms").textContent = "HTML Soft-404";
      $("kpi-llms-sub").textContent = "HTTP 200 回傳 HTML 殼層";
    } else if (llms.present === true) {
      $("kpi-llms").textContent = "有效 Markdown";
      $("kpi-llms-sub").textContent = `${llms.has_h1 ? "H1 完整" : "無 H1"} · ${llms.link_count || 0} 筆連結`;
    } else if (llms.present === false) {
      $("kpi-llms").textContent = "404（零誤報）";
      $("kpi-llms-sub").textContent = "未發布 /llms.txt，無告警";
    } else {
      $("kpi-llms").textContent = "未觀測";
      $("kpi-llms-sub").textContent = "需啟用 --check-llms-txt";
    }

    $("site-url-label").textContent = cur.site || "";
    $("audit-time-label").textContent = `Before ${formatShortDate(cur.before.audited_at)} → After ${formatShortDate(cur.after.audited_at)}`;

    const segGroup = $("delta-bar-segments");
    segGroup.innerHTML = "";
    const total = Math.max(1, allItems.length);
    const segments = [
      { count: resolvedItems.length, fill: "#1a7f37" },
      { count: openHigh, fill: "#cf222e" },
      { count: openMed, fill: "#9a6700" },
      { count: openRev, fill: "#0969da" },
      { count: regItems.length, fill: "#8250df" },
    ];
    let x = 0;
    const width = 640;
    for (const seg of segments) {
      if (seg.count <= 0) continue;
      const w = (seg.count / total) * width;
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", x.toFixed(2));
      rect.setAttribute("y", "6");
      rect.setAttribute("width", w.toFixed(2));
      rect.setAttribute("height", "14");
      rect.setAttribute("fill", seg.fill);
      segGroup.appendChild(rect);
      x += w;
    }
  }

  function renderBotMatrix(cur) {
    const grid = $("bot-grid");
    grid.innerHTML = "";
    let searchAllowed = 0;
    let searchTotal = 0;
    let trainBlocked = 0;

    for (const bot of BOTS) {
      const bVal = (cur.before.bots && cur.before.bots[bot]) || "unknown";
      const aVal = (cur.after.bots && cur.after.bots[bot]) || "unknown";
      const isTraining = TRAINING_BOTS.has(bot);
      if (!isTraining) {
        searchTotal += 1;
        if (aVal === "allowed") searchAllowed += 1;
      } else if (aVal === "blocked") {
        trainBlocked += 1;
      }

      const cell = document.createElement("div");
      cell.className = "bot-cell";
      let label = "未觀測";
      let statusCls = "is-blocked";

      if (bVal === "blocked" && aVal === "allowed") {
        cell.classList.add("bot-fixed");
        label = "封鎖 → 允許";
        statusCls = "is-ok";
      } else if (bVal === "allowed" && aVal === "blocked") {
        cell.classList.add("bot-regressed");
        label = "允許 → 封鎖";
        statusCls = "is-danger";
      } else if (aVal === "allowed") {
        label = "允許";
        statusCls = "is-ok";
      } else if (aVal === "blocked") {
        label = isTraining ? "維持封鎖" : "仍被封鎖";
        statusCls = isTraining ? "is-blocked" : "is-danger";
      }

      cell.innerHTML = `<span class="bot-name">${bot}</span><span class="bot-role">${isTraining ? "訓練爬蟲" : "搜尋爬蟲"}</span><span class="bot-status ${statusCls}">${label}</span>`;
      grid.appendChild(cell);
    }
    $("bot-summary").textContent = `搜尋爬蟲 ${searchAllowed}/${searchTotal} 允許 · 訓練爬蟲 ${trainBlocked} 封鎖`;
  }

  function filteredItems(allItems) {
    const q = state.search.trim().toLowerCase();
    return allItems.filter((item) => {
      if (state.diffFilter !== "all" && item.diffStatus !== state.diffFilter) return false;
      if (state.sevFilter !== "all" && item.severity !== state.sevFilter) return false;
      if (q) {
        const hay = `${item.code} ${item.title} ${item.url} ${item.detail}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderInspector(cur, selected) {
    if (!selected) {
      $("inspector-empty").hidden = false;
      $("inspector-body").hidden = true;
      return;
    }
    $("inspector-empty").hidden = true;
    $("inspector-body").hidden = false;

    const diffBadge = $("det-diff-badge");
    diffBadge.textContent = DIFF_LABELS[selected.diffStatus];
    diffBadge.className = `status-badge diff-${selected.diffStatus}`;

    const sevBadge = $("det-sev-badge");
    sevBadge.textContent = SEV_LABELS[selected.severity];
    sevBadge.className = `sev-badge sev-${selected.severity}`;

    $("det-code").textContent = selected.code || "finding";
    $("det-title").textContent = selected.title || selected.code;
    $("det-url").textContent = selected.url || cur.site || "";
    $("det-detail").textContent = selected.detail || "無詳細觀測說明。";
    $("det-remediation").textContent = selected.remediation || "請依現場架構驗證並決定處置方式。";

    const tri = getTriage(cur.id, selected.key);
    document.querySelectorAll(".triage-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.triage === tri.status));
    });
    const noteEl = $("triage-note");
    if (noteEl.value !== tri.note) noteEl.value = tri.note;
  }

  function render() {
    if (!sampleData) return;
    const cur = activeCase();
    const allItems = computeDiff(cur);

    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.preset === state.presetId));
    });
    document.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.diff === state.diffFilter));
    });
    $("sev-filter").value = state.sevFilter;
    if ($("search-input").value !== state.search) $("search-input").value = state.search;

    $("cnt-all").textContent = String(allItems.length);
    $("cnt-open").textContent = String(allItems.filter((i) => i.diffStatus === "open").length);
    $("cnt-reg").textContent = String(allItems.filter((i) => i.diffStatus === "regression").length);
    $("cnt-res").textContent = String(allItems.filter((i) => i.diffStatus === "resolved").length);

    renderHero(cur, allItems);
    renderBotMatrix(cur);

    const visible = filteredItems(allItems);
    if (!visible.some((i) => i.key === state.selectedKey)) {
      state.selectedKey = visible.length > 0 ? visible[0].key : null;
    }

    const listEl = $("findings-list");
    listEl.innerHTML = "";
    for (const item of visible) {
      const tri = getTriage(cur.id, item.key);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "finding-card" + (item.key === state.selectedKey ? " is-selected" : "");
      btn.dataset.key = item.key;
      btn.setAttribute("aria-pressed", String(item.key === state.selectedKey));

      const triCls = tri.status === "scheduled" ? " is-scheduled" : (tri.status === "accepted" ? " is-accepted" : "");
      btn.innerHTML = `
        <div class="finding-top">
          <div class="finding-badges">
            <span class="status-badge diff-${item.diffStatus}">${DIFF_LABELS[item.diffStatus]}</span>
            <span class="sev-badge sev-${item.severity}">${SEV_LABELS[item.severity]}</span>
            <code class="code-chip">${escapeHtml(item.code || "finding")}</code>
          </div>
          <span class="triage-tag${triCls}">${TRIAGE_LABELS[tri.status]}${tri.note ? " · 有備註" : ""}</span>
        </div>
        <div class="finding-title">${escapeHtml(item.title || item.code)}</div>
        <div class="finding-meta">${escapeHtml(item.url || cur.site || "")}</div>
      `;
      btn.addEventListener("click", () => {
        state.selectedKey = item.key;
        noteUndoArmed = true;
        saveState();
        render();
      });
      listEl.appendChild(btn);
    }

    const selected = visible.find((i) => i.key === state.selectedKey) || null;
    renderInspector(cur, selected);
    updateHistoryButtons();
  }

  function setTriageStatus(status) {
    const cur = activeCase();
    if (!state.selectedKey) return;
    const sk = triageStorageKey(cur.id, state.selectedKey);
    const prev = getTriage(cur.id, state.selectedKey);
    if (prev.status === status) return;
    pushUndo();
    state.triage[sk] = { status, note: prev.note };
    noteUndoArmed = true;
    saveState();
    render();
    announce(`已將項目設為${TRIAGE_LABELS[status]}`);
  }

  function extractBotsFromAuditJson(doc) {
    const out = {};
    const pages = Array.isArray(doc.pages) ? doc.pages : [];
    const first = pages[0];
    if (first && first.robots_policies && typeof first.robots_policies === "object") {
      for (const bot of BOTS) {
        const pol = first.robots_policies[bot];
        if (pol && typeof pol.allowed === "boolean") out[bot] = pol.allowed ? "allowed" : "blocked";
      }
    }
    return out;
  }

  function isPlainObject(val) {
    return val !== null && typeof val === "object" && !Array.isArray(val);
  }

  function normalizeImportedFindings(doc) {
    const list = Array.isArray(doc.findings) ? doc.findings : [];
    const seen = new Map();
    return list.filter(isPlainObject).map((f, idx) => {
      const code = String(f.code || "finding");
      const url = String(f.url || doc.seed_url || "");
      const detail = String(f.detail || "").trim();
      const baseKey = `${code}::${url}::${detail.replace(/\s+/g, " ").toLowerCase()}`;
      const occ = (seen.get(baseKey) || 0) + 1;
      seen.set(baseKey, occ);
      return {
        id: occ === 1 ? baseKey : `${baseKey}#${occ}`,
        code,
        severity: normalizeSeverity(f.severity),
        url: url || `item-${idx}`,
        title: f.title || `${code}（${url || "全站"}）`,
        detail,
        remediation: f.remediation || "請檢視對應網址之 HTML、robots.txt 或 sitemap 設定。",
      };
    });
  }

  function applyImport() {
    const errEl = $("import-error");
    errEl.hidden = true;
    try {
      const bRaw = $("import-before").value.trim();
      const aRaw = $("import-after").value.trim();
      if (!bRaw || !aRaw) {
        errEl.textContent = "請同時填入 Before 與 After JSON 內容。";
        errEl.hidden = false;
        return;
      }
      const bDoc = JSON.parse(bRaw);
      const aDoc = JSON.parse(aRaw);
      if (!isPlainObject(bDoc) || !isPlainObject(aDoc)) {
        errEl.textContent = "Before 與 After JSON 皆必須為物件格式（{ ... }），不可為陣列、字串、數字或 null。";
        errEl.hidden = false;
        return;
      }
      for (const k of Object.keys(state.triage)) {
        if (k.startsWith("custom::")) delete state.triage[k];
      }
      state.customCase = {
        id: "custom",
        name: "自訂匯入稽核",
        site: aDoc.seed_url || bDoc.seed_url || "https://imported.example/",
        summary: "從 audit.py Before / After JSON 載入",
        before: {
          audited_at: bDoc.audited_at || "",
          pages_scanned: (bDoc.pages || []).length,
          llms_txt: bDoc.llms_txt || { status: "unobserved", present: null },
          bots: extractBotsFromAuditJson(bDoc),
          findings: normalizeImportedFindings(bDoc),
        },
        after: {
          audited_at: aDoc.audited_at || "",
          pages_scanned: (aDoc.pages || []).length,
          llms_txt: aDoc.llms_txt || { status: "unobserved", present: null },
          bots: extractBotsFromAuditJson(aDoc),
          findings: normalizeImportedFindings(aDoc),
        },
      };
      state.presetId = "custom";
      state.diffFilter = "all";
      state.sevFilter = "all";
      state.search = "";
      state.selectedKey = null;
      $("import-modal").hidden = true;
      saveState();
      render();
      announce("已成功載入自訂 Before / After 稽核報告");
    } catch (err) {
      errEl.textContent = `JSON 格式解析失敗：${err.message}`;
      errEl.hidden = false;
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function exportMarkdown() {
    const cur = activeCase();
    const items = computeDiff(cur);
    const lines = [
      `# AI Discoverability 修復清單 — ${cur.name}`,
      `- 網站：${cur.site}`,
      `- 總項目：${items.length}（已修復 ${items.filter((i) => i.diffStatus === "resolved").length}、待處理 ${items.filter((i) => i.diffStatus === "open").length}、新增回歸 ${items.filter((i) => i.diffStatus === "regression").length}）`,
      "",
    ];
    for (const item of items) {
      const tri = getTriage(cur.id, item.key);
      const box = item.diffStatus === "resolved" ? "x" : " ";
      lines.push(`- [${box}] **[${DIFF_LABELS[item.diffStatus]} / ${SEV_LABELS[item.severity]}]** \`${item.code}\` — ${item.title}`);
      lines.push(`  - 網址：${item.url}`);
      lines.push(`  - 分流狀態：${TRIAGE_LABELS[tri.status]}${tri.note ? `（備註：${tri.note}）` : ""}`);
    }
    downloadFile(`audit-lens-${cur.id}-checklist.md`, lines.join("\n") + "\n", "text/markdown;charset=utf-8");
    announce("已匯出 Markdown 修復清單");
  }

  function exportJson() {
    const cur = activeCase();
    const payload = {
      exportedAt: new Date().toISOString(),
      caseId: cur.id,
      site: cur.site,
      diff: computeDiff(cur).map((item) => ({ ...item, triage: getTriage(cur.id, item.key) })),
    };
    downloadFile(`audit-lens-${cur.id}-review.json`, JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    announce("已匯出審查 JSON");
  }

  function bindEvents() {
    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.presetId = btn.dataset.preset;
        state.diffFilter = "all";
        state.sevFilter = "all";
        state.search = "";
        state.selectedKey = null;
        noteUndoArmed = true;
        saveState();
        render();
        announce(`已切換至案例：${btn.textContent}`);
      });
    });

    document.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.diffFilter = btn.dataset.diff;
        noteUndoArmed = true;
        saveState();
        render();
        announce(`已篩選：${btn.textContent.trim()}`);
      });
    });

    $("sev-filter").addEventListener("change", (e) => {
      state.sevFilter = e.target.value;
      saveState();
      render();
      announce("已更新嚴重度篩選");
    });

    $("search-input").addEventListener("input", (e) => {
      state.search = e.target.value;
      saveState();
      render();
    });

    document.querySelectorAll(".triage-btn").forEach((btn) => {
      btn.addEventListener("click", () => setTriageStatus(btn.dataset.triage));
    });

    $("triage-note").addEventListener("input", (e) => {
      const cur = activeCase();
      if (!state.selectedKey) return;
      const sk = triageStorageKey(cur.id, state.selectedKey);
      const prev = getTriage(cur.id, state.selectedKey);
      if (noteUndoArmed) {
        pushUndo();
        noteUndoArmed = false;
      }
      state.triage[sk] = { status: prev.status, note: e.target.value };
      saveState();
      const card = document.querySelector(`.finding-card[data-key="${CSS.escape(state.selectedKey)}"] .triage-tag`);
      if (card) card.textContent = `${TRIAGE_LABELS[prev.status]}${e.target.value ? " · 有備註" : ""}`;
    });

    $("triage-note").addEventListener("blur", () => { noteUndoArmed = true; });
    $("undo-btn").addEventListener("click", applyUndo);
    $("redo-btn").addEventListener("click", applyRedo);
    $("export-md-btn").addEventListener("click", exportMarkdown);
    $("export-json-btn").addEventListener("click", exportJson);

    $("reset-btn").addEventListener("click", () => {
      const cur = activeCase();
      pushUndo();
      for (const k of Object.keys(state.triage)) {
        if (k.startsWith(`${cur.id}::`)) delete state.triage[k];
      }
      noteUndoArmed = true;
      saveState();
      render();
      announce("已重設本案例審查紀錄");
    });

    $("import-btn").addEventListener("click", () => {
      $("import-error").hidden = true;
      $("import-modal").hidden = false;
      $("import-before").focus();
    });
    const closeModal = () => { $("import-modal").hidden = true; $("import-btn").focus(); };
    $("import-close").addEventListener("click", closeModal);
    $("import-cancel").addEventListener("click", closeModal);
    $("import-apply").addEventListener("click", applyImport);

    document.addEventListener("keydown", (e) => {
      const modalOpen = !$("import-modal").hidden;
      if (e.key === "Escape" && modalOpen) { closeModal(); return; }
      if (modalOpen) return;
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === "/") { e.preventDefault(); $("search-input").focus(); }
      else if (k === "z") { e.preventDefault(); applyUndo(); }
      else if (k === "y") { e.preventDefault(); applyRedo(); }
      else if (k === "1") { e.preventDefault(); setTriageStatus("pending"); }
      else if (k === "2") { e.preventDefault(); setTriageStatus("scheduled"); }
      else if (k === "3") { e.preventDefault(); setTriageStatus("accepted"); }
      else if (k === "j" || k === "k") {
        const cur = activeCase();
        const visible = filteredItems(computeDiff(cur));
        if (visible.length === 0) return;
        e.preventDefault();
        const idx = visible.findIndex((i) => i.key === state.selectedKey);
        const nextIdx = k === "j" ? Math.min(visible.length - 1, idx + 1) : Math.max(0, idx - 1);
        state.selectedKey = visible[nextIdx].key;
        noteUndoArmed = true;
        saveState();
        render();
      }
    });
  }

  async function init() {
    loadState();
    const res = await fetch("sample.json");
    sampleData = await res.json();
    bindEvents();
    render();
  }

  init();
})();
