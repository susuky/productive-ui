'use strict';
const el = id => document.getElementById(id);
const dialog = el('editor');
const target = el('target');
const storageKey = 'gallery-desk/current-v1';
let catalog, selected, review, opener;
let past = [], future = [], unfinished = [];
const states = {approved:'Approved',draft:'Draft',empty:'Empty'};

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}
function statusLabel(item, status) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  svg.setAttribute('aria-hidden','true');
  use.setAttribute('href','#'+status+'-icon');
  svg.append(use);
  item.className = 'state '+status;
  item.replaceChildren(svg,states[status]);
}
function writeSource(container, source) {
  container.replaceChildren();
  for (const part of source.split(/(\{\w+\})/g)) {
    container.append(/^\{\w+\}$/.test(part) ? node('mark',part) : part);
  }
}
function count(status) {
  return catalog.entries.filter(entry=>entry.status===status).length;
}
function amount(n, label) {
  return n+' '+label+(n===1?'':'s');
}
function createRow(entry,index) {
  const row = node('li');
  const key = node('small',entry.key,'key');
  key.id = 'key-'+index;
  const source = node('p',null,'source');
  writeSource(source,entry.source);
  const translation = node('p',entry.target||'—','translation');
  translation.lang = catalog.locale;
  translation.dir = 'auto';
  const state = node('span');
  statusLabel(state,entry.status);
  const edit = node('button','Edit','edit');
  edit.id = 'edit-'+index;
  edit.setAttribute('aria-describedby',key.id);
  edit.onclick = ()=>openEntry(index);
  row.append(key,source,translation,state,edit);
  return row;
}

function displayList() {
  const query = el('search').value.trim().toLowerCase();
  const filter = el('filter').value;
  const total = catalog.entries.length;
  const approved = count('approved');
  el('project').replaceChildren(catalog.project, node('span',catalog.locale));
  el('translation-heading').textContent = 'Translation · '+catalog.locale;
  el('approval').max = total || 1;
  el('approval').value = approved;
  el('approved-count').textContent = approved+' of '+total+' approved';
  el('breakdown').textContent = amount(count('draft'),'draft')+' · '+count('empty')+' empty';

  const list = el('rows');
  list.replaceChildren();
  unfinished = [];
  catalog.entries.forEach((entry,index)=>{
    if (filter==='unfinished' ? entry.status==='approved' : filter!=='all' && entry.status!==filter) return;
    if (![entry.key,entry.source,entry.target].some(value=>value.toLowerCase().includes(query))) return;
    list.append(createRow(entry,index));
    if (entry.status!=='approved') unfinished.push(index);
  });
  el('count').textContent = list.childElementCount+' shown';
  el('no-results').hidden = !!list.childElementCount;
  el('remaining').textContent = '('+unfinished.length+')';
  el('review').disabled = !unfinished.length;
  el('review').title = query || filter!=='all'
    ? 'Review unfinished entries in these results'
    : 'Review drafts and empty entries';
  if (!list.childElementCount) {
    el('no-results').querySelector('p').textContent =
      !query && filter==='unfinished' ? 'All entries approved' : 'No matching entries';
  }
  updateHistory();
}

function save() {
  localStorage.setItem(storageKey,JSON.stringify(catalog));
  el('saved').hidden = false;
  displayList();
}
function resetFilters() {
  el('search').value = '';
  el('filter').value = 'all';
}
function readCatalog(data) {
  catalog = data;
  past = [];
  future = [];
  resetFilters();
  save();
}

