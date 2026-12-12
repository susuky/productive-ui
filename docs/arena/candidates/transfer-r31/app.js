'use strict';

const KEY = 'ceramic-shelves-v1';
const $ = selector => document.querySelector(selector);
const esc = value => String(value).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const form = $('#position'), note = $('#note'), fields = form.elements;
const drafts = new Map();
let state, selected, editing, drag, saved = false;
let boards = [], marks = [], rows = [];
const here = p => ({shelfId:p.shelfId,x:p.x,y:p.y});
const same = (a,b) => Object.keys(a).every(key=>a[key]===b[key]);
const piece = id => state.pieces.find(p=>p.id===id);
const shelf = id => state.shelves.find(s=>s.id===id);
const shelfIndex = id => state.shelves.findIndex(s=>s.id===id);
const pieceIndex = id => state.pieces.findIndex(p=>p.id===id);
const size = p => [p.width,p.depth,p.height].join(' × ')+' mm';
const locationText = p => shelf(p.shelfId).name+' · '+p.x+', '+p.y+' mm';
const positive = n => Number.isFinite(n) && n>0;
const validId = n => typeof n==='string' && n.trim().length;
const unique = list => new Set(list.map(item=>item.id)).size===list.length;
const shape = p => {
  const name=p.name.toLowerCase();
  return ['vase','plate','cup'].find(type=>name.includes(type)) || 'bowl';
};

// Coordinates describe the top-left of an axis-aligned footprint, in shelf units.
function problem(load,p,point) {
  const s = load.shelves.find(s=>s.id===point.shelfId);
  if (!s) return 'Choose a shelf.';
  const {x,y} = point;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 'Enter a number for both X and Y.';
  if (p.height>s.clearance) return p.id+' is '+p.height+' mm tall. '+s.name+' has '+s.clearance+' mm clearance.';
  const maxX=s.width-p.width, maxY=s.depth-p.depth;
  if(maxX<0 || maxY<0) return p.id+' is too large for '+s.name+'.';
  if (x<0 || x>maxX || y<0 || y>maxY)
    return 'Outside '+s.name+'. Use X 0–'+maxX+' and Y 0–'+maxY+' mm.';
  const other = load.pieces.find(q=>q.id!==p.id && q.shelfId===s.id &&
    x<q.x+q.width && q.x<x+p.width && y<q.y+q.depth && q.y<y+p.depth);
  return other ? 'Overlaps '+other.id+' · '+other.name+'. Move '+p.id+' clear of its footprint.' : '';
}

function loadData(data) {
  if(!data || !Array.isArray(data.shelves) || !Array.isArray(data.pieces) ||
    !data.shelves.every(s=>s && validId(s.id) && typeof s.name==='string' && [s.width,s.depth,s.clearance].every(positive)) ||
    !data.pieces.every(p=>p && validId(p.id) && typeof p.name==='string' && typeof p.note==='string' && [p.width,p.depth,p.height].every(positive)) ||
    !unique(data.shelves) || !unique(data.pieces)) throw Error('Choose a ceramic load JSON with shelves and pieces.');
  for (const p of data.pieces){
    const message=problem(data,p,p);
    if(message) throw Error(p.id+' · '+message);
  }
  data.history ??= {undo:[],redo:[]};
  for (const stack of [data.history.undo,data.history.redo]){
    if (!Array.isArray(stack) || !stack.every(item=>item && data.pieces.some(p=>p.id===item.id) &&
      [item.before,item.after].every(value=>value && (item.kind==='note' ? typeof value.note==='string' :
        item.kind==='move' && Number.isFinite(value.x) && Number.isFinite(value.y) && data.shelves.some(s=>s.id===value.shelfId)))))
      throw Error('The load contains unreadable history.');
  }
  return data;
}

function store(next,errorBox) {
  try { localStorage.setItem(KEY,JSON.stringify(next)); }
  catch {
    errorBox.textContent='Could not save in this browser. Free space and try again.';
    return false;
  }
  state=next;
  saved=true;
  errorBox.textContent='';
  return true;
}

