const KEY = 'ceramic-shelves-v1';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = value => String(value).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const pieceIn = (data,id) => data.pieces.find(p => p.id === id);
const shelfIn = (data,id) => data.shelves.find(s => s.id === id);
const locationOf = ({shelfId,x,y}) => ({shelfId,x,y});
const finite = value => typeof value === 'number' && Number.isFinite(value);
const positive = value => finite(value) && value>0;
const coords = p => 'X '+p.x+' · Y '+p.y;
const footprint = p => p.width+' × '+p.depth;
function problem(data,p,{shelfId,x,y}){
  const s = shelfIn(data,shelfId);
  if(!s) return 'Choose a shelf.';
  if(!finite(x)||!finite(y)) return 'Enter both X and Y in millimetres.';
  if(p.height > s.clearance) return p.id+' is '+p.height+' mm tall. '+s.name+' has '+s.clearance+' mm clearance.';
  const maxX = s.width-p.width, maxY = s.depth-p.depth;
  if(maxX<0||maxY<0) return p.id+' is larger than the shelf.';
  if(x<0||y<0||x>maxX||y>maxY) return 'Outside '+s.name+'. Use X 0–'+maxX+' and Y 0–'+maxY+' mm.';
  const other = data.pieces.find(q => q.id!==p.id && q.shelfId===shelfId &&
    x < q.x+q.width && x+p.width > q.x && y < q.y+q.depth && y+p.depth > q.y);
  return other ? p.id+' overlaps '+other.id+' ('+other.name+'). Choose a clear spot.' : '';
}
function loadData(data){
  if(!Array.isArray(data.shelves)||!Array.isArray(data.pieces)) throw Error('Choose a load with shelves and pieces.');
  for(const group of [data.shelves,data.pieces]){
    const ids=new Set();
    for(const item of group){
      if(!item || typeof item.id!=='string'||ids.has(item.id)||typeof item.name!=='string'||
        !positive(item.width)||!positive(item.depth)) throw Error('Check the IDs, names and dimensions.');
      ids.add(item.id);
    }
  }
  if(!data.shelves.every(s=>positive(s.clearance))) throw Error('Check the shelf clearances.');
  for(const p of data.pieces){
    if(!positive(p.height)||typeof p.note!=='string') throw Error('Check the height and note for '+p.id+'.');
    const reason=problem(data,p,p);
    if(reason) throw Error(reason);
  }
  data.history ??= {past:[],future:[]};
  if(![data.history.past,data.history.future].every(stack=>Array.isArray(stack)&&
    stack.every(c=>c&&pieceIn(data,c.id)&&c.before&&c.after))) throw Error('Check this load’s undo history.');
  return data;
}