// Each change keeps the unmodified catalog on either side of one user decision.
// Cursor information stays in this tab, never in exported or saved catalogs.
function updateHistory() {
  for (const [action,stack] of [['undo',past],['redo',future]]) {
    const change = stack.at(-1);
    const name = action==='undo'?'Undo':'Redo';
    el(action).disabled = !change;
    el(action).title = name+(change?' · '+change.key:'');
    const button = el(action+'-review');
    button.disabled = !change || change.review!==review;
    button.title = button.disabled ? name : el(action).title;
  }
}
function restore(redo) {
  const from = redo?future:past;
  const to = redo?past:future;
  const change = from.at(-1);
  if (!change || (review && change.review!==review)) return;
  to.push(from.pop());
  catalog = redo ? change.after : change.before;
  save();
  if (review) {
    review.position = change.position;
    el('activity').textContent = redo ? 'Redone' : 'Undone';
    if (redo) advance();
    else showStep();
  } else {
    const action = el(redo?'redo':'undo');
    if (action.disabled) el(redo?'undo':'redo').focus();
  }
}

// A review visits the current results in catalog order, once each. Recompute
// eligibility after every change so a previous step never lands on an approval.
function startReview() {
  if (!unfinished.length) return;
  review = {items:unfinished.slice(),position:0};
  opener = 'review';
  el('activity').textContent = '';
  showStep();
}
function seek(direction) {
  let pos = review.position+direction;
  while (pos>=0 && pos<review.items.length && !unfinished.includes(review.items[pos])) {
    pos+=direction;
  }
  return pos;
}
function advance(direction=1) {
  const next = seek(direction);
  if (next<0) return;
  review.position = next;
  showStep();
}
function showStep() {
  const size = review.items.length;
  const done = review.position===size;
  el('previous').disabled = seek(-1)<0;
  el('heading').textContent = done ? 'Review finished' : 'Review · '+(review.position+1)+' of '+size;
  el('position').max = size;
  el('position').value = done ? size : review.position+1;
  if (!done) {
    openEntry(review.items[review.position]);
    return;
  }
  selected = null;
  el('entry').hidden = true;
  el('finish').hidden = false;
  const left = catalog.entries.length-count('approved');
  const more = unfinished.length;
  el('result').textContent = !left ? 'All entries approved' :
    more ? more+' still unfinished' : 'No more unfinished entries in these results';
  el('summary').textContent = el('approved-count').textContent+' in '+catalog.project+' · '+catalog.locale+'.';
  el('fallback').textContent = left
    ? 'The language pack will use English for '+left+' unfinished '+(left===1?'entry':'entries')+'.'
    : 'The language pack is ready to download.';
  el('again').hidden = !more;
  el('again').textContent = 'Review remaining ('+more+')';
  el('export').hidden = !!more;
  el(more?'again':'return').focus();
}
function openEntry(index) {
  selected = index;
  if (!review) {
    opener = 'edit-'+index;
    el('activity').textContent = '';
    el('heading').textContent = 'Edit translation';
  }
  el('entry').hidden = false;
  el('finish').hidden = true;
  for (const id of ['previous','position','undo-review','redo-review','skip']) {
    el(id).hidden = !review;
  }
  el('cancel').hidden = !!review;
  dialog.classList.toggle('review',!!review);
  el('approve').querySelector('span').textContent = review ? 'Approve & next' : 'Approve';
  el('draft').title = review ? 'Save draft and continue' : 'Save draft';
  const entry = catalog.entries[index];
  el('key').textContent = entry.key;
  statusLabel(el('state'),entry.status);
  writeSource(el('source'),entry.source);
  el('note').textContent = entry.note || '';
  el('locale').textContent = catalog.locale;
  target.lang = catalog.locale;
  target.value = entry.target;
  target.setSelectionRange(target.value.length,target.value.length);
  updateHistory();
  checkTranslation();
  if (!dialog.open) dialog.showModal();
  target.focus({preventScroll:true});
  dialog.querySelector('.details').scrollTop = 0;
  revealTranslation();
}
function revealTranslation() {
  if (dialog.open && document.activeElement===target) {
    target.scrollIntoView({block:'nearest'});
  }
}
window.addEventListener('resize',revealTranslation);

