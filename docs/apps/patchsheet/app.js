import {parseSheet, writeSheet} from './csv.js';
const silhouettes = {
  "V7": '<path d="M-10 -7 -6 33H6L10 -7Z"/><rect x="-12" y="-32" width="24" height="28" rx="10"/><path d="M-13 -18H13M-11 -14H11M-9 -8H9M-6 27H6"/>',
  "V7 S": '<path d="M-10 -7 -6 33H6L10 -7Z"/><rect x="-12" y="-32" width="24" height="28" rx="10"/><path d="M-13 -18H13M-11 -14H11M-9 -8H9M-6 27H6"/><rect x="-3" y="3" width="6" height="14" rx="2" fill="#26423d"/><path d="M-2 6H2" stroke="white"/>',
  "D4": '<rect x="-18" y="-26" width="36" height="42" rx="10"/><path d="M-17 -14H17M-17 -9H17M-14 12H14M-8 16V29H8V16Z"/><circle cx="0" cy="2" r="5" fill="#284c43"/>',
  "C8": '<rect x="-5" y="-34" width="10" height="68" rx="2"/><path d="M-5 -28H5M-5 -24H5M-5 -20H5M-5 25H5"/>',
  "M57": '<path d="M-7 -20H7V2L5 32H-5L-7 2Z"/><rect x="-9" y="-32" width="18" height="23" rx="3"/><path d="M-9 -26H9M-9 -22H9M-9 -15H9M-5 26H5"/>'
};

const $ = id => document.getElementById(id);
const key = 'patchsheet.input-list';
const form = $('correction');
const target = $('replace');
const rack = $('group');
const rows = new Map();
const groups = new Map();
let sheet, receipt;
const current = () => sheet.sets[sheet.active];
const cell = (id, name) => sheet.records[id][sheet.columns[name]];
const channel = id => cell(id, 'Channel');
const mic = id => cell(id, 'Mic');
const artist = set => cell(set.ids[0], 'Artist') || 'Unnamed artist';
const slot = set => [cell(set.ids[0], 'Stage'), cell(set.ids[0], 'Set')].filter(Boolean).join(' · ');
const count = (n, noun) => n + ' ' + noun + (n === 1 ? '' : 's');
const model = name => !name ? 'No mic' : name.trim() === name ? name : '“' + name + '”';
const channels = ids => 'Ch ' + ids.map(channel).join(', ');
const names = ['Source', 'Mic', 'Stand'];
function asText(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(sheet));
    $('storage').hidden = true;
  } catch {
    $('storage').hidden = false;
  }
}

function setHistory(action, changes) {
  const button = $(action.toLowerCase());
  const ids = changes?.map(change => change.id);
  button.disabled = !changes;
  button.title = ids ? action + ' ' + channels(ids) : 'Nothing to ' + action.toLowerCase();
  button.setAttribute('aria-label', ids ? button.title : action);
}

// Replacing adjacent text nodes during typing breaks a native Undo into individual keys.
function showText(id, text) {
  const node = $(id);
  if (!node.firstChild) node.append(document.createTextNode(text));
  else if (node.firstChild.data !== text) node.firstChild.data = text;
}

function update() {
  const {ids, selected, undo, redo} = current();
  const picked = new Set(selected);
  rows.forEach(({check}, id) => { check.checked = picked.has(id); });
  for (const {button, members} of groups.values()) {
    const n = members.filter(id => picked.has(id)).length;
    const exact = n === members.length && n === picked.size;
    button.setAttribute('aria-pressed', exact ? 'true' : n ? 'mixed' : 'false');
  }
  setHistory('Undo', undo.at(-1));
  setHistory('Redo', redo.at(-1));
  target.disabled = $('clear').disabled = !picked.size;
  const applying = target.value.trim() !== '';
  const affected = applying ? selected.filter(id => mic(id) !== target.value) : selected;
  $('assign').disabled = !applying || !affected.length;
  showText('assign', affected.length ? 'Apply ' + affected.length : 'Apply');
  showText('context', artist(current()));
  showText('channels', picked.size ? affected.length ? channels(affected) : 'Same mic' :
    receipt?.text || count(ids.length, 'input'));
  $('scope').title = (picked.size ? count(picked.size, 'selected channel') + ' · ' : '') +
    $('channels').textContent + ' · View details';
}

function choose(ids) {
  current().selected = ids;
  if (!ids.length) target.value = current().target = '';
  receipt = null;
  update();
  persist();
}

