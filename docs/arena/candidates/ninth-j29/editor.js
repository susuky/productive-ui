'use strict';
const el = id => document.getElementById(id);
const target = el('target'), search = el('search'), filter = el('filter');
const phone = matchMedia('(max-width: 760px)');
const storageKey = 'gallery-desk/current-v1', reviewKey = 'gallery-desk/review-v1';
const commandKey = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
const scopes = {unfinished:'Unfinished', all:'All', draft:'Draft', empty:'Empty', approved:'Approved'};
let catalog, selected, visible = [], past = [], future = [], edits = new Map(), submitted = false;

function node(tag, text, className) {
  const result = document.createElement(tag);
  if (text != null) result.textContent = text;
  if (className) result.className = className;
  return result;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + name);
  svg.classList.add('ic');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}
function language(locale) {
  try { return new Intl.DisplayNames('en',{type:'language'}).of(locale); }
  catch { return locale; }
}
const current = () => catalog.entries[selected];
const currentRow = () => el('rows').querySelector('[aria-current="true"]');
const isReading = () => !phone.matches || document.body.classList.contains('reading');
const projectID = data => [data.project,data.locale,data.edition].join(' · ');

// Working text stays outside the portable catalog until Save draft or Approve.
function remember() {
  localStorage.setItem(reviewKey,JSON.stringify({
    project:projectID(catalog), key:current()?.key, edits:[...edits],
    filter:filter.value, query:search.value
  }));
}
function save() {
  localStorage.setItem(storageKey, JSON.stringify(catalog));
}
function readCatalog(data,resume=false) {
  catalog = data;
  past = []; future = [];
  const last = resume && JSON.parse(localStorage.getItem(reviewKey));
  const state = last?.project === projectID(data) ? last : null;
  edits = new Map(state?.edits);
  selected = data.entries.findIndex(e => e.key === state?.key);
  search.value = state?.query ?? '';
  filter.value = state?.filter ?? (data.entries.some(e => e.status !== 'approved') ? 'unfinished' : 'all');
  el('project').textContent = el('project').title = data.project;
  el('language').textContent = el('to').textContent = language(data.locale);
  el('locale').textContent = target.lang = data.locale;
  el('targetLocale').textContent = data.locale;
  document.title = data.project + ' · ' + data.locale + ' · Gallery Desk';
  document.body.classList.remove('reading');
  save();
  displayList();
}
function setStatus(badge,status) {
  badge.className = 'badge ' + status;
  badge.textContent = scopes[status];
}
function makeRow(index) {
  const entry = catalog.entries[index];
  const li = node('li');
  const row = node('button', null, 'row');
  row.tabIndex = selected === index ? 0 : -1;
  row.setAttribute('aria-current',String(selected === index));
  const info = node('span',null,'info');
  const key = node('span',entry.key,'row-key');
  key.title = entry.key;
  const status = node('span');
  setStatus(status,entry.status);
  info.append(key,status);
  const value = node('span',null,'row-value');
  value.lang = catalog.locale;
  value.dir = 'auto';
  row.append(info,node('span',entry.source,'row-source'),value);
  row.onclick = () => openEntry(index);
  li.append(row);
  updateRow(row,index);
  return li;
}
function updateRow(row,index) {
  const entry = catalog.entries[index];
  const text = edits.get(entry.key) ?? entry.target;
  row.querySelector('.row-value').textContent = text || '—';
  row.querySelector('.row-key').textContent = entry.key + (edits.has(entry.key) ? ' · Editing' : '');
  row.setAttribute('aria-label','Edit ' + entry.key + ', ' + scopes[entry.status] + ', ' + entry.source + ', ' + text);
}
function inScope(entry,status) {
  return status === 'unfinished' ? entry.status !== 'approved' : status === 'all' || status === entry.status;
}
function displayList({after,focus=false,afterHistory=false} = {}) {
  const entries = catalog.entries;
  const query = search.value.trim().toLowerCase();
  const matches = [];
  let approved = 0;
  entries.forEach((entry,i) => {
    if (entry.status === 'approved') approved++;
    if (!query || [entry.key,entry.source,entry.target,edits.get(entry.key)].some(s => s?.toLowerCase().includes(query))) matches.push(i);
  });
  for (const option of filter.options) {
    const count = matches.filter(i => inScope(entries[i],option.value)).length;
    option.textContent = scopes[option.value] + ' (' + count + ')';
  }
  visible = matches.filter(i => inScope(entries[i],filter.value));
  if (after !== undefined) selected = visible.find(i => i > after) ?? visible[0];
  if (!visible.includes(selected)) {
    selected = afterHistory ? visible.find(i => i > selected) ?? visible[0] : visible[0];
  }
  const total = entries.length;
  el('count').textContent = approved + ' of ' + total + ' approved';
  el('bar').max = total || 1;
  el('bar').value = approved;
  el('percent').textContent = (total ? Math.round(approved*100/total) : 0) + '%';
  el('undo').disabled = !past.length;
  el('redo').disabled = !future.length;
  el('rows').replaceChildren(...visible.map(makeRow));
  el('rows').hidden = el('launch').hidden = el('editor').hidden = !visible.length;
  el('finished').hidden = el('noResults').hidden = !!visible.length;
  el('back').querySelector('span').textContent = filter.value === 'all' ? 'Messages' : scopes[filter.value];
  el('review').querySelector('span').textContent = filter.value === 'unfinished' ?
    'Review unfinished (' + visible.length + ')' : 'Review ' + visible.length + (visible.length === 1 ? ' message' : ' messages');
  if (visible.length) return renderEntry(focus);
  const done = total && approved === total && !query && filter.value === 'unfinished';
  const reviewMore = !query && filter.value !== 'unfinished' && approved < total;
  const headline = done ? 'All translations approved' : query ? 'No matching messages' : 'No ' + scopes[filter.value].toLowerCase() + ' messages';
  el('finished').querySelector('h2').textContent = headline;
  el('finished').querySelector('p').textContent = done ? catalog.project + ' · ' + language(catalog.locale) :
    query ? 'Try a different search or status.' : el('count').textContent;
  el('finished').querySelector('svg').style.display = done ? '' : 'none';
  el('continue').textContent = done ? 'Download visitor language pack' : reviewMore ? 'Review unfinished' : 'Show all messages';
  el('continue').onclick = () => done ? publish() : showScope(reviewMore ? 'unfinished' : 'all');
  el('noResults').querySelector('strong').textContent = headline;
  el('reset').onclick = () => showScope('all');
  if (focus) (isReading() ? el('continue') : el('reset')).focus();
  remember();
}
function showScope(status) {
  search.value = '';
  filter.value = status;
  displayList();
  if (visible.length) {
    if (isReading()) focusEditor();
    else currentRow().focus();
  }
}
function revealRow() {
  const row = currentRow();
  if (!row || !el('rows').clientHeight) return;
  const pane = el('rows').getBoundingClientRect();
  const box = row.getBoundingClientRect();
  if (box.top < pane.top) el('rows').scrollTop -= pane.top - box.top;
  if (box.bottom > pane.bottom) el('rows').scrollTop += box.bottom - pane.bottom;
}
function focusEditor() {
  if (phone.matches) {
    target.blur();
    el('key').tabIndex = -1;
    el('key').focus({preventScroll:true});
  } else {
    target.focus({preventScroll:true});
    target.setSelectionRange(target.value.length,target.value.length);
  }
}
function renderEntry(focus) {
  const entry = current();
  el('key').textContent = entry.key;
  setStatus(el('status'),entry.status);
  el('index').textContent = (visible.indexOf(selected)+1) + ' of ' + visible.length;
  for (const id of ['prev','next','skip']) el(id).disabled = visible.length < 2;
  el('source').replaceChildren();
  for (const token of entry.source.split(/(\{\w+\})/g)) {
    el('source').append(/^\{\w+\}$/.test(token) ? node('mark',token) : token);
  }
  el('note').textContent = entry.note;
  el('note').parentElement.hidden = !entry.note;
  target.value = edits.get(entry.key) ?? entry.target;
  target.scrollTop = 0;
  submitted = false;
  updateInput();
  el('approve').querySelector('span').textContent = visible.length > 1 ? 'Approve & next' : 'Approve';
  el('editor').querySelector('.body').scrollTop = 0;
  revealRow();
  remember();
  if (focus) focusEditor();
}
function openEntry(index, listFocus = false) {
  const old = currentRow();
  old.tabIndex = -1;
  old.setAttribute('aria-current','false');
  selected = index;
  const row = el('rows').children[visible.indexOf(index)].firstChild;
  row.tabIndex = 0;
  row.setAttribute('aria-current','true');
  if (!listFocus) document.body.classList.add('reading');
  renderEntry(!listFocus);
  if (listFocus) row.focus({preventScroll:true});
  el('announcement').textContent = current().key + ', ' + el('index').textContent;
}
function step(direction, listFocus = false) {
  if (visible.length < 2) return;
  const pos = visible.indexOf(selected);
  openEntry(visible[(pos+direction+visible.length)%visible.length], listFocus);
}
function backToList() {
  document.body.classList.remove('reading');
  revealRow();
  (currentRow() || filter).focus({preventScroll:true});
}

