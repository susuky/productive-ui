'use strict';
const el = id => document.getElementById(id);
const dialog = el('editor');
const target = el('target');
const storageKey = 'gallery-desk/current-v1';
const editsKey = 'gallery-desk/working-edits';
const onTouch = () => matchMedia('(pointer:coarse)').matches;
const statuses = {empty:'Empty', draft:'Draft', approved:'Approved'};
let catalog, language, selected, visible = [], past = [], future = [];
let session = null, openingEdit, pending = new Map(), loading = 0;
const entry = index => catalog.entries[index];
const unfinished = index => entry(index).status !== 'approved';
const label = index => entry(index).key;
function node(tag, className, text) {
  const n = document.createElement(tag);
  n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}
function statusBadge(index) {
  const status = entry(index).status;
  const badge = node('span','badge '+status,statuses[status]);
  if (pending.has(index)) badge.append(node('span','working','Edited'));
  return badge;
}
function historyButtons() {
  for (const [stack, id, name] of [[past,'undo','Undo'],[future,'redo','Redo']]) {
    const item = stack.at(-1);
    for (const button of [el(id),el('editor'+name)]) {
      const enabled = item && (button.id === id || session && session.ids.includes(item.index) && item.session === session.number);
      button.disabled = !enabled;
      button.title = enabled ? name+' '+item.action+' · '+label(item.index) : name;
      button.setAttribute('aria-label',button.title);
    }
  }
}
function displayList() {
  const query = el('search').value.trim().toLowerCase();
  const filter = el('filter').value;
  visible = [];
  const list = el('rows');
  const rows = document.createDocumentFragment();
  let approved = 0;
  catalog.entries.forEach((item,index)=>{
    const {key,source,target,status} = item;
    if (status === 'approved') approved++;
    if (filter !== 'all' && (filter === 'unfinished' ? !unfinished(index) : status !== filter)) return;
    if (![key,source,target].some(text=>text.toLowerCase().includes(query))) return;
    visible.push(index);
    const li = node('li','');
    const button = node('button','entry grid');
    button.dataset.index = index;
    button.title = 'Edit '+key;
    const english = node('span','english',source);
    const translation = node('span','translation',target || 'Add translation');
    translation.dir = 'auto';
    if (target) translation.lang = catalog.locale;
    else translation.classList.add('blank');
    const edit = node('span','edit');
    edit.innerHTML = '<svg aria-hidden="true"><use href="#i-edit"/></svg><span>Edit</span>';
    button.append(node('span','key',key),english,translation,statusBadge(index),edit);
    button.onclick = ()=>openEntry(index);
    li.append(button);
    rows.append(li);
  });
  list.replaceChildren(rows);
  const reviewCount = visible.filter(unfinished).length;
  const total = catalog.entries.length;
  el('approvedCount').textContent = approved+' of '+total+' approved';
  el('meter').max = total || 1;
  el('meter').value = approved;
  el('total').textContent = reviewCount;
  el('review').disabled = reviewCount === 0;
  el('review').title = reviewCount ? 'Review drafts and empty translations in this list (R)' : 'No unfinished translations in this list';
  el('count').textContent = visible.length+' of '+total+' shown';
  el('nothing').hidden = !!visible.length;
  historyButtons();
}
function focusRow(index) {
  const row = el('rows').querySelector('[data-index="'+index+'"]');
  (row || (el('review').disabled ? el('search') : el('review'))).focus({preventScroll:true});
  if (row) row.scrollIntoView({block:'nearest'});
}
function filterReset() {
  el('search').value = '';
  el('filter').value = 'all';
}
el('search').oninput = displayList;
el('filter').onchange = displayList;
el('reset').onclick = ()=>{filterReset();displayList();el('search').focus()};
el('rows').onkeydown = e=>{
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const index = visible.indexOf(Number(e.target.dataset.index));
  const to = {ArrowDown:index+1,ArrowUp:index-1,Home:0,End:visible.length-1}[e.key];
  if (to === undefined) return;
  e.preventDefault();
  if (visible[to] !== undefined) focusRow(visible[to]);
};

