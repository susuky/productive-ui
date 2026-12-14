'use strict';

const $ = id => document.getElementById(id);
const editor = $('editor');
const menu = $('file-menu');
const query = $('query');
const position = $('position');
const storageKey = 'paper-window.desk.v1:' + new URL('.', location.href).pathname;
const mobile = matchMedia('(max-width: 800px)');
const textFields = ['trigger', 'action', 'note'];
let show;
let filter = 'All';
let editId;
let notifyTimer;
let onSheet = false;

const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const nameOf = cue => cue.department + ' ' + cue.number;
const placeOf = id => show.cues.findIndex(cue => cue.id === id);
const cueAt = id => show.cues[placeOf(id)];
const dept = cue => Object.hasOwn(art, cue.department) ? cue.department : '';
const called = cue => show.calledCueIds.includes(cue.id);
const num = i => String(i+1).padStart(2,'0');
const sceneOf = cue => cue.scene === 'Bows' ? cue.scene : 'Scene ' + cue.scene;
const lastAction = () => show.history.at(-1);

for (const i of document.querySelectorAll('[data-icon]')) i.outerHTML = icon(i.dataset.icon);
for (const button of document.querySelectorAll('[data-close]')) {
  button.onclick = () => button.closest('dialog').close();
}

function notify(message) {
  clearTimeout(notifyTimer);
  $('message').textContent = message;
  $('message').hidden = false;
  notifyTimer = setTimeout(() => $('message').hidden = true, 2600);
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(show));
    $('saved').innerHTML = icon('saved') + 'Saved locally';
    $('saved').classList.remove('warning');
  } catch {
    $('saved').textContent = 'Unsaved';
    $('saved').classList.add('warning');
    notify('Storage full or unavailable. Save your show with Files → Download show.');
  }
}

function renderDesk() {
  const i = placeOf(show.nextCueId);
  const cue = show.cues[i];
  const later = i < 0 ? [] : show.cues.slice(i+1,i+3);
  const total = show.cues.length;
  const count = show.calledCueIds.length;
  const latest = lastAction();
  $('go').disabled = !cue;
  $('undo').disabled = !latest;
  $('undo').title = latest ? `Undo ${latest.type} · ${nameOf(cueAt(latest.id))} (Ctrl+Z)` : 'Nothing to undo';
  $('count').innerHTML = `<span class="count-text"><strong>${count}</strong> / ${total} called</span>
      <span class="sheet-next">${cue ? 'Next · '+escapeText(nameOf(cue)) : 'End of sheet'}</span>`;
  $('ticks').innerHTML = show.cues.map(c => `<i class="${called(c)?'done ':''}${c.id===show.nextCueId?'current':''}"></i>`).join('');
  if (!cue) {
    $('active').innerHTML = `<div class="end"><div class="endmark">${icon('tick')}</div>
      <h2>End of sheet</h2><p>${count} of ${total} cues called</p>
      <button class="secondary" id="return">${icon('sheet')}Choose another cue</button></div>`;
    $('return').onclick = () => {
      clearSearch();
      changeView(true);
      if (!mobile.matches) query.focus();
    };
    $('upcoming').innerHTML = '';
    return;
  }
  $('active').innerHTML = `<div class="eyebrow">
      <strong>Next cue</strong><span>${escapeText(sceneOf(cue))}</span><span class="cue-id">${escapeText(cue.id)}</span>
      <button id="edit-next" type="button" class="plain" aria-label="Edit ${escapeText(nameOf(cue))}">${icon('edit')}Edit</button>
    </div>
    <div class="hero ${dept(cue)} ${nameOf(cue).length > 5 ? "long" : ""}"><h2>${escapeText(nameOf(cue))}</h2>${drawing(dept(cue))}</div>
    <dl>
      <dt>Trigger</dt><dd id="call-trigger">${escapeText(cue.trigger)}</dd>
      <dt>Action</dt><dd id="call-action">${escapeText(cue.action)}</dd>
    </dl>
    ${cue.note ? `<div class="note">${icon('note')}<p>${escapeText(cue.note)}</p></div>` : ''}`;
  $('edit-next').onclick = () => edit(cue.id,true);
  $('upcoming').innerHTML = `<h3>Following</h3>` + (later.length ? later.map(c =>
    `<div class="preview">
      <span class="cue-label ${dept(c)}">${icon(dept(c))}${escapeText(nameOf(c))}</span>
      <div><strong>${escapeText(c.trigger)}</strong><span>${escapeText(c.action)}</span></div>
    </div>`
  ).join('') : '<p class="last">This is the last cue.</p>');
}

