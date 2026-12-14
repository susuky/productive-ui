// Graphviz Online, adapted from the distribution in main.js (BSD 3-Clause).
'use strict';
(() => {
const $ = id => document.getElementById(id);
const icon = {
 down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 graph:'M4 9h5v6H4zM15 3h5v6h-5zM15 15h5v6h-5zM9 12h3V6h3M12 12v6h3',
 split:'M3 4h18v16H3zM11 4v16',
 code:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 4l-4 16',
 share:'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 undo:'M8 4L3 9l5 5M4 9h10a6 6 0 0 1 0 12h-3',
 redo:'M16 4l5 5-5 5m4-5H10a6 6 0 0 0 0 12h3',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
 settings:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 in:'M2 12h13M10 7l5 5-5 5M20 5v14',out:'M4 5v14M9 12h13M17 7l5 5-5 5',
 note:'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4',
 open:'M3 19V5h7l2 3h8v3M3 19l3-8h16l-3 8z',
 external:'M14 4h6v6m0-6L9 15M9 5H4v15h15v-5',close:'M5 5l14 14M19 5 5 19'
};
function drawIcon(i,k) {
 i.setAttribute('aria-hidden','true');
 i.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icon[k]+'"/></svg>';
 return i;
}
document.querySelectorAll('[data-i]').forEach(i=>drawIcon(i,i.dataset.i));
const root=document.documentElement, pane=$('review'), engine=$('engine').querySelector('select'),
 format=$('format').querySelector('select'), raw=$('raw').querySelector('input'),
 note=$('note'), download=$('download'), sample=$('editor').textContent, original=$('example-dot').content.textContent,
 phone=matchMedia('(max-width: 840px)'), query=new URLSearchParams(location.search), app=window.GraphvizOnline=new EventTarget();
const editor=ace.edit('editor');
editor.setTheme('ace/theme/twilight');
editor.session.setMode('ace/mode/dot');
editor.setOptions({fontSize:phone.matches?16:14,showPrintMargin:false,wrap:true,scrollPastEnd:0.4});
editor.renderer.setPadding(12);
editor.renderer.setScrollMargin(12,12);
editor.textInput.getElement().setAttribute('aria-label','DOT source');
ace.require('ace/ext/settings_menu').init(editor);
$('settings').onclick=()=>{
 editor.showSettingsMenu();
 const exit=document.querySelector('.ace_closeButton');
 if(!exit)return;
 exit.tabIndex=0;
 exit.setAttribute('role','button');
 exit.setAttribute('aria-label','Close editor settings');
 exit.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')exit.click()};
};
$('find').onclick=()=>{editor.focus();editor.execCommand('find')};
for (const k of ['undo','redo']) $(k).onclick=()=>{editor.focus();editor[k]()};
const vizInstance=Viz.instance();
let graph, nodes=new Map(), selected=null, notes=new Map(), rendered=null, zoom=null, camera=null,
 timer, revision=0, loading=false, failed=false, edited=false, storageOK=true, surface, lastEngine='';
const storageKey='GraphvizOnline review '+location.pathname;
const link=()=> {
 const u=new URL(location.href);
 for(const k of ['url','raw','format','compressed','engine'])u.searchParams.delete(k);
 u.searchParams.set('engine',engine.value);
 u.searchParams.set('compressed',LZString.compressToEncodedURIComponent(editor.getValue()));
 u.hash='review='+LZString.compressToEncodedURIComponent(JSON.stringify({notes:[...notes],selected}));
 return u.href;
};
const state=()=>({dot:editor.getValue(),engine:engine.value,notes:[...notes],selected});
function showSaved(){
 $('saved').textContent=storageOK?(notes.size||edited?'Saved locally':''):'Local save failed · Use Share';
}
function persist(historyMode='replaceState') {
 if(loading) return;
 const data=state();
 try {localStorage.setItem(storageKey,JSON.stringify(data));storageOK=true}
 catch {storageOK=false}
 showSaved();
 const evt=new Event('updateState',{cancelable:true});
 app.dispatchEvent(evt);
 if(!evt.defaultPrevented) {
   const u=link();
   if(u!==location.href)history[historyMode](null,'',u);
 }
}
function validData(d) {
 return d && typeof d.dot==='string' && [...engine.options].some(o=>o.value===d.engine) &&
  Array.isArray(d.notes) && d.notes.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(v=>typeof v==='string')) &&
  (d.selected===null||typeof d.selected==='string');
}
function readLink(){
 const s=new URLSearchParams(location.search);
 let d={dot:sample,notes:[],engine:s.get('engine')||'dot',selected:'check_east'};
 if(s.has('raw'))return {...d,dot:s.get('raw'),selected:null};
 if(s.has('compressed')){
   d.dot=LZString.decompressFromEncodedURIComponent(s.get('compressed'));
   d.selected=null;
   if(location.hash.startsWith('#review='))Object.assign(d,JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(8))));
   return d;
 }
 if(location.hash.length>1)return {...d,dot:decodeURIComponent(location.hash.slice(1)),selected:null};
 if(!s.has('engine') && !s.has('format') && !s.has('presentation')) {
   try {const old=JSON.parse(localStorage.getItem(storageKey)); if(validData(old)) return old}catch {}
 }
 return d;
}
function openReview(data,push=false){
 if(!validData(data))return problem('This review needs DOT text, a supported engine, a selected node and a list of notes.');
 loading=true;
 clearTimeout(timer);
 notes=new Map(data.notes);
 selected=data.selected;
 camera=null;
 lastEngine='';
 engine.value=data.engine;
 if(push){format.value='svg';raw.checked=false}
 editor.setValue(data.dot,-1);
 editor.session.getUndoManager().reset();
 note.value=notes.get(selected)||'';
 edited=false;
 loading=false;
 render(push?'pushState':'replaceState');
}
function problem(message){
 $('problem').textContent=message;
 $('warning-title').textContent='Could not open review';
 $('proceed').hidden=true;
 $('warning').showModal();
}
function replaceReview(data){
 if(!validData(data))return problem('Choose a Graphviz review file (.json) or DOT graph (.dot or .gv).');
 if(edited||notes.size){
   $('problem').textContent='Opening this graph replaces the current review on this device. Save a copy from Share to keep both.';
   $('warning-title').textContent='Open another graph?';
   $('proceed').hidden=false;
   $('warning').returnValue='';
   $('warning').addEventListener('close',()=>{if($('warning').returnValue==='yes')openReview(data,true)},{once:true});
   $('warning').showModal();
 }else openReview(data,true);
}
$('dependencies').onclick=()=>replaceReview({dot:sample,engine:'dot',notes:[],selected:'check_east'});
$('example').onclick=()=>replaceReview({dot:original,engine:'dot',notes:[],selected:null});
$('load').onclick=()=>{$('sharing').close();$('file').click()};
$('upload').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const file=e.target.files[0];
 if(!file)return;
 e.target.value='';
 try {
   const text=await file.text();
   replaceReview(/\.json$/i.test(file.name)?JSON.parse(text):{dot:text,engine:'dot',notes:[],selected:null});
 } catch {problem('Could not read this file. Choose a saved review (.json) or a DOT graph.')}
};
$('share').onclick=()=>{
 $('shareurl').value=link();
 $('summary').textContent=engine.value+' · '+notes.size+' note'+(notes.size===1?'':'s')+(selected!==null?' · Selected '+selected:'');
 $('copied').textContent='';
 $('sharing').showModal();
};
$('shareurl').onclick=e=>e.target.select();
$('copy').onclick=async()=>{
 const el=$('shareurl');
 el.focus();el.select();
 try {
   if(navigator.clipboard)await navigator.clipboard.writeText(el.value);
   else if(!document.execCommand('copy'))throw Error();
   $('copied').textContent='Review link copied';
 }catch {$('copied').textContent='Copy the selected link to share this review.'}
};
$('save').onclick=()=>{
 const a=document.createElement('a');
 a.download='graphviz-review.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(state(),null,2)],{type:'application/json'}));
 a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
window.onpopstate=()=>{try{openReview(readLink())}catch{problem('Check the review link and try again.')}};
let dropdown;
function closeDropdown(back=false){
 if(!dropdown)return;
 const {box,button}=dropdown;
 box.hidden=true;
 button.setAttribute('aria-expanded','false');
 dropdown=null;
 if(back)button.focus();
}
for(const [name,id] of [['open','sources'],['export','formats']]){
 const button=$(name),box=$(id);
 button.onclick=()=>{
   const open=box.hidden;
   closeDropdown();
   if(open){
     dropdown={box,button};box.hidden=false;
     button.setAttribute('aria-expanded','true');
   }
 };
 box.onclick=e=>{if(e.target.closest('button,a'))closeDropdown()};
}
document.addEventListener('pointerdown',e=>{if(dropdown&&!dropdown.button.parentElement.contains(e.target))closeDropdown()});
document.addEventListener('focusin',e=>{if(dropdown&&!dropdown.button.parentElement.contains(e.target))closeDropdown()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDropdown(true)});

function make(tag,text,cls){
 const e=document.createElement(tag);
 if(text!==undefined)e.textContent=text;
 if(cls)e.className=cls;
 return e;
}
function svgElement(tag,attrs){
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 return e;
}
function identify(model) {
 const byIndex=new Map();
 const map=new Map();
 const counts=new Map();
 for(const item of (model.objects||[]).slice(model._subgraph_cnt||0)){
   const id=item.name;
   const label=item._ldraw_?.filter(op=>op.op==='T').map(op=>op.text).join(' ') || (item.label==='\\N'?id:item.label)||id;
   const record={id,label,from:new Set(),to:new Set(),adjacent:new Set()};
   byIndex.set(item._gvid,record);
   map.set(id,record);
   counts.set(label,(counts.get(label)||0)+1);
 }
 for(const item of map.values()) item.duplicate=counts.get(item.label)>1;
 for(const edge of model.edges||[]){
   const a=byIndex.get(edge.tail),b=byIndex.get(edge.head);
   if(!a||!b)continue;
   if(model.directed){a.to.add(b);b.from.add(a)}
   else {a.adjacent.add(b);b.adjacent.add(a)}
   edge.source=a.id;edge.target=b.id;
 }
 return map;
}
function markNotes(){
 for(const n of nodes.values()){
   n.el?.classList.toggle('annotated',notes.has(n.id));
   const title=n.label+(n.label===n.id?'':' · '+n.id)+(notes.has(n.id)?' · Note':'');
   if(n.option)n.option.textContent=title;
   n.el?.setAttribute('aria-label',title);
 }
}
function activate(id,reveal=true){
 if(!nodes.has(id)||failed)return;
 selected=id;
 paintSelection();
 persist();
 if(reveal)revealNode(nodes.get(id));
}
function revealNode(n){
 if(!n?.el||!zoom||!pane.clientWidth)return;
 const r=n.el.getBoundingClientRect(),b=pane.getBoundingClientRect();
 if(r.left<b.left||r.right>b.right||r.top<b.top||r.bottom>b.bottom)
  zoom.panBy({x:b.left+b.width/2-r.left-r.width/2,y:b.top+b.height/2-r.top-r.height/2});
}
function fillLinks(target,items) {
 target.replaceChildren();
 if(!items.size)target.append(make('span','None','none'));
 for (const item of items) {
   const btn=make('button');
   const label=make('span',item.label);
   if(item.label!==item.id)label.append(make('code',item.id));
   btn.append(label,drawIcon(make('i'),'right'));
   btn.onclick=()=>{
     activate(item.id);
     if(!phone.matches)$('nodes').focus({preventScroll:true});
   };
   target.append(btn);
 }
}
function paintSelection(){
 const n=nodes.get(selected);
 $('nodes').selectedIndex=n?n.option.index:-1;
 $('node-name').textContent=n?n.label:(nodes.size?'Select a node':'No nodes');
 $('node-id').textContent=n && n.id!==n.label?n.id:'';
 $('nodes').disabled=!nodes.size;
 $('prev').disabled=$('next').disabled=nodes.size<2;
 $('locate').disabled=note.disabled=!n;
 note.placeholder=n?'Add a note for '+n.id+'…':'Select a node to add a note';
 const text=n?notes.get(n.id)||'':'';
 if(note.value!==text)note.value=text;
 $('from').childNodes[1].textContent=graph.directed?'Incoming ':'Connected ';
 $('outgoing').parentElement.hidden=!graph.directed;
 const incoming=(graph.directed?n?.from:n?.adjacent)||new Set(),outgoing=n?.to||new Set();
 $('in-count').textContent=incoming.size;
 $('out-count').textContent=outgoing.size;
 fillLinks($('incoming'),incoming);fillLinks($('outgoing'),outgoing);
 for(const record of nodes.values()) {
   const el=record.el;
   if(!el)continue;
   el.classList.toggle('active',record===n);
   el.setAttribute('aria-pressed',String(record===n));
   el.classList.toggle('before',incoming.has(record));
   el.classList.toggle('after',outgoing.has(record));
 }
 for(const e of graph.edges||[]){
   if(!e.el)continue;
   e.el.classList.toggle('before',e.target===selected||(!graph.directed&&e.source===selected));
   e.el.classList.toggle('after',graph.directed&&e.source===selected);
 }
 markNotes();
}
$('nodes').onchange=e=>activate(e.target.value);
for(const [name,delta] of [['prev',-1],['next',1]])$(name).onclick=()=>{
 const keys=[...nodes.keys()];
 activate(keys[($('nodes').selectedIndex+delta+keys.length)%keys.length]);
};
note.oninput=()=>{
 if(!nodes.has(selected))return;
 if(note.value==='')notes.delete(selected);
 else notes.set(selected,note.value);
 edited=true;
 markNotes();
 persist();
};
$('locate').onclick=()=>{
 if(!nodes.has(selected))return;
 if(root.dataset.view==='diagram')view(phone.matches?'dot':'split');
 const quoted='"'+selected.replaceAll('"','\\"')+'"';
 const target=editor.getValue().includes(quoted)?quoted:selected;
 editor.focus();
 editor.find(target,{wrap:true,caseSensitive:true,wholeWord:target===selected&&/^\w+$/u.test(target),regExp:false,backwards:false,start:{row:0,column:0}});
};
// Text-only magnification changes SVG glyphs without moving Graphviz's edge routes.
// Enlarge the whole drawing by that factor so text, nodes and hit areas stay aligned.
let labelSize;
function scaleDrawing(svg) {
 const first=svg.querySelector('.node text[font-size]');
 if(!first)return;
 let last=1;
 labelSize=new ResizeObserver(()=>{
   if(!zoom||!svg.clientWidth)return;
   const factor=parseFloat(getComputedStyle(first).fontSize)/parseFloat(first.getAttribute('font-size'));
   if(!Number.isFinite(factor)||factor<=0||Math.abs(factor-last)<.02)return;
   for(const label of svg.querySelectorAll('text[font-size]')){
     const original=Number(label.getAttribute('font-size'));
     const scale=original/parseFloat(getComputedStyle(label).fontSize);
     const x=parseFloat(label.getAttribute('x')),y=parseFloat(label.getAttribute('y'));
     if(!Number.isFinite(x+y+scale))continue;
     const initial=label.dataset.originalTransform??=label.getAttribute('transform')||'';
     label.setAttribute('transform',initial+' translate('+x+' '+y+') scale('+scale+') translate('+(-x)+' '+(-y)+')');
   }
   zoom.zoomBy(factor/last);
   last=factor;
   remember();
   requestAnimationFrame(()=>revealNode(nodes.get(selected)));
 });
 labelSize.observe(first);
}
function wire(svg){
 svg.dataset.wired="yes";
 for(const el of svg.querySelectorAll('g.node')) {
   const id=el.querySelector('title')?.textContent;
   const item=nodes.get(id);
   if(!item)continue;
   item.el=el;
   el.setAttribute('role','button');
   el.setAttribute('tabindex',0);
   el.dataset.nodeId=id;
   const box=el.getBBox(),label=el.querySelector('text');
   const hit=svgElement('rect',{x:box.x-2.5,y:box.y-2.5,width:box.width+5,height:box.height+5,'class':'target'});
   el.insertBefore(hit,el.querySelector('title').nextSibling);
   if(item.duplicate&&label&&el.querySelectorAll('text').length===1&&box.height>29&&item.id.length<=15){
     const key=item.label.toLowerCase()+'_';
     const short=id.toLowerCase().startsWith(key)?id.slice(key.length):id;
     const suffix=[...nodes.values()].some(o=>o.id!==id&&o.label===item.label&&o.id.endsWith(short))?id:short;
     label.setAttribute('dy','-6');
     const small=svgElement('text',{x:box.x+box.width/2,y:box.y+box.height/2+11,'text-anchor':'middle','class':'disambiguate','font-size':Math.min(12,(box.width-6)/(Math.max(suffix.length,1)*0.61))});
     small.textContent=suffix;
     el.append(small);
   }
   const dot=svgElement('circle',{cx:box.x+box.width-2,cy:box.y+2,r:3.7,'class':'note-dot'});
   el.append(dot);
   el.addEventListener('keydown',event=>{
     if(event.key==='Enter'||event.key===' '){event.preventDefault();activate(id)}
   });
   el.addEventListener('focus',()=>revealNode(item));
 }
 const semantic=new Map();
 for(const edge of graph.edges||[]){
   const key=edge.source+(graph.directed?'->':'--')+edge.target;
   semantic.set(key,edge);
 }
 for(const el of svg.querySelectorAll('g.edge')){
   const title=el.querySelector('title')?.textContent;
   const edge=graph.edges?.find(e=>e.id===el.id||'edge'+(e._gvid+1)===el.id);
   const matched=semantic.get(title)||edge;
   if(matched){
     const record=edge&&edge.source===matched.source&&edge.target===matched.target?edge:matched;
     record.el=el;
   }
 }
 let touch=null;
 svg.addEventListener('pointerdown',e=>{touch={x:e.clientX,y:e.clientY}});
 svg.addEventListener('click',e=>{
   const hit=e.target.closest('g.node');
   if(!hit||!touch||Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>7)return;
   if(!e.metaKey&&!e.ctrlKey){
     e.preventDefault();
     activate(hit.dataset.nodeId,false);
   }
 });
}
function remember(){
 if(!zoom||!surface?.clientWidth)return;
 const pan=zoom.getPan();
 camera={z:zoom.getZoom(),x:pan.x-surface.clientWidth/2,y:pan.y-surface.clientHeight/2,
 width:surface.clientWidth,height:surface.clientHeight};
}
function fit(){
 if(!zoom||!surface?.clientWidth)return;
 zoom.resize().fit().center();
 camera=null;
}
function applyZoom(){
 if(!surface?.clientWidth||!surface.isConnected)return;
 if(!surface.dataset.wired){wire(surface);paintSelection();scaleDrawing(surface)}
 if(!zoom){
   zoom=svgPanZoom(surface,{
     zoomEnabled:true,controlIconsEnabled:false,fit:true,center:true,minZoom:0.05,maxZoom:50,
     customEventsHandler: {
       haltEventListeners:['touchstart','touchend','touchmove','touchleave','touchcancel'],
       init({instance,svgElement}){
         const hammer=this.hammer=new Hammer(svgElement,{inputClass:Hammer.TouchInput});
         hammer.get('pinch').set({enable:true});
         let x=0,y=0,z=1;
         hammer.on('doubletap',()=>instance.zoomIn());
         hammer.on('panstart panmove',ev=>{
           if(ev.type==='panstart')x=y=0;
           instance.panBy({x:ev.deltaX-x,y:ev.deltaY-y});
           x=ev.deltaX;y=ev.deltaY;
         });
         hammer.on('pinchstart pinchmove',ev=>{
           const b=svgElement.getBoundingClientRect();
           if(ev.type==='pinchstart')z=instance.getZoom();
           instance.zoomAtPoint(z*ev.scale,{x:ev.center.x-b.left,y:ev.center.y-b.top});
         });
       },
       destroy(){this.hammer.destroy()}
     }
   });
 }
 if(!camera)fit();
 else {
   zoom.resize().zoom(camera.z).pan({x:camera.x+surface.clientWidth/2,y:camera.y+surface.clientHeight/2});
 }
}
function clearSurface(){
 labelSize?.disconnect();
 if(zoom){zoom.destroy();zoom=null}
 surface=null;
 pane.querySelector('.render')?.remove();
}
$('fit').onclick=fit;
$('plus').onclick=()=>{zoom?.zoomIn();remember()};
$('minus').onclick=()=>{zoom?.zoomOut();remember()};
pane.addEventListener('wheel',()=>requestAnimationFrame(remember),{passive:true});
pane.addEventListener('pointerup',()=>requestAnimationFrame(remember));
pane.addEventListener('dblclick',()=>requestAnimationFrame(remember));
new ResizeObserver(()=>applyZoom()).observe(pane);
new ResizeObserver(()=>{if($('editor-pane').clientWidth)editor.resize(true)}).observe($('editor-pane'));
function view(mode) {
 if(phone.matches&&mode==='split')mode='diagram';
 root.dataset.view=mode;
 placeEngine();
 document.querySelectorAll('[data-view] button[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
 if(mode!=='dot')applyZoom();
 if(mode!=='diagram')editor.resize(true);
}
for(const btn of document.querySelectorAll('nav button'))btn.onclick=()=>view(btn.dataset.view);
function placeEngine() {
 if(phone.matches&&root.dataset.view!=='dot')$('graphbar').prepend($('engine'));
 else if(phone.matches)$('editbar').prepend($('engine'));
 else $('tools').prepend($('engine'));
}
phone.addEventListener('change',()=>{placeEngine()});
phone.addEventListener('change',()=>{if(phone.matches&&root.dataset.view==='split')view('diagram')});
function resize(pct){
 pct=Math.max(20,Math.min(67,pct));
 root.style.setProperty('--w',pct+'%');
 $('splitter').setAttribute('aria-valuenow',Math.round(pct));
}
$('splitter').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);e.preventDefault()};
$('splitter').onpointermove=e=>{if(e.target.hasPointerCapture(e.pointerId))resize(100*e.clientX/innerWidth)};
$('splitter').ondblclick=()=>resize(50);
$('splitter').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))resize(parseFloat($('splitter').getAttribute('aria-valuenow'))+(e.key==='ArrowRight'?3:-3))};

