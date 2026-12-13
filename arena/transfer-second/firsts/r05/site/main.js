'use strict';
// Based on GraphvizOnline by dreampuf, BSD-3-Clause (see LICENSE).
(()=>{
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s), root=document.documentElement;
const hub=globalThis.GraphvizOnline??=new EventTarget();
const editor=ace.edit('editor'),review=$('#review'),engine=$('#engine select'),format=$('#format select'),raw=$('#raw input'),download=$('#download');
const params=new URLSearchParams(location.search), mobile=matchMedia('(max-width:900px)'),viz=Viz.instance();
let selected=null,direction='both',depth='all',notes=new Map(),nodes=new Map(),edges=[],past=[],future=[],duplicates=new Set();
let pz=null,view=null,rendered=null,name='',timer,saveTimer,noticeTimer,serial=0,first=true,fitting=false,valid=false;
function make(tag,text,cls){
 const el=document.createElement(tag);
 if(text!=null)el.textContent=text;
 if(cls)el.className=cls;
 return el;
}
function notice(s){
 clearTimeout(noticeTimer);
 $('#message').textContent=s;
 $('#message').hidden=false;
 noticeTimer=setTimeout(()=>$('#message').hidden=true,3000);
}
function toggleEditor(open){
 root.classList.toggle('editor-collapsed',!open);
 $('#toggle-btn').setAttribute('aria-pressed',open);
 $('#toggle-btn').title=open?'Hide DOT editor':'Show DOT editor';
 if(open)editor.resize(true);
}
$('#toggle-btn').onclick=()=>toggleEditor(root.classList.contains('editor-collapsed'));
mobile.onchange=()=>toggleEditor(!mobile.matches&&!params.has('presentation'));
$('#splitter').onpointerdown=e=>{
 const bar=e.currentTarget;
 bar.setPointerCapture(e.pointerId);
 bar.onpointermove=({clientX})=>root.style.setProperty('--editor-width',Math.max(170,Math.min(innerWidth-530,clientX))+'px');
 bar.onlostpointercapture=()=>bar.onpointermove=null;
};
$('#splitter').ondblclick=()=>root.style.setProperty('--editor-width','50%');
new ResizeObserver(()=>editor.resize(true)).observe($('#editor-pane'));
function status(text,error=false){
 $('#status').textContent=text;
 $('#status').classList.toggle('bad',error);
}
function showError(err){
 valid=false;
 $('#error').textContent=err.message||String(err);
 $('#error').hidden=false;
 $('#stage').classList.add('invalid');
 $('#detail').hidden=$('#find').disabled=$('#zoom').hidden=$('#crumbs').hidden=true;
 download.removeAttribute('href');
 status('Render failed',true);
}
function storeView(){
 if(!pz||fitting||!review.clientWidth)return;
 const p=pz.getPan(),s=pz.getSizes();
 view={zoom:pz.getZoom(),x:(s.width/2-p.x)/s.realZoom/s.viewBox.width,y:(s.height/2-p.y)/s.realZoom/s.viewBox.height};
 $('#fit').textContent=Math.round(view.zoom*100)+'%';
}
function restore(v){
 if(!pz)return;
 fitting=true;
 if(v){
  pz.zoom(v.zoom);
  const s=pz.getSizes();
  pz.pan({x:s.width/2-v.x*s.realZoom*s.viewBox.width,y:s.height/2-v.y*s.realZoom*s.viewBox.height});
 }else pz.resetZoom().center();
 fitting=false;
 storeView();
}
function center(force=false){
 const el=nodes.get(selected)?.el;
 if(!el||!pz)return;
 const r=review.getBoundingClientRect(),b=el.getBoundingClientRect();
 if(force||b.left<r.left||b.right>r.right||b.top<r.top||b.bottom>r.bottom){
  pz.panBy({x:r.left+r.width/2-b.left-b.width/2,y:r.top+r.height/2-b.top-b.height/2});
  storeView();
 }
}
new ResizeObserver(()=>{
 if(!pz||review.clientWidth<1||review.clientHeight<1)return;
 const saved=view;
 fitting=true;
 pz.resize().fit().center();
 restore(saved);
}).observe(review);
$('#plus').onclick=()=>pz?.zoomIn();
$('#minus').onclick=()=>pz?.zoomOut();
$('#fit').onclick=()=>{restore(null);queueSave()};
$('#center').onclick=()=>center(true);
function snapshot(){
 storeView();
 return {dot:editor.getValue(),engine:engine.value,format:format.value,raw:raw.checked,selected,direction,depth,notes:Object.fromEntries(notes),view};
}
function link(full){
 const url=new URL(location.href);
 for(const k of ['compressed','raw','url'])url.searchParams.delete(k);
 url.searchParams.set('engine',engine.value);
 url.searchParams.set('format',format.value);
 if(full)url.hash='review='+LZString.compressToEncodedURIComponent(JSON.stringify(snapshot()));
 else{url.searchParams.set('compressed',LZString.compressToEncodedURIComponent(editor.getValue()));url.hash=''}
 return url.href;
}
function save(){
 clearTimeout(saveTimer);
 if(!hub.dispatchEvent(new Event('updateState',{cancelable:true})))return;
 history.replaceState(null,'',link(true));
 $('#saved').textContent=notes.has(selected)?'Saved':'';
}
window.addEventListener('pagehide',()=>{if(saveTimer)save()});
function queueSave(){
 if(fitting)return;
 clearTimeout(saveTimer);
 saveTimer=setTimeout(save,220);
}
function option(select,v){
 if(Array.from(select.options).some(o=>o.value===v))select.value=v;
}
function load(data){
 if(typeof data?.dot!=='string'||(data.notes&&Object.values(data.notes).some(v=>typeof v!=='string')))throw Error('Choose a review JSON or a DOT file.');
 clearTimeout(saveTimer);
 destroy();
 view=data.view||null;
 if(view&&![view.x,view.y,view.zoom].every(Number.isFinite))view=null;
 notes=new Map(Object.entries(data.notes||{}));
 selected=data.selected??null;
 direction=['both','in','out'].includes(data.direction)?data.direction:'both';
 depth=data.depth==='one'?'one':'all';
 first=!('selected'in data);
 past=[];future=[];
 option(engine,data.engine??'dot');
 option(format,data.format??'svg');
 raw.checked=!!data.raw;
 rendered=null;
 editor.session.setValueAndRenderGraphImmediately(data.dot);
}
function shareMode(kind){
 const full=kind==='review';
 $$('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 $('#summary').textContent=full?'Includes DOT, '+notes.size+' node note'+(notes.size===1?'':'s')+', layout, selection, paths and zoom.':'Share the DOT source and layout without notes.';
 $('#shareurl').value=link(full);
 $('#copy').lastChild.nodeValue='Copy link';
 $('#save').href='data:'+(full?'application/json':'text/plain')+';charset=utf-8,'+encodeURIComponent(full?JSON.stringify(snapshot(),null,2):editor.getValue());
 $('#save').download=(name||'graph')+(full?'.review.json':'.dot');
 $('#save').lastChild.nodeValue=full?'Save review (.json)':'Save DOT (.dot)';
}
$('#share').onclick=()=>{shareMode('review');$('#handoff').showModal()};
$$('[data-kind]').forEach(b=>b.onclick=()=>shareMode(b.dataset.kind));
$('#shareurl').onclick=e=>e.target.select();
$('#copy').onclick=async()=>{
 const field=$('#shareurl');
 field.select();
 let ok=false;
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{ok=document.execCommand('copy')}
 $('#copy').lastChild.nodeValue=ok?'Copied':'Select & copy';
};
$('#openFile').onclick=$('#import').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const file=e.target.files[0];
 if(!file)return;
 e.target.value='';
 $('#handoff').close();
 try{
  const text=await file.text();
  load(/\.json$/i.test(file.name)||text.trimStart().startsWith('{')?JSON.parse(text):{dot:text});
  if(mobile.matches)toggleEditor(false);
  notice('Opened '+file.name);
 }catch(err){notice('Could not open file. '+err.message)}
};
$$('dialog').forEach(d=>d.querySelector('.heading button').onclick=()=>d.close());

// Graphviz's parsed objects give stable DOT names, even for duplicate labels.
function indexGraph(json,svg){
 nodes=new Map();edges=[];
 const objs=json.objects||[],groups=objs.slice(0,json._subgraph_cnt||0);
 const byId=new Map(Array.from(svg?.querySelectorAll('g.node')||[],el=>[el.querySelector('title')?.textContent,el]));
 const byEdge=new Map();
 for(const el of svg?.querySelectorAll('g.edge')||[]){
  const k=el.querySelector('title')?.textContent;
  if(!byEdge.has(k))byEdge.set(k,[]);
  byEdge.get(k).push(el);
 }
 const labels=new Set();
 duplicates=new Set();
 for(const obj of objs.slice(groups.length)){
  const id=obj.name,el=byId.get(id);
  const text=Array.from(el?.querySelectorAll('text')||[],t=>t.textContent).join(' ');
  const label=text||(obj.label&&obj.label!=='\\N'?obj.label:id);
  if(labels.has(label))duplicates.add(label);
  labels.add(label);
  const group=groups.find(g=>g.nodes?.includes(obj._gvid));
  nodes.set(id,{id,label,el,group:group?.label||group?.name||'',in:[],out:[]});
  if(!el)continue;
  el.setAttribute('tabindex','0');
  el.setAttribute('role','button');
  el.setAttribute('aria-label',label+' · '+id);
  el.dataset.id=id;
  let down;
  el.addEventListener('pointerdown',e=>down=e);
  el.addEventListener('click',e=>{
   e.preventDefault();
   if(down&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>7)return;
   select(id);
  });
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(id)}};
 }
 for(const e of json.edges||[]){
  const from=objs[e.tail].name,to=objs[e.head].name;
  const key=from+(e.tailport?':'+e.tailport:'')+(json.directed?'->':'--')+to+(e.headport?':'+e.headport:'');
  const edge={from,to,el:byEdge.get(key)?.shift()};
  if(!nodes.has(from)||!nodes.has(to))continue;
  nodes.get(from).out.push(edge);
  nodes.get(to).in.push(edge);
  if(!json.directed){
   nodes.get(from).in.push(edge);
   nodes.get(to).out.push(edge);
  }
  edges.push(edge);
 }
 name=json.name?.startsWith('%')?'graph':json.name;
 $('#filename').lastChild.nodeValue=(name||'graph')+'.dot';
 document.title=(name||'Graph')+' · Graphviz';
 $('.counts').textContent=nodes.size+' nodes · '+edges.length+' edges';
 if(first)selected=Array.from(nodes.values()).find(n=>duplicates.has(n.label))?.id??nodes.keys().next().value??null;
 if(!nodes.has(selected))selected=null;
 first=false;
}
function trace(dir){
 const found=new Map([[selected,0]]),links=new Set();
 // Map iteration visits newly inserted nodes in breadth-first order.
 for(const [id,distance] of found){
  if(depth==='one'&&distance>0)break;
  for(const edge of nodes.get(id)?.[dir]||[]){
   const next=edge.from===id?edge.to:edge.from;
   links.add(edge);
   if(!found.has(next))found.set(next,distance+1);
  }
 }
 found.delete(selected);
 return {found,links};
}
function tint(item,up,down,active){
 const c=item.el?.classList;
 if(!c)return;
 c.toggle('selected',!!active);
 c.toggle('up',!!up);
 c.toggle('down',!!down);
 c.toggle('inactive',selected!==null&&!active&&!up&&!down);
}
function mark(node){
 const el=node?.el;
 if(!el)return;
 let m=el.querySelector('.marker');
 if(!notes.has(node.id)){m?.remove();return}
 if(m)return;
 const b=el.getBBox();
 m=document.createElementNS('http://www.w3.org/2000/svg','circle');
 Object.entries({class:'marker',cx:b.x+b.width*.87,cy:b.y+3,r:5,stroke:'white','stroke-width':1.5,fill:'#e59c10'}).forEach(([k,v])=>m.setAttribute(k,v));
 el.append(m);
}
function route(dir,data,other){
 const line=make('div',null,'route '+(dir==='in'?'up':'down'));
 line.append(make('b',(dir==='in'?'↙ In':'↗ Out')+' · '+data.found.size));
 if(!data.found.size)line.append(make('small','None'));
 for(const [id,hops]of data.found){
  const n=nodes.get(id),b=make('button',n.label);
  if(duplicates.has(n.label))b.append(make('code',id));
  if(hops>1)b.append(make('span',hops+' hops'));
  if(other?.found.has(id))b.append(make('span','↻'));
  b.title=(n.group?n.group+' · ':'')+id+' · '+hops+' hop'+(hops===1?'':'s')+(other?.found.has(id)?' · cycle':'');
  b.onclick=()=>select(id);
  line.append(b);
 }
 $('#lists').append(line);
}
function draw(reload=true){
 const n=nodes.get(selected);
 const incoming=direction!=='out'&&n?trace('in'):null;
 const outgoing=direction!=='in'&&n?trace('out'):null;
 $('#detail').hidden=!n||!valid;
 $('#back').disabled=!past.some(id=>nodes.has(id));
 $('#forward').disabled=!future.some(id=>nodes.has(id));
 $('#center').disabled=!n;
 $('#total').textContent=notes.size;
 $('#find').disabled=!valid||!nodes.size;
 for(const node of nodes.values()){
  tint(node,incoming?.found.has(node.id),outgoing?.found.has(node.id),node===n);
  node.el?.setAttribute('aria-pressed',String(node===n));
  mark(node);
 }
 for(const edge of edges){
  let up=incoming?.links.has(edge),down=outgoing?.links.has(edge);
  if(up&&down&&edge.from===selected)up=false;
  if(up&&down&&edge.to===selected)down=false;
  tint(edge,up,down);
 }
 if(!n)return;
 $('#nodeName').textContent=n.label;
 $('#nodeId').textContent=n.id;
 $('#nodeId').title=n.id;
 $('#nodeName').title=n.group?n.group+' · '+n.label:n.label;
 $$('[data-dir]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dir===direction));
 $('#depth').value=depth;
 $('#lists').replaceChildren();
 if(incoming)route('in',incoming,outgoing);
 if(outgoing)route('out',outgoing,incoming);
 if(reload){
  $('#note').value=notes.get(selected)||'';
  $('#note').placeholder='Write a note for '+n.id+'…';
  $('#saved').textContent=notes.has(selected)?'Saved':'';
  $('#delete').disabled=!notes.has(selected);
 }
}
function select(id,record=true){
 if(id!==null&&!nodes.has(id))return;
 if(record&&selected!==null&&id!==selected){past.push(selected);future=[]}
 selected=id;
 draw();
 requestAnimationFrame(()=>center());
 queueSave();
}
function jump(stack,reverse){
 while(stack.length){
  const id=stack.pop();
  if(nodes.has(id)){
   if(selected!==null)reverse.push(selected);
   select(id,false);break;
  }
 }
}
$('#back').onclick=()=>jump(past,future);
$('#forward').onclick=()=>jump(future,past);
$('#clear').onclick=()=>select(null);
$$('[data-dir]').forEach(b=>b.onclick=()=>{direction=b.dataset.dir;draw(false);queueSave()});
$('#depth').onchange=e=>{depth=e.target.value;draw(false);queueSave()};
$('#note').oninput=e=>{
 if(selected===null)return;
 if(e.target.value.trim())notes.set(selected,e.target.value);
 else notes.delete(selected);
 $('#delete').disabled=!notes.has(selected);
 $('#total').textContent=notes.size;
 mark(nodes.get(selected));
 $('#saved').textContent='Saving…';
 queueSave();
};
$('#delete').onclick=()=>{
 if(notes.has(selected)&&confirm('Delete the note for '+selected+'?')){
  notes.delete(selected);draw();save();
 }
};
let browseNotes=false;
function populate(){
 const q=$('#query').value.trim().toLowerCase(),results=$('#results');
 results.replaceChildren();
 for(const id of(browseNotes?notes.keys():nodes.keys())){
  const n=nodes.get(id);
  if(![id,n?.label,n?.group,notes.get(id)].join(' ').toLowerCase().includes(q))continue;
  const b=make('button',n?(n.group?n.group+' / ':'')+n.label:'Missing from graph');
  b.append(make('code',id));
  if(notes.has(id))b.append(make('small',notes.get(id)));
  if(!n){
   b.append(make('small','Remove saved note…'));
   b.onclick=()=>{if(confirm('Delete the saved note for '+id+'?')){notes.delete(id);populate();$('#total').textContent=notes.size;queueSave()}};
  }else b.onclick=()=>{
   $('#browse').close();select(id);requestAnimationFrame(()=>center(true));
  };
  results.append(b);
 }
 if(!results.childElementCount)results.append(make('p',q?'No matching nodes.':browseNotes?'Select a node to write its first note.':'No nodes.'));
}
function browse(mode){
 browseNotes=mode;
 $('#browseTitle').textContent=mode?'Notes · '+notes.size:'Find node';
 $('#query').value='';
 populate();
 $('#browse').showModal();
 $('#query').focus();
}
$('#find').onclick=()=>browse(false);
$('#allNotes').onclick=()=>browse(true);
$('#query').oninput=populate;
$('#query').onkeydown=e=>{if(e.key==='Enter')$('#results button')?.click()};

function destroy(){
 if(pz){pz.destroy();pz=null}
}
function mount(svg){
 fitting=true;
 pz=svgPanZoom(svg,{
  zoomEnabled:true,fit:true,center:true,controlIconsEnabled:false,minZoom:.15,maxZoom:30,
  onZoom:()=>{storeView();queueSave()},onPan:()=>{storeView();queueSave()},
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
 fitting=false;
 const initial=!view;
 restore(view);
 if(initial&&innerWidth<680&&selected&&!params.has('presentation')){
  pz.zoom(Math.max(1,Math.min(2.7,820/review.clientWidth)));
  requestAnimationFrame(()=>center(true));
 }
}
async function render(){
 clearTimeout(timer);
 const count=++serial;
 const dot=editor.getValue(),eng=engine.value,fmt=format.value;
 raw.disabled=fmt!=='svg';
 status('Rendering…');
 try{
  const v=await viz;
  if(count!==serial)return;
  const options={engine:eng};
  const graphic=fmt==='svg'||fmt==='png';
  const result=graphic?v.renderSVGElement(dot,options):v.render(dot,{...options,format:fmt});
  if(result.status&&result.status!=='success')throw result.errors[0];
  const json=JSON.parse(v.renderString(dot,{...options,format:'json'}));
  hub.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
  const str=graphic?new XMLSerializer().serializeToString(result):result.output;
  let uri='data:'+(graphic?'image/svg+xml':'text/plain')+';charset=utf-8,'+encodeURIComponent(str);
  const svg=fmt==='svg'&&!raw.checked?result:null;
  let output=svg;
  if(fmt==='png'){
   const image=new Image();
   image.src=uri;await image.decode();
   if(count!==serial)return;
   const canvas=make('canvas');
   canvas.width=image.width*devicePixelRatio;canvas.height=image.height*devicePixelRatio;
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   uri=canvas.toDataURL('image/png');
   output=new Image();output.src=uri;output.width=image.width;output.alt='Graphviz';
  }else if(!svg){
   output=make('pre',str);output.id='text';
  }
  if(rendered!==null&&rendered!==eng+dot)view=null;
  rendered=eng+dot;
  destroy();
  review.replaceChildren(output);
  review.scrollTop=review.scrollLeft=0;
  download.href=uri;
  download.download='graphviz.'+fmt;
  $('#error').hidden=true;
  $('#stage').classList.remove('invalid');
  $('#zoom').hidden=!svg;
  $('#crumbs').hidden=false;
  valid=true;
  indexGraph(json,svg);
  draw();
  if(svg)mount(svg);
  status('Rendered');
  save();
 }catch(e){showError(e);console.warn(e);queueSave()}
}
editor.setTheme('ace/theme/twilight');
editor.session.setMode('ace/mode/dot');
editor.setOptions({showPrintMargin:false,tabSize:2,useSoftTabs:true});
editor.renderer.setPadding(12);
editor.renderer.setScrollMargin(12,12);
editor.session.setValueAndRenderGraphImmediately=value=>{editor.session.setValue(value);render()};
editor.session.on('change',()=>{
 clearTimeout(timer);
 status('Editing…');
 timer=setTimeout(render,450);
});
const cursor=()=>{
 const p=editor.getCursorPosition();
 $('#cursor').textContent='Ln '+(p.row+1)+', Col '+(p.column+1);
};
cursor();editor.selection.on('changeCursor',cursor);
function run(){
 if(mobile.matches)toggleEditor(false);
 render();
}
$('#run').onclick=run;
editor.commands.addCommand({name:'render',bindKey:{win:'Ctrl-Enter',mac:'Command-Enter'},exec:run});
engine.onchange=format.onchange=raw.onchange=render;
window.addEventListener('keydown',e=>{
 if($('dialog[open]'))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!editor.isFocused()){
  e.preventDefault();browse(false);
 }
 if(e.key==='Escape'&&!editor.isFocused()&&e.target.tagName!=='TEXTAREA')select(null);
});
Object.assign(hub,{editor,reviewElement:review,show_error:showError});
if(!hub.dispatchEvent(new Event('startup',{cancelable:true})))return;
if(params.has('presentation')){
 root.classList.add('hide-editor-toggle');
 for(const flag of params.get('presentation').split(',')){
  if(flag==='editable')root.classList.remove('hide-editor-toggle');
  if(/^(hide|show)-[a-z]+$/.test(flag))root.classList.add(flag);
 }
}
toggleEditor(!mobile.matches&&!params.has('presentation'));
root.classList.add('ready');
editor.resize(true);
async function start(){
 try{
  const hash=location.hash.slice(1);
  if(hash.startsWith('review='))return load(JSON.parse(LZString.decompressFromEncodedURIComponent(hash.slice(7))));
  option(engine,params.get('engine'));option(format,params.get('format'));
  let dot=editor.getValue();
  if(params.has('raw'))dot=params.get('raw');
  else if(params.has('compressed'))dot=LZString.decompressFromEncodedURIComponent(params.get('compressed'));
  else if(params.has('url')){
   const response=await fetch(params.get('url'));
   if(!response.ok)throw Error(response.statusText);
   dot=await response.text();
  }else if(hash)dot=decodeURIComponent(hash);
  editor.session.setValueAndRenderGraphImmediately(dot);
 }catch(e){showError(e)}
}
window.onhashchange=start;
start();
})();

