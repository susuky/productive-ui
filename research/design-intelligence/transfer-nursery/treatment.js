(() => {
  const EDGE_ROWS = [
    { batch_id: "NB-01", cultivar_name: "Cherry Tomato A1", greenhouse_zone: "Z-North", sowing_date: "2026-11-01", tray_count: 24, germination_rate: 92, irrigation_recipe: "EC1.4-Mist", pathology_notes: "Healthy, \"high\" vigor" },
    { batch_id: "NB-02", cultivar_name: "Sweet Basil B2", greenhouse_zone: "Z-South", sowing_date: null, tray_count: 18, germination_rate: null, irrigation_recipe: "EC1.1-Drip", pathology_notes: "Line 1\nLine 2, check humidity" },
    { batch_id: "NB-03", cultivar_name: "Butterhead C4", greenhouse_zone: "Z-North", sowing_date: "2026-11-03", tray_count: 30, germination_rate: 84, irrigation_recipe: "", pathology_notes: "" },
    { batch_id: "NB-04", cultivar_name: "Romaine D9", greenhouse_zone: "Z-East", sowing_date: "2026-11-05", tray_count: 12, germination_rate: null, irrigation_recipe: "EC1.6-Pulse", pathology_notes: "Edge \"burn\" on tray 2,3" },
    { batch_id: "NB-05", cultivar_name: "Kale E3", greenhouse_zone: "Z-West", sowing_date: null, tray_count: 16, germination_rate: 78, irrigation_recipe: "EC1.2-Mist", pathology_notes: "Normal" },
    { batch_id: "NB-06", cultivar_name: "Mint F7", greenhouse_zone: "Z-South", sowing_date: "2026-11-08", tray_count: 10, germination_rate: 88, irrigation_recipe: "EC1.0-Mist", pathology_notes: "" }
  ];
  const HEADERS = ["batch_id","cultivar_name","greenhouse_zone","sowing_date","tray_count","germination_rate","irrigation_recipe","pathology_notes"];
  let rows = [];
  let selected = new Set();
  let highlightedIdx = 0;
  let undoStack = [];
  let redoStack = [];
  let dirty = new Set();

  const tbody = document.getElementById("tbody");
  const summary = document.getElementById("summary");
  const selInfo = document.getElementById("sel-info");
  const errMsg = document.getElementById("err-msg");
  const fZone = document.getElementById("f-zone");
  const fGerm = document.getElementById("f-germ");
  const fRecipe = document.getElementById("f-recipe");
  const fNotes = document.getElementById("f-notes");
  const applyBtn = document.getElementById("apply-btn");
  const undoBtn = document.getElementById("undo-btn");
  const redoBtn = document.getElementById("redo-btn");

  const esc = (s) => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

  function commonValue(field) {
    const sel = rows.filter(r => selected.has(r.batch_id));
    if (!sel.length) return { mixed: false, value: "" };
    const first = sel[0][field];
    const allSame = sel.every(r => r[field] === first);
    return allSame ? { mixed: false, value: first === null ? "" : String(first) } : { mixed: true, value: "" };
  }

  function syncInspector() {
    dirty.clear();
    errMsg.textContent = "";
    const disabled = selected.size === 0;
    [fZone, fGerm, fRecipe, fNotes, applyBtn].forEach(el => { el.disabled = disabled; });
    if (disabled) {
      selInfo.textContent = "未選取批次（右側維持固定幾何）";
      [fZone, fGerm, fRecipe, fNotes].forEach(el => { el.value = ""; el.placeholder = ""; });
      return;
    }
    selInfo.textContent = `已選取 ${selected.size} 筆批次（僅覆寫實際修改的欄位）`;
    const map = [["greenhouse_zone", fZone], ["germination_rate", fGerm], ["irrigation_recipe", fRecipe], ["pathology_notes", fNotes]];
    for (const [key, el] of map) {
      const info = commonValue(key);
      el.value = info.value;
      el.placeholder = info.mixed ? "Mixed（保持各列原值）" : "";
    }
  }

  function render() {
    tbody.innerHTML = "";
    rows.forEach((r, idx) => {
      const tr = document.createElement("tr");
      tr.tabIndex = 0;
      tr.dataset.id = r.batch_id;
      tr.dataset.idx = String(idx);
      if (idx === highlightedIdx) tr.classList.add("highlighted");
      if (selected.has(r.batch_id)) tr.classList.add("selected");
      const germHtml = r.germination_rate === null ? `<span class="null-badge">未測 (null)</span>` : `${r.germination_rate}%`;
      const dateHtml = r.sowing_date === null ? `<span class="null-badge">—</span>` : esc(r.sowing_date);
      tr.innerHTML =
        `<td><input type="checkbox" aria-label="選取 ${esc(r.batch_id)}" ${selected.has(r.batch_id) ? "checked" : ""} /></td>` +
        `<td>${esc(r.batch_id)}</td><td>${esc(r.cultivar_name)}</td><td>${esc(r.greenhouse_zone)}</td>` +
        `<td>${dateHtml}</td><td>${r.tray_count}</td><td>${germHtml}</td>` +
        `<td>${esc(r.irrigation_recipe)}</td><td>${esc(r.pathology_notes).replace(/\n/g,"<br>")}</td>`;
      tr.querySelector("input").addEventListener("change", (e) => {
        highlightedIdx = idx;
        if (e.target.checked) selected.add(r.batch_id); else selected.delete(r.batch_id);
        render();
        syncInspector();
      });
      tr.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" && idx + 1 < rows.length) {
          e.preventDefault(); highlightedIdx = idx + 1; render();
          tbody.querySelectorAll("tr")[highlightedIdx]?.focus();
        } else if (e.key === "ArrowUp" && idx > 0) {
          e.preventDefault(); highlightedIdx = idx - 1; render();
          tbody.querySelectorAll("tr")[highlightedIdx]?.focus();
        } else if (e.key.toLowerCase() === "x" || e.key === " ") {
          if (e.target.tagName === "INPUT") return;
          e.preventDefault();
          if (selected.has(r.batch_id)) selected.delete(r.batch_id); else selected.add(r.batch_id);
          render(); syncInspector();
          tbody.querySelectorAll("tr")[highlightedIdx]?.focus();
        }
      });
      tbody.appendChild(tr);
    });
    summary.textContent = rows.length ? `共 ${rows.length} 筆育苗批次，已選 ${selected.size} 筆` : "尚無育苗批次，請載入測試批次或匯入檔案。";
    undoBtn.disabled = undoStack.length === 0;
    redoBtn.disabled = redoStack.length === 0;
  }

  [["greenhouse_zone", fZone], ["germination_rate", fGerm], ["irrigation_recipe", fRecipe], ["pathology_notes", fNotes]].forEach(([k, el]) => {
    el.addEventListener("input", () => dirty.add(k));
  });

  document.getElementById("inject-edge").onclick = () => {
    rows = JSON.parse(JSON.stringify(EDGE_ROWS));
    selected.clear(); highlightedIdx = 0; undoStack = []; redoStack = [];
    render(); syncInspector();
  };

  applyBtn.onclick = () => {
    if (!selected.size || !dirty.size) return;
    let parsedGerm = null;
    if (dirty.has("germination_rate")) {
      const raw = fGerm.value.trim();
      if (raw !== "") {
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0 || n > 100) {
          errMsg.textContent = "發芽率必須介於 0 到 100 之間，或留空維持 null。";
          return;
        }
        parsedGerm = n;
      }
    }
    undoStack.push(JSON.stringify(rows));
    redoStack = [];
    for (const r of rows) {
      if (!selected.has(r.batch_id)) continue;
      if (dirty.has("greenhouse_zone")) r.greenhouse_zone = fZone.value;
      if (dirty.has("germination_rate")) r.germination_rate = parsedGerm;
      if (dirty.has("irrigation_recipe")) r.irrigation_recipe = fRecipe.value;
      if (dirty.has("pathology_notes")) r.pathology_notes = fNotes.value;
    }
    render(); syncInspector();
  };

  undoBtn.onclick = () => {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(rows));
    rows = JSON.parse(undoStack.pop());
    render(); syncInspector();
  };

  redoBtn.onclick = () => {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(rows));
    rows = JSON.parse(redoStack.pop());
    render(); syncInspector();
  };

  function encodeCsvCell(val) {
    if (val === null || val === undefined) return "";
    const s = String(val);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s;
  }

  function parseCsv(text) {
    const out = []; let row = []; let cell = ""; let inQ = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQ) {
        if (ch === "\"" && text[i+1] === "\"") { cell += "\""; i++; }
        else if (ch === "\"") inQ = false;
        else cell += ch;
      } else {
        if (ch === "\"") inQ = true;
        else if (ch === ",") { row.push(cell); cell = ""; }
        else if (ch === "\n") { row.push(cell); out.push(row); row = []; cell = ""; }
        else if (ch !== "\r") cell += ch;
      }
    }
    if (cell.length || row.length) { row.push(cell); out.push(row); }
    return out;
  }

  document.getElementById("export-csv").onclick = () => {
    const lines = [HEADERS.join(",")];
    for (const r of rows) lines.push(HEADERS.map(h => encodeCsvCell(r[h])).join(","));
    window.__lastCsv = lines.join("\n");
    window.__parseCsv = parseCsv;
  };
  document.getElementById("export-json").onclick = () => {
    window.__lastJson = JSON.stringify(rows);
  };
  window.__getState = () => ({ rows, selected: [...selected], highlightedIdx, undoLen: undoStack.length, redoLen: redoStack.length });
  render(); syncInspector();
})();
