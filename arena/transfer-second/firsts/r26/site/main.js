'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const app = globalThis.GraphvizOnline ??= new EventTarget();
  const editor = ace.edit('editor');
  editor.setTheme('ace/theme/twilight');
  editor.session.setMode('ace/mode/dot');
  editor.setOptions({showPrintMargin:false, tabSize:2, wrap:true});
  editor.textInput.getElement().setAttribute('aria-label', 'DOT source');
  const original = editor.getValue(), root = document.documentElement;
  const review = $('review'), engine = $('engine').querySelector('select');
  const format = $('format').querySelector('select'), raw = $('raw').querySelector('input');
  const mobile = matchMedia('(max-width:760px)');
  const vizReady = Viz.instance();
  let selected = null, trail = [], notes = new Map(), drafts = new Map(), undo = new Map();
  let nodes = new Map(), edges = [], directed = true;
  let viewport = null, pz = null, lastSize, first = true, restoring = false;
  let timer, saveTimer, generation = 0, initialized = false;
  const param = new URLSearchParams(location.search);
  const presentation = param.has('presentation');
  if (presentation) {
    root.classList.add('hide-editor-toggle');
    for (const opt of param.get('presentation').split(',')) {
      if (/^(hide|show)-[a-z]+$/.test(opt)) root.classList.add(opt);
      if (opt === 'editable') root.classList.remove('hide-editor-toggle');
    }
  }
  const displayEditor = on => {
    root.classList.toggle('editor-collapsed',!on);
    $('toggle-btn').setAttribute('aria-pressed',String(on));
    editor.resize(true);
  };
  displayEditor(!mobile.matches && !presentation);
  $('toggle-btn').onclick = () => {
    displayEditor(root.classList.contains('editor-collapsed'));
    if (!root.classList.contains('editor-collapsed')) editor.focus();
    persist();
  };
  mobile.addEventListener('change',()=>displayEditor(!mobile.matches&&!presentation));
  $('splitter').ondblclick = () => root.style.setProperty('--editor-width','50%');
  $('splitter').onpointerdown = e => $('splitter').setPointerCapture(e.pointerId);
  $('splitter').onpointermove = e => {
    if ($('splitter').hasPointerCapture(e.pointerId)) {
      root.style.setProperty('--editor-width',Math.min(90,Math.max(10,100*e.clientX/innerWidth))+'%');
    }
  };
  new ResizeObserver(()=>editor.resize()).observe($('editor-pane'));
  const report = message => {
    $('error').hidden=!message;
    $('error').textContent=message || '';
  };
  Object.assign(app,{editor,reviewElement:review,show_error:e=>report(e.message)});
  if (!app.dispatchEvent(new Event('startup',{cancelable:true}))) return;

  function readPosition() {
    if(!pz || !lastSize) return viewport;
    const pan=pz.getPan(), box=pz.getSizes().viewBox, scale=pz.getSizes().realZoom;
    return {
      zoom:pz.getZoom(),
      x:((lastSize.w/2-pan.x)/scale-box.x)/box.width,
      y:((lastSize.h/2-pan.y)/scale-box.y)/box.height
    };
  }
  function applyPosition(pos) {
    lastSize={w:review.clientWidth,h:review.clientHeight};
    if(!lastSize.w || !lastSize.h) return;
    pz.resize().fit().center();
    if(pos && Number.isFinite(pos.zoom) && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
      pz.zoom(pos.zoom);
      const {viewBox:b,realZoom:z}=pz.getSizes();
      pz.pan({x:lastSize.w/2-(b.x+b.width*pos.x)*z,y:lastSize.h/2-(b.y+b.height*pos.y)*z});
    } else {
      pz.zoom(.91).center();
    }
  }
  function center(force=true) {
    const group=nodes.get(selected)?.g;
    if(!group || !pz)return;
    const rect=review.getBoundingClientRect(), n=group.getBoundingClientRect();
    const tool=$('zoom').getBoundingClientRect();
    if(n.right>tool.left && n.bottom>tool.top)force=true;
    if(!force && n.left>=rect.left+4 && n.right<=rect.right-4 && n.top>=rect.top+4 && n.bottom<=rect.bottom-4) return;
    pz.panBy({x:rect.left+rect.width/2-n.left-n.width/2,y:rect.top+rect.height/2-n.top-n.height/2});
  }
  new ResizeObserver(()=>{
    if(!pz || !review.clientWidth || !review.clientHeight)return;
    if(lastSize?.w===review.clientWidth && lastSize?.h===review.clientHeight)return;
    applyPosition(readPosition());
  }).observe(review);
  $('minus').onclick=()=>pz?.zoomOut();
  $('plus').onclick=()=>pz?.zoomIn();
  $('fit').onclick=()=>applyPosition(null);
  $('center').onclick=()=>center();

  function snapshot() {
    return {version:1,dot:editor.getValue(),engine:engine.value,format:format.value,raw:raw.checked,
      selected,trail,notes:[...notes],drafts:[...drafts],view:readPosition(),
      direction:$('trace').value,all:$('deep').checked,cursor:editor.getCursorPosition(),
      scroll:editor.session.getScrollTop(),editorOpen:!root.classList.contains('editor-collapsed'),phone:mobile.matches};
  }
  function projectLink(data) {
    const u=new URL(location.pathname,location.origin);
    if(presentation)u.searchParams.set('presentation',param.get('presentation'));
    u.searchParams.set('engine',data.engine);
    u.hash='project='+LZString.compressToEncodedURIComponent(JSON.stringify(data));
    return u.href;
  }
  function persist(push=false) {
    if(!initialized||restoring)return;
    clearTimeout(saveTimer);
    if(!app.dispatchEvent(new Event('updateState',{cancelable:true})))return;
    const data=snapshot();
    try {
      history[push?'pushState':'replaceState']({engine:data.engine,content:encodeURIComponent(data.dot)},'',projectLink(data));
    } catch {
      $('saved').textContent='Use Share to save a file';
    }
  }
  function schedule(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>persist(),250)}
  window.addEventListener('pagehide',()=>persist());
  function paint() {
    const incoming=new Map(), outgoing=new Map(), incomingEdges=new Set(), outgoingEdges=new Set();
    function walk(reverse,visits,visitedEdges) {
      const queue=[selected], seen=new Set(queue);
      for(let i=0;i<queue.length;i++){
        const from=queue[i];
        const list=nodes.get(from)?.[reverse?'incoming':'outgoing'] || [];
        for(const edge of list){
          const id=reverse?edge.src:edge.dst;
          visitedEdges.add(edge);
          if(id===selected && from!==selected)continue;
          if(!visits.has(id))visits.set(id,{depth:(visits.get(from)?.depth||0)+1,labels:[]});
          if(from===selected && edge.label)visits.get(id).labels.push(edge.label);
          if($('deep').checked&&!seen.has(id)){seen.add(id);queue.push(id)}
        }
      }
    }
    walk(true,incoming,incomingEdges);walk(false,outgoing,outgoingEdges);
    function mark(g,input,output){
      if(!g)return;
      const inf=input && $('trace').value!=='out',outf=output && $('trace').value!=='in';
      if(inf||outf)g.dataset.flow=inf&&outf?'loop':inf?'in':'out';
      else delete g.dataset.flow;
    }
    for(const [id,n] of nodes){
      if(!n.g)continue;
      n.g.classList.toggle('active',id===selected);
      n.g.setAttribute('aria-pressed',String(id===selected));
      mark(n.g,id!==selected && incoming.has(id),id!==selected && outgoing.has(id));
      let m=n.g.querySelector('.marker');
      if(notes.has(id)||drafts.has(id)){
        if(!m){
          const b=n.g.getBBox();
          m=document.createElementNS('http://www.w3.org/2000/svg','circle');
          m.setAttribute('class','marker');m.setAttribute('cx',b.x+b.width*.87);
          m.setAttribute('cy',b.y+b.height*.14);m.setAttribute('r',4);
          n.g.append(m);
        }
      }else m?.remove();
    }
    for(const e of edges){
      const incomingEdge=incomingEdges.has(e), outgoingEdge=outgoingEdges.has(e);
      const both=incomingEdge&&outgoingEdge&&$('trace').value==='both';
      mark(e.g,incomingEdge&&(!both||e.src!==selected||e.dst===selected),outgoingEdge&&(!both||e.dst!==selected||e.src===selected));
    }
    function list(container,totals,data,reverse){
      $(totals).textContent=data.size;
      const rows=[];
      for(const [id,info] of data){
        const n=nodes.get(id);
        const row=document.createElement('button'),sub=document.createElement('code');
        const name=n?.label??id;
        row.textContent=(reverse?'← ':'→ ')+name+(notes.has(id)?' •':'');
        sub.textContent=[name!==id?id:'',...info.labels,info.depth>1?info.depth+' hops':''].filter(Boolean).join(' · ');
        if(sub.textContent)row.append(sub);
        row.onclick=()=>choose(id);
        rows.push(row);
      }
      $(container).replaceChildren(...(rows.length?rows:[reverse?'No incoming links':'No outgoing links']));
    }
    list('up','ni',incoming,true);list('down','no',outgoing,false);
  }
  function showNotes(){
    const id=selected, changed=drafts.has(id);
    $('remove').hidden=!notes.has(id);
    $('save').disabled=!changed;
    $('undo').hidden=!changed&&!undo.get(id)?.length;
    $('undo').textContent=changed?'Discard':'Undo';
    $('saved').textContent=changed?'Draft':notes.has(id)?'Saved':'';
    $('save').textContent=changed&&!$('note').value.trim()?'Clear note':'Save note';
  }
  function details(){
    const n=nodes.get(selected);
    $('inspector').hidden=selected===null || $('graphbar').hidden;
    $('back').disabled=!trail.length;
    const opt=[new Option('Select node · '+nodes.size,'')];
    const known=new Set([...nodes.keys(),...notes.keys(),...drafts.keys()]);
    if(selected!==null)known.add(selected);
    for(const id of known){
      const node=nodes.get(id), label=node?.label;
      opt.push(new Option((notes.has(id)||drafts.has(id)?'● ':'')+(label&&label!==id?label+' · ':'')+id+(!node?' · missing':''),String(opt.length)));
      opt.at(-1).nodeID=id;
      opt.at(-1).selected=id===selected;
    }
    $('pick').replaceChildren(...opt);
    $('label').textContent=n?.label??'Missing node';
    $('nodeid').textContent=selected||'';
    $('center').disabled=!n?.g;
    $('note').setAttribute('aria-label','Note for '+selected);
    $('save').title='Save note for '+selected+' (Ctrl / ⌘ + Enter)';
    $('note').placeholder=selected===null?'Add a note…':'Note for '+selected+'…';
    const value=drafts.get(selected)??notes.get(selected)??'';
    if($('note').value!==value)$('note').value=value;
    showNotes();paint();
  }
  function choose(id,record=true){
    if(id!==selected && record && selected!==null)trail.push(selected);
    selected=id; details();
    $('inspector').scrollTop=0;
    $('up').parentElement.scrollTop=0;
    $('down').parentElement.scrollTop=0;
    if(pz && (review.clientHeight!==lastSize.h || review.clientWidth!==lastSize.w))applyPosition(readPosition());
    requestAnimationFrame(()=>center(false));
    persist();
  }
  $('close').onclick=()=>choose(null);
  $('back').onclick=()=>choose(trail.pop()??null,false);
  $('pick').onchange=()=>choose($('pick').selectedOptions[0].nodeID??null);
  $('trace').onchange=$('deep').onchange=()=>{paint();persist()};
  $('note').oninput=()=>{
    if($('note').value===(notes.get(selected)??''))drafts.delete(selected);
    else drafts.set(selected,$('note').value);
    showNotes();schedule();
  };
  function commit(value){
    if(!undo.has(selected))undo.set(selected,[]);
    undo.get(selected).push(notes.get(selected));
    if(value.trim())notes.set(selected,value);else notes.delete(selected);
    drafts.delete(selected);details();persist();
  }
  $('save').onclick=()=>commit($('note').value);
  $('remove').onclick=()=>commit('');
  $('undo').onclick=()=>{
    if(drafts.has(selected))drafts.delete(selected);
    else{
      const prev=undo.get(selected).pop();
      if(prev===undefined)notes.delete(selected);else notes.set(selected,prev);
    }
    details();persist();
  };
  $('note').onkeydown=e=>{
    if((e.metaKey||e.ctrlKey)&&['Enter','s'].includes(e.key)){e.preventDefault();$('save').click()}
  };
  function indexGraph(graph,svg){
    directed=graph.directed;
    nodes=new Map();edges=[];
    const objects=graph.objects||[];
    const groups=new Map(Array.from(svg.querySelectorAll('g.node'),g=>[g.querySelector('title')?.textContent,g]));
    const paths=new Map();
    for(const g of svg.querySelectorAll('g.edge')){
      const name=g.querySelector('title')?.textContent;
      if(!paths.has(name))paths.set(name,[]);
      paths.get(name).push(g);
    }
    for(const o of objects.slice(graph._subgraph_cnt||0)){
      const id=o.name, g=groups.get(id);
      const label=Array.from(g?.querySelectorAll('text')||[],n=>n.textContent).join(' ')||id;
      nodes.set(id,{label,g,incoming:[],outgoing:[]});
      if(!g)continue;
      g.setAttribute('role','button');g.setAttribute('tabindex','0');
      g.setAttribute('aria-label',label===id?id:label+' · '+id);
      let down;
      g.addEventListener('pointerdown',e=>{down=e});
      g.addEventListener('click',e=>{
        if(e.target.closest('a'))return;
        if(e.detail && down && Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>7)return;
        choose(id);
      });
      g.addEventListener('keydown',e=>{
        if(['Enter',' '].includes(e.key)){e.preventDefault();choose(id)}
      });
    }
    for(const obj of graph.edges||[]){
      const src=objects[obj.tail]?.name,dst=objects[obj.head]?.name;
      if(!nodes.has(src)||!nodes.has(dst))continue;
      const link=directed?'->':'--';
      const key=src+(obj.tailport?':'+obj.tailport:'')+link+dst+(obj.headport?':'+obj.headport:'');
      const g=(paths.get(key)||paths.get(src+link+dst))?.shift();
      function add(src,dst){
        const edge={src,dst,g,label:obj.label||''};
        nodes.get(src).outgoing.push(edge);nodes.get(dst).incoming.push(edge);edges.push(edge);
      }
      add(src,dst);
      if(!directed && src!==dst)add(dst,src);
    }
    if(graph.name && graph.name!=='%3')document.title=graph.name+' · Graphviz Online';
    if(first && !presentation){
      selected=[...nodes].sort(([,a],[,b])=>b.incoming.length+b.outgoing.length-a.incoming.length-a.outgoing.length)[0]?.[0]??null;
    }
    first=false;
  }
  function attach(svg){
    pz=svgPanZoom(svg,{
      controlIconsEnabled:false,zoomEnabled:true,minZoom:.08,maxZoom:60,
      onZoom:schedule,onPan:schedule,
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
    applyPosition(viewport);
    const instance=pz;
    if(!viewport && mobile.matches && selected!==null && nodes.get(selected)?.g){
      const label=nodes.get(selected).g.querySelector('text');
      if(label){
        const node=nodes.get(selected);
        const nearby=[node.g,...node.incoming.map(e=>nodes.get(e.src).g),...node.outgoing.map(e=>nodes.get(e.dst).g)].filter(Boolean);
        const boxes=nearby.map(g=>g.getBBox());
        const width=Math.max(...boxes.map(b=>b.x+b.width))-Math.min(...boxes.map(b=>b.x));
        const size=parseFloat(label.getAttribute('font-size')||14);
        const scale=Math.min(15/size,Math.max(11/size,(review.clientWidth-16)/width));
        pz.zoom(Math.max(.91,Math.min(6,.91*scale/pz.getSizes().realZoom)));
        requestAnimationFrame(()=>{
          if(pz!==instance)return;
          const area=review.getBoundingClientRect();
          const positions=nearby.map(g=>g.getBoundingClientRect());
          const left=Math.min(...positions.map(n=>n.left)), right=Math.max(...positions.map(n=>n.right));
          const top=Math.min(...positions.map(n=>n.top)), bottom=Math.max(...positions.map(n=>n.bottom));
          if(right-left<=area.width && bottom-top<=area.height)
            pz.panBy({x:area.left+(area.width-left-right)/2,y:area.top+(area.height-top-bottom)/2});
          else center();
        });
      }
    }
  }
  function setDownload(source,type,ext){
    if($('download').href.startsWith('blob:')) URL.revokeObjectURL($('download').href);
    $('download').href=URL.createObjectURL(new Blob([source],{type}));
    $('download').download='graphviz.'+ext;
  }
  async function renderGraph(reset=false,save=true) {
    clearTimeout(timer);
    const ticket=++generation, source=editor.getValue();
    const fmt=format.value,lay=engine.value;
    raw.disabled=fmt!=='svg';
    const visual=fmt==='svg'&&!raw.checked;
    try{
      const viz=await vizReady;
      if(ticket!==generation)return;
      const options={engine:lay};
      let result,text,graph,image;
      if(['svg','png'].includes(fmt)){
        result=viz.renderSVGElement(source,options);
        text=new XMLSerializer().serializeToString(result);
        if(visual){
          const data=viz.render(source,{engine:lay,format:'json'});
          if(data.status!=='success')throw Error(data.errors[0]?.message||'Graph unavailable');
          graph=JSON.parse(data.output);
        }else if(fmt==='png'){
          const img=new Image();
          img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(text);
          await img.decode();
          if(ticket!==generation)return;
          const c=document.createElement('canvas');
          c.width=img.width*devicePixelRatio;c.height=img.height*devicePixelRatio;
          c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          image=new Image();image.src=c.toDataURL();image.alt='Graphviz output';
          image.width=img.width;
        }
      }else{
        result=viz.render(source,{engine:lay,format:fmt});
        if(result.status!=='success')throw Error(result.errors[0]?.message||'Invalid graph');
        text=result.output;
      }
      app.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
      if(pz){viewport=readPosition();pz.destroy();pz=null}
      if(reset)viewport=null;
      review.replaceChildren();
      $('graphbar').hidden=$('zoom').hidden=!visual;
      $('inspector').hidden=true;
      report('');
      $('download').removeAttribute('aria-disabled');
      if(!image)setDownload(text,fmt==='svg'?'image/svg+xml':fmt==='json'?'application/json':'text/plain',fmt);
      if(visual){
        review.append(result);
        indexGraph(graph,result);
        details();
        attach(result);
      }else if(image){
        $('download').href=image.src;$('download').download='graphviz.png';
        review.append(image);
      }else{
        const pre=document.createElement('pre');
        pre.id='text';pre.textContent=text;review.append(pre);
      }
    }catch(e){
      report((e.message||String(e))+(pz?' · Showing last valid graph':''));
      $('download').setAttribute('aria-disabled','true');
    }
    if(save)persist();
  }
  $('download').onclick=e=>{if($('download').getAttribute('aria-disabled'))e.preventDefault()};
  editor.session.setValueAndRenderGraphImmediately=value=>{
    editor.session.setValue(value);renderGraph(true);
  };
  editor.session.on('change',()=>{
    if(restoring)return;
    clearTimeout(timer);
    timer=setTimeout(()=>renderGraph(false),320);
  });
  engine.onchange=()=>renderGraph(true);
  raw.onchange=format.onchange=()=>renderGraph(false);
  function validChoice(select,value) {
    return Array.from(select.options).some(o=>o.value===value);
  }
  function validate(data) {
    if(!data || data.version!==1|| typeof data.dot!=='string'
      || !validChoice(engine,data.engine) || !validChoice(format,data.format)
      || !(data.selected===null||typeof data.selected==='string')
      || !Array.isArray(data.notes)||!Array.isArray(data.drafts)||![...data.notes,...data.drafts].every(a=>Array.isArray(a)&&a.length===2&&a.every(v=>typeof v==='string'))
      || !Array.isArray(data.trail)||!data.trail.every(v=>typeof v==='string')
      || !validChoice($('trace'),data.direction))throw Error('Choose a Graphviz project JSON file or DOT source.');
    return data;
  }
  async function load(data,project=false,push=false){
    clearTimeout(timer);clearTimeout(saveTimer);
    restoring=true;
    if(pz){pz.destroy();pz=null}
    review.replaceChildren();
    $('inspector').hidden=$('graphbar').hidden=$('zoom').hidden=true;
    viewport=data.view||null;
    nodes=new Map();edges=[];selected=data.selected??null;trail=data.trail||[];
    notes=new Map(data.notes);drafts=new Map(data.drafts);undo.clear();
    first=!project;
    $('trace').value=data.direction||'both';$('deep').checked=!!data.all;
    engine.value=data.engine||'dot';format.value=data.format||'svg';raw.checked=!!data.raw;
    editor.session.setValue(data.dot);
    if(project && !presentation && data.phone===mobile.matches)displayEditor(!!data.editorOpen);
    if(data.cursor && Number.isInteger(data.cursor.row)&&Number.isInteger(data.cursor.column)){
      editor.moveCursorToPosition(data.cursor);editor.clearSelection();
    }
    editor.session.setScrollTop(data.scroll||0);
    await renderGraph(false,false);
    initialized=true;restoring=false;persist(push);
  }
  async function openURL(){
    const q=new URLSearchParams(location.search);
    try{
      const fragment=location.hash.slice(1);
      if(fragment.startsWith('project=')){
        const data=validate(JSON.parse(LZString.decompressFromEncodedURIComponent(fragment.slice(8))));
        return await load(data,true);
      }
      let dot=original;
      if(q.has('raw'))dot=q.get('raw');
      else if(q.has('compressed'))dot=LZString.decompressFromEncodedURIComponent(q.get('compressed'));
      else if(q.has('url')){
        const res=await fetch(q.get('url'));
        if(!res.ok)throw Error(res.statusText);
        dot=await res.text();
      }
      else if(fragment)dot=decodeURIComponent(fragment);
      const lay=q.get('engine')||'dot',fmt=q.get('format')||'svg';
      if(!validChoice(engine,lay)||!validChoice(format,fmt))throw Error('Unknown engine or format');
      await load({dot,engine:lay,format:fmt});
    }catch(e){restoring=false;initialized=true;report('Cannot open graph. '+e.message)}
  }
  window.addEventListener('popstate',openURL);
  $('share').onclick=()=>{
    const data=snapshot();
    $('heading').textContent='Share project';
    $('notice').textContent='';
    $('send').hidden=false;$('receive').hidden=true;
    $('summary').textContent='DOT · '+notes.size+' notes · '+drafts.size+' drafts · '+(selected===null?'Overview':selected)+' · '+engine.value+' view';
    $('shareurl').value=projectLink(data);
    $('export').href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(data,null,2));
    $('dot').href='data:text/plain;charset=utf-8,'+encodeURIComponent(data.dot);
    const bare=new URL(location.pathname,location.origin);bare.searchParams.set('engine',data.engine);
    bare.searchParams.set('compressed',LZString.compressToEncodedURIComponent(data.dot));
    $('plainshare').href=bare.href;$('plainshare').target='_blank';
    $('transfer').showModal();
  };
  $('copy').onclick=async()=>{
    $('shareurl').select();
    try{await navigator.clipboard.writeText($('shareurl').value);$('notice').textContent='Link copied'}
    catch{$('notice').textContent=document.execCommand('copy')?'Link copied':'Select and copy the link above.'}
  };
  $('shareurl').onclick=()=>$('shareurl').select();
  $('import').onclick=()=>{
    $('heading').textContent='Open project';
    $('notice').textContent='';
    $('file').value='';$('send').hidden=true;$('receive').hidden=false;
    $('transfer').showModal();
  };
  $('file').onchange=async()=>{
    const file=$('file').files[0];if(!file)return;
    try{
      const text=await file.text();
      const project=/\.json$/i.test(file.name)||text.trim().startsWith('{');
      const data=project?validate(JSON.parse(text)):{dot:text};
      if(!project){
        const viz=await vizReady;viz.renderSVGElement(text);
      }
      persist();
      await load(data,project,true);
      if(mobile.matches)displayEditor(false);
      $('transfer').close();
    }catch(e){
      $('notice').textContent='Could not open file. '+e.message;
      $('file').value='';
    }
  };
  openURL();
})();
