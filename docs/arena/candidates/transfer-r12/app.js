'use strict';

const KEY = 'ceramic-shelves-v1';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const pieceById = id => state.pieces.find(piece => piece.id === id);
const shelfById = id => state.shelves.find(shelf => shelf.id === id);
const placement = ({shelfId, x, y}) => ({shelfId, x, y});
let state, selected, editing, drag;

// All coordinates refer to the top left of the immutable rectangular footprint.
function obstacle(load, piece, {shelfId, x, y}) {
  const shelf = load.shelves.find(s => s.id === shelfId);
  if (!shelf) return 'Choose a shelf.';
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 'Enter both X and Y in millimetres.';
  if (piece.height > shelf.clearance) {
    return piece.id + ' is ' + piece.height + ' mm tall. ' + shelf.name + ' has ' + shelf.clearance + ' mm clearance.';
  }
  const maxX = shelf.width - piece.width, maxY = shelf.depth - piece.depth;
  if (maxX < 0 || maxY < 0) return piece.id + ' is too large for ' + shelf.name + '.';
  if (x < 0 || x > maxX || y < 0 || y > maxY) {
    return 'Outside ' + shelf.name + '. Use X 0–' + maxX + ' and Y 0–' + maxY + ' mm.';
  }
  const other = load.pieces.find(p => p.id !== piece.id && p.shelfId === shelfId &&
    x < p.x + p.width && p.x < x + piece.width && y < p.y + p.depth && p.y < y + piece.depth);
  return other ? piece.id + ' overlaps ' + other.id + ' (' + other.name + ').' : '';
}

function readLoad(raw) {
  const load = JSON.parse(raw);
  const validList = (items, dim) => Array.isArray(items) &&
    items.every(item => item && typeof item.id === 'string' && item.id.length && typeof item.name === 'string' &&
      ['width', 'depth', dim].every(key => Number.isFinite(item[key]) && item[key] > 0)) &&
    new Set(items.map(item => item.id)).size === items.length;
  if (!load || !validList(load.shelves, 'clearance') || !validList(load.pieces, 'height') ||
      load.pieces.some(p => p.note != null && typeof p.note !== 'string')) {
    throw new Error('Use a ceramic load with shelf and piece lists.');
  }
  for (const piece of load.pieces) {
    const issue = obstacle(load, piece, piece);
    if (issue) throw new Error(piece.id + ' · ' + issue);
  }
  load.history ??= [];
  if (!Array.isArray(load.history)) throw new Error('Invalid move history.');
  return load;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    $('#saveState').textContent = 'Saved';
    $('#notice').textContent = '';
  } catch {
    $('#saveState').textContent = '';
    $('#notice').textContent = 'Browser save failed. Export this load to keep your changes.';
  }
}

function clearFeedback() {
  $('#actionHint').textContent = '· drag or select';
  $('#actionHint').classList.remove('done');
  $('#reason').textContent = '';
  all('.feedback').forEach(el => el.textContent = '');
}

function feedback(board, msg, bad, y) {
  const el = board.querySelector('.feedback');
  el.className = 'feedback' + (bad ? ' bad' : '') + (y > .5 ? ' above' : '');
  el.textContent = msg;
}

function selectPiece(id) {
  clearFeedback();
  selected = pieceById(id);
  if (!selected) return;
  $('#piece').value = selected.id;
  $('#destination').value = selected.shelfId;
  $('#x').value = selected.x;
  $('#y').value = selected.y;
  for (const tile of all('.tile')) tile.setAttribute('aria-pressed', tile.dataset.piece === id);
  for (const row of all('.piece')) row.classList.toggle('piece-current', row.dataset.id === id);
}

function place(piece, target, source, focus = false) {
  clearFeedback();
  const issue = obstacle(state, piece, target);
  if (issue) {
    if (source) {
      const board = all('.board').find(b => b.dataset.shelf === target.shelfId) || source;
      feedback(board, issue, true, target.y / shelfById(board.dataset.shelf).depth);
    } else {
      $('#reason').textContent = issue;
      $('#reason').scrollIntoView({block:'nearest'});
    }
    return;
  }
  if (piece.x === target.x && piece.y === target.y && piece.shelfId === target.shelfId) {
    $('#actionHint').textContent = '· already in position';
    $('#announcement').textContent = piece.id + ' is already there.';
    return;
  }
  state.history.push({pieceId:piece.id, ...placement(piece)});
  Object.assign(piece, placement(target));
  save();
  render(piece.id, focus);
  $('#actionHint').textContent = '· moved to ' + piece.shelfId + ' at ' + piece.x + ', ' + piece.y + ' mm';
  $('#actionHint').classList.add('done');
  $('#announcement').textContent = piece.id + ' moved to ' + shelfById(piece.shelfId).name +
    ' at X ' + piece.x + ', Y ' + piece.y + ' millimetres.';
}

