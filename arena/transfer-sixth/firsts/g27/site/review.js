'use strict';
function createReview({editor,reviewElement,engineEl,formatEl,rawEl,updateState,renderGraph,show_status}) {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const mobile = matchMedia('(max-width:850px)');
  const select = $('nodes'), pane = $('inspect'), note = $('note');
  const examples = {
    dependencies: $('dependency-dot').content.textContent,
    original: $('original-dot').content.textContent
  };
  const labelOf = node => node.name === node.label ? node.name : node.label + ' · ' + node.name;
  const snapshot = () => ({selected:active, notes:Object.fromEntries(notes)});
  const pack = () => LZString.compressToEncodedURIComponent(JSON.stringify(snapshot()));
  let notes = new Map(), graph = new Map(), active = null, preferred = null;
  let lastView = 'split', svg, controller, rect, zoom, lastState;
  let timer, attached = new Map(), directed = true, selectedNote = null;
  const positions = new Map();

  function restore(encoded) {
    const state = encoded ? JSON.parse(LZString.decompressFromEncodedURIComponent(encoded)) : {};
    notes = new Map(Object.entries(state.notes || {}));
    preferred = state.selected ?? null;
    selectedNote = null;
    positions.clear();
  }
  function writeURL(url,state) {
    if (lastState && lastState.content !== state.content && lastState.content === history.state?.content)
      history.pushState(state,'',url);
    else history.replaceState(state,'',url);
    lastState = state;
    if (notes.has(active)) $('save-state').textContent = 'Saved in link';
  }
  function flush() {
    clearTimeout(timer);
    timer = null;
    updateState();
  }
  function share(url) {
    $('shareurl').value = url;
    $('shared').textContent = (graph.has(active) ? labelOf(graph.get(active)) + ' · ' : '') +
      engineEl.value + ' · ' + notes.size + (notes.size === 1 ? ' note' : ' notes');
    $('copied').textContent = '';
    $('sharebox').showModal();
    $('shareurl').focus();
    $('shareurl').select();
  }
  $('copy').onclick = async () => {
    const field = $('shareurl');
    field.select();
    try {
      await navigator.clipboard.writeText(field.value);
      $('copied').textContent = 'Link copied';
    } catch {
      $('copied').textContent = document.execCommand('copy') ? 'Link copied' : 'Select the link and copy it.';
    }
  };
  $('shareurl').onclick = event => event.target.select();
  function save() {
    $('files').hidePopover();
    const bundle = {dot:editor.getValue(),engine:engineEl.value,...snapshot()};
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'}));
    link.download = 'graphviz-review.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),3000);
  }
  $('save').onclick = $('save-as').onclick = save;
  $('open').onclick = $('import').onclick = () => {
    $('files').hidePopover();
    $('file').click();
  };
  function openReview(data) {
    $('files').hidePopover();
    clearTimeout(timer);
    selectedNote = null;
    preferred = data.selected ?? null;
    notes = new Map(Object.entries(data.notes || {}));
    positions.clear();
    zoom = null;
    active = null;
    engineEl.value = data.engine;
    formatEl.value = 'svg';
    rawEl.checked = false;
    fold(false);
    editor.session.setValue(data.dot);
    setView(mobile.matches ? 'diagram' : 'split');
    renderGraph();
  }
  $('file').onchange = async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (typeof data.dot !== 'string' || ![...engineEl.options].some(o => o.value === data.engine)
        || !data.notes || !Object.values(data.notes).every(text => typeof text === 'string')) throw Error();
      openReview(data);
    } catch {
      show_status('Choose a Graphviz review JSON file.',4000);
    }
  };
  $('deps').onclick = () => openReview({dot:examples.dependencies,engine:'dot',selected:'records'});
  $('original').onclick = () => openReview({dot:examples.original,engine:'dot',selected:'start'});

  function setView(view,focus) {
    if (view === 'split' && mobile.matches) view = 'diagram';
    root.classList.toggle('editor-collapsed',view === 'diagram');
    root.classList.toggle('dot-only',view === 'dot');
    for (const button of document.querySelectorAll('[data-view]'))
      button.setAttribute('aria-pressed',String(view === button.dataset.view));
    editor.resize(true);
    if (focus && view === 'dot') editor.focus();
    if (view === 'diagram') editor.blur();
    resize();
  }
  for (const button of document.querySelectorAll('[data-view]')) {
    button.onclick = () => {lastView = button.dataset.view; setView(lastView,true);};
  }
  mobile.addEventListener('change', () => setView(lastView));
  $('undo').onclick = () => { editor.undo(); editor.focus(); };
  $('redo').onclick = () => { editor.redo(); editor.focus(); };
  $('find').onclick = () => {editor.focus(); editor.execCommand('find');};
  $('settings').onclick = () => {editor.focus(); editor.execCommand('showSettingsMenu');};
  document.querySelector('#editor .ace_text-input').setAttribute('aria-label','DOT source');
  function init(params) {
    restore(params.get('review'));
    if (params.has('presentation')) lastView = 'diagram';
    setView(lastView);
  }

  function fold(compact) {
    pane.classList.toggle('compact',compact);
    $('fold').setAttribute('aria-expanded',String(!compact));
    $('fold').setAttribute('aria-label',compact ? 'Expand review' : 'Collapse review');
    requestAnimationFrame(resize);
  }
  $('fold').onclick = () => fold(!pane.classList.contains('compact'));
  function prepare(meta) {
    $('syntax').hidden = true;
    directed = meta.directed;
    graph = new Map();
    const ids = new Map();
    const nodes = (meta.objects || []).slice(meta._subgraph_cnt || 0);
    for (const n of nodes) {
      const label = n.label && n.label !== '\\N' ? n.label.replace(/\\N/g,() => n.name) : n.name;
      const item = {name:n.name, label, incoming:new Set(), outgoing:new Set()};
      ids.set(n._gvid,item);
      graph.set(n.name,item);
    }
    for (const e of meta.edges || []) {
      const from = ids.get(e.tail), to = ids.get(e.head);
      if (!from || !to) continue;
      from.outgoing.add(to.name);
      to.incoming.add(from.name);
      if (!directed) {
        from.incoming.add(to.name);
        to.outgoing.add(from.name);
      }
    }
    const content = editor.getValue();
    $('document-name').textContent = content === examples.dependencies ? 'dependencies.dot' :
      content === examples.original ? 'original.dot' : (meta.name || 'graph') + '.dot';
    if (preferred === null && content === examples.dependencies) preferred = 'records';
    active = graph.has(preferred) ? preferred : graph.has(active) ? active : nodes[0]?.name ?? null;
    if (preferred === null) preferred = active;
    pane.hidden = !graph.size || formatEl.value !== 'svg' || rawEl.checked;
    $('zoom').hidden = pane.hidden;
    if (pane.hidden) return;
    select.replaceChildren(...[...graph.values()].map(node => new Option(labelOf(node),node.name)));
    inspect();
  }


  function adjacent(kind,node) {
    const section = $(kind), body = section.querySelector('div');
    section.querySelector('h3 span').textContent = node[kind].size;
    body.replaceChildren();
    if (!node[kind].size) {
      const empty = document.createElement('small');
      empty.textContent = 'None';
      body.append(empty);
    }
    for (const id of node[kind]) {
      const other = graph.get(id);
      const button = document.createElement('button');
      button.textContent = other.label;
      if (other.label !== id) {
        const code = document.createElement('code');
        code.textContent = id;
        button.append(code);
      }
      button.onclick = () => {
        choose(id);
        select.focus({preventScroll:true});
        reveal(id);
      };
      body.append(button);
    }
  }
  function inspect() {
    const node = graph.get(active);
    if (!node) return;
    select.value = active;
    $('name').textContent = node.label;
    $('key').textContent = active;
    $('key').hidden = active === node.label;
    adjacent('incoming',node);
    adjacent('outgoing',node);
    $('save-state').textContent = notes.has(active) ? 'Saved in link' : '';
    if (selectedNote !== active) {
      note.value = notes.get(active) ?? '';
      const [start,end,scroll] = positions.get(active) || [note.value.length,note.value.length,0];
      note.setSelectionRange(start,end);
      note.scrollTop = scroll;
      selectedNote = active;
    }
    markNotes();
    highlight();
  }
  function choose(id) {
    if (!graph.has(id)) return;
    if (id !== active) {
      positions.set(active,[note.selectionStart,note.selectionEnd,note.scrollTop]);
      active = preferred = id;
      inspect();
    }
    fold(false);
    pane.scrollTop = 0;
    flush();
  }
  function reveal(id) {
    const el = attached.get(id);
    if (!el || !controller) return;
    const box = el.getBoundingClientRect(), visible = svg.getBoundingClientRect();
    if (box.left < visible.left || box.right > visible.right || box.top < visible.top || box.bottom > visible.bottom)
      controller.panBy({x:visible.x + visible.width/2 - box.x - box.width/2, y:visible.y + visible.height/2 - box.y - box.height/2});
  }
  select.onchange = () => {choose(select.value); reveal(active);};
  note.addEventListener('input',() => {
    if (note.value === '') notes.delete(active);
    else notes.set(active,note.value);
    $('save-state').textContent = note.value ? 'Saving…' : '';
    markNotes();
    clearTimeout(timer);
    timer = setTimeout(flush,150);
  });
  note.addEventListener('blur',flush);
  window.addEventListener('pagehide',() => {if (timer) flush();});
  function markNotes() {
    $('count').textContent = notes.size + (notes.size === 1 ? ' note' : ' notes');
    for (const [id,el] of attached) {
      const marker = el.querySelector('.marker');
      if (marker) marker.style.display = notes.has(id) ? '' : 'none';
    }
  }
  function highlight() {
    const node = graph.get(active);
    if (!node || !svg) return;
    for (const [id,el] of attached) {
      el.classList.toggle('current',id === active);
      el.classList.toggle('upstream',id !== active && node.incoming.has(id));
      el.classList.toggle('downstream',id !== active && node.outgoing.has(id));
      el.setAttribute('aria-pressed',String(id === active));
    }
    for (const edge of svg.querySelectorAll('g.edge')) {
      const title = edge.querySelector('title')?.textContent;
      const incoming = title?.endsWith('->'+active), outgoing = title?.startsWith(active+'->');
      edge.classList.toggle('upstream',!!incoming);
      edge.classList.toggle('downstream',!!outgoing);
      edge.classList.toggle('quiet',directed && !incoming && !outgoing);
    }
  }
  function decorate(result) {
    svg = result;
    const paper = svg.querySelector('g.graph>polygon');
    reviewElement.classList.add('paper');
    reviewElement.style.setProperty('--canvas-bg',paper?.getAttribute('fill') || 'white');
    if (paper) paper.setAttribute('fill','transparent');
    const counts = new Map();
    for (const n of graph.values()) counts.set(n.label,(counts.get(n.label)||0)+1);
    const ns = 'http://www.w3.org/2000/svg';
    for (const el of svg.querySelectorAll('g.node')) {
      const id = el.querySelector('title')?.textContent;
      const n = graph.get(id);
      if (!n) continue;
      attached.set(id,el);
      el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
      el.setAttribute('aria-label',labelOf(n));
      const box = el.getBBox(), text = el.querySelectorAll('text');
      // These screen annotations stay out of Graphviz's native output.
      if (counts.get(n.label) > 1 && text.length === 1 && box.height >= 32 && id.length <= box.width / 4.35) {
        text[0].setAttribute('dy','-5');
        const sub = document.createElementNS(ns,'text');
        sub.setAttribute('x',box.x + box.width/2);
        sub.setAttribute('y',box.y + box.height/2 + 10);
        sub.setAttribute('text-anchor','middle');
        sub.setAttribute('class','subid');
        sub.textContent = id;
        el.append(sub);
      }
      const marker = document.createElementNS(ns,'circle');
      marker.setAttribute('class','marker');
      marker.setAttribute('cx',box.x+box.width-3);
      marker.setAttribute('cy',box.y+3);
      marker.setAttribute('r','3');
      marker.setAttribute('fill','#f7ae27');
      marker.setAttribute('stroke','white');
      marker.setAttribute('stroke-width','1');
      el.append(marker);
      let drag;
      el.addEventListener('pointerdown',e => {drag = {x:e.clientX,y:e.clientY};});
      el.addEventListener('click',e => {
        e.preventDefault();
        if (!drag || Math.hypot(e.clientX-drag.x,e.clientY-drag.y) < 8) choose(id);
        drag = null;
      });
      el.addEventListener('keydown',e => {
        if (e.key === 'Enter' || e.key === ' ') {e.preventDefault(); choose(id);}
      });
      el.addEventListener('focus',() => {if (el.matches(':focus-visible')) reveal(id);});
    }
    markNotes();
    highlight();
  }
  function fit() {
    if (!controller) return;
    controller.resize().fit().center();
    rect = svg.getBoundingClientRect();
    zoom = null;
  }
  function resize() {
    if (!svg || !controller || !rect) return;
    const next = svg.getBoundingClientRect();
    if (!next.width || !next.height || (next.width === rect.width && next.height === rect.height)) return;
    if (!zoom) fit();
    else {
      controller.resize().panBy({x:(next.width-rect.width)/2,y:(next.height-rect.height)/2});
      rect = next;
    }
  }
  function detach() {
    if (controller) {
      if (zoom) zoom = {ratio:controller.getZoom(),pan:controller.getPan(),engine:zoom.engine};
      controller.destroy();
    }
    controller = svg = null;
    attached.clear();
    reviewElement.classList.remove('paper');
  }
  function attach(result,instance) {
    controller = instance;
    rect = svg.getBoundingClientRect();
    if (zoom?.ratio && zoom.engine === engineEl.value) controller.zoom(zoom.ratio).pan(zoom.pan);
    else zoom = null;
    const manual = () => {zoom = {engine:engineEl.value};};
    svg.addEventListener('wheel',manual);
    svg.addEventListener('pointermove',e => {if (e.buttons) manual();});
    svg.addEventListener('dblclick',manual);
    $('zoom-in').onclick = () => {manual(); controller.zoomIn();};
    $('zoom-out').onclick = () => {manual(); controller.zoomOut();};
    $('fit').onclick = fit;
    requestAnimationFrame(resize);
  }
  function error(e) {
    $('syntax').hidden = false;
    $('syntax').textContent = e.message || 'Check the DOT source.';
    $('zoom').hidden = true;
    pane.hidden = true;
  }
  return {init,restore,encode:pack,share,writeURL,prepare,decorate,detach,attach,resize,error};
}
