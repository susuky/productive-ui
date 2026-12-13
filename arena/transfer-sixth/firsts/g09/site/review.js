'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const dom = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  };
  const icon = id => '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
  all('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
  all('svg.arrow').forEach(el => el.setAttribute('viewBox','0 0 24 24'));
  const api = globalThis.GraphvizOnline ??= new EventTarget();
  const editor = ace.edit('editor');
  editor.setTheme('ace/theme/tomorrow_night');
  editor.session.setMode('ace/mode/dot');
  editor.setOptions({fontSize:14, showPrintMargin:false, wrap:true, tabSize:2, scrollPastEnd:.25});
  editor.renderer.setPadding(12);
  editor.renderer.setScrollMargin(16,16);
  ace.require('ace/ext/settings_menu').init(editor);
  const engine = $('#engine select'), format = $('#format select'), raw = $('#raw input');
  const canvas = $('#review'), note = $('#note'), nodes = $('#nodes');
  const sample = "digraph review {\n  graph [rankdir=LR, bgcolor=\"#f7f8fb\"];\n  node [shape=box, style=\"rounded,filled\", fillcolor=\"#e7edff\", fontname=\"sans-serif\"];\n  intake [label=\"Intake\"];\n  check_east [label=\"Check\"];\n  check_west [label=\"Check\"];\n  records [label=\"Records\"];\n  publish [label=\"Publish\"];\n  intake -> check_east;\n  intake -> check_west;\n  check_east -> records;\n  check_west -> records;\n  records -> publish;\n}\n";
  const original = "digraph G {\n\n  subgraph cluster_0 {\n    style=filled;\n    color=lightgrey;\n    node [style=filled,color=white];\n    a0 -> a1 -> a2 -> a3;\n    label = \"process #1\";\n  }\n\n  subgraph cluster_1 {\n    node [style=filled];\n    b0 -> b1 -> b2 -> b3;\n    label = \"process #2\";\n    color=blue\n  }\n  start -> a0;\n  start -> b0;\n  a1 -> b3;\n  b2 -> a3;\n  a3 -> a0;\n  a3 -> end;\n  b3 -> end;\n\n  start [shape=Mdiamond];\n  end [shape=Msquare];\n}";
  const params = new URLSearchParams(location.search);
  const narrow = matchMedia('(max-width:899px)');
  const phone = matchMedia('(max-width:700px)');
  const key = 'GraphvizOnline:' + location.pathname;
  const viz = Viz.instance();
  let selected = null, notes = new Map(), graph = new Map(), links = [], current = null;
  let source = '', activeEngine, name, outputUrl, pan, renderTimer, statusTimer;
  let loading = false, lastView = 'split', reviewLink = false, error = false;
  let fileURL = '';
  let initialChoice = true;
  const snapshot = () => ({dot:editor.getValue(), engine:engine.value, selected, notes:Object.fromEntries(notes), name});
  const pack = text => LZString.compressToEncodedURIComponent(text);
  const unpack = text => LZString.decompressFromEncodedURIComponent(text);
  function reviewURL() {
    const url = new URL(location.pathname,location.origin);
    url.searchParams.set('engine',engine.value);
    url.searchParams.set('compressed',pack(editor.getValue()));
    url.hash = 'review=' + pack(JSON.stringify({selected,notes:Object.fromEntries(notes),name}));
    return url.href;
  }
  function status(text) {
    clearTimeout(statusTimer);
    $('#status').textContent = text;
    statusTimer = setTimeout(() => $('#status').textContent='',2500);
  }
  function persist() {
    if (loading) return;
    try {
      localStorage.setItem(key,JSON.stringify(snapshot()));
      $('#saved').textContent = 'Saved locally';
    } catch {
      $('#saved').textContent = 'Use Save review';
    }
    if (reviewLink) {
      clearTimeout(persist.timer);
      persist.timer = setTimeout(() => {
        if (!api.dispatchEvent(new Event('updateState',{cancelable:true}))) return;
        const url = new URL(reviewURL());
        if (params.has('presentation')) url.searchParams.set('presentation',params.get('presentation'));
        history.replaceState(null,'',url);
      },140);
    }
  }
  function displayCursor() {
    const {row,column} = editor.getCursorPosition();
    $('#line').textContent = 'Ln ' + (row+1) + ', Col ' + (column+1);
  }
  editor.selection.on('changeCursor',displayCursor);
  $('#undo').onclick = () => {editor.undo(); editor.focus()};
  $('#redo').onclick = () => {editor.redo(); editor.focus()};
  $('#search').onclick = () => {editor.focus(); editor.execCommand('find')};
  $('#settings').onclick = () => editor.showSettingsMenu();
  new MutationObserver(() => {
    const menu = $('#ace_settingsmenu');
    if (!menu || $('#closeSettings')) return;
    const close = dom('button','Done');
    close.id='closeSettings';
    close.onclick = () => $('.ace_closeButton').click();
    menu.prepend(close);
  }).observe(document.body,{childList:true});
  function showView(mode, focus=false) {
    if (narrow.matches && mode==='split') mode='diagram';
    if (mode!=='dot') lastView=mode;
    document.body.dataset.view=mode;
    all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    closeExport();
    if(mode!=='diagram') editor.resize(true);
    if (focus && mode==='dot') editor.focus();
    if (mode!=='dot') {
      if (renderTimer) renderGraph();
      resizeCanvas();
    }
  }
  all('[data-mode]').forEach(btn=>btn.onclick=()=>{
    const view=btn.dataset.mode;
    if(view==='diagram' && $('#back').hidden===false) restoreDiagram();
    showView(view,true);
  });
  narrow.onchange = () => showView(document.body.dataset.view==='dot'?'dot':narrow.matches?'diagram':'split');
  const splitter = $('#splitter');
  function setWidth(x) {
    const w=Math.max(290,Math.min(innerWidth - 580,x));
    document.body.style.setProperty('--editor',100*w/innerWidth+'%');
    splitter.setAttribute('aria-valuenow',Math.round(100*w/innerWidth));
  }
  splitter.onpointerdown = e => {splitter.setPointerCapture(e.pointerId);e.preventDefault()};
  splitter.onpointermove = e => {if(splitter.hasPointerCapture(e.pointerId))setWidth(e.clientX)};
  splitter.ondblclick = () => setWidth(innerWidth*.35);
  splitter.onkeydown = e => {
    if(['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();setWidth(splitter.offsetLeft + (e.key==='ArrowLeft'?-18:18));
    }
  };
  new ResizeObserver(()=>{if($('#editor').clientWidth)editor.resize(true)}).observe($('#editor'));
  function closeExport() {$('#export').setAttribute('aria-expanded','false')}
  $('#export').onclick = () => $('#export').setAttribute('aria-expanded',String($('#export').getAttribute('aria-expanded')!=='true'));
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#exports,#export'))closeExport()});
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && $('#export').getAttribute('aria-expanded')==='true') {
      closeExport();$('#export').focus();
    }
  });
  $('#download').onclick=closeExport;
  function restoreDiagram() {
    format.value='svg';raw.checked=false;updateOutput();
    closeExport();
  }
  $('#back').onclick=restoreDiagram;
  function resetZoom() {
    if (!pan) return;
    pan.resize().fit();
    pan.zoom(pan.getZoom()*padding());
    pan.center();
    zoomBase=pan.getZoom();
    updateScale();
  }
  function padding(){return phone.matches ? .955 : .89}
  let zoomBase = 1, width = 0, height = 0;
  function updateScale() {
    if (pan) $('#scale').textContent = Math.round(100*pan.getZoom()/zoomBase)+'%';
  }
  function resizeCanvas() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||!current) return;
    markSelection();
    if(!pan){
      width=w;height=h;
      pan = svgPanZoom(current,{
        zoomEnabled:true,fit:true,center:true,minZoom:.08,maxZoom:48,
        zoomScaleSensitivity:.27,controlIconsEnabled:false,onZoom:updateScale,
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
              inputClass: Hammer.TouchInput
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
        }
      });
      resetZoom();return;
    }
    if (width===w && height===h) return;
    const z=pan.getZoom()/zoomBase;
    const oldZoom=pan.getZoom(), old=pan.getPan();
    pan.resize().fit();
    zoomBase=pan.getZoom()*padding();
    pan.zoom(zoomBase*z);
    const ratio=pan.getZoom()/oldZoom;
    pan.pan({x:w/2+(old.x-width/2)*ratio, y:h/2+(old.y-height/2)*ratio});
    width=w;height=h;updateScale();
  }
  new ResizeObserver(resizeCanvas).observe(canvas);
  $('#minus').onclick=()=>pan?.zoomOut();
  $('#plus').onclick=()=>pan?.zoomIn();
  $('#fit').onclick=$('#scale').onclick=resetZoom;

  function markSelection() {
    const item = graph.get(selected);
    for (const n of graph.values()) {
      if (!n.el) continue;
      n.el.classList.remove('selected','incoming','outgoing');
      if(n===item)n.el.classList.add('selected');
      else if(item?.incoming.has(n.id))n.el.classList.add('incoming');
      else if(item?.outgoing.has(n.id))n.el.classList.add('outgoing');
      n.el.setAttribute('aria-pressed',String(n===item));
      const marker=n.el.querySelector('.note-marker');
      if(!notes.has(n.id)) marker?.remove();
      else if(!marker && canvas.clientWidth) {
        const box=n.el.getBBox(),dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
        dot.setAttribute('class','note-marker');
        dot.setAttribute('cx',box.x+box.width-4);
        dot.setAttribute('cy',box.y+2);
        dot.setAttribute('r',3.3);
        n.el.append(dot);
      }
    }
    for (const edge of links) {
      edge.el?.classList.toggle('incoming',edge.head===selected);
      edge.el?.classList.toggle('outgoing',edge.tail===selected);
    }
  }
  function options() {
    nodes.replaceChildren();
    if (!graph.has(selected)) nodes.add(new Option(graph.size?'Select a node':'No nodes',''));
    for (const n of graph.values()) {
      const title = n.label===n.id?n.id:n.label+' · '+n.id;
      nodes.add(new Option(title+(notes.has(n.id)?'   ✎':''),n.id));
    }
    nodes.value=selected??'';
  }
  function list(id,ids) {
    const target=$(id==='in'?'#incoming':'#outgoing');
    target.replaceChildren();
    $('#'+id+'-count').textContent=ids.size;
    if (!ids.size) target.append(dom('div','None','empty'));
    for (const value of ids) {
      const item=graph.get(value);
      const button=dom('button');
      button.append(dom('span',item.label));
      if(item.label!==value)button.append(dom('code',value));
      button.title=value;
      button.onclick=()=>selectNode(value,true);
      target.append(button);
    }
    target.scrollTop=0;
  }
  function showNode() {
    const item=graph.get(selected);
    $('#label').textContent=item?.label??(graph.size?'Select a node':'No nodes');
    $('#identity').textContent=item?.id??'';
    $('#identity').hidden=!item;
    $('#previous').disabled=$('#next').disabled=graph.size<2;
    nodes.disabled=!graph.size;
    nodes.value=selected??'';
    list('in',item?.incoming??new Set());
    list('out',item?.outgoing??new Set());
    note.disabled=!item;
    const content=notes.get(selected)??'';
    if(note.value!==content)note.value=content;
    note.placeholder=item?'Write a note for '+item.label+'…':'Select a node to write a note';
    markSelection();
  }
  function selectNode(id,reveal=false) {
    const item=graph.get(id);
    if(!item)return;
    selected=id;
    options();showNode();persist();
    if (reveal && item.el && pan && !canvas.hidden) {
      const bounds=item.el.getBoundingClientRect(), box=canvas.getBoundingClientRect();
      if(bounds.left<box.left || bounds.right>box.right || bounds.top<box.top || bounds.bottom>box.bottom){
        pan.panBy({x:box.x+box.width/2-bounds.x-bounds.width/2,y:box.y+box.height/2-bounds.y-bounds.height/2});
      }
    }
  }
  nodes.onchange=()=>selectNode(nodes.value,true);
  function advance(d) {
    const ids=[...graph.keys()];
    selectNode(ids[(ids.indexOf(selected)+ids.length+d)%ids.length],true);
  }
  $('#previous').onclick=()=>advance(-1);
  $('#next').onclick=()=>advance(1);
  note.oninput=()=>{
    if(!graph.has(selected))return;
    if(note.value)notes.set(selected,note.value);else notes.delete(selected);
    persist();options();markSelection();
  };
  function buildGraph(svg,model) {
    graph=new Map();links=[];
    const objects=model.objects??[];
    const groups=new Map([...svg.querySelectorAll('g.node')].map(el=>[el.querySelector('title')?.textContent,el]));
    const labels=new Map();
    for(const node of objects.slice(model._subgraph_cnt??0)) {
      const id=node.name,el=groups.get(id);
      const label=[...(el?.querySelectorAll('text')??[])].map(t=>t.textContent).join(' ')||id;
      labels.set(label,(labels.get(label)||0)+1);
      graph.set(id,{id,label,el,width:72*Number(node.width),height:72*Number(node.height),incoming:new Set(),outgoing:new Set()});
    }
    for(const node of graph.values()){
      const {id,label,el}=node;
      if(!el)continue;
      el.dataset.nodeId=id;
      el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
      el.setAttribute('aria-label',label===id?id:label+' ('+id+')');
      el.onkeydown=e=>{
        if(['Enter',' '].includes(e.key)){e.preventDefault();selectNode(id,true)}
      };
      let start;
      el.onpointerdown=e=>{start={x:e.clientX,y:e.clientY}};
      el.onclick=e=>{
        e.preventDefault();
        if(start && e.detail && Math.hypot(start.x-e.clientX,start.y-e.clientY)>8)return;
        selectNode(id);
      };
      const text=el.querySelector('text');
      if(text && labels.get(label)>1 && el.querySelectorAll('text').length===1 &&
         Number(text.getAttribute('font-size'))<=15 && Number(text.getAttribute('font-size'))>=12 &&
         node.height>=29 && node.width>=id.length*4.6) {
        const y=Number(text.getAttribute('y')), sub=text.cloneNode(true);
        text.setAttribute('y',y-5);
        sub.setAttribute('y',y+6);
        sub.setAttribute('font-size','8.6');
        sub.setAttribute('font-family','sans-serif');
        sub.setAttribute('class','subid');
        sub.textContent=id;
        el.append(sub);
      }
    }
    const edges=[...svg.querySelectorAll('g.edge')];
    const byTitle=new Map();
    for(const el of edges){
      const title=el.querySelector('title')?.textContent;
      if(!byTitle.has(title))byTitle.set(title,[]);
      byTitle.get(title).push(el);
    }
    for(const e of model.edges??[]){
      const tail=objects[e.tail]?.name,head=objects[e.head]?.name;
      if (!graph.has(tail)||!graph.has(head))continue;
      graph.get(tail).outgoing.add(head);
      graph.get(head).incoming.add(tail);
      if(!model.directed){
        graph.get(tail).incoming.add(head);
        graph.get(head).outgoing.add(tail);
      }
      const key=tail+(e.tailport?':'+e.tailport:'')+(model.directed?'->':'--')+head+(e.headport?':'+e.headport:'');
      links.push({tail,head,el:byTitle.get(key)?.shift()});
    }
    if(initialChoice && !graph.has(selected)){
      const duplicate=[...graph.values()].find(n=>labels.get(n.label)>1);
      selected=duplicate?.id??graph.keys().next().value??null;
    }
    initialChoice=false;
    if(!graph.has(selected))selected=null;
    $('#counts').textContent=graph.size+' node'+(graph.size===1?'':'s')+' · '+links.length+' edge'+(links.length===1?'':'s');
    options();showNode();
  }
  function showError(err) {
    error=true;
    const msg=err.message||'Unable to render the graph.';
    $('#error').textContent=msg;
    $('#error').hidden=false;
    $('#edit-status').textContent=msg;
    $('#edit-status').title=msg;
    $('#edit-status').classList.add('bad');
    $('#download').removeAttribute('href');
    canvas.inert=true;
    canvas.style.opacity='.34';
  }
  let renderer, rendered;
  async function renderGraph() {
    clearTimeout(renderTimer);renderTimer=null;
    const dot=editor.getValue(),layout=engine.value;
    if (!renderer) renderer=await viz;
    if(dot!==editor.getValue()||layout!==engine.value)return;
    try{
      const result=renderer.renderFormats(dot,['svg','json0'],{engine:layout});
      const failure=result.errors.find(x=>x.level==='error');
      if(result.status!=='success' || failure?.message.includes('has no position')){
        const message=failure?.message||result.errors[0]?.message||'Enter a DOT graph.';
        throw new Error(message.includes('has no position')?message+'. Set a pos attribute for every node or choose another engine.':message);
      }
      const svg=new DOMParser().parseFromString(result.output.svg,'image/svg+xml').documentElement;
      if(svg.localName!=='svg')throw new Error('Unable to read the SVG output.');
      const model=JSON.parse(result.output.json0);
      const matchesCanvas=model.bgcolor==='#f7f8fb' && model.objects?.every(n=>n.fillcolor==='#e7edff');
      source=dot;activeEngine=layout;rendered=result.output.svg;
      pan?.destroy();pan=null;
      current=svg;
      canvas.replaceChildren(svg);
      canvas.classList.toggle('sample',!!matchesCanvas);
      canvas.inert=false;canvas.style.opacity='';
      error=false;
      $('#error').hidden=true;
      $('#edit-status').classList.remove('bad');
      $('#edit-status').textContent='DOT';$('#edit-status').title='';
      buildGraph(svg,model);
      updateOutput();persist();
    }catch(err){showError(err)}
  }
  function download(content,mime,ext) {
    if(outputUrl)URL.revokeObjectURL(outputUrl);
    outputUrl=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:mime}));
    $('#download').href=outputUrl;
    $('#download').download='graphviz.'+ext;
  }
  let outputVersion=0;
  function updateOutput() {
    if(!renderer||!rendered||error)return;
    const version=++outputVersion, kind=format.value;
    raw.disabled=kind!=='svg';
    const diagram=kind==='svg' && !raw.checked;
    $('#text').hidden=diagram;canvas.hidden=!diagram;
    $('#zoom').hidden=!diagram;$('#back').hidden=diagram;
    $('#text').replaceChildren();
    $('#download').removeAttribute('href');
    try {
      let result;
      if(kind==='svg'){
        result=new DOMParser().parseFromString(rendered,'image/svg+xml').documentElement;
        download(rendered,'image/svg+xml;charset=utf-8','svg');
        if(diagram)resizeCanvas();
        else $('#text').textContent=rendered;
      }else if(kind==='png'){
        const image=new Image();
        image.onload=()=>{
          if(version!==outputVersion)return;
          const buffer=dom('canvas');
          buffer.width=image.naturalWidth*devicePixelRatio;
          buffer.height=image.naturalHeight*devicePixelRatio;
          buffer.getContext('2d').drawImage(image,0,0,buffer.width,buffer.height);
          buffer.toBlob(blob=>{
            if(version!==outputVersion)return;
            download(blob,'image/png','png');
            const preview=dom('img');
            preview.src=outputUrl;preview.alt='Graphviz PNG';preview.width=image.naturalWidth;
            $('#text').append(preview);
          });
        };
        image.onerror=()=>showError(new Error('Could not create PNG.'));
        image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(rendered);
        result=image;
      }else{
        result=renderer.render(source,{engine:activeEngine,format:kind});
        if(result.status!=='success')throw new Error(result.errors[0]?.message||'Could not create '+kind+' output.');
        $('#text').textContent=result.output;
        download(result.output,({json:'application/json',ps:'application/postscript'})[kind]||'text/plain;charset=utf-8',kind);
      }
      api.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
    }catch(err){showError(err)}
  }
  engine.onchange=()=>{persist();renderGraph()};
  format.onchange=()=>{raw.checked=false;updateOutput()};
  raw.onchange=updateOutput;
  editor.session.on('change',()=>{
    if (loading)return;
    clearTimeout(renderTimer);
    $('#edit-status').textContent='Rendering…';
    $('#download').removeAttribute('href');
    renderTimer=setTimeout(renderGraph,280);
    persist();
  });
  editor.session.setValueAndRenderGraphImmediately=value=>{
    editor.session.setValue(value);
    renderGraph();
  };

  function loadReview(state, startup=false) {
    if(!state||typeof state.dot!=='string')throw new Error('Choose a Graphviz review JSON or DOT file.');
    loading=true;
    clearTimeout(renderTimer);renderTimer=null;
    graph=new Map(); links=[];
    pan?.destroy();pan=null;current=null;rendered=null;
    canvas.replaceChildren();
    $('#text').replaceChildren();
    $('#counts').textContent='';
    selected=state.selected??null;
    notes=new Map(Object.entries(state.notes||{}));
    engine.value=state.engine||'dot';
    const invalidEngine=!engine.value;
    if(invalidEngine)engine.value='dot';
    name=state.name||'graph.dot';
    $('#filename').lastChild.textContent=name;
    format.value=startup&&params.get('format')?params.get('format'):'svg';
    const invalidFormat=!format.value;
    if(invalidFormat)format.value='svg';
    raw.checked=false;
    editor.setValue(state.dot,-1);
    displayCursor();
    initialChoice=state.selected===undefined;
    loading=false;
    options();showNode();
    if(!startup) {
      history.replaceState(null,'',location.pathname);
      clearTimeout(persist.timer);
      reviewLink=false;
      showView(lastView);
      $('#open-dialog').close();
    }
    persist();
    renderGraph();
    if(invalidEngine)status('Unknown engine. Using dot.');
    if(invalidFormat)status('Unknown format. Using SVG.');
  }
  $('#open').onclick=()=>{$('#file-error').textContent='';$('#open-dialog').showModal()};
  $('#choose').onclick=()=>$('#file').click();
  $('#dependencies').onclick=()=>loadReview({dot:sample,name:'dependencies.dot'});
  $('#original').onclick=()=>loadReview({dot:original,name:'example.dot'});
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    try{
      const contents=await file.text();
      if(file.name.toLowerCase().endsWith('.json')||contents.trim().startsWith('{'))loadReview(JSON.parse(contents));
      else loadReview({dot:contents,name:file.name});
    }catch(err){$('#file-error').textContent=err.message}
    e.target.value='';
  };
  $('#save').onclick=()=>{
    const a=dom('a');
    if(fileURL)URL.revokeObjectURL(fileURL);
    fileURL=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));
    a.href=fileURL;
    a.download=name.replace(/\.(gv|dot|txt)$/i,'')+'.review.json';
    a.click();
    status('Review file downloaded');
  };
  $('#share').onclick=()=>{
    $('#shareurl').value=reviewURL();
    $('#copy').innerHTML=icon('copy')+'Copy link';
    $('#share-dialog').showModal();
    $('#shareurl').select();
  };
  $('#shareurl').onclick=e=>e.target.select();
  $('#copy').onclick=async()=>{
    const field=$('#shareurl');
    field.select();
    try {
      await navigator.clipboard.writeText(field.value);
    }catch {
      if(!document.execCommand('copy'))return;
    }
    $('#copy').innerHTML=icon('check')+'Copied';
  };
  all('[data-close]').forEach(button=>button.onclick=()=>button.closest('dialog').close());
  async function fromURL(){
    const q=new URLSearchParams(location.search);
    const state={engine:q.get('engine')||'dot',name:'graph.dot'};
    reviewLink=true;
    if(q.has('raw')) state.dot=q.get('raw');
    else if(q.has('compressed')){
      state.dot=unpack(q.get('compressed'));
      if(location.hash.startsWith('#review=')){
        const {notes,selected,name}=JSON.parse(unpack(location.hash.slice(8)));
        Object.assign(state,{notes,selected,name});
      }
    }else if(q.has('url')){
      const url=new URL(q.get('url'),location.href);
      if(url.origin!==location.origin)throw new Error('Open a local DOT file from the Open menu.');
      const response=await fetch(url);
      if(!response.ok)throw new Error('Cannot open this DOT file.');
      state.dot=await response.text();
    }else if(location.hash.length>1)state.dot=decodeURIComponent(location.hash.slice(1));
    else {
      reviewLink=false;
      let saved;
      if (!q.has('engine')&&!q.has('format')&&!q.has('presentation')){
        try{saved=JSON.parse(localStorage.getItem(key))}catch{}
      }
      return saved||{dot:sample,name:'dependencies.dot',engine:state.engine};
    }
    return state;
  }
  Object.assign(api,{editor,reviewElement:canvas,show_error:showError});
  if(!api.dispatchEvent(new Event('startup',{cancelable:true})))return;
  let view=narrow.matches?'diagram':'split';
  if(params.has('presentation')){
    const features=params.get('presentation').split(',');
    view='diagram';
    document.body.classList.add('presentation');
    if(!features.includes('editable'))document.body.classList.add('hide-editor-toggle');
    for(const s of features)if(/^(show-|hide-)\S+$/.test(s))document.body.classList.add(s);
  }
  showView(view);
  fromURL().then(state=>loadReview(state,true)).catch(showError);
  window.onpopstate=()=>fromURL().then(state=>loadReview(state,true)).catch(showError);
})();
