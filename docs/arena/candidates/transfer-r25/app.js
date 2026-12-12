const KEY='ceramic-shelves-v1';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const initial = () => structuredClone(window.LOAD_INITIAL);
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const symbols = {
  undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
  redo:'m15 5 6 6-6 6m5-6H10a6 6 0 0 0-6 6v2',
  export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  open:'M3 19V5h7l2 3h8v3M3 19l3-8h16l-3 8H3Z',
  edit:'M4 16 16 4a3 3 0 0 1 4 4L8 20l-5 1 1-5ZM14 6l4 4',
  close:'m5 5 14 14M5 19 19 5',
  move:'M12 2v20M2 12h20M8 6l4-4 4 4m0 12-4 4-4-4m10-10 4 4-4 4M6 8l-4 4 4 4',
  origin:'M20 5H5v15M5 2v6M2 5h6m12 7H12v8h8Z',
  height:'M4 2h16M4 22h16M12 5v14m-4-10 4-4 4 4m-8 6 4 4 4-4',
  size:'M3 4h18v16H3ZM8 4v4m4-4v2m4-2v4'
};
function icon(name,size=18){
  return '<svg width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+symbols[name]+'"/></svg>';
}
$$('i[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));

function load(data){
  if(!data || !Array.isArray(data.shelves) || !Array.isArray(data.pieces)) throw Error('Choose a ceramic load with shelves and pieces.');
  const ids = new Set(data.shelves.map(s=>s.id));
  const validSizes = (...values)=>values.every(n=>Number.isFinite(n) && n>0);
  if(data.shelves.some(s=>!s.id || !validSizes(s.width,s.depth,s.clearance)) ||
     data.pieces.some(p=>!p.id || !ids.has(p.shelfId) || !validSizes(p.width,p.depth,p.height) ||
                       !Number.isFinite(p.x) || !Number.isFinite(p.y))) throw Error('Check shelf IDs, measurements and coordinates in the file.');
  data.history ??= {undo:[],redo:[]};
  if(!Array.isArray(data.history.undo)||!Array.isArray(data.history.redo)) throw Error('This history format is unreadable.');
  return data;
}
let state,selected,editing,drag;
try{
  const old=localStorage.getItem(KEY);
  state=load(old?JSON.parse(old):initial());
  if(old)$('#saved').textContent='Saved';
}catch{
  state=load(initial());
  $('#files').textContent='Could not read the saved load. Showing the original load.';
}
selected=state.pieces[0]?.id;
const piece = id=>state.pieces.find(p=>p.id===id);
const shelf = id=>state.shelves.find(s=>s.id===id);
const spot = p=>({shelfId:p.shelfId,x:p.x,y:p.y});
const dimensions = p=>[p.width,p.depth,p.height].join(' × ')+' mm';
const small=matchMedia('(max-width:950px)');

function save(){
  try{
    localStorage.setItem(KEY,JSON.stringify(state));
    $('#saved').textContent='Saved';
    $('#files').textContent='';
  }catch{
    $('#saved').textContent='';
    $('#files').textContent='Browser save failed. Export this load to keep your changes.';
  }
}
function commit(p,before,after,message){
  if(Object.keys(after).every(key=>before[key]===after[key])) {
    clearErrors();
    $('#notice').textContent='Already saved.';
    return;
  }
  state.history.undo.push({id:p.id,before,after});
  state.history.redo=[];
  Object.assign(p,after);
  selected=p.id;
  save();
  render();
  $('#notice').textContent=message;
}
function step(direction){
  const undo=direction==='undo';
  const change=state.history[direction].pop();
  if(!change)return;
  const p=piece(change.id);
  Object.assign(p,undo?change.before:change.after);
  state.history[undo?'redo':'undo'].push(change);
  selected=p.id;
  save();
  render();
  $('#notice').textContent=(undo?'Undid ':'Redid ')+p.name+' '+('note' in change.before?'note edit.':'move.');
}
$('#undo').onclick=()=>step('undo');
$('#redo').onclick=()=>step('redo');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && drag){cancelDrag();return}
  if(e.target.matches('input,textarea,select')||$('dialog[open]'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();step(e.shiftKey?'redo':'undo');
  }
});

