(() => {
  'use strict';

  const STORAGE_KEY = 'productive-ui:tolerance-bench:v1';
  const SCHEMA_ID = 'productive-ui.tolerance-bench.v1';
  const MAX_HISTORY = 100;
  const EPS = 1e-9;

  const VALID_DISTRIBUTIONS = new Set(['normal', 'uniform', 'triangular', 'bender']);
  const DIST_LABELS = {
    normal: 'Normal',
    uniform: 'Uniform',
    triangular: 'Triangular',
    bender: 'Bender 1.5x'
  };

  const SAMPLE_ASSEMBLY = {
    schema: SCHEMA_ID,
    assemblyName: 'Gearbox Shaft Endplay',
    unit: 'mm',
    targetMin: 0.1,
    targetMax: 0.45,
    contributors: [
      {
        id: 'c-housing',
        name: 'Housing Internal Length',
        nominal: 84.5,
        plusTol: 0.08,
        minusTol: 0.08,
        direction: 1,
        distribution: 'normal',
        cp: 1.33
      },
      {
        id: 'c-brg-front',
        name: 'Input Bearing Width (Front)',
        nominal: 18.0,
        plusTol: 0.0,
        minusTol: 0.04,
        direction: -1,
        distribution: 'normal',
        cp: 1.33
      },
      {
        id: 'c-gear-hub',
        name: 'Main Gear Hub Width',
        nominal: 32.0,
        plusTol: 0.05,
        minusTol: 0.05,
        direction: -1,
        distribution: 'normal',
        cp: 1.0
      },
      {
        id: 'c-spacer',
        name: 'Precision Spacer Sleeve',
        nominal: 16.25,
        plusTol: 0.04,
        minusTol: 0.04,
        direction: -1,
        distribution: 'triangular',
        cp: 1.0
      },
      {
        id: 'c-brg-rear',
        name: 'Output Bearing Width (Rear)',
        nominal: 18.0,
        plusTol: 0.0,
        minusTol: 0.04,
        direction: -1,
        distribution: 'normal',
        cp: 1.33
      }
    ]
  };

  const INSPECTOR_FIELDS = [
    'name',
    'nominal',
    'direction',
    'plusTol',
    'minusTol',
    'distribution',
    'cp'
  ];

  let state = cloneData(SAMPLE_ASSEMBLY);
  let selectedIds = new Set();
  let activeId = null;
  let lastAnchorId = null;
  let dirtyFields = new Set();
  let undoStack = [];
  let redoStack = [];
  let idCounter = 1;

  const dom = {
    liveStatus: document.getElementById('live-status'),
    alertBanner: document.getElementById('alert-banner'),
    btnUndo: document.getElementById('btn-undo'),
    btnRedo: document.getElementById('btn-redo'),
    btnAddRow: document.getElementById('btn-add-row'),
    btnLoadSample: document.getElementById('btn-load-sample'),
    btnExportJson: document.getElementById('btn-export-json'),
    btnExportCsv: document.getElementById('btn-export-csv'),
    btnImport: document.getElementById('btn-import'),
    fileImport: document.getElementById('file-import'),

    assemblyName: document.getElementById('assembly-name'),
    targetMin: document.getElementById('target-min'),
    targetMax: document.getElementById('target-max'),

    overallBadge: document.getElementById('overall-badge'),
    kpiNominal: document.getElementById('kpi-nominal'),
    kpiMean: document.getElementById('kpi-mean'),
    kpiWcRange: document.getElementById('kpi-wc-range'),
    kpiWcStatus: document.getElementById('kpi-wc-status'),
    kpiRssRange: document.getElementById('kpi-rss-range'),
    kpiRssStatus: document.getElementById('kpi-rss-status'),
    kpiCpk: document.getElementById('kpi-cpk'),
    kpiSigma: document.getElementById('kpi-sigma'),
    svg: document.getElementById('tolerance-svg'),

    selectAll: document.getElementById('select-all-checkbox'),
    tbody: document.getElementById('contributors-tbody'),
    btnMoveUp: document.getElementById('btn-move-up'),
    btnMoveDown: document.getElementById('btn-move-down'),
    btnDeleteSelected: document.getElementById('btn-delete-selected'),

    selectionCountBadge: document.getElementById('selection-count-badge'),
    inspectorHint: document.getElementById('inspector-mode-hint'),
    inspectorForm: document.getElementById('inspector-form'),
    btnApplyEdit: document.getElementById('btn-apply-edit'),
    btnResetEdit: document.getElementById('btn-reset-edit'),
    inputs: {
      name: document.getElementById('edit-name'),
      nominal: document.getElementById('edit-nominal'),
      direction: document.getElementById('edit-direction'),
      plusTol: document.getElementById('edit-plus-tol'),
      minusTol: document.getElementById('edit-minus-tol'),
      distribution: document.getElementById('edit-distribution'),
      cp: document.getElementById('edit-cp')
    }
  };

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function nextId() {
    idCounter += 1;
    return 'c-' + Date.now().toString(36) + '-' + idCounter;
  }

  function fmt(num, digits = 3) {
    if (!Number.isFinite(num)) return '0.000';
    const fixed = Number(num).toFixed(digits);
    return Object.is(Number(fixed), -0) ? (0).toFixed(digits) : fixed;
  }

  function announce(msg) {
    if (dom.liveStatus) dom.liveStatus.textContent = msg;
  }

  function showAlert(msg) {
    if (!dom.alertBanner) return;
    if (!msg) {
      dom.alertBanner.hidden = true;
      dom.alertBanner.textContent = '';
    } else {
      dom.alertBanner.hidden = false;
      dom.alertBanner.textContent = msg;
    }
  }

  function sanitizeContributor(raw, fallbackIdx = 0) {
    const plusTol = Math.max(0, Number.isFinite(Number(raw.plusTol)) ? Number(raw.plusTol) : 0.05);
    const minusTol = Math.max(0, Number.isFinite(Number(raw.minusTol)) ? Number(raw.minusTol) : 0.05);
    const cpRaw = Number(raw.cp);
    const cp = Number.isFinite(cpRaw) && cpRaw >= 0.1 ? cpRaw : 1.0;
    const dist = VALID_DISTRIBUTIONS.has(raw.distribution) ? raw.distribution : 'normal';
    const dir = Number(raw.direction) === -1 ? -1 : 1;
    const nominal = Number.isFinite(Number(raw.nominal)) ? Number(raw.nominal) : 0;
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : 'c-item-' + (fallbackIdx + 1) + '-' + nextId(),
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Feature ' + (fallbackIdx + 1),
      nominal,
      plusTol,
      minusTol,
      direction: dir,
      distribution: dist,
      cp
    };
  }

  function sanitizeAssembly(raw) {
    const contributors = Array.isArray(raw && raw.contributors)
      ? raw.contributors.map((c, idx) => sanitizeContributor(c, idx))
      : [];
    const tMin = Number.isFinite(Number(raw && raw.targetMin)) ? Number(raw.targetMin) : 0.1;
    const tMax = Number.isFinite(Number(raw && raw.targetMax)) ? Number(raw.targetMax) : 0.45;
    return {
      schema: SCHEMA_ID,
      assemblyName: typeof (raw && raw.assemblyName) === 'string' && raw.assemblyName.trim()
        ? raw.assemblyName.trim()
        : 'Untitled Assembly',
      unit: 'mm',
      targetMin: tMin,
      targetMax: tMax,
      contributors
    };
  }

  function persistState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota / private mode errors
    }
  }

  function loadPersistedState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneData(SAMPLE_ASSEMBLY);
      const parsed = JSON.parse(raw);
      return sanitizeAssembly(parsed);
    } catch (_) {
      return cloneData(SAMPLE_ASSEMBLY);
    }
  }

  function pushUndoSnapshot() {
    undoStack.push(cloneData(state));
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    if (dom.btnUndo) dom.btnUndo.disabled = undoStack.length === 0;
    if (dom.btnRedo) dom.btnRedo.disabled = redoStack.length === 0;
  }

  function pruneSelection() {
    const valid = new Set(state.contributors.map((c) => c.id));
    selectedIds = new Set([...selectedIds].filter((id) => valid.has(id)));
    if (activeId && !valid.has(activeId)) {
      activeId = state.contributors.length ? state.contributors[0].id : null;
    }
    if (lastAnchorId && !valid.has(lastAnchorId)) {
      lastAnchorId = activeId;
    }
  }

  function performUndo() {
    if (!undoStack.length) return;
    redoStack.push(cloneData(state));
    state = undoStack.pop();
    pruneSelection();
    dirtyFields.clear();
    persistState();
    renderAll();
    announce('Undid last change.');
  }

  function performRedo() {
    if (!redoStack.length) return;
    undoStack.push(cloneData(state));
    state = redoStack.pop();
    pruneSelection();
    dirtyFields.clear();
    persistState();
    renderAll();
    announce('Redid change.');
  }

  // Statistical stack-up calculations
  function computeAnalysis(assembly) {
    let nominalStack = 0;
    let meanStack = 0;
    let wcHalfBand = 0;
    let totalVariance = 0;

    const itemStats = assembly.contributors.map((c) => {
      const dir = c.direction === -1 ? -1 : 1;
      const midOffset = (c.plusTol - c.minusTol) / 2;
      const halfTol = (c.plusTol + c.minusTol) / 2;
      const contribNominal = dir * c.nominal;
      const contribMean = dir * (c.nominal + midOffset);

      // Standard deviation by distribution & Cp
      let sigma = 0;
      const cp = Math.max(0.1, Number(c.cp) || 1.0);
      if (c.distribution === 'uniform') {
        sigma = halfTol / Math.sqrt(3);
      } else if (c.distribution === 'triangular') {
        sigma = halfTol / Math.sqrt(6);
      } else if (c.distribution === 'bender') {
        sigma = (1.5 * halfTol) / (3 * cp);
      } else {
        sigma = halfTol / (3 * cp);
      }
      const variance = sigma * sigma;

      nominalStack += contribNominal;
      meanStack += contribMean;
      wcHalfBand += halfTol;
      totalVariance += variance;

      return { id: c.id, halfTol, sigma, variance };
    });

    const totalSigma = Math.sqrt(totalVariance);
    const rssHalfBand = 3 * totalSigma;
    const wcMin = meanStack - wcHalfBand;
    const wcMax = meanStack + wcHalfBand;
    const rssMin = meanStack - rssHalfBand;
    const rssMax = meanStack + rssHalfBand;

    const tMin = Number(assembly.targetMin);
    const tMax = Number(assembly.targetMax);
    const specValid = Number.isFinite(tMin) && Number.isFinite(tMax) && tMax > tMin;

    const wcPass = specValid && wcMin >= tMin - EPS && wcMax <= tMax + EPS;
    const rssPass = specValid && rssMin >= tMin - EPS && rssMax <= tMax + EPS;

    let cpk = null;
    if (specValid && totalSigma > EPS) {
      cpk = Math.min((tMax - meanStack) / (3 * totalSigma), (meanStack - tMin) / (3 * totalSigma));
    }

    const rssShares = new Map();
    for (const s of itemStats) {
      const pct = totalVariance > EPS ? (s.variance / totalVariance) * 100 : 0;
      rssShares.set(s.id, pct);
    }

    return {
      nominalStack,
      meanStack,
      wcHalfBand,
      wcMin,
      wcMax,
      wcPass,
      totalSigma,
      rssHalfBand,
      rssMin,
      rssMax,
      rssPass,
      cpk,
      specValid,
      rssShares
    };
  }

  function renderSvg(analysis) {
    const svg = dom.svg;
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const titleEl = document.createElementNS(ns, 'title');
    titleEl.id = 'svg-title';
    titleEl.textContent = '1D Tolerance Stack-Up Bar and Loop Diagram';
    svg.appendChild(titleEl);

    const descEl = document.createElementNS(ns, 'desc');
    descEl.id = 'svg-desc';
    descEl.textContent = `Target gap ${fmt(state.targetMin)} to ${fmt(state.targetMax)} mm. Worst-Case ${fmt(analysis.wcMin)} to ${fmt(analysis.wcMax)} mm. RSS 3-sigma ${fmt(analysis.rssMin)} to ${fmt(analysis.rssMax)} mm.`;
    svg.appendChild(descEl);

    const padLeft = 118;
    const padRight = 32;
    const width = 760;
    const plotW = width - padLeft - padRight;

    const values = [
      state.targetMin,
      state.targetMax,
      analysis.wcMin,
      analysis.wcMax,
      analysis.rssMin,
      analysis.rssMax,
      analysis.nominalStack,
      analysis.meanStack
    ].filter(Number.isFinite);

    let minVal = Math.min(...values);
    let maxVal = Math.max(...values);
    const span = Math.max(maxVal - minVal, 0.05);
    minVal -= span * 0.14;
    maxVal += span * 0.14;

    const mapX = (v) => padLeft + ((v - minVal) / (maxVal - minVal)) * plotW;

    function addEl(tag, attrs, text) {
      const el = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      if (text !== undefined) el.textContent = text;
      svg.appendChild(el);
      return el;
    }

    // Spec shaded zone
    if (analysis.specValid) {
      const sx1 = mapX(state.targetMin);
      const sx2 = mapX(state.targetMax);
      addEl('rect', {
        x: sx1,
        y: 22,
        width: Math.max(2, sx2 - sx1),
        height: 156,
        fill: '#dcfce7',
        opacity: '0.45'
      });
      addEl('line', { x1: sx1, y1: 22, x2: sx1, y2: 178, stroke: '#15803d', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
      addEl('line', { x1: sx2, y1: 22, x2: sx2, y2: 178, stroke: '#15803d', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
    }

    // Axis ticks
    const tickCount = 5;
    for (let i = 0; i <= tickCount; i += 1) {
      const val = minVal + ((maxVal - minVal) * i) / tickCount;
      const x = mapX(val);
      addEl('line', { x1: x, y1: 22, x2: x, y2: 178, stroke: '#e2e8f0', 'stroke-width': 1 });
      addEl('text', {
        x,
        y: 198,
        'text-anchor': 'middle',
        fill: '#475569',
        'font-size': 12,
        'font-family': 'ui-monospace, SFMono-Regular, Menlo, monospace'
      }, fmt(val, 3));
    }

    // Bars: Target, Worst-Case, RSS
    const rows = [
      {
        label: 'Target Spec',
        min: state.targetMin,
        max: state.targetMax,
        y: 44,
        color: '#15803d',
        bg: '#bbf7d0'
      },
      {
        label: 'Worst-Case',
        min: analysis.wcMin,
        max: analysis.wcMax,
        y: 94,
        color: analysis.wcPass ? '#0f4c81' : '#b91c1c',
        bg: analysis.wcPass ? '#bfdbfe' : '#fecaca'
      },
      {
        label: 'RSS 3σ',
        min: analysis.rssMin,
        max: analysis.rssMax,
        y: 144,
        color: analysis.rssPass ? '#0f766e' : '#b45309',
        bg: analysis.rssPass ? '#99f6e4' : '#fde68a'
      }
    ];

    for (const r of rows) {
      addEl('text', {
        x: 12,
        y: r.y + 15,
        fill: '#0f172a',
        'font-size': 12,
        'font-weight': 600
      }, r.label);

      const x1 = mapX(Math.min(r.min, r.max));
      const x2 = mapX(Math.max(r.min, r.max));
      addEl('rect', {
        x: x1,
        y: r.y,
        width: Math.max(4, x2 - x1),
        height: 22,
        rx: 4,
        fill: r.bg,
        stroke: r.color,
        'stroke-width': 1.75
      });
      addEl('text', {
        x: Math.min(x2 + 6, width - 92),
        y: r.y + 15,
        fill: '#334155',
        'font-size': 12,
        'font-family': 'ui-monospace, SFMono-Regular, Menlo, monospace'
      }, `${fmt(r.min)}..${fmt(r.max)}`);
    }

    // Mean marker
    const mx = mapX(analysis.meanStack);
    addEl('line', { x1: mx, y1: 26, x2: mx, y2: 174, stroke: '#0f4c81', 'stroke-width': 2 });
    addEl('circle', { cx: mx, cy: 105, r: 4, fill: '#0f4c81' });
    addEl('text', {
      x: mx,
      y: 16,
      'text-anchor': 'middle',
      fill: '#0f4c81',
      'font-size': 12,
      'font-weight': 700
    }, `Mean ${fmt(analysis.meanStack)} mm`);
  }

  function renderHeaderAndAnalysis(analysis) {
    if (dom.assemblyName && document.activeElement !== dom.assemblyName) {
      dom.assemblyName.value = state.assemblyName;
    }
    if (dom.targetMin && document.activeElement !== dom.targetMin) {
      dom.targetMin.value = String(state.targetMin);
    }
    if (dom.targetMax && document.activeElement !== dom.targetMax) {
      dom.targetMax.value = String(state.targetMax);
    }

    if (!analysis.specValid) {
      showAlert('Target Gap Max must be greater than Target Gap Min.');
    } else {
      showAlert('');
    }

    dom.kpiNominal.textContent = `${fmt(analysis.nominalStack)} mm`;
    dom.kpiMean.textContent = `Mean: ${fmt(analysis.meanStack)} mm`;

    dom.kpiWcRange.textContent = `${fmt(analysis.wcMin)} to ${fmt(analysis.wcMax)} mm`;
    dom.kpiWcStatus.textContent = `${analysis.wcPass ? 'PASS' : 'FAIL'} (±${fmt(analysis.wcHalfBand)} mm)`;
    dom.kpiWcStatus.className = 'kpi-sub ' + (analysis.wcPass ? 'text-pass' : 'text-fail');

    dom.kpiRssRange.textContent = `${fmt(analysis.rssMin)} to ${fmt(analysis.rssMax)} mm`;
    dom.kpiRssStatus.textContent = `${analysis.rssPass ? 'PASS' : 'FAIL'} (±${fmt(analysis.rssHalfBand)} mm)`;
    dom.kpiRssStatus.className = 'kpi-sub ' + (analysis.rssPass ? 'text-pass' : 'text-fail');

    dom.kpiCpk.textContent = analysis.cpk === null ? '—' : fmt(analysis.cpk, 2);
    dom.kpiSigma.textContent = `σ = ${fmt(analysis.totalSigma, 4)} mm`;

    if (!analysis.specValid || state.contributors.length === 0) {
      dom.overallBadge.textContent = 'Check Spec';
      dom.overallBadge.className = 'status-badge status-neutral';
    } else if (analysis.wcPass && analysis.rssPass) {
      dom.overallBadge.textContent = 'PASS (WC + RSS)';
      dom.overallBadge.className = 'status-badge status-pass';
    } else if (analysis.rssPass) {
      dom.overallBadge.textContent = 'RSS PASS / WC FAIL';
      dom.overallBadge.className = 'status-badge status-warn';
    } else {
      dom.overallBadge.textContent = 'FAIL (WC + RSS)';
      dom.overallBadge.className = 'status-badge status-fail';
    }

    renderSvg(analysis);
  }

  function renderTable(analysis) {
    const tbody = dom.tbody;
    if (!tbody) return;
    tbody.innerHTML = '';

    const count = state.contributors.length;
    if (dom.selectAll) {
      dom.selectAll.checked = count > 0 && selectedIds.size === count;
      dom.selectAll.indeterminate = selectedIds.size > 0 && selectedIds.size < count;
    }

    if (count === 0) {
      const tr = document.createElement('tr');
      tr.className = 'empty-row';
      const td = document.createElement('td');
      td.colSpan = 8;
      td.textContent = 'No contributors yet. Click "+ Add Part" or "Load Sample" to begin.';
      tr.appendChild(td);
      tbody.appendChild(tr);
    } else {
      state.contributors.forEach((c, idx) => {
        const isSelected = selectedIds.has(c.id);
        const isActive = activeId === c.id;
        const tr = document.createElement('tr');
        tr.dataset.id = c.id;
        tr.tabIndex = isActive || (!activeId && idx === 0) ? 0 : -1;
        tr.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        if (isSelected) tr.classList.add('is-selected');
        if (isActive) tr.classList.add('is-active');

        const tdCheck = document.createElement('td');
        tdCheck.className = 'col-check';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = isSelected;
        cb.setAttribute('aria-label', `Select ${c.name}`);
        cb.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleRowSelection(c.id, e.shiftKey);
        });
        tdCheck.appendChild(cb);
        tr.appendChild(tdCheck);

        const tdName = document.createElement('td');
        tdName.textContent = c.name;
        tr.appendChild(tdName);

        const tdDir = document.createElement('td');
        tdDir.className = 'col-num';
        const pill = document.createElement('span');
        pill.className = 'dir-pill ' + (c.direction === 1 ? 'dir-pos' : 'dir-neg');
        pill.textContent = c.direction === 1 ? '+1' : '-1';
        tdDir.appendChild(pill);
        tr.appendChild(tdDir);

        const tdNom = document.createElement('td');
        tdNom.className = 'col-num';
        tdNom.textContent = fmt(c.nominal);
        tr.appendChild(tdNom);

        const tdPlus = document.createElement('td');
        tdPlus.className = 'col-num';
        tdPlus.textContent = '+' + fmt(c.plusTol);
        tr.appendChild(tdPlus);

        const tdMinus = document.createElement('td');
        tdMinus.className = 'col-num';
        tdMinus.textContent = '-' + fmt(c.minusTol);
        tr.appendChild(tdMinus);

        const tdDist = document.createElement('td');
        tdDist.textContent = `${DIST_LABELS[c.distribution] || c.distribution} (${fmt(c.cp, 2)})`;
        tr.appendChild(tdDist);

        const tdShare = document.createElement('td');
        tdShare.className = 'col-num';
        tdShare.textContent = fmt(analysis.rssShares.get(c.id) || 0, 1) + '%';
        tr.appendChild(tdShare);

        tr.addEventListener('click', (e) => {
          if (e.target.tagName === 'INPUT') return;
          handleRowClick(c.id, e);
        });

        tr.addEventListener('keydown', (e) => handleRowKeydown(e, idx));
        tbody.appendChild(tr);
      });
    }

    const selCount = selectedIds.size;
    dom.btnDeleteSelected.disabled = selCount === 0;
    const singleIdx = selCount === 1
      ? state.contributors.findIndex((c) => selectedIds.has(c.id))
      : -1;
    dom.btnMoveUp.disabled = singleIdx <= 0;
    dom.btnMoveDown.disabled = singleIdx < 0 || singleIdx >= count - 1;
  }

  function getSelectedContributors() {
    return state.contributors.filter((c) => selectedIds.has(c.id));
  }

  function renderInspector() {
    const selected = getSelectedContributors();
    const count = selected.length;
    dom.selectionCountBadge.textContent = `${count} selected`;

    if (count === 0) {
      dom.inspectorHint.textContent = 'Select one or more rows to inspect or batch-edit. Untouched mixed fields are preserved.';
      for (const f of INSPECTOR_FIELDS) {
        const el = dom.inputs[f];
        el.disabled = true;
        el.value = '';
        el.placeholder = '';
        delete el.dataset.mixed;
      }
      dom.btnApplyEdit.disabled = true;
      dom.btnResetEdit.disabled = true;
      updateDirtyIndicators();
      return;
    }

    dom.inspectorHint.textContent = count === 1
      ? `Editing "${selected[0].name}". Press Apply Changes to commit atomically.`
      : `Batch editing ${count} rows. Only fields you modify (*) will update; untouched mixed fields remain unchanged.`;

    for (const f of INSPECTOR_FIELDS) {
      const el = dom.inputs[f];
      el.disabled = false;
      const firstVal = selected[0][f];
      const isMixed = selected.some((item) => String(item[f]) !== String(firstVal));
      if (isMixed) {
        el.value = '';
        if (el.tagName === 'INPUT') el.placeholder = 'Mixed';
        el.dataset.mixed = 'true';
      } else {
        el.value = String(firstVal);
        if (el.tagName === 'INPUT') el.placeholder = '';
        delete el.dataset.mixed;
      }
    }

    dirtyFields.clear();
    updateDirtyIndicators();
    dom.btnApplyEdit.disabled = true;
    dom.btnResetEdit.disabled = true;
  }

  function updateDirtyIndicators() {
    for (const f of INSPECTOR_FIELDS) {
      const dot = document.querySelector(`[data-dirty-for="${f}"]`);
      if (dot) dot.hidden = !dirtyFields.has(f);
    }
    const hasDirty = dirtyFields.size > 0 && selectedIds.size > 0;
    dom.btnApplyEdit.disabled = !hasDirty;
    dom.btnResetEdit.disabled = !hasDirty;
  }

  function renderAll() {
    const analysis = computeAnalysis(state);
    renderHeaderAndAnalysis(analysis);
    renderTable(analysis);
    renderInspector();
    updateHistoryButtons();
  }

  function focusRowById(id) {
    const row = dom.tbody && dom.tbody.querySelector(`tr[data-id="${CSS.escape(id)}"]`);
    if (row) row.focus();
  }

  function handleRowClick(id, event) {
    if (event.shiftKey && lastAnchorId) {
      selectRange(lastAnchorId, id);
    } else if (event.ctrlKey || event.metaKey) {
      if (selectedIds.has(id)) selectedIds.delete(id);
      else selectedIds.add(id);
      lastAnchorId = id;
    } else {
      selectedIds = new Set([id]);
      lastAnchorId = id;
    }
    activeId = id;
    dirtyFields.clear();
    const analysis = computeAnalysis(state);
    renderTable(analysis);
    renderInspector();
    focusRowById(id);
  }

  function toggleRowSelection(id, shiftKey) {
    if (shiftKey && lastAnchorId) {
      selectRange(lastAnchorId, id);
    } else {
      if (selectedIds.has(id)) selectedIds.delete(id);
      else selectedIds.add(id);
      lastAnchorId = id;
    }
    activeId = id;
    dirtyFields.clear();
    const analysis = computeAnalysis(state);
    renderTable(analysis);
    renderInspector();
  }

  function selectRange(anchorId, targetId) {
    const ids = state.contributors.map((c) => c.id);
    const a = ids.indexOf(anchorId);
    const b = ids.indexOf(targetId);
    if (a < 0 || b < 0) {
      selectedIds = new Set([targetId]);
      return;
    }
    const [lo, hi] = a <= b ? [a, b] : [b, a];
    selectedIds = new Set(ids.slice(lo, hi + 1));
  }

  function handleRowKeydown(e, idx) {
    const count = state.contributors.length;
    if (!count) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIdx = e.key === 'ArrowDown'
        ? Math.min(count - 1, idx + 1)
        : Math.max(0, idx - 1);
      const nextItem = state.contributors[nextIdx];
      if (!nextItem) return;
      if (e.shiftKey) {
        if (!lastAnchorId) lastAnchorId = state.contributors[idx].id;
        selectRange(lastAnchorId, nextItem.id);
      } else {
        selectedIds = new Set([nextItem.id]);
        lastAnchorId = nextItem.id;
      }
      activeId = nextItem.id;
      dirtyFields.clear();
      const analysis = computeAnalysis(state);
      renderTable(analysis);
      renderInspector();
      focusRowById(nextItem.id);
    } else if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      toggleRowSelection(state.contributors[idx].id, e.shiftKey);
      focusRowById(state.contributors[idx].id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      clearSelection();
    }
  }

  function clearSelection() {
    if (selectedIds.size === 0 && !dirtyFields.size) return;
    selectedIds.clear();
    dirtyFields.clear();
    const analysis = computeAnalysis(state);
    renderTable(analysis);
    renderInspector();
    if (activeId) focusRowById(activeId);
    announce('Selection cleared.');
  }

  // Dirty-set mixed-value batch commit
  function applyInspectorChanges(e) {
    e.preventDefault();
    if (!selectedIds.size || !dirtyFields.size) return;

    const patch = {};
    for (const f of dirtyFields) {
      const el = dom.inputs[f];
      const raw = el.value.trim();
      if (f === 'name') {
        if (!raw) {
          showAlert('Part / Feature Name cannot be empty.');
          el.focus();
          return;
        }
        patch.name = raw;
      } else if (f === 'direction') {
        if (raw !== '1' && raw !== '-1') continue;
        patch.direction = Number(raw);
      } else if (f === 'distribution') {
        if (!VALID_DISTRIBUTIONS.has(raw)) continue;
        patch.distribution = raw;
      } else {
        const num = Number(raw);
        if (!Number.isFinite(num)) {
          showAlert(`Invalid number for ${f}.`);
          el.focus();
          return;
        }
        if ((f === 'plusTol' || f === 'minusTol') && num < 0) {
          showAlert('Tolerances must be non-negative.');
          el.focus();
          return;
        }
        if (f === 'cp' && num < 0.1) {
          showAlert('Cp factor must be at least 0.1.');
          el.focus();
          return;
        }
        patch[f] = num;
      }
    }

    if (Object.keys(patch).length === 0) return;

    showAlert('');
    pushUndoSnapshot();
    let updatedCount = 0;
    state.contributors = state.contributors.map((c) => {
      if (!selectedIds.has(c.id)) return c;
      updatedCount += 1;
      return Object.assign({}, c, patch);
    });
    dirtyFields.clear();
    persistState();
    renderAll();
    announce(`Updated ${updatedCount} contributor${updatedCount === 1 ? '' : 's'}.`);
  }

  // CSV serialization / parsing (lossless RFC 4180)
  function csvCell(v) {
    const s = String(v ?? '');
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function exportCsv() {
    const lines = [
      `# assemblyName,${csvCell(state.assemblyName)}`,
      `# targetMin,${csvCell(state.targetMin)}`,
      `# targetMax,${csvCell(state.targetMax)}`,
      'id,name,nominal,plusTol,minusTol,direction,distribution,cp'
    ];
    for (const c of state.contributors) {
      lines.push([
        csvCell(c.id),
        csvCell(c.name),
        csvCell(c.nominal),
        csvCell(c.plusTol),
        csvCell(c.minusTol),
        csvCell(c.direction),
        csvCell(c.distribution),
        csvCell(c.cp)
      ].join(','));
    }
    triggerDownload(
      slugify(state.assemblyName) + '.csv',
      lines.join('\n') + '\n',
      'text/csv;charset=utf-8'
    );
    announce('Exported CSV.');
  }

  function parseCsvRow(line) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  function parseCsvAssembly(text) {
    const rawLines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((l) => l.trim().length > 0);
    let assemblyName = 'Imported CSV Assembly';
    let targetMin = state.targetMin;
    let targetMax = state.targetMax;
    const dataLines = [];

    for (const line of rawLines) {
      if (line.startsWith('#')) {
        const parts = parseCsvRow(line.slice(1).trim());
        if (parts[0] === 'assemblyName' && parts[1]) assemblyName = parts[1];
        if (parts[0] === 'targetMin' && Number.isFinite(Number(parts[1]))) targetMin = Number(parts[1]);
        if (parts[0] === 'targetMax' && Number.isFinite(Number(parts[1]))) targetMax = Number(parts[1]);
      } else {
        dataLines.push(line);
      }
    }

    if (dataLines.length < 2) throw new Error('CSV needs a header row and at least one contributor row.');
    const headers = parseCsvRow(dataLines[0]).map((h) => h.trim());
    const idx = (k) => headers.indexOf(k);
    const contributors = dataLines.slice(1).map((line, i) => {
      const cols = parseCsvRow(line);
      const get = (k) => {
        const pos = idx(k);
        return pos >= 0 ? cols[pos] : undefined;
      };
      return sanitizeContributor({
        id: get('id'),
        name: get('name'),
        nominal: get('nominal'),
        plusTol: get('plusTol'),
        minusTol: get('minusTol'),
        direction: get('direction'),
        distribution: get('distribution'),
        cp: get('cp')
      }, i);
    });

    return sanitizeAssembly({ assemblyName, targetMin, targetMax, contributors });
  }

  function slugify(str) {
    return (str || 'tolerance-bench').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tolerance-bench';
  }

  function triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function bindEvents() {
    dom.btnUndo.addEventListener('click', performUndo);
    dom.btnRedo.addEventListener('click', performRedo);

    dom.btnAddRow.addEventListener('click', () => {
      pushUndoSnapshot();
      const newItem = {
        id: nextId(),
        name: `New Feature ${state.contributors.length + 1}`,
        nominal: 10.0,
        plusTol: 0.05,
        minusTol: 0.05,
        direction: 1,
        distribution: 'normal',
        cp: 1.0
      };
      state.contributors.push(newItem);
      selectedIds = new Set([newItem.id]);
      activeId = newItem.id;
      lastAnchorId = newItem.id;
      persistState();
      renderAll();
      focusRowById(newItem.id);
      announce(`Added ${newItem.name}.`);
    });

    dom.btnLoadSample.addEventListener('click', () => {
      pushUndoSnapshot();
      state = cloneData(SAMPLE_ASSEMBLY);
      selectedIds.clear();
      activeId = state.contributors[0] ? state.contributors[0].id : null;
      lastAnchorId = activeId;
      dirtyFields.clear();
      persistState();
      renderAll();
      announce('Loaded Gearbox Shaft Endplay sample assembly.');
    });

    dom.btnExportJson.addEventListener('click', () => {
      triggerDownload(
        slugify(state.assemblyName) + '.json',
        JSON.stringify(state, null, 2) + '\n',
        'application/json;charset=utf-8'
      );
      announce('Exported JSON.');
    });

    dom.btnExportCsv.addEventListener('click', exportCsv);

    dom.btnImport.addEventListener('click', () => dom.fileImport.click());
    dom.fileImport.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        let imported;
        if (file.name.toLowerCase().endsWith('.csv') || text.trimStart().startsWith('#') || text.trimStart().startsWith('id,')) {
          imported = parseCsvAssembly(text);
        } else {
          imported = sanitizeAssembly(JSON.parse(text));
        }
        pushUndoSnapshot();
        state = imported;
        selectedIds.clear();
        activeId = state.contributors[0] ? state.contributors[0].id : null;
        lastAnchorId = activeId;
        dirtyFields.clear();
        persistState();
        showAlert('');
        renderAll();
        announce(`Imported ${file.name}.`);
      } catch (err) {
        showAlert(`Import failed: ${err && err.message ? err.message : 'Invalid file format.'}`);
      } finally {
        dom.fileImport.value = '';
      }
    });

    const commitSpecField = () => {
      const nextName = dom.assemblyName.value.trim() || 'Untitled Assembly';
      const nextMin = Number(dom.targetMin.value);
      const nextMax = Number(dom.targetMax.value);
      if (
        nextName === state.assemblyName &&
        nextMin === state.targetMin &&
        nextMax === state.targetMax
      ) {
        return;
      }
      pushUndoSnapshot();
      state.assemblyName = nextName;
      if (Number.isFinite(nextMin)) state.targetMin = nextMin;
      if (Number.isFinite(nextMax)) state.targetMax = nextMax;
      persistState();
      renderAll();
    };

    dom.assemblyName.addEventListener('change', commitSpecField);
    dom.targetMin.addEventListener('change', commitSpecField);
    dom.targetMax.addEventListener('change', commitSpecField);

    dom.selectAll.addEventListener('change', () => {
      if (dom.selectAll.checked) {
        selectedIds = new Set(state.contributors.map((c) => c.id));
      } else {
        selectedIds.clear();
      }
      dirtyFields.clear();
      const analysis = computeAnalysis(state);
      renderTable(analysis);
      renderInspector();
    });

    dom.btnMoveUp.addEventListener('click', () => {
      if (selectedIds.size !== 1) return;
      const id = [...selectedIds][0];
      const idx = state.contributors.findIndex((c) => c.id === id);
      if (idx <= 0) return;
      pushUndoSnapshot();
      const [item] = state.contributors.splice(idx, 1);
      state.contributors.splice(idx - 1, 0, item);
      persistState();
      renderAll();
      focusRowById(id);
    });

    dom.btnMoveDown.addEventListener('click', () => {
      if (selectedIds.size !== 1) return;
      const id = [...selectedIds][0];
      const idx = state.contributors.findIndex((c) => c.id === id);
      if (idx < 0 || idx >= state.contributors.length - 1) return;
      pushUndoSnapshot();
      const [item] = state.contributors.splice(idx, 1);
      state.contributors.splice(idx + 1, 0, item);
      persistState();
      renderAll();
      focusRowById(id);
    });

    dom.btnDeleteSelected.addEventListener('click', () => {
      if (!selectedIds.size) return;
      pushUndoSnapshot();
      const deletedCount = selectedIds.size;
      const firstIdx = state.contributors.findIndex((c) => selectedIds.has(c.id));
      state.contributors = state.contributors.filter((c) => !selectedIds.has(c.id));
      selectedIds.clear();
      dirtyFields.clear();
      const nextFocusItem = state.contributors[Math.min(firstIdx, state.contributors.length - 1)];
      activeId = nextFocusItem ? nextFocusItem.id : null;
      lastAnchorId = activeId;
      persistState();
      renderAll();
      if (activeId) focusRowById(activeId);
      announce(`Deleted ${deletedCount} contributor${deletedCount === 1 ? '' : 's'}.`);
    });

    for (const f of INSPECTOR_FIELDS) {
      const el = dom.inputs[f];
      const markDirty = () => {
        dirtyFields.add(f);
        delete el.dataset.mixed;
        updateDirtyIndicators();
      };
      el.addEventListener('input', markDirty);
      el.addEventListener('change', markDirty);
    }

    dom.inspectorForm.addEventListener('submit', applyInspectorChanges);
    dom.btnResetEdit.addEventListener('click', () => {
      dirtyFields.clear();
      renderInspector();
      announce('Reverted unsaved inspector edits.');
    });

    // Global keyboard shortcuts (Undo / Redo / Escape)
    document.addEventListener('keydown', (e) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const inEditable =
        e.target &&
        (e.target.tagName === 'INPUT' ||
          e.target.tagName === 'TEXTAREA' ||
          e.target.tagName === 'SELECT');

      if (mod && key === 'z' && !e.shiftKey) {
        if (inEditable && document.activeElement.type !== 'checkbox') return;
        e.preventDefault();
        performUndo();
      } else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
        if (inEditable && document.activeElement.type !== 'checkbox') return;
        e.preventDefault();
        performRedo();
      } else if (e.key === 'Escape' && !inEditable) {
        clearSelection();
      }
    });
  }

  // Expose pure calculation helper for deterministic testing
  window.__TOLERANCE_BENCH__ = {
    computeAnalysis,
    parseCsvAssembly,
    SAMPLE_ASSEMBLY
  };

  state = loadPersistedState();
  activeId = state.contributors[0] ? state.contributors[0].id : null;
  lastAnchorId = activeId;
  bindEvents();
  renderAll();
})();
