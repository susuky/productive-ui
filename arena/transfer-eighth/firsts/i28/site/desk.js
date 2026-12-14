'use strict';

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const text = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const pad = n => String(n).padStart(2, '0');
const cueName = cue => cue.department + ' ' + cue.number;
const label = cue => text(cueName(cue));
const tone = cue => ({LX:'light', SND:'sound', FLY:'fly'})[cue.department] || '';
const sheet = one('#sheet'), list = one('#cues');
const query = one('#query'), department = one('#department');
const editor = one('#editor'), form = one('#edit-form'), position = one('#position');
const go = one('#go'), undo = one('#undo');
const fileMenu = one('#file-menu'), fileTools = one('#file-tools');
const narrow = matchMedia('(max-width: 920px)');
const storageKey = 'desk:' + location.pathname.replace(/index\.html$/, '');
let show, editing, editorOrigin, feedbackTimer, storageError = false;

const paths = {
  folder: 'M3 19V5h7l2 3h9v11z M3 11h18',
  download: 'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
  table: 'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
  list: 'M3 5h2M3 12h2M3 19h2M9 5h12M9 12h12M9 19h12',
  edit: 'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  undo: 'M4 9h10a6 6 0 1 1 0 12h-4M10 3 4 9l6 6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  left: 'M20 12H4m7-7-7 7 7 7',
  play: 'M6 3v18l15-9Z',
  close: 'M5 5l14 14M5 19 19 5',
  tick: 'M4 12l5 5L20 6',
  note: 'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4',
  light: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v3M12 20v3M1 12h3m16 0h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
  sound: 'M2 10v4M7 6v12M12 2v20M17 6v12M22 10v4',
  fly: 'M3 3h18M6 3v7m12-7v7M3 10h18v4H3zM12 14v8m-4-4 4 4 4-4'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' + (name === 'play' ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="' + paths[name] + '"/></svg>';
}
all('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
function badge(cue) {
  return '<span class="badge ' + tone(cue) + '">' + (tone(cue) ? icon(tone(cue)) : '') + label(cue) + '</span>';
}

// The technical drawing changes with the department on standby.
function diagram(cue) {
  const symbols = {
    light: '<g transform="translate(64 54) rotate(-25)"><path d="M-89-30 0-12v24l-89 18" stroke-opacity=".35" fill="currentColor" fill-opacity=".07"/><path d="M-82-8 0-4M-86 8 0 4" opacity=".32"/><path d="M8-16h43l8 6v20l-8 6H8zM1-12h7v24H1zM4-12l-17-9M4 12l-17 9M18-16v32M48-16v32m4-24v16M24-10h16m-16 5h16m-16 5h16M24 5h16m-16 5h16"/></g><path d="M95 40V9M82 9h26M88 5h14"/><circle cx="95" cy="40" r="4" fill="#191d22"/>',
    sound: [9,15,23,32,20,12,25,43,66,48,39,61,30,22,13,19,27,15,8].map((h,i) =>
      '<path d="M'+(8+i*7)+' '+(45-h/2)+'v'+h+'" stroke-width="3"/>').join(''),
    fly: '<path d="M5 8h130M10 13h120M22 13v48m96-48v48M70 13v23M60 26l10 10 10-10M10 61h120v13H10zM10 61l15 13 15-13 15 13 15-13 15 13 15-13 15 13 15-13M22 74v10m96-10v10"/>'
  };
  return '<svg class="drawing" viewBox="0 0 140 90" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + (symbols[tone(cue)] || '') + '</svg>';
}

function feedback(message) {
  clearTimeout(feedbackTimer);
  one('#feedback').textContent = message;
  feedbackTimer = setTimeout(() => {one('#feedback').textContent = ''}, 2000);
}
function notice(message) {
  one('#notice').textContent = message;
  one('#notice').hidden = !message;
}
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(show));
    if (storageError) notice('');
    storageError = false;
  } catch {
    storageError = true;
    notice('Local save unavailable. Download JSON to keep your work.');
  }
  one('#storage').innerHTML = storageError ? 'Unsaved' : icon('tick') + 'Saved locally';
}
function readShow(raw) {
  const data = JSON.parse(raw);
  const validCue = c => ['id','department','scene','trigger','action','note'].every(k => typeof c[k] === 'string')
    && c.id && ['string','number'].includes(typeof c.number);
  if (typeof data.show.title !== 'string' || !Array.isArray(data.cues) || !data.cues.length || !data.cues.every(validCue))
    throw new Error('Invalid cue sheet');
  const ids = new Set(data.cues.map(c => c.id));
  const hasPosition = id => id === null || ids.has(id);
  const validHistory = h => ids.has(h.id) && (
    (h.type === 'call' && typeof h.wasCalled === 'boolean') ||
    (h.type === 'jump' && hasPosition(h.from)) ||
    (['move','edit','revise'].includes(h.type) && Number.isInteger(h.index) && h.index >= 0 &&
      h.index < ids.size && h.fields && Object.keys(h.fields).every(k =>
        ['trigger','action','note'].includes(k) && typeof h.fields[k] === 'string'))
  );
  if (ids.size !== data.cues.length || !hasPosition(data.nextCueId) ||
    !Array.isArray(data.calledCueIds) || !data.calledCueIds.every(id => ids.has(id)) ||
    !Array.isArray(data.history) || !data.history.every(validHistory))
    throw new Error('Invalid show state');
  return data;
}
const at = id => show.cues.findIndex(c => c.id === id);
const isCalled = cue => show.calledCueIds.includes(cue.id);
function historyTitle(entry) {
  if (!entry) return '';
  return ({call:'Call',jump:'Select',edit:'Edit',move:'Move',revise:'Edit + move'})[entry.type] +
    ' ' + cueName(show.cues[at(entry.id)]);
}
function renderDesk() {
  const cues = show.cues, n = at(show.nextCueId), current = cues[n], ended = !current;
  one('#status').textContent = ended ? 'End of sheet' : 'Next cue';
  one('#position-now').textContent = ended ? '' : pad(n + 1) + ' / ' + pad(cues.length);
  one('#edit-active').hidden = ended;
  one('#running-strip').innerHTML = cues.map((c,i) => '<span class="' +
    (n === i ? 'now' : isCalled(c) ? 'done' : '') + '"></span>').join('');
  one('#next').innerHTML = ended ?
    '<h3>End of cue sheet</h3><p>' + show.calledCueIds.length + ' of ' + cues.length +
      ' cues called. Select a cue to resume.</p><button id="choose">' + icon('list') + 'Choose next cue</button>' :
    `<div class="identity ${tone(current)}">
      <div><h3>${label(current)}</h3>
      <div class="meta">Scene ${text(current.scene)}<span>${text(current.id)}</span>${isCalled(current) ? '<span>Called</span>' : ''}</div></div>
      ${diagram(current)}
    </div>
    <div class="copy">
      <div class="eyebrow">Trigger</div>
      <div class="trigger">${text(current.trigger)}</div>
      <div class="eyebrow">Action</div>
      <div class="action">${text(current.action)}</div>
      ${current.note ? '<div class="note">'+icon('note')+'<div>'+text(current.note)+'</div></div>' : ''}
    </div>`;
  const following = ended ? [] : cues.slice(n + 1,n + 3);
  one('#upcoming').innerHTML = ended ? '' : '<h3 class="eyebrow">Following</h3>' +
    (following.length ? following.map(c => `
      <div class="preview">${badge(c)}
        <div class="pair"><strong>${text(c.trigger)}</strong><span>${text(c.action)}</span></div>
        <button data-edit="${text(c.id)}" class="quiet" aria-label="Edit following ${label(c)}" title="Edit / move ${label(c)}">${icon('edit')}</button>
      </div>`).join('') : '<p>Last cue</p>');
  go.disabled = ended;
  undo.disabled = one('#sheet-undo').disabled = !show.history.length;
  const last = historyTitle(show.history.at(-1));
  one('small',undo).textContent = last;
  undo.title = one('#sheet-undo').title = last ? 'Undo ' + last + ' (Ctrl / ⌘ Z)' : 'Nothing to undo';
}

