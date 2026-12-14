'use strict';
const el = id => document.getElementById(id);
const dialog = el('editor'), target = el('target');
const storageKey = 'gallery-desk/current-v1', viewKey = 'gallery-desk/review-v1';
const byKey = key => catalog.entries.find(e => e.key === key);
const unfinished = e => e.status !== 'approved';
const tokens = text => text.match(/\{\w+\}/g) || [];
const command = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
let catalog, selected, batch = false, composing = false;
let past = [], future = [], edits = new Map(), visible = [], queue = [], priorEdit;
const previews = {guest:'Ari',index:2,total:3,floor:2};

function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#i-' + id);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}
function node(tag, name, text) {
  const out = document.createElement(tag);
  if (name) out.className = name;
  if (text != null) out.textContent = text;
  return out;
}
function badge(entry) {
  const result = node('span','badge');
  result.dataset.status = entry.status;
  if (entry.status !== 'empty') result.append(icon(entry.status === 'draft' ? 'edit' : 'check'));
  result.append(entry.status[0].toUpperCase() + entry.status.slice(1));
  return result;
}
function row(entry, inQueue) {
  const button = node('button',inQueue ? 'queueRow' : 'row');
  button.dataset.key = entry.key;
  const id = node('span','row-id',entry.key);
  const pending = edits.get(entry.key);
  if (pending) id.append(node('span','pending','Unsaved'));
  const translated = node('bdi','tgt',pending ? pending.value : entry.target);
  translated.lang = catalog.locale;
  if (!translated.textContent) {
    translated.textContent = 'No translation';
    translated.lang = 'en';
    translated.classList.add('emptyText');
  }
  if (inQueue) {
    button.append(id,badge(entry),node('span','src',entry.source),translated);
    if (entry.key === selected) button.setAttribute('aria-current','true');
    else button.tabIndex = -1;
  } else {
    const source = node('span','src');
    source.append(id,node('bdi','',entry.source));
    const pencil = icon('edit');
    pencil.classList.add('editIcon');
    button.append(node('span','sr','Edit '),source,translated,badge(entry),pencil);
  }
  const li = node('li');
  li.append(button);
  return li;
}
function renderRows(list, entries, forReview = false) {
  const frag = document.createDocumentFragment();
  for (const entry of entries) frag.append(row(entry,forReview));
  list.replaceChildren(frag);
}
function counts() {
  const total = catalog.entries.length;
  const approved = catalog.entries.filter(e => !unfinished(e)).length;
  return {total,approved,description:approved+' of '+total+' approved'};
}
function refresh() {
  const term = el('search').value.trim().toLowerCase();
  const filter = el('filter').value;
  visible = catalog.entries.filter(e =>
    (filter === 'all' || (filter === 'unfinished' ? unfinished(e) : e.status === filter)) &&
    [e.key,e.source,e.target,edits.get(e.key)?.value || ''].some(value => value.toLowerCase().includes(term)));
  queue = visible.filter(unfinished);
  const scope = [filter === 'all' || filter === 'unfinished' ? '' : el('filter').selectedOptions[0].textContent,
    term && '“'+el('search').value.trim()+'”'].filter(Boolean).join(' · ');
  el('scope').textContent = scope ? 'Unfinished · '+scope : 'Unfinished translations';
  renderRows(el('rows'),visible);
  const {approved,total,description} = counts();
  el('count').textContent = description;
  el('meter').replaceChildren();
  if (total <= 48) {
    for (const entry of catalog.entries) {
      const cell = node('i');
      cell.dataset.status = entry.status;
      el('meter').append(cell);
    }
  } else {
    const filled = node('i');
    filled.dataset.status = 'approved';
    filled.style.flex = '0 0 '+(approved / total * 100)+'%';
    el('meter').append(filled);
  }
  el('shown').textContent = visible.length + ' shown';
  el('noResults').hidden = !!visible.length;
  el('reviewLabel').textContent = queue.length ? 'Review '+queue.length+' unfinished' :
    approved === total && total ? 'All approved' : 'No unfinished in view';
  el('review').disabled = !queue.length;
  el('review').title = 'Review unfinished in this view ('+command+' + Enter)';
  for (const [name,stack] of [['Undo',past],['Redo',future]]) {
    const change = stack.at(-1);
    for (const button of [el(name.toLowerCase()),el('review'+name)]) {
      button.disabled = !change;
      const title = !change ? name : name+' '+change.label+' · '+change.after.key;
      button.title = title;
      button.setAttribute('aria-label',title);
    }
  }
}
function flash(message) {
  el('saved').textContent = message;
  el('spoken').textContent = message;
}
function saveView() {
  if (!catalog) return;
  // Temporary edits never enter either exported format or the catalog undo stack.
  const view = {project:catalog.project,locale:catalog.locale,edition:catalog.edition,
    query:el('search').value,filter:el('filter').value,edits:Array.from(edits),
    active:dialog.open && batch ? selected : null};
  try { sessionStorage.setItem(viewKey,JSON.stringify(view)); } catch { /* Navigation stays available in memory. */ }
}
function write(data) {
  try { localStorage.setItem(storageKey,JSON.stringify(data)); }
  catch {
    const issue = dialog.open && selected ? el('problem') : dialog.open ? el('summaryDetail') : el('fileIssue');
    issue.textContent = 'Could not save on this device. Free some browser storage and try again.';
    issue.scrollIntoView({block:'nearest'});
    el('saved').textContent = 'Not saved';
    return false;
  }
  el('fileIssue').textContent = '';
  flash('Saved on device');
  return true;
}
function readCatalog(data, gettingStarted = false) {
  if (!gettingStarted && !write(data)) return;
  catalog = data;
  past = []; future = []; edits.clear();
  selected = null;
  el('search').value = '';
  el('filter').value = 'all';
  el('project').textContent = data.project;
  el('language').textContent = [data.locale,data.edition].filter(Boolean).join(' · ');
  el('localeHeader').textContent = 'Translation · '+data.locale;
  el('queueProject').textContent = data.project+' · '+data.locale;
  el('locale').textContent = data.locale;
  target.lang = data.locale;
  el('preview').lang = data.locale;
  let view;
  if (gettingStarted) {
    try { view = JSON.parse(sessionStorage.getItem(viewKey)); } catch { view = null; }
    if (view && view.locale === data.locale && view.project === data.project && view.edition === data.edition) {
      el('search').value = view.query;
      el('filter').value = view.filter;
      edits = new Map(view.edits.filter(([key]) => byKey(key)));
    } else view = null;
  }
  refresh();
  if (view?.active && queue.some(e => e.key === view.active)) start(view.active,true);
  else saveView();
}
function filtersChanged() {
  if (!catalog) return;
  refresh();
  saveView();
}
el('search').oninput = filtersChanged;
el('filter').onchange = filtersChanged;
el('resetFilters').onclick = () => {
  el('search').value = '';
  el('filter').value = 'all';
  filtersChanged();
  el('search').focus();
};
function syncEdit() {
  if (!selected) return;
  if (target.value === byKey(selected).target) edits.delete(selected);
  else edits.set(selected,{value:target.value,start:target.selectionStart,end:target.selectionEnd});
  el('revert').hidden = !edits.has(selected);
  saveView();
}
function remember() {
  if (selected && edits.has(selected)) syncEdit();
}
function diff(source,value) {
  const missing = tokens(source);
  const extra = [];
  for (const token of tokens(value)) {
    const i = missing.indexOf(token);
    if (i === -1) extra.push(token);
    else missing.splice(i,1);
  }
  return [missing.length ? 'Missing '+missing.join(' ') : '', extra.length ? 'Remove extra '+extra.join(' ') : ''].filter(Boolean).join('. ');
}
function checkSlots(force = false) {
  const value = target.value.trim();
  const mismatch = diff(byKey(selected).source,value);
  const issue = !value && force ? 'Enter a translation or choose Clear.' : value || force ? mismatch : '';
  if (el('problem').textContent !== issue) el('problem').textContent = issue;
  target.setAttribute('aria-invalid',String(!!issue));
  const canPreview = !mismatch && value && tokens(value).length &&
    tokens(value).every(token => Object.hasOwn(previews,token.slice(1,-1)));
  el('sample').hidden = !canPreview;
  if (canPreview) {
    const text = value.replace(/\{(\w+)\}/g,(_,name)=>previews[name]);
    if (el('preview').firstChild) el('preview').firstChild.data = text;
    else el('preview').textContent = text;
  }
  return !issue;
}