async function bitmap(source){
 const img=new Image();
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
 await img.decode();
 const canvas=make('canvas');
 canvas.width=img.width*devicePixelRatio;
 canvas.height=img.height*devicePixelRatio;
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 const png=new Image();
 png.src=canvas.toDataURL('image/png');
 png.width=img.width;
 png.height=img.height;
 png.alt='Graphviz PNG';
 return png;
}
function show_error(e){
 failed=true;
 $('edit-error').hidden=false;
 $('edit-error').textContent=$('error').textContent=e.message||'Check DOT syntax.';
 $('error').hidden=false;
 $('panel').hidden=true;
 $('zoom').hidden=true;
 $('graphname').textContent='Graph error';
 $('counts').textContent='';
 download.removeAttribute('href');
 clearSurface();
}
async function render(historyMode='replaceState'){
 clearTimeout(timer);
 const ticket=++revision;
 const dot=editor.getValue(),dest=format.value;
 const visual=dest==='svg'&&!raw.checked;
 const options={engine:engine.value,format:dest};
 download.removeAttribute('href');
 raw.disabled=dest!=='svg';
 $('raw').classList.toggle('disabled',raw.disabled);
 if(lastEngine!==engine.value)camera=null;
 lastEngine=engine.value;
 try {
   const viz=await vizInstance;
   if(ticket!==revision)return;
   if(!dot.trim())throw Error('Enter a DOT graph to begin.');
   const svg=dest==='png'||dest==='svg';
   const result=svg?viz.renderSVGElement(dot,options):viz.render(dot,options);
   if(!svg&&result.status!=='success')throw Error(result.errors?.[0]?.message||'Could not render this graph.');
   const model=dest==='json'?JSON.parse(result.output):viz.renderJSON(dot,{engine:engine.value});
   const source=svg?new XMLSerializer().serializeToString(result):result.output;
   const img=dest==='png'?await bitmap(source):null;
   if(ticket!==revision)return;
   app.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
   const mime={svg:'image/svg+xml',json:'application/json',ps:'application/postscript'}[dest]||'text/plain';
   download.href=img?img.src:'data:'+mime+';charset=utf-8,'+encodeURIComponent(source);
   download.download='graphviz.'+dest;
   clearSurface();
   failed=false;
   $('edit-error').hidden=$('error').hidden=true;
   $('panel').hidden=!visual;
   $('zoom').hidden=!visual;
   $('restore').hidden=visual;
   $('graphname').textContent=model.name&&model.name!=='%3'?model.name:'Graph';
   graph=model;
   nodes=identify(model);
   $('counts').textContent=visual?nodes.size+' node'+(nodes.size===1?'':'s')+' · '+(model.edges?.length||0)+' edge'+(model.edges?.length===1?'':'s'):dest.toUpperCase()+(raw.checked&&dest==='svg'?' source':'');
   if(selected===null&&nodes.size)selected=nodes.keys().next().value;
   $('nodes').replaceChildren();
   for(const n of nodes.values()){
     n.option=new Option(n.label,n.id);
     $('nodes').append(n.option);
   }
   const holder=make('div',undefined,visual?'render live':'render native');
   pane.append(holder);
   if(visual){
     surface=result;
     holder.append(result);
     applyZoom();
   }else if(img)holder.append(img);
   else {
     holder.id='text';
     holder.tabIndex=0;
     holder.textContent=source;
   }
   paintSelection();
   rendered=dot;
 }catch(e){if(ticket===revision)show_error(e)}
 if(ticket===revision)persist(historyMode);
}
editor.session.setValueAndRenderGraphImmediately=value=>{
 loading=true;
 editor.session.setValue(value);
 loading=false;
 render();
};
editor.session.on('change',()=>{
 if(loading)return;
 ++revision;
 clearTimeout(timer);
 download.removeAttribute('href');
 edited=true;
 timer=setTimeout(()=>render('pushState'),320);
});
window.addEventListener('pagehide',()=>{if(edited&&editor.getValue()!==rendered)persist()});
format.onchange=raw.onchange=()=>{
 if(root.dataset.view==='dot')view(phone.matches?'diagram':'split');
 render();
};
engine.onchange=()=>{edited=true;render('pushState')};
$('restore').onclick=()=>{
 format.value='svg';
 raw.checked=false;
 render();
};
Object.assign(app,{editor,reviewElement:pane,show_error});
const startup=new Event('startup',{cancelable:true});
app.dispatchEvent(startup);
if(startup.defaultPrevented)return;
if(query.has('format')&&[...format.options].some(opt=>opt.value===query.get('format')))format.value=query.get('format');
if(query.has('presentation')){
 const options=query.get('presentation').split(',');
 root.classList.add('presentation');
 for(const option of options)if(option&&/^[a-z-]+$/.test(option))root.classList.add(option);
}
view(phone.matches||query.has('presentation')?'diagram':'split');
if(query.has('url')&&!query.has('raw')&&!query.has('compressed')){
 fetch(query.get('url')).then(r=>{if(!r.ok)throw Error('Could not load DOT.');return r.text()})
 .then(dot=>openReview({dot,engine:query.get('engine')||'dot',notes:[],selected:null})).catch(show_error);
}else {
 try{openReview(readLink())}catch{problem('Check the review link and try again.')}
}
})();