function commit(id,kind,after,errorBox) {
  const p=piece(id);
  if(same(after,p)) return true;
  const before=kind==='note'?{note:p.note}:here(p);
  const next=structuredClone(state);
  Object.assign(next.pieces[pieceIndex(id)],after);
  next.history.undo.push({id,kind,before,after});
  next.history.redo=[];
  if(!store(next,errorBox)) return false;
  if(kind==='move') drafts.delete(id);
  return true;
}

function historyLabel(item) {
  return item ? item.id+(item.kind==='note'?' note':' move') : '';
}

function travel(direction) {
  if (drag || note.open) return;
  const undo=direction==='undo';
  const next = structuredClone(state);
  const item=next.history[direction].pop();
  if(!item) return;
  const p=next.pieces[pieceIndex(item.id)];
  const target=undo ? item.before : item.after;
  if(item.kind==='move'){
    const error=problem(next,p,target);
    if(error){ $('#notice').textContent=error; return; }
    Object.assign(p,here(target));
  } else p.note=target.note;
  next.history[undo?'redo':'undo'].push(item);
  if(!store(next,$('#notice'))) return;
  if(item.kind==='move') drafts.delete(item.id);
  const focused=document.activeElement;
  selected=p.id;
  clearFeedback();
  paint((undo?'Undid ':'Redid ')+historyLabel(item));
  if(focused.disabled) $('#'+(undo?'redo':'undo')).focus({preventScroll:true});
}

function ticks(length,axis) {
  const step=100*Math.max(1,Math.ceil(length/600));
  let html='';
  for(let v=axis==='left'?0:step;v<=length;v+=step){
    html+='<span style="'+axis+':'+100*v/length+'%">'+v+'</span>';
  }
  return html;
}
const spacing = (s,mm) => 100*mm/s.width+'% '+100*mm/s.depth+'%';
function layout() {
  drafts.clear();
  selected=state.pieces[0]?.id;
  document.title=$('h1').textContent=state.title || 'Ceramic load';
  $('#load-note').textContent=state.notes || '';
  $('#shelves').innerHTML=state.shelves.map((s,i)=>
    '<article class="shelf"><div class="heading"><div class="shelf-title"><span class="tag">'+esc(s.id)+'</span><h2>'+esc(s.name)+'</h2></div>'+
    '<button hidden class="adjust" type="button" data-shelf="'+i+'"></button></div>'+
    '<p class="measure"><span>'+s.width+' × '+s.depth+' mm</span><span class="clear">'+icon('clearance')+s.clearance+' mm clearance</span></p>'+
    '<div class="plane"><div class="ruler across" aria-hidden="true">'+ticks(s.width,'left')+'</div>'+
    '<div class="ruler down" aria-hidden="true">'+ticks(s.depth,'top')+'</div>'+
    '<div class="board" role="group" aria-label="'+esc(s.name)+' layout" style="aspect-ratio:'+s.width+' / '+s.depth+';--major:'+spacing(s,100)+';--minor:'+spacing(s,20)+'">'+
    '<span class="empty">Empty shelf</span><div class="preview"></div></div>'+
    '<div class="feedback" role="status"></div></div></article>').join('')+
    (selected?'<p class="instruction">Drag between shelves or select a piece to set its position. Arrow keys move 1 mm · Shift moves 10 mm.</p>':'');
  boards=[...document.querySelectorAll('.board')];
  marks=state.pieces.map((p,i)=>{
    const el=document.createElement('button');
    el.type='button';
    el.className='foot '+shape(p);
    el.dataset.piece=p.id;
    el.setAttribute('aria-pressed','false');
    el.innerHTML='<span class="pot" aria-hidden="true"></span><b>'+esc(p.id)+'</b>';
    el.addEventListener('pointerdown',e=>start(e,i));
    el.addEventListener('pointermove',movePointer);
    el.addEventListener('pointerup',end);
    el.addEventListener('lostpointercapture',e=>{ if(drag?.pointerId===e.pointerId) cancelDrag(); });
    el.addEventListener('pointercancel',cancelDrag);
    el.addEventListener('keydown',e=>nudge(e,i));
    el.addEventListener('click',e=>{
      if(el.suppressClick && e.detail){ el.suppressClick=false; return; }
      select(i);
      if(matchMedia('(max-width: 1120px)').matches || !e.detail) editPosition();
    });
    return el;
  });
  fields.shelfId.innerHTML=state.shelves.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+' · '+esc(s.id)+'</option>').join('');
  $('#pieces').innerHTML=state.pieces.map((p,i)=>
    '<article class="piece"><button class="row-title" data-select="'+i+'"><span class="tag">'+esc(p.id)+'</span>'+esc(p.name)+'</button>'+
    '<span class="dimensions">'+size(p)+'</span><span class="position"></span><p class="note-copy"></p>'+
    '<button data-note="'+esc(p.id)+'">'+icon('pencil')+'Note '+esc(p.id)+'</button></article>').join('') ||
    '<p class="blank">No pieces in this load. Open a load to arrange pieces.</p>';
  rows=[...document.querySelectorAll('.piece')];
  $('#count').textContent=state.pieces.length;
  $('#unit').hidden=!selected;
  $('#inspector').hidden=!selected;
  $('.workspace').classList.toggle('vacant',!selected);
  paint();
}