// Only position changes enter the undo stack. Later notes stay attached to the same piece.
function undo() {
  if (!state.history.length || drag) return;
  const last = state.history.at(-1);
  const piece = pieceById(last?.pieceId);
  if (!piece || obstacle(state, piece, last)) {
    $('#notice').textContent = 'This move history does not match the current load.';
    return;
  }
  Object.assign(piece, placement(last));
  state.history.pop();
  save();
  render(piece.id);
  $('#announcement').textContent = 'Undid move of ' + piece.id + '.';
}

// Ceramic profiles stay inside their rectangular hit areas.
const glazes = {
  bowl: ['#f2dfd1', '#ad775f', '#eca87a', '#bb5733', '#863922'],
  vase: ['#d9e8e2', '#608579', '#acd8c6', '#568e84', '#214e4c'],
  plate: ['#e3e6ec', '#78869b', '#f5f3e9', '#abbdd1', '#445e80'],
  cup: ['#f6e8ce', '#bf9351', '#f1c979', '#c58c33', '#794629'],
  piece: ['#eae0d5', '#967e68', '#ecd7c1', '#c1a38a', '#795f51']
};

function tileHTML(p, i, shelf) {
  const kind = p.name.toLowerCase().match(/bowl|vase|plate|cup/)?.[0] || 'piece';
  const [ground, rim, light, glaze, dark] = glazes[kind];
  const cup = kind === 'cup', vase = kind === 'vase', plate = kind === 'plate';
  const lip = vase ? 19 : 40;
  const description = p.id + ' ' + p.name + ' · ' + shelf.name + ' · X ' + p.x + ' Y ' + p.y + ' mm';
  const style = 'left:' + p.x/shelf.width*100 + '%;top:' + p.y/shelf.depth*100 +
    '%;width:' + p.width/shelf.width*100 + '%;height:' + p.depth/shelf.depth*100 +
    '%;--rim:' + rim + ';--ground:' + ground;
  return `<button type="button" class="tile" style="${style}" data-piece="${esc(p.id)}"
    title="${esc(description)} · Drag or use arrow keys" aria-label="${esc(description)}"
    aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="wall${i}" cx=".35" cy=".23" r=".74">
          <stop stop-color="${light}"/><stop offset=".72" stop-color="${glaze}"/><stop offset="1" stop-color="${dark}"/>
        </radialGradient>
        <radialGradient id="well${i}" cx=".65" cy=".75" r=".82">
          <stop stop-color="${light}"/><stop offset=".68" stop-color="${plate ? light : glaze}"/><stop offset="1" stop-color="${plate ? glaze : dark}"/>
        </radialGradient>
      </defs>
      <g transform="${cup ? 'translate(-1 8) scale(.84)' : ''}">
        ${cup ? '<path d="M86 34C120 25 120 75 86 66" fill="none" stroke="'+glaze+'" stroke-width="9"/>' : ''}
        <circle cx="51" cy="52" r="46" fill="#4c362c" opacity=".15"/>
        <circle cx="50" cy="50" r="46" fill="url(#wall${i})"/>
        <circle cx="50" cy="50" r="${lip+3}" fill="${light}"/>
        <circle cx="50" cy="50" r="${lip}" fill="url(#well${i})"/>
        <circle cx="50" cy="50" r="${vase ? 15 : plate ? 32 : 21}" fill="${vase ? dark : 'none'}" stroke="${dark}" stroke-width=".8" opacity=".48"/>
        ${plate ? '<circle cx="50" cy="50" r="43.5" fill="none" stroke="'+dark+'" stroke-width="1.2"/><circle cx="50" cy="50" r="39.5" stroke="'+dark+'" stroke-dasharray=".8 2.2" fill="none"/>' : ''}
        <path d="M14 29Q23 13 41 9" stroke="white" opacity=".6" fill="none" stroke-width="1.6"/>
      </g>
    </svg><span>${esc(p.id)}</span>
  </button>`;
}

