'use strict';
(function(document){
const $=id=>document.getElementById(id),root=document.documentElement,phone=matchMedia('(max-width:840px)');
const editor=ace.edit('editor'), review=$('review'), engine=document.querySelector('#engine select'), format=document.querySelector('#format select'),raw=document.querySelector('#raw input');
const api=globalThis.GraphvizOnline??(globalThis.GraphvizOnline=new EventTarget());
const params=new URLSearchParams(location.search),key='GraphvizOnline:'+location.pathname,viz=Viz.instance(),sample=editor.getValue();
let nodes=new Map(),edges=[],notes=new Map(),selected=null,mode='both',depth='1',trail=[],head=-1;
let camera=null,pan=null,adjusting=false,changed=null,pending=null,drawTimer,moveTimer,epoch=0,loading=true,valid=false,outputURL,exportURL,documentName;
const visible=()=>format.value==='svg'&&!raw.checked;
const open=()=>!root.classList.contains('editor-collapsed');
function el(tag,v='',cls=''){const e=document.createElement(tag);e.textContent=v;e.className=cls;return e}
function error(text){$('error').textContent=text;$('error').hidden=!text;$('status').textContent=text?'Check DOT':''}
function editorOpen(on){
 root.classList.toggle('editor-collapsed',!on);
 $('toggle-btn').setAttribute('aria-expanded',on);
 $('toggle-btn').title=on?'Hide DOT editor':'Show DOT editor';
 editor.resize(true);
}
$('toggle-btn').onclick=()=>{editorOpen(!open());save()};
$('settings').onclick=()=>$('settings').setAttribute('aria-expanded',$('settings').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!e.target.closest('#settings-panel,#settings'))$('settings').setAttribute('aria-expanded','false')});
phone.addEventListener('change',e=>{if(e.matches)editorOpen(false)});
const splitter=$('splitter');
splitter.ondblclick=()=>{root.style.setProperty('--editor-width','50%');save()};
splitter.onpointerdown=e=>{splitter.setPointerCapture(e.pointerId);e.preventDefault()};
splitter.onpointermove=e=>{if(splitter.hasPointerCapture(e.pointerId))root.style.setProperty('--editor-width',Math.max(10,Math.min(90,100*e.clientX/innerWidth))+'%')};
splitter.onlostpointercapture=()=>save();
new ResizeObserver(()=>editor.resize(true)).observe($('editor-pane'));
editor.setTheme('ace/theme/twilight');
editor.session.setMode('ace/mode/dot');
editor.setOptions({showPrintMargin:false,tabSize:2,wrap:true});
editor.renderer.setPadding(10);
editor.renderer.setScrollMargin(12,12);
editor.textInput.getElement().setAttribute('aria-label','DOT source');
function workspace(){
 return {version:1,dot:editor.getValue(),engine:engine.value,format:format.value,raw:raw.checked,selected,notes:Object.fromEntries(notes),direction:mode,depth,trail,head,camera,editorOpen:open(),editorWidth:root.style.getPropertyValue('--editor-width'),cursor:editor.getCursorPosition(),scroll:editor.session.getScrollTop()};
}
function link(full){
 const u=new URL(location.href);
 for(const p of ['compressed','raw','url','format','engine','presentation'])u.searchParams.delete(p);
 if(full)u.hash='workspace='+LZString.compressToEncodedURIComponent(JSON.stringify(workspace()));
 else {u.searchParams.set('engine',engine.value);u.hash=encodeURIComponent(editor.getValue())}
 return u;
}
function save(push=false){
 if(loading)return;
 const s=workspace();
 let ok=true;
 try{localStorage.setItem(key,JSON.stringify(s))}catch{ok=false}
 $('saved').textContent=ok?'Saved locally':'Save failed';
 $('saved').classList.toggle('bad',!ok);
 $('retry').hidden=ok;
 if(api.dispatchEvent(new Event('updateState',{cancelable:true}))){
  const u=link(false);
  if(params.has('presentation'))u.searchParams.set('presentation',params.get('presentation'));
  if(format.value!=='svg')u.searchParams.set('format',format.value);
  try{history[push?'pushState':'replaceState']({workspace:s,content:encodeURIComponent(s.dot),engine:s.engine},'',u)}catch{}
 }
}
$('retry').onclick=()=>save();
function queueSave(){clearTimeout(moveTimer);moveTimer=setTimeout(()=>save(),150)}
addEventListener('pagehide',()=>save());
function moved(){
 if(!pan||adjusting)return;
 const {width,height,realZoom,viewBox}=pan.getSizes(),p=pan.getPan();
 camera={x:(width/2-p.x)/realZoom,y:(height/2-p.y)/realZoom,zoom:realZoom/Math.min(width/viewBox.width,height/viewBox.height)};
 $('scale').textContent=Math.round(camera.zoom*100)+'%';
 queueSave();
}
function position(view){
 if(!pan||!review.clientWidth||!review.clientHeight)return;
 adjusting=true;
 pan.resize();
 const {width,height,viewBox,realZoom}=pan.getSizes();
 const fit=Math.min(width/viewBox.width,height/viewBox.height),ratio=view?.zoom||1;
 pan.zoom(pan.getZoom()*fit*ratio/realZoom);
 if(view){
  const z=pan.getSizes().realZoom;
  pan.pan({x:width/2-view.x*z,y:height/2-view.y*z});
 }else pan.center();
 camera=view;
 $('scale').textContent=Math.round(ratio*100)+'%';
 adjusting=false;
}
new ResizeObserver(()=>position(camera)).observe(review);
$('minus').onclick=()=>pan?.zoomOut();
$('plus').onclick=()=>pan?.zoomIn();
$('fit').onclick=()=>{position(null);save()};
function reveal(id){
 const g=nodes.get(id)?.g;
 if(!pan||!g)return;
 const r=review.getBoundingClientRect(),b=g.getBoundingClientRect();
 if(b.left>=r.left&&b.right<=r.right&&b.top>=r.top&&b.bottom<=r.bottom)return;
 pan.panBy({x:r.x+r.width/2-b.x-b.width/2,y:r.y+r.height/2-b.y-b.height/2});
 moved();
}
function attachPan(svg){
 adjusting=true;
 pan=svgPanZoom(svg,{zoomEnabled:true,fit:true,center:true,controlIconsEnabled:false,minZoom:.05,maxZoom:100,onZoom:moved,onPan:moved,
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
            this.hammer.on('tap', ev=>{ if(ev.pointerType==='touch')ev.target.closest('.node')?.dispatchEvent(new MouseEvent('click',{bubbles:true})) })
            // Enable pinch
            this.hammer.get('pinch').set({ enable: true })
            // Handle double tap
            this.hammer.on('doubletap', function (ev) {
              instance.zoomIn()
            })
            // Handle pan
            this.hammer.on('panstart panmove', function (ev) {
              if(ev.pointerType==='mouse')return;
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
 adjusting=false;
 position(camera);
}
function model(json,svg){
 nodes=new Map();edges=[];
 documentName=json.name||'graphviz';
 $('filename').textContent=documentName+'.dot';
 const objects=json.objects||[], groups=objects.slice(0,json._subgraph_cnt||0),ids=new Map();
 for(const obj of objects.slice(groups.length)){
  const id=obj.name;
  ids.set(obj._gvid,id);
  const group=groups.filter(x=>x.nodes?.includes(obj._gvid)&&x.name.startsWith('cluster')).map(x=>x.label||x.name).join(' / ');
  const label=obj.label&&obj.label!=='\\N'?obj.label:id;
  nodes.set(id,{id,label,group,in:[],out:[]});
 }
 for(const e of json.edges||[]){
  const from=ids.get(e.tail),to=ids.get(e.head);
  if(!nodes.has(from)||!nodes.has(to))continue;
  const edge={from,to,label:e.label||'',index:e._gvid};
  edges.push(edge);
  nodes.get(from).out.push({id:to,edge});
  nodes.get(to).in.push({id:from,edge});
  if(!json.directed&&from!==to){
   nodes.get(to).out.push({id:from,edge});
   nodes.get(from).in.push({id:to,edge});
  }
 }
 $('metrics').textContent=nodes.size+' nodes · '+edges.length+' edges';
 if(!svg)return;
 const bg=svg.querySelector('g.graph > polygon');
 if(bg?.getAttribute('fill')==='white')bg.setAttribute('fill','transparent');
 svg.querySelectorAll('.cluster > polygon').forEach(e=>{
  if(e.getAttribute('fill')==='none')e.setAttribute('fill','#e8edf679');
  if(e.getAttribute('stroke')==='black'){e.setAttribute('stroke','#95a8c6');e.setAttribute('stroke-dasharray','4 3')}
 });
 svg.querySelectorAll('text').forEach(t=>{
  if(t.getAttribute('font-family')==='Times,serif'){
   t.setAttribute('font-family','Arial,sans-serif');
   t.setAttribute('font-size',t.closest('.node')?'13':'12');
   t.setAttribute('font-weight',t.closest('.edge')?'400':'600');
  }
  if(!t.hasAttribute('fill'))t.setAttribute('fill',t.closest('.node')?'#23314b':'#455a76');
 });
 svg.querySelectorAll('.edge [stroke=black],.node [stroke=black]').forEach(s=>{
  s.setAttribute('stroke','#7386a3');
  if(s.getAttribute('fill')==='black')s.setAttribute('fill','#7386a3');
  if(s.closest('.node')&&s.getAttribute('fill')==='none')s.setAttribute('fill','white');
 });
 const byIndex=new Map(edges.map(e=>['edge'+(e.index+1),e]));
 for(const g of svg.querySelectorAll('g.edge')){
  const title=g.querySelector('title')?.textContent;
  const e=edges.find(e=>!e.g&&title===e.from+(json.directed?'->':'--')+e.to)||byIndex.get(g.id);
  if(e)e.g=g;
 }
 for(const g of svg.querySelectorAll('g.node')){
  const id=g.querySelector('title')?.textContent,n=nodes.get(id);
  if(!n)continue;
  n.g=g;
  const text=[...g.querySelectorAll('text')].map(t=>t.textContent).join(' ');
  if(text)n.label=text;
  g.setAttribute('role','button');
  g.setAttribute('tabindex','0');
  g.setAttribute('aria-label',[n.label,n.group,id].filter(Boolean).join(' · '));
  g.setAttribute('data-node',id);
  let start;
  g.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY]);
  g.addEventListener('click',e=>{
   if(e.detail&&start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return;
   if(!e.target.closest('a'))selectNode(id);
  });
  g.addEventListener('focus',()=>reveal(id));
  g.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();selectNode(id)}});
 }
}
function follow(dir){
 const seen=new Map(),route=new Set(),queue=[[selected,0]];
 for(let i=0;i<queue.length;i++){
  const [id,d]=queue[i];
  if(depth==='1'&&d===1)break;
  for(const item of nodes.get(id)?.[dir]||[]){
   route.add(item.edge);
   if(item.id===selected&&id!==selected||seen.has(item.id))continue;
   seen.set(item.id,{distance:d+1,label:item.edge.label});
   if(item.id!==selected)queue.push([item.id,d+1]);
  }
 }
 return {seen,route};
}
function annotate(n){
 if(!n?.g)return;
 let mark=n.g.querySelector('.marker');
 if(!notes.has(n.id)){mark?.remove();return}
 if(mark)return;
 const r=n.g.getBBox();
 mark=document.createElementNS('http://www.w3.org/2000/svg','circle');
 for(const [k,v] of Object.entries({class:'marker',cx:r.x+r.width-4,cy:r.y+4,r:4.6}))mark.setAttribute(k,v);
 n.g.append(mark);
}
const describe=n=>[n.group,n.id].filter(Boolean).join(' · ');
function target(id,extra='',cls=''){
 const n=nodes.get(id),b=el('button','','target '+cls);
 b.onclick=()=>{if($('picker').open)$('picker').close();selectNode(id)};
 b.dataset.id=id;
 const text=el('span',n?.label||id);
 text.append(el('span',n?describe(n):'Removed from DOT · '+id,'meta'));
 b.append(text);
 if(extra)b.append(el('small',extra));
 return b;
}
function updateDetail(){
 const n=nodes.get(selected),active=selected!==null&&(n||notes.has(selected));
 $('detail').hidden=!active;
 $('note-count').textContent=notes.size;
 $('trace').hidden=!n;
 $('inspect').classList.toggle('detached',!n);
 $('name').textContent=n?.label||'Removed node';
 $('group').textContent=n?.group||'';
 $('node-id').textContent=selected||'';
 $('prev').disabled=head<=0;
 $('next').disabled=head>=trail.length-1;
 $('depth').value=depth;
 for(const b of $('mode').children)b.setAttribute('aria-pressed',b.dataset.mode===mode);
 $('note').setAttribute('aria-label','Note for '+(selected??'node'));
 const value=notes.get(selected)||'';
 if($('note').value!==value)$('note').value=value;
 $('clear').textContent=changed?.id===selected?'Undo clear':'Clear';
 $('clear').disabled=!value&&changed?.id!==selected;
 const ins=follow('in'),outs=follow('out');
 const kind=(a,b)=>(mode!=='out'&&a)?(mode==='both'&&b?'loop':'in'):(mode!=='in'&&b?'out':'');
 function paint(g,k){if(g){if(k)g.dataset.kind=k;else delete g.dataset.kind}}
 for(const node of nodes.values()){
  const id=node.id;
  paint(node.g,id===selected?'selected':kind(ins.seen.has(id),outs.seen.has(id)));
  node.g?.setAttribute('aria-pressed',id===selected);
  annotate(node);
 }
 for(const e of edges)paint(e.g,kind(ins.route.has(e),outs.route.has(e)));
 $('links').replaceChildren();
 for(const [dir,caption,items,other] of [['in','Incoming',ins,outs],['out','Outgoing',outs,ins]]){
  if(mode!=='both'&&mode!==dir)continue;
  const branch=el('div','','branch '+dir);
  branch.append(el('b',(dir==='in'?'↘ ':'↗ ')+caption+' · '+items.seen.size));
  for(const [id,item] of items.seen){
   const loop=other.seen.has(id),meta=[];
   if(loop)meta.push('↻ Loop');
   if(item.distance>1)meta.push(item.distance+' hops');
   else if(item.label)meta.push(item.label);
   branch.append(target(id,meta.join(' · '),loop?'loop':''));
  }
  if(!items.seen.size)branch.append(el('span','None','meta'));
  $('links').append(branch);
 }
}
function selectNode(id,navigate=true){
 $('detail').scrollTop=0;
 if(navigate&&id!==selected&&id!==null){trail=trail.slice(0,head+1);trail.push(id);head++}
 selected=id;changed=null;
 if(!visible())return graphView();
 updateDetail();save();
 if(id!==null)requestAnimationFrame(()=>reveal(id));
}
$('prev').onclick=()=>selectNode(trail[--head],false);
$('next').onclick=()=>selectNode(trail[++head],false);
$('close-node').onclick=()=>selectNode(null);
$('mode').onclick=e=>{if(e.target.dataset.mode){mode=e.target.dataset.mode;updateDetail();save()}};
$('depth').onchange=e=>{depth=e.target.value;updateDetail();save()};
function writeNote(){
 if(selected===null)return;
 const v=$('note').value;
 if(v)notes.set(selected,v);else notes.delete(selected);
 $('note-count').textContent=notes.size;
 $('clear').disabled=!v&&!changed;
 $('clear').textContent=changed?'Undo clear':'Clear';
 annotate(nodes.get(selected));save();
}
$('note').oninput=()=>{changed=null;writeNote()};
$('clear').onclick=()=>{
 if(changed){$('note').value=changed.value;changed=null}
 else{changed={id:selected,value:$('note').value};$('note').value=''}
 writeNote();$('note').focus();
};
function pick(only){
 $('picktitle').textContent=only?'Node notes':'Find node';
 $('query').value='';
 $('query').oninput=()=>{
  const q=$('query').value.toLowerCase(),results=$('results');
  results.replaceChildren();
  for(const id of (only?notes:nodes).keys()){
   const n=nodes.get(id),text=notes.get(id);
   if(![id,n?.group,n?.label,text].join(' ').toLowerCase().includes(q))continue;
   const b=target(id);
   if(text)b.append(el('span',text,'snippet'));
   results.append(b);
  }
  if(!results.children.length)results.textContent=only&&!notes.size?'Select a node to leave a note.':'No matching nodes';
 };
 $('query').oninput();$('picker').showModal();$('query').focus();
}
$('find').onclick=()=>pick(false);
$('notes').onclick=()=>pick(true);
$('query').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()};
document.querySelectorAll('.dismiss').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function graphView(){format.value='svg';raw.checked=false;draw()}
$('graphback').onclick=graphView;
function render(v,dot,options){
 const result=v.render(dot,options);
 if(result.status!=='success')throw Error(result.errors.map(e=>e.message).join(' '));
 return result.output;
}
function setDownload(blob,ext){
 URL.revokeObjectURL(outputURL);
 $('download').href=outputURL=URL.createObjectURL(blob);
 $('download').download='graphviz.'+ext;
}
async function draw(push=false,initial=false){
 const token=++epoch;
 valid=false;
 clearTimeout(drawTimer);
 $('download').removeAttribute('href');
 $('status').textContent='Rendering…';
 const dot=editor.getValue(),type=format.value,opt={engine:engine.value};
 raw.disabled=type!=='svg';
 try{
  const v=await viz;
  if(token!==epoch)return;
  const json=JSON.parse(render(v,dot,{...opt,format:'json0'}));
  const svg=['png','svg'].includes(type)?v.renderSVGElement(dot,opt):null;
  const source=svg?new XMLSerializer().serializeToString(svg):render(v,dot,{...opt,format:type});
  api.dispatchEvent(new CustomEvent('updateOutput',{detail:{result:svg||{output:source,status:'success'}}}));
  pan?.destroy();pan=null;
  review.replaceChildren();
  error('');
  $('zoom').hidden=!visible();
  $('graphback').hidden=visible();
  model(json,visible()?svg:null);
  if(initial&&nodes.size){
   const dup=[...nodes.values()].find(n=>[...nodes.values()].some(m=>m.id!==n.id&&m.label===n.label));
   selected=dup?.id||nodes.keys().next().value;
   trail=[selected];head=0;
  }
  if(selected!==null&&!nodes.has(selected)&&!notes.has(selected))selected=null;
  trail=trail.filter(id=>nodes.has(id)||notes.has(id));
  if(head>=trail.length)head=trail.length-1;
  updateDetail();
  if(type==='png'){
   const img=new Image();
   img.alt=documentName;
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
   await img.decode();
   if(token!==epoch)return;
   const c=document.createElement('canvas');
   c.width=img.width*devicePixelRatio;c.height=img.height*devicePixelRatio;
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   const blob=await new Promise(resolve=>c.toBlob(resolve));
   if(token!==epoch)return;
   setDownload(blob,type);
   img.src=outputURL;img.width=c.width/devicePixelRatio;review.append(img);
  }else{
   setDownload(new Blob([source],{type:svg?'image/svg+xml':'text/plain;charset=utf-8'}),type);
   if(visible()){
    review.append(svg);
    attachPan(svg);
    if(initial&&phone.matches&&selected!==null){
     pan.zoom(2.5);
     requestAnimationFrame(()=>reveal(selected));
    }
   }else{
    const pre=el('pre',source);pre.id='text';review.append(pre);
   }
  }
  valid=true;
  $('status').textContent='Ready';
  save(push);
 }catch(e){
  error((e.message||e)+(review.children.length?' · Showing last valid graph':''));
  save();
 }
}
function load(s,push=false,initial=false){
 loading=true;changed=null;
 engine.value=s.engine||'dot';format.value=s.format||'svg';raw.checked=!!s.raw;
 notes=new Map(Object.entries(s.notes||{}));selected=s.selected??null;
 mode=s.direction||'both';depth=s.depth||'1';trail=s.trail||[];head=s.head??-1;camera=s.camera||null;
 root.style.setProperty('--editor-width',s.editorWidth||'');
 editorOpen(!phone.matches&&!params.has('presentation')&&(s.editorOpen??true));
 editor.setValue(s.dot,-1);
 if(s.cursor)editor.moveCursorToPosition(s.cursor);
 editor.session.setScrollTop(s.scroll||0);
 loading=false;
 return draw(push,initial);
}
editor.session.on('change',()=>{
 if(loading)return;
 valid=false;epoch++;
 $('status').textContent='Editing…';
 $('download').removeAttribute('href');
 clearTimeout(drawTimer);drawTimer=setTimeout(()=>draw(true),350);
});
editor.session.setValueAndRenderGraphImmediately=v=>{editor.setValue(v,-1);draw(true)};
editor.selection.on('changeCursor',queueSave);
editor.session.on('changeScrollTop',queueSave);
engine.onchange=()=>draw(true);
format.onchange=()=>draw();
raw.onchange=()=>draw();
window.onpopstate=e=>{if(e.state?.workspace)load(e.state.workspace)};
function shareMode(full){
 $('full').setAttribute('aria-pressed',full);
 $('only').setAttribute('aria-pressed',!full);
 $('shareurl').value=link(full);
 $('summary').textContent=(documentName||'Graph')+' · '+(full?[notes.size+' notes',selected&&'Reading '+selected,engine.value].filter(Boolean).join(' · '):'Graph source only');
 $('feedback').textContent='';
}
$('share').onclick=()=>{
 $('preview').hidden=true;
 shareMode(true);
 URL.revokeObjectURL(exportURL);
 $('export').href=exportURL=URL.createObjectURL(new Blob([JSON.stringify(workspace(),null,2)],{type:'application/json'}));
 $('export').download='graphviz-workspace.json';
 $('handoff').showModal();
};
$('full').onclick=()=>shareMode(true);$('only').onclick=()=>shareMode(false);
$('shareurl').onclick=e=>e.target.select();
$('copy').onclick=async()=>{
 $('shareurl').select();
 try{await navigator.clipboard.writeText($('shareurl').value);$('feedback').textContent='Link copied'}
 catch{$('feedback').textContent=document.execCommand('copy')?'Link copied':'Select Copy to copy the highlighted link'}
};
$('import').onclick=()=>{$('file').value='';$('file').click()};
async function validate(s){
 const has=(select,value)=>[...select.options].some(o=>o.value===value);
 if(!s||s.version!==1||typeof s.dot!=='string'||!has(engine,s.engine)||!has(format,s.format)||!s.notes||Array.isArray(s.notes)||typeof s.notes!=='object'||Object.values(s.notes).some(n=>typeof n!=='string')||!Array.isArray(s.trail)||!s.trail.every(id=>typeof id==='string')||s.camera&&(![s.camera.x,s.camera.y,s.camera.zoom].every(Number.isFinite)||s.camera.zoom<=0))throw Error('Choose a Graphviz workspace JSON file.');
 render(await viz,s.dot,{engine:s.engine,format:'json0'});
 return s;
}
$('file').onchange=async()=>{
 $('preview').hidden=true;
 try{
  pending=await validate(JSON.parse(await $('file').files[0].text()));
  $('feedback').textContent='';
  $('confirm-text').textContent='Replace current DOT and notes with '+Object.keys(pending.notes).length+' notes and graph from '+$('file').files[0].name+'?';
  $('preview').hidden=false;
 }catch(e){$('feedback').textContent='Import failed. '+e.message}
};
$('cancel').onclick=()=>{$('preview').hidden=true;pending=null};
$('confirm').onclick=()=>{$('handoff').close();load(pending,true)};
Object.assign(api,{editor,reviewElement:review,show_error:e=>error(e.message)});
if(!api.dispatchEvent(new Event('startup',{cancelable:true})))return;
if(params.has('presentation')){
 const opts=params.get('presentation').split(',');
 for(const name of ['engine','format','raw','download','share']){
  if(opts.includes('show-'+name))root.classList.add('allow-'+name);
 }
 if(!opts.includes('editable'))root.classList.add('hide-editor-toggle');
 opts.filter(o=>/^(show|hide)-[a-z]+$/.test(o)).forEach(o=>root.classList.add(o));
}
async function start(){
 try{
  if(history.state?.workspace)return load(history.state.workspace);
  if(location.hash.startsWith('#workspace=')){
   return load(await validate(JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(11)))));
  }
  let dot;
  if(params.has('raw'))dot=params.get('raw');
  else if(params.has('compressed'))dot=LZString.decompressFromEncodedURIComponent(params.get('compressed'));
  else if(params.has('url')){
   const r=await fetch(params.get('url'));
   if(!r.ok)throw Error(r.statusText);dot=await r.text();
  }else if(location.hash.length>1)dot=decodeURIComponent(location.hash.slice(1));
  else if(!location.search){
   let local;try{local=JSON.parse(localStorage.getItem(key))}catch{}
   if(local)return load(local);
  }
  return load({dot:dot??sample,engine:params.get('engine'),format:params.get('format')},false,dot===undefined&&!params.has('presentation'));
 }catch(e){
  let local;try{local=JSON.parse(localStorage.getItem(key))}catch{}
  await load(local||{dot:sample});
  error('Could not open graph. '+e.message);
 }
}
start();
})(document);
