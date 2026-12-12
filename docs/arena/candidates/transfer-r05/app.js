'use strict';

const KEY = 'ceramic-shelves-v1';
const $ = selector => document.querySelector(selector);
const esc = text => String(text ?? '').replace(/[&<>"]/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
}[ch]));
const pieceSelect = $('#piece'), shelfSelect = $('#shelf');
const positionForm = $('#position'), dialog = $('#note');
const xField = $('#x'), yField = $('#y');

let state = structuredClone(LOAD_INITIAL);
let selected, editing, drag;
const findPiece = id => state.pieces.find(p => p.id === id);
const findShelf = id => state.shelves.find(s => s.id === id);
const positionOf = ({shelfId, x, y}) => ({shelfId, x, y});
const dimensions = p => `${p.width} × ${p.depth} × ${p.height} mm`;
const locationText = p => `${p.shelfId} at ${p.x}, ${p.y}`;

// A rectangle and its neighbour may share an edge. Test in shelf units,
// independently of the pixel size of either layout.
function problem(load, piece, target) {
  const {shelfId, x, y} = target;
  const s = load.shelves.find(item => item.id === shelfId);
  if (!s) return 'Choose a shelf.';
  if (![x, y].every(Number.isFinite)) return 'Enter both X and Y in millimetres.';
  if (piece.height > s.clearance)
    return `${piece.name} is ${piece.height} mm tall. ${s.name} clearance is ${s.clearance} mm.`;
  if (piece.width > s.width || piece.depth > s.depth)
    return `${piece.id} is too large for ${s.name}.`;
  if (x < 0 || x + piece.width > s.width || y < 0 || y + piece.depth > s.depth)
    return `Outside ${s.name}. Use X 0–${s.width - piece.width} and Y 0–${s.depth - piece.depth} mm.`;
  const hit = load.pieces.find(p =>
    p.id !== piece.id && p.shelfId === shelfId &&
    x < p.x + p.width && x + piece.width > p.x &&
    y < p.y + p.depth && y + piece.depth > p.y);
  return hit ? `Overlaps ${hit.id} · ${hit.name} on ${s.name}.` : '';
}

function checkLoad(load) {
  const positive = n => Number.isFinite(n) && n > 0;
  const hasIds = items => Array.isArray(items) &&
    items.every(item => typeof item?.id === 'string' && item.id) &&
    new Set(items.map(item => item.id)).size === items.length;
  if (!hasIds(load?.shelves) || !hasIds(load.pieces) ||
      load.shelves.some(s => ![s.width, s.depth, s.clearance].every(positive)) ||
      load.pieces.some(p => ![p.width, p.depth, p.height].every(positive)) ||
      (load.undoStack !== undefined && !Array.isArray(load.undoStack)))
    throw Error('Choose a ceramic load JSON file with shelves and pieces.');
  for (const p of load.pieces) {
    const error = problem(load, p, p);
    if (error) throw Error(p.id + ' · ' + error);
  }
  return load;
}

function save(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    $('#notice').textContent = 'Browser save failed. Free some space and try again.';
    return false;
  }
  state = next;
  $('#notice').textContent = '';
  $('#status').textContent = 'Saved';
  $('#status').title = 'Saved in this browser';
  return true;
}

