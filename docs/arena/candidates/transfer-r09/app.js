const KEY = 'ceramic-shelves-v1';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = value => String(value).replace(/[&<>"]/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const dimensions = p => [p.width, p.depth, p.height].join(' × ');
const locationOf = p => ({shelfId:p.shelfId, x:p.x, y:p.y});
const piece = id => state.pieces.find(p => p.id === id);
const shelf = id => state.shelves.find(s => s.id === id);
const icon = name => '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const portrait = p => icon(p.name.toLowerCase().match(/bowl|plate|cup|vase/)?.[0] || 'piece');
const positive = n => Number.isFinite(n) && n > 0;

function placementError(load, p, at) {
  const s = load.shelves.find(s => s.id === at.shelfId);
  if (!s) return 'Choose a shelf for ' + p.id + '.';
  const {x, y} = at;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 'Enter both X and Y in millimetres.';
  if (p.height > s.clearance)
    return p.id + ' is ' + p.height + ' mm tall. ' + s.name + ' has ' + s.clearance + ' mm clearance.';
  if (p.width > s.width || p.depth > s.depth) return p.id + ' is too large for ' + s.name + '.';
  if (x < 0 || y < 0 || x + p.width > s.width || y + p.depth > s.depth)
    return 'Outside ' + s.name + '. Use X 0–' + (s.width-p.width) + ' and Y 0–' + (s.depth-p.depth) + ' mm.';
  const other = load.pieces.find(q => q.shelfId === s.id && q.id !== p.id &&
    x < q.x + q.width && x + p.width > q.x &&
    y < q.y + q.depth && y + p.depth > q.y);
  if (other) return p.id + ' overlaps ' + other.id + ' (' + other.name + ').';
  return '';
}

function readLoad(raw) {
  const data = JSON.parse(raw);
  if (!data || !Array.isArray(data.shelves) || !Array.isArray(data.pieces) ||
      (data.history !== undefined && !Array.isArray(data.history)))
    throw Error('Choose a ceramic load JSON file with shelves and pieces.');
  for (const items of [data.shelves, data.pieces]) {
    const ids = new Set();
    for (const item of items) {
      if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id) ||
          typeof item.name !== 'string' || !positive(item.width) || !positive(item.depth) ||
          !positive(items === data.shelves ? item.clearance : item.height))
        throw Error('Check the IDs, names and measurements in this file.');
      ids.add(item.id);
    }
  }
  for (const p of data.pieces) {
    const error = placementError(data, p, p);
    if (error) throw Error(error);
  }
  return data;
}

let state = structuredClone(LOAD_INITIAL);
let selected, drag = null, editing = null;
const note = $('#note');
function announce(text, bad = false) {
  $('#notice').textContent = text;
  $('#notice').classList.toggle('bad', bad);
}

function save(next, focusId) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    announce('Browser storage is full or unavailable. Changes were not saved.', true);
    return false;
  }
  state = next;
  selected = focusId;
  $('#saved').textContent = 'Saved locally';
  announce('');
  render();
  return true;
}

function change(p, fields, before) {
  return save({...state,
    pieces:state.pieces.map(q => q === p ? {...q, ...fields} : q),
    history:[...(state.history || []), {id:p.id, before}]
  }, p.id);
}

function undo() {
  if (drag || !state.history?.length || note.open) return;
  const action = state.history.at(-1);
  const target = piece(action?.id);
  const old = action?.before;
  if (!target || !old) return announce('The last change could not be restored.', true);
  const fields = typeof old.note === 'string' ? {note:old.note} : locationOf(old);
  if (!('note' in fields) && placementError(state, target, fields))
    return announce('The previous position no longer fits.', true);
  save({...state, pieces:state.pieces.map(p => p === target ? {...p, ...fields} : p),
    history:state.history.slice(0, -1)}, target.id);
}

const box = (p, s) => 'left:' + p.x/s.width*100 + '%;top:' + p.y/s.depth*100 +
  '%;width:' + p.width/s.width*100 + '%;height:' + p.depth/s.depth*100 + '%';
function ticks(length, axis) {
  const step = Math.max(100, Math.ceil(length/500) * 100);
  let html = '';
  for (let value = axis === 'x' ? 0 : step; value < length; value += step) {
    html += '<span class="tick ' + axis + '" style="' + (axis === 'x' ? 'left' : 'top') +
      ':' + value/length*100 + '%">' + value + '</span>';
  }
  return html;
}

