'use strict';

(function adjustGithubRepositoryUrl(a) {
  if (!(a && location.host.match('^([^.]+)\.github\.io$'))) { return; }
  const ghuser = RegExp.$1;
  const url = new URL(a.href);
  const pathSplit = url.pathname.split('/');
  pathSplit[1] = ghuser;
  url.pathname = pathSplit.join('/');
  a.href = url.href;
})(document.querySelector('#github-link'));

(function (document) {
  const GraphvizOnline = globalThis.GraphvizOnline ?? (globalThis.GraphvizOnline = new EventTarget());

  const editorPaneElement = document.getElementById('editor-pane');
  const reviewElement = document.getElementById('review');
  const toggleBtn = document.getElementById('toggle-btn');
  const splitter = document.getElementById('splitter');

  // Splitter drag and double-click functionality

  splitter.addEventListener('dblclick', (e) => {
    document.documentElement.style.setProperty('--editor-width', `calc(50% - var(--splitter-width))`);
  });
  splitter.addEventListener('mousedown', (e) => {
    document.documentElement.classList.add('splitter-is-dragging');
    // overlay to prevent mouse pointer flickering when dragging the splitter to the left
    const overlayElement = editorPaneElement.appendChild(document.createElement('div'));
    Object.assign(overlayElement.style, { position: 'absolute', inset: 0, zIndex: 10 });
    document.addEventListener('mousemove', handleMouseMoveWhileDraggingSplitter);
    document.addEventListener('mouseup', () => {
      document.documentElement.classList.remove('splitter-is-dragging');
      overlayElement.remove();
      document.removeEventListener('mousemove', handleMouseMoveWhileDraggingSplitter);
      editor.resize();
    }, { once: true });
    e.preventDefault();
  });

  function handleMouseMoveWhileDraggingSplitter(e) {
    const windowWidth = window.innerWidth;
    const newLeft = e.clientX;
    const percentage = (newLeft / windowWidth) * 100;

    // Limit the splitter to reasonable bounds (10% to 90%)
    if (percentage >= 10 && percentage <= 90) {
      document.documentElement.style.setProperty('--editor-width', `${percentage}%`);
      editor.resize();
    }
  }

  //http://stackoverflow.com/a/10372280/398634
  window.URL = window.URL || window.webkitURL;
  var el_stetus = document.getElementById("status"),
    t_stetus = -1,
    reviewer = document.getElementById("review"),
    scale = window.devicePixelRatio || 1,
    downloadBtn = document.getElementById("download"),
    editor = ace.edit("editor"),
    lastHD = -1,
    worker = null,
    parser = new DOMParser(),
    showError = null,
    formatEl = document.querySelector("#format select"),
    engineEl = document.querySelector("#engine select"),
    rawEl = document.querySelector("#raw input"),
    shareEl = document.querySelector("#share"),
    shareURLEl = document.querySelector("#shareurl"),
    errorEl = document.querySelector("#error");

  function svgXmlToImage(svgXml, callback) {
    var pngImage = new Image(), svgImage = new Image();

    svgImage.onload = function () {
      var canvas = document.createElement("canvas");
      canvas.width = svgImage.width * scale;
      canvas.height = svgImage.height * scale;

      var context = canvas.getContext("2d");
      context.drawImage(svgImage, 0, 0, canvas.width, canvas.height);

      pngImage.src = canvas.toDataURL("image/png");
      pngImage.width = svgImage.width;
      pngImage.height = svgImage.height;

      if (callback !== undefined) {
        callback(null, pngImage);
      }
    }

    svgImage.onerror = function (e) {
      if (callback !== undefined) {
        callback(e);
      }
    }
    svgImage.src = svgXml;
  }

  (function initEditorStableWidthGutterRenderer() {
    let numberOfLines;
    let gutterChars;
    let gutterWidth;
    let gutterPad;
    function ensureGutterPad(session) {
      const n = session.doc.$lines.length;
      if (n !== numberOfLines) {
        numberOfLines = n;
        gutterChars = String(n).length;
        gutterPad = ' '.repeat(gutterChars < 3 ? 3 : gutterChars);
        gutterWidth = undefined;
      }
    }
    function ensureGutterWidth(session, config) {
      ensureGutterPad(session);
      if (gutterWidth === undefined) {
        gutterWidth = gutterChars * config.characterWidth;
      }
      return gutterWidth;
    }
    editor.session.gutterRenderer = {
      getText: function (session, row) {
        ensureGutterPad(session);
        return (gutterPad + (row+1)).slice(-gutterChars);
      },
      getWidth: function (session, lastLineNumber, config) {
        ensureGutterWidth(session, config);
        return gutterWidth;
      },
    };
  }).call();

  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const phone = matchMedia('(max-width: 740px)');
  const nodeEl = $('node'), note = $('note');
  const selectEl = (name, text, cls) => {
    const el = document.createElement(name);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const label = node => node.label && node.label !== '\\N' ? node.label.replace(/\\N/g, node.name) : node.name;
  const description = node => label(node) === node.name ? node.name : label(node) + ' · ' + node.name;
  const vizReady = Viz.instance();
  let nodes = new Map(), edges = [], notes = new Map();
  let selected = null, direction = 'both', all = false;
  let trail = [], position = -1, initial = true;
  let zoom, view = null, svg, imported, captureTimer, preventCapture = false;
  let currentSource, renderedEngine, ready = false, replacing = false, valid = false;
  const defaultDOT = editor.getValue();
  const svgNS = 'http://www.w3.org/2000/svg';
  const freezeView = () => {
    preventCapture = true;
    requestAnimationFrame(() => requestAnimationFrame(() => preventCapture = false));
  };
  function readView() {
    if (!zoom || !svg || !svg.clientWidth || !svg.clientHeight) return view;
    const pan = zoom.getPan(), z = zoom.getSizes();
    return {zoom:zoom.getZoom(), x:(z.width/2-pan.x)/z.realZoom, y:(z.height/2-pan.y)/z.realZoom};
  }
  function restoreView() {
    if (!zoom || !svg.clientWidth || !svg.clientHeight) return;
    freezeView();
    zoom.resize();
    if (view && view.zoom > 0) {
      zoom.zoom(view.zoom);
      const sizes = zoom.getSizes();
      zoom.pan({x:sizes.width/2-view.x*sizes.realZoom,y:sizes.height/2-view.y*sizes.realZoom});
    } else {
      zoom.fit().center().zoomBy(.91);
    }
    view = readView();
  }
  function cameraChanged() {
    if (!preventCapture && zoom) {
      view = readView();
      queueState();
    }
  }
  function focusNode() {
    const el=nodes.get(selected)?.el;
    if(!el || !zoom) return;
    const b=el.getBoundingClientRect(),c=svg.getBoundingClientRect();
    if(!b.width || !c.width) return;
    zoom.panBy({x:c.left+c.width/2-b.left-b.width/2,y:c.top+c.height/2-b.top-b.height/2});
    zoom.zoomBy(Math.max(1,Math.min(100,c.width*.28)/b.width));
    view=readView();
    queueState();
  }
  $('focus').onclick=focusNode;
  $('fit').onclick=()=>{view=null;restoreView();queueState()};
  $('minus').onclick=()=>zoom?.zoomBy(1/1.5);
  $('plus').onclick=()=>zoom?.zoomBy(1.5);
  new ResizeObserver(() => {editor.resize();restoreView()}).observe(reviewer);
  new ResizeObserver(() => editor.resize()).observe(editorPaneElement);
  function setCollapsed(value) {
    root.classList.toggle('editor-collapsed',value);
    toggleBtn.setAttribute('aria-pressed',String(!value));
    if (phone.matches) toggleBtn.lastChild.textContent=value?' Editor':' Graph';
    else toggleBtn.lastChild.textContent=' Editor';
    editor.resize();
    if (ready) queueState();
  }
  toggleBtn.onclick=()=>setCollapsed(!root.classList.contains('editor-collapsed'));
  phone.onchange=()=>setCollapsed(phone.matches || root.classList.contains('hide-editor-toggle'));

  function snapshot() {
    return {
      version:1, dot:editor.getValue(), notes:Object.fromEntries(notes),
      selected, direction, allSteps:all, engine:engineEl.value, format:formatEl.value,
      raw:rawEl.checked, view:readView(), editor: {
        cursor:editor.getCursorPosition(),scrollTop:editor.session.getScrollTop(),
        collapsed:root.classList.contains('editor-collapsed'),width:root.style.getPropertyValue('--editor-width') || null
      }, trail,position
    };
  }
  function link(workspace=true) {
    const url = new URL(location.href);
    for (const key of ['url','compressed','raw']) url.searchParams.delete(key);
    url.searchParams.set('engine',engineEl.value);
    url.searchParams.set('format',formatEl.value);
    if (workspace) url.hash='workspace='+LZString.compressToEncodedURIComponent(JSON.stringify(snapshot()));
    else {
      url.hash='';
      url.searchParams.set('compressed',LZString.compressToEncodedURIComponent(editor.getValue()));
    }
    return url.toString();
  }
  function updateState(push=false) {
    clearTimeout(captureTimer);
    if (!ready || replacing || !valid) return;
    const event = new Event('updateState',{cancelable:true});
    GraphvizOnline.dispatchEvent(event);
    if (event.defaultPrevented) return;
    const target=link();
    if (target!==location.href) history[push?'pushState':'replaceState']({workspace:true},'',target);
  }
  function queueState(){
    clearTimeout(captureTimer);
    captureTimer=setTimeout(()=>updateState(),150);
  }
  function unpack(text) {
    const data=JSON.parse(text);
    if (data?.version!==1 || typeof data.dot!=='string' || !data.notes ||
        typeof data.notes!=='object' || Array.isArray(data.notes) ||
        !Object.values(data.notes).every(n=>typeof n==='string'))
      throw new Error('Expected a Graphviz workspace JSON file.');
    if (![...engineEl.options].some(o=>o.value===data.engine) ||
        ![...formatEl.options].some(o=>o.value===data.format))
      throw new Error('Unknown layout or output format.');
    if (data.view && ![data.view.x,data.view.y,data.view.zoom].every(Number.isFinite))
      throw new Error('The reading position is invalid.');
    return data;
  }
  async function loadWorkspace(data,push=false) {
    replacing=true;
    clearTimeout(lastHD);
    initial=false;
    notes=new Map(Object.entries(data.notes));
    selected=typeof data.selected==='string'?data.selected:null;
    direction=['in','out','both'].includes(data.direction)?data.direction:'both';
    all=$('all').checked=Boolean(data.allSteps);
    engineEl.value=data.engine;
    formatEl.value=data.format;
    rawEl.checked=Boolean(data.raw);
    view=data.view || null;
    trail=Array.isArray(data.trail)?data.trail:[];
    position=data.position??-1;
    const ed=data.editor;
    if (ed?.width && /^\d+(\.\d+)?%$/.test(ed.width)) root.style.setProperty('--editor-width',ed.width);
    setCollapsed(phone.matches || root.classList.contains('hide-editor-toggle') || Boolean(ed?.collapsed));
    editor.setValue(data.dot,-1);
    if (ed?.cursor) editor.moveCursorToPosition(ed.cursor);
    if (ed?.scrollTop) editor.session.setScrollTop(ed.scrollTop);
    replacing=false;
    await renderGraph(push,true);
  }

  function parseGraph(graph) {
    const index = new Map();
    nodes = new Map();
    const objects=graph.objects||[], offset=graph._subgraph_cnt||0;
    for (const obj of objects.slice(offset)) {
      const node={...obj,in:[],out:[]};
      nodes.set(node.name,node);
      index.set(node._gvid,node);
    }
    edges=[];
    for (const e of graph.edges||[]) {
      const from=index.get(e.tail),to=index.get(e.head);
      if (!from||!to) continue;
      const edge={...e,from,to};
      edges.push(edge);
      from.out.push({to,edge});
      to.in.push({to:from,edge});
      if (!graph.directed && from!==to) {
        to.out.push({to:from,edge});
        from.in.push({to,edge});
      }
    }
    $('filename').textContent=(graph.name&&!graph.name.startsWith('%')?graph.name:'graph')+'.dot';
    if (initial) {
      selected=([...nodes.values()].find(n=>n.in.length>1&&n.out.length) || nodes.values().next().value)?.name??null;
      initial=false;
    }
    if (!nodes.has(selected)) selected=null;
    if (selected!==null && !trail.length) {trail=[selected];position=0}
    nodeEl.replaceChildren(new Option('Select a node',''));
    for (const node of nodes.values()) nodeEl.add(new Option(description(node),node.name));
    $('dot').download=$('filename').textContent;
  }
  function walk(key) {
    const start=nodes.get(selected), queue=[start], seen=new Map([[start,0]]);
    const connections=new Set(), result=[];
    for (let i=0; i<queue.length; i++) {
      const from=queue[i], hops=seen.get(from)+1;
      for (const {to,edge} of from[key]) {
        connections.add(edge);
        if (to===start && hops!==1) continue;
        if (!seen.has(to) || hops===1) {
          result.push({node:to,edge,hops});
          if (!seen.has(to)) {
            seen.set(to,hops);
            if (all) queue.push(to);
          }
        }
      }
    }
    return {connections,result};
  }
  function showPaths(id,{result}) {
    const section=$(id);
    section.querySelector('.direction span').textContent=result.length;
    const list=section.querySelector('.paths');
    list.replaceChildren();
    if (!result.length) list.append(selectEl('p','No '+id+' connections'));
    for (const {node,edge,hops} of result) {
      const row=selectEl('button'),title=selectEl('span',label(node));
      if (hops>1) title.append(selectEl('em',hops+' steps'));
      else if (edge.label) title.append(selectEl('em',edge.label));
      if (notes.has(node.name)) title.append(selectEl('em','• Note'));
      row.append(title,selectEl('code',node.name));
      row.onclick=()=>select(node.name,true);
      list.append(row);
    }
  }
  function mark(element,key) {
    if (!element) return;
    const old=element.dataset.dir;
    element.dataset.dir=old && old!==key?'both':key;
  }
  function paintNotes(){
    $('count').textContent=notes.size;
    $('delete').disabled=!notes.has(selected);
    for (const {el,name} of nodes.values()) {
      if (!el) continue;
      const dot=el.querySelector('.noted');
      if (!notes.has(name)) { dot?.remove();continue }
      if (!dot) {
        const bounds=el.getBBox(),mark=document.createElementNS(svgNS,'circle');
        mark.setAttribute('cx',bounds.x+bounds.width*.86);
        mark.setAttribute('cy',bounds.y+bounds.height*.14);
        mark.setAttribute('r',4.4);
        mark.setAttribute('class','noted');
        el.append(mark);
      }
    }
  }
  function paint() {
    const current=nodes.get(selected);
    nodeEl.selectedIndex=current?[...nodes.keys()].indexOf(selected)+1:0;
    $('focus').disabled=$('clear').disabled=$('all').disabled=!current;
    $('back').disabled=previous(-1)<0;
    $('next').disabled=previous(1)<0;
    $('details').hidden=!current;
    $('node-id').textContent=current?.name||'';
    $('node-id').title=current?.name||'';
    note.value=notes.get(selected)||'';
    $('saved').textContent=note.value?'Saved':'';
    paintNotes();
    for (const node of nodes.values()) {
      if (!node.el) continue;
      delete node.el.dataset.dir;
      node.el.setAttribute('aria-pressed',node===current?'true':'false');
    }
    for (const edge of edges) if(edge.el) delete edge.el.dataset.dir;
    if (!current) return;
    for (const [key,id] of [['in','incoming'],['out','outgoing']]) {
      const paths=walk(key);
      showPaths(id,paths);
      $(id).querySelector('.direction').setAttribute('aria-pressed',String(direction===key));
      if (direction===key || direction==='both') {
        for (const {node} of paths.result) mark(node.el,key);
        for (const edge of paths.connections) mark(edge.el,key);
      }
    }
    if (current.el) current.el.dataset.dir='selected';
  }
  function previous(step) {
    for (let i=position+step;i>=0 && i<trail.length;i+=step)
      if (nodes.has(trail[i]) || trail[i]===null) return i;
    return -1;
  }
  function select(name,reveal=false,remember=true) {
    if (remember && name!==selected) {
      trail=trail.slice(0,position+1);
      trail.push(name);
      position=trail.length-1;
    }
    selected=name;
    paint();
    const el=nodes.get(name)?.el;
    if (reveal && el && zoom) {
      const b=el.getBoundingClientRect(), c=svg.getBoundingClientRect();
      if (b.left<c.left || b.right>c.right || b.top<c.top || b.bottom>c.bottom)
        zoom.panBy({x:c.left+c.width/2-b.left-b.width/2,y:c.top+c.height/2-b.top-b.height/2});
    }
    updateState();
  }
  nodeEl.onchange=()=>select(nodeEl.selectedIndex?nodeEl.value:null,true);
  $('clear').onclick=()=>select(null);
  for (const [id,step] of [['back',-1],['next',1]]) $(id).onclick=()=>{
    position=previous(step);select(trail[position],true,false);
  };
  for (const [id,key] of [['incoming','in'],['outgoing','out']])
    $(id).querySelector('.direction').onclick=()=>{direction=direction===key?'both':key;paint();updateState()};
  $('all').onchange=()=>{all=$('all').checked;paint();updateState()};
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !document.querySelector('dialog[open]') && !editor.isFocused() && e.target!==note) select(null);
  });
  note.oninput=()=>{
    if (!nodes.has(selected)) return;
    if (note.value.length) notes.set(selected,note.value); else notes.delete(selected);
    $('saved').textContent=note.value?'Saved':'';
    paintNotes();
    updateState();
  };
  function removeNote(name) {
    notes.delete(name);paint();updateState();
  }
  $('delete').onclick=()=>{removeNote(selected);note.focus()};
  $('notes').onclick=()=>{
    const list=$('note-list');
    list.replaceChildren();
    if (!notes.size) list.append(selectEl('p','Select a node to write its first note.'));
    for (const [name,text] of notes) {
      const node=nodes.get(name),row=selectEl('div'),btn=selectEl('button');
      btn.append(selectEl('strong',node?description(node):name+' · Missing from graph'),selectEl('span',text));
      btn.disabled=!node;
      btn.onclick=()=>{$('notebook').close();select(name,true)};
      const del=selectEl('button','Delete');
      del.onclick=()=>{removeNote(name);row.remove();if(!notes.size)$('notebook').close()};
      row.append(btn,del);list.append(row);
    }
    $('notebook').showModal();
  };
  document.querySelectorAll('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());


  function setFile(el,type,body) {
    if (el.href.startsWith('blob:')) URL.revokeObjectURL(el.href);
    el.href=URL.createObjectURL(new Blob([body],{type}));
  }
  function refreshLink(){
    shareURLEl.value=link($('include').checked);
    $('copy').lastChild.textContent=' Copy link';
    $('summary').textContent=$('include').checked
      ? [$('filename').textContent,notes.size+(notes.size===1?' note':' notes'),selected].filter(x=>x!==null).join(' · ')
      : 'Graph only · '+$('filename').textContent;
  }
  shareEl.onclick=()=>{
    $('include').checked=true;
    refreshLink();
    setFile($('bundle'),'application/json',JSON.stringify(snapshot(),null,2));
    setFile($('dot'),'text/plain;charset=utf-8',editor.getValue());
    $('handoff').showModal();
    shareURLEl.select();
  };
  $('include').onchange=refreshLink;
  shareURLEl.onclick=()=>shareURLEl.select();
  $('copy').onclick=async()=>{
    shareURLEl.select();
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(shareURLEl.value);
      else if (!document.execCommand('copy')) throw new Error();
      $('copy').lastChild.textContent=' Copied';
    } catch { $('copy').lastChild.textContent=' Select & copy';shareURLEl.focus();shareURLEl.select() }
  };
  $('open').onclick=()=>$('upload').click();
  $('upload').onchange=async e=>{
    const file=e.target.files[0];
    if (!file) return;
    e.target.value='';
    $('accept').disabled=true;
    try {
      const text=await file.text();
      imported=file.name.toLowerCase().endsWith('.json') || text.trim().startsWith('{') ?
        unpack(text) : {version:1,dot:text,notes:{},selected:null,direction:'both',allSteps:false,engine:'dot',format:'svg'};
      const viz=await vizReady;
      viz.renderString(imported.dot,{engine:imported.engine,format:'json0'});
      const count=Object.keys(imported.notes).length;
      $('preview').textContent=file.name+' · '+count+(count===1?' note':' notes')+(imported.selected?' · '+imported.selected:'')+'. This replaces the current DOT and notes.';
      $('accept').disabled=false;
    } catch(err) {
      imported=null;
      $('preview').textContent='Could not open '+file.name+'. '+err.message;
    }
    $('importer').showModal();
  };
  $('accept').onclick=()=>{
    if (!imported) return;
    $('importer').close();
    loadWorkspace(imported,true);
  };

  function bindGraph() {
    for (const el of svg.querySelectorAll('g.node')) {
      const name=el.querySelector('title')?.textContent;
      const node=nodes.get(name);
      if(!node) continue;
      node.el=el;
      el.setAttribute('role','button');
      el.setAttribute('aria-label',description(node));
      el.setAttribute('tabindex','0');
      el.dataset.nodeId=name;
      let origin;
      el.addEventListener('pointerdown',e=>origin=[e.clientX,e.clientY]);
      el.addEventListener('click',e=>{
        if (e.target.closest('a') && (e.ctrlKey||e.metaKey)) return;
        e.preventDefault();
        if (!origin || Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<8) select(name);
      });
      el.addEventListener('keydown',e=>{
        if (e.key==='Enter'||e.key===' ') {e.preventDefault();select(name)}
      });
    }
    // Graphviz can assign SVG order independently of the JSON edge numbers.
    // Match exact Graphviz titles, including any ports, without splitting node IDs.
    const groups=new Map();
    for (const group of svg.querySelectorAll('g.edge')) {
      const name=group.querySelector('title')?.textContent;
      if (!groups.has(name)) groups.set(name,[]);
      groups.get(name).push(group);
    }
    for (const edge of edges) {
      const a=edge.from.name+(edge.tailport?':'+edge.tailport:'');
      const b=edge.to.name+(edge.headport?':'+edge.headport:'');
      const group=groups.get(a+'->'+b) || groups.get(a+'--'+b) || groups.get(b+'--'+a);
      if (group?.length) edge.el=group.shift();
    }
    freezeView();
    zoom=svgPanZoom(svg,{
      zoomEnabled:true,controlIconsEnabled:false,fit:true,center:true,
      minZoom:.08,maxZoom:64,onZoom:cameraChanged,onPan:cameraChanged,
              customEventsHandler: {
          haltEventListeners: ['touchstart', 'touchend', 'touchmove', 'touchleave', 'touchcancel']
          , init: function (options) {
            var instance = options.instance
              , initialScale = 1
              , pannedX = 0
              , pannedY = 0
              , clientX = 0
              , clientY = 0
            // Init Hammer
            // Listen only for pointer and touch events
            this.hammer = Hammer(options.svgElement, {
              inputClass: Hammer.SUPPORT_POINTER_EVENTS ? Hammer.PointerEventInput : Hammer.TouchInput
            })
            // Enable pinch
            this.hammer.get('pinch').set({ enable: true })
            // Handle double tap
            this.hammer.on('doubletap', function (ev) {
              instance.zoomIn()
            })
            // Handle pan
            this.hammer.on('panstart panmove', function (ev) {
              // On pan start reset panned variables
              if (ev.type === 'panstart') {
                pannedX = 0
                pannedY = 0
              }
              // Pan only the difference
              instance.panBy({ x: ev.deltaX - pannedX, y: ev.deltaY - pannedY })
              pannedX = ev.deltaX
              pannedY = ev.deltaY
            })
            // Handle pinch
            this.hammer.on('pinchstart pinchmove', function (ev) {
              // On pinch start remember initial zoom
              if (ev.type === 'pinchstart') {
                ({x: clientX, y: clientY } = options.svgElement.getBoundingClientRect());
                initialScale = instance.getZoom()
              }
              instance.zoomAtPoint(initialScale * ev.scale, {
                x: ev.center.x - clientX,
                y: ev.center.y - clientY,
              });
            })
            // Prevent moving the page on some devices when panning over SVG
            options.svgElement.addEventListener('touchmove', function (e) { e.preventDefault(); });
          }
          , destroy: function () {
            this.hammer.destroy()
          }
        },

    });
    const firstMobileView=phone.matches && !view && !root.classList.contains('hide-editor-toggle');
    restoreView();
    if (firstMobileView) requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if (zoom && nodes.get(selected)?.el?.getBoundingClientRect().width<58) focusNode();
    }));
  }
  function show_error(e) {
    valid=false;
    reviewer.classList.add('error');
    errorEl.textContent=e.message || 'The graph could not be rendered.';
    el_stetus.textContent='Check DOT';
    downloadBtn.removeAttribute('href');
    downloadBtn.setAttribute('aria-disabled','true');
  }
  let revision=0;
  async function renderGraph(push=true,restoring=false) {
    clearTimeout(lastHD);
    const source=editor.getValue(),engine=engineEl.value,format=formatEl.value;
    const rev=++revision;
    const changed=currentSource!==source||renderedEngine!==engine;
    el_stetus.textContent='Rendering…';
    rawEl.disabled=format!=='svg';
    try {
      const viz=await vizReady;
      if (rev!==revision) return;
      const target=format==='png'?'svg':format;
      const rendered=viz.renderFormats(source,[...new Set(['json0',target])],{engine});
      if (rendered.status!=='success') throw new Error(rendered.errors.find(e=>e.level==='error')?.message||rendered.errors[0]?.message);
      const graph=JSON.parse(rendered.output.json0);
      const output=rendered.output[target];
      const result=target==='svg'?parser.parseFromString(output,'image/svg+xml').documentElement:{status:'success',output};
      GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
      if (!restoring) view=changed?null:readView();
      zoom?.destroy();zoom=null;svg=null;
      reviewer.replaceChildren(errorEl);
      reviewer.classList.remove('error');errorEl.textContent='';
      parseGraph(graph);
      $('zoom').hidden=true;
      const filename='graphviz.'+format;
      downloadBtn.download=filename;
      downloadBtn.removeAttribute('aria-disabled');
      if (format==='svg' && !rawEl.checked) {
        setFile(downloadBtn,'image/svg+xml;charset=utf-8',output);
        svg=result;
        reviewer.append(svg);
        $('zoom').hidden=false;
        bindGraph();
      } else if (format==='png') {
        const image=await new Promise((resolve,reject)=>svgXmlToImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(output),(err,img)=>err?reject(new Error('PNG export failed.')):resolve(img)));
        if (rev!==revision) return;
        image.alt=graph.name;
        reviewer.append(image);
        downloadBtn.href=image.src;
      } else {
        const pre=selectEl('pre',output);
        pre.id='text';reviewer.append(pre);
        setFile(downloadBtn,format==='svg'?'image/svg+xml':format==='json'?'application/json':'text/plain;charset=utf-8',output);
      }
      valid=true;
      currentSource=source;renderedEngine=engine;
      paint();
      el_stetus.textContent=nodes.size+' nodes · '+edges.length+' edges';
      updateState(push);
    } catch(e) {
      if (rev===revision) show_error(e);
    }
  }

  editor.setTheme('ace/theme/twilight');
  editor.session.setMode('ace/mode/dot');
  editor.setOptions({showPrintMargin:false,tabSize:2,useSoftTabs:true,scrollPastEnd:.2});
  editor.renderer.setPadding(12);
  editor.renderer.setScrollMargin(12,12);
  editor.session.setValueAndRenderGraphImmediately=value=>{
    replacing=true;
    editor.setValue(value,-1);
    replacing=false;
    renderGraph(false);
  };
  editor.session.on('change',()=>{
    if (replacing) return;
    clearTimeout(lastHD);
    valid=false;
    ++revision;
    lastHD=setTimeout(()=>renderGraph(),320);
  });
  editor.selection.on('changeCursor',queueState);
  editor.session.on('changeScrollTop',queueState);
  for (const el of [formatEl,engineEl,rawEl]) el.addEventListener('change',()=>renderGraph());

    Object.assign(GraphvizOnline, {
    editor,
    reviewElement,
    show_error,
  });
  const startupEvent = new Event('startup', { cancelable: true } );
  GraphvizOnline.dispatchEvent(startupEvent);
  if (startupEvent.defaultPrevented) { return; }

  /* parsing from URL sharing */
  const params = new URLSearchParams(location.search.substring(1));
  if (params.has('engine')) {
    const engine = params.get('engine');
    const index = [...engineEl.options].findIndex(o=>o.value===engine);
    if (index > -1) { // if index exists
      engineEl.selectedIndex = index;
    } else {
      show_error({ message: `invalid engine ${engine} selected` });
    }
  }

  if (params.has('format')) {
    const format = params.get('format');
    const index = [...formatEl.options].findIndex(o=>o.value===format);
    if (index > -1) {
      formatEl.selectedIndex = index;
    } else {
      show_error({ message: `Invalid format ${format} selected` });
    }
  }

  if (params.has('presentation')) {
    const classList = document.documentElement.classList;
    classList.add('editor-collapsed', 'hide-editor-toggle');
    const options = params.get('presentation').split(',');
    if (options.indexOf('editable') !== -1) {
      classList.remove('hide-editor-toggle');
    }
    for (const option of options) {
      if (option.startsWith('show-') || option.startsWith('hide-')) {
        classList.add(option);
      }
    }
  }


  setCollapsed(phone.matches || params.has('presentation'));
  root.classList.add('ready');
  ready=true;
  async function start() {
    try {
      const params=new URLSearchParams(location.search);
      if (location.hash.startsWith('#workspace=')) {
        const text=LZString.decompressFromEncodedURIComponent(location.hash.slice('#workspace='.length));
        await loadWorkspace(unpack(text));
        return;
      }
      notes=new Map();
      trail=[];position=-1;direction='both';all=$('all').checked=false;view=null;initial=true;
      let value=defaultDOT;
      if (params.has('raw')) value=params.get('raw');
      else if (params.has('compressed')) value=LZString.decompressFromEncodedURIComponent(params.get('compressed'));
      else if (params.has('url')) {
        const res=await fetch(params.get('url'));
        if(!res.ok) throw new Error('Could not load graph ('+res.status+').');
        value=await res.text();
      } else if (location.hash.length>1) value=decodeURIComponent(location.hash.slice(1));
      editor.session.setValueAndRenderGraphImmediately(value);
    } catch(e) { show_error(e) }
  }
  window.onpopstate=()=>start();
  start();
})(document);