function renderSheet() {
  const words = query.value.toLowerCase().trim().split(/\s+/);
  const rows = [];
  show.cues.forEach((c,i) => {
    if (department.value && c.department !== department.value) return;
    const indexed = [cueName(c), c.id, 'scene ' + c.scene, c.trigger, c.action, c.note].join(' ').toLowerCase();
    if (!words.every(word => indexed.includes(word))) return;
    const current = c.id === show.nextCueId, called = isCalled(c);
    rows.push(`<li class="grid cue-row${current?' current':''}" value="${i+1}" ${current?'aria-current="step"':''} data-id="${text(c.id)}">
      <span class="index mono">${pad(i+1)}${called ? '<span class="called" role="img" aria-label="Called" title="Called">' + icon('tick') + '</span>' : ''}</span>
      ${badge(c)}
      <div class="pair"><strong>${text(c.trigger)}</strong><span>${text(c.action)}</span></div>
      <span class="scene"><span>Scene </span>${text(c.scene)}<small class="mono">${text(c.id)}</small></span>
      ${current ? '<span class="next-tag">'+icon('play')+'Next</span>' :
      '<button class="pick" data-jump="'+text(c.id)+'" aria-label="Set next: '+label(c)+'">Set next</button>'}
      <button class="quiet sheet-edit" data-edit="${text(c.id)}" aria-label="Edit / move ${label(c)}">${icon('edit')}<span>Edit / move</span></button>
    </li>`);
  });
  list.innerHTML = rows.join('');
  one('#empty').hidden = !!rows.length;
  const filtered = query.value.trim() || department.value;
  one('#count').textContent = filtered ? rows.length + ' of ' + show.cues.length : show.calledCueIds.length + ' / ' + show.cues.length + ' called';
}
function revealRow(id) {
  const row = all('li',list).find(r => r.dataset.id === id);
  row?.scrollIntoView({block:'nearest'});
  return row;
}
function resetFilters() {
  department.value = query.value = '';
  renderSheet();
  revealRow(show.nextCueId);
}
function mobileView(view) {
  document.body.classList.toggle('show-sheet', view === 'sheet');
  one('#switch').innerHTML = view === 'sheet' ? icon('left')+'Desk' : icon('list')+'Sheet';
}
function refresh(change) {
  persist();
  renderDesk();
  renderSheet();
  if (['jump','call'].includes(change.type) || change.id === show.nextCueId) one('.desk-scroll').scrollTop = 0;
  revealRow(['call','jump'].includes(change.type) ? show.nextCueId : change.id);
}
function commit(change) {
  show.history.push(change);
  refresh(change);
}
function callNext() {
  const index = at(show.nextCueId), cue = show.cues[index];
  if (!cue) return;
  const wasCalled = isCalled(cue);
  if (!wasCalled) show.calledCueIds.push(cue.id);
  show.nextCueId = show.cues[index+1]?.id ?? null;
  commit({type:'call', id:cue.id, wasCalled});
  if (go.disabled) undo.focus();
}
function jump(id) {
  const from = show.nextCueId;
  show.nextCueId = id;
  mobileView('desk');
  commit({type:'jump',id,from});
  go.focus({preventScroll:true});
}
function relocate(index, to) {
  const [cue] = show.cues.splice(index,1);
  show.cues.splice(to,0,cue);
}
function undoLast() {
  const entry = show.history.pop();
  if (!entry) return;
  const {id,type} = entry;
  if (type === 'call') {
    if (!entry.wasCalled) show.calledCueIds = show.calledCueIds.filter(c => c !== id);
    show.nextCueId = id;
  } else if (type === 'jump') {
    show.nextCueId = entry.from;
  } else {
    const index = at(id);
    Object.assign(show.cues[index],entry.fields);
    relocate(index,entry.index);
  }
  refresh(entry);
  feedback('Undone · ' + historyTitle(entry));
}