function shelfHTML(s) {
  const grid = Math.ceil(Math.max(s.width, s.depth) / 70) * 10;
  function ticks(dim, horizontal) {
    let labels = '';
    for (let n = 0; n < dim-grid*.6; n += grid) {
      labels += '<span aria-hidden="true" class="axis ' + (horizontal ? 'horizontal" style="left:' : 'vertical" style="top:') + n/dim*100 + '%">' + n + '</span>';
    }
    return labels + '<span aria-hidden="true" class="axis ' + (horizontal ? 'horizontal end" style="left:' : 'vertical" style="top:') + '100%">' + dim + '</span>';
  }
  const pieces = state.pieces.filter(p => p.shelfId === s.id);
  const size = spacing => spacing/s.width*100 + '% ' + spacing/s.depth*100 + '%';
  const style = '--ratio:' + s.width + '/' + s.depth + ';--minor:' + size(grid/2) + ';--major:' + size(grid);
  return `<article class="shelf">
    <div class="shelf-head">
      <h2><b>${esc(s.id)}</b>${esc(s.name)}</h2>
      <span>${s.width} × ${s.depth} mm · ${s.clearance} mm clearance</span>
    </div>
    <div class="plan">
      <span class="axis origin">mm</span>${ticks(s.width,true)}${ticks(s.depth,false)}
      <div class="board" style="${style}" data-shelf="${esc(s.id)}" role="group" aria-label="${esc(s.name)} layout">
        ${pieces.map(p => tileHTML(p,state.pieces.indexOf(p),s)).join('') || '<span class="vacant">Empty shelf</span>'}
        <div class="feedback" role="status"></div>
      </div>
    </div>
  </article>`;
}

function rowHTML(p) {
  return `<article class="piece" data-id="${esc(p.id)}">
    <button class="pick" data-pick="${esc(p.id)}" aria-label="Position ${esc(p.id)} ${esc(p.name)}">
      <b>${esc(p.id)}</b>
      <span>${esc(p.name)}<span class="meta">${p.width} × ${p.depth} × ${p.height} mm<span class="separator"> · </span><span class="at">${esc(p.shelfId)} at ${p.x}, ${p.y}</span></span></span>
    </button>
    <p>${esc(p.note ?? '')}</p>
    <button data-note="${esc(p.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12-12 4 4-12 12-5 1zM14 6l4 4"/></svg>Note ${esc(p.id)}</button>
  </article>`;
}

function render(id = state.pieces[0]?.id, focus = false) {
  document.title = $('h1').textContent = state.title || 'Ceramic load';
  $('#loadNote').textContent = state.notes ?? '';
  $('#shelves').innerHTML = state.shelves.map(shelfHTML).join('');
  $('#position').hidden = !state.pieces.length;
  const options = items => items.map(item =>
    '<option value="'+ esc(item.id) +'">' + esc(item.id) + ' · ' + esc(item.name) + '</option>').join('');
  $('#piece').innerHTML = options(state.pieces);
  $('#destination').innerHTML = options(state.shelves.map(s => ({id:s.id, name:s.name.replace(/ shelf$/i, '')})));
  $('#pieces').innerHTML = state.pieces.map(rowHTML).join('') ||
    '<p id="empty">No pieces in this load. <button id="openEmpty">Open another load</button></p>';
  $('#count').textContent = state.pieces.length;
  $('#undo').disabled = !state.history.length;
  $('#undo').title = state.history.length ? 'Undo last move (Ctrl+Z)' : 'No moves to undo';
  selectPiece(id);
  if (focus) $('.tile[aria-pressed="true"]')?.focus({preventScroll:true});
}


// Pointer capture allows a single gesture to cross the gap between the shelves.
// Carry the grab offset in mm so the same point stays under the cursor.
const shelves = $('#shelves');
shelves.addEventListener('pointerdown', event => {
  const tile = event.target.closest('.tile');
  if (!tile || drag || !event.isPrimary || event.button !== 0) return;
  selectPiece(tile.dataset.piece);
  const bounds = tile.getBoundingClientRect();
  drag = {
    id:event.pointerId, tile, piece:selected, startX:event.clientX, startY:event.clientY,
    source:tile.closest('.board'),
    dx:(event.clientX - bounds.left) * selected.width / bounds.width,
    dy:(event.clientY - bounds.top) * selected.depth / bounds.height
  };
  tile.setPointerCapture(event.pointerId);
});