let state, selected, editing, drag, noteOpener;
let saved = false;
try{
  const raw=localStorage.getItem(KEY);
  if(raw) { state=loadData(JSON.parse(raw)); saved=true; }
}catch(e){ $('#file-error').textContent='Could not open the browser copy. '+e.message; }
state ??= loadData(structuredClone(LOAD_INITIAL));
selected = state.history.past.at(-1)?.id ?? state.pieces[0]?.id;
const current=()=>pieceIn(state,selected);
const shelf=id=>shelfIn(state,id);
function persist(next){
  try { localStorage.setItem(KEY,JSON.stringify(next)); }
  catch { return false; }
  state=next;
  saved=true;
  return true;
}
const writeFailure='Could not save in this browser. Free some space or allow storage, then retry.';
function correction(p,after){
  const before='note' in after ? {note:p.note} : locationOf(p);
  if(Object.keys(before).every(k=>before[k]===after[k])) return true;
  const next=structuredClone(state);
  Object.assign(pieceIn(next,p.id),after);
  next.history.past.push({id:p.id,before,after});
  next.history.future=[];
  return persist(next);
}
function historyLabel(change){
  if(!change) return '';
  return ' '+change.id+('note' in change.after?' note':' move');
}
function reverse(redo){
  const next=structuredClone(state);
  const {past,future}=next.history;
  const change=(redo?future:past).pop();
  if(!change) return;
  const p=pieceIn(next,change.id);
  Object.assign(p,redo?change.after:change.before);
  const reason=problem(next,p,p);
  if(reason){ $('#history-error').textContent=reason; return; }
  (redo?past:future).push(change);
  if(!persist(next)){ $('#history-error').textContent=writeFailure; return; }
  selected=p.id;
  render((redo?'Redid':'Undid')+historyLabel(change)+' · Saved');
  const focused=document.activeElement;
  if(focused===document.body||focused.disabled) $(redo?'#undo':'#redo').focus({preventScroll:true});
}
function rectStyle(p,s){
  return 'left:'+100*p.x/s.width+'%;top:'+100*p.y/s.depth+'%;width:'+100*p.width/s.width+'%;height:'+100*p.depth/s.depth+'%';
}
function ruler(length,axis){
  const unit=length>700?Math.ceil(length/500)*100:length<220?Math.ceil(length/4):100;
  let html='';
  for(let n=axis==='x'?0:unit;n<=length;n+=unit)
    html+='<span class="tick '+axis+'tick" aria-hidden="true" style="'+(axis==='x'?'left':'top')+':'+100*n/length+'%">'+n+'</span>';
  return html;
}
function shelfView(s){
  const tiles=state.pieces.filter(p=>p.shelfId===s.id).map(p=>{
    const name=p.id+' '+p.name+', '+s.name+', '+coords(p)+' mm';
    return '<button type="button" class="tile" data-piece="'+esc(p.id)+'" style="'+rectStyle(p,s)+'" aria-label="'+esc(name)+'" title="'+esc(name)+' · Drag to move or use arrow keys">'+ceramic(p)+'<b>'+esc(p.id)+'</b></button>';
  }).join('');
  const step=Math.max(s.width,s.depth)>700?100:50;
  const grid=(n)=>100*n/s.width+'% '+100*n/s.depth+'%';
  return '<article class="shelf"><div class="shelf-header"><h2><span class="id">'+esc(s.id)+'</span>'+esc(s.name)+'</h2><span class="clearance">'+s.clearance+' mm clearance</span></div>'+
    '<div class="shelf-size">'+footprint(s)+' mm <button class="jump" type="button"></button></div>'+
    '<div class="plot">'+ruler(s.width,'x')+ruler(s.depth,'y')+
    '<div class="board" role="group" data-shelf="'+esc(s.id)+'" aria-label="'+esc(s.name)+' layout" style="aspect-ratio:'+s.width+'/'+s.depth+';background-size:'+grid(step)+','+grid(step)+','+grid(step/2)+'">'+tiles+
    '<div class="preview" aria-hidden="true" hidden></div><p class="board-msg" role="status"></p></div></div></article>';
}
function pieceRow(p){
  return '<article class="piece"><button class="identity" data-piece="'+esc(p.id)+'"><span class="thumb">'+ceramic(p)+'</span><span class="id">'+esc(p.id)+'</span>'+esc(p.name)+'</button>'+
    '<span class="facts">'+footprint(p)+' × '+p.height+' mm</span><span class="location">'+esc(p.shelfId)+' · '+coords(p)+'</span><p>'+esc(p.note)+'</p>'+
    '<button class="note-btn" data-note="'+esc(p.id)+'">Note '+esc(p.id)+'</button></article>';
}
const boardFor=id=>$$('.board').find(el=>el.dataset.shelf===id);
const tileFor=id=>$$('.tile').find(el=>el.dataset.piece===id);
function clearHints(){
  $$('.preview').forEach(el=>el.hidden=true);
  $$('.board-msg').forEach(el=>el.textContent='');
  $('#move-error').textContent='';
  $('#history-error').textContent='';
}
function choose(id){
  clearHints();
  selected=id;
  const p=current();
  if(!p) return;
  $$('[data-piece]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.piece===id));
  $$('.jump').forEach(el=>{
    const target=el.closest('.shelf').querySelector('.board').dataset.shelf;
    el.textContent=target===p.shelfId?p.id+' · Set position ↘':'';
    el.hidden=target!==p.shelfId;
  });
  $('#portrait').innerHTML=ceramic(p);
  $('#chosen').textContent=p.id;
  $('#edit-title').textContent=p.name;
  $('#size').textContent=footprint(p)+' mm';
  $('#height').textContent=p.height+' mm';
  $('#memo').textContent=p.note;
  $('#shelf').value=p.shelfId;
  $('#x').value=p.x;
  $('#y').value=p.y;
  $('#reset').hidden=true;
}
function render(notice){
  const {title,pieces,shelves,history}=state;
  document.title=$('h1').textContent=title||'Ceramic load';
  $('#summary').textContent=shelves.length+(shelves.length===1?' shelf':' shelves')+' · '+pieces.length+(pieces.length===1?' piece':' pieces');
  $('#shelves').innerHTML=shelves.map(shelfView).join('');
  $('#shelf').replaceChildren(...shelves.map(s=>new Option(s.name+' · '+s.id,s.id)));
  $('#pieces').innerHTML=pieces.map(pieceRow).join('');
  $('#editor').hidden=$('#inventory').hidden=$('#tip').hidden=!pieces.length;
  $('#empty').hidden=!!pieces.length;
  for(const [name,stack] of [['Undo',history.past],['Redo',history.future]]){
    const button=$('#'+name.toLowerCase());
    button.disabled=!stack.length;
    button.title=name+historyLabel(stack.at(-1));
    button.setAttribute('aria-label',button.title);
  }
  $('#notice').classList.toggle('saved',saved);
  $('#notice').textContent=notice||(saved?'Saved locally':'Browser autosave');
  choose(selected);
}
function boardFeedback(id,text,invalid,lower){
  const el=boardFor(id).querySelector('.board-msg');
  el.className='board-msg '+(invalid?'invalid ':'')+(lower?'top':'bottom');
  el.textContent=text;
}
function preview(p,pos,direct=false){
  clearHints();
  const s=shelf(pos.shelfId);
  const error=problem(state,p,pos);
  if(s&&finite(pos.x)&&finite(pos.y)){
    const ghost=boardFor(s.id).querySelector('.preview');
    const left=Math.max(pos.x,0),top=Math.max(pos.y,0);
    const width=Math.min(s.width,pos.x+p.width)-left,depth=Math.min(s.depth,pos.y+p.depth)-top;
    if(width>0&&depth>0){
      ghost.hidden=false;
      ghost.style.cssText=rectStyle({x:left,y:top,width,depth},s);
      ghost.classList.toggle('invalid',!!error);
      ghost.innerHTML=direct&&!error?ceramic(p):'';
    }
    if(direct) boardFeedback(s.id,error||p.id+' · '+coords(pos)+' mm',!!error,pos.y+p.depth/2>s.depth/2);
  }
  if(!direct) $('#move-error').textContent=error;
}
function move(p,pos,direct=false){
  clearHints();
  const reason=problem(state,p,pos)||(!correction(p,pos)&&writeFailure);
  if(reason){
    if(direct){
      boardFeedback(pos.shelfId,reason,true,pos.y+p.depth/2>shelf(pos.shelfId).depth/2);
    }
    else preview(p,pos);
    if(!direct) $('#move-error').textContent=reason;
    return false;
  }
  selected=p.id;
  render(p.id+' · '+coords(pos)+' · '+(saved?'Saved':'Unchanged'));
  return true;
}
const position=()=>({shelfId:$('#shelf').value,x:$('#x').valueAsNumber,y:$('#y').valueAsNumber});
$('#position').oninput=()=>{
  $('#reset').hidden=false;
  preview(current(),position());
};
$('#position').onsubmit=e=>{
  e.preventDefault();
  if(move(current(),position())){
    const board=boardFor(current().shelfId);
    if(board.getBoundingClientRect().bottom<100 || matchMedia('(max-width:680px)').matches){
      board.closest('.shelf').scrollIntoView({block:'center'});
      tileFor(selected).focus({preventScroll:true});
    }else $('#move').focus({preventScroll:true});
  }
};
$('#reset').onclick=()=>{choose(selected);$('#shelf').focus({preventScroll:true});};
$('#undo').onclick=()=>reverse(false);
$('#redo').onclick=()=>reverse(true);
function editPosition(){
  $('#editor').scrollIntoView({block:'nearest'});
  $('#shelf').focus({preventScroll:true});
}
$('#shelves').onclick=e=>{
  const tile=e.target.closest('.tile');
  // A physical click follows pointerup, including a rejected drop. Selection already occurred on pointerdown.
  if(tile && e.detail===0) choose(tile.dataset.piece);
  if(e.target.closest('.jump')) editPosition();
};
$('#pieces').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn) return;
  if(btn.dataset.note) openNote(btn.dataset.note,btn);
  else { choose(btn.dataset.piece); editPosition(); }
};
function openNote(id,button){
  editing=pieceIn(state,id);
  noteOpener=button.id;
  $('#note-title').textContent=editing.name+' · '+editing.id;
  $('#note textarea').value=editing.note;
  $('#note-error').textContent='';
  $('#note').showModal();
}
$('#edit-note').onclick=e=>openNote(selected,e.currentTarget);
$('#note form').onsubmit=e=>{
  if(e.submitter.value!=='save') return;
  e.preventDefault();
  if(!correction(editing,{note:$('#note textarea').value})){
    $('#note-error').textContent=writeFailure;
    return;
  }
  $('#note').close();
  const draft=$('#reset').hidden?null:[$('#shelf').value,$('#x').value,$('#y').value];
  render(editing.id+' note · '+(saved?'Saved':'Unchanged'));
  if(draft){
    [$('#shelf').value,$('#x').value,$('#y').value]=draft;
    $('#reset').hidden=false;
    preview(current(),position());
  }
  (noteOpener?$('#edit-note'):$$('[data-note]').find(el=>el.dataset.note===editing.id)).focus({preventScroll:true});
};
$('#download').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  a.download='ceramic-load.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#open').onclick=$('#another').onclick=()=>$('#import').click();
$('#import').onchange=async e=>{
  const file=e.target.files[0];
  if(!file) return;
  e.target.value='';
  $('#file-error').textContent='';
  try{
    const next=loadData(JSON.parse(await file.text()));
    if(!persist(next)) throw Error(writeFailure);
    selected=next.history.past.at(-1)?.id ?? next.pieces[0]?.id;
    render('Opened · Saved locally');
  }catch(error){
    $('#file-error').textContent='Load unchanged. '+(error instanceof SyntaxError?'Choose a valid JSON load.':error.message);
  }
};


