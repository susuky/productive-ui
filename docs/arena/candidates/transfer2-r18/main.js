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

function touch(){return {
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
        },
}}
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

const $=id=>document.getElementById(id), root=document.documentElement, phone=matchMedia('(max-width:760px)');
const editor=ace.edit("editor"), reviewElement=$('review'), reviewer=reviewElement, scale=window.devicePixelRatio||1;
const engine=document.querySelector('#engine select'),format=document.querySelector('#format select'),raw=document.querySelector('#raw input');
const txt=(id,value)=>$(id).textContent=value, el=(tag,text,cls)=>{let e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const shapes={
code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
sliders:'M3 6h5m4 0h9M3 18h9m4 0h5M8 3v6m8 6v6',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
upload:'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5',
share:'M8 8H4v13h16V8h-4M12 15V2m-4 4 4-4 4 4',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
note:'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8m-8 4h5',
file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h4',
minus:'M5 12h14',plus:'M5 12h14M12 5v14',
fit:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
locate:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 2v5m0 10v5M2 12h5m10 0h5',
left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',x:'M6 6l12 12M6 18 18 6',
in:'M3 6h4q4 0 4 4v6h9m-4-4 4 4-4 4',out:'M3 18h4q4 0 4-4V8h9m-4-4 4 4-4 4',
edit:'M4 15 16 3l5 5-12 12-6 1zM13 6l5 5',
trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4 0v7'};
function icon(key,e=el('i')){
e.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[key]+'"/></svg>';return e}
document.querySelectorAll('[data-icon]').forEach(e=>icon(e.dataset.icon,e));
function btn(name,fn,key){let b=el('button');b.type="button";b.onclick=fn;b.title=name;b.setAttribute('aria-label',name);if(key)b.append(icon(key));return b}
let timer;
function notice(msg,action,caption='Undo'){
let box=$('notice'),b=box.lastElementChild;box.hidden=false;box.firstElementChild.textContent=msg;b.hidden=!action;b.textContent=caption;b.onclick=()=>{box.hidden=true;action()};clearTimeout(timer);timer=setTimeout(()=>box.hidden=true,action?9500:4000)}
let nodes=new Map,edges=[],directed=true,selected=null,trail=[],step=-1,notes=[],drafts=new Map,view=null,pan=null,ready=false,first=false;
let key='graphviz-notes:'+location.pathname,params=new URLSearchParams(location.search),viz=Viz.instance();
const name=id=>nodes.get(id)?.label||id||'""',list=id=>notes.filter(n=>n.node===id);
function snapshot(){
return {type:'Graphviz Online workspace',version:1,dot:editor.getValue(),notes,drafts:[...drafts],selected,trail,step,direction:$('direction').value,depth:$('depth').value,view,engine:engine.value,format:format.value,raw:raw.checked,cursor:editor.getCursorPosition(),scroll:editor.session.getScrollTop(),editorHidden:root.classList.contains('editor-collapsed'),width:root.style.getPropertyValue('--editor-width')}}
function store(){
if(!ready)return false;
try{localStorage.setItem(key,JSON.stringify(snapshot()));return true}
catch{notice('Local save failed. Export a workspace file.',()=>{if(store())notice('Saved locally')},'Retry');return false}}
function mark(){
txt('noteCount',notes.length);txt('localCount',list(selected).length||'');
for(const [id,n] of nodes){
const g=n.el;if(!g)continue;
let count=list(id).length,has=count||drafts.has(id),flag=g.querySelector('.flag');
g.setAttribute('aria-label',name(id)+' '+id+(count?' · '+count+' notes':''));
if(!has){flag?.remove();continue}
if(flag)continue;
let r=g.getBBox();flag=document.createElementNS('http://www.w3.org/2000/svg','g');
flag.setAttribute('class','flag');flag.setAttribute('transform','translate('+(r.x+r.width-8)+' '+(r.y+2)+')');
flag.innerHTML='<circle r="8.5" fill="#ffce60" stroke="white" stroke-width="1.5"/><path d="M-4 -4H4V1L1 4H-4ZM0 4V1H4M-2 -1H2" fill="none" stroke="#533204" stroke-width="1.15"/>';g.append(flag)
}}
function journal(){
let id=selected,d=drafts.get(id),entries=$('entries');entries.replaceChildren();
for(let n of list(id)){
let row=el('div',null,'entry');
row.append(el('p',n.text),btn('Edit note on '+id,()=>{
if(drafts.has(id)&&drafts.get(id).edit!==n.id&&!confirm('Discard the draft on '+id+'?'))return;
drafts.set(id,{edit:n.id,text:n.text});store();journal();$('note').focus();$('note').select()
},'edit'),btn('Delete note on '+id,()=>{
let i=notes.indexOf(n),old=drafts.get(id);notes.splice(i,1);if(old?.edit===n.id)drafts.delete(id);journal();
if(store())notice('Note deleted from '+id,()=>{notes.splice(i,0,n);if(old?.edit===n.id&&!drafts.has(id))drafts.set(id,old);store();journal()})
},'trash'));entries.append(row)}
$('note').value=d?.text||'';$('note').placeholder='Write a note on '+id+'…';$('note').setAttribute('aria-label','Note on '+id);
txt('save',d?.edit?'Save changes':'Save note');$('save').disabled=!d?.text.trim();$('cancel').hidden=!d;
txt('draftState',d?'Draft saved':'');txt('recordState','');mark();$('journal').scrollTop=0}
$('write').onclick=()=>{$('note').focus();$('note').scrollIntoView({block:'nearest'})};
$('note').oninput=()=>{
let text=$('note').value,edit=drafts.get(selected)?.edit||null;
if(text||edit)drafts.set(selected,{text,edit});else drafts.delete(selected);
let ok=store();mark();$('save').disabled=!text.trim();$('cancel').hidden=!drafts.has(selected);txt('draftState',drafts.has(selected)?ok?'Draft saved':'Unsaved draft':'');txt('recordState','')};
$('note').onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();$('compose').requestSubmit()}};
$('cancel').onclick=()=>{let id=selected,d=drafts.get(id);drafts.delete(id);store();journal();notice('Draft discarded',()=>{if(!drafts.has(id)){drafts.set(id,d);store();journal()}})};
$('compose').onsubmit=e=>{
e.preventDefault();let id=selected,text=$('note').value,d=drafts.get(id);
if(id===null||!text.trim())return;
let item=notes.find(n=>n.node===id&&n.id===d?.edit),old=item?.text;
if(item)item.text=text;else notes.unshift({id:'n'+Date.now()+'-'+notes.length,node:id,text});
drafts.delete(id);
if(!store()){if(item)item.text=old;else notes.shift();drafts.set(id,{text,edit:d?.edit||null});txt('draftState','Save failed');txt('save','Retry save');return}
journal();txt('recordState','Saved locally');
if(item&&old!==text)notice('Note updated',()=>{if(item.text===text){item.text=old;store();journal()}})
};

