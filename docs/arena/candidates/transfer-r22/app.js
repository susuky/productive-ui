'use strict';

const KEY = 'ceramic-shelves-v1';
const $ = selector => document.querySelector(selector);
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pos = ({shelfId,x,y}) => ({shelfId,x,y});
const shelf = id => state.shelves.find(s=>s.id===id);
const piece = id => state.pieces.find(p=>p.id===id);
const size = p => [p.width,p.depth,p.height].join(' × ');
const count = n => n+' piece'+(n===1?'':'s');
const describe = (p,where=p) => p.id+' · '+shelf(where.shelfId).name+' · '+where.x+', '+where.y+' mm';
const historyOf = data => data.history || {undo:[],redo:[]};

function problem(data,p,where){
  const s=data.shelves.find(s=>s.id===where.shelfId);
  if(!s) return 'Choose a shelf.';
  const {x,y}=where;
  if(!Number.isFinite(x)||!Number.isFinite(y))return 'Enter both X and Y in millimetres.';
  if(p.height>s.clearance)return p.name+' is '+p.height+' mm tall. '+s.name+' has '+s.clearance+' mm clearance.';
  const maxX=s.width-p.width,maxY=s.depth-p.depth;
  if(maxX<0||maxY<0)return 'The footprint is larger than '+s.name+'.';
  if(x<0||x>maxX||y<0||y>maxY)return 'Outside '+s.name+'. Use X 0–'+maxX+' and Y 0–'+maxY+' mm.';
  const other=data.pieces.find(q=>q.id!==p.id && q.shelfId===s.id &&
    x<q.x+q.width && x+p.width>q.x && y<q.y+q.depth && y+p.depth>q.y);
  return other?'Overlaps '+other.id+' '+other.name+'. Move to a free space.':'';
}
function loadProblem(data){
  const validRows=rows=>Array.isArray(rows)&&rows.every(row=>row&&typeof row.name==='string'&&typeof row.id==='string'&&row.id&&
    [row.width,row.depth].every(n=>Number.isFinite(n)&&n>0))&&new Set(rows.map(row=>row.id)).size===rows.length;
  if(!data||!validRows(data.shelves)||!validRows(data.pieces)||
    !data.shelves.every(s=>Number.isFinite(s.clearance)&&s.clearance>0)||
    !data.pieces.every(p=>Number.isFinite(p.height)&&p.height>0&&typeof p.note==='string')||
    !['undo','redo'].every(a=>Array.isArray(historyOf(data)[a])))return 'Choose a ceramic load JSON file.';
  for(const p of data.pieces){
    const issue=problem(data,p,p);
    if(issue)return p.id+' · '+issue;
  }
  return '';
}
let state=structuredClone(LOAD_INITIAL), selected,editing,drag, saved=false;
try {
  const raw=localStorage.getItem(KEY);
  if(raw){
    const stored=JSON.parse(raw);
    if(loadProblem(stored))throw new Error();
    state=stored;
    saved=true;
  }
} catch {
  $('#file-error').textContent='Local load unavailable. Open a saved JSON file to continue.';
}
const form=$('#position'), destination=$('#destination'), dialog=$('#note');
const hint=document.createElement('div');
hint.id='hint';hint.hidden=true;hint.setAttribute('role','status');document.body.append(hint);
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
function status(text='',error=false,reset=false){
  $('#notice').textContent=text;
  $('#notice').classList.toggle('invalid',error);
  $('#reset').hidden=!reset;
}
function clearHint(){
  hint.hidden=true;
  hint.textContent='';
}
function showHint(x,y,msg,bad){
  hint.textContent=msg;
  hint.classList.toggle('bad',bad);
  hint.hidden=false;
  hint.style.left=Math.min(Math.max(5,x-hint.offsetWidth/2),innerWidth-hint.offsetWidth-5)+'px';
  const above=y-hint.offsetHeight-30;
  hint.style.top=Math.max(5,Math.min(above>5?above:y+32,innerHeight-hint.offsetHeight-4))+'px';
}
function updateTools(){
  $('#saved').innerHTML=saved?icon('check')+'Saved locally':'';
  for(const key of ['undo','redo']){
    const b=$('#'+key), op=historyOf(state)[key].at(-1);
    const name=key==='undo'?'Undo':'Redo';
    const description=op?name+' '+op.id+' '+(op.kind==='note'?'note edit':'move'):name;
    b.disabled=!op;b.title=description;b.setAttribute('aria-label',description);
  }
}
function build(){
  document.title=$('h1').textContent=state.title||'Ceramic load';
  $('#shelves').innerHTML=state.shelves.map(s=>{
    const members=state.pieces.filter(p=>p.shelfId===s.id);
    return '<article class="shelf"><div class="shelf-title"><h2><span class="shelf-id">'+esc(s.id)+'</span>'+esc(s.name)+'</h2><span class="spec">'+icon('height')+s.clearance+' mm clearance</span></div>'+
      '<div class="board" data-shelf="'+esc(s.id)+'" role="group" aria-label="'+esc(s.name)+' layout" style="aspect-ratio:'+s.width+'/'+s.depth+';--gx:'+6000/s.width+'%;--gy:'+6000/s.depth+'%"></div>'+
      '<div class="shelf-size"><span>'+s.width+' × '+s.depth+' mm</span><span class="number">'+count(members.length)+'</span></div></article>';
  }).join('')+(state.pieces.length?'<p class="tip">'+icon('drag')+'Drag a piece on either shelf or set its top-left X and Y.</p>':'');
  destination.replaceChildren(...state.shelves.map(s=>new Option(s.name,s.id)));
  $('#choice').replaceChildren(...state.pieces.map(p=>new Option(p.id+' · '+p.name,p.id)));
  $('#pieces').innerHTML=state.pieces.map((p,i)=>
    '<article class="line" data-row="'+esc(p.id)+'"><button class="item" type="button">'+profile(p,i)+'<code>'+esc(p.id)+'</code><span>'+esc(p.name)+'</span></button>'+
    '<span class="dims">'+size(p)+'</span><span class="where"></span><span class="xy"></span><p></p>'+
    '<button class="edit" type="button" title="Note '+esc(p.id)+'" aria-label="Note '+esc(p.id)+'" data-note="'+esc(p.id)+'">'+icon('pencil')+'</button></article>').join('');
  $('#count').textContent=state.pieces.length;
  for(const p of state.pieces){
    const button=document.createElement('button');
    button.type='button';button.dataset.id=p.id;button.className='tile';
    button.innerHTML=pottery(p)+'<span class="tag">'+esc(p.id)+'</span>';
    boardFor(p.shelfId).append(button);
  }
  form.hidden=$('#inventory').hidden=!state.pieces.length;
  $('#empty').hidden=!!state.pieces.length;
  selected=state.pieces[0]?.id;
  sync();
}
function boardFor(id){
  return [...document.querySelectorAll('.board')].find(b=>b.dataset.shelf===id);
}
function bounds(el,p,where){
  const s=shelf(where.shelfId);
  Object.assign(el.style,{left:100*where.x/s.width+'%',top:100*where.y/s.depth+'%',width:100*p.width/s.width+'%',height:100*p.depth/s.depth+'%'});
}
function sync(){
  for(const tile of document.querySelectorAll('.tile:not(.ghost)')){
    const p=piece(tile.dataset.id), board=boardFor(p.shelfId);
    if(tile.parentNode!==board)board.append(tile);
    bounds(tile,p,p);
    tile.setAttribute('aria-label',p.name+' · '+describe(p)+' · '+size(p)+' mm');
    tile.title=p.name+' · '+describe(p)+' · '+size(p)+' mm';
  }
  document.querySelectorAll('.board').forEach(b=>b.nextElementSibling.querySelector('.number').textContent=count(b.children.length));
  for(const row of document.querySelectorAll('.line[data-row]')){
    const p=piece(row.dataset.row);
    row.querySelector('.where').textContent=shelf(p.shelfId).name;
    row.querySelector('.xy').textContent=p.x+', '+p.y;
    row.querySelector('p').textContent=p.note;
  }
  if(selected)choose(selected);
  updateTools();
}
function fill(p){
  destination.value=p.shelfId;
  $('#x').value=p.x;$('#y').value=p.y;
}
function choose(id){
  const p=piece(id);
  selected=id;
  $('#choice').value=id;
  $('#profile').innerHTML=profile(p,'active');
  $('#size').textContent=size(p)+' mm';
  $('#readout').textContent=shelf(p.shelfId).name+' · '+p.x+', '+p.y+' mm';
  $('#edit').setAttribute('aria-label','Edit note for '+p.name);
  for(const b of document.querySelectorAll('.tile'))b.setAttribute('aria-pressed',String(id===b.dataset.id));
  for(const row of document.querySelectorAll('.line[data-row]')){
    const current=row.dataset.row===id;
    row.classList.toggle('selected',current);
    row.querySelector('button').setAttribute('aria-pressed',String(current));
  }
  fill(p);status();clearHint();
}
function store(next,showError){
  try{
    localStorage.setItem(KEY,JSON.stringify(next));
  }catch{
    showError('Could not save locally. Free browser space and try again.');
    return false;
  }
  state=next;saved=true;
  $('#file-error').textContent='';
  return true;
}
function apply(op,action,showError){
  const next=structuredClone(state);
  const p=next.pieces.find(q=>q.id===op.id);
  const change=action==='undo'?op.before:op.after;
  if(!p||!change||(op.kind==='note'?typeof change.note!=='string':problem(next,p,change))){
    showError('Cannot restore this change. Open a valid load.');
    return false;
  }
  if(op.kind==='note')p.note=change.note;
  else Object.assign(p,pos(change));
  const h=next.history=historyOf(next);
  if(action==='commit')h.redo=[];
  else h[action].pop();
  h[action==='undo'?'redo':'undo'].push(op);
  if(!store(next,showError))return false;
  const prev=selected,draft=values(),active=document.activeElement;
  selected=p.id;
  sync();
  if(action==='commit'&&op.kind==='note'&&prev===selected)fill(draft);
  const verb=action==='undo'?'Undid ':action==='redo'?'Redid ':'Saved ';
  status(verb+(op.kind==='note'?p.id+' note':describe(p)));
  if(active.disabled)$('#'+(action==='undo'?'redo':'undo')).focus({preventScroll:true});
  return true;
}
function replay(key){
  if(drag||dialog.open)return;
  const op=historyOf(state)[key].at(-1);
  if(op)apply(op,key,msg=>$('#file-error').textContent=msg);
}
$('#undo').onclick=()=>replay('undo');
$('#redo').onclick=()=>replay('redo');
function values(){return {shelfId:destination.value,x:$('#x').valueAsNumber,y:$('#y').valueAsNumber}}
function move(p,where,point){
  const reject=msg=>{
    status(msg,true,true);
    if(point)showHint(point.clientX,point.clientY,msg,true);
    return false;
  };
  const issue=problem(state,p,where);
  if(issue)return reject(issue);
  if(p.shelfId===where.shelfId&&p.x===where.x&&p.y===where.y){
    status('Already at '+describe(p));
    return true;
  }
  return apply({id:p.id,kind:'move',before:pos(p),after:pos(where)},'commit',reject);
}
form.onsubmit=e=>{e.preventDefault();if(!drag)move(piece(selected),values())};
form.oninput=()=>{status();clearHint()};
$('#choice').onchange=e=>choose(e.target.value);
$('#reset').onclick=()=>{choose(selected);destination.focus()};
$('#pieces').onclick=e=>{
  const item=e.target.closest('button');
  if(!item)return;
  const id=item.closest('[data-row]').dataset.row;
  if(item.dataset.note)return openNote(id);
  choose(id);destination.focus();
  form.scrollIntoView({block:'nearest'});
};
function openNote(id){
  editing=id;
  const p=piece(id);
  $('#note-title').textContent=p.id+' · '+p.name;
  $('#note textarea').value=p.note;
  $('#note-error').textContent='';
  dialog.showModal();
}
$('#edit').onclick=()=>openNote(selected);
$('#note form').onsubmit=e=>{
  if(e.submitter?.value!=='save')return;
  const p=piece(editing), note=$('#note textarea').value;
  if(p.note===note)return;
  const ok=apply({id:p.id,kind:'note',before:{note:p.note},after:{note}},'commit',msg=>$('#note-error').textContent=msg);
  if(!ok)e.preventDefault();
};
$('#download').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  a.download='ceramic-load.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#open').onclick=$('#empty button').onclick=()=>$('#import').click();
$('#import').onchange=async e=>{
  const f=e.target.files[0];
  if(!f)return;
  const fail=msg=>$('#file-error').textContent='Load unchanged. '+msg;
  try{
    const next=JSON.parse(await f.text());
    const problem=loadProblem(next);
    if(problem)return fail(problem);
    if(store(next,fail)){cancelDrag();build()}
  }catch{fail('Choose a valid ceramic load JSON file.')}
  finally{e.target.value=''}
};

