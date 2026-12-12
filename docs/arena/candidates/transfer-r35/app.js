'use strict';
const KEY = 'ceramic-shelves-v1';
const $ = s => document.querySelector(s);
function el(tag,cls,text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  if (tag === 'button') n.type = 'button';
  return n;
}
const sizeOf = p => [p.width,p.depth,p.height].join(' × ')+' mm';
const position = p => ({shelfId:p.shelfId,x:p.x,y:p.y});
const piece = id => state.pieces.find(p => p.id === id);
const shelf = id => state.shelves.find(s => s.id === id);
const boards = new Map(), drafts = new Map();
const editor = $('#editor'), pick = $('#pick'), destination = $('#destination');
const note = $('#note'), textarea = $('textarea');
const xField = $('#x'), yField = $('#y');
const hint = 'Drag a piece or set its top-left corner in mm.';
let state = structuredClone(LOAD_INITIAL), active, editing, gesture;

function placementError(load,p,loc) {
  const s = load.shelves.find(s => s.id === loc.shelfId);
  if (!s) return 'Choose a shelf.';
  const {x,y} = loc;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 'Enter numbers for both X and Y.';
  if (p.height > s.clearance) return p.id+' is '+p.height+' mm tall. '+s.name+' has '+s.clearance+' mm clearance.';
  const maxX = s.width-p.width, maxY = s.depth-p.depth;
  if (maxX < 0 || maxY < 0) return p.id+' is too large for '+s.name+'.';
  if (x < 0 || y < 0 || x > maxX || y > maxY)
    return 'Outside '+s.name+'. Use X 0–'+maxX+', Y 0–'+maxY+' mm.';
  const conflict = load.pieces.find(q => q.id !== p.id && q.shelfId === s.id &&
    x < q.x+q.width && x+p.width > q.x && y < q.y+q.depth && y+p.depth > q.y);
  return conflict ? 'Overlaps '+conflict.id+' ('+conflict.name+') on '+s.name+'.' : '';
}

function openData(data) {
  const valid = rows => Array.isArray(rows) && rows.every(r => r &&
      typeof r.id === 'string' && r.id && typeof r.name === 'string' &&
      r.width > 0 && r.depth > 0 && [r.width,r.depth].every(Number.isFinite))
    && new Set(rows.map(r => r.id)).size === rows.length;
  if (!data || !valid(data.shelves) || !valid(data.pieces)
     || !data.shelves.every(s => Number.isFinite(s.clearance) && s.clearance >= 0)
     || !data.pieces.every(p => Number.isFinite(p.height) && p.height > 0 && typeof p.note === 'string'))
    throw Error('Choose a ceramic load with shelves and pieces.');
  for (const p of data.pieces) {
    const problem = placementError(data,p,p);
    if (problem) throw Error(p.id+' · '+problem);
  }
  if (data.history && !['undo','redo'].every(k => Array.isArray(data.history[k]) &&
      data.history[k].every(a => a && a.before && a.after && data.pieces.some(p => p.id === a.id))))
    throw Error('This load has an unreadable edit history.');
  return data;
}

function say(node,text,error=false) {
  node.textContent = text;
  node.classList.toggle('error',error);
}
const statusText = (text,bad=false) => say($('#notice'),text,bad);
const fileError = msg => say($('#file-status'),msg,true);
function store(next,failure) {
  try { localStorage.setItem(KEY,JSON.stringify(next)); }
  catch {
    failure('Browser save failed. Free storage and try again.');
    return false;
  }
  state = next;
  return true;
}