function tokens(text) {
  return text.match(/\{\w+\}/g) || [];
}
// Compare one occurrence at a time. Order may vary, multiplicity may not.
function differences() {
  const extra = tokens(target.value);
  const missing = [];
  for (const name of tokens(current().source)) {
    const i = extra.indexOf(name);
    if (i < 0) missing.push(name);
    else extra.splice(i,1);
  }
  return {missing,extra};
}
function insert(name) {
  target.setRangeText(name,target.selectionStart,target.selectionEnd,'end');
  target.focus();
  onInput();
}
function updateInput() {
  const entry = current();
  const dirty = edits.has(entry.key);
  el('cancel').hidden = !dirty;
  el('clear').disabled = !entry.target && !target.value;
  el('saved').querySelector('span').textContent = dirty ? 'Editing on device' : 'Saved on device';
  const {missing,extra} = differences();
  const slots = el('slots');
  slots.replaceChildren();
  for (const name of new Set(tokens(entry.source))) {
    const needed = missing.filter(t => t === name).length;
    const chip = node(needed ? 'button' : 'span',null,'slot' + (needed ? ' needed' : ''));
    chip.append(icon(needed ? 'plus' : 'check'),name + (needed > 1 ? ' ×' + needed : ''));
    if (needed) {
      chip.type = 'button';
      chip.setAttribute('aria-label','Insert ' + name);
      chip.title = 'Insert at cursor (Alt + P for first missing placeholder)';
      chip.onmousedown = event => event.preventDefault();
      chip.onclick = () => insert(name);
    }
    slots.append(chip);
  }
  el('placeholders').hidden = !slots.childElementCount;
  const errors = [];
  if (!target.value.trim() && submitted) errors.push('Enter a translation or choose Clear.');
  else if (submitted || extra.length) {
    if (missing.length) errors.push('Missing ' + missing.join(', ') + '.');
    if (extra.length) errors.push('Remove extra ' + extra.join(', ') + '.');
  }
  el('problem').textContent = errors.join(' ');
  target.setAttribute('aria-invalid',String(!!errors.length));
}
function onInput() {
  const entry = current();
  if (target.value === entry.target) edits.delete(entry.key);
  else edits.set(entry.key,target.value);
  updateRow(currentRow(),selected);
  updateInput();
  remember();
}
function saveEntry(status) {
  const entry = current();
  const value = status === 'empty' ? '' : target.value.trim();
  const {missing,extra} = differences();
  if ((!value && status !== 'empty') || (status === 'approved' && (missing.length || extra.length))) {
    submitted = true;
    updateInput();
    target.focus({preventScroll:true});
    el('problem').scrollIntoView({block:'nearest'});
    return;
  }
  edits.delete(entry.key);
  if (entry.target !== value || entry.status !== status) {
    past.push({catalog,selected});
    future = [];
    const entries = catalog.entries.slice();
    entries[selected] = {...entry,target:value,status};
    catalog = {...catalog,entries};
    save();
  }
  const action = {approved:'Approved',draft:'Draft saved',empty:'Cleared'}[status];
  displayList({after:status === 'empty' ? undefined : selected,focus:true});
  el('announcement').textContent = action + ' ' + entry.key + '. ' +
    (visible.length ? 'Now editing ' + current().key : el('finished').querySelector('h2').textContent);
}
function changeHistory(from,to,action) {
  if (!from.length) return;
  const change = from.pop();
  to.push({catalog,selected:change.selected});
  catalog = change.catalog;
  selected = change.selected;
  const entry = current();
  if (edits.get(entry.key) === entry.target) edits.delete(entry.key);
  save();
  displayList({focus:isReading(),afterHistory:true});
  el('announcement').textContent = action + ' ' + entry.key + '. ' + scopes[entry.status];
}
function download(data,name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download = name + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1500);
}
function publish() {
  const strings = Object.fromEntries(catalog.entries.map(e => [e.key,e.status === 'approved' ? e.target : e.source]));
  download({locale:catalog.locale,strings},catalog.locale+'-visitor');
}
el('open').onclick = () => el('file').click();
el('copy').onclick = () => download(catalog,catalog.locale+'-catalog');
el('publish').onclick = publish;
el('file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let data;
  try { data = JSON.parse(await file.text()); }
  catch { return alert('Choose a Gallery Desk catalog.'); }
  if (data?.format !== 'gallery-catalog/1' || !Array.isArray(data.entries)) return alert('Choose a Gallery Desk catalog.');
  if (edits.size && !confirm('Open this catalog and discard unsubmitted edits?')) return;
  readCatalog(data);
};

