'use strict';

function createReview({editor, engineEl, formatEl, rawEl, renderGraph, show_status}) {
  const $ = id => document.getElementById(id);
  const by = query => Array.from(document.querySelectorAll(query));
  const root = document.documentElement;
  const mobile = matchMedia('(max-width: 850px)');
  const sample = editor.getValue();
  const original = $('original').content.textContent;
  const board = $('review');
  const iconPaths = {
    down:'M6 9l6 6 6-6', diagram:'M2 9h6v6H2zM16 2h6v6h-6zM16 16h6v6h-6zM8 12h4V5h4M12 12v7h4',
    split:'M3 4h18v16H3zM11 4v16',code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
    save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M8 21v-7h8v7',
    share:'M4 11v9h16v-9M12 15V2m-5 5 5-5 5 5',
    folder:'M2 6V4h8l2 3h9v3M2 6v14h17l3-10H5L2 20',
    external:'M13 3h8v8M21 3 10 14M9 4H4v16h16v-6',
    undo:'M9 5l-6 6 6 6M3 11h10q8 0 8 8',redo:'M15 5l6 6-6 6M21 11h-10q-8 0-8 8',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
    settings:'M4 7h5m4 0h7M4 17h9m4 0h3M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    download:'M3 15v5h18v-5M12 3v12m-5-5 5 5 5-5',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
    fit:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
    node:'M8 2h8v4H8zM2 18h7v4H2zM15 18h7v4h-7zM12 6v6M5 18v-6h14v6',
    in:'M3 5h7q3 0 3 3v11m-6-6 6 6 6-6',out:'M3 19h7q3 0 3-3V5m-6 6 6-6 6 6',
    note:'M4 3h16v13l-5 5H4zM14 21v-6h6M8 8h8M8 12h5',close:'M5 5l14 14M19 5 5 19'
  };
  for (const icon of by('[data-icon]')) {
    icon.setAttribute('aria-hidden','true');
    icon.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' + iconPaths[icon.dataset.icon] + '"/></svg>';
  }

  // Ace and the SVG remain mounted across view changes. Keep the two positions independent.
  let desktopView = 'split', phoneView = 'diagram', presentation = false;
  function setView(view, focus = true) {
    if (mobile.matches) phoneView = view; else desktopView = view;
    root.dataset.view = view;
    root.classList.toggle('editor-collapsed', view === 'diagram');
    $('editor-pane').inert = view === 'diagram';
    $('review-pane').inert = view === 'dot';
    by('[data-view]:is(button)').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    editor.resize(true);
    if (!focus) return;
    if (view !== 'diagram') editor.focus();
    else if (svg) nodes.get(selected)?.el?.focus({preventScroll:true});
  }
  by('button[data-view]').forEach(b => b.onclick = () => setView(b.dataset.view));
  mobile.onchange = () => setView(mobile.matches ? phoneView : desktopView, false);
  new ResizeObserver(() => editor.resize(true)).observe($('editor-pane'));
  editor.setOptions({fontSize:14, showPrintMargin:false, wrap:true, scrollPastEnd:0.35});
  editor.renderer.setPadding(12);
  editor.renderer.setScrollMargin(14,16,0,0);
  editor.textInput.getElement().setAttribute('aria-label','DOT source');
  editor.commands.addCommand({ name:'leaveEditor',bindKey:{win:'Esc',mac:'Esc'},exec:() => {
    if (editor.searchBox?.isFocused()) editor.searchBox.hide();
    else document.querySelector('button[data-view][aria-pressed="true"]').focus();
  }});
  const cursor = () => {
    const pos = editor.getCursorPosition();
    $('cursor').textContent = 'Ln ' + (pos.row+1) + ', Col ' + (pos.column+1);
  };
  editor.selection.on('changeCursor', cursor);
  cursor();
  ['undo','redo','find'].forEach(action => {
    $(action).onclick = () => { editor.focus(); editor.execCommand(action); };
  });
  $('settings').onclick = () => {
    editor.focus();
    ace.config.loadModule('ace/ext/settings_menu', mod => {
      mod.init(editor);
      editor.showSettingsMenu();
    });
  };
  // Keep Ace's whole settings panel, including theme, mode and keybindings.
  new MutationObserver(() => {
    const menu = $('ace_settingsmenu');
    if (!menu || menu.querySelector('.dismiss')) return;
    const close = document.createElement('button');
    close.className = 'dismiss';
    close.textContent = 'Done';
    close.onclick = () => { menu.parentElement.querySelector('.ace_closeButton').click(); editor.focus(); };
    menu.prepend(close);
  }).observe(document.body,{childList:true});

  let nodes = new Map(), edges = [], directed = true, selected = null, notes = new Map();
  let svg, pan, geometry, manual = false, camera, fittedZoom = 1, lastEngine, marker;
  let textareas = new Map(), previousText = null, previousEngine, switchingHistory = false;
  const noteTemplate = $('note').cloneNode();
  const pack = () => ({selected, notes:Object.fromEntries(notes)});
  const serialize = () => LZString.compressToEncodedURIComponent(JSON.stringify(pack()));
  const unpack = value => value ? JSON.parse(LZString.decompressFromEncodedURIComponent(value)) : {};
  function updateState() {
    const event = new Event('updateState', {cancelable:true});
    GraphvizOnline.dispatchEvent(event);
    if (event.defaultPrevented) return;
    const dot = editor.getValue(), engine = engineEl.value;
    const url = new URL(location.href);
    for (const param of ['compressed','raw','url']) url.searchParams.delete(param);
    url.searchParams.set('engine',engine);
    if (!presentation || notes.size) url.searchParams.set('review', serialize());
    url.hash = encodeURIComponent(dot);
    const push = previousText !== null && (previousText !== dot || previousEngine !== engine);
    history[push && !switchingHistory ? 'pushState' : 'replaceState'](
      {content:url.hash.slice(1),engine,...pack()},'',url.toString());
    previousText = dot;
    previousEngine = engine;
    switchingHistory = false;
  }

  function save() {
    const record = {dot:editor.getValue(), engine:engineEl.value, ...pack()};
    const file = new Blob([JSON.stringify(record, null, 2)], {type:'application/json'});
    const link = document.createElement('a');
    link.download = 'graphviz-review.json';
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),10000);
  }
  function restore(record) {
    selected = record.selected ?? null;
    notes = new Map(Object.entries(record.notes || {}));
    textareas.clear();
    manual = false;
    camera = null;
    if (record.engine) engineEl.value = record.engine;
  }
  function load(record) {
    if (typeof record.dot !== 'string' || !Array.from(engineEl.options).some(opt=>opt.value===record.engine)) {
      throw new Error('Open a Graphviz review JSON or a DOT file.');
    }
    restore(record);
    formatEl.value = 'svg';
    rawEl.checked = false;
    setView(mobile.matches?'diagram':'split',false);
    editor.session.setValueAndRenderGraphImmediately(record.dot);
    editor.moveCursorTo(0,0);
    editor.clearSelection();
  }
  $('import').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      load(/\.(dot|gv)$/i.test(file.name) ? {dot:text, engine:'dot'} : JSON.parse(text));
    } catch (err) {
      show_status('Choose a Graphviz review JSON or a DOT file.',5000);
    }
  };
  $('open').onclick = () => $('import').click();
  $('files').addEventListener('click', () => $('files').hidePopover());
  $('legacy').onclick = () => load({dot:original,engine:'dot'});
  $('example').onclick = () => load({dot:sample,engine:'dot'});
  for (const id of ['save','save-file','save-copy']) $(id).onclick = save;

  function start(params, fallbackCopy) {
    presentation = params.has('presentation') && !params.get('presentation').split(',').includes('editable');
    if (params.has('presentation')) desktopView = 'diagram';
    setView(mobile.matches ? phoneView : desktopView, false);
    if (params.has('review')) restore(unpack(params.get('review')));
    window.onpopstate = ({state}) => {
      if (!state || state.content === undefined) return;
      switchingHistory = true;
      load({...state, dot:decodeURIComponent(state.content)});
    };
    $('copy').onclick = async () => {
      const value = $('shareurl').value;
      $('shareurl').select();
      let copied = false;
      try {
        await navigator.clipboard.writeText(value);
        copied = true;
      } catch {
        copied = fallbackCopy(value);
      }
      $('copy').textContent = copied ? 'Copied' : 'Select and copy';
    };
    $('shareurl').onclick = () => $('shareurl').select();
  }
  function share() {
    $('summary').textContent = ['DOT source',engineEl.value+' layout',notes.size + (notes.size===1?' note':' notes'),selected].filter(Boolean).join(' · ');
    $('copy').textContent = 'Copy link';
    $('share-dialog').showModal();
    $('shareurl').select();
  }

  function graph(data) {
    const objects = data.objects || [];
    directed = data.directed;
    nodes = new Map(objects.slice(data._subgraph_cnt || 0).map(o => [o.name, {
      id:o.name, label:o.label && o.label !== '\\N' ? o.label : o.name, incoming:[], outgoing:[]
    }]));
    edges = [];
    for (const e of data.edges || []) {
      const from = nodes.get(objects[e.tail]?.name), to = nodes.get(objects[e.head]?.name);
      if (!from || !to) continue;
      from.outgoing.push(to);
      to.incoming.push(from);
      edges.push({from,to,svgId:e.id || 'edge'+(e._gvid+1)});
    }
    if (!nodes.has(selected)) {
      const degree = n => n.incoming.length + n.outgoing.length;
      selected = Array.from(nodes.values()).sort((a,b)=>degree(b)-degree(a))[0]?.id ?? null;
    }
    $('stats').textContent = nodes.size + (nodes.size === 1 ? ' node' : ' nodes') + '  ·  ' + edges.length + (edges.length === 1 ? ' edge' : ' edges');
    $('code-status').textContent = 'DOT';
    $('code-status').classList.remove('invalid');
    $('filename').textContent = editor.getValue() === sample ? 'dependencies.dot' : (data.name || 'graph')+'.dot';
    $('download').setAttribute('aria-label','Download '+formatEl.value.toUpperCase());
  }

  // Each ID owns its editing field. Reopening a node restores its caret, scroll and native edits.
  let noteTimer;
  window.addEventListener('pagehide',() => { if (noteTimer) updateState(); });
  function showNote() {
    const key = selected;
    if (!textareas.has(key)) {
      const field = noteTemplate.cloneNode();
      field.value = notes.get(key) || '';
      let nodeHadNote = notes.has(key);
      field.onblur = () => {
        clearTimeout(noteTimer);
        updateState();
      };
      field.oninput = () => {
        if (field.value) notes.set(key,field.value);
        else notes.delete(key);
        clearTimeout(noteTimer);
        noteTimer = setTimeout(updateState, 250);
        if (nodeHadNote !== notes.has(key)) {
          nodeHadNote = notes.has(key);
          markNotes();
        }
      };
      textareas.set(key,field);
    }
    const field = textareas.get(key);
    if ($('note') !== field) $('note').replaceWith(field);
    field.setAttribute('aria-label','Note for '+key);
  }
  function markNotes() {
    $('note-status').textContent = notes.has(selected) ? 'In review' : '';
    for (const node of nodes.values()) {
      node.el?.classList.toggle('has-note', notes.has(node.id));
      node.entry?.classList.toggle('has-note', notes.has(node.id));
    }
  }
  function nodeButton(node, asOption=false) {
    const btn = document.createElement('button');
    const label = document.createElement('span'), id = document.createElement('code');
    label.textContent = node.label;
    id.textContent = node.id;
    if (node.label !== node.id) btn.append(label);
    btn.append(id);
    btn.title = node.label + ' · ' + node.id;
    btn.dataset.id = node.id;
    if (asOption) {
      node.entry = btn;
      btn.setAttribute('aria-pressed',node.id === selected);
    }
    btn.onclick = () => {
      if (asOption) $('chooser').hidePopover();
      select(node.id);
      if (manual) reveal(node);
      $('choose').focus({preventScroll:true});
    };
    return btn;
  }
  function list(prefix, items) {
    $(prefix+'-count').textContent = items.length;
    const container = $(prefix+'-list');
    container.replaceChildren(...items.map(node=>nodeButton(node)));
    if (!items.length) container.textContent = 'None';
  }
  function select(id, persist=true) {
    if (!nodes.has(id)) return;
    selected = id;
    const active = nodes.get(id);
    if (persist) fold(false);
    $('label').textContent = active.label;
    $('identity').textContent = active.id;
    $('identity').hidden = active.label === active.id;
    $('choose').title = 'Choose node';
    $('in-title').textContent = directed ? 'Incoming' : 'Connected';
    document.querySelector('.outgoing').hidden = !directed;
    list('in',directed ? active.incoming : active.incoming.concat(active.outgoing));
    list('out',active.outgoing);
    for (const n of nodes.values()) {
      const role = n===active ? 'selected' : active.incoming.includes(n) ? 'in' : active.outgoing.includes(n) ? (directed?'out':'in') : '';
      if (n.el) {
        n.el.dataset.relation = role;
        n.el.setAttribute('aria-pressed',n===active);
      }
      n.entry?.setAttribute('aria-pressed', n===active);
    }
    for (const edge of edges) {
      if (edge.el) edge.el.dataset.relation = edge.to===active?'in':edge.from===active?(directed?'out':'in'):'';
    }
    showNote();
    markNotes();
    if (marker) editor.session.removeMarker(marker);
    const Range = ace.require('ace/range').Range;
    const lines = editor.session.doc.getAllLines();
    const row = lines.findIndex(line => {
      const text = line.trimStart();
      return [id, '"'+id+'"'].some(token => text.startsWith(token) && /^[\s[;:\-]/.test(text.slice(token.length)));
    });
    if (row >= 0) marker = editor.session.addMarker(new Range(row,0,row,1),'selected-source','fullLine',false);
    if (persist) updateState();
  }
  function fold(collapsed) {
    $('inspector').classList.toggle('folded',collapsed);
    $('fold').setAttribute('aria-expanded',!collapsed);
    $('fold').title = (collapsed?'Expand':'Collapse')+' review';
    $('fold').setAttribute('aria-label',$('fold').title);
  }
  $('fold').onclick = () => fold(!$('inspector').classList.contains('folded'));
  $('chooser').addEventListener('beforetoggle', e => {
    if (e.newState !== 'open') return;
    const r = $('choose').getBoundingClientRect();
    $('chooser').style.left = Math.min(r.left,innerWidth - Math.min(innerWidth-16,330)-8)+'px';
    $('chooser').style.bottom = (innerHeight-r.top+4)+'px';
    $('chooser').style.maxHeight = Math.max(55,r.top-16)+'px';
  });

  // The exported SVG was serialized before these review-only marks were added.
  const ns = 'http://www.w3.org/2000/svg';
  function decorate(node, repeated) {
    const el = node.el;
    const box = el.getBBox();
    el.dataset.id = node.id;
    el.setAttribute('role','button');
    el.setAttribute('tabindex','0');
    el.setAttribute('aria-label',node.label === node.id ? node.id : node.label+' · '+node.id);
    const activate = () => select(node.id);
    el.addEventListener('click', e => {e.preventDefault();activate();});
    el.addEventListener('keydown',e => {
      if (['Enter',' '].includes(e.key)) { e.preventDefault();activate(); }
    });
    el.addEventListener('focus', () => {if (el.matches(':focus-visible')) reveal(node);});
    const label = el.querySelector('text');
    if (repeated && label && el.querySelectorAll('text').length===1 && box.height>=30 && box.width>=40) {
      const id = document.createElementNS(ns,'text');
      id.classList.add('node-key');
      const prefix = node.label.toLowerCase()+'_';
      id.textContent = node.id.startsWith(prefix) && mobile.matches ? node.id.slice(prefix.length) : node.id;
      id.setAttribute('x',box.x+box.width/2);
      id.setAttribute('y',box.y+box.height/2+11);
      id.setAttribute('font-size',12);
      if (id.textContent.length > 6) {
        id.setAttribute('textLength', box.width-7);
        id.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
      id.setAttribute('text-anchor','middle');
      label.setAttribute('dy',-6);
      el.append(id);
    }
    // Keep labels inside the original Graphviz shape as the surrounding UI changes size.
    for (const text of el.querySelectorAll('text')) {
      if (text.hasAttribute('transform')) continue;
      const originalBox = text.getBBox();
      const cx = originalBox.x + originalBox.width/2;
      const cy = originalBox.y + originalBox.height/2;
      const observer = new ResizeObserver(() => {
        const current = text.getBBox();
        const scale = Math.min(1, originalBox.width/current.width, originalBox.height/current.height);
        if (Number.isFinite(scale)) text.setAttribute('transform','translate('+cx+' '+cy+') scale('+scale+') translate('+(-current.x-current.width/2)+' '+(-current.y-current.height/2)+')');
      });
      observer.observe(text);
      labels.push(observer);
    }
    const badge = document.createElementNS(ns,'circle');
    badge.setAttribute('cx',box.x+box.width-4);
    badge.setAttribute('cy',box.y+3);
    badge.setAttribute('r',3.1);
    badge.classList.add('note-dot');
    el.append(badge);
  }
  function fit() {
    if (!pan) return;
    manual = false;
    pan.resize().fit().center();
    fittedZoom = pan.getZoom();
  }
  function reveal(n) {
    if (!n.el || !pan) return;
    const r=n.el.getBoundingClientRect(), frame=board.getBoundingClientRect();
    if (r.left < frame.left || r.right > frame.right || r.top < frame.top || r.bottom > frame.bottom) {
      pan.panBy({x:frame.left+(frame.width-r.width)/2-r.left, y:frame.top+(frame.height-r.height)/2-r.top});
      manual=true;
    }
  }
  function attach(result, instance) {
    svg=result; pan=instance;
    geometry=board.getBoundingClientRect();
    fittedZoom=pan.getZoom();
    if (camera && lastEngine===engineEl.value && manual) {
      pan.zoom(camera.zoom).pan(camera.position);
    } else manual=false;
    lastEngine=engineEl.value;
    const shapes=svg.querySelectorAll('g.node');
    const names=new Map();
    for (const el of shapes) {
      const n=nodes.get(el.querySelector('title')?.textContent);
      if (!n) continue;
      n.el=el;
      n.label=Array.from(el.querySelectorAll('text'),t=>t.textContent).join(' ') || n.label;
      names.set(n.label,(names.get(n.label)||0)+1);
    }
    if (presentation) return;
    for (const n of nodes.values()) if (n.el) decorate(n,names.get(n.label)>1);
    const edgeIds = new Map(edges.map(e=>[e.svgId,e]));
    for (const el of svg.querySelectorAll('g.edge')) {
      const edge=edgeIds.get(el.id);
      if (edge) edge.el=el;
    }
    let down;
    svg.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
    svg.addEventListener('pointermove',e=>{
      if (e.buttons && down && Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>4) manual=true;
    });
    svg.addEventListener('wheel',()=>{manual=true;},{passive:true});
    svg.addEventListener('dblclick',()=>{manual=true;});
    $('chooser').replaceChildren(...Array.from(nodes.values(), n=>nodeButton(n,true)));
    select(selected,false);
  }
  const labels = [];
  function detach() {
    labels.splice(0).forEach(observer=>observer.disconnect());
    if (!pan) return;
    if (Math.abs(pan.getZoom()-fittedZoom)>0.001) manual=true;
    camera={zoom:pan.getZoom(),position:pan.getPan()};
    pan.destroy();
    pan=null;
    svg=null;
  }
  new ResizeObserver(()=>{
    if (!pan) return;
    const rect=board.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (manual) pan.resize().panBy({x:(rect.width-geometry.width)/2,y:(rect.height-geometry.height)/2});
    else fit();
    geometry=rect;
  }).observe(board);
  $('fit').onclick=fit;
  $('plus').onclick=()=>{manual=true;pan.zoomIn();};
  $('minus').onclick=()=>{manual=true;pan.zoomOut();};
  function preview(isDiagram) {
    $('inspector').hidden = !isDiagram || !nodes.size || presentation;
    $('canvas-controls').hidden = !isDiagram || presentation;
    $('return').hidden = isDiagram || presentation;
    $('board').classList.toggle('output',!isDiagram);
    $('board').classList.remove('failed');
  }
  $('return').onclick = ()=>{
    formatEl.value='svg';
    rawEl.checked=false;
    renderGraph();
    formatEl.focus();
  };
  function error(message) {
    $('code-status').textContent = message;
    $('code-status').classList.add('invalid');
    $('board').classList.add('failed');
    $('inspector').hidden=true;
    $('canvas-controls').hidden=true;
    $('return').hidden=true;
  }
  return {start,graph,preview,attach,detach,serialize,share,error,updateState};
}
