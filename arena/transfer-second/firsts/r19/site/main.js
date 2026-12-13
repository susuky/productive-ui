'use strict';
(function(document){
const $=q=>document.querySelector(q),root=document.documentElement;
const GraphvizOnline=globalThis.GraphvizOnline??(globalThis.GraphvizOnline=new EventTarget());
const editor=ace.edit('editor'), reviewElement=$('#review'), engine=$('#engine select'), format=$('#format select'), raw=$('#raw input'), note=$('#note'), find=$('#find');
const params=new URLSearchParams(location.search), phone=matchMedia('(max-width:900px)'), initial=editor.getValue();
const icons={
 code:'M8 6 2 12l6 6M16 6l6 6-6 6M14 3l-4 18',
 folder:'M3 18V5h7l2 3h9v3M3 19h16l3-8H6z',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h4',
 note:'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8m-8 4h4',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 share:'M9 9V4h11v11h-5M20 4 9 15M13 20H4V11',
 collapse:'M3 4h18v16H3zM9 4v16m7-11-3 3 3 3',
 copy:'M8 8h12v13H8zM4 16V3h12',close:'m6 6 12 12M18 6 6 18',
 target:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M12 2v5m0 10v5M2 12h5m10 0h5',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 back:'m14 6-6 6 6 6',forward:'m10 6 6 6-6 6',
 in:'M4 12h16M10 6l-6 6 6 6',out:'M4 12h16M14 6l6 6-6 6',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 node:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 loop:'M4 9a6 6 0 0 1 6-5h9l-3-3m3 3-3 3M20 15a6 6 0 0 1-6 5H5l3 3m-3-3 3-3'
};
function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('class','icon');
 svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');
 path.setAttribute('d',icons[name]);svg.append(path);return svg;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)));
function make(tag,text,cls){
 const el=document.createElement(tag);
 if(text!=null)el.textContent=text;
 if(cls)el.className=cls;return el;
}
let toastTimer;
function toast(message){
 $('#status').textContent=message;$('#status').hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#status').hidden=true,2200);
}
editor.setTheme('ace/theme/twilight');
editor.session.setMode('ace/mode/dot');
editor.setOptions({showPrintMargin:false,tabSize:2,wrap:true});
editor.renderer.setPadding(12);editor.renderer.setScrollMargin(10,10);
function caret(){const p=editor.getCursorPosition();$('#caret').textContent='Ln '+(p.row+1)+'   Col '+(p.column+1)}
editor.selection.on('changeCursor',caret);caret();
const presentation=params.has('presentation');
if(presentation){
 const opts=params.get('presentation').split(',');
 root.classList.add('presentation');
 if(!opts.includes('editable'))root.classList.add('hide-editor-toggle');
 for(const opt of opts)if(/^(show|hide)-[a-z]+$/.test(opt))root.classList.add(opt);
}
function setEditor(open){
 root.classList.toggle('editor-collapsed',!open);
 $('#toggle-btn').setAttribute('aria-expanded',String(open));
 if(open)editor.resize(true);
}
$('#toggle-btn').onclick=$('#hide-code').onclick=()=>{
 setEditor(root.classList.contains('editor-collapsed'));
 if(!root.classList.contains('editor-collapsed'))editor.focus();
 persist();
};
phone.onchange=()=>setEditor(!phone.matches&&!presentation);
const splitter=$('#splitter');
splitter.ondblclick=()=>root.style.setProperty('--editor-width','calc(50% - var(--splitter-width))');
splitter.onpointerdown=e=>{splitter.setPointerCapture(e.pointerId);e.preventDefault()};
splitter.onpointermove=e=>{
 if(splitter.hasPointerCapture(e.pointerId))root.style.setProperty('--editor-width',Math.min(90,Math.max(10,e.clientX/innerWidth*100))+'%');
};
new ResizeObserver(()=>editor.resize()).observe($('#editor-pane'));

