'use strict';
const KEY = 'ceramic-shelves-v1';
const $ = selector => document.querySelector(selector);
const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);
const number = value => typeof value === 'number' && Number.isFinite(value);
const positionOf = ({shelfId,x,y}) => ({shelfId,x,y});
const pieceById = id => state.pieces.find(p => p.id === id);
const shelfById = id => state.shelves.find(s => s.id === id);

// A footprint is the entire rectangle. Shared edges have zero overlap.
function placementError(load, piece, to) {
  const shelf = load.shelves.find(s => s.id === to.shelfId);
  if (!shelf) return 'Choose a shelf.';
  if (!number(to.x) || !number(to.y)) return 'Enter both X and Y in millimetres.';
  if (piece.height > shelf.clearance)
    return piece.name+' is '+piece.height+' mm tall. '+shelf.name+' has '+shelf.clearance+' mm clearance.';
  const maxX = shelf.width-piece.width, maxY = shelf.depth-piece.depth;
  if (maxX < 0 || maxY < 0) return piece.name+' is too large for '+shelf.name+'.';
  if (to.x < 0 || to.y < 0 || to.x > maxX || to.y > maxY)
    return 'Outside '+shelf.name+'. Use X 0–'+maxX+' and Y 0–'+maxY+' mm.';
  const hit = load.pieces.find(p => p.id !== piece.id && p.shelfId === to.shelfId &&
    to.x < p.x+p.width && to.x+piece.width > p.x &&
    to.y < p.y+p.depth && to.y+piece.depth > p.y);
  return hit ? 'Overlaps '+hit.id+' · '+hit.name+'. Move to free space.' : '';
}
function loadData(data) {
  if (!Array.isArray(data?.shelves) || !Array.isArray(data?.pieces)) throw Error('Choose a ceramic load JSON file.');
  const records = [...data.shelves,...data.pieces];
  if (records.some(r => !r || typeof r.id !== 'string' || !r.id || typeof r.name !== 'string' ||
    !number(r.width) || !number(r.depth) || r.width <= 0 || r.depth <= 0) ||
    data.shelves.some(s => !number(s.clearance) || s.clearance < 0) ||
    data.pieces.some(p => !number(p.height) || p.height < 0) ||
    [data.shelves,data.pieces].some(list => new Set(list.map(r => r.id)).size !== list.length))
    throw Error('Check the IDs and dimensions in this load.');
  for (const p of data.pieces) {
    const error = placementError(data,p,p);
    if (error) throw Error(p.id+' · '+error);
  }
  data.history ??= {undo:[],redo:[]};
  if (!Array.isArray(data.history.undo) || !Array.isArray(data.history.redo))
    throw Error('This load has an unreadable history.');
  return data;
}

