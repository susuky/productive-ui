// GraphvizOnline review workspace. Original source and notices in main.js and LICENSE.
'use strict';
(() => {
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const icons = {
  down:'M5 9l7 7 7-7', left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7',
  code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  split:'M3 4h18v16H3zM12 4v16',
  graph:'M2 9h6v6H2zM16 3h6v6h-6zM16 15h6v6h-6zM8 12h4M16 6h-4v12h4',
  open:'M3 19V5h6l2 3h9v3M3 19l3-8h16l-3 8z',
  save:'M4 3h13l4 4v14H3V3h1zm4 0v6h8V3M8 21v-7h8v7',
  share:'M9 5H4v16h16V5h-5M12 14V2m-4 4 4-4 4 4',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  settings:'M3 6h6m5 0h7M3 18h10m5 0h3M3 12h2m5 0h11M10 4h3v4h-3zM6 10h3v4H6zM14 16h3v4h-3z',
  download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14', fit:'M4 9V4h5m6 0h5v5m0 6v5h-5M4 15v5h5',
  node:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4Z M8 12h8',
  in:'M4 4l15 15M8 19h11V8',out:'M5 19 19 5M8 5h11v11',
  note:'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h5',
  close:'M5 5l14 14M5 19 19 5',
  undo:'M4 5v6h6M4 11q4-4 9-4a7 7 0 0 1 7 7q0 5-6 6',
  redo:'M20 5v6h-6M20 11q-4-4-9-4a7 7 0 0 0-7 7q0 5 6 6',
  link:'M9 8l3-3a5 5 0 0 1 7 7l-3 3M15 16l-3 3a5 5 0 0 1-7-7l3-3M8 16l8-8'
};
for (const i of all('i[data-icon]')) {
  i.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i.dataset.icon]+'"/></svg>';
}
const root = document.documentElement;
const editor = ace.edit('editor');
const reviewer = $('#review');
const engineEl = $('#engine select'), formatEl = $('#format select'), rawEl = $('#raw input');
const note = $('#note'), picker = $('#nodes'), inspector = $('#inspector');
const errorEl = $('#error'), downloadBtn = $('#download');
const phone = matchMedia('(max-width:900px)');
const params = new URLSearchParams(location.search);
const GraphvizOnline = globalThis.GraphvizOnline ?? (globalThis.GraphvizOnline = new EventTarget());
const scale = window.devicePixelRatio || 1;
const models = new Map();
let notes = new Map(), selected = null, links = [], directed = true;
let zoom = null, moved = false, renderTimer, saveTimer, statusTimer, revision = 0;
let activeSource = null, activeEngine = null;
const vizReady = Viz.instance();
const initial = $('#dependencies').content.textContent;
const example = $('#original').content.textContent;

function message(text,ms=2400) {
  clearTimeout(statusTimer);
  $('#status').textContent = text;
  statusTimer = setTimeout(()=>$('#status').textContent='',ms);
}
function showError(error) {
  errorEl.hidden = false;
  $('#error span').textContent = error.message || String(error);
  downloadBtn.removeAttribute('href');
}
function setView(view,focus=true) {
  document.body.dataset.view = view;
  for (const b of all('#views button')) b.setAttribute('aria-pressed',b.dataset.view===view);
  $('#editor-pane').inert = view==='diagram';
  $('#review-pane').inert = view==='dot';
  if (view!=='diagram') {
    editor.resize(true);
    if (focus) editor.focus();
  }
  if (view!=='dot' && renderTimer) renderGraph();
}
for (const b of all('#views button')) b.onclick = ()=>setView(b.dataset.view);
phone.onchange = () => {
  if (phone.matches && document.body.dataset.view==='split') setView('diagram',false);
};
$('#fix').onclick = ()=>setView('dot');
const splitter = $('#splitter');
function resize(w) {
  const size = Math.min(75,Math.max(20,w));
  root.style.setProperty('--editor-width',size+'%');
  splitter.setAttribute('aria-valuenow',Math.round(size));
}
splitter.onpointerdown = e => {splitter.setPointerCapture(e.pointerId);e.preventDefault()};
splitter.onpointermove = e => {
  if (splitter.hasPointerCapture(e.pointerId)) resize(100*e.clientX/innerWidth);
};
splitter.ondblclick = ()=>resize(50);
splitter.onkeydown = e => {
  if (['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();
    resize(Number(splitter.getAttribute('aria-valuenow'))+(e.key==='ArrowLeft'?-3:3));
  }
};
new ResizeObserver(()=>editor.resize()).observe($('#editor-pane'));
let lastRect = reviewer.getBoundingClientRect();
new ResizeObserver(()=>{
  const rect = reviewer.getBoundingClientRect();
  if (zoom && rect.width && rect.height) {
    zoom.resize();
    if (moved) zoom.panBy({x:(rect.width-lastRect.width)/2,y:(rect.height-lastRect.height)/2});
    else zoom.fit().center();
  }
  lastRect = rect;
}).observe(reviewer);

editor.setTheme('ace/theme/twilight');
editor.session.setMode('ace/mode/dot');
editor.setOptions({ fontSize:14, showPrintMargin:false, wrap:true });
editor.renderer.setPadding(12);
editor.renderer.setScrollMargin(12,16);
editor.textInput.getElement().setAttribute('aria-label','DOT editor');
ace.require('ace/ext/settings_menu').init(editor);
$('#settings').onclick = ()=>{
  editor.showSettingsMenu();
  const close = $('.ace_closeButton');
  if (close) {
    close.setAttribute('role','button');
    close.setAttribute('aria-label','Close settings');
    close.tabIndex=0;
    close.onkeydown = e=>{ if (e.key==='Enter'||e.key===' ') close.click() };
  }
};
for(const command of ['undo','redo','find']) {
  $('#'+command).onclick = ()=>{ editor.focus();editor.execCommand(command) };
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
        return (gutterPad + row).slice(-gutterChars);
      },
      getWidth: function (session, lastLineNumber, config) {
        ensureGutterWidth(session, config);
        return gutterWidth;
      },
    };
  }).call();