let nodes=new Map(),edges=[],notes=new Map(),directed=true;
let selected=null,mode='both',depth='1',trail=[],at=-1,notesOnly=false,listing=true,removed=null;
let zoomer=null,viewport=null,renderTimer,stateTimer,renderId=0,loading=false,prevDot=null;
const viz=Viz.instance();
function snapshot(){
 return {version:1,dot:editor.getValue(),engine:engine.value,format:format.value,raw:raw.checked,
 notes:Object.fromEntries(notes),selected,direction:mode,depth,viewport,editorOpen:!root.classList.contains('editor-collapsed'),
 history:trail.slice(0,at+1),notesOnly,query:find.value,listing};
}
function link(full=true){
 const url=new URL(location.href);
 url.search='';url.searchParams.set('engine',engine.value);
 if(presentation)url.searchParams.set('presentation',params.get('presentation'));
 if(full)url.hash='workspace='+LZString.compressToEncodedURIComponent(JSON.stringify(snapshot()));
 else{url.hash='';url.searchParams.set('compressed',LZString.compressToEncodedURIComponent(editor.getValue()))}
 return url.href;
}
function persist(){
 clearTimeout(stateTimer);
 if(loading||prevDot===null)return;
 if(!GraphvizOnline.dispatchEvent(new Event('updateState',{cancelable:true})))return;
 const url=link();
 if(url!==location.href)history[prevDot===editor.getValue()?'replaceState':'pushState'](null,'',url);
 prevDot=editor.getValue();
}
function schedule(){clearTimeout(stateTimer);stateTimer=setTimeout(persist,130)}
function choice(select,value,fallback){select.value=value||fallback;if(!select.value)select.value=fallback}
function load(data){
 if(!data||typeof data.dot!=='string')throw Error('Choose a graph workspace with DOT.');
 if(data.notes&&(typeof data.notes!=='object'||Array.isArray(data.notes)||Object.values(data.notes).some(n=>typeof n!=='string')))throw Error('Notes must be keyed by DOT ID.');
 loading=true;clearTimeout(stateTimer);clearTimeout(renderTimer);
 choice(engine,data.engine,'dot');choice(format,data.format,'svg');choice($('#depth'),data.depth,'1');
 depth=$('#depth').value;raw.checked=!!data.raw;
 notes=new Map(Object.entries(data.notes||{}));
 selected=typeof data.selected==='string'?data.selected:null;
 mode=['in','out','both'].includes(data.direction)?data.direction:'both';
 notesOnly=!!data.notesOnly;find.value=data.query||'';
 listing=data.listing??(selected===null);
 trail=Array.isArray(data.history)?data.history.filter(x=>typeof x==='string'):[];
 if(selected!==null&&trail.at(-1)!==selected)trail.push(selected);
 at=trail.length-1;viewport=data.viewport||null;removed=null;
 setEditor(!presentation&&!phone.matches&&data.editorOpen!==false);
 if(data.dot!==editor.getValue())editor.setValue(data.dot,-1);
 prevDot=data.dot;loading=false;renderGraph();
}
async function fromLocation(){
 const q=new URLSearchParams(location.search),fragment=location.hash.slice(1);
 try{
  if(fragment.startsWith('workspace='))return load(JSON.parse(LZString.decompressFromEncodedURIComponent(fragment.slice(10))));
  let dot=initial;
  if(q.has('raw'))dot=q.get('raw');
  else if(q.has('compressed'))dot=LZString.decompressFromEncodedURIComponent(q.get('compressed'));
  else if(q.has('url')){
   const res=await fetch(q.get('url'));
   if(!res.ok)throw Error('Graph request failed ('+res.status+')');
   dot=await res.text();
  }else if(fragment)dot=decodeURIComponent(fragment);
  load({dot,engine:q.get('engine'),format:q.get('format')});
 }catch(e){show_error(e)}
}
window.onpopstate=fromLocation;
function readGraph(json){
 const objects=json.objects||[],clusters=objects.slice(0,json._subgraph_cnt||0);
 nodes=new Map();directed=json.directed;
 for(const obj of objects.slice(clusters.length)){
  const cluster=clusters.filter(c=>c.nodes?.includes(obj._gvid)).at(-1);
  const label=obj.label&&obj.label!=='\\N'?obj.label.replace(/\\[nlr]/g,' '):obj.name;
  nodes.set(obj.name,{id:obj.name,label,cluster:cluster?.label||cluster?.name||'',in:[],out:[]});
 }
 edges=(json.edges||[]).map(edge=>{
  const tail=nodes.get(objects[edge.tail].name),head=nodes.get(objects[edge.head].name);
  const link={from:tail.id,to:head.id,label:edge.label||''};
  tail.out.push({id:head.id,link});head.in.push({id:tail.id,link});
  if(!directed&&tail!==head){tail.in.push({id:head.id,link});head.out.push({id:tail.id,link})}
  return link;
 });
 $('#title').textContent=json.name||'Graph';
 $('#filename').lastChild.textContent=(json.name||'graph')+'.dot';
 $('#count').textContent=nodes.size+' nodes · '+edges.length+' edges';
 if(selected!==null&&!nodes.has(selected)){
  if(!notes.has(selected))selected=null;
  listing=true;notesOnly=notes.has(selected);
 }
 trail=trail.filter(id=>nodes.has(id)||notes.has(id));at=trail.lastIndexOf(selected);
}
function identify(svg){
 for(const group of svg.querySelectorAll('g.node')){
  const id=group.querySelector('title')?.textContent,node=nodes.get(id);
  if(!node)continue;
  node.el=group;
  const lines=[...group.querySelectorAll('text')].map(t=>t.textContent);
  if(lines.length)node.label=lines.join(' ');
  group.dataset.nodeId=id;group.setAttribute('tabindex','0');
  group.setAttribute('role','button');group.setAttribute('aria-label',node.label+' · '+id);
  let start;
  group.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY]);
  group.addEventListener('click',e=>{
   if(e.target.closest('a'))return;
   if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)return;
   select(id);
  });
  group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(id)}};
 }
 const keys=new Map();
 for(const edge of edges){
  const key=edge.from+(directed?'->':'--')+edge.to;
  if(!keys.has(key))keys.set(key,[]);
  keys.get(key).push(edge);
 }
 [...svg.querySelectorAll('g.edge')].forEach((g,i)=>{
  const key=g.querySelector('title')?.textContent,edge=keys.get(key)?.shift()||edges[i];
  if(edge)edge.el=g;
 });
}
// Breadth-first traversal keeps shortest distances while retaining return edges.
function walk(direction){
 const visited=new Map([[selected,0]]),queue=[selected],links=new Set(),list=[];
 const limit=depth==='all'?Infinity:Number(depth);
 for(let i=0;i<queue.length;i++){
  const id=queue[i],distance=visited.get(id)+1;
  if(distance>limit)continue;
  for(const next of nodes.get(id)?.[direction]||[]){
   links.add(next.link);
   if(visited.has(next.id))continue;
   visited.set(next.id,distance);queue.push(next.id);
   list.push({id:next.id,distance,edge:next.link.label});
  }
 }
 return {visited,links,list};
}
function trace(el,incoming,outgoing,current){
 if(!el)return;
 const a=mode!=='out'&&incoming,b=mode!=='in'&&outgoing,active=nodes.has(selected);
 el.classList.toggle('selected',current);
 el.classList.toggle('incoming',!current&&a&&(!b||!directed));
 el.classList.toggle('outgoing',!current&&b&&!a);
 el.classList.toggle('cycle',!current&&a&&b&&directed);
 el.classList.toggle('muted',active&&!a&&!b&&!current);
 if(el.classList.contains('node'))el.setAttribute('aria-pressed',String(current));
}
function markers(){
 $('#note-count').textContent=notes.size;
 for(const node of nodes.values()){
  if(!node.el)continue;
  const old=node.el.querySelector('.marker');
  if(!notes.has(node.id)){old?.remove();continue}
  if(old)continue;
  const box=node.el.getBBox(),dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
  dot.setAttribute('class','marker');dot.setAttribute('cx',box.x+box.width*.85);
  dot.setAttribute('cy',box.y+box.height*.1);dot.setAttribute('r','5.2');
  node.el.append(dot);
 }
}
function item(id,details,cycle){
 const node=nodes.get(id),button=make('button',null,'item');
 button.dataset.nodeId=id;button.setAttribute('aria-current',String(id===selected));
 const caption=make('span'),name=node?.label||id,hint=notesOnly&&!details?notes.get(id):'';
 caption.append(make('strong',name),make('small',(node?'':'Missing · ')+id+(hint?' · '+hint:'')));
 button.title=[name,id,node?.cluster,hint,details?.edge].filter(Boolean).join(' · ');
 button.append(icon(cycle?'loop':node?'node':'note'),caption);
 if(cycle){button.firstChild.classList.add('loop');button.title+=' · Cycle';button.setAttribute('aria-label',button.title)}
 if(notes.has(id))button.append(make('span',null,'dot'));
 if(details&&(details.distance>1||details.edge))button.append(make('em',details.distance>1?details.distance+' hops':details.edge));
 button.onclick=()=>select(id,true,true);
 return button;
}
function directory(){
 const query=find.value.trim().toLowerCase();
 const ids=[...(notesOnly?notes:nodes).keys()].filter(id=>{
  const n=nodes.get(id);
  return [id,n?.label,n?.cluster,notesOnly?notes.get(id):''].join(' ').toLowerCase().includes(query);
 });
 $('#dir-title').textContent=notesOnly?'Notes':query?'Search results':'Nodes';
 $('#dir-count').textContent=ids.length;
 $('#return-node').hidden=selected===null;$('#all-nodes').hidden=!notesOnly&&!query;
 const items=$('#items');items.replaceChildren();
 ids.forEach(id=>items.append(item(id)));
 if(!ids.length)items.append(make('p',query?'No matching nodes.':notesOnly?'Select a node to write a note.':'No nodes in this graph.','empty'));
 items.scrollTop=0;
}
function redraw(){
 const before=walk('in'),after=walk('out');
 for(const n of nodes.values())trace(n.el,before.visited.has(n.id),after.visited.has(n.id),selected===n.id);
 for(const e of edges)trace(e.el,before.links.has(e),after.links.has(e),false);
 markers();
 $('#notes').setAttribute('aria-pressed',String(notesOnly));
 $('#focus-node').hidden=!nodes.get(selected)?.el;
 $('#directory').hidden=!(listing||selected===null);$('#detail').hidden=!$('#directory').hidden;
 if(!$('#directory').hidden){directory();return}
 const current=nodes.get(selected);
 $('#node-label').textContent=current?.label||'Missing node';
 $('#node-id').textContent=selected;$('#cluster').textContent=current?.cluster||'';
 $('#node-heading').title=[current?.label,selected,current?.cluster].filter(Boolean).join(' · ');
 $('#back').disabled=at<=0;$('#forward').disabled=at>=trail.length-1;
 document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('#mode').hidden=!directed;
 const rel=$('#relationships');rel.replaceChildren();
 if(!current)rel.append(make('p','This ID is missing from the graph. Restoring it reconnects this note.','empty'));
 else for(const [dir,branch,opposite] of [['in',before,after],['out',after,before]]){
  if(directed?mode!=='both'&&mode!==dir:dir==='out')continue;
  const block=make('div',null,'branch '+dir),heading=make('h3');
  const direction=!directed?'Neighbors':dir==='in'?'Incoming':'Outgoing';
  heading.append(icon(dir),direction+' · '+branch.list.length);
  block.append(heading);
  if(!branch.list.length)block.append(make('p','None'));
  for(const entry of branch.list)block.append(item(entry.id,entry,directed&&opposite.visited.has(entry.id)));
  if(current[dir].some(n=>n.id===selected))block.append(make('p','Self-loop · '+selected,'loop'));
  rel.append(block);
 }
 const value=notes.get(selected)||'';
 if(note.value!==value)note.value=value;
 $('#delete').disabled=!value;$('#saved').textContent=value?'Saved':'';
 $('#undo').hidden=removed?.id!==selected;
}
function select(id,record=true,center=false){
 if(id!==null&&!nodes.has(id)&&!notes.has(id))return;
 if(record&&trail[at]!==id&&id!==null){trail=trail.slice(0,at+1);at=trail.push(id)-1}
 selected=id;notesOnly=false;listing=id===null;find.value='';
 redraw();$('#details-body').scrollTop=0;
 if(center)requestAnimationFrame(()=>focusNode(false));
 persist();
}
$('#back').onclick=()=>select(trail[--at],false,true);
$('#forward').onclick=()=>select(trail[++at],false,true);
$('#clear').onclick=()=>select(null);
$('#return-node').onclick=()=>select(selected,false);
$('#mode').onclick=e=>{if(e.target.dataset.mode){mode=e.target.dataset.mode;redraw();persist()}};
$('#depth').onchange=e=>{depth=e.target.value;redraw();persist()};
find.oninput=()=>{listing=true;redraw();schedule()};
find.onkeydown=e=>{
 if(e.key==='Enter')$('#items button')?.click();
 if(e.key==='Escape'){e.preventDefault();select(selected,false);find.blur()}
};
$('#notes').onclick=()=>{notesOnly=!notesOnly;listing=notesOnly||selected===null;find.value='';redraw();persist()};
$('#all-nodes').onclick=()=>select(null);
function saveNote(immediate=false){
 if(selected===null)return;
 if(note.value.trim())notes.set(selected,note.value);
 else notes.delete(selected);
 markers();$('#delete').disabled=!notes.has(selected);$('#saved').textContent=notes.has(selected)?'Saved':'';
 if(immediate)persist();else schedule();
}
note.oninput=()=>saveNote();note.onblur=()=>saveNote(true);
$('#save').onclick=()=>{saveNote(true);toast('Saved · '+selected)};
$('#delete').onclick=()=>{
 removed={id:selected,text:notes.get(selected)};note.value='';saveNote(true);
 $('#undo').hidden=false;$('#saved').textContent='Deleted';
};
$('#undo').onclick=()=>{note.value=removed.text;removed=null;$('#undo').hidden=true;saveNote(true)};
// Save a scale relative to fit and a center in graph coordinates.
let fitting=false,fitScale=1;
function readView(){
 if(!zoomer||fitting)return;
 const size=zoomer.getSizes(),pan=zoomer.getPan(),scale=size.realZoom;
 if(!scale)return;
 viewport={zoom:scale/fitScale,x:(size.width/2-pan.x)/scale,y:(size.height/2-pan.y)/scale};
 $('#fit').textContent=Math.round(viewport.zoom*100)+'%';
 schedule();
}
function restore(){
 if(!zoomer||!reviewElement.clientWidth||!reviewElement.clientHeight)return;
 fitting=true;
 zoomer.resize().fit().center();
 const size=zoomer.getSizes();
 fitScale=size.realZoom;
 if(viewport&&Number.isFinite(viewport.zoom)&&Number.isFinite(viewport.x)&&Number.isFinite(viewport.y)){
  zoomer.zoom(zoomer.getZoom()*viewport.zoom);
  const scale=zoomer.getSizes().realZoom;
  zoomer.pan({x:size.width/2-viewport.x*scale,y:size.height/2-viewport.y*scale});
 }
 fitting=false;readView();
}
function focusNode(force){
 const el=nodes.get(selected)?.el;
 if(!el||!zoomer)return;
 const box=el.getBoundingClientRect(),area=reviewElement.getBoundingClientRect();
 if(!force&&box.left>area.left&&box.right<area.right&&box.top>area.top&&box.bottom<area.bottom&&box.height>23)return;
 zoomer.panBy({x:area.left+area.width/2-box.left-box.width/2,y:area.top+area.height/2-box.top-box.height/2});
 if(box.height>0&&box.height<40)zoomer.zoom(zoomer.getZoom()*40/box.height);
 readView();
}
new ResizeObserver(restore).observe(reviewElement);
$('#plus').onclick=()=>zoomer.zoomIn();
$('#minus').onclick=()=>zoomer.zoomOut();
$('#fit').onclick=()=>{viewport=null;restore()};
$('#focus-node').onclick=()=>focusNode(true);
function mount(svg){
 identify(svg);
 reviewElement.append(svg);
 zoomer=svgPanZoom(svg,{fit:true,center:true,controlIconsEnabled:false,minZoom:.05,maxZoom:50,
  onZoom:readView,onPan:readView,customEventsHandler:{
   haltEventListeners:['touchstart','touchend','touchmove','touchleave','touchcancel'],
   init({instance,svgElement}){
    let x,y,z;
    const h=this.hammer=Hammer(svgElement,{inputClass:Hammer.TouchInput});
    h.get('pinch').set({enable:true});
    h.on('panstart panmove',e=>{
     if(e.type==='panstart')x=y=0;
     instance.panBy({x:e.deltaX-x,y:e.deltaY-y});x=e.deltaX;y=e.deltaY;
    });
    h.on('pinchstart pinchmove',e=>{
     if(e.type==='pinchstart')z=instance.getZoom();
     const box=svgElement.getBoundingClientRect();
     instance.zoomAtPoint(z*e.scale,{x:e.center.x-box.x,y:e.center.y-box.y});
    });
    h.on('doubletap',()=>instance.zoomIn());
   },
   destroy(){this.hammer.destroy()}
  }
 });
 restore();
}
function show_error(e){
 $('#error').textContent=e.message||'Unable to render graph.';
 $('#error').hidden=false;
 $('#render-status').textContent='Rendering failed';
 $('#render-status').classList.add('invalid');
 $('#download').removeAttribute('href');$('#download').setAttribute('aria-disabled','true');
}
function png(source){
 return new Promise((resolve,reject)=>{
  const svg=new Image();
  svg.onload=()=>{
   const canvas=make('canvas');
   canvas.width=svg.width*devicePixelRatio;canvas.height=svg.height*devicePixelRatio;
   canvas.getContext('2d').drawImage(svg,0,0,canvas.width,canvas.height);
   const image=new Image();image.src=canvas.toDataURL('image/png');image.alt='Graphviz';resolve(image);
  };
  svg.onerror=reject;svg.src=source;
 });
}
async function renderGraph(){
 clearTimeout(renderTimer);
 const id=++renderId,fmt=format.value,dot=editor.getValue();
 raw.disabled=fmt!=='svg';$('#render-status').textContent='Rendering…';
 try{
  const v=await viz;
  if(id!==renderId)return;
  const f=fmt==='png'?'svg':fmt;
  const result=v.renderFormats(dot,[f,'json0'],{engine:engine.value});
  if(result.status!=='success')throw result.errors.find(e=>e.level==='error')||Error('Invalid DOT');
  const source=result.output[f],json=JSON.parse(result.output.json0);
  let href='data:'+(f==='svg'?'image/svg+xml':'text/plain')+';charset=utf-8,'+encodeURIComponent(source);
  const interactive=fmt==='svg'&&!raw.checked;
  const image=fmt==='png'?await png(href):null;
  if(id!==renderId)return;
  zoomer?.destroy();zoomer=null;
  reviewElement.replaceChildren();
  $('#error').hidden=true;$('#zoom').hidden=!interactive;
  readGraph(json);
  let product;
  if(interactive){
   product=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
   mount(product);
  }else if(image){
   reviewElement.append(image);href=image.src;
  }else{
   const text=make('pre',source);text.id='text';reviewElement.append(text);
  }
  const a=$('#download');
  a.removeAttribute('aria-disabled');a.href=href;a.download='graphviz.'+fmt;
  $('#render-status').textContent='Rendered';$('#render-status').classList.remove('invalid');
  redraw();persist();
  GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result:product||{output:source}}}));
 }catch(e){show_error(e)}
}
editor.session.on('change',()=>{
 if(loading)return;
 clearTimeout(renderTimer);renderTimer=setTimeout(renderGraph,450);
});
editor.session.setValueAndRenderGraphImmediately=value=>{editor.setValue(value,-1);renderGraph()};
engine.onchange=()=>{viewport=null;renderGraph()};
format.onchange=raw.onchange=renderGraph;
function download(text,name){
 const a=make('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
$('#source').onclick=()=>download(editor.getValue(),$('#filename').textContent);
$('#export').onclick=()=>download(JSON.stringify(snapshot(),null,2),'graphviz-workspace.json');
$('#load').onclick=$('#import').onclick=()=>{$('#sharing').close();$('#file').click()};
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const text=await file.text();
  load(/\.json$/i.test(file.name)||text.trim().startsWith('{')?JSON.parse(text):{dot:text});
 }catch(err){toast('Open failed · '+err.message)}
 e.target.value='';
};
function shareLink(){
 const full=$('input[name=share-type]:checked').value==='workspace';
 $('#shareurl').value=link(full);
 $('#share-info').textContent=full?'Includes DOT, '+notes.size+' note'+(notes.size===1?'':'s')+', selection, trace and view.':'Includes DOT and layout only.';
 $('#copy').lastChild.textContent='Copy link';
}
$('#share').onclick=()=>{
 readView();$('input[value=workspace]').checked=true;shareLink();
 $('#sharing').showModal();$('#shareurl').select();
};
$('.choices').onchange=shareLink;
$('#shareurl').onclick=e=>e.target.select();
$('#copy').onclick=async()=>{
 $('#shareurl').select();
 try{await navigator.clipboard.writeText($('#shareurl').value)}
 catch(e){if(!document.execCommand('copy'))return}
 $('#copy').lastChild.textContent='Copied';
};
$('#close').onclick=()=>$('#sharing').close();
document.addEventListener('keydown',e=>{
 if($('#sharing').open)return;
 if(e.target.closest('#editor,input,textarea,select'))return;
 if(e.key==='Escape')select(null);
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();find.focus()}
});
Object.assign(GraphvizOnline,{editor,reviewElement,show_error});
if(!GraphvizOnline.dispatchEvent(new Event('startup',{cancelable:true})))return;
root.classList.add('ready');fromLocation();
})(document);