search.oninput = () => displayList();
filter.onchange = () => displayList();
target.oninput = onInput;
el('editor').onsubmit = event => { event.preventDefault(); saveEntry('approved'); };
el('draft').onclick = () => saveEntry('draft');
el('clear').onclick = () => saveEntry('empty');
el('cancel').onclick = () => {
  edits.delete(current().key);
  updateRow(currentRow(),selected);
  renderEntry(true);
};
el('prev').onclick = () => step(-1);
el('next').onclick = el('skip').onclick = () => step(1);
el('back').onclick = backToList;
el('review').onclick = () => openEntry(selected);
el('undo').onclick = () => changeHistory(past,future,'Undid');
el('redo').onclick = () => changeHistory(future,past,'Redid');
el('help').onclick = () => el('shortcuts').showModal();
el('close').onclick = () => el('shortcuts').close();
function menu(open) {
  el('more').setAttribute('aria-expanded',String(open));
  el('actions').classList.toggle('open',open);
}
el('more').onclick = () => menu(!el('actions').classList.contains('open'));
document.addEventListener('click', e => {
  if (!el('more').contains(e.target)) menu(false);
});
phone.addEventListener('change', () => { menu(false); revealRow(); });
for (const kbd of document.querySelectorAll('[data-key]')) kbd.textContent = commandKey + ' ' + kbd.dataset.key;

