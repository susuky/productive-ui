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


const $=id=>document.getElementById(id), root=document.documentElement,editor=ace.edit('editor');
const engine=document.querySelector('#engine select'),format=document.querySelector('#format select'),raw=document.querySelector('#raw input');
const reviewElement=$('review'), download=$('download'),mobile=matchMedia('(max-width:750px)'),params=new URLSearchParams(location.search);
const compressed=s=>LZString.compressToEncodedURIComponent(s),decompress=s=>LZString.decompressFromEncodedURIComponent(s);
const svgNS='http://www.w3.org/2000/svg',scale=window.devicePixelRatio||1;
editor.setTheme('ace/theme/twilight');
editor.getSession().setMode('ace/mode/dot');
editor.setOptions({showPrintMargin:false});
editor.textInput.getElement().setAttribute('aria-label','DOT source');
editor.renderer.setPadding(12);editor.renderer.setScrollMargin(10,14);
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

function gestures(){return {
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

};}
const icons={
 graph:'M6 6l12 6-12 6V6 M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 share:'M9 6l3-3 3 3M12 3v12M7 9H4v12h16V9h-3',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
 file:'M5 2v20h14V8l-6-6H5m8 0v6h6M9 12h6m-6 4h6',
 note:'M4 3h16v12l-6 6H4V3m10 18v-6h6M8 8h8m-8 4h5',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M8 9h8v6H8z',
 x:'M5 5l14 14M5 19 19 5',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 2v4m0 12v4M2 12h4m12 0h4m-8 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 in:'M3 12h14m-5-5 5 5-5 5M21 4v16',out:'M7 12h14m-5-5 5 5-5 5M3 4v16',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
function icon(key){
 const svg=document.createElementNS(svgNS,'svg'),path=document.createElementNS(svgNS,'path');
 for(const [k,v]of Object.entries({'class':'icon',viewBox:'0 0 24 24',stroke:'currentColor',fill:key==='graph'?'#eeedff':'none','stroke-width':1.85,'stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':true}))svg.setAttribute(k,v);
 path.setAttribute('d',icons[key]);svg.append(path);return svg;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)));