const shelves=$('#shelves');
shelves.onclick=e=>{
  const tile=e.target.closest('.tile');
  if(tile&&e.detail===0)choose(tile.dataset.id);
};
shelves.onpointerdown=e=>{
  const tile=e.target.closest('.tile');
  if(!tile||!e.isPrimary||e.button!==0||drag)return;
  const p=piece(tile.dataset.id),r=tile.getBoundingClientRect();
  const u=(e.clientX-r.left)/r.width, v=(e.clientY-r.top)/r.height;
  tile.setPointerCapture(e.pointerId);
  drag={tile,p,u,v,id:e.pointerId,startX:e.clientX,startY:e.clientY};
};
function candidate(e){
  for(const board of document.querySelectorAll('.board')){
    const r=board.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)continue;
    const s=shelf(board.dataset.shelf);
    return {shelfId:s.id,x:Math.round((e.clientX-r.left)/r.width*s.width-drag.u*drag.p.width),
      y:Math.round((e.clientY-r.top)/r.height*s.depth-drag.v*drag.p.depth)};
  }
}
function preview(e){
  const d=drag;
  if(!d.ghost){
    d.ghost=d.tile.cloneNode(true);
    d.ghost.classList.add('ghost');d.ghost.inert=true;
    d.tile.classList.add('origin');
  }
  const where=candidate(e);
  d.ghost.hidden=!where;
  d.target?.classList.remove('target');
  if(!where)return showHint(e.clientX,e.clientY,'Drop within a shelf.',true);
  d.target=boardFor(where.shelfId);
  d.target.classList.add('target');
  if(d.ghost.parentNode!==d.target)d.target.append(d.ghost);
  bounds(d.ghost,d.p,where);
  const issue=problem(state,d.p,where);
  d.ghost.classList.toggle('bad',!!issue);
  showHint(e.clientX,e.clientY,issue||describe(d.p,where),!!issue);
}
function autoScroll(){
  if(!drag?.ghost)return;
  const e=drag.latest;
  const delta=e.clientY<48?-9:e.clientY>innerHeight-48?9:0;
  if(!delta)return;
  const before=scrollY;
  scrollBy(0,delta);
  if(before!==scrollY){preview(e);drag.frame=requestAnimationFrame(autoScroll)}
}
shelves.onpointermove=e=>{
  const d=drag;
  if(!d||d.id!==e.pointerId)return;
  if(!d.ghost&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<4)return;
  d.latest=e;preview(e);
  cancelAnimationFrame(d.frame);
  d.frame=requestAnimationFrame(autoScroll);
};
function cancelDrag(){
  if(!drag)return;
  const d=drag;drag=null;
  d.tile.classList.remove('origin');
  d.ghost?.remove();d.target?.classList.remove('target');
  if(d.tile.hasPointerCapture(d.id))d.tile.releasePointerCapture(d.id);
  cancelAnimationFrame(d.frame);clearHint();
}
shelves.onpointerup=e=>{
  const d=drag;
  if(!d||d.id!==e.pointerId)return;
  const where=candidate(e);
  cancelDrag();choose(d.p.id);
  if(!d.ghost)return;
  if(!where){
    status('Outside shelf. Drop the piece within a shelf.',true);
    showHint(e.clientX,e.clientY,'Outside shelf. Drop the piece within a shelf.',true);
    return;
  }
  fill(where);
  move(d.p,where,e);
};
shelves.onpointercancel=shelves.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
window.addEventListener('blur',cancelDrag);
window.addEventListener('scroll',()=>{if(!drag)clearHint()});
window.addEventListener('resize',()=>{cancelDrag();clearHint()});
document.addEventListener('pointerdown',()=>{if(!drag)clearHint()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){cancelDrag();clearHint()}
  if(drag||dialog.open||e.target.matches('input,textarea,select')||e.isComposing)return;
  const key=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){
    if(key==='z'||key==='y'){e.preventDefault();replay(key==='y'||e.shiftKey?'redo':'undo')}
    return;
  }
  const tile=e.target.closest('.tile');
  if(!tile)return;
  const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
  if(!delta)return;
  e.preventDefault();
  const p=piece(tile.dataset.id),step=e.shiftKey?10:1;
  choose(p.id);
  const r=tile.getBoundingClientRect();
  move(p,{shelfId:p.shelfId,x:p.x+delta[0]*step,y:p.y+delta[1]*step},{clientX:r.left+r.width/2,clientY:r.top});
});
build();