function parse(json,svg){
nodes=new Map;edges=[];directed=json.directed;
let objects=json.objects||[],groups=objects.slice(0,json._subgraph_cnt||0),ids=new Map;
for(const obj of objects.slice(groups.length)){
let id=obj.name,label=(obj._ldraw_||[]).filter(o=>o.op==='T').map(o=>o.text).join(' ')||obj.label;
let group=groups.filter(g=>g.nodes?.includes(obj._gvid)&&g.name.startsWith('cluster')).at(-1);
nodes.set(id,{label:label&&label!=='\\N'?label:id,group:group?.label||group?.name||'',in:[],out:[]});ids.set(obj._gvid,id)}
for(let e of json.edges||[]){
let a=ids.get(e.tail),b=ids.get(e.head);if(!nodes.has(a)||!nodes.has(b))continue;
let edge={a,b,label:e.label,key:e.id||'edge'+(e._gvid+1)};edges.push(edge);
nodes.get(a).out.push(edge);nodes.get(b).in.push(edge);
if(!directed&&a!==b){nodes.get(b).out.push(edge);nodes.get(a).in.push(edge)}}
for(let g of svg?.querySelectorAll('g.node')||[]){
let id=g.querySelector('title')?.textContent,n=nodes.get(id);if(!n)continue;
n.el=g;g.setAttribute('tabindex','0');g.setAttribute('role','button');
let point;
g.onpointerdown=e=>point=[e.clientX,e.clientY];
g.onclick=e=>{if(e.target.closest('a')&&(e.ctrlKey||e.metaKey))return;e.preventDefault();if(!point||Math.hypot(e.clientX-point[0],e.clientY-point[1])<7)choose(id)};
g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(id)}};
g.onfocus=()=>{if(g.matches(':focus-visible'))reveal(id)}}
let byKey=new Map(edges.map(e=>[e.key,e]));
for(let g of svg?.querySelectorAll('g.edge')||[]){
let title=g.querySelector('title')?.textContent,edge=edges.find(e=>!e.el&&e.a+(directed?'->':'--')+e.b===title)||byKey.get(g.id);if(edge)edge.el=g}
txt('fileName',(json.name||'graph')+'.dot');txt('graphname',json.name||'Graph');txt('counts',nodes.size+' nodes · '+edges.length+' edges');
if(first&&nodes.size){
let best=-1;
for(let [id,n] of nodes){let score=n.in.length+n.out.length;if(score>best){selected=id;best=score}}
trail=[selected];step=0;first=false}
panel()}
function trace(){
let dir=$('direction').value,limit=Number($('depth').value)||Infinity;
let paths=$('paths');paths.replaceChildren();
function walk(way,heading){
let dist=new Map,arcs=new Map;
if(!nodes.has(selected)||dir!=='both'&&dir!==way)return {dist,arcs};
let queue=[selected],items=[];dist.set(selected,0);
for(let i=0;i<queue.length;i++){
let id=queue[i],d=dist.get(id)+1;if(d>limit)continue;
for(let edge of nodes.get(id)[way]){
let other=edge.a===id?edge.b:edge.a;arcs.set(edge,d);
if(!dist.has(other)){dist.set(other,d);queue.push(other);items.push({id:other,d,edge})}
else if(other===selected&&d===1)items.push({id:other,d,edge})}}
dist.delete(selected);
let col=el('div',null,way),h=el('h3');h.append(icon(way),heading+' '+items.length);col.append(h);
if(!items.length)col.append(el('p','None','muted'));
for(let {id,d,edge} of items){
let b=btn(heading+' · '+name(id)+' · '+id,()=>choose(id)),info=el('div',name(id));
info.append(el('code',id));let facts=[];
if(d>1)facts.push(d+' hops');if(edge.label)facts.push(edge.label);
if(id===selected)facts.push('Self-loop');else if(d===1&&directed&&nodes.get(id)[way].some(e=>e.a===selected||e.b===selected))facts.push('↺ Loop');
if(facts.length)info.append(el('div',facts.join(' · '),'hop'));
b.removeAttribute('aria-label');b.append(info,icon('right'));col.append(b)}
if(directed||dir!=='both'||way==='in')paths.append(col);
return {dist,arcs}}
let a=walk('in',directed?'Incoming':'Connected'),b=walk('out',directed?'Outgoing':'Connected');
function paint(g,x,y,sel){
if(!g)return;g.classList.remove('incoming','outgoing','selected','both');
if(sel)g.classList.add('selected');else if(x||y)g.classList.add(x&&y?(x===y?'both':x<y?'incoming':'outgoing'):x?'incoming':'outgoing')}
for(let [id,n] of nodes){paint(n.el,a.dist.get(id),b.dist.get(id),id===selected);n.el?.setAttribute('aria-pressed',String(id===selected))}
for(let e of edges)paint(e.el,a.arcs.get(e),b.arcs.get(e));
if(!nodes.has(selected))paths.append(el('p','This DOT ID is missing. Its notes are retained.','muted'));
$('links').scrollTop=0}
function panel(){
$('inspector').hidden=selected===null;$('reveal').disabled=$('source').disabled=!nodes.has(selected);
$('previous').disabled=step<=0;$('next').disabled=step>=trail.length-1;
document.querySelector('h1').textContent=name(selected);txt('nodeId',selected||'""');txt('group',nodes.get(selected)?.group||'');$('who').scrollLeft=0;
trace();journal()}
function choose(id,follow=true){
if(id!==null&&follow&&selected!==id){trail.splice(step+1);trail.push(id);step=trail.length-1}
selected=id;root.classList.toggle('inspecting',id!==null);panel();store();requestAnimationFrame(()=>{resize();reveal(id)})}
$('clear').onclick=()=>choose(null);
$('previous').onclick=()=>choose(trail[--step],false);
$('next').onclick=()=>choose(trail[++step],false);
$('direction').onchange=$('depth').onchange=()=>{trace();store()};
function picker(all){
txt('pickerTitle',all?'All notes':'Find a node');let box=$('query');box.value='';box.placeholder=all?'Search notes or DOT ID…':'Search label or DOT ID…';
let ids=all?[...new Set([...notes.map(n=>n.node),...drafts.keys()])]:[...nodes.keys()];
function search(){
let results=$('results');results.replaceChildren();
for(let id of ids){
let n=nodes.get(id),items=list(id),draft=drafts.get(id);
if(![id,name(id),n?.group,...items.map(i=>i.text),draft?.text].join(' ').toLowerCase().includes(box.value.trim().toLowerCase()))continue;
let b=btn(name(id)+' · '+id,()=>{$('picker').close();choose(id);if(all)$('journal').scrollIntoView({block:'nearest'})});
b.className='result';b.setAttribute('aria-current',String(id===selected));
let info=el('div',name(id)+(n?.group?' · '+n.group:!n?' · Missing node':''));info.append(el('code',id));
if(all){for(let item of items)info.append(el('small',item.text));if(draft)info.append(el('small','Draft · '+draft.text))}
b.append(info,el('span',(items.length?items.length+' ✎ ':'')+'›'));results.append(b)}
if(!results.children.length)results.append(el('p',all&&!ids.length?'Select a node to write the first note.':'No matches.'))}
box.oninput=search;box.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('results').querySelector('button')?.click()};search();$('picker').showModal();box.focus()}
$('browse').onclick=()=>picker(false);$('notes').onclick=()=>picker(true);
let size,updating=false;
function capture(){
if(!pan||!reviewer.clientWidth||updating)return;
let p=pan.getPan(),z=pan.getSizes().realZoom;
view={z,x:(reviewer.clientWidth/2-p.x)/z,y:(reviewer.clientHeight/2-p.y)/z};
txt('scale',Math.round(z*100)+'%');store()}
function zoomTo(z){pan.zoom(z*pan.getZoom()/pan.getSizes().realZoom)}
function fit(close=false){
if(!pan)return;
pan.fit().center();let z=pan.getSizes().realZoom;
zoomTo(close?Math.max(z*.9,Math.min(1.03,reviewer.clientHeight/215)):z*.91);
pan.center();capture();
if(close&&reviewer.clientWidth<750)setTimeout(()=>reveal(selected,true),85)}
function resize(){
if(!pan||!reviewer.clientWidth)return;
let v=view;updating=true;pan.resize();size=[reviewer.clientWidth,reviewer.clientHeight];
if(v){zoomTo(v.z);pan.pan({x:size[0]/2-v.x*v.z,y:size[1]/2-v.y*v.z})}
updating=false;if(!v)fit(!!nodes.get(selected)?.el);else capture()}
function reveal(id,center=false){
let g=nodes.get(id)?.el;if(!g||!pan||!reviewer.clientWidth)return;
let r=g.getBoundingClientRect(),p=reviewer.getBoundingClientRect();
if(center||r.left<p.left+7||r.right>p.right-7||r.top<p.top+8||r.bottom>p.bottom-46)
pan.panBy({x:p.left+p.width/2-r.left-r.width/2,y:p.top+p.height/2-r.top-r.height/2-12})}
$('minus').onclick=()=>pan?.zoomOut();$('plus').onclick=()=>pan?.zoomIn();
$('fit').onclick=()=>fit();$('scale').onclick=()=>{if(pan)zoomTo(1)};
$('reveal').onclick=()=>reveal(selected,true);
new ResizeObserver(resize).observe(reviewer);