function renderSource(entry) {
  const source = el('source');
  source.replaceChildren();
  for (const part of entry.source.split(/(\{\w+\})/g)) {
    if (/^\{\w+\}$/.test(part)) source.append(node('mark','',part));
    else source.append(part);
  }
  const slots = el('slots');
  slots.replaceChildren();
  const placeholders = new Set(tokens(entry.source));
  if (placeholders.size) slots.append(node('span','','Insert'));
  for (const token of placeholders) {
    const button = node('button');
    button.type = 'button';
    button.title = 'Insert '+token;
    button.setAttribute('aria-label',button.title);
    button.append(icon('add'),token);
    button.onclick = () => {
      target.focus();
      if (!document.execCommand('insertText',false,token)) {
        target.setRangeText(token,target.selectionStart,target.selectionEnd,'end');
        target.dispatchEvent(new Event('input'));
      }
    };
    slots.append(button);
  }
}
function renderQueue() {
  if (!batch) return;
  const count = queue.length;
  const index = queue.findIndex(e => e.key === selected);
  el('remaining').textContent = count+' left';
  el('position').textContent = (index+1)+' of '+count;
  el('prev').disabled = el('skip').disabled = count < 2;
  renderRows(el('queueRows'),queue,true);
  el('queueRows').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
}
function showEntry(key, message = '') {
  selected = key;
  const entry = byKey(key);
  const edit = edits.get(key);
  el('entry').hidden = false;
  el('complete').hidden = true;
  el('queue').hidden = !batch;
  el('key').textContent = key;
  el('badge').replaceChildren(badge(entry));
  el('note').textContent = entry.note;
  el('notice').hidden = !message;
  el('notice').textContent = message;
  renderSource(entry);
  renderQueue();
  composing = false;
  target.value = '';
  target.value = edit ? edit.value : entry.target;
  el('revert').hidden = !edit;
  target.setSelectionRange(edit?.start ?? target.value.length,edit?.end ?? target.value.length);
  checkSlots();
  el('approve').title = (batch ? 'Approve and continue' : 'Approve')+' ('+command+' + Enter)';
  el('approve').setAttribute('aria-description',batch && queue.length > 1 ? 'Continue to the next unfinished translation.' : '');
  el('draft').title = (batch ? 'Save draft and continue' : 'Save draft')+' ('+command+' + Shift + Enter)';
  if (!dialog.open) dialog.showModal();
  if (!matchMedia('(pointer:coarse)').matches) target.focus({preventScroll:true});
  else el('key').focus({preventScroll:true});
  el('entry').querySelector('.sheet').scrollTop = 0;
  el('spoken').textContent = [message,entry.key,entry.status,batch && queue.length+' unfinished'].filter(Boolean).join('. ');
  saveView();
}
function start(key, forReview) {
  batch = forReview;
  priorEdit = edits.get(key);
  dialog.classList.toggle('batch',batch);
  el('editorTitle').textContent = batch ? 'Review unfinished' : 'Edit translation';
  showEntry(key);
}
function review() {
  if (queue.length) start(queue[0].key,true);
}
function rowButton(key) {
  return Array.from(el('rows').querySelectorAll('button')).find(b => b.dataset.key === key);
}
function closeEditor(cancel = false) {
  if (cancel && !batch) {
    if (priorEdit) edits.set(selected,priorEdit);
    else edits.delete(selected);
  } else remember();
  const lastKey = selected;
  selected = null;
  dialog.close();
  refresh();
  saveView();
  const back = batch && !el('review').disabled ? el('review') :
    rowButton(lastKey) || el('rows').querySelector('button') || el('search');
  back.focus({preventScroll:true});
  back.scrollIntoView({block:'nearest'});
}
function move(step) {
  if (!batch || !selected || queue.length < 2) return;
  remember();
  const index = queue.findIndex(e => e.key === selected);
  showEntry(queue[(index+step+queue.length)%queue.length].key);
}
function showComplete(message) {
  selected = null;
  el('entry').hidden = el('queue').hidden = true;
  el('complete').hidden = false;
  el('remaining').textContent = '0 left';
  const {approved,total,description} = counts();
  el('summary').textContent = approved === total ? 'All translations approved' : 'No unfinished translations in this view';
  el('summaryDetail').textContent = message+' · '+description;
  el('finished').focus();
  el('spoken').textContent = el('summary').textContent;
  saveView();
}
function apply(entry) {
  const entries = catalog.entries.slice();
  const index = entries.findIndex(e => e.key === entry.key);
  entries[index] = entry;
  const updated = {...catalog,entries};
  if (!write(updated)) return false;
  catalog = updated;
  return true;
}
function saveEntry(status) {
  if (!selected || composing) return;
  const before = byKey(selected);
  const value = status === 'empty' ? '' : target.value.trim();
  if (status !== 'empty' && (!value || (status === 'approved' && !checkSlots(true)))) {
    checkSlots(true);
    target.focus();
    el('problem').scrollIntoView({block:'nearest'});
    return;
  }
  const after = {...before,target:value,status};
  const label = {approved:'approval',draft:'draft',empty:'clear'}[status];
  const position = catalog.entries.indexOf(before);
  const changed = before.status !== status || before.target !== value;
  if (changed) {
    if (!apply(after)) return;
    past.push({before,after,label});
    future = [];
  }
  edits.delete(selected);
  const message = (changed ? {approved:'Approved',draft:'Draft saved',empty:'Cleared'}[status] : 'Unchanged')+' · '+selected;
  if (!batch) {
    closeEditor();
    flash(message+' · Saved on device');
    return;
  }
  refresh();
  const next = catalog.entries.slice(position+1).find(e => queue.includes(e)) || queue[0];
  if (next) showEntry(next.key,message);
  else showComplete(message);
}
function historyStep(redo) {
  const from = redo ? future : past, to = redo ? past : future;
  const change = from.at(-1);
  if (!change) return;
  if (dialog.open) remember();
  const entry = redo ? change.after : change.before;
  const index = catalog.entries.findIndex(e => e.key === entry.key);
  if (!apply(entry)) return;
  to.push(from.pop());
  if (edits.get(entry.key)?.value === entry.target) edits.delete(entry.key);
  refresh();
  const message = (redo ? 'Redid ' : 'Undid ')+change.label+' · '+entry.key;
  if (dialog.open && batch) {
    const back = queue.find(e => e.key === entry.key) || queue.find(e => e.key === selected) ||
      catalog.entries.slice(index+1).find(e => queue.includes(e)) || queue[0];
    if (back) showEntry(back.key,message);
    else showComplete(message);
  } else if (dialog.open) showEntry(selected,message);
  else {
    flash(message+' · Saved on device');
    const button = rowButton(entry.key) || el(redo ? 'undo' : 'redo');
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'nearest'});
    saveView();
  }
}
el('rows').onclick = event => {
  const button = event.target.closest('button');
  if (button) start(button.dataset.key,false);
};
el('queueRows').onclick = event => {
  const button = event.target.closest('button');
  if (button) { remember(); showEntry(button.dataset.key); }
};
el('key').tabIndex = -1;
el('review').onclick = review;
el('prev').onclick = () => move(-1);
el('skip').onclick = () => move(1);
el('cancel').onclick = () => closeEditor(true);
el('leave').onclick = el('finished').onclick = () => closeEditor();
dialog.oncancel = event => { event.preventDefault(); if (!composing) closeEditor(!batch); };
el('draft').onclick = () => saveEntry('draft');
el('clear').onclick = () => saveEntry('empty');
el('revert').onclick = () => { edits.delete(selected); showEntry(selected); };
el('entry').onsubmit = event => { event.preventDefault(); saveEntry('approved'); };
el('undo').onclick = el('reviewUndo').onclick = () => historyStep(false);
el('redo').onclick = el('reviewRedo').onclick = () => historyStep(true);
target.addEventListener('compositionstart', () => { composing = true; });
target.addEventListener('compositionend', () => { composing = false; syncEdit(); checkSlots(); });
target.oninput = () => {
  el('notice').hidden = true;
  if (!composing) { syncEdit(); checkSlots(); }
};
function menu(open) {
  el('files').setAttribute('aria-expanded',String(open));
}
el('files').onclick = () => menu(el('files').getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',event => {
  if (!event.target.closest('#files')) menu(false);
});
document.addEventListener('focusin',event => {
  if (!event.target.closest('nav')) menu(false);
});