document.addEventListener('keydown', event => {
  if (!catalog || event.isComposing || event.keyCode === 229 || el('shortcuts').open) return;
  const key = event.key.toLowerCase();
  const mod = event.ctrlKey || event.metaKey;
  const text = event.target === target || event.target === search;
  const row = event.target.closest('.row');
  const editor = visible.length && isReading() && event.target !== search && event.target !== filter;
  function act(fn) {
    event.preventDefault();
    if (!event.repeat) fn();
  }
  function find() {
    document.body.classList.remove('reading');
    search.focus();
    search.select();
  }
  if (mod && key === 'k') return act(find);
  if (mod && (key === 'z' || key === 'y')) {
    if (event.target === search || (event.target === target && edits.has(current()?.key))) return;
    return act(() => el(key === 'y' || event.shiftKey ? 'redo' : 'undo').click());
  }
  if (editor && mod && key === 'enter') return act(() => saveEntry('approved'));
  if (editor && mod && key === 's') return act(() => saveEntry('draft'));
  if (editor && event.altKey && key === 'p') return act(() => el('slots').querySelector('button')?.click());
  if (editor && event.altKey && (key === 'arrowdown' || key === 'arrowup')) return act(() => step(key === 'arrowup' ? -1 : 1));
  if (key === 'escape') {
    if (el('actions').classList.contains('open')) return act(() => { menu(false); el('more').focus(); });
    if (event.target === search && search.value) return;
    if (editor && event.target === target && !el('cancel').hidden) return act(() => el('cancel').click());
    return act(backToList);
  }
  if (mod || event.altKey) return;
  if (event.target === search && key === 'enter' && visible.length) return act(() => openEntry(selected));
  if (text) return;
  if (key === '/') return act(find);
  if (key === '?') return act(() => el('help').click());
  if (row && (key === 'arrowup' || key === 'arrowdown')) return act(() => step(key === 'arrowup' ? -1 : 1,true));
  if (key === 'enter' && event.target === document.body && visible.length) return act(() => openEntry(selected));
});

const saved = localStorage.getItem(storageKey);
if (saved) readCatalog(JSON.parse(saved),true);
else fetch('catalogs/zh-Hant.json').then(r => r.json()).then(data => readCatalog(data));
