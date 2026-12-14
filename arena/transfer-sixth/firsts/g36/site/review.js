'use strict';

function createGraphReview({editor, engineEl, formatEl, rawEl, renderGraph, copyToClipboard, updateState, resizeSVG}) {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const phone = matchMedia('(max-width: 760px)');
  const example = editor.getValue();
  const picker = $('pick'), note = $('note'), pane = $('inspector');
  let selected = null, notes = new Map(), nodes = new Map();
  let graphSVG = null, zoom = null, view = 'split', invalid = false;
  const metadata = () => ({selected, notes:Object.fromEntries(notes)});

  function readMetadata(params) {
    const encoded = params.get('review');
    const data = encoded ? JSON.parse(LZString.decompressFromEncodedURIComponent(encoded)) : {};
    notes = new Map(Object.entries(data?.notes || {}));
    selected = data?.selected ?? null;
  }

  function setView(next) {
    if (phone.matches && next === 'split') next = 'diagram';
    view = next;
    root.classList.toggle('editor-collapsed', view === 'diagram');
    root.classList.toggle('dot-only', view === 'dot');
    $('editor-pane').inert = view === 'diagram';
    $('review-pane').inert = view === 'dot';
    for (const [button, name] of [['toggle-btn','diagram'],['both','split'],['source','dot']]) {
      $(button).setAttribute('aria-pressed', view === name);
    }
    requestAnimationFrame(() => resizeSVG());
  }

  function diagram() {
    if (rawEl.checked || formatEl.value !== 'svg') {
      rawEl.checked = false;
      formatEl.value = 'svg';
      renderGraph();
    }
    setView('diagram');
  }
  $('toggle-btn').onclick = diagram;
  $('source').onclick = () => {
    setView('dot');
    if (!phone.matches) editor.focus();
  };
  $('both').onclick = () => setView('split');
  $('return').onclick = () => {
    rawEl.checked = false;
    formatEl.value = 'svg';
    renderGraph();
  };
  phone.onchange = () => setView(view);
  for (const [button, command] of [['undo','undo'],['find','find'],['preferences','showSettingsMenu']]) {
    $(button).onclick = () => {editor.focus();editor.execCommand(command)};
  }
  // Keep the native Ace commands available when focus has just returned
  // from the search box or the desktop view switch.
  $('editor-pane').addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
    const command = event.key === ',' ? 'showSettingsMenu' : event.key === 'f' ? 'find' : null;
    if (!command) return;
    event.preventDefault();
    event.stopPropagation();
    editor.execCommand(command);
  }, true);
  editor.commands.addCommand({
    name:'leaveEditor', bindKey:{win:'Alt-Esc',mac:'Alt-Esc'},
    exec:() => $('source').focus(), readOnly:true
  });
  $('splitter').onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const width = $('editor-pane').clientWidth / innerWidth * 100 + (event.key === 'ArrowRight' ? 3 : -3);
    root.style.setProperty('--editor-width', Math.max(10,Math.min(width,90))+'%');
  };
  $('zoom-in').onclick = () => zoom?.zoomIn();
  $('zoom-out').onclick = () => zoom?.zoomOut();
  $('zoom-fit').onclick = () => {
    zoom?.resize().fit().center();
    $('review').classList.remove('moved');
  };
  function expand(open) {
    $('details').hidden = !open;
    $('collapse').setAttribute('aria-expanded', open);
    $('collapse').title = open ? 'Collapse review' : 'Expand review';
    $('collapse').setAttribute('aria-label', $('collapse').title);
  }
  $('collapse').onclick = () => expand($('details').hidden);
  const title = node => node.label === node.id ? node.id : node.label + ' · ' + node.id;
  function optionText(node) {
    return title(node) + (notes.has(node.id) ? '  •' : '');
  }
  function list(id, links) {
    const el = $(id);
    el.replaceChildren();
    $(id === 'incoming' ? 'incount' : 'outcount').textContent = links.size;
    if (!links.size) {
      const empty = document.createElement('span');
      empty.textContent = 'None';
      el.append(empty);
    }
    for (const key of links) {
      const neighbor = nodes.get(key);
      const button = document.createElement('button');
      button.setAttribute('aria-label', title(neighbor));
      button.title = title(neighbor);
      button.textContent = neighbor.label;
      if (neighbor.id !== neighbor.label) {
        const code = document.createElement('code');
        code.textContent = neighbor.id;
        button.append(code);
      }
      button.onclick = () => select(key, true);
      el.append(button);
    }
  }
  function markNotes() {
    const count = Array.from(nodes.keys()).filter(key => notes.has(key)).length;
    $('note-count').textContent = count ? count + (count === 1 ? ' note' : ' notes') : '';
    $('saved').textContent = note.value ? 'Saved in link' : '';
    if (nodes.has(selected)) nodes.get(selected).option.text = optionText(nodes.get(selected));
  }
  function showSelection() {
    const node = nodes.get(selected);
    picker.disabled = invalid || !nodes.size;
    picker.value = node ? node.id : '';
    note.disabled = !node || invalid;
    const value = node ? notes.get(selected) || '' : '';
    if (note.value !== value) note.value = value;
    note.placeholder = node ? 'Write a note for ' + node.id + '…' : 'Select a node to write a note';
    list('incoming', node?.incoming || new Set());
    list('outgoing', node?.outgoing || new Set());
    markNotes();
    for (const current of nodes.values()) {
      if (!current.svg) continue;
      current.svg.classList.toggle('chosen', current === node);
      current.svg.setAttribute('aria-pressed', current === node);
      current.svg.classList.toggle('adjacent', !!node && (node.incoming.has(current.id) || node.outgoing.has(current.id)));
    }
    if (graphSVG) {
      for (const edge of graphSVG.querySelectorAll('g.edge')) {
        const id = edge.querySelector('title')?.textContent;
        edge.classList.toggle('connected', !!node?.titles.has(id));
      }
    }
  }
  function select(key, persist) {
    if (invalid || !nodes.has(key)) return;
    selected = key;
    if (persist) expand(true);
    showSelection();
    if (persist) updateState(true);
  }
  picker.onchange = () => select(picker.value, true);
  note.oninput = () => {
    if (!nodes.has(selected)) return;
    if (note.value === '') notes.delete(selected);
    else notes.set(selected, note.value);
    updateState(true);
    markNotes();
  };

  // Identity and topology come from Graphviz itself. The displayed text may
  // be shared by many nodes, and ports or quoted IDs can contain arrows.
  function rendered(graph, panZoom) {
    invalid = false;
    pane.inert = false;
    zoom = panZoom;
    graphSVG = zoom ? $('review').querySelector('svg') : null;
    $('zoom').hidden = !zoom;
    $('return').hidden = !!zoom;
    $('ext').textContent = formatEl.value.toUpperCase();
    $('canvas').classList.toggle('output', !zoom);
    $('canvas').style.backgroundColor = '';
    if (zoom && graph.bgcolor) $('canvas').style.backgroundColor = graph.bgcolor;
    const objects = graph.objects || [];
    const byIndex = new Map();
    nodes = new Map();
    for (const item of objects) {
      if (item._gvid < (graph._subgraph_cnt || 0)) continue;
      const id = item.name;
      const label = item.label && item.label !== '\\N' ? item.label : id;
      const node = {id,label,incoming:new Set(),outgoing:new Set(),titles:new Set()};
      nodes.set(id,node);
      byIndex.set(item._gvid,node);
    }
    for (const edge of graph.edges || []) {
      const tail = byIndex.get(edge.tail), head = byIndex.get(edge.head);
      if (!tail || !head) continue;
      tail.outgoing.add(head.id);
      head.incoming.add(tail.id);
      if (!graph.directed) {
        head.outgoing.add(tail.id);
        tail.incoming.add(head.id);
      }
      const edgeTitle = tail.id + (graph.directed ? '->' : '--') + head.id;
      tail.titles.add(edgeTitle);
      head.titles.add(edgeTitle);
    }
    if (graphSVG) {
      let down;
      graphSVG.addEventListener('pointerdown',e => {down = [e.clientX,e.clientY]});
      graphSVG.addEventListener('pointermove',e => {
        if (down && Math.hypot(e.clientX-down[0], e.clientY-down[1]) > 6) {
          down = null;
          $('review').classList.add('moved');
        }
      });
      graphSVG.addEventListener('pointercancel',()=>{down=null});
      for (const g of graphSVG.querySelectorAll('g.node')) {
        const id = g.querySelector('title')?.textContent;
        const node = nodes.get(id);
        if (!node) continue;
        node.svg = g;
        // Patchwork sizes tiles by weight, independent of the label width.
        // Fit a single label in its tile only in the interactive preview.
        if (engineEl.value === 'patchwork' && g.querySelectorAll('text').length === 1) {
          const tile = g.querySelector('polygon')?.getBBox();
          const text = g.querySelector('text');
          const size = text.getBBox();
          if (tile && size.width > tile.width - 3 && tile.width > 3) {
            const factor = (tile.width - 3) / size.width;
            text.setAttribute('font-size', parseFloat(text.getAttribute('font-size')) * factor);
            const resized = text.getBBox();
            const offset = tile.y + tile.height / 2 - resized.y - resized.height / 2;
            text.setAttribute('y', parseFloat(text.getAttribute('y')) + offset);
          }
        }
        const label = Array.from(g.querySelectorAll('text'),t => t.textContent).join(' ');
        if (label) node.label = label;
        g.dataset.nodeId = id;
        g.setAttribute('role','button');
        g.setAttribute('tabindex','0');
        g.setAttribute('aria-label', title(node));
        g.addEventListener('click',event => {
          if (event.detail && !down) return;
          select(id,true);
        });
        g.addEventListener('keydown',event=>{
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            select(id,true);
          }
        });
      }
    }
    if (selected === null && nodes.size) {
      let max = -1;
      for (const node of nodes.values()) {
        const n = node.incoming.size + node.outgoing.size;
        if (n > max) {selected = node.id;max = n}
      }
    }
    picker.replaceChildren();
    if (!nodes.has(selected)) {
      const placeholder = new Option(nodes.size ? 'Select a node' : 'No nodes', '');
      placeholder.disabled = true;
      picker.add(placeholder);
    }
    for (const node of nodes.values()) {
      node.option = new Option(optionText(node),node.id);
      picker.add(node.option);
    }
    showSelection();
  }

  function saveFile() {
    const data = {graph:editor.getValue(),engine:engineEl.value,...metadata()};
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'graph-review.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('files').hidePopover();
  }
  function load(data) {
    if (typeof data?.graph !== 'string' || !Array.from(engineEl.options).some(o => o.value === data.engine)) {
      throw Error('Choose a saved graph review or a DOT file.');
    }
    notes = new Map(Object.entries(data.notes || {}));
    selected = data.selected ?? null;
    engineEl.value = data.engine;
    formatEl.value = 'svg';
    rawEl.checked = false;
    $('files').hidePopover();
    expand(true);
    setView(phone.matches ? 'diagram' : 'split');
    editor.session.setValueAndRenderGraphImmediately(data.graph);
  }
  $('original').onclick = () => load({graph:$('sample').content.textContent,engine:'dot'});
  $('dependencies').onclick = () => load({graph:example,engine:'dot'});
  $('open-file').onclick = () => {
    $('files').hidePopover();
    $('upload').click();
  };
  $('upload').onchange = async () => {
    const file = $('upload').files[0];
    if (!file) return;
    try {
      const text = await file.text();
      load(/\.json$/i.test(file.name) ? JSON.parse(text) : {graph:text,engine:'dot'});
    } catch(e) {alert('Could not open review. ' + e.message)}
    $('upload').value = '';
  };
  $('save-file').onclick = $('save-review').onclick = saveFile;
  $('dismiss').onclick = () => $('sharing').close();
  $('shareurl').onclick = () => $('shareurl').select();
  $('copy').onclick = async () => {
    const value = $('shareurl').value;
    let ok = false;
    try {await navigator.clipboard.writeText(value);ok = true}
    catch { $('shareurl').select();ok = document.execCommand('copy') }
    if (ok) {
      $('copy').lastChild.textContent = ' Copied';
      setTimeout(() => $('copy').lastChild.textContent = ' Copy',1700);
    }
  };
  function showOutput() {
    if (view === 'dot') setView(phone.matches ? 'diagram' : 'split');
  }
  formatEl.addEventListener('change', () => {rawEl.checked = false;showOutput()});
  rawEl.addEventListener('change', showOutput);
  $('download').addEventListener('click', () => $('exports').hidePopover());
  function start(params) {
    readMetadata(params);
    editor.setOptions({fontSize:15,showPrintMargin:false,wrap:true});
    editor.renderer.setPadding(12);
    editor.renderer.setScrollMargin(14,14,0,0);
    setView(phone.matches || params.has('presentation') ? 'diagram' : 'split');
  }
  function failed() {
    invalid = true;
    pane.inert = true;
    $('zoom').hidden = true;
  }
  return {metadata,readMetadata,start,rendered,failed};
}
