'use strict';
const $ = id => document.getElementById(id);
const mobile = matchMedia('(max-width: 840px)');
const key = 'cue-desk:' + new URL('.', location.href).pathname;
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const label = cue => cue.department + ' ' + cue.number;
const indexOf = id => show.cues.findIndex(cue => cue.id === id);
const current = () => show.cues[indexOf(show.nextCueId)];
const department = cue => ({LX: 'lx', SND: 'snd', FLY: 'fly'})[cue.department] || 'flag';
const badge = cue => '<span class="cue-name ' + department(cue) + '">' + icon(department(cue)) + esc(label(cue)) + '</span>';
const pad = n => String(n).padStart(2, '0');
let show, editing, incoming, notification;

function announce(message) {
  clearTimeout(notification);
  $('message').hidden = false;
  $('message').textContent = message;
  notification = setTimeout(() => { $('message').hidden = true; }, 2500);
}

function saveLocal() {
  $('message').hidden = true;
  try {
    localStorage.setItem(key, JSON.stringify(show));
    $('sync').innerHTML = icon('tick') + '<span>Saved locally</span>';
    $('sync').classList.remove('warning');
  } catch {
    $('sync').textContent = 'Unsaved';
    $('sync').classList.add('warning');
    announce('Local save failed. Download JSON to keep your changes.');
  }
}

function change(record, message, reveal = false) {
  show.history.push(record);
  saveLocal();
  render(reveal);
  if (message && !$('sync').classList.contains('warning')) announce(message);
}

function callNext() {
  const cue = current();
  if (!cue) return;
  const id = cue.id;
  const alreadyCalled = show.calledCueIds.includes(id);
  if (!alreadyCalled) show.calledCueIds.push(id);
  show.nextCueId = show.cues[indexOf(id) + 1]?.id ?? null;
  change({type: 'go', id, alreadyCalled}, '', true);
}

function setNext(id) {
  if (id === show.nextCueId) return;
  const previous = show.nextCueId;
  show.nextCueId = id;
  change({type: 'select', id, previous}, '', true);
  switchView(false);
  $('go').focus({preventScroll:true});
}

function moveCue(id, position) {
  const [cue] = show.cues.splice(indexOf(id), 1);
  show.cues.splice(position, 0, cue);
}

function undo() {
  const record = show.history.pop();
  if (!record) return;
  const {id, type} = record;
  const cue = show.cues[indexOf(id)];
  if (type === 'go') {
    show.nextCueId = id;
    if (!record.alreadyCalled) show.calledCueIds = show.calledCueIds.filter(called => called !== id);
  } else if (type === 'select') {
    show.nextCueId = record.previous;
  } else if (type === 'edit') {
    Object.assign(cue, record.before);
    moveCue(id, record.position);
  }
  saveLocal();
  render(type !== 'edit');
  if (type === 'edit') revealRow(id);
  announce('Undid ' + ({go:'call', select:'selection', edit:'change'})[type] + ' · ' + label(cue));
}

function editCue(id) {
  const position = indexOf(id);
  const cue = show.cues[position];
  editing = cue;
  $('edit-title').innerHTML = 'Edit ' + badge(cue);
  $('edit-meta').textContent = cue.id + '   ·   Scene ' + cue.scene;
  $('trigger').value = cue.trigger;
  $('action').value = cue.action;
  $('notes').value = cue.note;
  const positions = show.cues.map((other, i) => {
    const relation = i === position ? 'Current' : (i < position ? 'Before ' : 'After ') + label(other);
    return new Option(pad(i+1) + '  ·  ' + relation, i);
  });
  $('position').replaceChildren(...positions);
  $('position').value = position;
  updateMoveButtons();
  $('editor').showModal();
  $('editor').querySelector('.fields').scrollTop = 0;
}

function updateMoveButtons() {
  const field = $('position');
  $('earlier').disabled = field.selectedIndex === 0;
  $('later').disabled = field.selectedIndex === field.length - 1;
}
$('position').onchange = updateMoveButtons;
$('earlier').onclick = () => { $('position').selectedIndex--; updateMoveButtons(); };
$('later').onclick = () => { $('position').selectedIndex++; updateMoveButtons(); };