if (command === '⌘') {
  for (const k of document.querySelectorAll('kbd')) k.textContent = k.textContent.replace('Ctrl','⌘').replace('Alt','⌥');
}
document.addEventListener('keydown',event => {
  if (composing || event.isComposing || event.keyCode === 229 || event.defaultPrevented) return;
  const modified = event.ctrlKey || event.metaKey;
  const typing = event.target.matches('input,textarea,select,[contenteditable]');
  if (event.key === 'Escape' && el('files').getAttribute('aria-expanded') === 'true') {
    menu(false);
    el('files').focus();
    event.preventDefault();
    return;
  }
  if (modified && !event.altKey && event.key === 'Enter') {
    event.preventDefault();
    if (event.repeat) return;
    if (dialog.open) saveEntry(event.shiftKey ? 'draft' : 'approved');
    else review();
  } else if (dialog.open && batch && event.altKey && ['ArrowDown','ArrowUp'].includes(event.key) && !modified) {
    event.preventDefault();
    move(event.key === 'ArrowDown' ? 1 : -1);
  } else if (modified && !typing && !event.altKey && ['z','y'].includes(event.key.toLowerCase())) {
    event.preventDefault();
    historyStep(event.shiftKey || event.key.toLowerCase() === 'y');
  } else if (!dialog.open && !typing && !modified && event.key === '/') {
    event.preventDefault();
    el('search').focus();
  } else if (event.target === el('search') && event.key === 'Enter') {
    event.preventDefault();
    if (queue.length) review();
    else el('rows').querySelector('button')?.focus();
  }
});
function download(data,name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download = name+'.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1500);
}
function exportSaved(pack) {
  if (!catalog) return;
  if (edits.size && !confirm('This download uses saved translations. '+edits.size+' unsaved edit(s) will stay in this tab. Download anyway?')) return;
  if (pack) {
    const strings = Object.fromEntries(catalog.entries.map(e => [e.key,e.status === 'approved' ? e.target : e.source]));
    download({locale:catalog.locale,strings},catalog.locale+'-visitor');
  } else download(catalog,catalog.locale+'-catalog');
  if (matchMedia('(max-width:820px)').matches) el('files').focus();
}
el('copy').onclick = () => exportSaved(false);
el('publish').onclick = () => exportSaved(true);
el('open').onclick = () => el('file').click();
el('file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let data;
  try { data = JSON.parse(await file.text()); } catch { data = null; }
  if (data?.format !== 'gallery-catalog/1' || !Array.isArray(data.entries) ||
      !data.entries.every(e => e && ['key','source','target'].every(k => typeof e[k] === 'string') && ['draft','empty','approved'].includes(e.status))) {
    el('fileIssue').textContent = 'Choose a Gallery Desk catalog (.json).';
    return;
  }
  if (edits.size && !confirm('Open this catalog and discard '+edits.size+' unsaved edit(s)?')) return;
  readCatalog(data);
  (el('review').disabled ? el('search') : el('review')).focus();
};
async function load() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { saved = null; }
  if (saved) {
    flash('Saved on device');
    readCatalog(saved,true);
    return;
  }
  const response = await fetch('catalogs/zh-Hant.json');
  const data = await response.json();
  if (!catalog) { write(data); readCatalog(data,true); }
}
load().catch(() => { el('fileIssue').textContent = 'Could not load the initial catalog. Use Open catalog to choose a file.'; });

