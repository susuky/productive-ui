'use strict';

const el = id => document.getElementById(id);
const storageKey = 'gallery-desk/current-v1';
const sessionKey = 'gallery-desk/review-v1';
const phone = matchMedia('(max-width:760px)');
const target = el('target'), rows = el('rows'), search = el('search'), filter = el('filter');
const labels = {unfinished:'Unfinished', all:'All', empty:'Empty', draft:'Draft', approved:'Approved'};
let catalog, current = -1, visible = [], editing = false, past = [], future = [];
let buffers = new Map(), positions = new Map();
let composing = false, textChanged = false;
const entry = () => catalog.entries[current];
const reviewing = () => current >= 0 && (!phone.matches || editing);
const valueAt = i => buffers.get(i) ?? catalog.entries[i].target;

function status(message = 'Saved on device', quiet = false) {
  document.body.classList.remove('dirty');
  el('saved').className = quiet ? 'quiet' : '';
  if (el('saved').textContent !== message) el('saved').textContent = message;
}
function notice(message = '', retry) {
  const box = el('notice');
  box.hidden = !message;
  box.textContent = message;
  if (!message) return;
  const button = document.createElement('button');
  button.textContent = retry ? 'Retry' : 'Dismiss';
  button.onclick = retry || (() => notice());
  box.append(button);
}
function ask(question, explanation, action, proceed) {
  const box = el('confirm');
  el('question').textContent = question;
  el('explain').textContent = explanation;
  el('accept').textContent = action;
  box.returnValue = 'cancel';
  box.onclose = () => { if (box.returnValue === 'ok') proceed(); };
  box.showModal();
}
function valid(data) {
  return data?.format === 'gallery-catalog/1' && typeof data.locale === 'string'
    && typeof data.project === 'string' && Array.isArray(data.entries)
    && data.entries.every(e => typeof e?.key === 'string' && typeof e.source === 'string'
      && typeof e.target === 'string' && ['draft','empty','approved'].includes(e.status));
}
function language() {
  try { return new Intl.DisplayNames(['en'], {type:'language'}).of(catalog.locale); }
  catch { return catalog.locale; }
}
function remember() {
  if (!catalog) return;
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify({
      project:catalog.project, locale:catalog.locale, edition:catalog.edition,
      current, editing, search:search.value, filter:filter.value, scroll:rows.scrollTop,
      buffers:[...buffers], positions:[...positions], past, future
    }));
  } catch {
    if (buffers.size) status('Edits in memory only');
  }
}
function position() {
  if (current >= 0) positions.set(current, [target.selectionStart,target.selectionEnd,target.scrollTop]);
}
function load(data, restore = false) {
  catalog = data;
  past = []; future = []; buffers.clear(); positions.clear();
  current = -1; editing = false; search.value = '';
  filter.value = data.entries.some(e => e.status !== 'approved') ? 'unfinished' : 'all';
  let prior;
  if (restore) {
    try { prior = JSON.parse(sessionStorage.getItem(sessionKey)); } catch {}
    if (prior && prior.locale === data.locale && prior.project === data.project && prior.edition === data.edition) {
      current = prior.current; editing = prior.editing;
      search.value = prior.search; filter.value = prior.filter;
      past = prior.past; future = prior.future;
      buffers = new Map(prior.buffers); positions = new Map(prior.positions);
    } else prior = null;
  }
  el('project').textContent = catalog.project;
  el('locale').textContent = catalog.locale;
  el('language').textContent = language();
  target.lang = catalog.locale;
  notice(); status('Saved on device', true);
  refresh(current);
  rows.scrollTop = prior?.scroll ?? 0;
  if (editing) focusEntry();
  remember();
}

