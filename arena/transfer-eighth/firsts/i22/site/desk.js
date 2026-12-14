'use strict';

const $ = id => document.getElementById(id);
const key = 'cue-desk:' + new URL('.', location.href).pathname;
const compact = matchMedia('(max-width: 850px)');
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const label = c => c.department + ' ' + c.number;
const pad = n => String(n).padStart(2, '0');
const html = text => String(text).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);
const dept = c => ({LX:'lx', SND:'snd', FLY:'fly'}[c.department] || 'lx');
const badge = c => '<span class="badge ' + dept(c) + '">' + icon(dept(c)) + html(label(c)) + '</span>';
const cue = id => state.cues.find(c => c.id === id);
const positionOf = id => state.cues.findIndex(c => c.id === id);
const current = () => cue(state.nextCueId);

let state, editing, noticeTimer;
function tell(message, error=false) {
  clearTimeout(noticeTimer);
  $('notice').classList.toggle('error', error);
  $('notice').textContent = message;
  $('notice').hidden = false;
  noticeTimer = setTimeout(() => $('notice').hidden = true, error ? 5500 : 2100);
}

function save() {
  let status = 'Saved locally';
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    status = 'Not saved';
    tell('Local save failed. Download your show from File.', true);
  }
  $('savedMark').classList.toggle('warning', status === 'Not saved');
  $('savedMark').lastElementChild.textContent = status;
  $('mobileSaved').textContent = status;
}

function switchMode(sheet) {
  document.body.classList.toggle('show-sheet', sheet);
  $('mode').innerHTML = sheet ? icon('play') + 'Calling' : icon('list') + 'Cue sheet';
  if (sheet) follow();
}

function renderDesk() {
  const c = current();
  const n = positionOf(state.nextCueId);
  const after = state.cues[n + 1];
  const history = state.history.at(-1);
  $('undoButton').disabled = !history;
  $('undoButton').title = (history ? 'Undo ' + describe(history) : 'Undo') + ' (Ctrl+Z)';
  $('go').disabled = !c;
  $('go').title = c ? 'Call ' + label(c) + ' (G or Space)' : 'End of sheet';
  $('count').textContent = state.calledCueIds.length + ' / ' + state.cues.length + ' called';

  if (!c) {
    $('readout').innerHTML = '<div class="end"><span>' + icon('check') + '</span><h2>End of cue sheet</h2><p>' +
      state.calledCueIds.length + ' of ' + state.cues.length + ' cues called</p><button id="choose">Choose next cue</button></div>';
    return;
  }
  const idx = pad(n+1) + ' / ' + pad(state.cues.length);
  const called = state.calledCueIds.includes(c.id);
  $('readout').innerHTML = [
    '<div class="standby"><h2>Standby</h2><span class="index">' + idx + '</span>',
    '<button data-edit="' + html(c.id) + '" id="editCurrent">' + icon('pencil') + 'Edit &amp; move</button></div>',
    '<div class="detail" tabindex="0"><div class="identity">',
    '<div class="big ' + dept(c) + '">' + icon(dept(c)) + html(label(c)) + '</div>',
    '<div class="meta"><span>Scene ' + html(c.scene) + '</span><span>' + html(c.id) + (called ? ' · Called' : '') + '</span></div></div>',
    '<div class="block"><h3>Trigger</h3><p class="trigger">' + html(c.trigger) + '</p></div>',
    '<div class="block"><h3>Action</h3><p class="action">' + html(c.action) + '</p></div>',
    c.note && '<div class="noteline">' + icon('note') + '<div>' + html(c.note) + '</div></div>',
    '</div><div class="following"><h3>Following</h3>',
    after ? '<div class="preview">' + badge(after) + '<div><p>' + html(after.trigger) + '</p><p>' + html(after.action) + '</p></div></div>' :
      '<p>End of cue sheet</p>',
    '</div>'
  ].join('');
}

function renderSheet() {
  const filter = $('department').value;
  const words = $('query').value.trim().toLowerCase().split(/\s+/);
  const rows = [];
  state.cues.forEach((c,i) => {
    if (filter && c.department !== filter) return;
    const match = [label(c), c.id, 'Scene ' + c.scene, c.trigger, c.action, c.note].join(' ').toLowerCase();
    if (!words.every(w => match.includes(w))) return;
    const active = c.id === state.nextCueId;
    const called = state.calledCueIds.includes(c.id);
    const name = html(label(c));
    const code = html(c.id);
    rows.push(
      '<li class="row' + (called?' called':'') + '"' + (active?' aria-current="step"':'') + ' value="' + (i+1) + '">' +
        '<span class="seq">' + (called ? '<span class="done" aria-label="Called" title="Called">' + icon('check') + '</span>' : pad(i+1)) + '</span>' +
        '<div class="cue">' + badge(c) + '<span class="mini-scene">Scene ' + html(c.scene) + '</span></div>' +
        '<div class="wording"><p>' + html(c.trigger) + '</p><p>' + html(c.action) + '</p></div>' +
        '<span class="scene">' + html(c.scene) + '</span>' +
        '<div class="row-ops">' + (active ? '<span class="next">' + icon('play') + 'Next</span>' :
           '<button data-next="' + code + '" aria-label="Set next ' + name + '">Set next</button>') +
          '<button class="icon" data-edit="' + code + '" aria-label="Edit and move ' + name + '" title="Edit &amp; move ' + name + '">' + icon('pencil') + '</button></div>' +
      '</li>'
    );
  });
  $('rows').innerHTML = rows.join('');
  $('rows').hidden = !rows.length;
  $('empty').hidden = rows.length > 0;
}