// The line drawings are labels. The outer rectangles are the actual footprints.
const artwork = {
  'Morrow bowl': '<ellipse cx="32" cy="14" rx="28" ry="7"/><path d="M4 14Q7 39 32 40Q57 39 60 14M21 39v4h22v-4M9 25q24 10 46 0"/>',
  'Morrow plate': '<ellipse cx="32" cy="22" rx="29" ry="14"/><ellipse cx="32" cy="22" rx="22" ry="9"/><path d="M3 22Q5 41 32 41T61 22M19 40v3h26v-3"/>',
  'Tall vase': '<ellipse cx="32" cy="5" rx="8" ry="2"/><path d="M24 5c7 19-18 14-4 38q12 4 24 0C58 19 33 24 40 5M17 27q15 6 30 0M17 32q15 6 30 0"/>',
  'Handle cup': '<ellipse cx="25" cy="12" rx="20" ry="6"/><path d="M5 12l4 26q16 7 32 0l4-26M45 17c23-5 17 17-3 17M44 22c13-5 11 6-1 7M8 33q17 6 34 0"/>'
};
function footprint(p, shelf) {
  return `left:${100*p.x/shelf.width}%;top:${100*p.y/shelf.depth}%;width:${100*p.width/shelf.width}%;height:${100*p.depth/shelf.depth}%`;
}
function tile(p, s) {
  const icon = Object.hasOwn(artwork, p.name) ? artwork[p.name] : '';
  return `<button type="button" class="tile" data-id="${esc(p.id)}" style="${footprint(p,s)}"
     aria-label="${esc(p.id)} ${esc(p.name)}, ${esc(s.name)}, X ${p.x} Y ${p.y} mm"
     title="${esc(p.name)} · ${dimensions(p)} · X ${p.x} Y ${p.y} mm">
     <span>${icon ? '<svg viewBox="0 0 64 48" aria-hidden="true">'+icon+'</svg>' : ''}
     <strong>${esc(p.id)}</strong><em>${esc(p.name)}</em></span></button>`;
}
function shelfMarkup(s) {
  const pieces = state.pieces.filter(p => p.shelfId === s.id);
  return `<article class="shelf">
    <div class="shelf-title"><span class="id">${esc(s.id)}</span><h2>${esc(s.name)}</h2>
      <p>${s.width} × ${s.depth} mm · ${s.clearance} mm clearance</p>
    </div>
    <div class="board" data-shelf="${esc(s.id)}" role="group" aria-label="${esc(s.name)} layout"
      style="aspect-ratio:${s.width}/${s.depth};--grid:${100*30/s.width}% ${100*30/s.depth}%">
      ${pieces.length ? pieces.map(p => tile(p, s)).join('') : '<span class="empty">Empty shelf</span>'}
      <div class="feedback" role="status"></div>
    </div>
  </article>`;
}
function pieceRow(p) {
  return `<article class="piece">
    <button type="button" data-edit="${esc(p.id)}" aria-label="Position ${esc(p.id)}">${esc(p.id)}</button>
    <div><h3>${esc(p.name)}</h3><small>${dimensions(p)} · ${esc(locationText(p))}</small><p>${esc(p.note)}</p></div>
    <button type="button" data-note="${esc(p.id)}">Note ${esc(p.id)}</button>
  </article>`;
}
function clearFeedback() {
  $('#error').textContent = '';
  document.querySelectorAll('.feedback').forEach(el => { el.textContent = ''; });
}
function selectPiece(id) {
  clearFeedback();
  selected = id;
  const p = findPiece(id);
  if (!p) return;
  pieceSelect.value = id;
  shelfSelect.value = p.shelfId;
  xField.value = p.x;
  yField.value = p.y;
  $('#dimensions').textContent = dimensions(p) + ' · ' + locationText(p);
  document.querySelectorAll('.tile').forEach(el => {
    el.setAttribute('aria-pressed', String(el.dataset.id === id));
  });
}
function render() {
  $('#title').textContent = document.title = state.title || 'Ceramic load';
  $('#load-note').textContent = state.notes || '';
  $('#undo').disabled = !state.undoStack?.length;
  $('#shelves').innerHTML = state.shelves.map(shelfMarkup).join('');
  $('#count').textContent = state.pieces.length;
  $('#pieces').innerHTML = state.pieces.length ? state.pieces.map(pieceRow).join('')
    : '<p>This load is empty. Open a load with pieces to start arranging.</p>';
  positionForm.hidden = !state.pieces.length;
  pieceSelect.replaceChildren(...state.pieces.map(p => new Option(p.id+' · '+p.name, p.id)));
  shelfSelect.replaceChildren(...state.shelves.map(s => new Option(s.id+' · '+s.name, s.id)));
  selectPiece(findPiece(selected) ? selected : state.pieces[0]?.id);
}

function move(piece, target, undo = false) {
  if (piece.x === target.x && piece.y === target.y && piece.shelfId === target.shelfId && !undo) {
    selectPiece(piece.id);
    return;
  }
  const stack = state.undoStack || [];
  const undoStack = undo ? stack.slice(0,-1) : [...stack, {pieceId:piece.id, ...positionOf(piece)}];
  const pieces = state.pieces.map(p => p === piece ? {...p, ...positionOf(target)} : p);
  if (save({...state, pieces, undoStack})) {
    selected = piece.id;
    render();
  }
}
function undoMove() {
  const last = state.undoStack?.at(-1);
  if (!last || drag) return;
  const p = findPiece(last.pieceId);
  if (!p || problem(state, p, last)) {
    $('#notice').textContent = 'That previous position is unavailable.';
    return;
  }
  move(p, last, true);
}
$('#undo').onclick = undoMove;
pieceSelect.onchange = () => selectPiece(pieceSelect.value);
positionForm.oninput = clearFeedback;
positionForm.onsubmit = event => {
  event.preventDefault();
  clearFeedback();
  const p = findPiece(selected);
  const target = {shelfId:shelfSelect.value, x:xField.valueAsNumber, y:yField.valueAsNumber};
  const error = problem(state, p, target);
  if (error) $('#error').textContent = error;
  else move(p, target);
};

$('#pieces').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.edit) {
    selectPiece(button.dataset.edit);
    positionForm.scrollIntoView({block:'center'});
    shelfSelect.focus({preventScroll:true});
  } else {
    editing = findPiece(button.dataset.note);
    $('#note-title').textContent = editing.name;
    $('#note textarea').value = editing.note ?? '';
    dialog.showModal();
  }
};
$('#note form').onsubmit = event => {
  if (event.submitter?.value !== 'save') return;
  const pieces = state.pieces.map(p => p === editing ? {...p, note:$('#note textarea').value} : p);
  if (save({...state, pieces})) render();
  else event.preventDefault();
};
$('#download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], {type:'application/json'}));
  a.download = 'ceramic-load.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('#open').onclick = () => $('#import').click();
$('#import').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const load = checkLoad(JSON.parse(await file.text()));
    if (save(load)) {
      selected = undefined;
      render();
    }
  } catch (err) {
    $('#notice').textContent = 'Could not open load. ' + (err instanceof SyntaxError ? 'Choose a valid JSON file.' : err.message);
  }
};