let state, selected, editing, drag, saved = false;
try {
  const previous = localStorage.getItem(KEY);
  state = loadData(previous ? JSON.parse(previous) : structuredClone(LOAD_INITIAL));
  saved = !!previous;
} catch (error) {
  state = loadData(structuredClone(LOAD_INITIAL));
  $('#notice').textContent = 'Could not open the browser copy. '+error.message;
}
selected = state.pieces[0]?.id;
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saved = true;
  } catch {
    saved = false;
    $('#notice').textContent = 'Browser storage is full or blocked. Export the load to keep these changes.';
  }
  saveStatus();
}
function saveStatus() {
  $('#save-state').innerHTML = saved ? '<svg><use href="#i-check"/></svg>Saved' : '';
  $('#save-state').title = saved ? 'Saved in this browser' : '';
}
function feedback(text='',error=false,nearPiece=false) {
  $('#feedback').classList.toggle('announced',nearPiece);
  $('#feedback').textContent = text;
  $('#feedback').classList.toggle('error',error);
}
function clearReadouts() {
  document.querySelectorAll('.readout,.drag-layer').forEach(el => el.remove());
}
function selectPiece(id) {
  selected = id;
  const p = pieceById(id);
  if (!p) return;
  clearReadouts();
  feedback();
  for (const el of document.querySelectorAll('[data-piece]'))
    el.classList.toggle('active',el.dataset.piece === id);
  for (const el of document.querySelectorAll('.foot'))
    el.setAttribute('aria-pressed',String(el.dataset.piece === id));
  $('#selected').value = id;
  $('#shelf').value = p.shelfId;
  $('#x').value = p.x;
  $('#y').value = p.y;
  $('#dimensions').textContent = p.width+' × '+p.depth+' mm · '+p.height+' mm tall';
}
function record(p, after) {
  const before = 'note' in after ? {note:p.note ?? ''} : positionOf(p);
  if (Object.keys(after).every(k => before[k] === after[k])) return;
  state.history.undo.push({id:p.id,before,after});
  state.history.redo.length = 0;
  Object.assign(p,after);
  selected = p.id;
  save();
  render();
}
function replay(reverse) {
  const from = reverse ? state.history.undo : state.history.redo;
  const to = reverse ? state.history.redo : state.history.undo;
  if (!from.length || drag) return;
  const change = from.at(-1);
  const p = pieceById(change?.id);
  const patch = reverse ? change?.before : change?.after;
  if (!p || !patch || (typeof patch.note !== 'string' && placementError(state,p,patch))) {
    $('#notice').textContent = 'This history entry is invalid. The load is unchanged.';
    return;
  }
  Object.assign(p,typeof patch.note === 'string' ? {note:patch.note} : positionOf(patch));
  to.push(from.pop());
  selected = p.id;
  save();
  render();
  feedback((reverse ? 'Undid ' : 'Redid ')+(typeof patch.note === 'string' ? 'note edit' : 'move')+' · '+p.id);
}
$('#undo').onclick = () => replay(true);
$('#redo').onclick = () => replay(false);