// Keep a review portable. The compressed DOT query remains readable by the legacy viewer.
function snapshot() {
  return {dot:editor.getValue(), engine:engineEl.value, selectedNode:selected, notes:Object.fromEntries(notes)};
}
function shareURL() {
  const {dot,engine,...review} = snapshot();
  const url = new URL(location.href);
  url.search = '';
  url.searchParams.set('engine',engine);
  url.searchParams.set('compressed',LZString.compressToEncodedURIComponent(dot));
  url.hash = 'review='+LZString.compressToEncodedURIComponent(JSON.stringify(review));
  return url;
}
function remember() {
  clearTimeout(saveTimer);
  if (!GraphvizOnline.dispatchEvent(new Event('updateState',{cancelable:true}))) return;
  const url = shareURL();
  if (params.has('presentation')) url.searchParams.set('presentation',params.get('presentation'));
  try {
    if (url.href!==location.href) history.replaceState(null,'',url);
    $('#saved').textContent = notes.has(selected)?'Saved in link':'';
  } catch {
    $('#saved').textContent = 'Use Save review';
  }
}
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(remember,180);
}
addEventListener('pagehide',remember);
note.addEventListener('blur',remember);
function saveFile() {
  const file = new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'graphviz-review.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
$('#save').onclick = $('#save-copy').onclick = saveFile;
$('#share').onclick = () => {
  const n = notes.size;
  $('#summary').textContent = engineEl.value+' · '+n+' note'+(n===1?'':'s')+(selected!==null?' · Selected node “'+selected+'”':'');
  $('#shareurl').value = shareURL().href;
  $('#copied').textContent = '';
  $('#sharing').showModal();
  $('#shareurl').select();
};
$('#shareurl').onclick = e=>e.currentTarget.select();
$('#copy').onclick = async ()=>{
  $('#shareurl').select();
  try {
    if (navigator.clipboard) await navigator.clipboard.writeText($('#shareurl').value);
    else if (!document.execCommand('copy')) throw Error();
    $('#copied').textContent = 'Link copied';
  } catch {
    $('#copied').textContent = 'Select the link and copy it manually.';
    $('#shareurl').focus();
    $('#shareurl').select();
  }
};
$('#menu').onclick = ()=>$('#files').showModal();
$('#file-save').onclick = ()=>{$('#files').close();saveFile()};
$('#file-open').onclick = $('#open').onclick = ()=>{$('#files').close();$('#load').click()};
const supported = (el,val)=>Array.from(el.options).some(o=>o.value===val);
function loadReview(data) {
  if (typeof data.dot!=='string' || !supported(engineEl,data.engine) ||
      !data.notes || typeof data.notes!=='object' || Array.isArray(data.notes) ||
      Object.values(data.notes).some(v=>typeof v!=='string')) throw Error('Invalid review');
  notes = new Map(Object.entries(data.notes));
  selected = data.selectedNode ?? null;
  engineEl.value = data.engine;
  formatEl.value = 'svg';
  rawEl.checked = false;
  activeSource = null;
  note.value = '';
  editor.setValue(data.dot,-1);
  if (document.body.dataset.view==='dot') setView(phone.matches?'diagram':'split',false);
  renderGraph();
}
function loadDot(dot) {
  loadReview({dot,notes:{},engine:'dot'});
}
$('#load').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    const data = await file.text();
    if (/\.(dot|gv)$/i.test(file.name)) loadDot(data);
    else loadReview(JSON.parse(data));
  } catch {
    message('Open a Graphviz review (.json) or DOT file.',4400);
  }
};
for (const b of all('[data-source]')) b.onclick=()=>{
  $('#files').close();
  loadDot(b.dataset.source==='original'?example:initial);
};

