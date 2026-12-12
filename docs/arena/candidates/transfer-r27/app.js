'use strict';
const KEY = 'ceramic-shelves-v1';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"]/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const pen = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12-12q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1 1-5ZM14 6l4 4M4 16l4 4"/></svg>';
const position = ({shelfId,x,y}) => ({shelfId,x,y});
const size = p => p.width+' × '+p.depth+' × '+p.height+' mm';
const positive = n => Number.isFinite(n) && n > 0;

function conflict(load, p, {shelfId,x,y}) {
  const s = load.shelves.find(s => s.id === shelfId);
  if (!s) return 'Choose a shelf.';
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 'Enter both X and Y in millimetres.';
  if (p.height > s.clearance)
    return p.id+' is '+p.height+' mm tall. '+s.name+' has '+s.clearance+' mm clearance.';
  if (x < 0 || y < 0 || x + p.width > s.width || y + p.depth > s.depth)
    return p.id+' extends outside '+s.name+'. Use X 0–'+(s.width-p.width)+' and Y 0–'+(s.depth-p.depth)+' mm.';
  const hit = load.pieces.find(q => q.id !== p.id && q.shelfId === shelfId &&
    x < q.x+q.width && x+p.width > q.x && y < q.y+q.depth && y+p.depth > q.y);
  if (hit) return p.id+' overlaps '+hit.id+' '+hit.name+'. Move to a free space.';
  return '';
}

function readLoad(text) {
  const load = JSON.parse(text);
  if (!Array.isArray(load?.shelves) || !Array.isArray(load.pieces) ||
      !load.shelves.every(s => s.id && positive(s.width) && positive(s.depth) && positive(s.clearance)) ||
      !load.pieces.every(p => p.id && positive(p.width) && positive(p.depth) && positive(p.height)))
    throw Error('Choose a ceramic load with shelf and piece measurements.');
  for (const items of [load.shelves,load.pieces]) {
    if (new Set(items.map(i => i.id)).size !== items.length) throw Error('Each ID must be unique.');
  }
  for (const p of load.pieces) {
    const reason = conflict(load,p,p);
    if (reason) throw Error(reason);
  }
  return load;
}
let state;
try {
  const raw = localStorage.getItem(KEY);
  state = raw ? readLoad(raw) : structuredClone(LOAD_INITIAL);
  if (raw) $('#notice').textContent = 'Saved';
} catch {
  state = structuredClone(LOAD_INITIAL);
  $('#file-error').textContent = 'Could not open the browser copy. Open a saved JSON load to continue.';
}
let selected = state.pieces[0]?.id;
let drag = null;
const drafts = new Map();
const current = () => state.pieces.find(p => p.id === selected);
const board = i => $$('.board')[i];
const indexOfShelf = id => state.shelves.findIndex(s => s.id === id);

function save(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return 'Browser save failed. Free storage space and try again.';
  }
  state = next;
  $('#notice').textContent = 'Saved';
  $('#file-error').textContent = '';
  return '';
}

function commit(p, after) {
  const before = 'note' in after ? {note:p.note} : position(p);
  if (Object.keys(after).every(k => after[k] === before[k])) return '';
  const change = {id:p.id,before,after};
  const pieces = state.pieces.map(q => q === p ? {...q,...after} : q);
  return save({...state, pieces, history:{undo:[...(state.history?.undo || []),change],redo:[]}});
}

function historyAction(mode) {
  const history = state.history;
  const change = history?.[mode]?.at(-1);
  if (!change) return;
  const target = mode === 'undo' ? 'redo' : 'undo';
  const fields = mode === 'undo' ? change.before : change.after;
  const pieces = state.pieces.map(p => p.id === change.id ? {...p,...fields} : p);
  const error = save({...state, pieces, history:{
    [mode]:history[mode].slice(0,-1), [target]:[...history[target], change]
  }});
  if (error) { $('#file-error').textContent = error; return; }
  selected = change.id;
  if ('x' in fields) drafts.delete(selected);
  render();
  const verb = mode === 'undo' ? 'Undid ' : 'Redid ';
  $('#notice').textContent = verb + selected + ('note' in fields ? ' note' : ' move');
  if ($('#'+mode).disabled) $('#'+target).focus({preventScroll:true});
}

function box(p, pos, s) {
  return 'left:'+100*pos.x/s.width+'%;top:'+100*pos.y/s.depth+'%;width:'+
    100*p.width/s.width+'%;height:'+100*p.depth/s.depth+'%';
}