function matches(e,query) {
  return (filter.value === 'all' || filter.value === e.status ||
      (filter.value === 'unfinished' && e.status !== 'approved')) &&
    [e.key,e.source,e.target].some(t => t.toLowerCase().includes(query));
}
function node(tag,className,content) {
  const n = document.createElement(tag);
  n.className = className; n.textContent = content;
  return n;
}
function rowButton(i) { return el('entry-'+i); }
function renderRows() {
  const query = search.value.trim().toLowerCase();
  const counts = {draft:0,empty:0,approved:0,all:catalog.entries.length};
  const list = document.createDocumentFragment();
  visible = [];
  catalog.entries.forEach((e,i) => {
    counts[e.status]++;
    if (!matches(e,query)) return;
    visible.push(i);
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.id = 'entry-'+i;
    const meta = node('span','meta',e.key);
    meta.append(node('span','status '+e.status,e.status));
    button.append(meta, node('span','original',e.source));
    const translation = node('span','translated',e.target);
    translation.lang = catalog.locale;
    translation.dir = 'auto';
    button.append(translation);
    button.onclick = () => choose(i);
    row.append(button); list.append(row);
  });
  rows.replaceChildren(list);
  counts.unfinished = counts.draft + counts.empty;
  for (const option of filter.options) option.textContent = labels[option.value]+' ('+counts[option.value]+')';
  el('approved').textContent = counts.approved+' of '+counts.all+' approved';
  const bar = document.querySelector('progress');
  bar.max = counts.all || 1; bar.value = counts.approved;
  for (const i of buffers.keys()) preview(i);
  el('undo').disabled = !past.length;
  el('redo').disabled = !future.length;
  for (const [id,stack] of [['undo',past],['redo',future]]) {
    const description = (id === 'undo'?'Undo':'Redo') + (stack.length?' '+stack.at(-1).after.key:'');
    el(id).title = description;
    el(id).setAttribute('aria-label',description);
  }
  const none = !visible.length;
  el('nothing').hidden = !none;
  el('emptyView').hidden = !none;
  const complete = counts.all && !counts.unfinished && !query && filter.value === 'unfinished';
  const message = complete ? 'All translations approved' : query ? 'No matches' : 'No entries in this view';
  el('none').textContent = message;
  el('emptyView').querySelector('strong').textContent = complete ? 'Ready for visitors' : 'No entry selected';
  el('emptyView').querySelector('span').textContent = complete ?
    'Download the language pack for '+catalog.project+'.' : 'Change the status or search to see more entries.';
}
function preview(i) {
  const row = rowButton(i);
  if (!row) return;
  const text = row.querySelector('.translated');
  text.classList.toggle('unsaved',buffers.has(i));
  text.textContent = buffers.has(i) ? 'Unsaved · '+valueAt(i) : valueAt(i);
}
function markSelection() {
  for (const row of rows.querySelectorAll('button')) {
    const selected = row === rowButton(current);
    row.tabIndex = selected ? 0 : -1;
    if (selected) row.setAttribute('aria-current','true');
    else row.removeAttribute('aria-current');
  }
}
function reveal() {
  const row = rowButton(current);
  if (!row || !rows.clientHeight) return;
  const bounds = rows.getBoundingClientRect(), item = row.getBoundingClientRect();
  if (item.top < bounds.top || item.height > bounds.height) rows.scrollTop += item.top - bounds.top;
  else if (item.bottom > bounds.bottom) rows.scrollTop += item.bottom - bounds.bottom;
}
function refresh(preferred,forward = false) {
  renderRows();
  if (forward) current = visible.find(i => i > preferred) ?? visible[0] ?? -1;
  else current = visible.includes(preferred) ? preferred : visible[0] ?? -1;
  renderEditor();
}
function renderEditor() {
  if (current < 0) { editing = false; document.body.classList.remove('dirty'); }
  document.body.classList.toggle('editing',editing);
  el('editor').hidden = current < 0;
  markSelection();
  if (current < 0) return;
  const e = entry();
  el('key').textContent = e.key;
  el('key').setAttribute('aria-level',phone.matches ? '1' : '2');
  el('state').textContent = e.status;
  el('state').className = 'status '+e.status;
  const index = visible.indexOf(current);
  el('count').textContent = (index+1)+' / '+visible.length;
  el('prev').disabled = index === 0;
  el('next').disabled = index === visible.length-1;
  el('source').replaceChildren();
  for (const part of e.source.split(/(\{\w+\})/)) {
    if (/^\{\w+\}$/.test(part)) {
      const slot = node('button','slot',part);
      slot.title = 'Insert '+part;
      slot.setAttribute('aria-label',slot.title);
      slot.onclick = () => insert(part);
      el('source').append(slot);
    } else el('source').append(part);
  }
  el('note').textContent = e.note || '';
  target.value = valueAt(current);
  textChanged = false;
  const [start,end,scroll] = positions.get(current) ?? [target.value.length,target.value.length,0];
  target.setSelectionRange(start,end);
  target.scrollTop = scroll;
  el('body').scrollTop = 0;
  validation();
  document.body.classList.toggle('dirty',buffers.has(current));
}
function focusEntry() {
  if (current < 0) { el('reset').focus(); return; }
  reveal();
  if (phone.matches) {
    el('key').tabIndex = -1;
    el('key').focus({preventScroll:true});
  } else target.focus({preventScroll:true});
}
function choose(i) {
  if (i === undefined || !visible.includes(i)) return;
  position();
  editing = true; current = i;
  renderEditor(); focusEntry(); remember();
}
function leave() {
  position(); editing = false;
  document.body.classList.remove('editing');
  reveal();
  (rowButton(current) || search).focus({preventScroll:true});
  remember();
}
function filterRows() {
  position();
  editing = false;
  refresh(current);
  rows.scrollTop = 0;
  reveal(); remember();
}
function move(delta) { choose(visible[visible.indexOf(current)+delta]); }