function boardHTML(s) {
  const grid = step => step/s.width*100 + '% ' + step/s.depth*100 + '%';
  const onShelf = state.pieces.filter(p => p.shelfId === s.id);
  return `<article class="shelf">
    <div class="shelfHead"><h2><span class="code">${esc(s.id)}</span>${esc(s.name)}</h2>
      <span class="clearance">${icon('height')}${s.clearance} mm clearance</span>
    </div>
    <p class="measure">${s.width} × ${s.depth} mm · ${onShelf.length} ${onShelf.length === 1 ? 'piece' : 'pieces'}</p>
    <div class="board" data-shelf="${esc(s.id)}" role="group" aria-label="${esc(s.name)} layout"
      style="aspect-ratio:${s.width}/${s.depth};--major:${grid(100)};--minor:${grid(20)}">
      ${ticks(s.width, 'x')}${ticks(s.depth, 'y')}
      ${onShelf.map(p => `<button class="tile" data-piece="${esc(p.id)}" style="${box(p,s)}"
        aria-label="${esc(p.id)} ${esc(p.name)}, X ${p.x}, Y ${p.y} mm"
        title="${esc(p.name)} · ${p.x}, ${p.y} mm · Arrow keys move 1 mm, Shift moves 10 mm">
        ${portrait(p)}<strong>${esc(p.id)}</strong></button>`).join('')}
      <div class="preview" aria-hidden="true"></div>
    </div>
    <p class="feedback" role="status"></p>
  </article>`;
}

function rowHTML(p) {
  const id = esc(p.id);
  return `<article class="piece">
    <button class="pick" data-piece="${id}">${portrait(p)}<b>${id}</b>${esc(p.name)}</button>
    <span class="dims">${dimensions(p)} mm</span>
    <span class="location">${esc(shelf(p.shelfId).name)}</span>
    <span class="coords">${p.x}, ${p.y}</span>
    <span class="noteText">${esc(p.note || '')}</span>
    <button class="edit" data-note="${id}" aria-label="Note ${id}" title="Edit note for ${id}">${icon('edit')}</button>
  </article>`;
}

function clearFeedback() {
  $('#position-error').textContent = '';
  for (const el of $$('.feedback')) {
    el.textContent = '';
    el.classList.remove('ok');
  }
}
function selectPiece(id) {
  const p = piece(id);
  if (!p) return;
  clearFeedback();
  selected = id;
  for (const button of $$('[data-piece]')) {
    const active = button.dataset.piece === id;
    button.setAttribute('aria-pressed', active);
    if (button.classList.contains('pick')) button.parentElement.classList.toggle('current', active);
  }
  $('#portrait').innerHTML = portrait(p);
  $('#selection').textContent = p.id + ' · ' + p.name;
  $('#size').textContent = dimensions(p) + ' mm';
  $('#selected-note').textContent = p.note || 'No note';
  $('#shelf').value = p.shelfId;
  $('#x').value = p.x;
  $('#y').value = p.y;
}