$('edit-form').onsubmit = event => {
  event.preventDefault();
  const cue = editing;
  const {id, trigger, action, note} = cue;
  const position = indexOf(id);
  const newPosition = Number($('position').value);
  const after = {trigger:$('trigger').value, action:$('action').value, note:$('notes').value};
  $('editor').close();
  const fromDesk = document.activeElement === $('correct');
  if (newPosition === position && after.trigger === trigger && after.action === action && after.note === note) return;
  Object.assign(cue, after);
  if (newPosition !== position) moveCue(id, newPosition);
  change({type:'edit', id, position, before:{trigger, action, note}}, label(cue) + (position === newPosition ? ' saved' : ' moved to ' + (newPosition+1)));
  const row = revealRow(id);
  if (fromDesk) $('go').focus({preventScroll:true});
  else row?.querySelector('button').focus({preventScroll:true});
};
document.querySelectorAll('.dismiss').forEach(button => button.onclick = () => button.closest('dialog').close());

function picture(cue) {
  const type = department(cue);
  let paths = '';
  if (type === 'lx') {
    paths = '<circle cx="80" cy="80" r="33"/><circle cx="80" cy="80" r="26" opacity=".35"/>';
    for (let i=0; i<40; i++) {
      paths += '<path d="M80 38V' + (i%5 ? '25' : '9') + '" transform="rotate(' + i*9 + ' 80 80)" opacity="' + (i%5 ? '.55' : '1') + '"/>';
    }
  } else if (type === 'snd') {
    const lengths = [6,14,10,25,18,43,29,11,32,55,72,46,30,47,23,14,31,15,20,9,5];
    lengths.forEach((height,i) => { paths += '<path d="M' + (10+7*i) + ' ' + (80-height) + 'v' + 2*height + '"/>'; });
  } else {
    for (let i=0; i<5; i++) {
      paths += '<path d="M15 ' + (50+i*17) + 'l30-30 30 30 M85 ' + (40+i*17) + 'l30 30 30-30" opacity="' + (1 - i*.155) + '"/>';
    }
  }
  return '<svg class="diagram" aria-hidden="true" viewBox="0 0 160 160">' + paths + '</svg>';
}

function drawCalling() {
  const index = indexOf(show.nextCueId);
  const cue = current();
  const called = show.calledCueIds.length;
  const count = show.cues.length;
  const last = show.history.at(-1);
  $('correct').hidden = !cue;
  $('go').disabled = !cue;
  $('go').setAttribute('aria-label', cue ? 'GO · Call ' + label(cue) : 'GO · End of sheet');
  $('undo').disabled = !last;
  const hint = last ? 'Undo ' + ({go:'call', select:'selection', edit:'change'})[last.type] + ' · ' + label(show.cues[indexOf(last.id)]) : 'Undo';
  $('undo').title = hint + ' (Ctrl+Z)';
  $('undo').setAttribute('aria-label', hint);
  $('locate-next').disabled = !cue;
  $('total').textContent = called + ' / ' + count + ' called';
  $('next-title').textContent = cue ? 'Next cue' : 'End of sheet';
  if (!cue) {
    $('next-cue').innerHTML = '<div class="end"><h3>End of show</h3><p>' + called + ' of ' + count + ' cues called.</p><button id="choose">Choose a cue</button></div>';
    $('choose').onclick = () => { switchView(true); $('query').focus(); };
    $('deck').replaceChildren();
    return;
  }
  const kind = department(cue) + (label(cue).length > 6 ? ' wide' : '');
  $('next-cue').innerHTML =
    '<div class="headline ' + kind + '">' + picture(cue) +
    '<h3>' + esc(label(cue)) + '</h3>' +
    '<div>Scene ' + esc(cue.scene) + '<span class="sep">/</span>' + pad(index+1) + ' of ' + count + '</div></div>' +
    '<dl><dt>Trigger</dt><dd>' + (esc(cue.trigger) || '—') + '</dd><dt>Action</dt><dd>' + (esc(cue.action) || '—') + '</dd></dl>' +
    (cue.note ? '<p class="note">' + icon('note') + '<span>' + esc(cue.note) + '</span></p>' : '');
  const following = show.cues.slice(index+1, index+3);
  $('deck').innerHTML = '<h3>On deck</h3>' + (following.length ? following.map(next =>
    '<div class="after">' + badge(next) + '<div><strong>' + (esc(next.trigger)||'—') + '</strong><span>' + (esc(next.action)||'—') + '</span></div></div>'
  ).join('') : '<p class="final">Last cue in the show</p>');
}