function slots(text) { return text.match(/\{\w+\}/g) || []; }
function validation(submit = '') {
  const raw = target.value.trim();
  const expected = slots(entry().source), extra = slots(raw);
  const missing = expected.filter(slot => {
    const found = extra.indexOf(slot);
    if (found === -1) return true;
    extra.splice(found,1);
    return false;
  });
  let error = '';
  if (submit && !raw) error = 'Enter a translation or choose Clear.';
  else if (raw && (extra.length || missing.length)) {
    const parts = [];
    if (missing.length) parts.push('Missing '+missing.join(', '));
    if (extra.length) parts.push('Extra '+extra.join(', '));
    error = parts.join(' · ');
  }
  for (const slot of el('source').querySelectorAll('button')) {
    slot.classList.toggle('missing',missing.includes(slot.textContent));
  }
  const match = expected.length && !error ? (raw ? '✓ Placeholders match' : 'Tap a placeholder above to insert it.') : '';
  if (el('match').textContent !== match) el('match').textContent = match;
  if (el('problem').textContent !== error) el('problem').textContent = error;
  if (target.getAttribute('aria-invalid') !== String(!!error)) target.setAttribute('aria-invalid',String(!!error));
  el('clear').disabled = entry().status === 'empty' && !target.value;
  return !!raw && (!error || submit === 'draft');
}
function insert(slot) {
  target.focus({preventScroll:true});
  if (!document.execCommand('insertText',false,slot)) {
    target.setRangeText(slot,target.selectionStart,target.selectionEnd,'end');
    updateInput();
  }
}
function updateInput() {
  textChanged = true;
  if (target.value === entry().target) buffers.delete(current);
  else buffers.set(current,target.value);
  document.body.classList.toggle('dirty',buffers.has(current));
  validation(); position(); remember();
}
target.oninput = updateInput;
target.onblur = () => { position(); if (current >= 0) preview(current); };
target.onselect = position;
window.addEventListener('pagehide', () => { position(); remember(); });

function write(data, retry) {
  try {
    localStorage.setItem(storageKey,JSON.stringify(data));
    notice();
    return true;
  } catch {
    status('Not saved');
    notice('Could not save on this device. Check browser storage.',retry);
    return false;
  }
}
function replaceEntry(i,next,retry) {
  const entries = catalog.entries.slice();
  entries[i] = next;
  const updated = {...catalog,entries};
  if (!write(updated,retry)) return false;
  catalog = updated;
  return true;
}
function saveEntry(state) {
  if (!reviewing() || composing) return;
  if (state !== 'empty' && !validation(state)) {
    target.focus();
    el('problem').scrollIntoView({block:'nearest'});
    return;
  }
  const i = current, before = entry();
  const text = state === 'empty' ? '' : target.value.trim();
  if (state !== before.status || text !== before.target) {
    const after = {...before,target:text,status:state};
    if (!replaceEntry(i,after,() => { if (i === current && reviewing()) saveEntry(state); else choose(i); })) return;
    past.push({i,before,after});
    future = [];
  }
  buffers.delete(i); positions.delete(i);
  status(({approved:'Approved ',draft:'Saved draft ',empty:'Cleared '})[state]+before.key);
  if (state === 'empty') refresh(i);
  else refresh(i,true);
  focusEntry(); remember();
}
function historyChange(redo) {
  const from = redo ? future : past, to = redo ? past : future;
  if (!from.length || composing) return;
  position();
  const change = from.at(-1);
  const i = change.i, restored = redo ? change.after : change.before;
  if (!replaceEntry(i,restored,()=>historyChange(redo))) return;
  to.push(from.pop());
  if (!buffers.has(i)) positions.delete(i);
  if (!matches(restored,search.value.trim().toLowerCase())) {
    if (!matches(restored,'')) filter.value = 'all';
    if (!matches(restored,search.value.trim().toLowerCase())) search.value = '';
  }
  editing = true;
  status((redo ? 'Redid ' : 'Undid ')+restored.key);
  refresh(i);
  focusEntry(); remember();
}