document.querySelector('kbd').textContent=/mac/i.test(navigator.platform)?'⌘ K':'Ctrl K';
let nodes=new Map(),links=[],selected,notes=new Map(),deleted=new Map(),trace='both';
let camera=null,controller,revision=0,timer,loading=false,first=true;
const vizReady=Viz.instance();
const picture=()=>format.value==='svg'&&!raw.checked;
const setStatus=t=>{$('status').textContent=t};
function setEditor(open){
 root.classList.toggle('editor-collapsed',!open);
 $('toggle-btn').setAttribute('aria-expanded',open);
 $('toggle-btn').title=open?'Hide DOT editor':'Show DOT editor';editor.resize(true);
}
$('toggle-btn').onclick=()=>setEditor(root.classList.contains('editor-collapsed'));
mobile.onchange=()=>setEditor(!mobile.matches&&!params.has('presentation'));
const splitter=$('splitter');
splitter.onpointerdown=e=>splitter.setPointerCapture(e.pointerId);
splitter.onpointermove=e=>{
 if(splitter.hasPointerCapture(e.pointerId)){
 root.style.setProperty('--editor-width',Math.max(165,Math.min(innerWidth-330,e.clientX))+'px');editor.resize();
 }
};
splitter.ondblclick=()=>{root.style.setProperty('--editor-width','50%');editor.resize()};
function getCamera(){
 if(!controller)return camera;
 const {width,height,realZoom,viewBox:b}=controller.getSizes(),p=controller.getPan();
 return {x:((width/2-p.x)/realZoom-b.x)/b.width,y:((height/2-p.y)/realZoom-b.y)/b.height,zoom:realZoom};
}
function fit(){
 if(!controller)return;
 controller.fit().center().zoomBy(.93);camera=null;remember();
}
function applyCamera(c){
 if(!controller)return;
 if(!c){fit();return}
 const {width,height,realZoom,viewBox:b}=controller.getSizes();
 controller.zoom(c.zoom*controller.getZoom()/realZoom);
 const z=controller.getSizes().realZoom;
 controller.pan({x:width/2-(b.x+b.width*c.x)*z,y:height/2-(b.y+b.height*c.y)*z});
}
function centerNode(force=false){
 const el=nodes.get(selected)?.el;
 if(!controller||!el)return;
 const frame=reviewElement.getBoundingClientRect(), bounds=el.getBoundingClientRect();
 if(!force&&bounds.left>frame.left&&bounds.top>frame.top&&bounds.right<frame.right&&bounds.bottom<frame.bottom)return;
 controller.panBy({x:frame.x+frame.width/2-bounds.x-bounds.width/2,y:frame.y+frame.height/2-bounds.y-bounds.height/2});
}
function locate(){
 if(!controller)return;
 const z=controller.getSizes().realZoom;
 if(z<1.05)controller.zoomBy(1.05/z);
 requestAnimationFrame(()=>centerNode(true));
}
new ResizeObserver(()=>{
 if(!controller)return;
 const view=camera&&getCamera();controller.resize();applyCamera(view);
}).observe(reviewElement);
$('fit').onclick=fit;
$('plus').onclick=()=>controller?.zoomIn();
$('minus').onclick=()=>controller?.zoomOut();
$('locate').onclick=locate;
function state(){
 return {dot:editor.getValue(),engine:engine.value,format:format.value,raw:raw.checked,selected:selected??null,notes:Object.fromEntries(notes),trace,depth:$('depth').value,camera:camera?getCamera():null,cursor:editor.getCursorPosition(),scroll:editor.session.getScrollTop()};
}
function makeURL(workspace){
 const url=new URL(location.href);
 for(const k of ['raw','url','compressed','format'])url.searchParams.delete(k);
 url.searchParams.set('engine',engine.value);
 if(workspace)url.hash='workspace='+compressed(JSON.stringify(state()));
 else{url.hash='';url.searchParams.set('compressed',compressed(editor.getValue()))}
 return url.toString();
}
function remember(push=false){
 if(loading||first)return;
 if(!GraphvizOnline.dispatchEvent(new Event('updateState',{cancelable:true})))return;
 try{
 history[push?'pushState':'replaceState']({engine:engine.value,content:encodeURIComponent(editor.getValue())},'',makeURL(true));
 if(document.activeElement===$('note'))$('saved').textContent='Saved';
 }catch{setStatus('Save a workspace file');$('saved').textContent='Save file'}
}
let cameraTimer;
function moved(){
 if(loading||!controller)return;
 camera=getCamera();clearTimeout(cameraTimer);cameraTimer=setTimeout(()=>remember(),130);
}
window.addEventListener('pagehide',()=>remember());
function describe(n){return [n.label,n.group,n.id].filter(Boolean).join(' · ')}
function model(data,svg){
 const records=data.objects||[],groups=records.slice(0,data._subgraph_cnt||0);
 nodes=new Map();
 for(const entry of records.slice(groups.length)){
  const id=entry.name,cluster=groups.filter(g=>g.nodes?.includes(entry._gvid)).pop();
  nodes.set(id,{id,label:entry.label==='\\N'||!entry.label?id:entry.label,group:cluster?.label||cluster?.name||'',in:[],out:[]});
 }
 for(const el of svg.querySelectorAll('g.node')){
  const id=el.querySelector('title')?.textContent,item=nodes.get(id);
  if(!item)continue;
  item.el=el;
  item.label=[...el.querySelectorAll('text')].map(t=>t.textContent).join(' ')||item.label;
  el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',describe(item));el.dataset.id=id;
  let start;
  el.onpointerdown=e=>start=[e.clientX,e.clientY];
  el.onclick=e=>{
   if(!e.ctrlKey&&!e.metaKey)e.preventDefault();
   if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])<7)choose(id);
  };
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(id)}};
  el.onfocus=()=>{
   if(el.matches(':focus-visible')){
    const b=el.getBoundingClientRect(),v=reviewElement.getBoundingClientRect();
    if(b.left<v.left||b.right>v.right||b.top<v.top||b.bottom>v.bottom)
     controller?.panBy({x:v.x+v.width/2-b.x-b.width/2,y:v.y+v.height/2-b.y-b.height/2});
   }
  };
 }
 const titles=new Map();
 for(const el of svg.querySelectorAll('g.edge')){
  const key=el.querySelector('title')?.textContent;
  if(!titles.has(key))titles.set(key,[]);
  titles.get(key).push(el);
 }
 links=[];
 for(const e of data.edges||[]){
  const a=records[e.tail].name,b=records[e.head].name,sep=data.directed?'->':'--';
  const title=a+(e.tailport?':'+e.tailport:'')+sep+b+(e.headport?':'+e.headport:'');
  const el=titles.get(title)?.shift()||titles.get(a+sep+b)?.shift();
  const edge={a,b,el,label:e.label||''};
  if(!nodes.has(a)||!nodes.has(b))continue;
  links.push(edge);nodes.get(a).out.push(edge);nodes.get(b).in.push(edge);
  if(!data.directed&&a!==b){nodes.get(b).out.push(edge);nodes.get(a).in.push(edge)}
 }
 $('filename').textContent=(data.name||'graph')+'.dot';
 document.title=(data.name||'Graph')+' · Graphviz Online';
 $('stats').textContent=nodes.size+' nodes · '+links.length+' edges';
 if(selected===undefined&&!params.has('presentation')){
  let best=-1;
  for(const n of nodes.values()){
   const score=n.in.length+n.out.length+(n.in.length&&n.out.length?1:0);
   if(score>best){selected=n.id;best=score}
  }
 }
 if(!nodes.has(selected)&&!notes.has(selected))selected=null;
}
function walk(dir){
 const visited=new Map(),edges=new Set(),queue=[selected];
 for(let i=0;i<queue.length;i++){
  const current=queue[i],distance=(visited.get(current)?.distance||0)+1;
  if(distance>1&&$('depth').value==='direct')break;
  for(const edge of nodes.get(current)?.[dir]||[]){
   const next=edge.a===current?edge.b:edge.a;
   edges.add(edge);
   if(next===selected||visited.has(next))continue;
   visited.set(next,{distance,label:distance===1?edge.label:''});queue.push(next);
  }
 }
 return {visited,edges};
}
function element(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function row(id,step,showNote=false){
 const n=nodes.get(id),button=element('button',''),name=element('span',n?.label||id);
 button.className='row';
 if(n?.group)name.append(document.createTextNode(' · '+n.group));
 if(n?.label!==id)name.append(element('code',id));
 if(!n)name.append(element('small','Missing from DOT'));
 if(step?.label)name.append(element('small',step.label));
 if(showNote)name.append(element('small',notes.get(id)));
 button.append(name);
 if(notes.has(id)&&!showNote)button.append(icon('note'));
 if(step)button.append(element('em',step.distance===1?'Direct':step.distance+' hops'));
 button.onclick=e=>{
  if($('browse').open)$('browse').close();
  choose(id,true);if(e.detail===0)$('locate').focus();
 };
 return button;
}
function paint(){
 const up=walk('in'),down=walk('out'),showIn=trace!=='out',showOut=trace!=='in';
 const color=(a,b)=>a&&showIn?b&&showOut?'both':'in':b&&showOut?'out':'';
 for(const n of nodes.values()){
  if(!n.el)continue;
  const active=n.id===selected;
  n.el.setAttribute('aria-pressed',active);
  n.el.dataset.trace=active?'here':color(up.visited.has(n.id),down.visited.has(n.id));
  if(!n.el.dataset.trace)delete n.el.dataset.trace;
 }
 for(const edge of links){
  if(!edge.el)continue;
  let path=color(up.edges.has(edge),down.edges.has(edge));
  if(path==='both'&&edge.a!==edge.b)path=edge.a===selected?'out':edge.b===selected?'in':'both';
  edge.el.dataset.trace=path||(nodes.has(selected)?'quiet':'');
 }
 for(const [control,list,result,key,title] of [['up','ins',up,'in','Upstream'],['down','outs',down,'out','Downstream']]){
  $(control).replaceChildren(icon(key),title+' '+result.visited.size);
  $(control).setAttribute('aria-pressed',trace===key);
  $(control).title=trace===key?'Show both directions':'Highlight '+title.toLowerCase()+' only';
  const rows=[...result.visited].map(([id,step])=>row(id,step));
  if(!rows.length)rows.push(element('p','None'));
  $(list).replaceChildren(...rows);
 }
}
function badges(){
 $('count').textContent=notes.size;
 $('delete').disabled=!notes.has(selected);
 $('undo').hidden=!deleted.has(selected);
 for(const item of nodes.values()){
  if(!item.el)continue;
  const old=item.el.querySelector('.mark');
  if(!notes.has(item.id)){old?.remove();continue}
  if(old)continue;
  const b=item.el.getBBox(),badge=document.createElementNS(svgNS,'circle');
  for(const [k,v]of Object.entries({cx:b.x+b.width*.87,cy:b.y+3,r:5.8,fill:'#f8a62f',stroke:'#663913','stroke-width':1.4,class:'mark'}))badge.setAttribute(k,v);
  item.el.append(badge);
 }
}
function inspect(){
 const node=nodes.get(selected);
 $('inspector').hidden=selected==null||!picture();
 $('name').textContent=node?.label||'Missing from DOT';$('group').textContent=node?.group||'';
 $('nodeid').textContent=selected??'';$('note').setAttribute('aria-label','Note for '+selected);
 $('note').value=notes.get(selected)||'';
 $('saved').textContent=notes.has(selected)?'Saved':'';
 $('locate').disabled=!node;
 badges();paint();
}
function choose(id,jump=false){
 selected=id;inspect();remember();
 requestAnimationFrame(()=>{if(jump)locate();else if(id!=null)centerNode();remember()});
}
$('clear').onclick=()=>choose(null);
$('depth').onchange=()=>{paint();remember()};
for(const [key,id]of [['in','up'],['out','down']]){
 $(id).onclick=()=>{trace=trace===key?'both':key;paint();remember()};
}
function editNote(){
 if(selected==null)return;
 const value=$('note').value;
 if(value)notes.set(selected,value);else notes.delete(selected);
 deleted.delete(selected);badges();remember();
}
$('note').oninput=editNote;
$('delete').onclick=()=>{
 const old=notes.get(selected);if(old===undefined)return;
 deleted.set(selected,old);notes.delete(selected);$('note').value='';
 badges();remember();$('saved').textContent='Deleted';$('undo').focus();
};
$('undo').onclick=()=>{$('note').value=deleted.get(selected);editNote();$('note').focus()};
let notesOnly;
function filter(){
 const q=$('query').value.trim().toLowerCase(),source=notesOnly?[...notes.keys()]:[...nodes.keys()];
 const found=source.filter(id=>[(nodes.has(id)?describe(nodes.get(id)):id),notes.get(id)].join(' ').toLowerCase().includes(q));
 $('results').replaceChildren(...found.map(id=>row(id,null,notesOnly)));
 if(!found.length)$('results').append(element('p',q?'No matches':notesOnly?'Select a node to write its first note.':'No nodes'));
}
function browse(only){
 notesOnly=only;$('browseTitle').textContent=only?'Node notes':'Find node';
 $('query').value='';filter();$('browse').showModal();$('query').focus();
}
$('query').oninput=filter;
$('query').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()};
$('find').onclick=()=>browse(false);$('notes').onclick=()=>browse(true);
document.querySelectorAll('.close').forEach(el=>el.onclick=()=>el.closest('dialog').close());
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.isComposing||e.target.closest('textarea,input,select,#editor'))return;
 if(e.key==='Escape')choose(null);
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&picture()){e.preventDefault();browse(false)}
});
function show_error(err){
 $('error').hidden=false;$('error').textContent=(err.message||String(err))+' · Edit DOT to retry';
 setStatus('Check DOT');download.removeAttribute('href');download.setAttribute('aria-disabled',true);
}
function saveAs(data,name){
 download.href=data;download.download=name;download.removeAttribute('aria-disabled');
}
async function render(push=false){
 clearTimeout(timer);const rev=++revision;setStatus('Rendering…');
 const viz=await vizReady;if(rev!==revision)return;
 const dot=editor.getValue(),fmt=format.value,opts={engine:engine.value};
 raw.disabled=fmt!=='svg';
 try{
  const svg=fmt==='svg'||fmt==='png'?viz.renderSVGElement(dot,opts):null;
  const result=svg||viz.render(dot,{...opts,format:fmt});
  if(result.status==='failure')throw result.errors[0];
  const source=svg?new XMLSerializer().serializeToString(svg):result.output;
  GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
  $('error').hidden=true;
  if(controller){controller.destroy();controller=null}
  reviewElement.replaceChildren();
  const show=picture();
  reviewElement.classList.toggle('output',!show);
  $('viewtools').hidden=$('finderbar').hidden=!show||params.has('presentation');
  $('inspector').hidden=true;
  if(fmt==='png'){
   download.removeAttribute('href');
   svgXmlToImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source),(err,img)=>{
    if(rev!==revision)return;
    if(err)return show_error(err);
    img.alt='Graphviz diagram';reviewElement.append(img);saveAs(img.src,'graphviz.png');
   });
  }else{
   saveAs('data:'+(svg?'image/svg+xml':'text/plain')+';charset=utf-8,'+encodeURIComponent(source),'graphviz.'+fmt);
   if(show){
    const before=camera;
    model(viz.renderJSON(dot,opts),svg);reviewElement.append(svg);inspect();
    controller=svgPanZoom(svg,{zoomEnabled:true,fit:true,center:true,controlIconsEnabled:false,
      customEventsHandler:gestures(),onPan:moved,onZoom:moved,maxZoom:80,minZoom:.03});
    applyCamera(before);
    if(!before&&selected!=null&&controller.getSizes().realZoom<.84)locate();
   }else{
    const pre=element('pre',source);pre.id='text';reviewElement.append(pre);
   }
  }
  setStatus('Ready');
 }catch(err){show_error(err)}
 first=false;loading=false;remember(push);
}
editor.session.on('change',()=>{
 if(loading)return;
 clearTimeout(timer);setStatus('Editing…');timer=setTimeout(()=>render(true),360);
});
editor.session.setValueAndRenderGraphImmediately=value=>{editor.session.setValue(value);render(true)};
format.onchange=raw.onchange=()=>render(true);
engine.onchange=()=>{camera=null;render(true)};
function valid(select,value){return [...select.options].some(o=>o.value===value)}
function load(data,push=false){
 if(typeof data.dot!=='string'||!data.notes||Array.isArray(data.notes)||typeof data.notes!=='object'||Object.values(data.notes).some(s=>typeof s!=='string'))throw Error('Choose a Graphviz workspace file.');
 loading=true;clearTimeout(cameraTimer);clearTimeout(timer);
 notes=new Map(Object.entries(data.notes));deleted.clear();
 selected=data.selected;trace=data.trace||'both';$('depth').value=data.depth||'all';
 camera=data.camera||null;
 engine.value=valid(engine,data.engine)?data.engine:'dot';format.value=valid(format,data.format)?data.format:'svg';raw.checked=!!data.raw;
 editor.setValue(data.dot,-1);
 if(data.cursor)editor.moveCursorToPosition(data.cursor);
 if(data.scroll)editor.session.setScrollTop(data.scroll);
 return render(push);
}
function shareURL(){
 $('shareurl').value=makeURL($('include').checked);
 $('summary').textContent='DOT · '+notes.size+' notes · '+engine.value+(selected==null?'':' · '+selected);
 $('transfer').textContent='';
}
$('include').onchange=shareURL;
$('share').onclick=()=>{shareURL();$('sharing').showModal()};
$('shareurl').onclick=e=>e.target.select();
$('copy').onclick=async()=>{
 const link=$('shareurl');link.select();
 try{await navigator.clipboard.writeText(link.value);$('transfer').textContent='Link copied'}
 catch{$('transfer').textContent=document.execCommand('copy')?'Link copied':'Select the link to copy it.'}
};
$('export').onclick=()=>{
 const a=document.createElement('a');a.download='graphviz-workspace.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(state(),null,2)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const data=JSON.parse(await f.text());await load(data,true);$('sharing').close();if(mobile.matches)setEditor(false)}
 catch{$('transfer').textContent='Could not read this workspace. Choose a Graphviz JSON file.'}
 e.target.value='';
};
Object.assign(GraphvizOnline,{editor,reviewElement,show_error});
if(!GraphvizOnline.dispatchEvent(new Event('startup',{cancelable:true})))return;
if(params.has('presentation')){
 const options=params.get('presentation').split(',');
 if(!options.includes('editable'))root.classList.add('hide-editor-toggle');
 options.filter(x=>/^(show|hide)-[\w-]+$/.test(x)).forEach(x=>root.classList.add(x));
}
setEditor(!mobile.matches&&!params.has('presentation'));root.classList.add('ready');
const initial=editor.getValue();
async function start(){
 try{
  const p=new URLSearchParams(location.search);
  if(location.hash.startsWith('#workspace='))return await load(JSON.parse(decompress(location.hash.slice(11))));
  let dot=initial;
  if(p.has('raw'))dot=p.get('raw');
  else if(p.has('compressed'))dot=decompress(p.get('compressed'));
  else if(p.has('url')){
   const resp=await fetch(p.get('url'));if(!resp.ok)throw Error(await resp.text());dot=await resp.text();
  }else if(location.hash.length>1)dot=decodeURIComponent(location.hash.slice(1));
  await load({dot,engine:p.get('engine'),format:p.get('format'),notes:{}});
 }catch(err){loading=false;show_error(err)}
}
window.onpopstate=start;start();
})(document);