// Keep unsubmitted typing separate from the portable catalog and its history.
function remember() {
  try {
    if (!pending.size) sessionStorage.removeItem(editsKey);
    else sessionStorage.setItem(editsKey,JSON.stringify({
      project:catalog.project,locale:catalog.locale,edition:catalog.edition,
      edits:Array.from(pending,([index,edit])=>({...edit,index,key:label(index)}))
    }));
  } catch {
    if (pending.size) el('receipt').textContent = 'Edits are only in this window. Save before reloading.';
  }
}
function resumeEdits() {
  try {
    const data = JSON.parse(sessionStorage.getItem(editsKey));
    if (!data || !['locale','project','edition'].every(k=>data[k]===catalog[k])) return;
    for (const {index,key,value,start,end} of data.edits) {
      if (entry(index)?.key===key && entry(index).target!==value) pending.set(index,{value,start,end});
    }
  } catch { /* Session storage can be disabled independently of catalog storage. */ }
}
function capture() {
  if (selected == null) return;
  if (target.value === entry(selected).target) pending.delete(selected);
  else pending.set(selected,{value:target.value,start:target.selectionStart,end:target.selectionEnd});
  remember();
}
function notify(message) {
  el('receipt').hidden = false;
  el('receipt').textContent = message;
  if (!dialog.open) el('saved').textContent = message;
}
function persist(data) {
  try {
    localStorage.setItem(storageKey,JSON.stringify(data));
    el('saved').textContent = 'Saved on device';
    el('fileError').textContent = '';
    return true;
  } catch {
    const message = 'Not saved. Free up browser storage and try again.';
    if (dialog.open && selected != null) showError(message);
    else if (dialog.open) notify(message);
    else el('fileError').textContent = message;
    el('saved').textContent = 'Not saved';
    return false;
  }
}
function readCatalog(data,initial=false,saved=false) {
  if (data?.format !== 'gallery-catalog/1' || !Array.isArray(data.entries) ||
      typeof data.project !== 'string' || typeof data.locale !== 'string' ||
      !data.entries.every(e=>e && typeof e.key==='string' && typeof e.source==='string' &&
        typeof e.target==='string' && Object.hasOwn(statuses,e.status))) {
    el('fileError').textContent = 'Choose a Gallery Desk catalog (.json).';
    return;
  }
  if (!initial && pending.size && !confirm('Open this catalog and discard the unsubmitted edits?')) return;
  if (!saved && !persist(data) && catalog) return;
  catalog = data;
  past = [];
  future = [];
  pending.clear();
  if (initial) resumeEdits();
  else remember();
  language = catalog.locale;
  try {
    language = new Intl.DisplayNames(['en'],{type:'language'}).of(catalog.locale) || language;
  } catch { /* Display custom locale identifiers as supplied. */ }
  if (saved) el('saved').textContent = 'Saved on device';
  el('project').textContent = catalog.project;
  el('language').textContent = 'English → '+language+(language===catalog.locale?'':' · '+catalog.locale);
  el('locale').textContent = language;
  el('targetLabel').textContent = language;
  target.lang = catalog.locale;
  target.setAttribute('aria-label',language+' translation');
  filterReset();
  displayList();
}