// Each history entry only touches the edited fields.
function recordChange(p,data,failure) {
  const before = 'note' in data ? {note:p.note} : position(p);
  if (Object.keys(before).every(key => before[key] === data[key])) return true;
  const next = structuredClone(state);
  Object.assign(next.pieces.find(q => q.id === p.id),data);
  next.history ??= {undo:[],redo:[]};
  next.history.undo.push({id:p.id,before,after:data});
  next.history.redo = [];
  return store(next,failure);
}
const historyLabel = op => op.id + ('note' in op.before ? ' note' : ' move');
function updateToolbar() {
  for (const key of ['undo','redo']) {
    const b = $('#'+key), target = state.history?.[key].at(-1);
    const label = key === 'undo' ? 'Undo' : 'Redo';
    b.disabled = !target;
    b.title = target ? label+' '+historyLabel(target) : label;
    b.setAttribute('aria-label',b.title);
  }
}
function step(key) {
  if (gesture || !state.history?.[key].length) return;
  const next = structuredClone(state), op = next.history[key].pop();
  const reverse = key === 'undo', other = reverse ? 'redo' : 'undo';
  const values = reverse ? op.before : op.after;
  const p = next.pieces.find(q => q.id === op.id);
  if (typeof values.note === 'string') p.note = values.note;
  else {
    const reason = placementError(next,p,values);
    if (reason) return fileError(reason);
    Object.assign(p,position(values));
  }
  next.history[other].push(op);
  if (!store(next,fileError)) return;
  drafts.delete(p.id);
  active = p.id;
  render((reverse ? 'Undid ' : 'Redid ')+historyLabel(op)+' · Saved locally');
  if ($('#'+key).disabled) $('#'+other).focus({preventScroll:true});
}
$('#undo').onclick = () => step('undo');
$('#redo').onclick = () => step('redo');
document.addEventListener('keydown',e => {
  if (e.isComposing || note.open || e.target.matches('input,textarea,select')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    step(e.shiftKey ? 'redo' : 'undo');
  }
});

function footprint(node,p,loc,s) {
  node.style.left = loc.x/s.width*100+'%';
  node.style.top = loc.y/s.depth*100+'%';
  node.style.width = p.width/s.width*100+'%';
  node.style.height = p.depth/s.depth*100+'%';
}
function tile(p,s) {
  const kind = p.name.toLowerCase().match(/bowl|cup|plate|vase/)?.[0] || '';
  const item = el('button','tile '+kind);
  item.dataset.piece = p.id;
  item.setAttribute('aria-label',p.id+' '+p.name+' on '+s.name+', X '+p.x+', Y '+p.y+' mm');
  item.append(el('i'),el('b','',p.id));
  footprint(item,p,p,s);
  item.onpointerdown = e => begin(e,p);
  item.onclick = e => {
    if (e.detail === 0) { select(p.id); destination.focus(); }
  };
  item.onkeydown = e => {
    const dir = {ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!dir || gesture) return;
    e.preventDefault();
    if (p.id !== active) select(p.id);
    const n = e.shiftKey ? 10 : 1;
    move(p,{shelfId:p.shelfId,x:p.x+dir[0]*n,y:p.y+dir[1]*n},true);
    [...document.querySelectorAll('.tile')].find(b => b.dataset.piece === p.id).focus({preventScroll:true});
  };
  return item;
}
function drawShelf(s) {
  const a = el('article','shelf'), title = el('h2','',s.name);
  title.append(el('small','',s.clearance+' mm clearance'));
  const board = el('div','board');
  const contents = state.pieces.filter(p => p.shelfId === s.id);
  board.setAttribute('role','group');
  board.setAttribute('aria-label',s.name+' layout');
  board.style.aspectRatio = s.width+' / '+s.depth;
  board.style.backgroundSize = (2000/s.width)+'% '+(2000/s.depth)+'%';
  board.style.backgroundPosition = 'center';
  board.dataset.shelf = s.id;
  boards.set(s.id,board);
  for (const p of contents) board.append(tile(p,s));
  if (!contents.length) board.append(el('span','empty','Empty shelf'));
  a.append(title,el('p','',s.id+' · '+s.width+' × '+s.depth+' mm'),board);
  return a;
}
function drawPiece(p) {
  const a = el('article','piece'), summary = el('button','summary');
  summary.dataset.piece = p.id;
  summary.append(el('b','',p.id),el('span','',p.name));
  summary.onclick = () => {
    select(p.id);
    destination.focus();
    editor.scrollIntoView({block:'start'});
  };
  const edit = el('button','','Note '+p.id);
  edit.dataset.note = p.id;
  edit.onclick = () => editNote(p.id,edit);
  const meta = sizeOf(p)+' · '+p.shelfId+' at '+p.x+', '+p.y;
  a.append(summary,el('small','',meta),el('p','',p.note),edit);
  return a;
}