function matches(cue) {
  if ($('filter').value && $('filter').value !== cue.department) return false;
  const text = [cue.id, 'Scene ' + cue.scene, label(cue), cue.trigger, cue.action, cue.note].join(' ').toLowerCase();
  return $('query').value.trim().toLowerCase().split(/\s+/).every(word => text.includes(word));
}

function drawSheet() {
  const rows = [];
  show.cues.forEach((cue, i) => {
    if (!matches(cue)) return;
    const isNext = cue.id === show.nextCueId;
    const called = show.calledCueIds.includes(cue.id);
    const name = esc(label(cue));
    const id = esc(cue.id);
    const order = pad(i+1);
    const current = isNext ? ' aria-current="step"' : '';
    const button = isNext ? '<span class="jump active">' + icon('go-icon') + 'Next</span>' :
      '<button type="button" class="jump" aria-label="Set next · ' + name + '">Set next</button>';
    rows.push('<li class="row-grid' + (called ? ' called' : '') + '" data-id="' + id + '"' + current + '>' +
      '<button class="row-entry" type="button" title="Edit ' + name + ' · ' + id + '" aria-label="Edit ' + name + ', ' + id +
      ', Scene ' + esc(cue.scene) + ', ' + esc(cue.trigger) + ', ' + esc(cue.action) + (called ? ', called' : '') + '">' +
      '<span class="order">' + (called ? '<span title="Called">' + icon('tick') + '<span class="sr">Called</span></span>' : order) + '</span>' +
      badge(cue) + '<span class="scene">' + esc(cue.scene) + '</span><span class="trigger">' + (esc(cue.trigger)||'—') +
      '</span><span class="action">' + (esc(cue.action)||'—') + '</span>' + icon('edit') + '</button>' + button + '</li>');
  });
  $('rows').innerHTML = rows.join('');
  $('empty').hidden = rows.length > 0;
  $('clear-query').hidden = !$('query').value;
}

function revealRow(id) {
  const row = Array.from($('rows').children).find(item => item.dataset.id === id);
  if (row) row.scrollIntoView({block:'center'});
  return row;
}

function render(follow) {
  drawCalling();
  drawSheet();
  if (follow) {
    document.querySelector('.call-scroll').scrollTop = 0;
    revealRow(show.nextCueId);
  }
}

function switchView(sheet) {
  document.body.classList.toggle('view-sheet', sheet);
  $('calling-tab').setAttribute('aria-pressed', !sheet);
  $('sheet-tab').setAttribute('aria-pressed', sheet);
  if (sheet && mobile.matches && !$('query').value && !$('filter').value) revealRow(show.nextCueId);
}

function applyFilters() {
  drawSheet();
  $('running-order').scrollTop = 0;
}
function clearFilters() {
  $('query').value = '';
  $('filter').value = '';
  applyFilters();
}
$('query').oninput = applyFilters;
$('filter').onchange = applyFilters;
$('reset').onclick = clearFilters;
$('clear-query').onclick = () => { $('query').value = ''; applyFilters(); $('query').focus(); };
$('locate-next').onclick = () => { clearFilters(); revealRow(show.nextCueId); };
$('calling-tab').onclick = () => switchView(false);
$('sheet-tab').onclick = () => switchView(true);
$('rows').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.classList.contains('jump')) setNext(id);
  else editCue(id);
};
$('correct').onclick = () => editCue(show.nextCueId);
$('undo').onclick = undo;
$('go').onclick = callNext;