const colors = [
  ['#8e4129','#f3cfb7'],['#395977','#ccdeec'],
  ['#276052','#c7e0d4'],['#775419','#f6dfa8']
];
function palette(p) {
  const [tone,tint] = colors[(Number(p.id.match(/\d+$/)?.[0] || state.pieces.indexOf(p)+1)-1+colors.length)%colors.length];
  return '--tone:'+tone+';--tint:'+tint;
}
function ceramic(p) {
  // Top views of the four ware types. All decoration stays inside its footprint.
  const ring = (r,extra='') => '<circle cx="50" cy="50" r="'+r+'" '+extra+'/>';
  const around = (n,path) => Array.from({length:n},(_,i) =>
    '<path transform="rotate('+(360*i/n)+' 50 50)" d="'+path+'"/>').join('');
  const body = 'fill="#fffdf5" fill-opacity=".52"';
  let art;
  if (/plate/i.test(p.name)) {
    art = ring(45,body)+ring(42.5)+ring(32)+ring(30)+ring(27,'opacity=".38"')+
      '<g stroke-width=".95" stroke-linecap="round" opacity=".82">'+
      around(36,'M49 15Q47 12 50 9Q53 12 49 15M49 15L47 16')+'</g>';
  } else if (/vase/i.test(p.name)) {
    art = ring(44,body)+ring(40)+ring(34,'opacity=".65"')+ring(29,'opacity=".5"')+
      ring(22)+ring(16,'fill="currentColor" fill-opacity=".5"')+ring(12,'fill="currentColor" fill-opacity=".75"');
  } else if (/cup|mug/i.test(p.name)) {
    art = '<path d="M64 33Q96 27 96 50Q96 74 64 67L65 59Q88 66 88 50Q88 35 65 41Z" '+body+'/>'+
      '<g transform="translate(-9 0)">'+ring(36,body)+ring(32)+ring(25,'opacity=".45"')+ring(20,'opacity=".6"')+'</g>';
  } else {
    art = ring(45,body)+ring(41)+ring(24)+ring(20,'opacity=".65"')+
      '<g stroke-width="1" opacity=".55">'+around(32,'M50 10Q54 16 51 24')+'</g>';
  }
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+art+'</svg>';
}
function pointStyle(p,shelf) {
  return 'left:'+p.x/shelf.width*100+'%;top:'+p.y/shelf.depth*100+'%;width:'+p.width/shelf.width*100+'%;height:'+p.depth/shelf.depth*100+'%';
}
function footprint(p,shelf) {
  const label = p.id+' · '+p.name+', '+shelf.name+', X '+p.x+', Y '+p.y+' mm';
  return '<button class="foot" data-piece="'+esc(p.id)+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" style="'+
    palette(p)+';'+pointStyle(p,shelf)+'">'+ceramic(p)+'<span class="id-label">'+esc(p.id)+'</span></button>';
}
function ticks(length,axis) {
  const step = Math.ceil(length/7/10)*10;
  let html = '';
  for (let value=0;value<length-step*.56;value+=step)
    html += '<span class="tick '+(axis==='left'?'col':'row')+'" style="'+axis+':'+value/length*100+'%">'+value+'</span>';
  return html+'<span class="tick '+(axis==='left'?'col':'row')+'" style="'+axis+':100%">'+length+'</span>';
}
function drawShelf(s,i) {
  const contents = state.pieces.filter(p => p.shelfId === s.id);
  return `<article class="shelf panel">
    <div class="shelf-title"><h2>${esc(s.name)}</h2><b>${esc(s.id)}</b></div>
    <div class="shelf-info"><span>${s.width} × ${s.depth} mm</span><span><svg><use href="#i-height"/></svg>${s.clearance} mm clearance</span></div>
    <div class="board" data-shelf="${esc(s.id)}" role="group" aria-label="${esc(s.name)} layout" style="aspect-ratio:${s.width}/${s.depth}">
      <div class="surface">
        <svg viewBox="0 0 ${s.width} ${s.depth}" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id="minor${i}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0h20" fill="none" stroke="#dde1d9" stroke-width="1.3"/></pattern>
            <pattern id="grid${i}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="url(#minor${i})"/><path d="M0 60V0h60" fill="none" stroke="#c4ccc0" stroke-width="1.6"/></pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid${i})"/>
        </svg>
      </div>
      <div aria-hidden="true">${ticks(s.width,'left')}${ticks(s.depth,'top')}</div>
      ${contents.length ? contents.map(p => footprint(p,s)).join('') : '<div class="empty-board"><span>Empty shelf</span></div>'}
    </div>
  </article>`;
}
function row(p) {
  const shelf = shelfById(p.shelfId);
  return `<article class="piece" data-piece="${esc(p.id)}">
    <button class="name" style="${palette(p)}" title="Set position"><b>${esc(p.id)}</b> ${esc(p.name)}</button>
    <span class="size">${p.width} × ${p.depth} × ${p.height} mm</span>
    <span>${esc(shelf.name)}</span>
    <span class="origin">X ${p.x} · Y ${p.y}</span>
    <p class="note-copy">${esc(p.note)}</p>
    <button class="edit" data-note="${esc(p.id)}" aria-label="Note ${esc(p.id)}" title="Edit note"><svg><use href="#i-pencil"/></svg></button>
  </article>`;
}
function render() {
  const focus = document.activeElement.closest('.foot')?.dataset.piece;
  document.title = $('h1').textContent = state.title || 'Ceramic load';
  $('#shelves').innerHTML = state.shelves.map(drawShelf).join('') || '<p class="empty">No shelves in this load.</p>';
  $('#position').hidden = !state.pieces.length;
  $('#selected').innerHTML = state.pieces.map(p => '<option value="'+esc(p.id)+'">'+esc(p.id)+' · '+esc(p.name)+'</option>').join('');
  $('#shelf').innerHTML = state.shelves.map(s => '<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>').join('');
  $('#count').textContent = state.pieces.length;
  $('#pieces').innerHTML = state.pieces.length ?
    '<div class="columns"><span>Piece</span><span>W × D × H</span><span>Shelf</span><span>Top left (mm)</span><span>Note</span></div>'+state.pieces.map(row).join('') :
    '<p class="empty">No pieces in this load. Open a JSON load to arrange pieces.</p>';
  $('#undo').disabled = !state.history.undo.length;
  $('#redo').disabled = !state.history.redo.length;
  selectPiece(selected);
  saveStatus();
  if (focus) [...document.querySelectorAll('.foot')].find(el => el.dataset.piece === focus)?.focus({preventScroll:true});
}