function preview(event) {
  const {tile, piece, startX, startY, dx, dy, source} = drag;
  const {clientX:x, clientY:y} = event;
  if (!drag.ghost) {
    if (Math.hypot(x-startX, y-startY) < 3) return;
    const ghost = tile.cloneNode(true);
    ghost.id = 'ghost';
    ghost.removeAttribute('data-piece');
    ghost.querySelector('defs').remove();
    ghost.setAttribute('aria-hidden','true');
    ghost.inert = true;
    document.body.append(ghost);
    drag.ghost = ghost;
    tile.classList.add('lifted');
    document.body.classList.add('dragging');
  }
  clearFeedback();
  const board = all('.board').find(el => {
    const b = el.getBoundingClientRect();
    return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
  });
  const canvas = board || drag.board || source;
  const shelf = shelfById(canvas.dataset.shelf);
  const rect = canvas.getBoundingClientRect(), sx = rect.width / shelf.width, sy = rect.height / shelf.depth;
  const target = {shelfId:shelf.id, x:Math.round((x-rect.left)/sx-dx), y:Math.round((y-rect.top)/sy-dy)};
  const problem = board ? obstacle(state,piece,target) : 'Drop the whole piece inside a shelf.';
  drag.board = canvas;
  drag.target = board ? target : null;
  drag.ghost.classList.toggle('bad', Boolean(problem));
  Object.assign(drag.ghost.style, {
    left:x-dx*sx+'px', top:y-dy*sy+'px', width:piece.width*sx+'px', height:piece.depth*sy+'px'
  });
  const message = problem || piece.id + ' · X ' + target.x + ' · Y ' + target.y + ' mm';
  feedback(canvas, message, Boolean(problem), (y - rect.top) / rect.height);
}

function endDrag() {
  if (!drag) return;
  const {tile,ghost,id} = drag;
  drag = null;
  ghost?.remove();
  tile.classList.remove('lifted');
  document.body.classList.remove('dragging');
  if (tile.hasPointerCapture(id)) tile.releasePointerCapture(id);
  clearFeedback();
}

shelves.addEventListener('pointermove', event => {
  if (drag?.id === event.pointerId) preview(event);
});
shelves.addEventListener('pointerup', event => {
  if (drag?.id !== event.pointerId) return;
  preview(event);
  const {piece, ghost, target, board} = drag;
  endDrag();
  if (!ghost) return;
  if (target) place(piece, target, board, true);
  else feedback(board, 'Drop the whole piece inside a shelf.', true, 0);
});
for (const type of ['pointercancel','lostpointercapture']) {
  shelves.addEventListener(type, event => {if (drag?.id === event.pointerId) endDrag();});
}
window.addEventListener('blur', endDrag);
shelves.addEventListener('click', event => {
  const tile = event.target.closest('.tile');
  if (tile && !event.detail) selectPiece(tile.dataset.piece);
});
shelves.addEventListener('keydown', event => {
  const tile = event.target.closest('.tile');
  const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowDown:[0,1], ArrowUp:[0,-1]}[event.key];
  if (!tile || !delta || drag) return;
  event.preventDefault();
  const step = event.shiftKey ? 10 : 1;
  selectPiece(tile.dataset.piece);
  place(selected, {shelfId:selected.shelfId, x:selected.x + step*delta[0], y:selected.y + step*delta[1]},
    tile.closest('.board'), true);
});

$('#piece').onchange = event => selectPiece(event.target.value);
$('#position').oninput = clearFeedback;
$('#position').onsubmit = event => {
  event.preventDefault();
  if (!drag && selected) place(selected, {
    shelfId:$('#destination').value, x:$('#x').valueAsNumber, y:$('#y').valueAsNumber
  });
};
$('#undo').onclick = undo;
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && drag) endDrag();
  if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 'z' &&
      !$('#note').open && !event.target.matches('input,textarea')) {
    event.preventDefault();
    undo();
  }
});

$('#pieces').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'openEmpty') return $('#import').click();
  if (button.dataset.pick) {
    selectPiece(button.dataset.pick);
    $('#destination').focus();
    $('#position').scrollIntoView({block:'nearest'});
  } else if (button.dataset.note) {
    editing = pieceById(button.dataset.note);
    $('#note-title').textContent = editing.id + ' · ' + editing.name;
    $('#note textarea').value = editing.note ?? '';
    $('#note').showModal();
  }
};
$('#note form').onsubmit = event => {
  if (event.submitter?.value === 'save') {
    editing.note = $('#note textarea').value;
    save();
    all('.piece').find(el => el.dataset.id === editing.id).querySelector('p').textContent = editing.note;
  }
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
  event.target.value = '';
  try {
    const next = readLoad(await file.text());
    endDrag();
    state = next;
    save();
    render();
    $('#announcement').textContent = 'Opened ' + document.title + '.';
  } catch (error) {
    $('#notice').textContent = 'Could not open load. ' +
      (error instanceof SyntaxError ? 'Choose a valid JSON file.' : error.message);
  }
};

try {
  const saved = localStorage.getItem(KEY);
  if (saved) state = readLoad(saved);
} catch (error) {
  $('#notice').textContent = 'Could not open the browser save. ' + error.message;
}
state ??= readLoad(JSON.stringify(LOAD_INITIAL));
render();