function follow() {
  const row = $('rows').querySelector('[aria-current]');
  if (!row || !$('rows').clientHeight) return;
  const list = $('rows');
  const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
  if (offset < 0 || offset + row.offsetHeight * 2 > list.clientHeight) {
    list.scrollTop += offset - Math.max(0, (list.clientHeight - row.offsetHeight) / 3);
  }
}

function refresh(track=true) {
  renderDesk();
  renderSheet();
  save();
  if (track) follow();
}

function go() {
  const c = current();
  if (!c) return;
  const called = state.calledCueIds.includes(c.id);
  state.history.push({type:'go', id:c.id, wasCalled:called});
  if (!called) state.calledCueIds.push(c.id);
  state.nextCueId = state.cues[positionOf(c.id)+1]?.id ?? null;
  $('notice').hidden = true;
  refresh();
  if (!current()) $('undoButton').focus();
}

function setNext(id) {
  if (id !== state.nextCueId) {
    state.history.push({type:'select', id, previous:state.nextCueId});
    state.nextCueId = id;
    refresh();
  }
  switchMode(false);
  if (!compact.matches) $('go').focus();
}

function move(id, to) {
  const [item] = state.cues.splice(positionOf(id), 1);
  state.cues.splice(to, 0, item);
}

function describe(entry) {
  const name = label(cue(entry.id));
  if (entry.type === 'select') return 'Set next · ' + name;
  return (entry.type === 'go' ? 'GO' : 'Edit') + ' · ' + name;
}

function undo() {
  const entry = state.history.pop();
  if (!entry) return;
  if (entry.type === 'go') {
    state.nextCueId = entry.id;
    if (!entry.wasCalled) state.calledCueIds = state.calledCueIds.filter(id => id !== entry.id);
  } else if (entry.type === 'select') {
    state.nextCueId = entry.previous;
  } else if (entry.type === 'edit') {
    move(entry.id, entry.index);
    Object.assign(cue(entry.id), entry.before);
  }
  refresh(entry.type !== 'edit');
  tell('Undid ' + describe(entry));
}

function placement() {
  const p = $('position').valueAsNumber;
  $('earlier').disabled = !(p > 1);
  $('later').disabled = !(p < state.cues.length);
  const list = state.cues.filter(c => c.id !== editing);
  const context = [];
  if ($('position').validity.valid) {
    if (list[p-2]) context.push('After ' + label(list[p-2]));
    if (list[p-1]) context.push('Before ' + label(list[p-1]));
  }
  $('placement').textContent = context.join(' · ');
}

function edit(id) {
  const c = cue(id);
  editing = id;
  $('editTitle').textContent = 'Edit ' + label(c);
  $('editScene').textContent = 'Scene ' + c.scene + ' · ' + c.id;
  $('trigger').value = c.trigger;
  $('action').value = c.action;
  $('notes').value = c.note;
  $('position').value = positionOf(id) + 1;
  $('position').max = state.cues.length;
  placement();
  $('trigger').autofocus = !compact.matches;
  $('editor').showModal();
  document.querySelector('.fields').scrollTop = 0;
}

$('position').oninput = placement;
$('earlier').onclick = () => { $('position').stepDown(); placement() };
$('later').onclick = () => { $('position').stepUp(); placement() };
$('closeEditor').onclick = $('cancel').onclick = () => $('editor').close();
$('editForm').onsubmit = e => {
  e.preventDefault();
  const c = cue(editing);
  const {trigger, action, note} = c;
  const before = {trigger, action, note};
  const after = {trigger:$('trigger').value, action:$('action').value, note:$('notes').value};
  const index = positionOf(c.id);
  const to = $('position').valueAsNumber - 1;
  $('editor').close();
  if (index === to && Object.keys(after).every(k => before[k] === after[k])) return;
  const source = document.activeElement;
  state.history.push({type:'edit', id:c.id, index, before});
  Object.assign(c, after);
  move(c.id, to);
  refresh(false);
  const message = label(c) + (to === index ? ' saved' : ' moved to ' + (to + 1));
  tell(message);
  if (source.id === 'editCurrent') $('editCurrent').focus({preventScroll:true});
  else {
    const target = [...$('rows').querySelectorAll('[data-edit]')].find(b => b.dataset.edit === c.id);
    target?.focus({preventScroll:true});
    if (to !== index) target?.scrollIntoView({block:'nearest'});
  }
};