function annotate(board,text,error,x,y) {
  const tag = document.createElement('div');
  tag.className = 'readout'+(error?' invalid':'');
  tag.textContent = text;
  board.append(tag);
  const width = tag.offsetWidth, height = tag.offsetHeight;
  tag.style.left = Math.max(0,Math.min(x-width/2,board.clientWidth-width))+'px';
  const above = y-height-24;
  tag.style.top = Math.max(0,Math.min(above>=0 ? above:y+24,board.clientHeight-height))+'px';
}
function place(p,to,target) {
  const message = placementError(state,p,to);
  clearReadouts();
  if (message) {
    feedback(message,true,!!target);
    if (target) annotate(target.board,message,true,target.x,target.y);
    return;
  }
  record(p,to);
  feedback(p.id+' · '+shelfById(to.shelfId).name+' · X '+to.x+', Y '+to.y+' mm',false,!!target);
}
$('#selected').onchange = e => selectPiece(e.target.value);
$('#position').oninput = () => {clearReadouts();feedback()};
$('#position').onsubmit = event => {
  event.preventDefault();
  place(pieceById(selected),{shelfId:$('#shelf').value,x:$('#x').valueAsNumber,y:$('#y').valueAsNumber});
};
$('#shelves').onclick = event => {
  const button = event.target.closest('.foot');
  // Keyboard activation has no preceding pointerdown.
  if (button && event.detail === 0) selectPiece(button.dataset.piece);
};
$('#shelves').onkeydown = event => {
  const button = event.target.closest('.foot');
  const delta = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  if (!button || !delta || drag) return;
  event.preventDefault();
  selectPiece(button.dataset.piece);
  const p = pieceById(selected), step = event.shiftKey ? 10 : 1;
  const board = button.closest('.board');
  place(p,{shelfId:p.shelfId,x:p.x+delta[0]*step,y:p.y+delta[1]*step},
    {board,x:button.offsetLeft+button.offsetWidth/2,y:button.offsetTop+button.offsetHeight/2});
};