el('undo').onclick = () => historyChange(false);
el('redo').onclick = () => historyChange(true);
el('prev').onclick = () => move(-1);
el('next').onclick = () => move(1);
el('back').onclick = leave;
el('cancel').onclick = () => {
  buffers.delete(current); positions.delete(current);
  preview(current); renderEditor(); leave();
};
el('draft').onclick = () => saveEntry('draft');
el('approve').onclick = () => saveEntry('approved');
el('clear').onclick = () => saveEntry('empty');
search.oninput = filterRows;
filter.onchange = filterRows;
el('reset').onclick = () => {
  search.value = ''; filter.value = 'all';
  filterRows(); leave();
};
phone.onchange = () => {
  el('key').setAttribute('aria-level',phone.matches ? '1' : '2');
  if (phone.matches && el('editor').contains(document.activeElement)) editing = true;
  document.body.classList.toggle('editing',editing);
  reveal();
};
function toggleFiles(open) {
  el('actions').classList.toggle('open',open);
  el('files').setAttribute('aria-expanded',String(open));
}
toggleFiles(false);
el('files').onclick = () => toggleFiles(!el('actions').classList.contains('open'));
document.addEventListener('click',e => {
  if (!el('files').contains(e.target)) toggleFiles(false);
});
el('help').onclick = () => el('shortcuts').showModal();
el('shortcuts').querySelector('button').onclick = () => el('shortcuts').close();
document.addEventListener('compositionstart',()=> { composing = true; });
document.addEventListener('compositionend',()=> { composing = false; });
document.addEventListener('keydown',e => {
  if (!catalog || composing || e.isComposing || e.keyCode === 229 || document.querySelector('dialog[open]')) return;
  const key = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  const typing = e.target === search || e.target === target;
  let action;
  if (mod && key === 'f' || !mod && !typing && key === '/') {
    action = () => { if (phone.matches && editing) leave(); search.focus(); search.select(); };
  } else if (key === 'escape') {
    if (el('actions').classList.contains('open')) action = () => { toggleFiles(false); el('files').focus(); };
    else if (e.target !== search && e.target !== filter) action = leave;
  } else if (e.altKey && (key === 'arrowdown' || key === 'arrowup') && e.target !== filter) {
    action = () => move(key === 'arrowdown'?1:-1);
  } else if (e.target === search && (key === 'enter' || key === 'arrowdown')) {
    action = () => choose(current);
  } else if (rows.contains(e.target) && (key === 'arrowdown' || key === 'arrowup')) {
    action = () => {
      const i = visible[visible.indexOf(current)+(key === 'arrowdown'?1:-1)];
      if (i !== undefined) { position(); current = i; renderEditor(); leave(); }
    };
  } else if (mod && (key === 'z' || key === 'y') && (!typing || (e.target === target && !textChanged))) {
    action = () => historyChange(key === 'y' || e.shiftKey);
  } else if (mod && reviewing() && e.target !== search && e.target !== filter && (key === 'enter' || key === 's')) {
    action = () => saveEntry(key === 's'?'draft':'approved');
  } else if (key === '?' && !typing) action = el('help').onclick;
  if (action) { e.preventDefault(); if (!e.repeat || key.startsWith('arrow')) action(); }
});

function download(data,name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download = name+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function exportSaved(pack) {
  const send = () => {
    if (!pack) return download(catalog,catalog.locale+'-catalog');
    const strings = Object.fromEntries(catalog.entries.map(e=>[e.key,e.status==='approved'?e.target:e.source]));
    download({locale:catalog.locale,strings},catalog.locale+'-visitor');
  };
  if (buffers.size) ask('Download saved values?', 'Unsaved edits stay in this tab. '+(pack ?
    'The language pack uses English for all unfinished entries.' : 'The copy contains the complete saved catalog.'),'Download',send);
  else send();
}
el('copy').onclick = () => exportSaved(false);
el('publish').onclick = () => exportSaved(true);
el('open').onclick = () => el('file').click();
el('file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  let data;
  try { data = JSON.parse(await file.text()); }
  catch { return notice('Choose a valid Gallery Desk catalog JSON file.'); }
  if (!valid(data)) return notice('Choose a Gallery Desk catalog (gallery-catalog/1).');
  const open = () => { if (write(data,open)) load(data); };
  if (buffers.size) ask('Replace current catalog?', 'Unsaved edits will be discarded. Use Save copy to keep a portable catalog before switching.','Replace',open);
  else open();
};
async function init() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); }
  catch { return notice('Could not read the saved catalog. Check storage or open a catalog.',init); }
  if (saved && valid(saved)) return load(saved,true);
  try {
    const initial = await (await fetch('catalogs/zh-Hant.json')).json();
    if (!catalog) {
      load(initial);
      if (!write(initial,init)) status('Not saved');
    }
  } catch { notice('Could not load the starting catalog.',init); }
}
init();