function closeEntry() {
  review = null;
  selected = null;
  dialog.close();
  const previous = el(opener);
  const destination = previous && !previous.disabled ? previous : el('filter');
  destination.focus({preventScroll:true});
  destination.scrollIntoView({block:'nearest'});
}
function leave(action) {
  if (selected===null || target.value===catalog.entries[selected].target) {
    action();
    return;
  }
  const prompt = el('discard');
  el('unsaved').textContent = 'The changes to '+catalog.entries[selected].key+' haven’t been saved.';
  prompt.returnValue = '';
  prompt.onclose = ()=>{
    if (prompt.returnValue==='discard') action();
    else target.focus();
  };
  prompt.showModal();
}

// Match each substitution once, regardless of word order.
function slots(text) {
  return text.match(/\{\w+\}/g)||[];
}
function checkTranslation(submit) {
  const entry = catalog.entries[selected];
  const missing = slots(entry.source);
  const extra = [];
  for (const slot of slots(target.value)) {
    const pos = missing.indexOf(slot);
    if (pos===-1) extra.push(slot);
    else missing.splice(pos,1);
  }
  const checks = el('checks');
  checks.replaceChildren();
  for (const slot of new Set(missing)) {
    const insert = node('button','Insert '+slot);
    insert.type = 'button';
    insert.onclick = ()=>{
      target.setRangeText(slot,target.selectionStart,target.selectionEnd,'end');
      target.focus();
      checkTranslation();
    };
    checks.append(insert);
  }
  const empty = !target.value.trim();
  let issue = '';
  if (empty && submit) {
    issue = review ? 'Enter a translation or skip this entry.' : 'Enter a translation first.';
  }
  else if ((submit==='approved' || !submit) && !empty) {
    if (missing.length) issue = 'Missing '+missing.join(' ')+'.';
    if (extra.length) issue += ' Remove extra '+extra.join(' ')+'.';
  }
  if (!issue && !missing.length && !extra.length && slots(entry.source).length) {
    checks.append(node('span','✓ Placeholders match'));
  }
  el('problem').textContent = issue.trim();
  target.setAttribute('aria-invalid',String(!!issue));
  el('clear').disabled = entry.status==='empty' && !target.value;
  return !issue;
}
function saveEntry(status) {
  const entry = catalog.entries[selected];
  const text = status==='empty' ? '' : target.value.trim();
  if (status!=='empty' && !checkTranslation(status)) {
    target.focus();
    el('problem').scrollIntoView({block:'nearest'});
    return;
  }
  if (entry.target!==text || entry.status!==status) {
    const entries = catalog.entries.slice();
    entries[selected] = {...entry,target:text,status};
    const after = {...catalog,entries};
    past.push({before:catalog,after,key:entry.key,review,position:review?.position});
    future = [];
    catalog = after;
    save();
  }
  if (review) {
    el('activity').textContent = {approved:'Approved',draft:'Draft saved',empty:'Cleared'}[status];
    advance();
  } else closeEntry();
}

el('search').oninput = displayList;
el('filter').onchange = displayList;
el('reset').onclick = ()=>{
  resetFilters();
  displayList();
  el('search').focus();
};
el('review').onclick = startReview;
el('again').onclick = startReview;
el('return').onclick = closeEntry;
el('previous').onclick = ()=>leave(()=>{ el('activity').textContent = ''; advance(-1); });
el('skip').onclick = ()=>leave(()=>{ el('activity').textContent = 'Skipped'; advance(); });
el('cancel').onclick = closeEntry;
el('close').onclick = ()=>leave(closeEntry);
dialog.oncancel = e=>{
  e.preventDefault();
  leave(closeEntry);
};
target.oninput = ()=>checkTranslation();
el('draft').onclick = ()=>saveEntry('draft');
el('clear').onclick = ()=>saveEntry('empty');
el('entry').onsubmit = e=>{
  e.preventDefault();
  saveEntry('approved');
};
el('undo').onclick = ()=>restore(false);
el('redo').onclick = ()=>restore(true);
el('undo-review').onclick = ()=>leave(()=>restore(false));
el('redo-review').onclick = ()=>leave(()=>restore(true));