function dropTarget() {
  let best = Infinity, target;
  for (const board of document.querySelectorAll('.board')) {
    const r = board.getBoundingClientRect();
    const x = drag.x-r.left, y = drag.y-r.top;
    const distance = Math.hypot(Math.max(0,-x,x-r.width),Math.max(0,-y,y-r.height));
    if (distance >= best) continue;
    best = distance;
    const s = shelfById(board.dataset.shelf);
    target = {board,x,y,shelf:s,to:{
      shelfId:s.id,x:Math.round(x*s.width/r.width-drag.grabX),y:Math.round(y*s.depth/r.height-drag.grabY)
    }};
  }
  return target;
}
function preview() {
  clearReadouts();
  const {board,x,y,shelf,to} = dropTarget();
  const p = drag.piece;
  const error = placementError(state,p,to);
  const layer = document.createElement('div');
  layer.className = 'drag-layer';
  layer.setAttribute('aria-hidden','true');
  const ghost = document.createElement('div');
  ghost.className = 'foot ghost'+(error?' invalid':'');
  ghost.style.cssText = palette(p)+';'+pointStyle({...p,...to},shelf);
  ghost.innerHTML = drag.button.innerHTML;
  layer.append(ghost);
  board.append(layer);
  annotate(board,error || 'X '+to.x+' · Y '+to.y+' mm',!!error,x,y);
}
function scrollWhileDragging() {
  if (!drag?.active) return;
  const edge = 58;
  const speed = drag.y < edge ? -12 : drag.y > innerHeight-edge ? 12 : 0;
  if (speed) {
    const before = scrollY;
    window.scrollBy(0,speed);
    if (before !== scrollY) preview();
  }
  drag.frame = requestAnimationFrame(scrollWhileDragging);
}
$('#shelves').onpointerdown = event => {
  const button = event.target.closest('.foot');
  if (!button || drag || !event.isPrimary || event.button !== 0) return;
  selectPiece(button.dataset.piece);
  const piece = pieceById(selected);
  const r = button.getBoundingClientRect();
  drag = {button,piece,id:event.pointerId,startX:event.clientX,startY:event.clientY,
    grabX:(event.clientX-r.left)/r.width*piece.width,grabY:(event.clientY-r.top)/r.height*piece.depth};
  button.setPointerCapture(drag.id);
};
$('#shelves').onpointermove = event => {
  if (!drag || drag.id !== event.pointerId) return;
  drag.x = event.clientX;
  drag.y = event.clientY;
  if (!drag.active) {
    if (Math.hypot(drag.x-drag.startX,drag.y-drag.startY)<3) return;
    drag.active = true;
    drag.button.classList.add('moving');
    drag.frame = requestAnimationFrame(scrollWhileDragging);
  }
  preview();
};
function endDrag(event,commit) {
  if (!drag || (event?.pointerId != null && event.pointerId !== drag.id)) return;
  let target;
  if (commit && drag.active) {
    drag.x = event.clientX;
    drag.y = event.clientY;
    target = dropTarget();
  }
  const {piece,button,frame} = drag;
  drag = null;
  cancelAnimationFrame(frame);
  button.classList.remove('moving');
  clearReadouts();
  if (target) place(piece,target.to,target);
}
$('#shelves').onpointerup = event => endDrag(event,true);
$('#shelves').onpointercancel = $('#shelves').onlostpointercapture = event => endDrag(event,false);
window.addEventListener('blur',() => endDrag(null,false));
document.addEventListener('keydown',event => {
  if (event.key === 'Escape') {
    endDrag(null,false);
    clearReadouts();
    feedback();
  }
  if ($('#note').open || event.target.matches('input,textarea,select') || !(event.ctrlKey || event.metaKey)) return;
  const key = event.key.toLowerCase();
  if (key==='z' || key==='y') {
    event.preventDefault();
    replay(key==='z' && !event.shiftKey);
  }
});

$('#pieces').onclick = event => {
  const row = event.target.closest('.piece');
  if (!row) return;
  selectPiece(row.dataset.piece);
  if (event.target.closest('[data-note]')) {
    editing = pieceById(selected);
    $('#note-title').textContent = editing.name;
    $('#note textarea').value = editing.note ?? '';
    $('#note').showModal();
  } else {
    $('#position').scrollIntoView({block:'nearest'});
    $('#x').focus({preventScroll:true});
    $('#x').select();
  }
};
$('#note form').onsubmit = event => {
  if (event.submitter?.value === 'save') {
    record(editing,{note:$('#note textarea').value});
    feedback('Note saved · '+editing.id);
  }
};
$('#note').onclose = () => {
  [...document.querySelectorAll('[data-note]')].find(el => el.dataset.note === editing.id)?.focus({preventScroll:true});
};
$('#download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  a.download = 'ceramic-load.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
};
$('#open').onclick = () => $('#import').click();
$('#import').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = loadData(JSON.parse(await file.text()));
    endDrag(null,false);
    state = data;
    selected = state.pieces[0]?.id;
    $('#notice').textContent = '';
    save();
    render();
  } catch (error) {
    $('#notice').textContent = error instanceof SyntaxError ? 'Could not open this file. Choose a JSON load.' : error.message;
  } finally { event.target.value = ''; }
};
render();