let renderTimer,ticket=0;
function show_error(e){
$('error').hidden=false;txt('error',e.message||String(e));txt('status','Render failed');$('status').classList.add('bad');
$('download').removeAttribute('href');$('download').setAttribute('aria-disabled','true')}
function download(url,file){
$('download').href=url;$('download').download=file;$('download').removeAttribute('aria-disabled')}
function updateState(push){
let event=new Event('updateState',{cancelable:true});GraphvizOnline.dispatchEvent(event);if(event.defaultPrevented)return;
let u=new URL(location.href);
for(let name of ['raw','compressed','url','workspace'])u.searchParams.delete(name);
u.searchParams.set('engine',engine.value);u.searchParams.set('format',format.value);
u.search=u.searchParams.toString().replaceAll('%2C',',');
let content=encodeURIComponent(editor.getValue());u.hash=content;
history[push&&u.href!==location.href?'pushState':'replaceState']({local:true,content,engine:engine.value,format:format.value},'',u)}
async function render(push=false){
clearTimeout(renderTimer);let num=++ticket;
try{
let v=await viz;if(num!==ticket)return;
let dot=editor.getValue(),fmt=format.value,f=fmt==='png'?'svg':fmt;
raw.disabled=fmt!=='svg';$('raw').classList.toggle('disabled',raw.disabled);
let result=v.renderFormats(dot,[...new Set([f,'json'])],{engine:engine.value});
updateState(push);
if(result.status!=='success')throw Error(result.errors.find(x=>x.level==='error')?.message||'Invalid graph');
let out=result.output[f],json=JSON.parse(result.output.json),svg=f==='svg'?new DOMParser().parseFromString(out,'image/svg+xml').documentElement:null;
GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result:svg||{...result,output:out}}}));
pan?.destroy();pan=null;reviewer.replaceChildren();$('error').hidden=true;
let graph=fmt==='svg'&&!raw.checked;$('zoom').hidden=!graph;
if(graph)reviewer.append(svg);
parse(json,graph?svg:null);
let url='data:'+(svg?'image/svg+xml':'text/plain')+';charset=utf-8,'+encodeURIComponent(out);
if(fmt==='png'){
$('download').removeAttribute('href');
svgXmlToImage(url,(err,image)=>{if(num!==ticket)return;if(err)return show_error(err);
image.alt=json.name||'Graph';reviewer.append(image);download(image.src,'graphviz.png')})
}else{
download(url,'graphviz.'+fmt);
if(graph){
if(reviewer.clientWidth){
updating=true;pan=svgPanZoom(svg,{...touch(),minZoom:.03,maxZoom:80,zoomScaleSensitivity:.22,onUpdatedCTM:capture});updating=false;resize()}
}else{let pre=el('pre',out);pre.id='text';reviewer.append(pre)}
}
txt('status','●  Rendered');$('status').classList.remove('bad');store()
}catch(e){show_error(e)}
finally{reviewer.classList.remove('rendering')}}
function file(data,name,type){
let url=URL.createObjectURL(new Blob([data],{type})),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
$('saveDot').onclick=()=>file(editor.getValue(),$('fileName').textContent,'text/vnd.graphviz');
function toggleEditor(hide){
root.classList.toggle('editor-collapsed',hide);$('toggle-btn').setAttribute('aria-pressed',String(!hide));
$('toggle-btn').title=hide?'Show DOT editor':phone.matches?'Show graph':'Hide editor';
editor.resize(true);if(ready){store();if(hide&&!pan)render()}}
$('toggle-btn').onclick=()=>toggleEditor(!root.classList.contains('editor-collapsed'));
phone.onchange=e=>toggleEditor(e.matches);
new ResizeObserver(()=>editor.resize()).observe($('editor-pane'));
let split=$('splitter');
function width(n){n=Math.max(12,Math.min(85,n));root.style.setProperty('--editor-width',n+'%');split.setAttribute('aria-valuenow',Math.round(n));store()}
split.ondblclick=()=>width(50);split.onpointerdown=e=>split.setPointerCapture(e.pointerId);
split.onpointermove=e=>{if(split.hasPointerCapture(e.pointerId))width(e.clientX/innerWidth*100)};
split.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))width(+split.getAttribute('aria-valuenow')+(e.key==='ArrowLeft'?-3:3))};
$('source').onclick=()=>{
toggleEditor(false);editor.focus();
editor.find(selected,{wrap:true,caseSensitive:true,wholeWord:true,regExp:false,start:{row:0,column:0}})};
$('settings').onclick=()=>$('controls').classList.toggle('open');
document.addEventListener('click',e=>{if(!e.target.closest('#settings,#controls'))$('controls').classList.remove('open')});
document.addEventListener('keydown',e=>{
if(document.querySelector('dialog[open]')||e.target.closest('textarea,input,select,#editor'))return;
if(e.key==='Escape'){if(!$('controls').classList.contains('open'))choose(null);$('controls').classList.remove('open')}
if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key==='/'){e.preventDefault();picker(false)}
if(pan&&!e.target.closest('button,a')&&!e.ctrlKey&&!e.metaKey){
if(e.key==='+')pan.zoomIn();if(e.key==='-')pan.zoomOut();if(e.key==='0')fit();
let delta={ArrowLeft:[45,0],ArrowRight:[-45,0],ArrowUp:[0,45],ArrowDown:[0,-45]}[e.key];
if(delta){e.preventDefault();pan.panBy({x:delta[0],y:delta[1]})}}
});
function link(){
let all=document.querySelector('[name=scope]:checked').value==='workspace',u=new URL(location.origin+location.pathname);
u.searchParams.set('engine',engine.value);
if(all)u.hash='workspace='+LZString.compressToEncodedURIComponent(JSON.stringify(snapshot()));
else{
if(params.has('presentation'))u.searchParams.set('presentation',params.get('presentation'));
u.searchParams.set('compressed',LZString.compressToEncodedURIComponent(editor.getValue()))}
$('shareurl').value=u.href;$('short').hidden=all;txt('copyState','');
txt('scopeInfo',all?'Includes notes, drafts, selection and zoom.':'Includes graph source and layout only.')}
$('share').onclick=()=>{
$('controls').classList.remove('open');txt('summary',$('fileName').textContent+' · '+notes.length+' notes · '+drafts.size+' drafts');
txt('importMessage','');$('replace').hidden=true;link();$('handoff').showModal()};
document.querySelectorAll('[name=scope]').forEach(r=>r.onchange=link);
$('copy').onclick=async()=>{let field=$('shareurl');field.select();try{await navigator.clipboard.writeText(field.value);txt('copyState','Copied')}catch{txt('copyState',document.execCommand('copy')?'Copied':'Select and copy the link.')}};
$('short').onclick=async()=>{
let u=$('shareurl').value;txt('copyState','Shortening…');
try{let r=await fetch('https://api.allorigins.win/get?url='+encodeURIComponent('https://is.gd/create.php?'+new URLSearchParams({format:'simple',url:u})));
let value=(await r.json()).contents;if(!value.startsWith('https://is.gd/'))throw Error();
if($('shareurl').value===u){$('shareurl').value=value;txt('copyState','Shortened')}}
catch{txt('copyState','Use the full link offline.')}};
$('export').onclick=()=>file(JSON.stringify(snapshot(),null,2),'graphviz-workspace.json','application/json');
$('import').onclick=()=>$('openFile').click();
function valid(s){
if(s?.type!=='Graphviz Online workspace'||s.version!==1||typeof s.dot!=='string'||!Array.isArray(s.notes)||!s.notes.every(n=>typeof n.node==='string'&&typeof n.text==='string'&&typeof n.id==='string')||!Array.isArray(s.drafts)||!s.drafts.every(([id,d])=>typeof id==='string'&&typeof d.text==='string')||!Array.isArray(s.trail)||![engine,format,$('direction'),$('depth')].every((sel,i)=>[...sel.options].some(o=>o.value===s[['engine','format','direction','depth'][i]])))throw Error('Invalid workspace file.');return s}
$('openFile').onchange=async e=>{
$('replace').hidden=true;
try{let s=valid(JSON.parse(await e.target.files[0].text()));
txt('importMessage','Replace the current workspace with '+s.notes.length+' notes and '+s.drafts.length+' drafts?');
$('replace').hidden=false;$('replace').onclick=()=>{$('handoff').close();$('notice').hidden=true;restore(s);notice('Workspace imported')}}
catch{txt('importMessage','Invalid workspace. Choose an exported JSON file.')}
e.target.value=''};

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
        return (gutterPad + (row + 1)).slice(-gutterChars);
      },
      getWidth: function (session, lastLineNumber, config) {
        ensureGutterWidth(session, config);
        return gutterWidth;
      },
    };
  }).call();