// Each occurrence matters. Order is up to the translator.
const slots = text => text.match(/\{\w+\}/g) || [];
function mismatch(source,value) {
  const extra = slots(value);
  const missing = [];
  for (const name of slots(source)) {
    const i = extra.indexOf(name);
    if (i < 0) missing.push(name);
    else extra.splice(i,1);
  }
  return [missing.length && 'Missing '+missing.join(', ')+'.',extra.length && 'Remove extra '+extra.join(', ')+'.'].filter(Boolean).join(' ');
}
function showError(message) {
  el('problem').textContent = message;
  target.setAttribute('aria-invalid','true');
  target.focus({preventScroll:true});
  el('problem').scrollIntoView({block:'nearest'});
}
function clearError() {
  target.removeAttribute('aria-invalid');
  el('problem').textContent = '';
}
function writeSource(text) {
  const source = el('source');
  source.replaceChildren();
  el('insertHint').hidden = !slots(text).length;
  text.split(/(\{\w+\})/).forEach((part,i)=>{
    if (i%2===0) {source.append(part);return}
    const token = node('button','token',part);
    token.type = 'button';
    token.title = 'Insert '+part;
    token.setAttribute('aria-label',token.title);
    token.onmousedown = e=>e.preventDefault();
    token.onclick = ()=>{
      target.focus();
      if (!document.execCommand('insertText',false,part)) {
        target.setRangeText(part,target.selectionStart,target.selectionEnd,'end');
        target.dispatchEvent(new Event('input'));
      }
    };
    source.append(token);
  });
}
function pendingControls() {
  const changed = pending.has(selected);
  el('discard').hidden = !changed;
  el('clear').disabled = !target.value && entry(selected).status==='empty';
  el('state').classList.toggle('edited',changed);
}
target.oninput = ()=>{
  capture();
  pendingControls();
  el('receipt').hidden = true;
  if (el('problem').textContent && target.value.trim()) {
    const issue = mismatch(entry(selected).source,target.value);
    if (!issue) clearError();
    else if (issue!==el('problem').textContent) el('problem').textContent = issue;
  }
};
el('discard').onclick = ()=>{
  target.value = entry(selected).target;
  capture();
  pendingControls();
  clearError();
  target.focus();
};