function clearPreview() {
  document.querySelectorAll('.preview,.shelf-status').forEach(n => n.remove());
}
function select(id,message=hint) {
  active = id;
  pick.value = id;
  const p = piece(id);
  clearPreview();
  document.querySelectorAll('[data-piece]').forEach(b =>
    b.setAttribute('aria-pressed',b.dataset.piece === active ? 'true' : 'false'));
  const loc = drafts.get(id) || p;
  destination.value = loc.shelfId;
  xField.value = loc.x;
  yField.value = loc.y;
  $('#memo').textContent = p.note;
  $('#size').textContent = sizeOf(p);
  if (drafts.has(id)) previewDraft();
  else statusText(message);
}
function render(message) {
  $('h1').textContent = document.title = state.title || 'Ceramic load';
  $('#load-note').textContent = state.notes || '';
  say($('#file-status'),'');
  boards.clear();
  $('#shelves').replaceChildren(...state.shelves.map(drawShelf));
  $('#pieces').replaceChildren(...state.pieces.map(drawPiece));
  $('#count').textContent = 'Pieces · '+state.pieces.length;
  updateToolbar();
  editor.hidden = !state.pieces.length;
  if (!state.pieces.length) {
    $('#pieces').append(el('p','empty-load','No pieces in this load. Open a load to arrange pieces.'));
    return;
  }
  pick.replaceChildren(...state.pieces.map(p => new Option(p.id+' '+p.name,p.id)));
  destination.replaceChildren(...state.shelves.map(s => new Option(s.name,s.id)));
  select(piece(active)?.id || state.pieces[0].id,message);
}

function attempted(p,loc,message,invalid,draw=true) {
  clearPreview();
  const target = shelf(loc.shelfId);
  if (!target) return;
  const board = boards.get(target.id);
  if (draw) {
    const box = el('div','preview'+(invalid ? ' invalid' : ''));
    footprint(box,p,loc,target);
    board.append(box);
  }
  if (message) {
    const feedback = el('div','shelf-status'+(invalid ? ' invalid' : ''),message);
    feedback.classList.toggle('top',loc.y+p.depth/2 > target.depth/2);
    if (draw) board.append(feedback);
    else { feedback.classList.add('after'); board.after(feedback); }
  }
}
function move(p,loc,direct) {
  const reject = msg => {
    if (direct) { drafts.delete(p.id); select(p.id); }
    statusText(msg,true);
    attempted(p,loc,msg,true,false);
    return false;
  };
  const problem = placementError(state,p,loc);
  if (problem) return reject(problem);
  if (!recordChange(p,loc,reject)) return false;
  drafts.delete(p.id);
  active = p.id;
  render(p.id+' · '+shelf(loc.shelfId).name+' at '+loc.x+', '+loc.y+' mm · Saved locally');
  return true;
}
function fields() {
  return {shelfId:destination.value,x:xField.valueAsNumber,y:yField.valueAsNumber};
}
function previewDraft() {
  const p = piece(active), loc = fields();
  const problem = placementError(state,p,loc);
  drafts.set(p.id,{shelfId:destination.value,x:xField.value,y:yField.value});
  clearPreview();
  if (Number.isFinite(loc.x) && Number.isFinite(loc.y)) attempted(p,loc,'',!!problem);
  statusText(problem || 'Preview · Move to save this position.',!!problem);
}
pick.onchange = () => select(pick.value);
for (const field of [destination,xField,yField]) {
  field.oninput = previewDraft;
  field.onkeydown = e => {
    if (e.key === 'Escape') { drafts.delete(active); select(active); }
  };
}
editor.onsubmit = e => {
  e.preventDefault();
  move(piece(active),fields(),false);
};

