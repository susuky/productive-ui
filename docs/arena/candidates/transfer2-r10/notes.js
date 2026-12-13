'use strict';
const Notes = (() => {
  const $ = id => document.getElementById(id), root=document.documentElement;
  const engine=document.querySelector('#engine select'), format=document.querySelector('#format select'), raw=document.querySelector('#raw input');
  const phone=matchMedia('(max-width: 760px)'), key='GraphvizOnline.workspace.'+location.pathname;
  let direction='both', editor, renderNow, model, graph, zoom, view, selected=null, panel='nodes', chain=[], notes=new Map(), nodes=new Map(), edges=[], local=true, busy=true, timer, previous, moving=false;

  function el(tag,text,cls) {
    const a=document.createElement(tag);
    if (text!=null) a.textContent=text;
    if(cls) a.className=cls;
    return a;
  }
  function camera(){
    if (!zoom || moving) return view;
    const {width,height,realZoom}=zoom.getSizes(),{x,y}=zoom.getPan();
    if(!width || !height || !realZoom) return view;
    return {x:(width/2-x)/realZoom,y:(height/2-y)/realZoom,z:zoom.getZoom()};
  }
  function position(pos) {
    if(!zoom) return;
    moving=true;
    zoom.resize().fit().center();
    if(pos) {
      zoom.zoom(pos.z);
      const {width,height,realZoom}=zoom.getSizes();
      zoom.pan({x:width/2-pos.x*realZoom,y:height/2-pos.y*realZoom});
    }
    moving=false;
    view=camera();
    $('fit').title='Fit graph ('+Math.round(zoom.getZoom()*100)+'%)';
  }
  function center(reframe=false){
    const item=nodes.get(selected)?.svg;
    if(!item || !zoom) return;
    if(phone.matches && reframe && zoom.getZoom()<2.5 && item.getBoundingClientRect().width<72) zoom.zoom(2.5);
    requestAnimationFrame(()=>{
      if(!zoom || !item.isConnected) return;
      const box=item.getBoundingClientRect(), r=graph.getBoundingClientRect();
      if(box.left<r.left+4 || box.right>r.right-4 || box.top<r.top || box.bottom>r.bottom)
        zoom.panBy({x:r.left+r.width/2-box.left-box.width/2,y:r.top+r.height/2-box.top-box.height/2});
    });
  }
  function snapshot(){
    return {dot:editor.getValue(),engine:engine.value,format:format.value,raw:raw.checked,selected,notes:Object.fromEntries(notes),depth:$('depth').value,direction,panel,view:camera(),trail:chain};
  }
  function link(data,plain=false){
    const url=new URL(location.href);
    for(const key of ['raw','compressed','url']) url.searchParams.delete(key);
    url.searchParams.set('engine',data.engine);
    if(data.format!=='svg')url.searchParams.set('format',data.format);
    else url.searchParams.delete('format');
    url.hash=plain ? encodeURIComponent(data.dot) : 'notes='+LZString.compressToEncodedURIComponent(JSON.stringify(data));
    return url.href;
  }
  function save(){
    clearTimeout(timer);
    if(busy || !model)return;
    const s=snapshot(), json=JSON.stringify(s);
    try{localStorage.setItem(key,json);local=true;}catch{local=false;}
    if(GraphvizOnline.dispatchEvent(new Event('updateState',{cancelable:true}))){
      const changed=previous!=null && previous!==s.dot;
      history[changed?'pushState':'replaceState']({content:encodeURIComponent(s.dot),engine:s.engine},'',link(s));
      previous=s.dot;
    }
  }
  function writeLater(){
    if(!zoom || moving)return;
    view=camera();
    clearTimeout(timer);
    timer=setTimeout(save,160);
  }
  function restore(s) {
    if(!s || typeof s.dot!=='string' || !s.notes || typeof s.notes!=='object' || Array.isArray(s.notes) || !Object.values(s.notes).every(x=>typeof x==='string') || ![...engine.options].some(o=>o.value===s.engine)) throw Error('Choose a Graphviz workspace JSON file.');
    selected=s.selected??null;
    direction=['in','out'].includes(s.direction)?s.direction:'both';
    notes=new Map(Object.entries(s.notes));
    $('depth').value=['1','2','all'].includes(s.depth)?s.depth:'1';
    chain=Array.isArray(s.trail)?s.trail:[];
    panel=s.panel==='notes'?'notes':'nodes';
    $('search').value='';
    view=s.view||null;
    if(zoom) zoom.destroy();
    zoom=null;
    graph=null;
    previous=null;
    format.value=s.format||'svg';
    if(!format.value) format.value='svg';
    raw.checked=!!s.raw;
    engine.value=s.engine;
    editor.setValue(s.dot,-1);
  }
  function start(params) {
    if(phone.matches) root.classList.add('editor-collapsed');
    if(['raw','compressed','url'].some(p=>params.has(p)))return false;
    try{
      if(location.hash.startsWith('#notes=')){
        restore(JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(7))));
        return true;
      }
      if(!location.hash && !location.search){
        const s=localStorage.getItem(key);
        if(s){restore(JSON.parse(s));return true;}
      }
    }catch{ $('state').textContent='Workspace unavailable'; }
    return false;
  }

  function identity(id){
    const block=el('span',null,'id');
    const item=nodes.get(id);
    block.append(el('strong',item?.label??'Missing node'),el('code',id));
    return block;
  }
  function row(id,dist){
    const button=el('button',null,'row');
    button.dataset.id=id;
    button.append(identity(id));
    if(dist>1) button.append(el('small',dist+' hops'));
    if(notes.has(id))button.append(el('span','', 'dot'));
    button.onclick=()=>select(id);
    return button;
  }
  function counts(){
    $('noteCount').textContent=notes.size;
    for (const [id,node] of nodes) node.svg?.classList.toggle('noted',notes.has(id));
  }
  function directory(){
    const list=$('list'), q=$('search').value.trim().toLowerCase();
    list.replaceChildren();
    const annotated=panel==='notes';
    list.classList.toggle('annotated',annotated);
    for(const id of (annotated?notes:nodes).keys()){
      if(![id,nodes.get(id)?.label,notes.get(id)].some(s=>s?.toLowerCase().includes(q)))continue;
      const b=row(id);
      if(annotated)b.append(el('span',notes.get(id),'preview'));
      list.append(b);
    }
    if(!list.children.length) list.append(el('p',q?'No matching nodes.':annotated?'Select a node to add your first note.':'No nodes in this graph.'));
  }

  // Traverse the Graphviz model by ID. Each direction has its own visited set.
  function walk(incoming){
    const result=new Map([[selected,0]]), queue=[selected], traced=new Set();
    const max=$('depth').value==='all'?Infinity:Number($('depth').value);
    for(const id of queue){
      const dist=result.get(id)+1;
      if(dist>max)continue;
      const item=nodes.get(id);
      if(!item)continue;
      for (const edge of incoming?item.in:item.out) {
        traced.add(edge);
        const to=edge.from===id?edge.to:edge.from;
        if(!result.has(to)){result.set(to,dist);queue.push(to);}
      }
    }
    result.delete(selected);
    return {result,traced};
  }

  function trace(){
    const has=nodes.has(selected);
    const incoming=walk(true), outgoing=walk(false);
    function paint(svg,into,out,active=false) {
      if(!svg)return;
      if(model.directed){
        if(direction==='in') out=false;
        if(direction==='out') into=false;
      }
      svg.dataset.trace=!has?'':active?'selected':into&&out?'both':into?'in':out?'out':'rest';
    }
    for(const [id,n] of nodes){
      paint(n.svg,incoming.result.has(id),outgoing.result.has(id),id===selected);
      n.svg?.setAttribute('aria-pressed',String(id===selected));
    }
    for(const e of edges)paint(e.svg,incoming.traced.has(e),outgoing.traced.has(e));
    const target=$('connections');
    target.replaceChildren();
    if(!has){
      if(selected!==null)target.append(el('p','This ID is missing from the graph. Its note stays here until the ID returns.'));
      return;
    }
    function group(name,dir,items){
      const block=el('section',null,dir);
      const heading=el('h3');
      if(model.directed){
        const toggle=el('button',name+' · '+items.result.size);
        toggle.title='Highlight '+name.toLowerCase()+' paths only';
        toggle.setAttribute('aria-pressed',String(direction===dir));
        toggle.onclick=()=>{direction=direction===dir?'both':dir;trace();save();};
        heading.append(toggle);
      }else heading.textContent=name+' · '+items.result.size;
      block.append(heading);
      for(const [id,dist] of items.result)block.append(row(id,dist));
      if(!items.result.size)block.append(el('small','None'));
      target.append(block);
    }
    if(model.directed) group('Incoming','in',incoming);
    group(model.directed?'Outgoing':'Connected','out',outgoing);
    if(!model.directed)target.firstChild.style.gridColumn='1/-1';
  }
  function draw(){
    const open=selected!==null;
    $('list').hidden=$('search').hidden=open;
    $('close').hidden=$('detail').hidden=!open;
    $('back').hidden=!open||!chain.length;
    $('nodes').setAttribute('aria-pressed',String(panel==='nodes'));
    $('notes').setAttribute('aria-pressed',String(panel==='notes'));
    counts();
    if(open){
      $('identity').replaceChildren(identity(selected));
      $('note').value=notes.get(selected)||'';
      $('saved').textContent=notes.has(selected)?'Saved':'';
      $('deleteNote').hidden=!notes.has(selected);
      $('depth').disabled=!nodes.has(selected);
    }else directory();
    trace();
    $('inspector').scrollTop=0;
  }
  function select(id,remember=true) {
    if(remember && selected!==null && id!==selected)chain.push(selected);
    selected=id;
    draw();
    if(id!==null) center(true);
    save();
  }
  function clear(panelName){
    panel=panelName;
    direction='both';
    chain=[];
    $('search').value='';
    select(null,false);
    if(phone.matches)position();
  }
  function note(){
    const value=$('note').value;
    if(value.trim())notes.set(selected,value);
    else notes.delete(selected);
    counts();
    $('deleteNote').hidden=!notes.has(selected);
    save();
    $('saved').textContent=busy?'Pending':!local?'In session':notes.has(selected)?'Saved':'Removed';
  }
  function tap(target){
    const n=target.closest?.('g.node');
    if(n && n.dataset.id!=null && !busy)select(n.dataset.id);
  }
  function before(){
    if(zoom){view=camera();zoom.destroy();zoom=null;}
  }
  function render(data,svg) {
    if(model && engine.value!==model.engine) view=null;
    model=data;
    model.engine=engine.value;
    graph=svg;
    nodes=new Map();
    const ids=new Map();
    for(const obj of (data.objects||[]).slice(data._subgraph_cnt||0)){
      ids.set(obj._gvid,obj.name);
      const label=obj.label==='\\N'||!obj.label?obj.name:obj.label;
      nodes.set(obj.name,{label,in:[],out:[]});
    }
    const groups=new Map();
    if(svg){
      for(const g of svg.querySelectorAll('g.node')){
        const id=g.querySelector('title')?.textContent, n=nodes.get(id);
        if(!n)continue;
        n.svg=g;
        n.label=[...g.querySelectorAll('text')].map(t=>t.textContent).join(' ')||n.label;
        g.dataset.id=id;
        g.setAttribute('role','button');
        g.setAttribute('aria-label',n.label+' · '+id);
        g.setAttribute('tabindex','0');
        g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();tap(g);}};
      }
      // SVG edge numbers use input order. JSON edge numbers follow Graphviz's traversal.
      for(const g of svg.querySelectorAll('g.edge')){
        const title=g.querySelector('title')?.textContent;
        if(!groups.has(title))groups.set(title,[]);
        groups.get(title).push(g);
      }
    }
    edges=(data.edges||[]).map(e=>{
      const from=ids.get(e.tail),to=ids.get(e.head),join=data.directed?'->':'--';
      const label=from+(e.tailport?':'+e.tailport:'')+join+to+(e.headport?':'+e.headport:'');
      const edge={from,to,svg:groups.get(label)?.shift()||groups.get(from+join+to)?.shift()};
      const a=nodes.get(edge.from),b=nodes.get(edge.to);
      a.out.push(edge);b.in.push(edge);
      if(!data.directed){a.in.push(edge);b.out.push(edge);}
      return edge;
    });
    if(selected!==null && !nodes.has(selected) && !notes.has(selected))selected=null;
    if(!model.directed || selected===null)direction='both';
    chain=chain.filter(id=>nodes.has(id)||notes.has(id));
    $('count').textContent=nodes.size+' nodes · '+edges.length+' edges';
    $('filename').textContent=(data.name||'graph')+'.dot';
    $('zoom').hidden=!svg;
    $('state').textContent='Rendered';
    if(!model.directed)direction='both';
    $('sourceError').hidden=true;
    $('download').removeAttribute('aria-disabled');
    busy=false;
    draw();
    if(svg){
      zoom=svgPanZoom(svg);
      position(view);
      zoom.setOnPan(writeLater);
      zoom.setOnZoom(writeLater);
    }
    save();
  }
  function dirty(){
    busy=true;
    $('state').textContent='Editing…';
    $('download').setAttribute('aria-disabled','true');
  }
  function error(e){
    busy=true;
    $('state').textContent='Render error';
    $('sourceError').hidden=false;
    $('sourceError').textContent=e.message||'Check DOT syntax.';
    $('download').setAttribute('aria-disabled','true');
  }
  function resize(){
    if(zoom && $('review').clientWidth && $('review').clientHeight)position(view);
  }
  function download(name,text,type){
    const a=el('a');a.download=name;a.href=URL.createObjectURL(new Blob([text],{type}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  async function copy(plain=false){
    const input=$('shareurl'); input.value=link(snapshot(),plain);
    input.select();
    let done=false;
    try{await navigator.clipboard.writeText(input.value);done=true;}
    catch{done=document.execCommand('copy');}
    $('sharing').textContent=done?(plain?'DOT link copied':'Workspace link copied'):'Select and copy the link above.';
  }
  function init(ed,render){
    editor=ed;renderNow=render;
    $('nodes').onclick=()=>clear('nodes');
    $('notes').onclick=()=>clear('notes');
    $('close').onclick=()=>clear(panel);
    $('back').onclick=()=>select(chain.pop(),false);
    $('depth').onchange=()=>{trace();save();};
    $('search').oninput=directory;
    $('note').oninput=note;
    $('deleteNote').onclick=()=>{$('note').value='';note();};
    $('closeCode').onclick=()=>$('toggle-btn').click();
    $('minus').onclick=()=>zoom?.zoomOut();
    $('plus').onclick=()=>zoom?.zoomIn();
    $('fit').onclick=()=>{position();save();};
    let press;
    $('review').addEventListener('pointerdown',e=>{press=e;},true);
    $('review').addEventListener('click',e=>{
      if(press && Math.hypot(press.clientX-e.clientX,press.clientY-e.clientY)>9)return;
      tap(e.target);
    },true);
    $('share').onclick=()=>{
      $('shareurl').value=link(snapshot());
      $('summary').textContent='DOT, '+notes.size+' note'+(notes.size===1?'':'s')+' and current view'+(selected!==null?' at '+selected:'')+'.';
      $('sharing').textContent='';
      $('transfer').showModal();
    };
    $('shareurl').onclick=e=>e.target.select();
    $('copy').onclick=()=>copy();
    $('dotLink').onclick=()=>copy(true);
    $('dotFile').onclick=()=>download($('filename').textContent,editor.getValue(),'text/vnd.graphviz');
    $('export').onclick=()=>download('graphviz-workspace.json',JSON.stringify(snapshot(),null,2),'application/json');
    $('import').onclick=()=>$('file').click();
    $('file').onchange=async e=>{
      const file=e.target.files[0];
      if(!file)return;
      try{
        const s=JSON.parse(await file.text());
        restore(s);renderNow();$('transfer').close();
      }catch{$('sharing').textContent='Could not open this file. Choose a Graphviz workspace JSON.';}
      e.target.value='';
    };
    window.addEventListener('popstate',()=>{if(start(new URLSearchParams(location.search)))renderNow();else location.reload();});
    window.addEventListener('pagehide',()=>{if(timer)save();});
    phone.addEventListener('change',()=>{if(!location.search.includes('presentation'))root.classList.toggle('editor-collapsed',phone.matches);});
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!$('transfer').open && !editor.isFocused() && selected!==null)clear(panel);
    });
  }
  return {init,start,render,before,dirty,error,tap,resize};
})();