function grid(s,i) {
  const step = 10 ** Math.floor(Math.log10(Math.max(s.width,s.depth)/3));
  const minor = step / 5;
  let scale = '<span class="top tick" style="left:0">0</span>';
  for (let n=step; n<=s.width; n+=step)
    scale += '<span class="top tick" style="left:'+n*100/s.width+'%">'+n+'</span>';
  for (let n=step; n<=s.depth; n+=step)
    scale += '<span class="side tick" style="top:'+n*100/s.depth+'%">'+n+'</span>';
  return scale+'<svg class="grid" aria-hidden="true" viewBox="0 0 '+s.width+' '+s.depth+'">'+
    '<defs><pattern id="minor'+i+'" patternUnits="userSpaceOnUse" width="'+minor+'" height="'+minor+'">'+
    '<path d="M0 '+minor+'V0H'+minor+'" fill="none" stroke="#e5e0d6" stroke-width="1.5"/></pattern>'+
    '<pattern id="major'+i+'" patternUnits="userSpaceOnUse" width="'+step+'" height="'+step+'">'+
    '<rect width="100%" height="100%" fill="url(#minor'+i+')"/>'+
    '<path d="M0 '+step+'V0H'+step+'" fill="none" stroke="#c7c3b7" stroke-width="2"/></pattern></defs>'+
    '<rect width="100%" height="100%" fill="url(#major'+i+')"/></svg>';
}

function shelf(s,i) {
  const pieces = state.pieces.map((p,k) => {
    if (p.shelfId !== s.id) return '';
    const label = p.id+' '+p.name+', '+s.name+', X '+p.x+', Y '+p.y+' mm';
    return '<button class="foot" data-index="'+k+'" data-piece="'+esc(p.id)+'" aria-label="'+esc(label)+
      '" style="'+box(p,p,s)+'" title="'+esc(label)+'">'+ceramic(p,'b'+k)+
      '<span class="code">'+esc(p.id)+'</span></button>';
  }).join('');
  return '<article class="shelf"><div class="shelf-title"><h2><span class="tag">'+esc(s.id)+'</span>'+
    esc(s.name)+'</h2><span class="limit"><svg viewBox="0 0 16 18" aria-hidden="true">'+
    '<path d="M1 1H15M1 17H15M8 4V14M5 7L8 4L11 7M5 11L8 14L11 11" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'+
    s.clearance+' mm clearance</span></div><p class="measure">'+s.width+' × '+s.depth+' mm</p>'+
    '<div class="frame"><div class="board" data-shelf="'+esc(s.id)+'" style="aspect-ratio:'+s.width+'/'+s.depth+'">'+
    grid(s,i)+pieces+'<div class="preview-layer" aria-hidden="true"></div>'+
    '<p class="error" role="alert"></p></div></div></article>';
}

function listItem(p,i) {
  return '<article class="piece"><button class="pick" data-index="'+i+'"><span class="art">'+ceramic(p,'p'+i)+'</span>'+
    '<span class="detail"><span class="code">'+esc(p.id)+'</span>'+esc(p.name)+
    '<span class="meta">'+esc(p.shelfId)+' · X '+p.x+' · Y '+p.y+' mm</span><span class="meta">'+size(p)+'</span>'+
    '<span class="note">'+esc(p.note)+'</span></span></button>'+
    '<button class="plain" data-note="'+esc(p.id)+'" data-index="'+i+'" aria-label="Note '+esc(p.id)+'" title="Edit note">'+pen+'</button></article>';
}

function render() {
  document.title = $('h1').textContent = state.title || 'Ceramic load';
  $('#shelves').innerHTML = state.shelves.map(shelf).join('');
  $('#pieces').innerHTML = state.pieces.map(listItem).join('');
  $('#shelf').innerHTML = state.shelves.map(s => '<option value="'+esc(s.id)+'" title="'+esc(s.name)+'">'+esc(s.id)+'</option>').join('');
  $('.inventory').hidden = $('.editor').hidden = !state.pieces.length;
  $('.empty').hidden = !!state.pieces.length;
  for (const mode of ['undo','redo']) {
    const button = $('#'+mode);
    const action = state.history?.[mode]?.at(-1);
    const verb = mode === 'undo' ? 'Undo' : 'Redo';
    button.disabled = !action;
    button.title = verb+(action ? ' '+action.id+('note' in action.after ? ' note' : ' move') : '');
    button.setAttribute('aria-label',button.title);
  }
  if (current()) select(current());
}