function renderList() {
  const term = query.value.trim().toLowerCase().replace(/\s+/g, ' ');
  const search = term.split(' ');
  const labelSearch = /^(?:(lx|snd|fly) )?\d+(\.\d*)?$/.test(term);
  const html = show.cues.map((cue,i) => {
    if (filter !== 'All' && cue.department !== filter) return '';
    const words = [cue.id, sceneOf(cue), nameOf(cue), cue.trigger, cue.action, cue.note].join(' ').toLowerCase();
    const labelMatch = (' ' + nameOf(cue).toLowerCase()).includes(' ' + term);
    if (labelSearch ? !labelMatch : !search.every(word => words.includes(word))) return '';
    const next = cue.id === show.nextCueId;
    const done = called(cue);
    const label = escapeText(nameOf(cue));
    const id = escapeText(cue.id);
    return `<div role="listitem" class="row columns${next?' selected':''}${done?' called':''}" data-index="${i}" ${next?'aria-current="step"':''}>
      <span class="ordinal" title="Position ${i+1}">${done ? '<span aria-label="Called" title="Called">'+icon('tick')+'</span>' : num(i)}</span>
      <div class="label-cell"><strong class="cue-label ${dept(cue)}">${icon(dept(cue))}${label}</strong><small>${id}</small></div>
      <div class="summary"><strong>${escapeText(cue.trigger)}</strong><span>${escapeText(cue.action)}</span></div>
      <span class="scene">${escapeText(cue.scene)}</span>
      <button type="button" class="choose" aria-label="${next?'Next cue':'Set next'} ${label}, ${id}" title="${next?'Next cue':'Set next'} · ${label}" ${next?'disabled':''}>${next?'Next':icon('arrow')}</button>
      <button class="icon edit-row" type="button" aria-label="Edit ${label}, ${id}" title="Edit or move ${label}">${icon('edit')}</button>
    </div>`;
  }).join('');
  $('rows').innerHTML = html || `<div class="empty"><h3>No matching cues</h3><button class="secondary" id="clear">Clear filters</button></div>`;
  if (!html) $('clear').onclick = () => {clearSearch();query.focus()};
}

function reveal(id) {
  const row = $('rows').querySelector('[data-index="' + placeOf(id) + '"]');
  if (row) {
    const bounds = $('rows').getBoundingClientRect();
    const pos = row.getBoundingClientRect();
    if (pos.bottom > bounds.bottom - pos.height || pos.top < bounds.top)
      row.scrollIntoView({block:'center'});
  }
  return row;
}

function changeView(sheetVisible) {
  onSheet = sheetVisible;
  document.body.classList.toggle('sheet-mode',sheetVisible);
  $('switch').innerHTML = sheetVisible ? icon('back')+'Desk' : icon('sheet')+'Sheet';
  $('switch').setAttribute('aria-label',sheetVisible ? 'Calling desk' : 'Cue sheet');
  if (sheetVisible) reveal(show.nextCueId);
}

function update(follow = true) {
  persist();
  renderDesk();
  renderList();
  if (follow) {
    $('details').scrollTop = 0;
    reveal(show.nextCueId);
  }
}

function call() {
  const i = placeOf(show.nextCueId);
  if (i < 0) return;
  const cue = show.cues[i];
  $('message').hidden = true;
  show.history.push({type:'call', id:cue.id, alreadyCalled:called(cue)});
  if (!called(cue)) show.calledCueIds.push(cue.id);
  show.nextCueId = show.cues[i+1]?.id ?? null;
  update();
}

function selectNext(id) {
  if (show.nextCueId !== id) {
    show.history.push({type:'selection', id, previous:show.nextCueId});
    show.nextCueId = id;
    update();
  }
  if (mobile.matches) changeView(false);
  $('go').focus({preventScroll:true});
}

function move(id, index) {
  const [cue] = show.cues.splice(placeOf(id),1);
  show.cues.splice(index,0,cue);
}

function undo() {
  const step = show.history.pop();
  if (!step) return;
  const cue = cueAt(step.id);
  switch (step.type) {
    case 'call':
      if (!step.alreadyCalled) show.calledCueIds = show.calledCueIds.filter(id => id !== step.id);
      show.nextCueId = step.id;
      break;
    case 'selection':
      show.nextCueId = step.previous;
      break;
    case 'edit':
    case 'move':
      Object.assign(cue,step.before);
      move(step.id,step.index);
      break;
  }
  update();
  if (step.type === 'edit' || step.type === 'move') reveal(step.id);
  notify('Undid ' + step.type + ' · ' + nameOf(cue));
}

function edit(id, fromDesk = false) {
  editor.dataset.fromDesk = String(fromDesk);
  editId = id;
  const cue = cueAt(id);
  $('edit-title').textContent = 'Edit ' + nameOf(cue);
  $('edit-meta').textContent = sceneOf(cue) + ' · ' + id;
  for (const field of textFields) $(field).value = cue[field];
  position.replaceChildren(...show.cues.map((c,i) => new Option((i+1)+' of '+show.cues.length, i)));
  position.selectedIndex = placeOf(id);
  moveControls();
  editor.showModal();
  editor.querySelector('.fields').scrollTop = 0;
}

function moveControls() {
  $('before').disabled = position.selectedIndex === 0;
  $('after').disabled = position.selectedIndex === show.cues.length-1;
}
$('before').onclick = () => {position.selectedIndex--;moveControls()};
$('after').onclick = () => {position.selectedIndex++;moveControls()};
position.onchange = moveControls;