function render() {
  $('h1').textContent = document.title = state.title || 'Ceramic load';
  $('#undo').disabled = !state.history?.length;
  const empty = !state.pieces.length;
  $('#editor').hidden = $('#hint').hidden = $('.legend').hidden = empty;
  $('#count').textContent = state.pieces.length;
  $('#shelves').innerHTML = state.shelves.map(boardHTML).join('');
  $('#shelf').innerHTML = state.shelves.map(s =>
    `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
  $('#pieces').innerHTML = empty
    ? '<div class="empty"><p>No pieces in this load.</p><button class="primary" id="empty-open">Open load</button></div>'
    : state.pieces.map(rowHTML).join('');
  selectPiece(selected);
}

function move(id, at, message) {
  const p = piece(id);
  const problem = placementError(state, p, at);
  if (problem) {
    message.classList.remove('ok');
    message.textContent = problem;
    return false;
  }
  if (p.shelfId === at.shelfId && p.x === at.x && p.y === at.y) {
    selectPiece(id);
    return true;
  }
  return change(p, at, locationOf(p));
}

$('#position').onsubmit = e => {
  e.preventDefault();
  clearFeedback();
  move(selected, {shelfId:$('#shelf').value, x:$('#x').valueAsNumber, y:$('#y').valueAsNumber},
    $('#position-error'));
};
$('#position').oninput = clearFeedback;
$('#undo').onclick = undo;
$('#editNote').onclick = () => editNote(selected);
function editNote(id) {
  editing = piece(id);
  $('#note-title').textContent = editing.name;
  $('#note textarea').value = editing.note || '';
  note.showModal();
}
$('#note form').onsubmit = e => {
  if (e.submitter?.value !== 'save') return;
  const text = $('#note textarea').value;
  if (text !== editing.note && !change(editing, {note:text}, {note:editing.note || ''})) e.preventDefault();
};
$('#pieces').onclick = e => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.id === 'empty-open') return $('#import').click();
  if (button.dataset.note) return editNote(button.dataset.note);
  selectPiece(button.dataset.piece);
  $('#shelf').focus({preventScroll:true});
  $('#editor').scrollIntoView({block:'nearest'});
};

$('#download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)], {type:'application/json'}));
  a.download = 'ceramic-load.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
};
$('#open').onclick = () => $('#import').click();
$('#import').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    const next = readLoad(await file.text());
    cancelDrag();
    save(next, next.pieces[0]?.id);
  } catch (err) {
    announce('Could not open load. ' + (err instanceof SyntaxError ? 'Invalid JSON.' : err.message), true);
  }
};

const shelves = $('#shelves');
function boundsOf(board) {
  const r = board.getBoundingClientRect();
  const s = shelf(board.dataset.shelf);
  return {r, s, unitX:s.width/r.width, unitY:s.depth/r.height};
}
function dropPoint(e) {
  const x = e.clientX, y = e.clientY;
  let nearest, distance = Infinity;
  for (const board of $$('.board')) {
    const {r, s, unitX, unitY} = boundsOf(board);
    const d = Math.hypot(Math.max(r.left-x, 0, x-r.right), Math.max(r.top-y, 0, y-r.bottom));
    if (d >= distance) continue;
    distance = d;
    nearest = {board, at:{shelfId:s.id,
      x:Math.round((x-r.left)*unitX - drag.offsetX),
      y:Math.round((y-r.top)*unitY - drag.offsetY)}};
  }
  return nearest;
}
function feedback(board) {
  const label = board.parentElement.querySelector('.feedback');
  label.classList.toggle('low', board.getBoundingClientRect().top < 48);
  return label;
}
function clearPreview() {
  for (const layer of $$('.preview')) layer.replaceChildren();
  clearFeedback();
}
function cancelDrag() {
  if (!drag) return;
  const {tile, pointer} = drag;
  drag = null;
  tile.classList.remove('moving');
  if (tile.hasPointerCapture(pointer)) tile.releasePointerCapture(pointer);
  clearPreview();
}
shelves.onpointerdown = e => {
  const tile = e.target.closest('.tile');
  if (!tile || drag || !e.isPrimary || e.button !== 0) return;
  const p = piece(tile.dataset.piece);
  const {unitX, unitY} = boundsOf(tile.parentElement);
  const r = tile.getBoundingClientRect();
  selectPiece(p.id);
  drag = {p, tile, pointer:e.pointerId, x:e.clientX, y:e.clientY,
    offsetX:(e.clientX-r.left)*unitX, offsetY:(e.clientY-r.top)*unitY, moved:false};
  tile.setPointerCapture(e.pointerId);
};
shelves.onpointermove = e => {
  if (!drag || drag.pointer !== e.pointerId) return;
  if (!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y) < 4) return;
  drag.moved = true;
  drag.tile.classList.add('moving');
  const {board, at} = dropPoint(e);
  const error = placementError(state, drag.p, at);
  clearPreview();
  const ghost = document.createElement('div');
  ghost.className = 'ghost' + (error ? ' invalid' : '');
  ghost.style.cssText = box({...drag.p,...at}, shelf(at.shelfId));
  ghost.textContent = drag.p.id;
  board.querySelector('.preview').append(ghost);
  const label = feedback(board);
  label.classList.toggle('ok', !error);
  label.textContent = error || drag.p.id + ' · X ' + at.x + ', Y ' + at.y + ' mm';
};
shelves.onpointerup = e => {
  if (!drag || drag.pointer !== e.pointerId) return;
  const {p, moved} = drag;
  const {board, at} = dropPoint(e);
  cancelDrag();
  if (moved) move(p.id, at, feedback(board));
};
shelves.onpointercancel = shelves.onlostpointercapture = cancelDrag;
window.addEventListener('blur', cancelDrag);
shelves.onclick = e => {
  const tile = e.target.closest('.tile');
  if (tile && e.detail === 0) selectPiece(tile.dataset.piece);
};
shelves.onkeydown = e => {
  const steps = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const step = steps[e.key];
  const tile = e.target.closest('.tile');
  if (!tile || !step || drag) return;
  e.preventDefault();
  const id = tile.dataset.piece;
  const p = piece(id), d = e.shiftKey ? 10 : 1;
  selectPiece(id);
  if (move(id,{shelfId:p.shelfId,x:p.x+step[0]*d,y:p.y+step[1]*d}, feedback(tile.parentElement)))
    $$('.tile').find(el => el.dataset.piece === id).focus({preventScroll:true});
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') cancelDrag();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey &&
      !e.target.matches('input,textarea') && !note.open) {
    e.preventDefault();
    undo();
  }
});

try {
  const raw = localStorage.getItem(KEY);
  if (raw) state = readLoad(raw);
  else $('#saved').textContent = 'Autosave on';
} catch {
  announce('Could not read the saved load. Open a JSON copy to continue.', true);
}
selected = state.pieces[0]?.id;
render();