// Convert both endpoints through the actual rendered shelf. Keeping the grab
// offset in mm also handles transfers between shelves with different scales.
const shelves = $('#shelves');
function coords(board, event) {
  const shelf = findShelf(board.dataset.shelf);
  const box = board.getBoundingClientRect();
  return {
    x:(event.clientX - box.left) * shelf.width / box.width,
    y:(event.clientY - box.top) * shelf.depth / box.height
  };
}
function feedback(board, message, invalid, y) {
  const el = board.querySelector('.feedback');
  el.classList.toggle('above', y > findShelf(board.dataset.shelf).depth/2);
  el.classList.toggle('invalid', invalid);
  el.textContent = message;
}
function locate(event) {
  const board = document.elementFromPoint(event.clientX, event.clientY)?.closest('.board');
  if (!board) return {board:drag.origin, error:'Drop inside a shelf.'};
  const mm = coords(board, event);
  const target = {shelfId:board.dataset.shelf,
    x:Math.round(mm.x - drag.dx), y:Math.round(mm.y - drag.dy)};
  return {board, target, error:problem(state, drag.piece, target)};
}
// A touch on a tile is handled entirely by pointer events. Suppress the
// browser's follow-up click when the tile moves under the finger.
shelves.addEventListener('touchstart', event => {
  if (event.target.closest('.tile') && event.cancelable) event.preventDefault();
}, {passive:false});
shelves.onpointerdown = event => {
  const button = event.target.closest('.tile');
  if (!button || event.button !== 0 || !event.isPrimary || drag) return;
  const piece = findPiece(button.dataset.id);
  selectPiece(piece.id);
  const origin = button.closest('.board');
  const mm = coords(origin, event);
  drag = {button, origin, piece, pointer:event.pointerId, startX:event.clientX, startY:event.clientY,
    dx:mm.x-piece.x, dy:mm.y-piece.y, ghost:document.createElement('div')};
  button.setPointerCapture(event.pointerId);
};
shelves.onpointermove = event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  if (!drag.active) {
    if (Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY) < 3) return;
    drag.active = true;
    drag.button.classList.add('dragging');
    document.body.classList.add('dragging');
  }
  clearFeedback();
  const {board, target, error} = locate(event);
  const ghost = drag.ghost;
  if (!target) {
    ghost.remove();
    feedback(board, error, true, drag.piece.y);
    return;
  }
  ghost.className = 'ghost' + (error ? ' invalid' : '');
  ghost.style.cssText = footprint({...drag.piece, ...target}, findShelf(target.shelfId));
  ghost.textContent = drag.piece.id;
  if (ghost.parentNode !== board) board.append(ghost);
  feedback(board, error || `X ${target.x} · Y ${target.y} mm`, !!error, target.y+drag.piece.depth/2);
};
function cancelDrag() {
  if (!drag) return;
  const {pointer, button, ghost} = drag;
  drag = null;
  if (button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
  ghost.remove();
  document.body.classList.remove('dragging');
  button.classList.remove('dragging');
  clearFeedback();
}
shelves.onpointercancel = shelves.onlostpointercapture = event => {
  if (event.pointerId === drag?.pointer) cancelDrag();
};
shelves.onpointerup = event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  const {piece, active} = drag;
  const {board, target, error} = locate(event);
  cancelDrag();
  if (!active) return;
  if (error) feedback(board, error, true, (target?.y ?? piece.y)+piece.depth/2);
  else move(piece, target);
};
shelves.onclick = event => {
  const button = event.target.closest('.tile');
  if (button && event.detail === 0) {
    selectPiece(button.dataset.id);
    shelfSelect.focus();
  }
};
shelves.onkeydown = event => {
  const arrows = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
  const button = event.target.closest('.tile');
  if (!button || !Object.hasOwn(arrows,event.key) || drag) return;
  event.preventDefault();
  const p = findPiece(button.dataset.id);
  selectPiece(p.id);
  const [dx,dy] = arrows[event.key];
  const step = event.shiftKey ? 10 : 1;
  const target = {shelfId:p.shelfId, x:p.x+dx*step, y:p.y+dy*step};
  const error = problem(state,p,target);
  if (error) feedback(button.closest('.board'), error, true, p.y+p.depth/2);
  else {
    move(p, target);
    $('.tile[aria-pressed="true"]').focus({preventScroll:true});
  }
};
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') cancelDrag();
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' &&
      !event.shiftKey && !event.target.matches('input,textarea') && !dialog.open) {
    event.preventDefault();
    undoMove();
  }
});
window.addEventListener('blur', cancelDrag);

try {
  const saved = localStorage.getItem(KEY);
  if (saved) {
    state = checkLoad(JSON.parse(saved));
    $('#status').textContent = 'Saved';
    $('#status').title = 'Saved in this browser';
  } else $('#status').textContent = 'Autosave';
} catch {
  $('#notice').textContent = 'Browser save could not be opened. Open a JSON load to continue.';
}
render();