function placeElement(el,p,point,s) {
  Object.assign(el.style,{
    left:100*point.x/s.width+'%',top:100*point.y/s.depth+'%',
    width:100*p.width/s.width+'%',height:100*p.depth/s.depth+'%'
  });
}

function paint(message='') {
  $('#status').textContent=(message?message+' · ':'')+(saved?'Saved locally':'Saves in this browser');
  for(const action of ['undo','redo']){
    const item=state.history[action].at(-1);
    const control=$('#'+action);
    const label=action==='undo'?'Undo':'Redo';
    control.disabled=!item;
    control.title=label+(item?' '+historyLabel(item):'');
    control.setAttribute('aria-label',control.title);
  }
  state.pieces.forEach((p,i)=>{
    const el=marks[i], board=boards[shelfIndex(p.shelfId)];
    if(el.parentElement!==board) board.append(el);
    placeElement(el,p,p,shelf(p.shelfId));
    el.title=p.id+' · '+p.name+' · '+locationText(p);
    el.setAttribute('aria-label',el.title+' · '+size(p));
    rows[i].querySelector('.position').textContent=locationText(p);
    rows[i].querySelector('.note-copy').textContent=p.note;
  });
  boards.forEach(board=>board.querySelector('.empty').hidden=!!board.querySelector('.foot'));
  if(selected) detail();
}

function detail() {
  const p=piece(selected), values=drafts.get(selected)||p;
  marks.forEach((el,i)=>{
    const isSelected=state.pieces[i].id===selected;
    el.setAttribute('aria-pressed',isSelected);
    rows[i].querySelector('.row-title').setAttribute('aria-pressed',isSelected);
  });
  document.querySelectorAll('.adjust').forEach((button,i)=>{
    button.hidden=state.shelves[i].id!==p.shelfId;
    button.textContent='Position '+p.id;
  });
  $('#pid').textContent=p.id;
  $('#name').textContent=p.name;
  $('#size').textContent=size(p);
  $('#current').textContent=locationText(p);
  $('#memo').textContent=p.note || 'No note yet';
  for(const key of ['shelfId','x','y']) fields[key].value=values[key];
  $('#problem').textContent='';
}

function select(i) {
  clearFeedback();
  selected=state.pieces[i].id;
  detail();
}

function editPosition() {
  $('#inspector').scrollIntoView({block:'nearest'});
  fields.shelfId.focus({preventScroll:true});
}

function locate() {
  const el=marks[pieceIndex(selected)];
  el.focus({preventScroll:true});
  el.closest('article').scrollIntoView({block:'nearest'});
}

