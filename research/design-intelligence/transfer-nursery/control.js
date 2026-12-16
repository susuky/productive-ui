(() => {
  const EDGE_ROWS = [
    { batch_id: "NB-01", cultivar_name: "Cherry Tomato A1", greenhouse_zone: "Z-North", sowing_date: "2026-11-01", tray_count: 24, germination_rate: 92, irrigation_recipe: "EC1.4-Mist", pathology_notes: "Healthy, \"high\" vigor" },
    { batch_id: "NB-02", cultivar_name: "Sweet Basil B2", greenhouse_zone: "Z-South", sowing_date: "", tray_count: 18, germination_rate: null, irrigation_recipe: "EC1.1-Drip", pathology_notes: "Line 1\nLine 2, check humidity" },
    { batch_id: "NB-03", cultivar_name: "Butterhead C4", greenhouse_zone: "Z-North", sowing_date: "2026-11-03", tray_count: 30, germination_rate: 84, irrigation_recipe: "", pathology_notes: "" },
    { batch_id: "NB-04", cultivar_name: "Romaine D9", greenhouse_zone: "Z-East", sowing_date: "2026-11-05", tray_count: 12, germination_rate: null, irrigation_recipe: "EC1.6-Pulse", pathology_notes: "Edge \"burn\" on tray 2,3" },
    { batch_id: "NB-05", cultivar_name: "Kale E3", greenhouse_zone: "Z-West", sowing_date: "", tray_count: 16, germination_rate: 78, irrigation_recipe: "EC1.2-Mist", pathology_notes: "Normal" },
    { batch_id: "NB-06", cultivar_name: "Mint F7", greenhouse_zone: "Z-South", sowing_date: "2026-11-08", tray_count: 10, germination_rate: 88, irrigation_recipe: "EC1.0-Mist", pathology_notes: "" }
  ];
  let rows = [];
  let selected = new Set();
  let history = [];
  const tbody = document.getElementById("tbody");
  const banner = document.getElementById("batch-banner");
  const status = document.getElementById("status");

  function render() {
    tbody.innerHTML = "";
    rows.forEach((r, idx) => {
      const tr = document.createElement("tr");
      if (selected.has(r.batch_id)) tr.className = "selected";
      tr.innerHTML = `<td><input type="checkbox" data-id="${r.batch_id}" ${selected.has(r.batch_id) ? "checked" : ""} /></td>` +
        `<td>${r.batch_id}</td><td>${r.cultivar_name}</td><td>${r.greenhouse_zone}</td>` +
        `<td>${r.sowing_date || "-"}</td><td>${r.tray_count}</td>` +
        `<td>${r.germination_rate === null ? "0%" : r.germination_rate + "%"}</td>` +
        `<td>${r.irrigation_recipe}</td><td>${r.pathology_notes}</td>`;
      tr.querySelector("input").addEventListener("change", (e) => {
        if (e.target.checked) selected.add(r.batch_id); else selected.delete(r.batch_id);
        render();
      });
      tbody.appendChild(tr);
    });
    banner.classList.toggle("open", selected.size > 0);
    status.textContent = `共 ${rows.length} 筆，已選 ${selected.size} 筆`;
  }

  document.getElementById("inject-edge").onclick = () => {
    rows = JSON.parse(JSON.stringify(EDGE_ROWS));
    selected.clear();
    history = [];
    render();
  };

  document.getElementById("apply-batch").onclick = () => {
    const zone = document.getElementById("edit-zone").value;
    const germ = Number(document.getElementById("edit-germ").value || 0);
    const recipe = document.getElementById("edit-recipe").value;
    const notes = document.getElementById("edit-notes").value;
    for (const r of rows) {
      if (!selected.has(r.batch_id)) continue;
      history.push(JSON.stringify(rows));
      r.greenhouse_zone = zone;
      history.push(JSON.stringify(rows));
      r.germination_rate = germ;
      history.push(JSON.stringify(rows));
      r.irrigation_recipe = recipe;
      r.pathology_notes = notes;
    }
    render();
  };

  document.getElementById("undo-btn").onclick = () => {
    if (history.length) {
      rows = JSON.parse(history.pop());
      render();
    }
  };

  document.getElementById("export-csv").onclick = () => {
    const headers = ["batch_id","cultivar_name","greenhouse_zone","sowing_date","tray_count","germination_rate","irrigation_recipe","pathology_notes"];
    const lines = [headers.join(",")];
    for (const r of rows) {
      lines.push(headers.map(h => String(r[h] ?? "").replace(/\n/g, " ")).join(","));
    }
    window.__lastCsv = lines.join("\n");
  };
  window.__getState = () => ({ rows, selected: [...selected], historyLen: history.length });
  render();
})();