function download(data,name) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download=name+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function publish() {
  const strings=Object.fromEntries(catalog.entries.map(e=>[e.key,e.status==='approved'?e.target:e.source]));
  download({locale:catalog.locale,strings},catalog.locale+'-visitor');
}
el('copy').onclick = ()=>download(catalog,catalog.locale+'-catalog');
el('publish').onclick = publish;
el('export').onclick = publish;
el('open').onclick = ()=>el('file').click();
el('file').onchange = async e=>{
  const file=e.target.files[0];
  if (!file) return;
  e.target.value='';
  el('file-error').textContent = '';
  let data;
  try {
    data=JSON.parse(await file.text());
  } catch {
    el('file-error').textContent = 'Couldn’t read this JSON file. Choose a Gallery Desk catalog.';
    return;
  }
  if (data?.format!=='gallery-catalog/1' || !Array.isArray(data.entries) ||
      !data.entries.every(entry=>entry && Object.hasOwn(states,entry.status) &&
        [entry.key,entry.source,entry.target].every(value=>typeof value==='string'))) {
    el('file-error').textContent = 'Choose a Gallery Desk catalog (.json).';
    return;
  }
  readCatalog(data);
};

const files = el('files');
function fileMenu(expanded) {
  files.setAttribute('aria-expanded',String(expanded));
}
files.onclick = ()=>fileMenu(files.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{
  if (!files.contains(e.target)) fileMenu(false);
});
document.addEventListener('focusin',e=>{
  if (e.target!==files && !el('file-actions').contains(e.target)) fileMenu(false);
});

if (/Mac|iPhone|iPad/.test(navigator.platform)) {
  for (const label of document.querySelectorAll('kbd')) label.textContent = label.textContent.replace('Ctrl','⌘');
}
document.addEventListener('keydown',e=>{
  if (e.defaultPrevented || e.isComposing || e.keyCode===229 || el('discard').open || !catalog) return;
  const key = e.key.toLowerCase();
  const mod = e.ctrlKey || e.metaKey;
  const editing = dialog.open && selected!==null;
  const typing = e.target.matches('input, textarea, select') || e.target.isContentEditable;
  let id;
  if (key==='escape' && files.getAttribute('aria-expanded')==='true') {
    fileMenu(false);
    files.focus();
    return;
  }
  if (editing && mod && !e.altKey) {
    if (key==='enter') id = e.shiftKey?'draft':'approve';
    if (key==='s' && !e.shiftKey) id = 'draft';
  }
  if (!mod && e.altKey && review) {
    if (key==='arrowleft') id = 'previous';
    if (key==='arrowright' && editing) id = 'skip';
  }
  if (!mod && !e.altKey && !typing && !dialog.open && key==='r') id = 'review';
  const textUndo = typing && e.target!==el('filter') && !(e.target===target && editing && target.value===catalog.entries[selected].target);
  if (mod && !e.altKey && !textUndo && (!dialog.open || review)) {
    if (key==='z' || key==='y') {
      id = key==='y' || e.shiftKey ? 'redo' : 'undo';
      if (review) id += '-review';
    }
  }
  if (id) {
    e.preventDefault();
    if (!e.repeat) el(id).click();
  }
});

const narrow = matchMedia('(max-width:750px)');
function setSearchHint() {
  el('search').placeholder = narrow.matches ? 'Search' : 'Search key, source or translation';
}
narrow.addEventListener('change',setSearchHint);
setSearchHint();
const saved = localStorage.getItem(storageKey);
if (saved) readCatalog(JSON.parse(saved));
else fetch('catalogs/zh-Hant.json').then(r=>r.json()).then(readCatalog);