function clearFeedback() {
  $('#placement-error').textContent = '';
  $$('.board .error,.preview-layer').forEach(el => el.replaceChildren());
}

function select(p) {
  clearFeedback();
  selected = p.id;
  $$('.foot,.pick').forEach(el => {
    const active = state.pieces[el.dataset.index] === p;
    el.setAttribute('aria-pressed',String(active));
    if (el.classList.contains('pick')) el.parentNode.classList.toggle('active',active);
  });
  $('#selected').textContent = p.id+' '+p.name;
  $('#size').textContent = size(p);
  $('#portrait').innerHTML = ceramic(p,'selected');
  $('#edit-note').innerHTML = pen;
  $('#edit-note').setAttribute('aria-label','Edit note for '+p.name);
  $('#edit-note').title = 'Edit note for '+p.name;
  const data = drafts.get(p.id) || p;
  $('#shelf').value = data.shelfId;
  $('#x').value = data.x;
  $('#y').value = data.y;
  if (drafts.has(p.id)) $('#placement').oninput();
}

function showPosition(p,pos,reason,showOnShelf) {
  clearFeedback();
  const i = indexOfShelf(pos.shelfId);
  const s = state.shelves[i];
  if (reason && !showOnShelf) $('#placement-error').textContent = reason;
  if (!s || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
  const layer = board(i).querySelector('.preview-layer');
  layer.innerHTML = '<div class="preview'+(reason?' bad':'')+'" style="'+box(p,pos,s)+
    '"><span class="code">'+pos.x+', '+pos.y+'</span></div>';
  if (reason && showOnShelf) {
    const error = board(i).querySelector('.error');
    error.classList.toggle('above',pos.y+p.depth/2>s.depth/2);
    error.textContent = reason;
  }
}

function place(p,pos,onShelf=false) {
  const reason = conflict(state,p,pos) || commit(p,pos);
  if (reason) {showPosition(p,pos,reason,onShelf); return;}
  drafts.delete(p.id);
  render();
  if (onShelf) $('.foot[aria-pressed=true]').focus({preventScroll:true});
}

const formPosition = () => ({shelfId:$('#shelf').value,x:$('#x').valueAsNumber,y:$('#y').valueAsNumber});
$('#placement').oninput = () => {
  const p = current(), pos = formPosition();
  drafts.set(p.id,{...pos,x:$('#x').value,y:$('#y').value});
  showPosition(p,pos,conflict(state,p,pos),false);
};
$('#placement').onkeydown = e => {
  if (e.key === 'Escape') {
    drafts.delete(selected);
    select(current());
  }
};
$('#placement').onsubmit = e => {e.preventDefault();place(current(),formPosition());};
$('#undo').onclick = () => historyAction('undo');
$('#redo').onclick = () => historyAction('redo');
$('#shelves').onclick = e => {
  const b = e.target.closest('.foot');
  if (b && e.detail === 0) select(state.pieces[b.dataset.index]);
};
$('#shelves').onkeydown = e => {
  const b = e.target.closest('.foot');
  if (!b || !['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key)) return;
  e.preventDefault();
  const p = state.pieces[b.dataset.index];
  if (selected !== p.id) select(p);
  const offset = e.shiftKey ? 10 : 1;
  const pos = position(p);
  pos.x += ((e.key==='ArrowRight')-(e.key==='ArrowLeft')) * offset;
  pos.y += ((e.key==='ArrowDown')-(e.key==='ArrowUp')) * offset;
  place(p,pos,true);
};
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && drag) {cancelDrag(); return;}
  if (e.isComposing || $('#note').open || e.target.matches('input,textarea,select') || !(e.ctrlKey||e.metaKey)) return;
  const key = e.key.toLowerCase();
  if (key==='z'||key==='y') {
    e.preventDefault();
    historyAction(key==='y'||e.shiftKey?'redo':'undo');
  }
});

// Keep the original grab point even when the destination is drawn at a different scale.
$('#shelves').onpointerdown = e => {
  const b = e.target.closest('.foot');
  if (!b || !e.isPrimary || e.button !== 0 || drag) return;
  const p = state.pieces[b.dataset.index];
  const r = b.getBoundingClientRect();
  const x = e.clientX, y = e.clientY;
  b.setPointerCapture(e.pointerId);
  drag = {b,p,id:e.pointerId,startX:x,startY:y,x,y,dx:p.width*(x-r.left)/r.width,dy:p.depth*(y-r.top)/r.height};
  select(p);
  const shift = b.getBoundingClientRect().top-r.top;
  if (shift) window.scrollBy(0,shift);
};