function clearFeedback() {
  for(const bubble of document.querySelectorAll('.feedback')) bubble.textContent='';
}

function bubble(board,message,top,bad) {
  const box=board.parentElement.querySelector('.feedback');
  box.classList.toggle('bad',bad);
  box.textContent=message;
  box.style.left='3px';
  box.style.top=top ? '4px':'auto';
  box.style.bottom=top ? 'auto':'4px';
}

function apply(p,target,board=null,top=false) {
  const error=problem(state,p,target);
  const box=board ? board.parentElement.querySelector('.feedback') : $('#problem');
  clearFeedback();
  if(error || !commit(p.id,'move',target,box)) {
    const message=error || box.textContent;
    if(board) bubble(board,message,top,true);
    else box.textContent=message;
    return false;
  }
  drafts.delete(p.id);
  paint(p.id+' · '+target.x+', '+target.y+' mm');
  return true;
}

form.oninput=()=>{
  drafts.set(selected,{shelfId:fields.shelfId.value,x:fields.x.value,y:fields.y.value});
  $('#problem').textContent='';
  clearFeedback();
};
form.onsubmit=e=>{
  e.preventDefault();
  const point={shelfId:fields.shelfId.value,x:fields.x.valueAsNumber,y:fields.y.valueAsNumber};
  if(apply(piece(selected),point) && matchMedia('(max-width: 1120px)').matches) locate();
};
form.onreset=e=>{ e.preventDefault(); drafts.delete(selected); detail(); clearFeedback(); };
$('#find').onclick=locate;
$('#shelves').addEventListener('click',e=>{ if(e.target.closest('.adjust')) editPosition(); });

function nudge(e,i) {
  const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!direction || e.metaKey || e.ctrlKey || e.altKey || drag) return;
  e.preventDefault();
  const p=state.pieces[i], step=e.shiftKey?10:1;
  if(selected!==p.id) select(i);
  const to=here(p);
  to.x+=direction[0]*step;
  to.y+=direction[1]*step;
  apply(p,to,boards[shelfIndex(p.shelfId)],to.y>shelf(p.shelfId).depth/2);
}

// Keep the grabbed location in model units. Each shelf has its own pixel scale.
function start(e,i) {
  if(e.button!==0 || !e.isPrimary || drag) return;
  const el=marks[i], rect=el.getBoundingClientRect(), p=state.pieces[i];
  el.suppressClick=false;
  drag={pointerId:e.pointerId,el,p,i,x:e.clientX,y:e.clientY,
    dx:(e.clientX-rect.left)/rect.width*p.width,dy:(e.clientY-rect.top)/rect.height*p.depth};
  el.setPointerCapture(e.pointerId);
}

function targetAt(e) {
  for(const [i,board] of boards.entries()){
    const r=board.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) continue;
    const s=state.shelves[i];
    const point={shelfId:s.id,x:Math.round((e.clientX-r.left)*s.width/r.width-drag.dx),
      y:Math.round((e.clientY-r.top)*s.depth/r.height-drag.dy)};
    return {board,s,point,top:e.clientY>r.top+r.height/2};
  }
  return null;
}

function movePointer(e) {
  if(!drag || drag.pointerId!==e.pointerId) return;
  const d=drag;
  if(!d.ghost) {
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<3) return;
    select(d.i);
    d.ghost=document.createElement('div');
    d.ghost.className='ghost';
    d.ghost.innerHTML='<b>'+esc(d.p.id)+'</b>';
    d.ghost.setAttribute('aria-hidden','true');
    d.el.classList.add('source');
    d.el.suppressClick=true;
    document.body.classList.add('dragging');
  }
  d.last={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId};
  if(!d.frame) d.frame=requestAnimationFrame(scrollDrag);
  const destination=targetAt(e);
  clearFeedback();
  if(!destination){
    d.ghost.remove();
    bubble(d.el.parentElement,'Drop inside a shelf.',false,true);
    return;
  }
  const {board,point,s,top}=destination;
  const error=problem(state,d.p,point);
  board.querySelector('.preview').append(d.ghost);
  placeElement(d.ghost,d.p,point,s);
  d.ghost.classList.toggle('bad',!!error);
  bubble(board,point.x+', '+point.y+' mm'+(error?' · '+error:''),top,!!error);
}