function filter() { renderSheet(); $('rows').scrollTop = 0; }
$('query').oninput = $('department').onchange = filter;
$('clear').onclick = () => { $('query').value = $('department').value = ''; filter(); follow(); };
$('mode').onclick = () => switchMode(!document.body.classList.contains('show-sheet'));
$('go').onclick = go;
$('undoButton').onclick = undo;
document.querySelector('main').onclick = e => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.edit) edit(button.dataset.edit);
  if (button.dataset.next) setNext(button.dataset.next);
  if (button.id === 'choose') {
    switchMode(true);
    $('query').focus();
  }
};

function fileMenu(open) {
  $('files').hidden = !open;
  $('fileButton').setAttribute('aria-expanded', String(open));
}
$('fileButton').onclick = () => fileMenu($('files').hidden);
document.addEventListener('click', e => {
  if (!$('fileBox').contains(e.target)) fileMenu(false);
});
document.addEventListener('focusin', e => {
  if (!$('fileBox').contains(e.target)) fileMenu(false);
});

function present(show) {
  if (!show?.show?.title || !show.cues?.length || !Array.isArray(show.calledCueIds) || !Array.isArray(show.history)) throw Error();
  const ids = new Set(show.cues.map(c => c.id));
  if (ids.size !== show.cues.length || (show.nextCueId !== null && !ids.has(show.nextCueId)) ||
      !show.calledCueIds.every(id => ids.has(id)) ||
      !show.history.every(h => ids.has(h.id) && ['go','edit','select'].includes(h.type))) throw Error();
  state = show;
  document.title = show.show.title + ' · Cue desk';
  $('title').textContent = show.show.title;
  $('revision').textContent = show.show.revision;
  $('query').value = $('department').value = '';
  switchMode(false);
  refresh();
}

$('open').onclick = () => {
  fileMenu(false);
  $('upload').click();
};
$('upload').onchange = async () => {
  const file = $('upload').files[0];
  if (!file) return;
  try {
    present(JSON.parse(await file.text()));
    tell('Opened ' + state.show.title);
  } catch {
    tell('Could not open this file. Choose a cue desk JSON show.', true);
  }
  $('upload').value = '';
};

function download(data, format) {
  const a = document.createElement('a');
  const type = format === 'json' ? 'application/json' : 'text/csv';
  const url = URL.createObjectURL(new Blob([data], {type:type + ';charset=utf-8'}));
  a.href = url;
  a.download = state.show.title + ' - ' + state.show.revision + '.' + format;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  fileMenu(false);
  $('fileButton').focus();
}
$('downloadJSON').onclick = () => download(JSON.stringify(state, null, 2), 'json');
$('downloadCSV').onclick = () => {
  const keys = ['id','scene','department','number','trigger','action','note'];
  const cell = value => /[",\n\r]/.test(value) ? '"' + String(value).replaceAll('"','""') + '"' : value;
  const lines = state.cues.map(c => keys.map(k => cell(c[k])).join(','));
  download([keys.join(','), ...lines, ''].join('\r\n'), 'csv');
};

document.addEventListener('keydown', e => {
  if (!state || e.isComposing) return;
  if ($('editor').open) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      $('editForm').requestSubmit();
    }
    return;
  }
  if (!$('files').hidden) {
    if (e.key === 'Escape') {
      fileMenu(false);
      $('fileButton').focus();
    }
    return;
  }
  if (e.target.matches('input,textarea,select') || e.target.isContentEditable) {
    if (e.target === $('query') && e.key === 'Escape') {
      e.preventDefault();
      $('query').blur();
    }
    return;
  }
  if (e.altKey || e.shiftKey) return;
  if (e.ctrlKey || e.metaKey) {
    if (e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (!e.repeat) undo();
    }
    return;
  }
  if (e.key === '/') {
    e.preventDefault();
    switchMode(true);
    $('query').focus();
    $('query').select();
  } else if (e.key.toLowerCase() === 'g' ||
      (e.key === ' ' && (!e.target.closest('button') || e.target === $('go')))) {
    e.preventDefault();
    if (!e.repeat && (!compact.matches || !document.body.classList.contains('show-sheet'))) go();
  }
});

async function start() {
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (saved) present(JSON.parse(saved));
  else present(await (await fetch('show.json')).json());
}
start().catch(() => tell('Unable to load show. Open a JSON show from File.', true));