function drawRack() {
  rack.replaceChildren();
  groups.clear();
  current().ids.forEach(id => {
    const value = mic(id);
    if (!groups.has(value)) groups.set(value, {members: [], button: document.createElement('button')});
    groups.get(value).members.push(id);
  });
  const known = Object.keys(silhouettes);
  const values = [...known.filter(name => groups.has(name)), ...[...groups.keys()].filter(name => !known.includes(name))];
  for (const name of values) {
    const {members, button} = groups.get(name);
    const shape = known.includes(name) ? silhouettes[name] : '<rect x="-11" y="-31" width="22" height="45" rx="6"/><path d="M-11 0H11M-11 -6H11M-10 -22H10M-8 14V30H8V14Z"/>';
    button.innerHTML = '<svg aria-hidden="true" viewBox="-34 -38 68 76"><g transform="rotate(-24)" fill="currentColor" stroke="#153733" stroke-width="1.7" stroke-linejoin="round">' + shape + '</g></svg>';
    const label = asText('span', model(name));
    label.className = 'model';
    const quantity = asText('span', '×' + members.length);
    quantity.className = 'qty';
    button.append(label, quantity);
    button.title = 'Select ' + count(members.length, 'input') + ' with ' + model(name);
    button.setAttribute('aria-label', 'Select ' + label.textContent + ' ' + quantity.textContent);
    button.onclick = () => choose(button.getAttribute('aria-pressed') === 'true' ? [] : [...members]);
    rack.append(button);
  }
  const suggestions = new Set(sheet.records.slice(1).map(row => row[sheet.columns.Mic]));
  $('models').replaceChildren(...[...suggestions].filter(Boolean).map(name => new Option(name, name)));
}

function paintRow(id) {
  const {row, edit} = rows.get(id);
  row.querySelector('.ch').textContent = channel(id);
  for (const name of names) {
    const value = cell(id, name);
    row.querySelector('.' + name.toLowerCase()).textContent = name === 'Mic' ? model(value) : value || '—';
  }
  edit.title = 'Edit channel ' + channel(id) + ' · ' + cell(id, 'Source');
  edit.setAttribute('aria-label', edit.title);
}

function drawSheet(notice = null) {
  const set = current();
  receipt = notice;
  $('filename').textContent = sheet.name;
  $('csv').title = 'Export all ' + count(sheet.sets.length, 'set') + ' · ' + count(sheet.records.length - 1, 'input');
  $('artist').textContent = artist(set);
  $('stage').textContent = slot(set);
  $('show').title = 'Choose a set';
  $('show').disabled = $('csv').disabled = $('scope').disabled = false;
  target.value = set.target;
  drawRack();
  rack.scrollLeft = 0;
  rows.clear();
  $('inputs').replaceChildren();
  let column;
  set.ids.forEach((id, i) => {
    if (i === 0 || i === Math.ceil(set.ids.length / 2)) {
      column = document.createElement('div');
      column.className = 'column';
      column.append($('titles').content.cloneNode(true));
      $('inputs').append(column);
    }
    const row = $('channel').content.firstElementChild.cloneNode(true);
    const edit = row.querySelector('.edit');
    const check = row.querySelector('input');
    check.onchange = () => choose(set.ids.filter(index => rows.get(index).check.checked));
    edit.onclick = () => editRow(id);
    rows.set(id, {row, check, edit});
    paintRow(id);
    column.append(row);
  });
  update();
}

$('show').onclick = () => {
  $('documentName').textContent = sheet.name + ' · ' + count(sheet.sets.length, 'set');
  $('sets').replaceChildren();
  sheet.sets.forEach((set, i) => {
    const button = document.createElement('button');
    button.append(asText('strong', artist(set)), asText('span', [slot(set), count(set.ids.length, 'input')].filter(Boolean).join(' · ')));
    if (i === sheet.active) button.setAttribute('aria-current', 'true');
    button.onclick = () => {
      $('shows').close();
      if (i === sheet.active) return;
      sheet.active = i;
      drawSheet();
      persist();
    };
    $('sets').append(button);
  });
  $('shows').showModal();
  $('sets').children[sheet.active].focus();
};