editor.setTheme('ace/theme/twilight');editor.session.setMode('ace/mode/dot');editor.setOptions({fontSize:14,showPrintMargin:false,scrollPastEnd:.3});
editor.renderer.setPadding(10);editor.textInput.getElement().setAttribute('aria-label','DOT source');
function lines(){
let p=editor.getCursorPosition();txt('cursor','Ln '+(p.row+1)+', Col '+(p.column+1));txt('linecount',editor.session.getLength()+' lines')}
editor.selection.on('changeCursor',()=>{lines();store()});
editor.session.on('changeScrollTop',()=>store());
editor.session.on('change',()=>{
if(!ready)return;
ticket++;clearTimeout(renderTimer);lines();store();
reviewer.classList.add('rendering');txt('status','Rendering…');renderTimer=setTimeout(()=>render(true),360)});
editor.session.setValueAndRenderGraphImmediately=value=>{editor.session.setValue(value);render(true)};
engine.onchange=()=>{view=null;render(true)};format.onchange=raw.onchange=()=>render(true);
function restore(s){
ready=false;selected=s.selected??null;notes=s.notes||[];drafts=new Map(s.drafts||[]);trail=s.trail||[];step=s.step??-1;
view=s.view||null;first=s.selected===undefined&&!params.has('presentation');
engine.value=s.engine||'dot';format.value=s.format||'svg';raw.checked=!!s.raw;
$('direction').value=s.direction||'both';$('depth').value=s.depth||'1';
root.style.setProperty('--editor-width',s.width||'32%');
toggleEditor(phone.matches||params.has('presentation')||!!s.editorHidden);
editor.session.setValue(s.dot);if(s.cursor)editor.moveCursorToPosition(s.cursor);
editor.session.setScrollTop(s.scroll||0);lines();ready=true;store();render()}
window.onpopstate=e=>{
if(e.state?.content!=null)restore({...snapshot(),dot:decodeURIComponent(e.state.content),engine:e.state.engine,format:e.state.format,view:null})};
Object.assign(GraphvizOnline,{editor,reviewElement,show_error});
let startup=new Event('startup',{cancelable:true});GraphvizOnline.dispatchEvent(startup);
if(startup.defaultPrevented)return;
if(params.has('presentation')){
let flags=params.get('presentation').split(',');root.classList.add('presentation',flags.includes('editable')?'show-toggle':'hide-editor-toggle');
for(let f of flags)if(/^(show|hide)-[\w-]+$/.test(f))root.classList.add(f)}
root.classList.add('ready');
async function start(){
let s={dot:editor.getValue()};
try{
let local;
try{local=JSON.parse(localStorage.getItem(key))}catch{}
for(let [field,ctrl] of [['engine',engine],['format',format]])if([...ctrl.options].some(o=>o.value===params.get(field)))s[field]=params.get(field);
if(location.hash.startsWith('#workspace='))s=valid(JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(11))));
else if(params.has('raw'))s.dot=params.get('raw');
else if(params.has('compressed'))s.dot=LZString.decompressFromEncodedURIComponent(params.get('compressed'));
else if(params.has('url')){
let response=await fetch(params.get('url'));if(!response.ok)throw Error('Graph request failed');s.dot=await response.text()}
else if(location.hash.length>1){
s.dot=decodeURIComponent(location.hash.slice(1));
if(history.state?.local&&local)s=valid(local)}
else if(!location.search&&local)s=valid(local);
restore(s)
}catch(e){show_error(e);ready=true}}
start();
})(document);

