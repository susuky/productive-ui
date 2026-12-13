'use strict';

// Keep the review separate from the graph. Node identity comes from Graphviz's
// parsed names, never from a label or a position in the current layout.
function createReview({ editor, engine, format, raw, renderGraph, zoom, fit, showStatus }) {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const inspector = $('#inspector');
  const note = $('#note');
  const files = $('#files');
  const share = $('#share-dialog');
  const nodeList = $('#node-list');
  const example = editor.getValue();
  const phone = matchMedia('(max-width: 760px)');
  const compact = matchMedia('(max-width: 980px)');
  const params = new URLSearchParams(location.search);
  let selected = null;
  let notes = new Map();
  let nodes = new Map();
  let edges = [];
  let mode = params.has('presentation') ? 'diagram' : phone.matches ? 'diagram' : 'split';
  let lastDesktop = mode;
  let linkTimer;

  function view(next) {
    mode = phone.matches && next === 'split' ? 'diagram' : next;
    root.dataset.mode = mode;
    for (const button of document.querySelectorAll('#views button')) {
      button.setAttribute('aria-pressed', button.dataset.view === mode);
    }
    if (!phone.matches) lastDesktop = mode;
    if (mode !== 'diagram') editor.resize(true);
  }

  function relocateTools() {
    $(compact.matches ? '#mobile-exports' : '#desktop-exports').append($('#exports'));
  }
  relocateTools();
  compact.addEventListener('change', relocateTools);
  phone.addEventListener('change', () => view(phone.matches ? mode : lastDesktop));
  for (const button of document.querySelectorAll('#views button')) {
    button.onclick = () => {
      if (button.dataset.view === 'diagram' && (format.value !== 'svg' || raw.checked)) showDiagram();
      view(button.dataset.view);
      if (mode === 'dot') editor.focus();
    };
  }
  if (params.has('presentation')) root.classList.add('presentation');
  view(mode);
  new ResizeObserver(() => {
    if (mode !== 'diagram') editor.resize();
  }).observe($('#editor-pane'));

  const separator = $('#splitter');
  function resize(percent) {
    const width = Math.max(20, Math.min(65, percent));
    root.style.setProperty('--editor-width', width + '%');
    separator.setAttribute('aria-valuenow', Math.round(width));
  }
  separator.ondblclick = () => resize(38);
  separator.onpointerdown = event => {
    event.preventDefault();
    separator.setPointerCapture(event.pointerId);
    root.classList.add('splitter-is-dragging');
  };
  separator.onpointermove = event => {
    if (separator.hasPointerCapture(event.pointerId)) resize(event.clientX / innerWidth * 100);
  };
  separator.onlostpointercapture = () => root.classList.remove('splitter-is-dragging');
  separator.onkeydown = event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      resize(separator.getBoundingClientRect().left / innerWidth * 100 + (event.key === 'ArrowLeft' ? -3 : 3));
    }
  };
  for (const [id,command] of Object.entries({undo:'undo', redo:'redo', search:'find', settings:'showSettingsMenu'})) {
    $('#' + id).onclick = () => {editor.focus(); editor.execCommand(command);};
  }
  $('#zoom-in').onclick = () => zoom()?.zoomIn();
  $('#zoom-out').onclick = () => zoom()?.zoomOut();
  $('#fit').onclick = fit;
  function showDiagram() {
    format.value = 'svg';
    raw.checked = false;
    renderGraph();
  }
  $('#return-graph').onclick = showDiagram;
  function collapse(flag) {
    inspector.classList.toggle('collapsed', flag);
    const fold = $('#fold');
    fold.setAttribute('aria-expanded', !flag);
    fold.title = flag ? 'Expand node review' : 'Collapse node review';
    fold.setAttribute('aria-label', fold.title);
  }
  $('#fold').onclick = () => collapse(!inspector.classList.contains('collapsed'));

  function details() {
    return {selected, notes:Object.fromEntries(notes)};
  }
  function reviewData() {
    return {dot:editor.getValue(), engine:engine.value, ...details()};
  }
  // Preserve GraphvizOnline's compressed DOT parameter, so a shared URL also
  // opens the plain graph in clients which don't use the review metadata.
  function urlForReview(compressed) {
    const url = new URL(location.href);
    for (const key of ['compressed','raw','url','format']) url.searchParams.delete(key);
    const dot = editor.getValue();
    if (compressed) {
      url.searchParams.delete('presentation');
      url.searchParams.set('compressed', LZString.compressToEncodedURIComponent(dot));
      url.hash = '';
    } else {
      url.hash = encodeURIComponent(dot);
    }
    url.searchParams.set('engine',engine.value);
    url.searchParams.set('review',LZString.compressToEncodedURIComponent(JSON.stringify(details())));
    return url;
  }
  function remember(addEntry = false) {
    clearTimeout(linkTimer);
    linkTimer = null;
    const event = new Event('updateState',{cancelable:true});
    if (!GraphvizOnline.dispatchEvent(event)) return;
    const url = urlForReview(false);
    const state = {content:url.hash.slice(1),engine:engine.value,...details()};
    const changed = addEntry && history.state?.content && state.content !== history.state.content;
    if (changed) history.pushState(state,'',url);
    else history.replaceState(state,'',url);
  }
  function restore(data) {
    selected = data.selected ?? null;
    notes = new Map(Object.entries(data.notes || {}));
  }
  if (params.has('review')) {
    const data = LZString.decompressFromEncodedURIComponent(params.get('review'));
    if (data) restore(JSON.parse(data));
  }
  window.onpopstate = event => {
    if (event.state?.content === undefined) return;
    restore(event.state);
    engine.value = event.state.engine;
    editor.session.setValueAndRenderGraphImmediately(decodeURIComponent(event.state.content));
  };

  function marker(node) {
    if (!node?.element) return;
    const existing = node.element.querySelector('.note-marker');
    if (!notes.has(node.id)) { existing?.remove(); return; }
    if (existing) return;
    const box = node.bounds;
    const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
    dot.setAttribute('class','note-marker');
    dot.setAttribute('cx',box.x + box.width - 3);
    dot.setAttribute('cy',box.y + 3);
    dot.setAttribute('r','3.7');
    node.element.append(dot);
  }
  note.addEventListener('input', () => {
    if (selected === null) return;
    if (note.value) notes.set(selected,note.value);
    else notes.delete(selected);
    marker(nodes.get(selected));
    clearTimeout(linkTimer);
    $('#note-status').textContent = 'Saving…';
    linkTimer = setTimeout(() => {
      remember();
      $('#note-status').textContent = 'Saved in link';
    },120);
  });
  note.addEventListener('change', () => {
    remember();
    $('#note-status').textContent = 'Saved in link';
  });
  window.addEventListener('pagehide', () => { if (linkTimer) remember(); });

  function renderList(direction, ids) {
    const section = $('#' + direction);
    const list = section.querySelector('ul');
    section.querySelector('h2 span').textContent = ids.size;
    list.replaceChildren();
    list.scrollTop = 0;
    if (!ids.size) {
      const li = document.createElement('li');
      li.textContent = 'None';
      list.append(li);
    }
    for (const id of ids) {
      const target = nodes.get(id);
      const li = document.createElement('li');
      const button = document.createElement('button');
      const name = document.createElement('span');
      name.textContent = target.label;
      button.append(name);
      if (target.label !== id) {
        const code = document.createElement('code');
        code.textContent = id;
        button.append(code);
      }
      button.onclick = event => {
        select(id);
        if (event.detail === 0) nodeList.focus();
      };
      li.append(button);
      list.append(li);
    }
  }

  function select(id, userAction = true) {
    selected = id;
    const active = nodes.get(id);
    if (!active) return;
    if (userAction) collapse(false);
    nodeList.value = id;
    $('#node-title').textContent = active.label;
    $('#node-id').textContent = id;
    $('#node-id').hidden = active.label === id;
    note.value = notes.get(id) ?? '';
    $('#note-status').textContent = note.value ? 'Saved in link' : '';
    renderList('incoming',active.incoming);
    renderList('outgoing',active.outgoing);
    for (const node of nodes.values()) {
      node.element?.setAttribute('aria-pressed',node.id === id);
    }
    for (const edge of edges) {
      edge.element?.classList.toggle('active',edge.tail === id || edge.head === id);
    }
    if (userAction) remember();
  }
  nodeList.onchange = () => select(nodeList.value);

  function attach(element, node) {
    node.element = element;
    const label = [...element.querySelectorAll('text')].map(text => text.textContent).join(' ');
    if (label) node.label = label;
    // Extra tap area for small rounded or unfilled shapes.
    node.bounds = element.getBBox();
    if (phone.matches) {
      const box = node.bounds;
      const area = document.createElementNS('http://www.w3.org/2000/svg','rect');
      area.setAttribute('class','node-hit');
      area.setAttribute('fill','transparent');
      area.setAttribute('x',box.x - 3);
      area.setAttribute('y',box.y - 5);
      area.setAttribute('width',box.width + 6);
      area.setAttribute('height',box.height + 10);
      element.insertBefore(area, element.querySelector(':scope > :not(title)'));
    }
    element.setAttribute('role','button');
    element.setAttribute('tabindex',0);
    element.setAttribute('aria-label',node.label === node.id ? node.id : node.label + ' · ' + node.id);
    let down;
    element.addEventListener('pointerdown', event => {down = {x:event.clientX,y:event.clientY};});
    element.addEventListener('click', event => {
      if (event.target.closest('a[href],a[*|href]')) return;
      if (down && Math.hypot(down.x-event.clientX,down.y-event.clientY)>8) return;
      select(node.id);
    });
    element.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        select(node.id);
      }
    });
    marker(node);
  }

  function update(graph, svg) {
    const objects = graph.objects || [];
    const byIndex = new Map();
    nodes = new Map();
    edges = [];
    for (const item of objects.slice(graph._subgraph_cnt || 0)) {
      const id = item.name;
      byIndex.set(item._gvid,id);
      const label = item.label && item.label !== '\\N' ? item.label : id;
      nodes.set(id, {id,label,incoming:new Set(),outgoing:new Set()});
    }
    const svgEdges = new Map();
    if (svg) {
      for (const element of svg.querySelectorAll('g.node')) {
        const id = element.querySelector('title')?.textContent;
        if (nodes.has(id)) attach(element,nodes.get(id));
      }
      for (const element of svg.querySelectorAll('g.edge')) {
        const title = element.querySelector('title')?.textContent;
        if (!svgEdges.has(title)) svgEdges.set(title,[]);
        svgEdges.get(title).push(element);
      }
    }
    // Endpoints are Graphviz object indices. This handles subgraphs, ports,
    // quoted IDs, chained edges, self-links and repeated labels uniformly.
    for (const edge of graph.edges || []) {
      const tail = byIndex.get(edge.tail);
      const head = byIndex.get(edge.head);
      if (!nodes.has(tail) || !nodes.has(head)) continue;
      nodes.get(tail).outgoing.add(head);
      nodes.get(head).incoming.add(tail);
      if (!graph.directed) {
        nodes.get(head).outgoing.add(tail);
        nodes.get(tail).incoming.add(head);
      }
      const title = tail + (edge.tailport ? ':' + edge.tailport : '') +
        (graph.directed ? '->' : '--') + head + (edge.headport ? ':' + edge.headport : '');
      edges.push({tail,head,element:svgEdges.get(title)?.shift()});
    }
    $('#graph-stats').textContent = nodes.size + (nodes.size === 1 ? ' node' : ' nodes') +
      ' · ' + edges.length + (edges.length === 1 ? ' edge' : ' edges');
    $('#filename').textContent = (graph.name || 'graph') + '.dot';
    $('#zoom').hidden = !svg;
    $('#return-graph').hidden = !!svg;
    inspector.hidden = !nodes.size;
    nodeList.replaceChildren();
    let first;
    for (const node of nodes.values()) {
      const title = node.id === node.label ? node.id : node.label + ' · ' + node.id;
      nodeList.add(new Option(title,node.id));
      if (!first || first.incoming.size+first.outgoing.size < node.incoming.size+node.outgoing.size) first=node;
    }
    select(nodes.has(selected) ? selected : first?.id ?? null,false);
    remember(true);
  }

  for (const dialog of [files,share]) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (event.clientX < b.left || event.clientY < b.top || event.clientX > b.right || event.clientY > b.bottom) dialog.close();
    };
  }
  $('#more').onclick = () => {$('#file-error').hidden = true; files.showModal();};
  $('#share').onclick = () => {
    $('#shareurl').value = urlForReview(true).toString();
    $('#copy').textContent = 'Copy link';
    share.showModal();
    $('#shareurl').select();
  };
  $('#shareurl').onclick = () => $('#shareurl').select();
  $('#copy').onclick = async () => {
    const url = $('#shareurl');
    url.select();
    try {
      await navigator.clipboard.writeText(url.value);
      $('#copy').textContent = 'Copied';
    } catch {
      $('#copy').textContent = document.execCommand('copy') ? 'Copied' : 'Select link';
    }
  };
  for (const button of document.querySelectorAll('.save-review')) {
    button.onclick = () => {
      const blob = new Blob([JSON.stringify(reviewData(),null,2)],{type:'application/json'});
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'graph-review.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href),1000);
      button.closest('dialog')?.close();
      showStatus('Review downloaded',1400);
    };
  }
  function openReview(data) {
    if (typeof data?.dot !== 'string' || ![...engine.options].some(o => o.value === data.engine)) {
      throw new Error('Choose a Graphviz review JSON file or a DOT file.');
    }
    restore(data);
    engine.value = data.engine;
    format.value = 'svg';
    raw.checked = false;
    collapse(false);
    files.close();
    view(phone.matches ? 'diagram' : 'split');
    editor.session.setValueAndRenderGraphImmediately(data.dot);
    editor.gotoLine(1,0,false);
  }
  $('#open-review').onclick = $('#open').onclick = () => $('#file').click();
  $('#file').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    try {
      const text = await file.text();
      openReview(/\.json$/i.test(file.name) ? JSON.parse(text) : {dot:text,engine:'dot'});
    } catch {
      if (!files.open) files.showModal();
      $('#file-error').textContent = 'Could not open this review. Choose a review JSON or DOT file.';
      $('#file-error').hidden = false;
    }
  };
  $('#dependencies').onclick = () => openReview({dot:example,engine:'dot'});
  $('#original').onclick = () => openReview({dot:$('#original-source').content.textContent,engine:'dot'});
  $('#download').onclick = () => files.close();
  function revealOutput() { if (mode === 'dot') view('diagram'); }
  return {update, revealOutput};
}