// Continue a drag across vertically stacked shelves on a short display.
function scrollDrag() {
  const d=drag;
  if(!d?.last) return;
  d.frame=null;
  const y=d.last.clientY;
  const delta=y<48 ? -8 : y>innerHeight-48 ? 8 : 0;
  if(!delta) return;
  if(delta>0 && boards.at(-1).getBoundingClientRect().bottom<=innerHeight-60) return;
  if(delta<0 && boards[0].getBoundingClientRect().top>=60) return;
  const before=scrollY;
  window.scrollBy(0,delta);
  if(scrollY!==before) movePointer(d.last);
}

function cancelDrag() {
  if(!drag) return;
  const d=drag; drag=null;
  if(d.frame) cancelAnimationFrame(d.frame);
  d.ghost?.remove();
  d.el.classList.remove('source');
  document.body.classList.remove('dragging');
  if(d.el.hasPointerCapture(d.pointerId)) d.el.releasePointerCapture(d.pointerId);
  clearFeedback();
}

function end(e) {
  if(!drag || drag.pointerId!==e.pointerId) return;
  const d=drag, destination=targetAt(e);
  cancelDrag();
  if(!d.ghost) return;
  if(!destination) {
    bubble(d.el.parentElement,'Outside the shelf. Drop the whole piece inside.',false,true);
    return;
  }
  const {point,board,top}=destination;
  if(apply(d.p,point,board,top)) d.el.focus({preventScroll:true});
}

function openNote(id) {
  editing=id;
  const p=piece(id);
  $('#note-title').textContent=p.id+' · '+p.name;
  $('#note textarea').value=p.note;
  $('#note-error').textContent='';
  note.showModal();
}
$('#pieces').onclick=e=>{
  const row=e.target.closest('[data-select]'), button=e.target.closest('[data-note]');
  if(row){ select(Number(row.dataset.select)); editPosition(); }
  if(button) openNote(button.dataset.note);
};
$('#edit').onclick=()=>openNote(selected);
$('#note form').onsubmit=e=>{
  if(e.submitter?.value!=='save') return;
  if(!commit(editing,'note',{note:$('#note textarea').value},$('#note-error'))){
    e.preventDefault();
    return;
  }
  paint(editing+' note');
};

$('#undo').onclick=()=>travel('undo');
$('#redo').onclick=()=>travel('redo');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && drag) cancelDrag();
  if(note.open || e.isComposing || e.target.closest('input,textarea,select,[contenteditable]')) return;
  const k=e.key.toLowerCase();
  if((e.ctrlKey || e.metaKey) && (k==='z'||k==='y')){
    e.preventDefault();
    travel(k==='y'||e.shiftKey?'redo':'undo');
  }
});
$('#download').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  a.download='ceramic-load.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#open-load').onclick=()=>$('#import').click();
$('#import').onchange=async e=>{
  const f=e.target.files[0];
  if(!f) return;
  e.target.value='';
  try {
    const next=loadData(JSON.parse(await f.text()));
    if(!store(next,$('#notice'))) return;
    cancelDrag();
    layout();
  } catch(error) {
    $('#notice').textContent=error instanceof SyntaxError?'Could not read this JSON. Choose a ceramic load.':error.message;
  }
};

try {
  const existing=localStorage.getItem(KEY);
  saved=!!existing;
  state=loadData(existing?JSON.parse(existing):structuredClone(LOAD_INITIAL));
} catch {
  saved=false;
  state=loadData(structuredClone(LOAD_INITIAL));
  $('#notice').textContent='Could not read the browser save. Open a load to recover it.';
}
layout();