function openEditor(id) {
  editing = id;
  const n = at(id), cue = show.cues[n];
  one('#edit-title').textContent = 'Edit ' + cueName(cue);
  one('#edit-meta').textContent = 'Scene ' + cue.scene + ' · ' + cue.id;
  for (const name of ['trigger','action','note']) form.elements[name].value = cue[name];
  position.value = n + 1;
  position.max = show.cues.length;
  updatePlace();
  editor.showModal();
  one('.form-body').scrollTop = 0;
}
function updatePlace() {
  const n = position.valueAsNumber - 1;
  one('#move-up').disabled = !position.validity.valid || n === 0;
  one('#move-down').disabled = !position.validity.valid || n >= show.cues.length - 1;
  const others = show.cues.filter(c => c.id !== editing);
  one('#neighbors').textContent = !position.validity.valid ? 'Enter 1 to ' + show.cues.length :
    [others[n-1] && 'After ' + cueName(others[n-1]), others[n] && 'Before ' + cueName(others[n])].filter(Boolean).join('  ·  ');
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const id = editing, index = at(id), cue = show.cues[index], fields = {};
  for (const key of ['trigger','action','note']) {
    const value = form.elements[key].value;
    if (value !== cue[key]) {
      fields[key] = cue[key];
      cue[key] = value;
    }
  }
  const to = position.valueAsNumber - 1, moved = index !== to, edited = Object.keys(fields).length > 0;
  const fromSheet = sheet.contains(editorOrigin);
  editor.close();
  if (!edited && !moved) return;
  if (moved) relocate(index, to);
  commit({type: moved ? (edited ? 'revise' : 'move') : 'edit', id, index, fields});
  if (fromSheet) (revealRow(id)?.querySelector('.sheet-edit') || query).focus({preventScroll:true});
  feedback(cueName(cue) + (moved ? ' moved to #' + (to+1) : ' updated'));
});
position.addEventListener('input', updatePlace);
one('#move-up').onclick = () => {position.stepDown(); updatePlace()};
one('#move-down').onclick = () => {position.stepUp(); updatePlace()};
one('#cancel').onclick = () => editor.close();