function targetPosition() {
  const {x,y,p,dx,dy} = drag;
  let nearest, distance = Infinity;
  $$('.board').forEach((el,i) => {
    const r = el.getBoundingClientRect(), s = state.shelves[i];
    const d = Math.hypot(Math.max(0,r.left-x,x-r.right),Math.max(0,r.top-y,y-r.bottom));
    if (d < distance) {
      distance = d;
      nearest = {shelfId:s.id,x:Math.round((x-r.left)*s.width/r.width-dx),
        y:Math.round((y-r.top)*s.depth/r.height-dy)};
    }
  });
  return nearest;
}

function previewDrag() {
  const pos = targetPosition();
  showPosition(drag.p,pos,conflict(state,drag.p,pos),true);
}
function scrollWhileDragging() {
  if (!drag?.moving) return;
  const speed = drag.y < 38 ? -8 : drag.y > innerHeight-38 ? 8 : 0;
  if (!speed) return;
  const before = scrollY;
  window.scrollBy(0,speed);
  if (before !== scrollY) {
    previewDrag();
    drag.frame = requestAnimationFrame(scrollWhileDragging);
  }
}
function cancelDrag() {
  if (!drag) return;
  cancelAnimationFrame(drag.frame);
  drag.b.classList.remove('source');
  const {b,id} = drag;
  drag = null;
  if (b.hasPointerCapture(id)) b.releasePointerCapture(id);
  clearFeedback();
}
$('#shelves').onpointermove = e => {
  if (drag?.id !== e.pointerId) return;
  drag.x = e.clientX;
  drag.y = e.clientY;
  if (!drag.moving && Math.hypot(drag.x-drag.startX,drag.y-drag.startY)<4) return;
  drag.moving = true;
  drag.b.classList.add('source');
  previewDrag();
  cancelAnimationFrame(drag.frame);
  drag.frame = requestAnimationFrame(scrollWhileDragging);
};
$('#shelves').onpointerup = e => {
  if (drag?.id !== e.pointerId) return;
  const {p,moving} = drag;
  drag.x = e.clientX;
  drag.y = e.clientY;
  const pos = moving && targetPosition();
  cancelDrag();
  if (pos) place(p,pos,true);
};
$('#shelves').onpointercancel = $('#shelves').onlostpointercapture = e => {
  if (drag?.id === e.pointerId) cancelDrag();
};
window.addEventListener('blur',cancelDrag);

let editing, listNote;
function editNote(p) {
  editing = p.id;
  listNote = document.activeElement.hasAttribute('data-note');
  $('#note-title').textContent = p.id+' '+p.name;
  $('#note textarea').value = p.note ?? '';
  $('#note-error').textContent = '';
  $('#note').showModal();
}
$('#edit-note').onclick = () => editNote(current());
$('#pieces').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const p = state.pieces[b.dataset.index];
  if (b.hasAttribute('data-note')) return editNote(p);
  select(p);
  if (window.matchMedia('(max-width:1120px)').matches) {
    $('.editor').scrollIntoView({block:'start'});
    $('#shelf').focus({preventScroll:true});
  }
};
$('#note form').onsubmit = e => {
  if (e.submitter?.value !== 'save') return;
  const p = state.pieces.find(p => p.id===editing);
  const error = commit(p,{note:$('#note textarea').value});
  if (error) {
    e.preventDefault();
    $('#note-error').textContent = error;
    return;
  }
  e.preventDefault();
  $('#note').close();
  const index = state.pieces.findIndex(p => p.id === editing);
  render();
  const button = listNote ? $$('[data-note]')[index] : $('#edit-note');
  button.focus({preventScroll:true});
};
$('#download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  a.download = 'ceramic-load.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
};
$('#open').onclick = $('#open-empty').onclick = () => $('#import').click();
$('#import').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    const next = readLoad(await file.text());
    const error = save(next);
    if (error) throw Error(error);
    drafts.clear();
    selected = next.pieces[0]?.id;
    render();
  } catch(error) {
    $('#file-error').textContent = error instanceof SyntaxError ? 'Cannot open this file. Choose a valid JSON load.' : error.message;
  }
};
render();