// Pointer positions are measured from each shelf's exact content box.
// Keep the grab offset in mm so changing shelves or viewport scale never recentres a piece.
const surfaces=$('#shelves');
surfaces.addEventListener('pointerdown',e=>{
  const tile=e.target.closest('.tile');
  if(!tile||!e.isPrimary||e.button!==0||drag) return;
  const p=pieceIn(state,tile.dataset.piece);
  const rect=tile.getBoundingClientRect();
  const offset={x:(e.clientX-rect.left)*p.width/rect.width,y:(e.clientY-rect.top)*p.depth/rect.height};
  choose(p.id);
  drag={id:e.pointerId,tile,p,offset,fromX:e.clientX,fromY:e.clientY,active:false};
  tile.setPointerCapture(e.pointerId);
});
function underPointer(x,y){
  for(const board of $$('.board')){
    const r=board.getBoundingClientRect();
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){
      const s=shelf(board.dataset.shelf);
      return {shelfId:s.id,x:Math.round((x-r.left)*s.width/r.width-drag.offset.x),
        y:Math.round((y-r.top)*s.depth/r.height-drag.offset.y)};
    }
  }
  return null;
}
function track(){
  const {p,x,y}=drag;
  const next=underPointer(x,y);
  if(next) preview(p,next,true);
  else clearHints();
}
function pan(){
  if(!drag?.active) return;
  const y=drag.y;
  const step=y<40?-10:y>innerHeight-40?10:0;
  if(!step) return;
  const old=scrollY;
  scrollBy(0,step);
  if(scrollY!==old) { track(); drag.frame=requestAnimationFrame(pan); }
}
surfaces.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId) return;
  const x=e.clientX,y=e.clientY;
  if(!drag.active&&Math.hypot(x-drag.fromX,y-drag.fromY)<3) return;
  drag.active=true;
  drag.x=x;drag.y=y;
  drag.tile.classList.add('moving');
  document.body.classList.add('dragging');
  track();
  cancelAnimationFrame(drag.frame);
  if(e.pointerType==='touch') drag.frame=requestAnimationFrame(pan);
});
function cancelDrag(){
  if(!drag) return;
  cancelAnimationFrame(drag.frame);
  drag.tile.classList.remove('moving');
  document.body.classList.remove('dragging');
  drag=null;
  clearHints();
}
surfaces.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId) return;
  const {p,active}=drag;
  const pos=underPointer(e.clientX,e.clientY);
  cancelDrag();
  if(!active) return;
  if(!pos){
    boardFeedback(p.shelfId,'Outside the shelf. Drop '+p.id+' inside a shelf.',true,p.y>100);
  }else if(move(p,pos,true)){
    tileFor(p.id).focus({preventScroll:true});
  }
});
for(const name of ['pointercancel','lostpointercapture']) surfaces.addEventListener(name,e=>{
  if(e.pointerId===drag?.id) cancelDrag();
});
addEventListener('blur',cancelDrag);
addEventListener('keydown',e=>{
  if(e.isComposing||$('#note').open||e.target.matches('textarea,input,select,[contenteditable]')) return;
  if(e.key==='Escape'&&drag) {cancelDrag();return;}
  if(drag) return;
  const cmd=e.ctrlKey||e.metaKey;
  if(cmd&&!e.altKey&&['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();
    reverse(e.shiftKey||e.key.toLowerCase()==='y');
    return;
  }
  const tile=e.target.closest('.tile');
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!tile||!delta||cmd||e.altKey) return;
  e.preventDefault();
  const p=pieceIn(state,tile.dataset.piece);
  choose(p.id);
  const step=e.shiftKey?10:1;
  if(move(p,{shelfId:p.shelfId,x:p.x+delta[0]*step,y:p.y+delta[1]*step},true))
    tileFor(p.id).focus({preventScroll:true});
});
render();