let pass = 0;
function openEntry(index,ids=null) {
  session = ids && {ids,number:++pass,seen:new Set()};
  openingEdit = pending.get(index);
  dialog.classList.toggle('reviewing',!!session);
  el('cancel').querySelector('span').textContent = session ? 'Catalog' : 'Cancel';
  el('receipt').textContent = '';
  el('receipt').hidden = false;
  dialog.showModal();
  showEntry(index);
}
function startReview() {
  const ids = visible.filter(unfinished);
  if (ids.length) openEntry(ids[0],ids);
}
el('review').onclick = startReview;
function previous() {
  const pos = session.ids.indexOf(selected);
  return session.ids.slice(0,pos).findLast(unfinished);
}
function paintQueue() {
  const {ids} = session;
  const current = ids.indexOf(selected);
  const left = ids.filter(unfinished).length;
  el('position').textContent = current < 0 ? 'Review' : (current+1)+' of '+ids.length;
  el('sessionTitle').textContent = catalog.project;
  el('remaining').textContent = left+' unfinished';
  el('prev').disabled = current<0 || previous()===undefined;
  const items = ids.map((index,n)=>{
    const item = node('li','');
    const button = node('button','jump');
    button.type = 'button';
    button.disabled = !unfinished(index);
    if (index===selected) button.setAttribute('aria-current','true');
    const title = node('span','jump-key',label(index));
    const meta = node('span','jump-meta');
    meta.append(title,statusBadge(index));
    button.append(meta,node('span','preview',entry(index).source));
    button.onclick = ()=>{capture();showEntry(index)};
    item.append(button);
    return item;
  });
  el('queue').replaceChildren(...items);
  if (current>=0) items[current].scrollIntoView({block:'nearest'});
}
function showEntry(index) {
  selected = index;
  const item = entry(index);
  el('detail').hidden = false;
  el('finished').hidden = true;
  if (session) paintQueue();
  else el('position').textContent = 'Edit translation';
  el('key').textContent = item.key;
  el('note').textContent = item.note || '';
  writeSource(item.source);
  const edit = pending.get(index);
  target.value = edit?.value ?? item.target;
  target.setSelectionRange(edit?.start ?? target.value.length,edit?.end ?? target.value.length);
  clearError();
  const badge = statusBadge(index);
  if (!badge.querySelector('.working')) badge.append(node('span','working','Edited'));
  el('state').replaceChildren(badge);
  pendingControls();
  historyButtons();
  el('detail').querySelector('.paper').scrollTop = 0;
  (onTouch() ? el('key') : target).focus({preventScroll:true});
  if (!onTouch()) target.scrollIntoView({block:'nearest'});
}
function complete() {
  selected = null;
  el('detail').hidden = true;
  el('finished').hidden = false;
  paintQueue();
  const left = session.ids.filter(unfinished).length;
  const totalLeft = catalog.entries.filter((_,i)=>unfinished(i)).length;
  el('result').textContent = !totalLeft ? 'All translations approved' : !left ? 'Selection approved' : 'Review finished';
  const count = session.ids.filter(i=>pending.has(i)).length;
  el('summary').textContent = (session.ids.length-left)+' of '+session.ids.length+' approved in this review. '+
    (totalLeft ? totalLeft+' unfinished in the catalog.' : 'Your visitor language pack is ready.')+
    (count ? ' '+count+' unsubmitted.' : '');
  el('again').hidden = !left;
  el('again').textContent = 'Review remaining ('+left+')';
  historyButtons();
  (left ? el('again') : el('back')).focus();
}
el('again').onclick = ()=>{
  session.ids = session.ids.filter(unfinished);
  session.seen.clear();
  el('receipt').textContent = '';
  showEntry(session.ids[0]);
};
function advance(index) {
  const {ids,seen} = session;
  seen.add(index);
  const start = ids.indexOf(index)+1;
  const next = ids.slice(start).concat(ids.slice(0,start)).find(i=>unfinished(i) && !seen.has(i));
  if (next===undefined) complete();
  else showEntry(next);
}
function leave(cancel=false) {
  const reviewed = !!session;
  if (cancel && !reviewed && selected!=null) {
    if (openingEdit) pending.set(selected,openingEdit);
    else pending.delete(selected);
    remember();
  } else if (reviewed) capture();
  const active = selected;
  dialog.close();
  session = null;
  selected = null;
  displayList();
  if (reviewed) (el('review').disabled ? el('search') : el('review')).focus({preventScroll:true});
  else focusRow(active);
}
el('cancel').onclick = ()=>leave(true);
el('back').onclick = ()=>leave();
dialog.oncancel = e=>{e.preventDefault();leave(true)};
el('skip').onclick = ()=>{
  capture();
  notify(pending.has(selected) ? label(selected)+' · Edit kept in this tab' : '');
  advance(selected);
};
el('prev').onclick = ()=>{
  capture();
  notify('');
  showEntry(previous());
};

// One commit path for single entries and review. Advance only after the write.
function apply(index,record) {
  const entries = catalog.entries.slice();
  entries[index] = record;
  const updated = {...catalog,entries};
  if (!persist(updated)) return false;
  catalog = updated;
  return true;
}
function saveEntry(status) {
  const index = selected;
  const before = entry(index);
  const value = status==='empty' ? '' : target.value.trim();
  if (!value && status!=='empty') {
    showError('Enter a translation or choose Clear.');
    return;
  }
  if (status==='approved') {
    const issue = mismatch(before.source,value);
    if (issue) {showError(issue);return}
  }
  const action = {approved:'approval',draft:'draft',empty:'clear'}[status];
  const changed = before.target!==value || before.status!==status;
  if (changed) {
    const after = {...before,target:value,status};
    if (!apply(index,after)) return;
    past.push({before,after,index,action,session:session?.number});
    future = [];
  }
  pending.delete(index);
  remember();
  const message = label(index)+' · '+({approved:'Approved',draft:'Draft saved',empty:'Cleared'}[status]);
  if (session) {notify(message);advance(index)}
  else {leave();notify(message)}
}
function travel(undo) {
  const from = undo ? past : future;
  const to = undo ? future : past;
  const move = from.at(-1);
  if (!move) return;
  const {index,before,after,action} = move;
  if (session) capture();
  if (!apply(index,undo ? before : after)) return;
  to.push(from.pop());
  if (pending.get(index)?.value===entry(index).target) pending.delete(index);
  remember();
  notify((undo ? 'Undid ' : 'Redid ')+action+' · '+label(index));
  if (session) {
    if (undo) {
      session.seen.delete(index);
      showEntry(index);
    } else advance(index);
  } else {
    displayList();
    const row = el('rows').querySelector('[data-index="'+index+'"]');
    if (row) {
      row.classList.add('changed');
      row.scrollIntoView({block:'nearest'});
    }
    const next = el(undo ? 'redo' : 'undo');
    if (el(undo ? 'undo' : 'redo').disabled) next.focus({preventScroll:true});
  }
}
el('undo').onclick = el('editorUndo').onclick = ()=>travel(true);
el('redo').onclick = el('editorRedo').onclick = ()=>travel(false);
el('draft').onclick = ()=>saveEntry('draft');
el('clear').onclick = ()=>saveEntry('empty');
el('detail').onsubmit = e=>{e.preventDefault();saveEntry('approved')};