// Equality at the far edge is valid, including decimal measurements.
const over = (a,b)=>a-b>Number.EPSILON*4*Math.max(1,Math.abs(a),Math.abs(b));
function problem(p,t){
  const s=shelf(t.shelfId);
  if(!s)return 'Drop on a shelf.';
  if(!Number.isFinite(t.x)||!Number.isFinite(t.y))return 'Enter both X and Y in millimetres.';
  if(over(p.height,s.clearance))return p.name+' is '+p.height+' mm tall. '+s.name+' has '+s.clearance+' mm clearance.';
  if(t.x<0||t.y<0||over(t.x+p.width,s.width)||over(t.y+p.depth,s.depth))
    return 'Outside '+s.name+'. Use X 0–'+(s.width-p.width)+' and Y 0–'+(s.depth-p.depth)+' mm.';
  const blocker=state.pieces.find(q=>q.shelfId===s.id && q.id!==p.id &&
    over(t.x+p.width,q.x) && over(q.x+q.width,t.x) &&
    over(t.y+p.depth,q.y) && over(q.y+q.depth,t.y));
  if(blocker)return 'Overlaps '+blocker.name+' ('+blocker.id+'). Choose a clear spot.';
  return '';
}
const surface = id=>$$('.surface').find(b=>b.dataset.shelf===id);
function clearErrors(){
  $('#invalid').textContent='';
  $$('.feedback').forEach(el=>el.textContent='');
  $$('.surface.warn').forEach(el=>el.classList.remove('warn'));
}
function feedback(b,t,message,valid=false){
  const tip=b.parentNode.querySelector('.feedback');
  tip.classList.toggle('above',t.y>=shelf(b.dataset.shelf).depth*.5);
  tip.classList.toggle('location',valid);
  tip.textContent=message;
  if(!valid)b.classList.add('warn');
}
function place(p,t,source){
  clearErrors();
  const issue=problem(p,t);
  if(issue){
    const b=surface(t.shelfId)||surface(p.shelfId);
    if(source==='board')feedback(b,t,issue);
    else $('#invalid').textContent=issue;
    return false;
  }
  commit(p,spot(p),t,p.name+' moved to '+shelf(t.shelfId).name+' at '+t.x+', '+t.y+' mm.');
  return true;
}