$('scope').onclick = () => {
  const set = current();
  const {selected} = set;
  const changes = receipt?.changes;
  $('detailTitle').textContent = selected.length ? count(selected.length, 'selected channel') :
    changes ? receipt.text : count(set.ids.length, 'input');
  $('description').textContent = [artist(set), slot(set), sheet.name].filter(Boolean).join('\n');
  $('affected').replaceChildren();
  const ids = selected.length ? selected : changes ? changes.map(item => item.id) : set.ids;
  for (const id of ids) {
    const row = document.createElement('div');
    row.append(asText('strong', channel(id) + '  ' + cell(id, 'Source')));
    let detail = model(mic(id)) + ' · ' + cell(id, 'Stand');
    if (selected.length && target.value.trim()) {
      detail = model(mic(id)) + (mic(id) === target.value ? ' · Unchanged' : ' → ' + model(target.value));
    }
    row.append(asText('span', detail));
    $('affected').append(row);
  }
  $('details').showModal();
};

document.querySelectorAll('.close').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

function wantsVisible(control) {
  return control instanceof HTMLElement && control.matches('input:not([type=checkbox]),textarea,:focus-visible');
}

function keepVisible(control) {
  if (!(control instanceof HTMLElement) || !control.isConnected) return;
  const dialog = control.closest('dialog[open]');
  if (dialog) {
    const viewport = dialog.getBoundingClientRect();
    const top = viewport.top + 12;
    const bottom = viewport.bottom - 12;
    const label = control.closest('label') || control;
    const bounds = label.getBoundingClientRect();
    if (bounds.height > bottom - top || bounds.top < top) dialog.scrollTop += bounds.top - top;
    else if (bounds.bottom > bottom) dialog.scrollTop += bounds.bottom - bottom;
    return;
  }
  const row = control.closest('.row');
  const toolbar = control.closest('.work');
  if (!row && !toolbar) return;
  const work = document.querySelector('.work');
  const top = !toolbar && getComputedStyle(work).position === 'sticky' ? work.offsetHeight + 3 : 3;
  const bounds = (row || control).getBoundingClientRect();
  const box = bounds.height <= innerHeight - top - 3 ? bounds : control.getBoundingClientRect();
  if (box.height > innerHeight - top - 3 || box.top < top) window.scrollBy(0, box.top - top);
  else if (box.bottom > innerHeight - 3) window.scrollBy(0, box.bottom - innerHeight + 3);
}
document.addEventListener('focusin', event => {
  const control = event.target;
  if (!control.matches(':focus-visible')) return;
  keepVisible(control);
  requestAnimationFrame(() => {
    if (document.activeElement === control) keepVisible(control);
  });
});
window.addEventListener('resize', () => keepVisible(document.activeElement));
// Text enlargement can reflow the active field without a window resize.
const focusedLayout = new ResizeObserver(() => {
  const control = document.activeElement;
  if (!wantsVisible(control)) return;
  keepVisible(control);
  requestAnimationFrame(() => {
    if (document.activeElement === control) keepVisible(control);
  });
});
for (const target of [
  document.body,
  document.querySelector('header'),
  document.querySelector('.work'),
  document.querySelector('main'),
  form,
]) {
  if (target) focusedLayout.observe(target);
}

function applyChanges(changes, direction) {
  const set = current();
  const restored = direction === 'undo';
  for (const {id, cells} of changes) {
    for (const [field, before, after] of cells) {
      sheet.records[id][sheet.columns[field]] = restored ? before : after;
    }
    paintRow(id);
  }
  if (direction === 'commit') set.redo = [];
  (restored ? set.redo : set.undo).push(changes);
  const {id, cells} = changes[0];
  const action = restored ? 'Restored' : direction === 'redo' ? 'Redid' : 'Updated';
  const onlyMic = cells.length === 1 && cells[0][0] === 'Mic';
  const value = onlyMic ? model(mic(id)) : cell(id, 'Source');
  const result = changes.length === 1 ? 'Ch ' + channel(id) + ' · ' + value :
    count(changes.length, 'input') + (restored ? '' : ' → ' + value);
  receipt = {changes, text: action + ' ' + result};
  persist();
  drawRack();
  update();
  const control = rows.get(id)[onlyMic ? 'check' : 'edit'];
  control.focus({preventScroll:true});
  keepVisible(control);
}

