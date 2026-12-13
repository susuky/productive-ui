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

  const $ = s => document.querySelector(s);
  const root = document.documentElement, params = new URLSearchParams(location.search);
  const editor = ace.edit('editor'), reviewer = $('#review'), stage = $('#stage');
  const engine = $('#engine select'), format = $('#format select'), raw = $('#raw input');
  const picker = $('#nodes'), note = $('#note'), download = $('#download');
  const mobile = matchMedia('(max-width:850px)'), presenting = params.has('presentation');
  const scale = window.devicePixelRatio || 1;
  const initial = editor.getValue(), key = 'GraphvizOnline.notes:' + location.pathname;
  const vizReady = Viz.instance();
  let graph = null, notes = new Map(), historyByNode = new Map(), selected = null;
  let trail = [], depth = false, direction = 'both', viewport = null, panZoom = null;
  let renderTimer, saveTimer, flashTimer, revision = 0, updating = false, current = false;
  let previousNote = '', lastDoc = '', lastEngine, memoryOnly = false, pendingCursor;
  let marks = new Map(), edges = [], resizing = false, dirtyView = false;
  editor.setTheme('ace/theme/twilight');
  editor.session.setMode('ace/mode/dot');
  editor.setShowPrintMargin(false);
  editor.setOption('wrap', true);
  editor.renderer.setPadding(10);
  editor.renderer.setScrollMargin(11,16);
  editor.textInput.getElement().setAttribute('aria-label','Edit DOT source');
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



  function flash(message) {
    clearTimeout(flashTimer);
    $('#status').hidden=false;
    $('#status').textContent=message;
    flashTimer=setTimeout(()=>$('#status').hidden=true,4200);
  }
  function show_error(error) {
    $('#error').textContent=(error.message || String(error)) + (graph?' · Showing last valid graph.':'');
    $('#error').hidden=false;
    current=false;
    download.removeAttribute('href');
    download.setAttribute('aria-disabled','true');
    $('#share').disabled=true;
    if (mobile.matches && !root.classList.contains('editor-collapsed')) flash(error.message || String(error));
  }
  function updateCursor() {
    const p=editor.getCursorPosition();
    $('#cursor').textContent='Ln '+(p.row+1)+'   Col '+(p.column+1);
  }
  editor.selection.on('changeCursor',updateCursor);
  updateCursor();

  function setEditor(show){
    root.classList.toggle('editor-collapsed',!show);
    $('#toggle-btn').setAttribute('aria-pressed',show);
    $('#toggle-btn').title=show?'Show graph without editor':'Show DOT editor';
    $('#toggle-btn span').textContent=mobile.matches && show?'Graph':'Editor';
    editor.resize(true);
    if(show && pendingCursor) {
      editor.moveCursorToPosition(pendingCursor.cursor);
      editor.session.setScrollTop(pendingCursor.scroll || 0);
      pendingCursor = null;
    }
  }
  $('#toggle-btn').onclick=()=>{
    const show=root.classList.contains('editor-collapsed');
    setEditor(show);
    if(show) editor.focus();
  };
  if(presenting){
    root.classList.add('presentation','hide-editor-toggle');
    for(const o of params.get('presentation').split(',')){
      if(o==='editable')root.classList.remove('hide-editor-toggle');
      if(/^(show|hide)-[a-z]+$/.test(o)) root.classList.add(o);
    }
  }
  setEditor(!mobile.matches && !presenting);
  mobile.onchange=()=>setEditor(!mobile.matches && !presenting);
  const splitter=$('#splitter');
  function width(w){
    const pct=Math.max(16,Math.min(70,100-50000/innerWidth,w));
    root.style.setProperty('--editor-width',pct+'%');
    splitter.setAttribute('aria-valuenow',Math.round(pct));
  }
  splitter.setAttribute('aria-valuenow','30');
  splitter.ondblclick=()=>width(50);
  splitter.onpointerdown=e=>{splitter.setPointerCapture(e.pointerId);e.preventDefault()};
  splitter.onpointermove=e=>{if(splitter.hasPointerCapture(e.pointerId))width(e.clientX/innerWidth*100)};
  splitter.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();width(+splitter.getAttribute('aria-valuenow')+(e.key==='ArrowLeft'?-3:3));
    }
  };
  new ResizeObserver(()=>editor.resize(true)).observe($('#editor-pane'));

  // Graphviz's object numbers refer to both clusters and nodes. Use the
  // renderer’s own endpoints, including implicit, quoted and ported nodes.
  function topology(viz, source, layout) {
    const data=JSON.parse(viz.renderString(source,{engine:layout,format:'json'}));
    const nodes=new Map(), groups=new Map();
    const objects=data.objects || [];
    for(const o of objects.slice(0,data._subgraph_cnt || 0)){
      if(o.label)for(const id of o.nodes || [])groups.set(id,o.label);
    }
    for(const o of objects.slice(data._subgraph_cnt || 0)){
      const name=o.name;
      const label=o.label===undefined||o.label==='\\N'?name:o.label.replace(/\\[nlr]/g,' ');
      nodes.set(name,{name,label,group:groups.get(o._gvid),before:[],after:[]});
    }
    const connections=[];
    function connect(a,b,e) {
      const edge={a,b,num:e._gvid,label:e.label || ''};
      nodes.get(a)?.after.push(edge);
      nodes.get(b)?.before.push(edge);
      connections.push(edge);
    }
    for(const edge of data.edges || []){
      const a=objects[edge.tail].name,b=objects[edge.head].name;
      connect(a,b,edge);
      if(!data.directed && a!==b)connect(b,a,edge);
    }
    return {name:data.name,nodes,connections,directed:data.directed,count:(data.edges||[]).length};
  }

  function reachable(side){
    const seen=new Set([selected]), links=new Set(), found=new Map();
    const queue=[[selected,0]];
    for(const [name,n] of queue){
      for(const edge of graph.nodes.get(name)?.[side] || []){
        const next=side==='before'?edge.a:edge.b;
        links.add(edge.num);
        if(!seen.has(next) || (next===selected && n===0)){
          found.set(next,{distance:n+1,via:edge.label});
          if(depth && !seen.has(next))queue.push([next,n+1]);
          seen.add(next);
        }
      }
    }
    return {found,links};
  }
  const elem=(tag,str)=>{const el=document.createElement(tag);el.textContent=str;return el};
  const caption=n=>n.label+' · '+n.name+(n.group?' · '+n.group:'');
  function populate(){
    picker.replaceChildren();
    function add(id,text){
      const option=new Option((notes.has(id)?'● ':'')+text,id);
      picker.add(option);
    }
    for(const n of graph.nodes.values())add(n.name,caption(n));
    for(const id of notes.keys())if(!graph.nodes.has(id))add(id,'Removed · '+id);
    picker.disabled=!picker.length;
    if(selected!==null)picker.value=selected;
  }
  function renderList(container, items, other, side) {
    container.replaceChildren();
    const button=container.previousElementSibling;
    button.querySelector('b').textContent=items.size;
    button.setAttribute('aria-pressed',direction===side);
    button.title=direction===side?'Show both directions':'Highlight '+(side==='before'?'incoming':'outgoing')+' paths';
    for(const [id,{distance,via}] of items){
      const n=graph.nodes.get(id);
      const linked=elem('button','');
      linked.dataset.id=id;
      const extra=distance>1?' · '+distance+' hops':via?' · '+via:'';
      const loop=other.has(id)&&graph.directed;
      linked.append(elem('span',(loop?'↻ ':'')+n.label+extra),elem('code',id));
      linked.title=caption(n)+extra+(loop?' · Return path':'');

      linked.onclick=()=>select(id,true,true);
      container.append(linked);
    }
    if(!items.size)container.append(elem('p',graph.nodes.has(selected)?'None':'—'));
  }
  function reflect(){
    if(!graph)return;
    const node=graph.nodes.get(selected);
    $('#picked').textContent=node?.label ?? (selected===null?'No nodes':'Removed');
    $('#id').textContent=selected ?? '';
    $('.picker').title=node?caption(node):selected || '';
    $('#back').disabled=!trail.length;
    $('#direct').setAttribute('aria-pressed',!depth);
    $('#paths').setAttribute('aria-pressed',depth);
    $('#locate').disabled=!node;
    const before=reachable('before'),after=reachable('after');
    renderList($('#from'),before.found,after.found,'before');
    renderList($('#to'),after.found,before.found,'after');
    function paint(el,incoming,outgoing){
      const a=incoming && direction!=='after',b=outgoing && direction!=='before';
      el.classList.toggle('before',a&&!b);
      el.classList.toggle('after',b&&!a);
      el.classList.toggle('both',a&&b);
    }
    for(const [id,el] of marks) {
      paint(el,before.found.has(id),after.found.has(id));
      el.classList.toggle('active',id===selected);
      el.setAttribute('aria-pressed',id===selected);
      el.querySelector('.notemark').classList.toggle('visible',notes.has(id));
    }
    for(const [num,el] of edges)paint(el,before.links.has(num),after.links.has(num));
    updateNote();
  }
  function select(id,push=true,focus=false){
    commitNote();
    if(selected!==id && selected!==null && push)trail.push(selected);
    selected=id;
    populate();
    reflect();
    if(!isVisible(id))locate(id);
    if(focus)picker.focus({preventScroll:true});
    save();
  }
  picker.onchange=()=>select(picker.value);
  $('#back').onclick=()=>select(trail.pop(),false,true);
  $('#direct').onclick=()=>{depth=false;reflect();save()};
  $('#paths').onclick=()=>{depth=true;reflect();save()};
  for(const [selector,side] of [['#incoming','before'],['#outgoing','after']]){
    $(selector).onclick=()=>{
      direction=direction===side?'both':side;
      reflect();save();
    };
  }

  // Keep the live native textarea intact during a composition. A blur
  // commits one editable session to the history for that exact DOT ID.
  function noteHistory(){
    if(!historyByNode.has(selected))historyByNode.set(selected,{undo:[],redo:[]});
    return historyByNode.get(selected);
  }
  function noteStatus(){
    const h=noteHistory();
    $('#undo').disabled=!h.undo.length && note.value===previousNote;
    $('#redo').disabled=!h.redo.length || note.value!==previousNote;
    $('#saved').textContent=memoryOnly?'In memory':note.value?'Saved':'';
  }
  function updateNote(){
    const value=notes.get(selected) || '';
    if(note.dataset.node!==String(selected)||note.value!==value){
      note.dataset.node=String(selected);
      previousNote=note.value=value;
    }
    note.disabled=selected===null;
    note.placeholder=selected===null?'Select a node':'Add a note for '+selected+'…';
    note.setAttribute('aria-label','Note for '+(selected??'selected node'));
    noteStatus();
  }
  function commitNote(){
    if(selected===null||note.value===previousNote)return;
    const h=noteHistory();
    h.undo.push(previousNote);h.redo=[];
    previousNote=note.value;
    noteStatus();
  }
  function editNote(){
    if(selected===null)return;
    const marked=notes.has(selected);
    if(note.value)notes.set(selected,note.value);else notes.delete(selected);
    if(marked!==notes.has(selected)){
      marks.get(selected)?.querySelector('.notemark').classList.toggle('visible',notes.has(selected));
      populate();
    }
    save();
    noteStatus();
  }
  note.oninput=editNote;note.onblur=commitNote;
  for(const action of ['undo','redo'])$('#'+action).onclick=()=>{
    commitNote();
    const h=noteHistory();
    if(!h[action].length)return;
    h[action==='undo'?'redo':'undo'].push(previousNote);
    previousNote=note.value=h[action].pop();
    editNote();note.focus();
  };

  function isVisible(id){
    const mark=marks.get(id);
    if(!mark)return true;
    const r=mark.getBoundingClientRect(), frame=reviewer.getBoundingClientRect();
    return r.left>frame.left && r.right<frame.right && r.top>frame.top && r.bottom<frame.bottom;
  }
  function locate(id){
    const mark=marks.get(id);
    if(!panZoom || !mark)return;
    const v=reviewer.getBoundingClientRect(),r=mark.getBoundingClientRect();
    panZoom.panBy({x:v.left+v.width/2-r.left-r.width/2,y:v.top+v.height/2-r.top-r.height/2});
  }
  function view(){
    if(!panZoom || !dirtyView || !reviewer.clientWidth)return viewport;
    const {realZoom:z,width,height}=panZoom.getSizes(), p=panZoom.getPan();
    return {z,x:(width/2-p.x)/z,y:(height/2-p.y)/z};
  }
  function restoreView(v){
    if(!panZoom || !reviewer.clientWidth)return;
    resizing=true;
    panZoom.resize();
    const s=panZoom.getSizes(), ratio=panZoom.getZoom()/s.realZoom;
    if(v){
      panZoom.zoom(v.z*ratio);
      const z=panZoom.getSizes().realZoom;
      panZoom.pan({x:s.width/2-v.x*z,y:s.height/2-v.y*z});
    }else{
      panZoom.fit().zoomBy(.93).center();
      if(!presenting && mobile.matches && panZoom.getSizes().realZoom<.94 && marks.has(selected)){
        const selectedLabel=graph.nodes.get(selected).label;
        const same=[...marks].filter(([id])=>graph.nodes.get(id).label===selectedLabel);
        panZoom.zoom((s.width<355?.87:.99)*ratio);
        setTimeout(()=>{
          if(dirtyView || !panZoom || !marks.has(selected))return;
          const rects=same.map(([,m])=>m.getBoundingClientRect());
          const left=Math.min(...rects.map(r=>r.left)),right=Math.max(...rects.map(r=>r.right));
          const top=Math.min(...rects.map(r=>r.top)),bottom=Math.max(...rects.map(r=>r.bottom));
          if(right-left>s.width-12 || bottom-top>s.height-28)return locate(selected);
          const v=reviewer.getBoundingClientRect();
          panZoom.panBy({x:v.left+(v.width-left-right)/2,y:v.top+(v.height-top-bottom)/2-7});
        },75);
      }
    }
    resizing=false;
  }
  function changed(){
    if(!resizing && current && panZoom){
      dirtyView=true;
      clearTimeout(saveTimer);
      saveTimer=setTimeout(()=>{viewport=view();save()},120);
    }
  }
  new ResizeObserver(()=>{if(panZoom && reviewer.clientWidth)restoreView(viewport)}).observe(reviewer);
  $('#fit').onclick=()=>{
    if(!panZoom)return;
    panZoom.fit().zoomBy(.93).center();changed();
  };
  $('#minus').onclick=()=>panZoom?.zoomOut();
  $('#plus').onclick=()=>panZoom?.zoomIn();
  $('#locate').onclick=()=>locate(selected);

  function wireSVG(result){
    reviewer.append(result);
    for(const el of result.querySelectorAll('g.node')){
      const id=el.querySelector('title')?.textContent;
      if(!graph.nodes.has(id))continue;
      marks.set(id,el);
      const box=el.getBBox(), pin=document.createElementNS('http://www.w3.org/2000/svg','circle');
      pin.classList.add('notemark');
      pin.setAttribute('cx',box.x+box.width*.88);pin.setAttribute('cy',box.y+box.height*.13);
      pin.setAttribute('r',4.7);
      el.append(pin);
      el.setAttribute('role','button');el.setAttribute('tabindex','0');
      el.setAttribute('aria-label',caption(graph.nodes.get(id)));
      el.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();select(id)}
      });
      el.addEventListener('focus',()=>{if(!isVisible(id))locate(id)});
      let start;
      el.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});
      el.addEventListener('click',e=>{
        if(e.detail && start && Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)return;
        if(!e.target.closest('a'))select(id);
      });
    }
    const arrow=graph.directed?'->':'--';
    const byPair=new Map(graph.connections.map(c=>[c.a+arrow+c.b,c.num]));
    const order=[...new Set(graph.connections.map(c=>c.num))];
    result.querySelectorAll('g.edge').forEach((el,i)=>{
      const title=el.querySelector('title')?.textContent;
      edges.push([byPair.get(title) ?? order[i],el]);
    });
    resizing=true;
    panZoom=svgPanZoom(result,{
      zoomEnabled:true,controlIconsEnabled:false,fit:true,center:true,minZoom:.02,maxZoom:250,zoomScaleSensitivity:.26,
      onPan:changed,onZoom:changed,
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
    resizing=false;
    restoreView(viewport);
  }

  function snapshot(){
    return {
      version:1,dot:editor.getValue(),engine:engine.value,format:format.value,raw:raw.checked,
      notes:Object.fromEntries(notes),selected,depth,direction,trail:trail.slice(-60),
      view:view(),cursor:pendingCursor?.cursor || editor.getCursorPosition(),
      scroll:pendingCursor?.scroll ?? editor.session.getScrollTop()
    };
  }
  function save(){
    if(updating || !graph)return;
    const doc=snapshot();
    const event=new Event('updateState',{cancelable:true});
    GraphvizOnline.dispatchEvent(event);
    if(event.defaultPrevented)return;
    const saved={...doc,history:Array.from(historyByNode)};
    try{
      localStorage.setItem(key,JSON.stringify(saved));
      memoryOnly=false;
    }catch(e){
      if(!memoryOnly)flash('Storage unavailable. Use Share to save a copy.');
      memoryOnly=true;
    }
    try{
      const updated=new URL(location.href);
      updated.searchParams.set('engine',doc.engine);
      updated.searchParams.delete('raw');updated.searchParams.delete('compressed');updated.searchParams.delete('url');
      if(doc.format==='svg')updated.searchParams.delete('format');else updated.searchParams.set('format',doc.format);
      updated.hash=encodeURIComponent(doc.dot);
      const push=history.state?.doc && history.state.doc.dot!==doc.dot && current;
      history[push?'pushState':'replaceState']({doc:saved,content:updated.hash.slice(1),engine:doc.engine},'',updated);
    }catch(e){/* The downloadable copy also works for large documents. */}
  }
  function downloadAs(blob,name){
    const link=elem('a','');link.href=URL.createObjectURL(blob);link.download=name;link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  }
  function setDownload(data,ext,kind){
    if(download.href.startsWith('blob:'))URL.revokeObjectURL(download.href);
    download.href=kind?URL.createObjectURL(new Blob([data],{type:kind})):data;
    download.download='graphviz.'+ext;
    download.title='Download '+ext.toUpperCase();
    download.setAttribute('aria-label',download.title);
    download.removeAttribute('aria-disabled');
  }
  $('#download-dot').onclick=()=>downloadAs(new Blob([editor.getValue()],{type:'text/plain'}),$('#filename').textContent);
  function checkView(v){
    return v && [v.x,v.y,v.z].every(Number.isFinite) && v.z>0?v:null;
  }
  function validOption(control,value){return Array.from(control.options).some(o=>o.value===value)}
  function validate(d){
    if(!d || d.version!==1 || typeof d.dot!=='string' || !d.notes || Array.isArray(d.notes) || typeof d.notes!=='object' ||
      Object.values(d.notes).some(x=>typeof x!=='string') || !validOption(engine,d.engine) || !validOption(format,d.format) ||
      (d.selected!=null && typeof d.selected!=='string'))throw Error('Invalid graph notes file. Choose a graph notes JSON or DOT file.');
    return d;
  }
  function install(doc,local=false){
    updating=true;
    window.clearTimeout(renderTimer);
    clearTimeout(saveTimer);
    revision++;
    current=false;
    panZoom?.destroy();panZoom=null;
    marks.clear();edges=[];
    graph=null;
    engine.value=doc.engine;format.value=doc.format;raw.checked=!!doc.raw;
    notes=new Map(Object.entries(doc.notes));
    historyByNode=new Map(local?doc.history:[]);
    trail=Array.isArray(doc.trail)?doc.trail.filter(id=>typeof id==='string'):[];
    selected=doc.selected ?? null;
    previousNote=note.value=notes.get(selected)||'';
    depth=!!doc.depth;direction=['before','after'].includes(doc.direction)?doc.direction:'both';
    viewport=checkView(doc.view);dirtyView=!!viewport;
    editor.setValue(doc.dot,-1);
    if(doc.cursor && Number.isInteger(doc.cursor.row)&&Number.isInteger(doc.cursor.column)){
      pendingCursor={cursor:doc.cursor,scroll:Number(doc.scroll)||0};
      if($('#editor-pane').clientWidth)setEditor(true);
    }else pendingCursor=null;
    updating=false;
    renderGraph();
  }
  function blank(dot){
    return {version:1,dot,engine:'dot',format:'svg',notes:{},selected:dot===initial?'review_design':null};
  }
  async function renderGraph(){
    clearTimeout(renderTimer);
    const token=++revision;
    current=false;
    const source=editor.getValue(),layout=engine.value,type=format.value;
    $('#share').disabled=true;
    raw.disabled=type!=='svg';
    try{
      const viz=await vizReady;
      if(token!==revision)return;
      const options={engine:layout,format:type};
      const visual=type==='svg'||type==='png';
      const result=visual?viz.renderSVGElement(source,{engine:layout}):viz.render(source,options);
      if(result.status && result.status!=='success')throw Error(result.errors?.[0]?.message||'Unable to render this graph.');
      const unchanged=graph && source===lastDoc && lastEngine===layout;
      const next=unchanged?graph:topology(viz,source,layout);
      if(graph && !unchanged && (lastEngine!==layout || !next.nodes.has(selected))){
        viewport=null;dirtyView=false;
      }else if(panZoom)viewport=view();
      panZoom?.destroy();panZoom=null;marks.clear();edges=[];
      graph=next;lastDoc=source;lastEngine=layout;
      if(!graph.nodes.has(selected)&&!notes.has(selected))selected=graph.nodes.keys().next().value??null;
      trail=trail.filter(id=>graph.nodes.has(id)||notes.has(id));
      $('#filename').textContent=(graph.name?.startsWith('%')?'graph':graph.name || 'graph')+'.dot';
      $('#summary').textContent=graph.nodes.size+' nodes  ·  '+graph.count+' edges';
      $('#error').hidden=true;
      GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
      reviewer.replaceChildren();
      const svg=visual?new XMLSerializer().serializeToString(result):'';
      $('#zoom').hidden=$('#locate').hidden=type!=='svg'||raw.checked;
      if(type==='svg')setDownload(svg,type,'image/svg+xml;charset=utf-8');
      if(type==='svg'&&!raw.checked)wireSVG(result);
      else if(type==='png'){
        const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
        const image=await new Promise((resolve,reject)=>svgXmlToImage(src,(err,img)=>err?reject(Error('PNG conversion failed.')):resolve(img)));
        if(token!==revision)return;
        image.alt=graph.name+' graph';reviewer.append(image);
        setDownload(image.src,type);
      }else{
        const text=elem('pre',visual?svg:result.output);text.id='text';
        reviewer.append(text);
        if(!visual)setDownload(result.output,type,type==='json'?'application/json':'text/plain');
      }
      populate();reflect();
      current=true;$('#share').disabled=false;save();
    }catch(error){if(token===revision)show_error(error)}
  }
  Object.assign(GraphvizOnline,{editor,reviewElement:reviewer,show_error});
  editor.session.setValueAndRenderGraphImmediately=value=>{
    editor.session.setValue(value);renderGraph();
  };
  editor.session.on('change',()=>{
    if(updating)return;
    current=false;revision++;
    $('#share').disabled=true;
    download.removeAttribute('href');download.setAttribute('aria-disabled','true');
    clearTimeout(renderTimer);renderTimer=setTimeout(renderGraph,320);
  });
  for(const el of [engine,format,raw])el.onchange=renderGraph;
  window.onpopstate=e=>{if(e.state?.doc)install(e.state.doc,true)};
  window.addEventListener('pagehide',()=>{if(current)save()});

  const dialog=$('#handoff'),link=$('#shareurl');
  $('#share').onclick=()=>{
    commitNote();
    const {dot,...state}=snapshot();
    const url=new URL(location.href);
    url.searchParams.set('compressed',LZString.compressToEncodedURIComponent(dot));
    url.hash='notes='+LZString.compressToEncodedURIComponent(JSON.stringify(state));
    link.value=url.toString();
    $('#shareinfo').textContent=$('#filename').textContent+' · '+notes.size+(notes.size===1?' note':' notes')+(selected!==null?' · Reading '+selected:'');
    $('#copy').textContent='Copy link';dialog.showModal();link.select();
  };
  link.onclick=()=>link.select();
  $('#copy').onclick=async()=>{
    link.select();
    try{await navigator.clipboard.writeText(link.value);$('#copy').textContent='Copied'}
    catch(e){$('#copy').textContent=document.execCommand('copy')?'Copied':'Select & copy'}
  };
  $('#bundle').onclick=()=>downloadAs(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),'graph-notes.json');
  for (const id of ['#load','#import'])$(id).onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    e.target.value='';
    dialog.close();
    try{
      const text=await file.text();
      const doc=file.name.toLowerCase().endsWith('.json') || text.trim().startsWith('{')?validate(JSON.parse(text)):blank(text);
      const viz=await vizReady;
      topology(viz,doc.dot,doc.engine);
      install(doc);
      if(mobile.matches)setEditor(false);
      flash('Opened '+file.name);
    }catch(err){flash('Could not open file. '+err.message)}
  };
  async function startup(){
    const event=new Event('startup',{cancelable:true});
    GraphvizOnline.dispatchEvent(event);if(event.defaultPrevented)return;
    let doc=blank(initial),local=false;
    try{
      if(history.state?.doc){doc=history.state.doc;local=true}
      else if(params.has('raw'))doc=blank(params.get('raw'));
      else if(params.has('compressed')){
        const dot=LZString.decompressFromEncodedURIComponent(params.get('compressed'));
        doc=location.hash.startsWith('#notes=')?
          validate({...JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(7))),dot}):blank(dot);
      }else if(params.has('url')){
        const response=await fetch(params.get('url'));
        if(!response.ok)throw Error('Could not open DOT URL. '+response.status);
        doc=blank(await response.text());
      }else if(location.hash.length>1)doc=blank(decodeURIComponent(location.hash.substring(1)));
      else if(!location.search){
        try{const stored=localStorage.getItem(key);if(stored){doc=validate(JSON.parse(stored));local=true}}catch(e){}
      }
      for(const [name,field] of [['engine',engine],['format',format]]){
        if(params.has(name)){
          if(validOption(field,params.get(name)))doc[name]=params.get(name);
          else flash('Unknown '+name+'. Using '+doc[name]+'.');
        }
      }
      install(doc,local);
    }catch(err){install(blank(initial));flash(err.message)}
  }
  startup();

})(document);