document.addEventListener('focusin', event => {
  $('go').querySelector('kbd').textContent = event.target === $('go') ? 'Space' : 'G';
});
document.addEventListener('focusout', event => {
  if (!event.relatedTarget) $('go').querySelector('kbd').textContent = 'Space';
});
document.addEventListener('keydown', event => {
  if (!show || event.defaultPrevented || event.isComposing || document.querySelector('dialog[open], :popover-open')) return;
  if (event.target.matches('input, textarea, select, [contenteditable]')) {
    if (event.target === $('query') && event.key === 'Escape' && !$('query').value) $('query').blur();
    return;
  }
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && key === 'z' && !event.shiftKey) {
    event.preventDefault();
    if (!event.repeat) undo();
    return;
  }
  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  if (key === '/') {
    event.preventDefault();
    switchView(true);
    $('query').focus();
    return;
  }
  if (mobile.matches && document.body.classList.contains('view-sheet')) return;
  const space = key === ' ' && (!event.target.closest('button') || event.target === $('go'));
  if (space || key === 'g') {
    event.preventDefault();
    if (!event.repeat) callNext();
  } else if (key === 'enter' && event.target === $('go') && event.repeat) event.preventDefault();
});

function install(data) {
  show = data;
  document.title = show.show.title + ' · Cue desk';
  $('title').textContent = show.show.title;
  $('revision').textContent = show.show.revision;
  $('mobile-info').textContent = show.show.revision;
  $('filter').length = 1;
  for (const dept of new Set(show.cues.map(cue => cue.department))) $('filter').add(new Option(dept, dept));
  $('query').value = '';
  $('filter').value = '';
  switchView(false);
  saveLocal();
  render(true);
}

function download(extension, data, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], {type}));
  a.download = show.show.title + ' - ' + show.show.revision + '.' + extension;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('transfer').hidePopover();
}
$('download').onclick = () => download('json', JSON.stringify(show, null, 2) + '\n', 'application/json');
$('csv').onclick = () => {
  const columns = ['id', 'scene', 'department', 'number', 'trigger', 'action', 'note'];
  const quote = value => '"' + String(value).replaceAll('"','""') + '"';
  const records = show.cues.map(cue => columns.map(column => quote(cue[column])).join(','));
  download('csv', [columns.join(','), ...records].join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
};

$('open').onclick = $('open-mobile').onclick = () => {
  $('transfer').hidePopover();
  $('load-file').click();
};
function readShow(text) {
  const data = JSON.parse(text);
  const {cues, calledCueIds, nextCueId, history} = data;
  const ids = new Set(cues.map(cue => cue.id));
  if (!data.show?.title || !cues.length || ids.size !== cues.length ||
    !cues.every(cue => ['id','scene','department','number','trigger','action','note'].every(field => typeof cue[field] === 'string')) ||
    !(ids.has(nextCueId) || nextCueId === null) ||
    !Array.isArray(calledCueIds) || !calledCueIds.every(id => ids.has(id)) ||
    !Array.isArray(history) || !history.every(record => ['go','select','edit'].includes(record.type) && ids.has(record.id))) throw Error('Invalid cue sheet');
  return data;
}
$('load-file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    incoming = readShow(await file.text());
    $('summary').textContent = incoming.show.title + ' · ' + incoming.show.revision + ' · ' + incoming.cues.length + ' cues';
    $('import-title').textContent = 'Open show?';
    $('replace').hidden = $('accept').hidden = false;
    $('confirm').querySelector('.dismiss').textContent = 'Cancel';
  } catch {
    incoming = null;
    $('summary').textContent = 'Choose a show JSON file from this desk. Your current show is unchanged.';
    $('import-title').textContent = 'Couldn’t open this file';
    $('replace').hidden = $('accept').hidden = true;
    $('confirm').querySelector('.dismiss').textContent = 'Close';
  }
  $('confirm').showModal();
};
$('accept').onclick = () => {
  $('confirm').close();
  install(incoming);
  incoming = null;
  $('go').focus();
};

async function start() {
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (saved) install(readShow(saved));
  else install(await (await fetch('./show.json')).json());
}
start();