function download(data,name) {
  if (pending.size && !confirm('Download saved entries only? Unsubmitted edits will stay in this tab.')) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download = name+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
el('copy').onclick = ()=>download(catalog,catalog.locale+'-catalog');
el('publish').onclick = ()=>{
  const strings = Object.fromEntries(catalog.entries.map(e=>[e.key,e.status==='approved'?e.target:e.source]));
  download({locale:catalog.locale,strings},catalog.locale+'-visitor');
};
function files(open) {
  el('files').setAttribute('aria-expanded',String(open));
}
el('files').onclick = ()=>files(el('files').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{
  if (!e.target.closest('#files')) files(false);
});
document.addEventListener('focusin',e=>{
  if (!e.target.closest('#files,#actions')) files(false);
});
el('open').onclick = ()=>el('file').click();
el('file').onchange = async e=>{
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  const ticket = ++loading;
  try {
    const data = JSON.parse(await file.text());
    if (loading===ticket) readCatalog(data);
  } catch {
    el('fileError').textContent = 'Choose a Gallery Desk catalog (.json).';
  }
};

if (/Mac|iPhone|iPad/.test(navigator.platform)) {
  document.querySelector('.saveKey').textContent = '⌘ S';
  document.querySelector('.approveKey').textContent = '⌘ ↵';
}
document.addEventListener('keydown',e=>{
  if (e.defaultPrevented || e.isComposing || e.keyCode===229) return;
  const typing = e.target.matches('input,textarea,select,[contenteditable]');
  const ctrl = e.ctrlKey || e.metaKey;
  const key = e.key.toLowerCase();
  let button;
  if (dialog.open && selected!=null) {
    if (ctrl && !e.altKey && !e.shiftKey) {
      if (key==='enter') button = el('approve');
      if (key==='s') button = el('draft');
    }
    if (session && e.altKey && !ctrl && !e.shiftKey) {
      if (key==='arrowdown') button = el('skip');
      if (key==='arrowup') button = el('prev');
    }
  }
  if (typing && !button) return;
  if (!dialog.open && !ctrl && !e.altKey && !e.shiftKey) {
    if (key==='r') button = el('review');
    if (key==='/') {e.preventDefault();el('search').focus();return}
    if (key==='escape' && el('files').getAttribute('aria-expanded')==='true') {
      files(false);el('files').focus();return;
    }
  }
  if (ctrl && !e.altKey && !typing && ['z','y'].includes(key)) {
    const redo = key==='y' || e.shiftKey;
    button = dialog.open ? el(redo?'editorRedo':'editorUndo') : el(redo?'redo':'undo');
  }
  if (button) {
    e.preventDefault();
    if (!e.repeat && !button.disabled) button.click();
  }
});
async function init() {
  const ticket = ++loading;
  let saved;
  try {saved = JSON.parse(localStorage.getItem(storageKey))} catch {}
  if (saved) {readCatalog(saved,true,true);return}
  const data = await fetch('catalogs/zh-Hant.json').then(r=>r.json());
  if (loading===ticket) readCatalog(data,true);
}
init();