// Preserve the grabbed point within the footprint, including between different scales.
function begin(e,p) {
  if (gesture || !e.isPrimary || e.button !== 0) return;
  const handle = e.currentTarget, box = handle.getBoundingClientRect();
  gesture = {p,handle,id:e.pointerId,startX:e.clientX,startY:e.clientY,
    dx:(e.clientX-box.left)*p.width/box.width,dy:(e.clientY-box.top)*p.depth/box.height};
  handle.setPointerCapture(e.pointerId);
}
function locate(g) {
  for (const s of state.shelves) {
    const box = boards.get(s.id).getBoundingClientRect();
    if (g.x >= box.left && g.x <= box.right && g.y >= box.top && g.y <= box.bottom)
      return {shelfId:s.id,x:Math.round((g.x-box.left)*s.width/box.width-g.dx),
        y:Math.round((g.y-box.top)*s.depth/box.height-g.dy)};
  }
}
function showDrag(g) {
  const loc = locate(g);
  if (!loc) return attempted(g.p,g.p,'Release inside a shelf.',true,false);
  const reason = placementError(state,g.p,loc);
  attempted(g.p,loc,reason || g.p.id+' · X '+loc.x+' · Y '+loc.y+' mm',!!reason);
}
function autoScroll() {
  const g = gesture;
  if (!g?.dragging) return;
  const delta = g.y < 30 ? -7 : g.y > innerHeight-30 ? 7 : 0;
  if (delta) { window.scrollBy(0,delta); showDrag(g); }
  g.frame = requestAnimationFrame(autoScroll);
}
document.addEventListener('pointermove',e => {
  const g = gesture;
  if (!g || e.pointerId !== g.id) return;
  g.x = e.clientX;
  g.y = e.clientY;
  if (!g.dragging) {
    if (Math.hypot(g.x-g.startX,g.y-g.startY) < (e.pointerType === 'touch' ? 3 : 0.5)) return;
    g.dragging = true;
    g.handle.classList.add('dragging');
    g.frame = requestAnimationFrame(autoScroll);
  }
  showDrag(g);
});
function finish(e,cancel) {
  const g = gesture;
  if (!g || e.pointerId !== g.id) return;
  gesture = null;
  cancelAnimationFrame(g.frame);
  g.handle.classList.remove('dragging');
  if (cancel) { select(active); return; }
  if (!g.dragging) { select(g.p.id); return; }
  const loc = locate({...g,x:e.clientX,y:e.clientY});
  if (!loc) {
    select(g.p.id);
    statusText('Release inside a shelf.',true);
    attempted(g.p,g.p,'Release inside a shelf.',true,false);
    return;
  }
  move(g.p,loc,true);
}
document.addEventListener('pointerup',e => finish(e,false));
document.addEventListener('pointercancel',e => finish(e,true));
document.addEventListener('lostpointercapture',e => finish(e,true));
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && gesture) finish({pointerId:gesture.id},true);
});

function editNote(id,trigger) {
  const p = piece(id);
  editing = {id,fromList:!!trigger.dataset.note};
  $('#note-title').textContent = id+' · '+p.name;
  $('#note-error').textContent = '';
  textarea.value = p.note;
  note.showModal();
}
$('#edit').onclick = e => editNote(active,e.currentTarget);
$('#cancel').onclick = () => note.close();
$('#note form').onsubmit = e => {
  e.preventDefault();
  const {id,fromList} = editing;
  const p = piece(id);
  if (!recordChange(p,{note:textarea.value},msg => say($('#note-error'),msg,true))) return;
  note.close();
  active = id;
  render(id+' note · Saved locally');
  const item = [...document.querySelectorAll('[data-note]')].find(b => b.dataset.note === id);
  (fromList ? item : $('#edit')).focus({preventScroll:true});
};

$('#open').onclick = () => $('#import').click();
$('#import').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    const next = openData(JSON.parse(await file.text()));
    if (!store(next,fileError)) return;
    drafts.clear();
    active = null;
    render('Opened load · Saved locally');
  } catch (error) {
    fileError('Load unchanged. '+(error instanceof SyntaxError ? 'Choose a valid JSON file.' : error.message));
  }
};
$('#download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  a.download = 'ceramic-load.json';
  a.click();
  if (drafts.size) say($('#file-status'),'Exported saved positions. Use Move to commit a preview.');
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
};

try {
  const stored = localStorage.getItem(KEY);
  if (stored) state = openData(JSON.parse(stored));
  render(stored ? 'Saved locally · Drag or move by top-left X and Y.' : hint);
} catch {
  render();
  fileError('Could not open browser data. Open a saved JSON load.');
}