$('edit-form').onsubmit = event => {
  event.preventDefault();
  const cue = cueAt(editId);
  const index = placeOf(editId);
  const moved = index !== position.selectedIndex;
  const before = {};
  for (const field of textFields) {
    if (cue[field] !== $(field).value) {
      before[field] = cue[field];
      cue[field] = $(field).value;
    }
  }
  const fromDesk = editor.dataset.fromDesk === 'true';
  editor.close();
  if (moved || Object.keys(before).length) {
    show.history.push({type:moved ? 'move' : 'edit', id:editId, index, before});
    if (moved) move(editId,position.selectedIndex);
    update(false);
    const row = reveal(editId);
    if (fromDesk || !row) $('edit-next')?.focus({preventScroll:true});
    else row.querySelector('.edit-row').focus({preventScroll:true});
    notify('Saved · ' + nameOf(cue) + (moved ? ' · Position ' + (placeOf(editId)+1) : ''));
  }
};

function clearSearch() {
  query.value = '';
  setFilter('All');
}

function setFilter(selected) {
  filter = selected;
  for (const b of $('filter').children) b.setAttribute('aria-pressed',String(b.textContent === filter));
  renderList();
  $('rows').scrollTop = 0;
  if (!query.value && filter === 'All') reveal(show.nextCueId);
}

$('filter').onclick = event => {
  const button = event.target.closest('button');
  if (button) setFilter(button.textContent);
};
query.oninput = () => setFilter(filter);
$('switch').onclick = () => changeView(!onSheet);
$('rows').onclick = event => {
  const row = event.target.closest('.row');
  if (!row) return;
  const id = show.cues[row.dataset.index].id;
  if (event.target.closest('.edit-row')) edit(id);
  else selectNext(id);
};
$('go').onclick = call;
$('undo').onclick = undo;

document.addEventListener('keydown',event => {
  if (event.isComposing || event.altKey || event.defaultPrevented || editor.open || menu.open) return;
  if (event.target.matches('input, textarea, select') || event.target.isContentEditable) return;
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey) {
    if (key === 'z' && !event.shiftKey) {
      event.preventDefault();
      if (!event.repeat) undo();
    }
    return;
  }
  if (event.shiftKey) return;
  if (key === 'g') {
    event.preventDefault();
    if (!event.repeat) call();
  } else if (key === '/') {
    event.preventDefault();
    if (mobile.matches) changeView(true);
    query.focus();
    query.select();
  } else if (key === 'escape' && onSheet) changeView(false);
  if (event.repeat && event.target === $('go') && key === 'enter') event.preventDefault();
});

function download(ext, content, type) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], {type}));
  link.download = show.show.title + (ext === 'csv' ? ' - Cue sheet' : ' - Rehearsal') + '.' + ext;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  menu.close();
}

function exportSheet() {
  const fields = ['id','scene','department','number','trigger','action','note'];
  const quote = v => '"' + String(v).replaceAll('"','""') + '"';
  const rows = show.cues.map(cue => fields.map(field => quote(cue[field])).join(','));
  download('csv', fields.join(',') + '\r\n' + rows.join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
}

$('files').onclick = () => {
  $('file-error').hidden = true;
  menu.showModal();
};
$('download').onclick = () => download('json', JSON.stringify(show,null,2), 'application/json');
$('export').onclick = exportSheet;
$('open').onclick = () => {
  $('source').value = '';
  $('source').click();
};

function readShow(source) {
  const data = JSON.parse(source);
  const ids = new Set(data.cues.map(cue => cue.id));
  const exists = id => id === null || ids.has(id);
  if (!data.show?.title || !data.cues.length || ids.size !== data.cues.length ||
      !data.cues.every(c => c.id && ['scene','department','number',...textFields].every(key => typeof c[key]==='string')) ||
      !exists(data.nextCueId) || !data.calledCueIds.every(id => ids.has(id)) ||
      !data.history.every(s => ids.has(s.id) && ['call','selection','edit','move'].includes(s.type))) {
    throw new Error('Invalid show');
  }
  return data;
}

function start(data) {
  show = data;
  $('title').textContent = show.show.title;
  document.title = show.show.title + ' · Cue desk';
  $('revision').textContent = show.show.revision;
  changeView(false);
  clearSearch();
  update();
}

$('source').onchange = async () => {
  const file = $('source').files[0];
  if (!file) return;
  try {
    const imported = readShow(await file.text());
    menu.close();
    start(imported);
    notify('Opened · ' + show.show.title);
  } catch {
    $('file-error').textContent = 'Could not open this file. Choose a show JSON file.';
    $('file-error').hidden = false;
  }
};

async function load() {
  let stored;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) stored = readShow(saved);
  } catch {
    notify('Could not read the saved rehearsal.');
  }
  start(stored || await fetch('./show.json').then(response => response.json()));
}
load();