function download(type) {
  const keys = ['id','scene','department','number','trigger','action','note'];
  const cell = v => '"' + String(v).replaceAll('"','""') + '"';
  const file = type === 'json' ? JSON.stringify(show,null,2) :
    [keys.join(','), ...show.cues.map(c => keys.map(k => cell(c[k])).join(','))].join('\r\n') + '\r\n';
  const mime = type === 'json' ? 'application/json' : 'text/csv;charset=utf-8';
  const url = URL.createObjectURL(new Blob([file],{type:mime}));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = show.show.title + '.' + type;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function load(data) {
  show = data;
  one('#show-title').textContent = show.show.title;
  document.title = show.show.title + ' — Cue desk';
  one('#revision').textContent = show.show.revision || '';
  department.replaceChildren(new Option('All depts',''));
  for (const name of new Set(show.cues.map(c => c.department))) department.add(new Option(name,name));
  mobileView('desk');
  one('main').hidden = false;
  one('.desk-scroll').scrollTop = 0;
  one('#sheet-scroll').scrollTop = 0;
  resetFilters();
  renderDesk();
  persist();
}
one('#open-file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const data = readShow(await file.text());
    notice('');
    load(data);
    feedback('Opened ' + show.show.title);
  } catch {
    notice('Invalid show JSON. Your current show is unchanged.');
  }
};
const relocateFileTools = () => {
  if (narrow.matches) one('#file-list').append(fileTools);
  else {
    fileMenu.close();
    one('.masthead').append(fileTools);
  }
};
relocateFileTools();
narrow.addEventListener('change', relocateFileTools);
one('#files').onclick = () => fileMenu.showModal();
one('#close-files').onclick = () => fileMenu.close();
fileTools.onclick = event => {
  const action = event.target.closest('button')?.dataset.op;
  if (!action) return;
  fileMenu.close();
  if (action === 'open') one('#open-file').click();
  else download(action);
};
one('#switch').onclick = () => {
  const open = !document.body.classList.contains('show-sheet');
  mobileView(open ? 'sheet':'desk');
  if (open) revealRow(show.nextCueId);
};
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.edit || button.id === 'edit-active') {
    editorOrigin = button;
    openEditor(button.dataset.edit || show.nextCueId);
  } else if (button.dataset.jump) jump(button.dataset.jump);
  else if (button.id === 'choose') {
    mobileView('sheet');
    resetFilters();
    query.focus();
  }
});
go.onclick = callNext;
undo.onclick = one('#sheet-undo').onclick = undoLast;
query.oninput = department.onchange = () => {renderSheet(); one('#sheet-scroll').scrollTop = 0};
one('#clear').onclick = () => {resetFilters(); query.focus()};
document.addEventListener('keydown', event => {
  if (!show || event.defaultPrevented || editor.open || fileMenu.open || event.isComposing ||
      event.target.closest('input,textarea,select,[contenteditable]')) return;
  if (event.repeat && event.target === go && ['Enter',' '].includes(event.key)) event.preventDefault();
  if (event.repeat || event.altKey || event.shiftKey) return;
  if (event.key.toLowerCase() === 'g' && !event.ctrlKey && !event.metaKey && go.getClientRects().length) {
    event.preventDefault();
    callNext();
  } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    undoLast();
  }
});

async function start() {
  let saved;
  try {saved = localStorage.getItem(storageKey)} catch {}
  if (saved) {
    try {load(readShow(saved)); return} catch {notice('Unable to read the saved show. Opening the original sheet.')}
  }
  const response = await fetch('show.json');
  load(readShow(await response.text()));
}
start().catch(() => notice('Could not open show.json. Use Open JSON to load a show.'));

