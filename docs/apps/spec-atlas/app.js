(() => {
  const STORAGE_KEY = "spec-atlas-draft-v1";
  const SEARCH_BOTS = ["oai-searchbot", "perplexitybot", "claude-searchbot"];
  const TRAINING_BOTS = ["gptbot", "google-extended", "claudebot"];
  const state = {
    data: null, activeTab: "robots", activeChapterId: null, searchQuery: "",
    draft: { robots: "", llms: "", jsonld: "" }, undoStack: [], redoStack: [], editTimer: null, tocLockUntil: 0
  };
  const $ = (id) => document.getElementById(id);
  const announce = (msg) => { const el = $("live-region"); if (el) el.textContent = msg; };
  const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const clearEditTimer = () => { if (state.editTimer) { clearTimeout(state.editTimer); state.editTimer = null; } };

  const compact = matchMedia("(max-width: 860px)");
  const places = { guide: 0, validator: 0 };
  let pane = "guide", returnRule = "";

  function choosePane(next, { push = false, rule = "", focus = false } = {}) {
    const was = pane;
    if (compact.matches && was !== next) places[was] = window.scrollY;
    pane = next;
    document.body.dataset.pane = next;
    $("skip-work").href = compact.matches && next === "validator" ? "#validator-workspace" : "#spec-article";
    $("skip-work").textContent = compact.matches && next === "validator" ? "跳至驗證工作台" : "跳至規格正文";
    document.querySelectorAll("[data-open-pane]").forEach((link) => {
      if (link.dataset.openPane === next) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    const hash = rule ? "#rule-" + rule : next === "validator" ? "#validator-workspace" : "#spec-article";
    if (push) {
      // A desktop editor can become the sole mobile pane without adding a history entry.
      // Record that actual source before opening the guide, so Back returns to the validation result.
      if (compact.matches && was === "validator" && next === "guide" && location.hash !== "#validator-workspace") {
        history.replaceState(history.state, "", "#validator-workspace");
      }
      if (location.hash !== hash) history.pushState(null, "", hash);
    }
    if (!compact.matches && !rule) return;
    const article = rule ? $("rule-" + rule) : null;
    const backTo = next === "validator" && returnRule ? document.querySelector('[data-jump-rule="' + returnRule + '"]') : null;
    if (article) {
      article.focus({ preventScroll: true });
      article.scrollIntoView({ block: "start" });
    } else if (backTo && was !== next) {
      backTo.focus({ preventScroll: true });
      backTo.scrollIntoView({ block: "center" });
    } else if (was !== next) {
      if (focus) $(next === "validator" ? "validator-workspace" : "spec-article").focus({ preventScroll: true });
      window.scrollTo(0, places[next]);
    }
  }

  function readLocation() {
    const hash = location.hash;
    const rule = /^#rule-([A-Z]-\d+)$/.exec(hash)?.[1] || "";
    const target = rule && $("rule-" + rule);
    if (target) {
      document.querySelector(".rule-card.is-highlighted")?.classList.remove("is-highlighted");
      target.classList.add("is-highlighted");
    }
    choosePane(hash === "#validator-workspace" ? "validator" : "guide", { rule, focus: true });
  }

  function loadDraft() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (p && typeof p.robots === "string" && typeof p.llms === "string" && typeof p.jsonld === "string") return p;
    } catch { /* ignore */ }
    return null;
  }
  function saveDraft() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.draft)); } catch { /* ignore */ }
  }
  function syncPresetSelect() {
    const sel = $("preset-select");
    if (!sel || !state.data) return;
    const match = state.data.presets.find((p) => p.robots === state.draft.robots && p.llms === state.draft.llms && p.jsonld === state.draft.jsonld);
    sel.value = match ? match.id : "custom";
  }
  function pushUndo() {
    state.undoStack.push({ ...state.draft });
    if (state.undoStack.length > 40) state.undoStack.shift();
    state.redoStack = [];
    updateUndoBtns();
  }
  function updateUndoBtns() {
    $("undo-btn").disabled = state.undoStack.length === 0;
    $("redo-btn").disabled = state.redoStack.length === 0;
  }

  function parseRobotsTxt(robotsText) {
    const stanzas = [], sitemaps = [];
    let current = null;
    for (const rawLine of robotsText.split(/\r?\n/)) {
      const line = rawLine.replace(/#.*$/, "").trim();
      if (!line) { if (current && current.agents.length) { stanzas.push(current); current = null; } continue; }
      const idx = line.indexOf(":");
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim().toLowerCase();
      const val = line.slice(idx + 1).trim();
      if (key === "sitemap") { if (/^https?:\/\/\S+/i.test(val)) sitemaps.push(val); continue; }
      if (key === "user-agent") {
        if (!current || current.rules.length > 0) {
          if (current && current.agents.length) stanzas.push(current);
          current = { agents: [], rules: [] };
        }
        if (val) current.agents.push(val.toLowerCase());
      } else if ((key === "allow" || key === "disallow") && current) {
        current.rules.push({ type: key, path: val });
      }
    }
    if (current && current.agents.length) stanzas.push(current);
    return { stanzas, sitemaps };
  }

  function evaluateBotRoot(stanzas, botName) {
    const exact = stanzas.filter((s) => s.agents.includes(botName));
    const target = exact.length ? exact : stanzas.filter((s) => s.agents.includes("*"));
    const rules = target.flatMap((s) => s.rules);
    const hasAllowRoot = rules.some((r) => r.type === "allow" && r.path === "/");
    const hasDisallowRoot = rules.some((r) => r.type === "disallow" && r.path === "/");
    return { explicit: exact.length > 0, allowedRoot: hasAllowRoot, blockedRoot: hasDisallowRoot && !hasAllowRoot };
  }

  function evaluateAudit(draft) {
    const robots = (draft.robots || "").trim(), llms = (draft.llms || "").trim(), jsonldRaw = (draft.jsonld || "").trim();
    const checks = [];
    const parsedRobots = parseRobotsTxt(robots);
    const searchStates = SEARCH_BOTS.map((bot) => ({ bot, ...evaluateBotRoot(parsedRobots.stanzas, bot) }));
    const wildcardState = evaluateBotRoot(parsedRobots.stanzas.filter((s) => s.agents.includes("*")), "*");
    const explicitlyBlocked = searchStates.some((s) => s.explicit && s.blockedRoot);
    const explicitlyAllowed = searchStates.some((s) => s.explicit && s.allowedRoot);
    const blocksSearch = explicitlyBlocked || (wildcardState.blockedRoot && !explicitlyAllowed);
    const hasSitemap = parsedRobots.sitemaps.length > 0;

    checks.push({
      ruleId: "R-01", weight: 16, title: "搜尋代理的明確政策與 Sitemap",
      status: !robots ? "fail" : blocksSearch ? "fail" : (explicitlyAllowed && hasSitemap) ? "pass" : "warn",
      detail: !robots ? "缺少 robots.txt 內容" : blocksSearch ? "偵測到 Disallow: / 封鎖搜尋引用代理" : (explicitlyAllowed && hasSitemap) ? "至少一個列入檢查的搜尋代理有明示允許，並列出 Sitemap" : explicitlyAllowed ? "已放行搜尋引用代理，建議補上 Sitemap: https://..." : "未明列搜尋代理政策；沒有匹配封鎖規則的網址預設可爬取"
    });

    const declaredTraining = TRAINING_BOTS.filter((bot) => parsedRobots.stanzas.some((s) => s.agents.includes(bot)));
    checks.push({
      ruleId: "R-02", weight: 10, title: "獨立宣告訓練爬蟲策略",
      status: !robots ? "fail" : declaredTraining.length > 0 ? "pass" : "warn",
      detail: !robots ? "缺少 robots.txt，無法判讀訓練爬蟲策略" : declaredTraining.length > 0 ? `已獨立宣告訓練爬蟲策略（${declaredTraining.join(", ")}）` : "建議獨立宣告 GPTBot / Google-Extended / ClaudeBot 策略"
    });

    const hasH1 = /^#\s+\S+/m.test(llms), hasQuote = /^>\s+\S+/m.test(llms);
    checks.push({
      ruleId: "L-01", weight: 14, title: "llms.txt 標題與定位摘要",
      status: !llms ? "fail" : (hasH1 && hasQuote) ? "pass" : "warn",
      detail: !llms ? "缺少 llms.txt 內容" : (hasH1 && hasQuote) ? "具備單一 H1 與 blockquote 摘要" : "需同時包含 # 標題與 > 摘要"
    });

    const hasH2 = /^##\s+\S+/m.test(llms);
    const absLinks = (llms.match(/-\s+\[[^\]]+\]\(https?:\/\/[^)]+\)/g) || []).length;
    checks.push({
      ruleId: "L-02", weight: 14, title: "llms.txt 分組與絕對連結清單",
      status: (hasH2 && absLinks >= 1) ? "pass" : !llms ? "fail" : "warn",
      detail: (hasH2 && absLinks >= 1) ? `偵測到 ${absLinks} 筆絕對網址條目` : "缺少 ## 分組或絕對網址清單"
    });

    let parsed = null;
    try { if (jsonldRaw) parsed = JSON.parse(jsonldRaw); } catch { parsed = null; }
    const validSchema = !!(parsed && typeof parsed["@context"] === "string" && parsed["@context"].includes("schema.org") && parsed["@type"]);
    checks.push({
      ruleId: "J-01", weight: 16, title: "JSON-LD 語法與 Schema.org 宣告",
      status: validSchema ? "pass" : "fail",
      detail: validSchema ? `有效 ${parsed["@type"]} 結構化實體` : !jsonldRaw ? "缺少 JSON-LD 區塊" : "JSON 語法無效或缺少 @context / @type"
    });

    const hasIdAndDesc = !!(parsed && parsed["@id"] && parsed.description);
    checks.push({
      ruleId: "J-02", weight: 12, title: "穩定 @id 與事實驗證摘要",
      status: hasIdAndDesc ? "pass" : parsed ? "warn" : "fail",
      detail: hasIdAndDesc ? "已具穩定 @id 與 description" : "建議補齊 @id URI 與 description"
    });

    const combined = `${robots}\n${llms}\n${jsonldRaw}`;
    const hasPlaceholder = /\b(TODO|TBD|FIXME)\b/i.test(combined);
    const hasRelativeMd = /\[[^\]]+\]\(\s*(?!https?:\/\/|mailto:|#)[^)]+\)/i.test(llms);
    const hasRelativeJson = !!(parsed && ((typeof parsed.url === "string" && !/^https?:\/\//i.test(parsed.url)) || (typeof parsed["@id"] === "string" && !/^https?:\/\//i.test(parsed["@id"]))));
    const v01Issue = hasPlaceholder ? "偵測到 TODO / TBD 殘留字樣" : (hasRelativeMd || hasRelativeJson) ? "偵測到相對路徑 URL，應改為完整絕對網址" : null;
    checks.push({
      ruleId: "V-01", weight: 10, title: "無佔位符與相對路徑殘留",
      status: !combined.trim() ? "fail" : v01Issue ? "fail" : "pass",
      detail: !combined.trim() ? "所有設定欄位皆為空白" : v01Issue || "未發現佔位符或相對路徑殘留"
    });

    const anyPopulated = Boolean(robots || llms || jsonldRaw), allPopulated = Boolean(robots && llms && parsed);
    checks.push({
      ruleId: "V-02", weight: 8, title: "三層稽核快照就緒度",
      status: !anyPopulated ? "fail" : allPopulated ? "pass" : "warn",
      detail: !anyPopulated ? "三層設定檔皆為空白，無法產生有效快照" : allPopulated ? "robots.txt、llms.txt 與 JSON-LD 皆就緒，可匯出完整 JSON 快照" : "尚有設定檔缺漏，匯出快照將包含缺項"
    });

    const earned = checks.reduce((acc, c) => acc + (c.status === "pass" ? c.weight : c.status === "warn" ? Math.round(c.weight * 0.4) : 0), 0);
    return { score: Math.min(100, earned), passedCount: checks.filter((c) => c.status === "pass").length, total: checks.length, checks };
  }

  function renderScoreRing(score) {
    const r = 30, circ = 2 * Math.PI * r;
    const dash = ((score / 100) * circ).toFixed(1);
    const color = score >= 85 ? "#047857" : score >= 55 ? "#b45309" : "#be123c";
    $("score-ring-wrap").innerHTML = `
      <svg class="score-svg" viewBox="0 0 76 76" role="img" aria-label="設定檢查分數 ${score} 分">
        <circle cx="38" cy="38" r="${r}" fill="none" stroke="#e7e2d8" stroke-width="6"></circle>
        <circle cx="38" cy="38" r="${r}" fill="none" stroke="${color}" stroke-width="6"
          stroke-linecap="round" stroke-dasharray="${dash} ${circ.toFixed(1)}"
          transform="rotate(-90 38 38)"></circle>
        <text x="38" y="39" text-anchor="middle" class="score-val">${score}</text>
        <text x="38" y="53" text-anchor="middle" class="score-unit">分</text>
      </svg>
    `;
  }

  function setActiveToc(chapterId, lockMs = 0) {
    if (lockMs > 0) state.tocLockUntil = Date.now() + lockMs;
    state.activeChapterId = chapterId;
    $("toc-nav").querySelectorAll(".toc-link").forEach((a) => {
      a.classList.toggle("is-active", a.dataset.tocId === chapterId);
    });
  }

  function renderValidator() {
    const res = evaluateAudit(state.draft);
    renderScoreRing(res.score);
    $("audit-summary").textContent = `${res.passedCount} / ${res.total} 通過`;
    $("audit-list").innerHTML = res.checks.map((c) => `
      <li class="audit-item tone-${c.status}">
        <div class="audit-main">
          <span class="audit-title">${escapeHtml(c.title)}</span>
          <span class="audit-detail">${escapeHtml(c.detail)}</span>
        </div>
        <button type="button" class="audit-jump" data-jump-rule="${c.ruleId}" aria-label="檢視規範 ${c.ruleId}">${c.ruleId}</button>
      </li>
    `).join("");

    $("audit-list").querySelectorAll("[data-jump-rule]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ruleId = btn.dataset.jumpRule;
        if (state.searchQuery && !$("rule-" + ruleId)) { state.searchQuery = ""; $("spec-search").value = ""; renderSpec(); }
        returnRule = ruleId;
        const target = document.getElementById(`rule-${ruleId}`);
        if (target) {
          document.querySelectorAll(".rule-card.is-highlighted").forEach((el) => el.classList.remove("is-highlighted"));
          target.classList.add("is-highlighted");
          const chSection = target.closest(".spec-chapter");
          if (chSection) setActiveToc(chSection.id.replace(/^chapter-/, ""), 800);
          choosePane("guide", { push: compact.matches, rule: ruleId, focus: true });
          announce(`已定位至規範 ${ruleId}`);
        }
      });
    });
  }

  const manualLinks = {
    "R-01": ["https://www.rfc-editor.org/rfc/rfc9309.html#section-2.2.2", "RFC 9309 · 路徑比對"],
    "L-01": ["https://llmstxt.org/", "llms.txt 提案"],
    "L-02": ["https://llmstxt.org/", "llms.txt 提案"]
  };
  function renderSpec() {
    const q = state.searchQuery.trim().toLowerCase();
    const chapters = state.data.chapters;
    const visibleChapters = [];
    let visibleRuleCount = 0;
    for (const ch of chapters) {
      const matchedRules = ch.rules.filter((r) => !q || `${ch.title} ${ch.summary} ${r.id} ${r.title} ${r.body} ${r.snippet}`.toLowerCase().includes(q));
      if (matchedRules.length) { visibleChapters.push({ ...ch, rules: matchedRules }); visibleRuleCount += matchedRules.length; }
    }
    const activeId = visibleChapters.some((ch) => ch.id === state.activeChapterId) ? state.activeChapterId : (visibleChapters[0]?.id || null);
    state.activeChapterId = activeId;

    $("toc-nav").innerHTML = visibleChapters.map((ch) => `
      <a class="toc-link${ch.id === activeId ? " is-active" : ""}" href="#chapter-${ch.id}" data-toc-id="${ch.id}">
        <span class="toc-num">${ch.number}</span><span>${escapeHtml(ch.title)}</span>
      </a>
    `).join("");
    $("toc-nav").querySelectorAll(".toc-link").forEach((link) => {
      link.addEventListener("click", () => setActiveToc(link.dataset.tocId, 800));
    });

    $("filter-status").textContent = q
      ? `篩選「${state.searchQuery}」：顯示 ${visibleChapters.length} 章、${visibleRuleCount} 條規範`
      : `顯示全部 ${visibleChapters.length} 章、${visibleRuleCount} 條核心規範`;
    $("empty-search").hidden = visibleChapters.length > 0;

    $("spec-sections").innerHTML = visibleChapters.map((ch) => `
      <section class="spec-chapter" id="chapter-${ch.id}" aria-labelledby="heading-${ch.id}">
        <header class="chapter-head">
          <span class="chapter-num">CHAPTER ${ch.number}</span>
          <h2 id="heading-${ch.id}">${escapeHtml(ch.title)}</h2>
          <p class="chapter-summary">${escapeHtml(ch.summary)}</p>
        </header>
        ${ch.rules.map((r) => `
          <article class="rule-card" id="rule-${r.id}" tabindex="-1">
            <div class="rule-top">
              <span class="rule-id">${r.id}</span>
              <span class="rule-sev${r.severity === "必須" ? " is-must" : ""}">${escapeHtml(r.severity)}</span>
            </div>
            <h3>${escapeHtml(r.title)}</h3>
            <p class="rule-body">${escapeHtml(r.body)}</p>
            ${manualLinks[r.id] ? `<a class="rule-source" href="${manualLinks[r.id][0]}">${manualLinks[r.id][1]}</a>` : ""}
            <div class="snippet-box">
              <div class="snippet-bar">
                <span>標準範例 · ${r.id}</span>
                <button type="button" class="copy-btn" data-copy-rule="${r.id}">複製範例</button>
              </div>
              <pre class="snippet-code" tabindex="0"><code>${escapeHtml(r.snippet)}</code></pre>
            </div>
          </article>
        `).join("")}
      </section>
    `).join("");

    $("spec-sections").querySelectorAll("[data-copy-rule]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ruleId = btn.dataset.copyRule;
        const rule = chapters.flatMap((c) => c.rules).find((r) => r.id === ruleId);
        if (!rule) return;
        try {
          await navigator.clipboard.writeText(rule.snippet);
          btn.textContent = "已複製";
          announce(`已複製規範 ${ruleId} 範例`);
        } catch {
          const code = btn.closest(".snippet-box").querySelector("code");
          const range = document.createRange();
          range.selectNodeContents(code);
          code.parentElement.focus({ preventScroll: true });
          const selection = window.getSelection();
          selection.removeAllRanges(); selection.addRange(range);
          btn.textContent = "已選取，請複製";
          announce(`已選取規範 ${ruleId} 範例，請使用系統的複製功能。`);
        }
        setTimeout(() => { btn.textContent = "複製範例"; }, 1400);
      });
    });
  }

  function syncEditor() {
    $("config-editor").value = state.draft[state.activeTab] || "";
    const labels = { robots: "編輯 robots.txt 內容", llms: "編輯 llms.txt 內容", jsonld: "編輯 JSON-LD 內容" };
    $("editor-label").textContent = labels[state.activeTab];
  }

  function applyPreset(presetId, recordUndo = true) {
    const preset = state.data.presets.find((p) => p.id === presetId);
    if (!preset) return;
    clearEditTimer();
    if (recordUndo) pushUndo();
    state.draft = { robots: preset.robots, llms: preset.llms, jsonld: preset.jsonld };
    saveDraft(); syncPresetSelect(); syncEditor(); renderValidator();
    announce(`已載入情境：${preset.label}`);
  }

  function undo() {
    if (!state.undoStack.length) return;
    clearEditTimer();
    state.redoStack.push({ ...state.draft });
    state.draft = state.undoStack.pop();
    saveDraft(); syncPresetSelect(); syncEditor(); renderValidator(); updateUndoBtns();
    announce("已復原設定檔變更");
  }

  function redo() {
    if (!state.redoStack.length) return;
    clearEditTimer();
    state.undoStack.push({ ...state.draft });
    state.draft = state.redoStack.pop();
    saveDraft(); syncPresetSelect(); syncEditor(); renderValidator(); updateUndoBtns();
    announce("已重做設定檔變更");
  }

  function exportAudit() {
    const report = { tool: "Spec Atlas", specVersion: state.data.specVersion, exportedAt: new Date().toISOString(), audit: evaluateAudit(state.draft), draft: state.draft };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "ai-discoverability-audit.json";
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    announce(`已匯出稽核報表（${report.audit.score} 分）`);
  }

  function bindEvents() {
    document.querySelectorAll("[data-open-pane]").forEach((link) => link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choosePane(link.dataset.openPane, { push: true, focus: true });
    }));
    // Browsers finish native fragment focus *after* popstate. Restore the work on hashchange.
    window.addEventListener("hashchange", readLocation);
    // Remember the active wide-screen workspace before responsive CSS can blur a disappearing control.
    const rememberWidePane = ({ target }) => {
      if (compact.matches) return;
      if ($("validator-workspace").contains(target)) choosePane("validator");
      else if (target.closest("#spec-article, .search-wrap, .toc-rail")) choosePane("guide");
    };
    document.addEventListener("focusin", rememberWidePane);
    document.addEventListener("pointerdown", rememberWidePane);
    compact.addEventListener("change", () => choosePane(pane));
    $("spec-search").addEventListener("input", (e) => { state.searchQuery = e.target.value; renderSpec(); });
    $("clear-search-btn").addEventListener("click", () => { state.searchQuery = ""; $("spec-search").value = ""; renderSpec(); $("spec-search").focus(); });
    $("preset-select").addEventListener("change", (e) => { if (e.target.value !== "custom") applyPreset(e.target.value, true); });
    const tabs = Array.from(document.querySelectorAll("[data-tab]"));
    tabs.forEach((btn, index) => {
      btn.addEventListener("keydown", (event) => {
        const i = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
        if (i === undefined) return;
        event.preventDefault(); tabs[i].focus(); tabs[i].click();
      });
      btn.addEventListener("click", () => {
        clearEditTimer();
        state.activeTab = btn.dataset.tab;
        document.querySelectorAll("[data-tab]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
          b.tabIndex = active ? 0 : -1;
        });
        $("editor-panel").setAttribute("aria-labelledby", btn.id);
        syncEditor();
      });
    });
    $("config-editor").addEventListener("input", (e) => {
      if (!state.editTimer) pushUndo();
      clearTimeout(state.editTimer);
      state.editTimer = setTimeout(() => { state.editTimer = null; }, 600);
      state.draft[state.activeTab] = e.target.value;
      saveDraft(); syncPresetSelect(); renderValidator();
    });
    $("undo-btn").addEventListener("click", undo);
    $("redo-btn").addEventListener("click", redo);
    $("export-btn").addEventListener("click", exportAudit);

    window.addEventListener("scroll", () => {
      if (Date.now() < state.tocLockUntil) return;
      const sections = Array.from(document.querySelectorAll(".spec-chapter"));
      let current = sections[0];
      for (const sec of sections) { if (sec.getBoundingClientRect().top <= 140) current = sec; }
      if (current) setActiveToc(current.id.replace(/^chapter-/, ""));
    }, { passive: true });

    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        if (compact.matches && pane === "validator") choosePane("guide", { push: true });
        $("spec-search").focus(); return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      }
    });
  }

  async function init() {
    const res = await fetch("sample.json");
    if (!res.ok) throw new Error("Could not load the specification sample");
    state.data = await res.json();
    $("preset-select").innerHTML = state.data.presets
      .map((p) => `<option value="${p.id}">${escapeHtml(p.label)}</option>`)
      .join("") + `<option value="custom" hidden>自訂草稿</option>`;
    const saved = loadDraft();
    state.draft = saved || { robots: state.data.presets[0].robots, llms: state.data.presets[0].llms, jsonld: state.data.presets[0].jsonld };
    bindEvents(); syncPresetSelect(); renderSpec(); syncEditor(); renderValidator(); updateUndoBtns(); readLocation();
    document.querySelectorAll("[data-needs-sample]").forEach((control) => { control.disabled = false; });
    document.querySelector(".validator-card").setAttribute("aria-busy", "false");
    $("sample-status").textContent = "選個範例，或貼入自己的設定。";
  }

  init().catch((err) => {
    document.querySelector(".validator-card").setAttribute("aria-busy", "false");
    const message = "載入範例失敗，請重新整理頁面。";
    $("sample-status").textContent = message;
    announce(message); console.error("Spec Atlas init failed:", err);
  });
})();
