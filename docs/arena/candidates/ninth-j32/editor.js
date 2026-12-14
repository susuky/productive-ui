'use strict';

const el = id => document.getElementById(id);
const dialog = el('editor');
const form = dialog.querySelector('form');
const target = el('target');
const storageKey = 'gallery-desk/current-v1';
let catalog, selected, past=[], future=[];
let review=false, reviewStart=0, undone=0;

function matches() {
  const query = el('search').value.trim().toLowerCase();
  const filter = el('filter').value;
  const result = [];
  catalog.entries.forEach((entry,index)=>{
    if (filter==='unfinished' ? entry.status==='approved' : filter!=='all' && entry.status!==filter) return;
    if ([entry.key,entry.source,entry.target].some(value=>value.toLowerCase().includes(query))) result.push(index);
  });
  return result;
}

function unfinished(ids=matches()) {
  return ids.filter(index=>catalog.entries[index].status!=='approved');
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function displayList() {
  const ids=matches(), left=unfinished(ids).length;
  const approved=catalog.entries.filter(entry=>entry.status==='approved').length;
  el('project').textContent=catalog.project+' · '+catalog.locale;
  el('progress').max=catalog.entries.length || 1;
  el('progress').value=approved;
  el('count').textContent=approved+' of '+catalog.entries.length+' approved';
  el('shown').textContent=ids.length+' shown';
  el('empty').hidden=!!ids.length;
  el('total').textContent=left;
  el('review').disabled=!left;
  el('review').title='Review drafts and empty entries in these results (R)';
  el('undo').disabled=!past.length;
  el('redo').disabled=!future.length;
  const rows=document.createDocumentFragment();
  for (const index of ids) {
    const entry=catalog.entries[index];
    const row=document.createElement('li');
    const copy=node('div','copy','');
    const info=node('div','identity','');
    const badge=node('span','badge',entry.status);
    badge.dataset.state=entry.status;
    info.append(node('small','',entry.key),badge);
    const translation=node('p',entry.target?'translation':'missing',entry.target||'—');
    translation.lang=catalog.locale;
    copy.append(info,node('p','original',entry.source),translation);
    const edit=node('button','','Edit');
    edit.id='edit-'+index;
    edit.setAttribute('aria-label','Edit '+entry.key);
    edit.onclick=()=>{review=false;openEntry(index)};
    row.append(copy,edit);
    rows.append(row);
  }
  el('rows').replaceChildren(rows);
}

function save() {
  localStorage.setItem(storageKey,JSON.stringify(catalog));
  el('saved').textContent='Saved on device';
  displayList();
}

function resetView() {
  el('search').value='';
  el('filter').value='all';
}

function readCatalog(data) {
  catalog=data;
  past=[];future=[];
  resetView();
  save();
}

function historyStep(from,to) {
  if (!from.length) return;
  const {data,index}=from.pop();
  to.push({data:catalog,index});
  catalog=data;
  save();
  return index;
}

function dirty() {
  return target.value!==catalog.entries[selected].target;
}

function updateHistory() {
  const changed=dirty();
  el('reviewUndo').disabled=changed || past.length<=reviewStart;
  el('reviewRedo').disabled=changed || !undone;
}

function reviewHistory(redo) {
  if (redo ? !undone : past.length<=reviewStart) return;
  if (!form.hidden && dirty()) return;
  const index=redo ? historyStep(future,past) : historyStep(past,future);
  undone+=redo?-1:1;
  if (!redo && unfinished().includes(index)) openEntry(index);
  else nextEntry(index);
}

function startReview() {
  const ids=unfinished();
  if (!ids.length) return;
  review=true;
  reviewStart=past.length;
  undone=0;
  openEntry(ids[0]);
}

function openEntry(index) {
  selected=index;
  const entry=catalog.entries[index];
  form.hidden=false;
  el('finish').hidden=true;
  dialog.setAttribute('aria-labelledby','key');
  el('mode').textContent=review ? 'Review · '+unfinished().length+' unfinished' : catalog.project;
  el('movement').hidden=!review;
  el('reviewHistory').hidden=!review;
  el('previous').disabled=!review || !unfinished().some(i=>i<index);
  el('approve').querySelector('span').textContent=review?'Approve & next':'Approve';
  el('draft').title=review?'Save draft and go to the next entry':'Save draft';
  el('key').textContent=entry.key;
  el('state').textContent=entry.status;
  el('state').dataset.state=entry.status;
  el('source').textContent=entry.source;
  el('note').textContent=entry.note;
  el('locale').textContent=catalog.locale;
  target.lang=catalog.locale;
  target.value=entry.target;
  target.setAttribute('aria-invalid','false');
  el('problem').textContent='';
  showTokens(entry.source);
  updateHistory();
  if (!dialog.open) dialog.showModal();
  el('sheet').scrollTop=0;
  // Touch reviewers can approve the existing draft without opening a keyboard.
  if (matchMedia('(pointer: coarse)').matches) el('key').focus({preventScroll:true});
  else target.focus({preventScroll:true});
}

function nextEntry(after=selected) {
  const remaining=unfinished();
  const following=remaining.find(i=>i>after);
  if (following!==undefined) return openEntry(following);
  form.hidden=true;
  el('finish').hidden=false;
  dialog.setAttribute('aria-labelledby','result');
  el('result').textContent=remaining.length ? 'End of review' : 'Review complete';
  el('summary').textContent=remaining.length ?
    remaining.length+' unfinished in this selection.' :
    'All translations in this selection are approved.';
  if (el('filter').value==='draft' || el('filter').value==='empty' || el('search').value.trim()) {
    const all=catalog.entries.filter(entry=>entry.status!=='approved').length;
    el('summary').textContent=remaining.length+' unfinished in these results · '+all+' unfinished in the catalog.';
  }
  el('again').hidden=!remaining.length;
  el('finishUndo').hidden=past.length<=reviewStart;
  el('close').classList.toggle('primary',!remaining.length);
  el('close').focus();
}

function move(direction) {
  const go=()=>{
    if (direction>0) return nextEntry();
    const before=unfinished().findLast(i=>i<selected);
    if (before!==undefined) openEntry(before);
  };
  if (!dirty()) return go();
  const leave=el('leave');
  leave.returnValue='keep';
  leave.onclose=()=>{
    if (leave.returnValue==='discard') go();
    if (leave.returnValue==='draft' && commit('draft')) go();
  };
  leave.showModal();
}

const slots=text=>text.match(/\{\w+\}/g)||[];

function showTokens(source) {
  const tokens=el('tokens');
  tokens.replaceChildren();
  const names=new Set(slots(source));
  if (!names.size) return;
  tokens.append('Insert');
  for (const name of names) {
    const add=node('button','',name);
    add.type='button';
    add.title='Insert '+name+' at the cursor';
    add.onclick=()=>{
      target.setRangeText(name,target.selectionStart,target.selectionEnd,'end');
      target.focus();
      target.dispatchEvent(new Event('input'));
    };
    tokens.append(add);
  }
}

function problemFor(value,approve) {
  if (!value) return 'Enter a translation or choose Clear.';
  if (!approve) return '';
  const extra=slots(value), missing=[];
  for (const name of slots(catalog.entries[selected].source)) {
    const index=extra.indexOf(name);
    if (index<0) missing.push(name);
    else extra.splice(index,1);
  }
  const issues=[];
  if (missing.length) issues.push('Missing '+missing.join(', ')+'.');
  if (extra.length) issues.push('Remove extra '+extra.join(', ')+'.');
  return issues.length?'Check placeholders. '+issues.join(' '):'';
}

function showProblem(message) {
  el('problem').textContent=message;
  target.setAttribute('aria-invalid',String(!!message));
  if (message) {
    target.focus({preventScroll:true});
    el('problem').scrollIntoView({block:'nearest'});
  }
}

function commit(status) {
  const entry=catalog.entries[selected];
  const value=status==='empty'?'':target.value.trim();
  const problem=status==='empty'?'':problemFor(value,status==='approved');
  if (problem) {
    showProblem(problem);
    return false;
  }
  if (entry.target===value && entry.status===status) return true;
  past.push({data:catalog,index:selected});
  future=[];
  undone=0;
  const entries=catalog.entries.slice();
  entries[selected]={...entry,target:value,status};
  catalog={...catalog,entries};
  save();
  return true;
}

function saveEntry(status) {
  if (!commit(status)) return;
  if (review) nextEntry();
  else dialog.close();
}

target.oninput=()=>{
  if (target.getAttribute('aria-invalid')==='true') showProblem(problemFor(target.value.trim(),true));
  updateHistory();
};
el('search').oninput=displayList;
el('filter').onchange=displayList;
el('reset').onclick=()=>{resetView();displayList();el('search').focus()};
el('review').onclick=startReview;
el('again').onclick=()=>openEntry(unfinished()[0]);
el('cancel').onclick=el('close').onclick=()=>dialog.close();
el('previous').onclick=()=>move(-1);
el('skip').onclick=()=>move(1);
el('draft').onclick=()=>saveEntry('draft');
el('clear').onclick=()=>saveEntry('empty');
form.onsubmit=e=>{e.preventDefault();saveEntry('approved')};
el('undo').onclick=()=>historyStep(past,future);
el('redo').onclick=()=>historyStep(future,past);
el('reviewUndo').onclick=el('finishUndo').onclick=()=>reviewHistory(false);
el('reviewRedo').onclick=()=>reviewHistory(true);
dialog.onclose=()=>{
  const origin=review?el('review'):el('edit-'+selected);
  (origin&&!origin.disabled?origin:el('search')).focus({preventScroll:true});
  review=false;
};

document.addEventListener('keydown',event=>{
  if (event.defaultPrevented || event.isComposing || event.altKey || el('leave').open) return;
  const key=event.key.toLowerCase();
  const mod=event.ctrlKey || event.metaKey;
  const editable=event.target.matches('input,textarea,select,[contenteditable]');
  if (!dialog.open && !editable && !mod && key==='r' && !el('review').disabled) {
    event.preventDefault();
    startReview();
    return;
  }
  if (!mod) return;
  if (dialog.open && !form.hidden && !event.shiftKey) {
    const commands={enter:'approve',s:'draft',arrowdown:'skip',arrowup:'previous'};
    if (commands[key] && (review || !key.startsWith('arrow'))) {
      event.preventDefault();
      if (!event.repeat) el(commands[key]).click();
      return;
    }
  }
  if (key!=='z' && key!=='y') return;
  const redo=key==='y' || event.shiftKey;
  if (dialog.open) {
    if (!review || (!form.hidden && dirty()) || (redo?!undone:past.length<=reviewStart)) return;
    event.preventDefault();
    reviewHistory(redo);
  } else if (!editable) {
    event.preventDefault();
    el(redo?'redo':'undo').click();
  }
});

function closeFiles() {
  if (el('fileActions').matches(':popover-open')) el('fileActions').hidePopover();
}

function download(data,name) {
  closeFiles();
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download=name+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
el('copy').onclick=()=>download(catalog,catalog.locale+'-catalog');
el('publish').onclick=()=>{
  const strings=Object.fromEntries(catalog.entries.map(e=>[e.key,e.status==='approved'?e.target:e.source]));
  download({locale:catalog.locale,strings},catalog.locale+'-visitor');
};
el('open').onclick=()=>{closeFiles();el('file').click()};
el('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  let data;
  try { data=JSON.parse(await file.text()) }
  catch { return alert('Choose a Gallery Desk catalog.') }
  if(data?.format!=='gallery-catalog/1' || !Array.isArray(data.entries)) return alert('Choose a Gallery Desk catalog.');
  readCatalog(data);
};
const saved=localStorage.getItem(storageKey);
if(saved)readCatalog(JSON.parse(saved));
else fetch('catalogs/zh-Hant.json').then(r=>r.json()).then(readCatalog);