function thumbnail(p){
  return '<img alt="" draggable="false" src="'+ceramic(p.id).image+'">';
}
function label(p){
  return '<span class="name">'+esc(p.name)+' <small>'+esc(p.id)+'</small></span>';
}
function block(p,s){
  const el=document.createElement('button');
  const art=ceramic(p.id);
  el.className='block';
  el.dataset.piece=p.id;
  el.setAttribute('aria-label',p.name+' '+p.id+', '+s.name+', X '+p.x+', Y '+p.y+' mm');
  el.style.cssText='--tone:'+art.tone+';--edge:'+art.edge+';width:'+p.width/s.width*100+'%;height:'+p.depth/s.depth*100+'%';
  el.style.left=p.x/s.width*100+'%';
  el.style.top=p.y/s.depth*100+'%';
  el.innerHTML=thumbnail(p)+'<span>'+esc(p.id)+'</span>';
  return el;
}
function grid(s,index){
  const unit=s.width>800?100:20;
  const textStep=unit*5;
  const id='grid'+index;
  let ticks='';
  for(let i=0;i<s.width*.98;i+=textStep)ticks+='<span class="mark top" style="left:'+i/s.width*100+'%">'+i+'</span>';
  for(let i=0;i<s.depth;i+=textStep)ticks+='<span class="mark left" style="top:'+i/s.depth*100+'%">'+i+'</span>';
  function pattern(key,step,color,width){
    return '<pattern id="'+key+'" width="'+step+'" height="'+step+'" patternUnits="userSpaceOnUse"><path d="M '+step+' 0 H 0 V '+step+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/></pattern>';
  }
  return ticks+'<div class="surface" data-shelf="'+esc(s.id)+'" style="aspect-ratio:'+s.width+'/'+s.depth+'" role="group" aria-label="'+esc(s.name)+' layout">'+
    '<svg viewBox="0 0 '+s.width+' '+s.depth+'" aria-hidden="true"><defs>'+pattern(id,unit,'#ebe9de',1.6)+pattern(id+'b',textStep,'#d6d2c4',2.3)+'</defs>'+
    '<rect width="100%" height="100%" fill="url(#'+id+')"/><rect width="100%" height="100%" fill="url(#'+id+'b)"/></svg></div><div class="feedback" role="alert"></div>';
}
function render(){
  document.title=$('h1').textContent=state.title??'Ceramic load';
  $('#notes').textContent=state.notes??'';
  $('#shelves').innerHTML=state.shelves.map((s,index)=>
    '<article class="shelf"><h2>'+esc(s.name)+' <small>'+esc(s.id)+'</small></h2><p class="meta"><span><i>'+icon('size',16)+'</i>'+s.width+' × '+s.depth+' mm</span><span><i class="height">'+icon('height',16)+'</i>'+s.clearance+' mm<span class="term"> clearance</span></span></p>'+
    '<div class="plot">'+grid(s,index)+'</div></article>').join('');
  state.pieces.forEach(p=>surface(p.shelfId).append(block(p,shelf(p.shelfId))));
  $('#shelf').innerHTML=state.shelves.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+' ('+esc(s.id)+')</option>').join('');
  $('#count').textContent=state.pieces.length;
  $('#pieces').innerHTML= state.pieces.length?
    '<div class="thead"><span>Piece</span><span>W × D × H (mm)</span><span>Shelf</span><span>X, Y (mm)</span><span>Note</span><span></span></div>'+
    state.pieces.map(p=>
      '<article class="piece" data-row="'+esc(p.id)+'"><button class="item" data-select="'+esc(p.id)+'" aria-label="Position '+esc(p.name)+' '+esc(p.id)+'">'+thumbnail(p)+label(p)+'</button>'+
      '<div class="size">'+dimensions(p)+'</div><div class="where">'+esc(shelf(p.shelfId).name)+'</div><div class="at">'+p.x+', '+p.y+' mm</div>'+
      '<p class="note">'+esc(p.note)+'</p><button data-note="'+esc(p.id)+'" title="Edit note" aria-label="Note '+esc(p.id)+'">'+icon('edit')+'</button></article>'
    ).join(''):'<p class="empty">No pieces in this load. Open a load with pieces to start arranging.</p>';
  $('#undo').disabled=!state.history.undo.length;
  $('#redo').disabled=!state.history.redo.length;
  $('#workspace').classList.toggle('emptyLoad', !state.pieces.length);
  $('#desktop').hidden=$('#hint').hidden=$('#mobileEdit').hidden=!state.pieces.length;
  selectPiece(selected);
}
function selectPiece(id){
  clearErrors();
  const p=piece(id);
  if(!p)return;
  selected=id;
  $$('.block').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.piece===id)));
  $$('.piece').forEach(b=>b.classList.toggle('active',b.dataset.row===id));
  $('#selected').innerHTML=thumbnail(p)+'<div>'+label(p)+'<p>'+dimensions(p)+'</p></div>';
  $('#shelf').value=p.shelfId;
  $('#x').value=p.x;
  $('#y').value=p.y;
  $('#mobileEdit').innerHTML='<span>'+esc(p.name)+' <small>'+esc(p.id)+' · '+esc(p.shelfId)+' · '+p.x+', '+p.y+' mm</small></span><b class="primary">Edit position</b>';
}
function editor(){
  if(small.matches)$('#sheet').showModal();
  $('#shelf').focus();
}
function layout(){
  if($('#sheet').open)$('#sheet').close();
  $(small.matches?'#sheet':'#desktop').append($('#position'));
}
small.addEventListener('change',layout);
$('#mobileEdit').onclick=editor;
$('#dismiss').onclick=()=>$('#sheet').close();
$('#position').oninput=clearErrors;
$('#position').onsubmit=e=>{
  e.preventDefault();
  const t={shelfId:$('#shelf').value,x:$('#x').valueAsNumber,y:$('#y').valueAsNumber};
  if(place(piece(selected),t,'form')&&$('#sheet').open)$('#sheet').close();
};