function editRow(id) {
  $('editTitle').textContent = 'Edit channel ' + channel(id);
  $('editShow').textContent = [artist(current()), slot(current())].filter(Boolean).join(' · ');
  // Textareas display CRLF as LF. Leave untouched CSV fields exactly as imported.
  const initial = {};
  for (const name of names) {
    const field = form.elements.namedItem(name);
    field.value = cell(id, name);
    initial[name] = field.value;
  }
  form.onsubmit = event => {
    event.preventDefault();
    const cells = [];
    for (const name of names) {
      const value = form.elements.namedItem(name).value;
      if (value !== initial[name]) cells.push([name, cell(id, name), value]);
    }
    $('editor').close();
    if (cells.length) applyChanges([{id, cells}], 'commit');
  };
  $('editor').showModal();
}

target.oninput = () => {
  current().target = target.value;
  update();
  persist();
};
$('clear').onclick = () => {
  const first = current().selected[0];
  choose([]);
  const control = rows.get(first).check;
  control.focus({preventScroll:true});
  keepVisible(control);
};
$('assign').onclick = () => {
  const set = current();
  const changes = set.selected.filter(id => mic(id) !== target.value)
    .map(id => ({id, cells: [['Mic', mic(id), target.value]]}));
  set.selected = [];
  target.value = set.target = '';
  applyChanges(changes, 'commit');
};
$('undo').onclick = () => applyChanges(current().undo.pop(), 'undo');
$('redo').onclick = () => applyChanges(current().redo.pop(), 'redo');
document.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || document.querySelector('dialog[open]')) return;
  const inText = event.target.matches?.('input:not([type=checkbox]),textarea,[contenteditable]');
  if (event.ctrlKey || event.metaKey) {
    if (inText) return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    event.preventDefault();
    $(key === 'y' || event.shiftKey ? 'redo' : 'undo').click();
    return;
  }
  if (inText) return;
  if (event.key === 'Escape' && sheet && current().selected.length) {
    event.preventDefault();
    $('clear').click();
    return;
  }
  if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && sheet) {
    const rowEl = event.target.closest?.('.row');
    if (!rowEl || (!event.target.matches('input[type=checkbox]') && !event.target.matches('.edit'))) return;
    const ids = current().ids;
    const kind = event.target.matches('.edit') ? 'edit' : 'check';
    const idx = ids.findIndex(id => rows.get(id)?.row === rowEl);
    if (idx === -1) return;
    const nextIdx = Math.max(0, Math.min(ids.length - 1, idx + (event.key === 'ArrowDown' ? 1 : -1)));
    if (nextIdx !== idx) {
      event.preventDefault();
      const nextControl = rows.get(ids[nextIdx])[kind];
      nextControl.focus({preventScroll:true});
      keepVisible(nextControl);
    }
  }
});

function edited() {
  // Compare only cells touched in the current branch, including manual reversions.
  const seen = new Set();
  for (const set of sheet.sets) {
    for (const action of set.undo) {
      for (const {id, cells} of action) {
        for (const [field, before] of cells) {
          const address = id + field;
          if (seen.has(address)) continue;
          if (cell(id, field) !== before) return true;
          seen.add(address);
        }
      }
    }
  }
  return false;
}

function issue(message) {
  $('problem').textContent = message;
  $('problem').hidden = !message;
}
$('open').onclick = () => $('file').click();
$('file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  $('open').disabled = true;
  try {
    const bytes = await file.arrayBuffer();
    let text;
    try {
      text = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(bytes);
    } catch {
      throw new Error('Save the file as UTF-8 CSV.');
    }
    const next = parseSheet(text);
    issue('');
    if (sheet && edited() && !confirm('Replace your edits in ' + sheet.name + ' with ' + file.name + '?')) return;
    sheet = {...next, name:file.name};
    persist();
    drawSheet({text:'Opened ' + file.name});
    window.scrollTo(0, 0);
    $('show').focus({preventScroll:true});
  } catch (error) {
    issue('Could not open ' + file.name + '. ' + error.message);
  } finally {
    $('open').disabled = false;
  }
};

$('csv').onclick = () => {
  const url = URL.createObjectURL(new Blob([writeSheet(sheet)], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = sheet.name.replace(/(?:-patchsheet)?(?:\.csv)?$/i, '') + '-patchsheet.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

async function start() {
  try {
    sheet = JSON.parse(localStorage.getItem(key));
  } catch {
    $('storage').hidden = false;
  }
  try {
    if (!sheet) {
      const response = await fetch('example.csv');
      if (!response.ok) throw new Error();
      sheet = {...parseSheet(await response.text()), name:'example.csv'};
    }
    drawSheet();
  } catch {
    issue('Import a CSV to start. The example could not be opened.');
  }
  $('open').disabled = false;
}
start();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