// Read topology from Graphviz, including quoted identifiers, ports, subgraphs and anonymous nodes.
function readTopology(graph) {
  models.clear();
  directed = graph.directed;
  const byIndex = new Map();
  for (const o of (graph.objects||[]).slice(graph._subgraph_cnt||0)) {
    const label = o.label && o.label!=='\\N' ? o.label.replaceAll('\\N',o.name) : o.name;
    const node = {id:o.name,label,incoming:new Set(),outgoing:new Set()};
    byIndex.set(o._gvid,node);
    models.set(node.id,node);
  }
  links = [];
  for (const edge of graph.edges||[]) {
    const from = byIndex.get(edge.tail), to = byIndex.get(edge.head);
    if (!from || !to) continue;
    from.outgoing.add(to.id);
    to.incoming.add(from.id);
    if (!directed) {
      from.incoming.add(to.id);
      to.outgoing.add(from.id);
    }
    links.push({from:from.id,to:to.id,edge});
  }
  if (!models.has(selected)) {
    const prominent = [...models.values()].reduce((best,item) =>
      !best || item.incoming.size > best.incoming.size ? item : best, null);
    selected = prominent?.id ?? null;
  }
  $('#count').textContent = models.size+' node'+(models.size===1?'':'s')+' · '+links.length+' edge'+(links.length===1?'':'s');
  $('#filename').textContent = editor.getValue()===initial?'dependencies.dot':(graph.name || 'graph')+'.dot';
}
function titled(node) {
  return node.label===node.id ? node.id : node.label+' · '+node.id;
}
function svgPart(parent,tag,attributes) {
  const item = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attributes)) item.setAttribute(k,v);
  parent.append(item);
  return item;
}
// Text-only enlargement can change glyphs independently of the fixed Graphviz viewBox.
// Keep each simple label inside its own node, with the whole drawing zoomable.
const fitLabels = new ResizeObserver(entries=>{
  for (const {target:text} of entries) {
    if (!text.isConnected || !text.labelBounds) continue;
    const {x,y,width,height} = text.labelBounds;
    const box = text.getBBox();
    const font = parseFloat(getComputedStyle(text).fontSize);
    const original = Number(text.getAttribute('font-size'));
    if (font <= original || !box.width || !box.height) {
      text.removeAttribute('transform');
      continue;
    }
    const sx = Math.min(1,width/box.width);
    const sy = Math.min(1,height/box.height);
    const dx = x - (box.x+box.width/2)*sx, dy = y - (box.y+box.height/2)*sy;
    text.setAttribute('transform','translate('+dx+' '+dy+') scale('+sx+' '+sy+')');
  }
});
function decorate(svg) {
  const counts = new Map();
  for (const group of svg.querySelectorAll('g.node')) {
    const id = group.querySelector('title')?.textContent;
    const model = models.get(id);
    if (!model) continue;
    const texts = Array.from(group.querySelectorAll('text'));
    const label = texts.map(t=>t.textContent).join(' ');
    if (label) model.label = label;
    counts.set(model.label,(counts.get(model.label)||0)+1);
    model.group = group;
    group.setAttribute('role','button');
    group.setAttribute('aria-label',titled(model));
    group.setAttribute('tabindex','0');
    group.dataset.nodeId = id;
    let start;
    group.addEventListener('pointerdown', e=>{start=[e.clientX,e.clientY]});
    group.addEventListener('click',e=>{
      if (e.target.closest('a') && (e.ctrlKey||e.metaKey)) return;
      e.preventDefault();
      if (!start || Math.hypot(e.clientX-start[0],e.clientY-start[1])<8) choose(id);
      start = null;
    });
    group.addEventListener('keydown',e=>{
      if (e.key==='Enter' || e.key===' ') {
        e.preventDefault();
        choose(id);
      }
    });
  }
  for (const node of models.values()) {
    const g = node.group;
    if (!g) continue;
    const box = g.getBBox();
    const text = g.querySelector('text');
    if (counts.get(node.label)>1 && text && g.querySelectorAll('text').length===1 &&
        box.height>=32 && box.width>=48 && node.id.length<=Math.floor(box.width/4.1)) {
      text.setAttribute('y',Number(text.getAttribute('y'))-6);
      const tag = svgPart(g,'text',{x:box.x+box.width/2,y:box.y+box.height*.815,
        class:'duplicate','font-size':12,'text-anchor':'middle'});
      tag.textContent=node.id;
      if (tag.getComputedTextLength()>box.width-8) {
        tag.setAttribute('textLength',box.width-8);
        tag.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
    }
    if (text && !text.hasAttribute('transform') && g.querySelectorAll('text:not(.duplicate)').length===1) {
      const idTag = g.querySelector('.duplicate');
      const bounds = {x:box.x+box.width/2,y:box.y+box.height/2,width:box.width-5,height:box.height-3};
      if (idTag) {
        bounds.height = box.height*.48;
        bounds.y = box.y+box.height*.29;
        idTag.labelBounds = {...bounds,y:box.y+box.height*.71,height:box.height*.4};
        fitLabels.observe(idTag);
      }
      if (bounds.width>0 && bounds.height>0) {
        text.labelBounds = bounds;
        fitLabels.observe(text);
      }
    }
    node.mark = svgPart(g,'circle',{class:'mark',cx:box.x+box.width-3.5,cy:box.y+4.5,r:3.5});
  }
  // Graphviz paths have rounded corners and a stroke extending past the fill.
  // Resolve a tap in that narrow margin using the live screen-space node bounds.
  let press;
  svg.addEventListener('pointerdown',event=>{press=[event.clientX,event.clientY]});
  svg.addEventListener('click',event=>{
    if (event.target.closest('g.node,a') || !press ||
        Math.hypot(event.clientX-press[0],event.clientY-press[1])>6) return;
    for (const node of models.values()) {
      if (!node.group) continue;
      const rect=node.group.getBoundingClientRect();
      if (event.clientX>=rect.left-6 && event.clientX<=rect.right+6 &&
          event.clientY>=rect.top-6 && event.clientY<=rect.bottom+6) {
        choose(node.id);
        break;
      }
    }
  });
  const groups = new Map();
  for (const g of svg.querySelectorAll('g.edge')) {
    const title = g.querySelector('title')?.textContent;
    if (!groups.has(title)) groups.set(title,[]);
    groups.get(title).push(g);
  }
  for (const link of links) {
    const {from,to,edge} = link;
    const key = from+(edge.tailport?':'+edge.tailport:'')+(directed?'->':'--')+to+(edge.headport?':'+edge.headport:'');
    link.group = groups.get(key)?.shift();
  }
}
function markNotes() {
  const model = models.get(selected);
  if (model?.mark) model.mark.style.display = notes.has(selected)?'':'none';
  if (model && picker.selectedOptions[0]) picker.selectedOptions[0].textContent = titled(model)+(notes.has(selected)?' •':'');
}
note.addEventListener('input',()=>{
  if (selected===null) return;
  if (note.value) notes.set(selected,note.value);
  else notes.delete(selected);
  markNotes();
  $('#saved').textContent = '';
  scheduleSave();
});
function connections(which,ids) {
  const section = $('#'+which);
  section.dataset.direction = which;
  section.querySelector('h2 b').textContent=ids.size;
  const list = section.querySelector('div');
  list.replaceChildren();
  if (!ids.size) {
    const item = document.createElement('span');
    item.className = 'empty';
    item.textContent = 'None';
    list.append(item);
  }
  for (const id of ids) {
    const model = models.get(id);
    const button = document.createElement('button');
    button.textContent = model.label;
    button.title = titled(model);
    if (model.label!==id) {
      const code = document.createElement('code');
      code.textContent = id;
      button.append(code);
    }
    button.onclick = e=>{
      choose(id);
      if (e.detail===0) picker.focus();
    };
    list.append(button);
  }
}
function updateInspector() {
  const model = models.get(selected);
  inspector.hidden = !model;
  if (!model) return;
  $('#name').textContent = model.label;
  $('#identity-id').textContent = model.id;
  $('#identity-id').hidden = model.id===model.label;
  picker.value = selected;
  $('#incoming h2 span').textContent = directed?'Incoming':'Connected';
  $('#outgoing').hidden = !directed;
  connections('incoming',model.incoming);
  connections('outgoing',model.outgoing);
  note.setAttribute('aria-label','Node note for '+titled(model));
  const value = notes.get(selected) ?? '';
  if (note.value!==value) note.value = value;
  $('#saved').textContent = notes.has(selected)?'Saved in link':'';
  for (const node of models.values()) {
    if (!node.group) continue;
    node.group.toggleAttribute('data-active',node.id===selected);
    node.group.setAttribute('aria-pressed',node.id===selected);
    node.mark.style.display = notes.has(node.id)?'':'none';
  }
  for (const {group,from,to} of links) {
    if (!group) continue;
    if (to===selected) group.dataset.direction = 'incoming';
    else if (from===selected) group.dataset.direction = directed?'outgoing':'incoming';
    else delete group.dataset.direction;
  }
  inspector.scrollTop=0;
}
function choose(id) {
  if (!models.has(id)) return;
  selected = id;
  updateInspector();
  remember();
}
picker.onchange = ()=>choose(picker.value);
function step(delta) {
  const list = [...models.keys()];
  choose(list[(picker.selectedIndex+list.length+delta)%list.length]);
}
$('#prev').onclick = ()=>step(-1);
$('#next').onclick = ()=>step(1);

$('#zoom-in').onclick=()=>{moved=true;zoom?.zoomIn()};
$('#zoom-out').onclick=()=>{moved=true;zoom?.zoomOut()};
$('#fit').onclick=()=>{moved=false;zoom?.resize().fit().center()};
let camera;
function closeDiagram() {
  fitLabels.disconnect();
  if (zoom) {
    if (moved) camera = {ratio:zoom.getZoom(),pan:zoom.getPan(),rect:lastRect};
    else camera = null;
    zoom.destroy();
    zoom = null;
  }
  reviewer.replaceChildren();
}
function showDiagram(result) {
  reviewer.appendChild(result);
  decorate(result);
  lastRect = reviewer.getBoundingClientRect();
  result.addEventListener('wheel',()=>moved=true,{passive:true});
  result.addEventListener('pointermove',e=>{if(e.buttons) moved=true});
      zoom=svgPanZoom(result, {
        zoomEnabled: true,
        controlIconsEnabled: false,
        fit: true,
        center: true,
        // based on https://github.com/bumbu/svg-pan-zoom/blob/master/demo/mobile.html
        // added stuff around svgElement.getBoundingClientRect()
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
              moved = true; instance.zoomIn()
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

  if (camera) {
    const {ratio,pan,rect} = camera;
    zoom.zoom(ratio).pan({x:pan.x+(lastRect.width-rect.width)/2,y:pan.y+(lastRect.height-rect.height)/2});
  }
}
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

// Always export the unmodified Graphviz output. Review decoration belongs to the visible SVG.
async function renderGraph() {
  clearTimeout(renderTimer);
  renderTimer = null;
  const request = ++revision;
  const dot = editor.getValue(), engine = engineEl.value, format = formatEl.value;
  const raw = format==='svg' && rawEl.checked;
  rawEl.disabled = format!=='svg';
  downloadBtn.removeAttribute('href');
  try {
    const viz = await vizReady;
    if (request!==revision) return;
    const vector = format==='svg'||format==='png';
    const result = vector ? viz.renderSVGElement(dot,{engine}) : viz.render(dot,{engine,format});
    if (result.status && result.status!=='success') throw result.errors[0] || Error('No output');
    const json = format==='json'?result:viz.render(dot,{engine,format:'json'});
    if (json.status!=='success') throw json.errors[0] || Error('No graph data');
    GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
    const source = vector ? new XMLSerializer().serializeToString(result) : result.output;
    closeDiagram();
    if (dot!==activeSource || engine!==activeEngine) {
      moved=false;
      camera=null;
    }
    activeSource=dot;
    activeEngine=engine;
    readTopology(JSON.parse(json.output));
    errorEl.hidden=true;
    const mime = {svg:'image/svg+xml',png:'image/svg+xml',json:'application/json',ps:'application/postscript'}[format] || 'text/plain';
    const url = 'data:'+mime+';charset=utf-8,'+encodeURIComponent(source);
    downloadBtn.download = 'graphviz.'+format;
    if (format!=='png') downloadBtn.href=url;
    $('#canvas-tools').hidden = format!=='svg'||raw;
    if (format==='svg' && !raw) {
      showDiagram(result);
    } else if (format==='png') {
      svgXmlToImage(url,(err,img)=>{
        if (request!==revision) return;
        if (err) { showError(Error('PNG conversion failed')); return }
        img.alt='Graphviz output';
        downloadBtn.href=img.src;
        reviewer.append(img);
      });
    } else {
      const text = document.createElement('pre');
      text.id='text';
      text.tabIndex=0;
      text.textContent=source;
      reviewer.append(text);
    }
    picker.replaceChildren();
    for (const model of models.values()) {
      picker.add(new Option(titled(model)+(notes.has(model.id)?' •':''),model.id));
    }
    updateInspector();
    remember();
  } catch (err) {
    if (request!==revision) return;
    showError(err);
  }
}
editor.session.setValueAndRenderGraphImmediately = value=>{
  editor.session.setValue(value);
  renderGraph();
};
editor.session.on('change',()=>{
  clearTimeout(renderTimer);
  downloadBtn.removeAttribute('href');
  scheduleSave();
  renderTimer = setTimeout(renderGraph,370);
});
for (const el of [engineEl,formatEl,rawEl]) el.addEventListener('change',renderGraph);
Object.assign(GraphvizOnline,{editor,reviewElement:reviewer,show_error:showError});
if (!GraphvizOnline.dispatchEvent(new Event('startup',{cancelable:true}))) return;

async function start() {
  const presentation = params.has('presentation');
  if (presentation) {
    const options = params.get('presentation').split(',');
    if (!options.includes('editable')) root.classList.add('hide-editor-toggle');
    for (const opt of options) if (/^(show|hide)-[a-z]+$/.test(opt)) root.classList.add(opt);
  }
  setView(presentation||phone.matches?'diagram':'split',false);
  if (params.has('engine') && supported(engineEl,params.get('engine'))) engineEl.value=params.get('engine');
  if (params.has('format') && supported(formatEl,params.get('format'))) formatEl.value=params.get('format');
  const fragment = location.hash.slice(1);
  let dot = initial;
  if (params.has('raw')) dot=params.get('raw');
  else if (params.has('compressed')) {
    dot=LZString.decompressFromEncodedURIComponent(params.get('compressed'));
    if (fragment.startsWith('review=')) {
      const review = JSON.parse(LZString.decompressFromEncodedURIComponent(fragment.slice(7)));
      notes=new Map(Object.entries(review.notes));
      selected=review.selectedNode;
    }
  } else if (params.has('url')) {
    const response=await fetch(params.get('url'));
    if (!response.ok) throw Error('Could not open graph ('+response.status+')');
    dot=await response.text();
  } else if (fragment) dot=decodeURIComponent(fragment);
  if (typeof dot!=='string') throw Error('Invalid graph link');
  editor.setValue(dot,-1);
  await renderGraph();
}
start().catch(showError);
})();