const boards=$('#shelves');
function targetAt(x,y){
  return $$('.surface').find(b=>{
    const r=b.getBoundingClientRect();
    return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
  });
}
function destination(b,x,y,offsetX,offsetY){
  if(!b)return {};
  const r=b.getBoundingClientRect(),s=shelf(b.dataset.shelf);
  return {shelfId:s.id,x:Math.round((x-r.left)*s.width/r.width-offsetX),y:Math.round((y-r.top)*s.depth/r.height-offsetY)};
}
boards.onclick=e=>{
  const button=e.target.closest('.block');
  if(button){
    // Pointer selection already happened on press. The click following a drag
    // must leave the attempted placement's feedback in place.
    if(e.detail===0){selectPiece(button.dataset.piece);editor()}
    return;
  }
  const b=e.target.closest('.surface'),p=piece(selected);
  if(b&&p)place(p,destination(b,e.clientX,e.clientY,p.width/2,p.depth/2),'board');
};
boards.onpointerdown=e=>{
  const b=e.target.closest('.block');
  if(!b||e.button!==0||!e.isPrimary||drag)return;
  selectPiece(b.dataset.piece);
  const p=piece(selected),r=b.getBoundingClientRect();
  drag={id:e.pointerId,b,p,startX:e.clientX,startY:e.clientY,
    dx:(e.clientX-r.left)*p.width/r.width,dy:(e.clientY-r.top)*p.depth/r.height};
  b.setPointerCapture(e.pointerId);
};
function preview(){
  const d=drag;
  const b=targetAt(d.x,d.y);
  const t=destination(b,d.x,d.y,d.dx,d.dy);
  d.preview?.remove();
  clearErrors();
  if(!b)return;
  const s=shelf(t.shelfId),issue=problem(d.p,t);
  const ghost=block({...d.p,...t},s);
  ghost.classList.add('preview');
  ghost.tabIndex=-1;
  ghost.setAttribute('aria-hidden','true');
  ghost.classList.toggle('bad',!!issue);
  const clip=document.createElement('div');
  clip.className='clip';
  clip.append(ghost);
  b.append(clip);
  d.preview=clip;
  feedback(b,t,issue||('X '+t.x+' · Y '+t.y+' mm'), !issue);
}
function scrollEdge(){
  if(!drag?.moving)return;
  const edge=small.matches?91:40;
  const dy=drag.y>innerHeight-edge?10:drag.y<40?-10:0;
  if(dy){
    const start=scrollY;
    window.scrollBy(0,dy);
    if(start!==scrollY)preview();
  }
  drag.frame=requestAnimationFrame(scrollEdge);
}
boards.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  drag.x=e.clientX;drag.y=e.clientY;
  if(!drag.moving){
    if(Math.hypot(drag.x-drag.startX,drag.y-drag.startY)<4)return;
    drag.moving=true;
    drag.b.classList.add('dragging');
    drag.frame=requestAnimationFrame(scrollEdge);
  }
  preview();
};
function cancelDrag(){
  if(!drag)return;
  cancelAnimationFrame(drag.frame);
  drag.preview?.remove();
  drag.b.classList.remove('dragging');
  drag=null;
  clearErrors();
}
boards.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {p,moving,dx,dy}=drag;
  cancelDrag();
  if(!moving)return;
  const b=targetAt(e.clientX,e.clientY);
  place(p,destination(b,e.clientX,e.clientY,dx,dy),'board');
};
boards.onpointercancel=cancelDrag;
boards.onlostpointercapture=cancelDrag;

$('#pieces').onclick=e=>{
  const row=e.target.closest('[data-select]');
  if(row){ selectPiece(row.dataset.select);editor();return; }
  const b=e.target.closest('[data-note]');
  if(!b)return;
  editing=piece(b.dataset.note);
  $('#note-title').textContent=editing.name;
  $('#note textarea').value=editing.note??'';
  $('#note').showModal();
};
$('#note form').onsubmit=e=>{
  if(e.submitter.value==='save'){
    commit(editing,{note:editing.note},{note:$('#note textarea').value},editing.name+' note saved.');
  }
};
$('#download').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  a.download='ceramic-load.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#import').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  try{
    const next=load(JSON.parse(await file.text()));
    state=next;selected=state.pieces[0]?.id;
    save();render();
    $('#notice').textContent='Opened '+state.title;
  }catch(err){
    $('#files').textContent=err instanceof SyntaxError?'Could not open this JSON file. Choose a ceramic load.':err.message;
  }
  e.target.value='';
};
layout();
render();
