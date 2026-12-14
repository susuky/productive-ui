'use strict';
const el = id => document.getElementById(id);
const target = el('target');
const search = el('search');
const filter = el('filter');
const list = el('rows');
const narrow = matchMedia('(max-width:820px)');
const storageKey = 'gallery-desk/current-v1';
const viewKey = 'gallery-desk/review';
const labels = {unfinished:'Unfinished',all:'All',empty:'Empty',draft:'Draft',approved:'Approved'};
const languageNames = new Intl.DisplayNames(['en'], {type:'language'});
const mac = /Mac|iPhone|iPad/.test(navigator.platform);
let catalog, selected, visible=[], past=[], future=[];
let editing=false, composing=false, pending=new Map(), rememberedKey;
let retrySave=null;
const current = () => catalog.entries[selected];
const inReview = () => !['approved','all'].includes(filter.value);
const ordered = () => visible.indexOf(selected);
const entries = () => catalog.entries;
const row = index => list.querySelector('[data-index="'+index+'"]');

document.querySelectorAll('[data-key]').forEach(node=>{
  const mod=mac?'⌘':'Ctrl';
  node.textContent=mod+' '+node.dataset.key+(node.dataset.key==='Z'?' / '+mod+' Shift Z':'');
});

function language(locale) {
  try { return languageNames.of(locale) } catch { return locale }
}
function announce(text) {
  const note=el('feedback');
  if(!note.firstChild) note.append(document.createTextNode(text));
  else if(note.firstChild.data!==text) note.firstChild.data=text;
}
function failure(message, retry) {
  retrySave=retry;
  el('failure').hidden=!message;
  el('failure').querySelector('span').textContent=message;
  el('retry').hidden=!retry;
}
el('retry').onclick=()=>retrySave?.();
function write(data,retry) {
  try {
    localStorage.setItem(storageKey,JSON.stringify(data));
    failure('');
    return true;
  } catch {
    announce('Not saved');
    failure('Device storage failed. Free space or allow site storage, then retry.',retry);
    return false;
  }
}

// Keep the review session separate from the public gallery-catalog/1 document.
function remember() {
  if (!catalog) return;
  const {project,locale,edition}=catalog;
  try {
    sessionStorage.setItem(viewKey, JSON.stringify({
      project,locale,edition,search:search.value,filter:filter.value,editing,
      key:rememberedKey,pending:[...pending],scroll:list.scrollTop
    }));
  } catch {
    if (pending.size) announce('Edits in this tab only');
  }
}
function readCatalog(data,restore=false) {
  let view;
  if (restore) {
    try {
      const saved=JSON.parse(sessionStorage.getItem(viewKey));
      if(saved && ['project','locale','edition'].every(k=>data[k]===saved[k])) view=saved;
    } catch {}
  }
  catalog=data;
  past=[]; future=[];
  editing=!!view?.editing;
  pending=new Map(view?.pending);
  rememberedKey=view?.key;
  filter.value=view?.filter || 'unfinished';
  search.value=view?.search || '';
  selected=entries().findIndex(e=>e.key===rememberedKey);
  document.querySelector('main').hidden=false;
  el('project').textContent=catalog.project;
  el('locale').textContent=language(catalog.locale)+' · '+catalog.locale;
  target.lang=catalog.locale;
  el('language').textContent=' · '+catalog.locale;
  list.scrollTop=0;
  displayList();
  if(view?.scroll) list.scrollTop=view.scroll;
  announce(pending.size ? pending.size+' unsaved' : 'Saved on device');
  remember();
}
function span(text,css) {
  const node=document.createElement('span');
  node.className=css;
  node.textContent=text;
  return node;
}
function updateHistory() {
  for(const [action,changes] of [['undo',past],['redo',future]]) {
    const button=el(action);
    const name=action==='undo'?'Undo':'Redo';
    const latest=changes.at(-1);
    button.disabled=!latest;
    button.title=latest ? name+' '+latest.action+' · '+latest.after.key : name;
    button.setAttribute('aria-label',button.title);
  }
}
function matches(entry) {
  const q=search.value.trim().toLowerCase();
  return !q || [entry.key,entry.source,entry.target].some(value=>value.toLowerCase().includes(q));
}
function displayList(preferred=selected) {
  const results={unfinished:[],all:[],empty:[],draft:[],approved:[]};
  let approved=0;
  entries().forEach((entry,i)=>{
    if(entry.status==='approved') approved++;
    if(!matches(entry)) return;
    results.all.push(i);
    results[entry.status].push(i);
    if(entry.status!=='approved') results.unfinished.push(i);
  });
  const total=entries().length, remaining=total-approved;
  Array.from(filter.options).forEach(o=>o.textContent=labels[o.value]+' ('+results[o.value].length+')');
  visible=results[filter.value];
  selected=visible.includes(preferred) ? preferred : visible[0];
  if(selected===undefined) editing=false;
  else if(!rememberedKey) rememberedKey=current().key;
  el('review').hidden=!visible.length;
  el('count').innerHTML='<strong>'+approved+' of '+total+' approved</strong><span>'+remaining+' unfinished</span>';
  el('track').firstElementChild.style.width=(total?100*approved/total:0)+'%';
  const rows=document.createDocumentFragment();
  visible.forEach(i=>{
    const entry=entries()[i];
    const li=document.createElement('li');
    const button=document.createElement('button');
    button.dataset.index=i;
    button.tabIndex=i===selected?0:-1;
    if(i===selected && !narrow.matches) button.setAttribute('aria-current','true');
    const meta=span('','record');
    const edited=span('Edited','edited');
    edited.hidden=!pending.has(entry.key);
    meta.append(span(entry.key,'identifier'),edited,span(labels[entry.status],'status '+entry.status));
    const translation=span(entry.target,'record-target');
    translation.lang=catalog.locale;
    translation.dir='auto';
    button.append(meta,span(entry.source,'record-source'),translation);
    button.onclick=()=>openEntry(i,true);
    li.append(button);
    rows.append(li);
  });
  const scroll=list.scrollTop;
  list.replaceChildren(rows);
  list.scrollTop=scroll;
  updateHistory();
  document.body.classList.toggle('editing',editing);
  el('editor').hidden=!visible.length;
  el('none').hidden=el('finished').hidden=!!visible.length;
  if(visible.length) showEntry();
  else {
    const query=search.value.trim();
    const complete=!remaining && total>0 && !query && filter.value==='unfinished';
    const message=query?'No matching '+labels[filter.value].toLowerCase()+' entries':
      !total?'No catalog entries': complete?'All translations approved':'No '+labels[filter.value].toLowerCase()+' entries';
    el('none').querySelector('h3').textContent=message.replace('matching all','matching');
    el('reset').textContent=query?'Clear search':'Show all entries';
    el('reset').hidden=!total;
    el('finished').querySelector('h3').textContent=complete?'Ready for visitors':query?'No results':'No entries in this view';
    el('finished').querySelector('p').textContent=complete ? total+' approved translations in '+language(catalog.locale) : 'Change the search or status to continue.';
    const button=el('finished').querySelector('button');
    button.hidden=!complete;
    button.textContent='Download language pack';
    button.onclick=()=>el('publish').click();
  }
}
function displayStatus() {
  const entry=current();
  const dirty=pending.has(entry.key);
  el('cancel').hidden=!dirty;
  row(selected).querySelector('.edited').hidden=!dirty;

  el('clear').disabled=!dirty && entry.status==='empty' && !entry.target;
}
function showEntry() {
  const entry=current();
  const draft=pending.get(entry.key);
  el('key').textContent=entry.key;
  el('state').className='status '+entry.status;
  el('state').textContent=labels[entry.status];
  el('source').replaceChildren(...entry.source.split(/(\{\w+\})/g).map((part,i)=>{
    if(i%2===0) return part;
    const mark=document.createElement('mark');
    mark.textContent=part;
    return mark;
  }));
  el('note').textContent=entry.note || '';
  el('note').hidden=!entry.note;
  target.value=draft?.text ?? entry.target;
  if(draft) target.setSelectionRange(draft.start,draft.end);
  target.scrollTop=0;
  el('editArea').scrollTop=0;
  el('position').textContent=(ordered()+1)+' / '+visible.length;
  el('previous').disabled=ordered()<=0;
  el('next').disabled=ordered()===visible.length-1;
  const nextKey=inReview() && visible.length>1 ? entries()[visible[(ordered()+1)%visible.length]].key : '';
  el('approve').querySelector('span').textContent=nextKey?'Approve & next':'Approve';
  el('upNext').textContent=nextKey?'Next · '+nextKey:'';
  el('draft').querySelector('svg').toggleAttribute('hidden',!nextKey);
  el('draft').title=nextKey?'Save draft & continue to '+nextKey:'Save draft';
  displayStatus();
  checkTokens();
}
function showSelected() {
  const button=row(selected);
  if(!button || !button.offsetWidth) return;
  const box=button.getBoundingClientRect(), bounds=list.getBoundingClientRect();
  if(box.top<bounds.top) list.scrollTop+=box.top-bounds.top;
  else if(box.bottom>bounds.bottom) list.scrollTop+=Math.min(box.top-bounds.top,box.bottom-bounds.bottom);
}
function focusEditor() {
  if(!current()) return;
  target.focus({preventScroll:true});
  const area=el('editArea').getBoundingClientRect(), rect=target.getBoundingClientRect();
  if(rect.bottom>area.bottom || rect.top<area.top) target.scrollIntoView({block:'nearest'});
}
function focusRow() {
  if(current()){
    showSelected();
    row(selected).focus({preventScroll:true});
  } else el('none').querySelector('h3').focus();
}
function openEntry(index,focus=false) {
  if(!visible.includes(index)) return;
  if(index!==selected) {
    row(selected)?.removeAttribute('aria-current');
    if(row(selected)) row(selected).tabIndex=-1;
    selected=index;
    showEntry();
  }
  rememberedKey=current().key;
  row(selected).tabIndex=0;
  if(!narrow.matches) row(selected).setAttribute('aria-current','true');
  editing=focus;
  document.body.classList.toggle('editing',editing);
  showSelected();
  if(focus) focusEditor();
  else focusRow();
  announce(pending.has(current().key)?'Unsaved changes':narrow.matches?catalog.locale:current().key);
  remember();
}
function returnToList() {
  editing=false;
  document.body.classList.remove('editing');
  focusRow();
  remember();
}
function move(step,focus=true) {
  const next=visible[ordered()+step];
  if(next!==undefined) openEntry(next,focus);
}
function applyFilter() {
  editing=false;
  displayList(entries().findIndex(e=>e.key===rememberedKey));
  showSelected();
  announce(visible.length+' shown');
  remember();
}
el('reset').onclick=()=>{
  if(search.value.trim()) search.value='';
  else filter.value='all';
  applyFilter();
  if(current()) focusRow();
  else filter.focus();
};
search.oninput=applyFilter;
filter.onchange=applyFilter;
el('review').onclick=()=>openEntry(selected,true);
el('back').onclick=returnToList;
el('previous').onclick=()=>move(-1);
el('next').onclick=()=>move(1);
list.onkeydown=event=>{
  if(event.altKey || event.ctrlKey || event.metaKey) return;
  const step={ArrowUp:-1,ArrowDown:1}[event.key];
  if(step){ event.preventDefault(); move(step,false); }
  if(event.key==='Home'||event.key==='End') {
    event.preventDefault();
    openEntry(event.key==='Home'?visible[0]:visible.at(-1));
  }
};

function slots(value) { return value.match(/\{\w+\}/g) || []; }
let shownSlots;
function checkTokens(requireText=false,typing=false) {
  const required=slots(current().source);
  const extras=slots(target.value);
  const values=extras.join(' ');
  if(typing && shownSlots===values) return;
  shownSlots=requireText&&!target.value.trim()?null:values;
  const missing=[];
  const tokens=el('tokens');
  tokens.replaceChildren();
  required.forEach(slot=>{
    const found=extras.indexOf(slot);
    if(found===-1) {
      missing.push(slot);
      const insert=document.createElement('button');
      insert.textContent='Insert '+slot;
      insert.onclick=()=>{
        focusEditor();
        if(!document.execCommand('insertText',false,slot)) {
          target.setRangeText(slot,target.selectionStart,target.selectionEnd,'end');
          updateDraft();
        }
      };
      tokens.append(insert);
    } else {
      extras.splice(found,1);
      const match=span(slot,'');
      match.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><use href="#tick"/></svg>');
      tokens.append(match);
    }
  });
  const issues=[];
  if(requireText && !target.value.trim()) issues.push(el('clear').disabled?'Enter a translation.':'Enter a translation or choose Clear.');
  if(missing.length) issues.push('Missing '+missing.join(' '));
  if(extras.length) issues.push('Extra '+extras.join(' '));
  el('problem').textContent=issues.join(' · ');
  if(issues.length) target.setAttribute('aria-invalid','true');
  else target.removeAttribute('aria-invalid');
  return !(missing.length || extras.length);
}
function updateDraft() {
  const entry=current();
  if(!entry) return;
  if(retrySave) failure('');
  const wasDirty=pending.has(entry.key);
  if(target.value===entry.target) pending.delete(entry.key);
  else pending.set(entry.key,{text:target.value,start:target.selectionStart,end:target.selectionEnd});
  if(wasDirty!==pending.has(entry.key)) {
    displayStatus();
    announce(pending.has(entry.key)?'Unsaved changes':'No changes');
  }
  checkTokens(false,true);
  remember();
}
target.oninput=updateDraft;
target.addEventListener('selectionchange',()=>{
  if(!current()) return;
  const draft=pending.get(current().key);
  if(!draft || draft.text!==target.value) return;
  draft.start=target.selectionStart;
  draft.end=target.selectionEnd;
  remember();
});
target.addEventListener('compositionstart',()=>composing=true);
target.addEventListener('compositionend',()=>composing=false);
el('cancel').onclick=()=>{
  pending.delete(current().key);
  showEntry();
  announce('Changes canceled');
  focusEditor();
  remember();
};
function replace(index,entry,retry) {
  const next=entries().slice();
  next[index]=entry;
  const updated={...catalog,entries:next};
  if(!write(updated,retry)) return false;
  catalog=updated;
  return true;
}
function afterChange(index,message,focus) {
  displayList(index);
  rememberedKey=current()?.key;
  showSelected();
  announce(message);
  if(!current()) focusRow();
  else if(focus && (!narrow.matches||editing)) focusEditor();
  else focusRow();
  remember();
}
function saveEntry(status) {
  if(composing || !current()) return;
  const before=current();
  const text=status==='empty'?'':target.value.trim();
  if(status!=='empty'){
    const valid=checkTokens(true);
    if(!text || (status==='approved' && !valid)){
      focusEditor();
      (el('tokens').querySelector('button') || el('problem')).scrollIntoView({block:'nearest'});
      return;
    }
  }
  const after={...before,target:text,status};
  const action={approved:'approval',draft:'draft',empty:'clear'}[status];
  const changed=before.target!==text || before.status!==status;
  if(changed) {
    const index=selected;
    if(!replace(index,after,()=>{
      if(!visible.includes(index)){
        filter.value='all';
        search.value='';
        displayList(index);
      }
      openEntry(index,true);
      saveEntry(status);
    })) return;
    past.push({index,before,after,action});
    future=[];
    failure('');
  }
  pending.delete(before.key);
  const advance=inReview() && status!=='empty';
  const survives=matches(after) && (filter.value==='all' || filter.value===status || (filter.value==='unfinished' && status!=='approved'));
  const next=(advance || !survives) && visible.length>1 ? visible[(ordered()+1)%visible.length] : selected;
  const message=changed ? {approved:'Approved',draft:'Draft saved',empty:'Cleared'}[status] : 'Unchanged';
  afterChange(next,message+' · '+before.key,true);
}
function historyChange(undo) {
  const stack=undo?past:future;
  const item=stack.at(-1);
  if(!item || composing) return;
  const entry=undo?item.before:item.after;
  if(!replace(item.index,entry,()=>historyChange(undo))) return;
  stack.pop();
  (undo?future:past).push(item);
  const stay=visible.find(i=>i>item.index) ?? visible[0];
  const visibleAgain=matches(entry) && (filter.value==='all' || filter.value===entry.status || (filter.value==='unfinished' && entry.status!=='approved'));
  const index=visibleAgain ? item.index : selected===item.index ? stay : selected;
  const showingEditor=(!narrow.matches||editing) && !list.contains(document.activeElement);
  afterChange(index,(undo?'Undid ':'Redid ')+item.action+' · '+entry.key,showingEditor);
}
el('draft').onclick=()=>saveEntry('draft');
el('approve').onclick=()=>saveEntry('approved');
el('clear').onclick=()=>saveEntry('empty');
el('undo').onclick=()=>historyChange(true);
el('redo').onclick=()=>historyChange(false);

function download(data,name) {
  if(pending.size && !confirm('Download saved values only? '+pending.size+' unsaved edit(s) will stay in this tab.')) return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download=name+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
el('copy').onclick=()=>download(catalog,catalog.locale+'-catalog');
el('publish').onclick=()=>{
  const strings=Object.fromEntries(entries().map(e=>[e.key,e.status==='approved'?e.target:e.source]));
  download({locale:catalog.locale,strings},catalog.locale+'-visitor');
};
el('open').onclick=()=>el('file').click();
el('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  let data;
  try {
    data=JSON.parse(await file.text());
    if(data?.format!=='gallery-catalog/1' || !Array.isArray(data.entries) ||
      !data.entries.every(e=>['empty','draft','approved'].includes(e.status) &&
        [e.source,e.target,e.key].every(v=>typeof v==='string'))) throw Error();
  } catch {
    failure('Choose a Gallery Desk catalog (.json).');
    el('open').focus();
    return;
  }
  if(pending.size && !confirm('Opening this catalog discards '+pending.size+' unsaved edit(s). Continue?')) return;
  const load=()=>{ if(write(data,load)){readCatalog(data);search.focus()} };
  load();
};
function files(open) {
  el('files').setAttribute('aria-expanded',String(open));
  if(open) el('open').focus();
  else if(narrow.matches && el('actions').contains(document.activeElement)) el('files').focus();
}
el('files').onclick=()=>files(el('files').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',event=>{
  if(!el('files').contains(event.target)) files(false);
});
el('help').onclick=()=>{
  files(false);
  el('shortcuts').showModal();
};
document.addEventListener('keydown',event=>{
  if(!catalog || event.defaultPrevented || event.isComposing || composing || event.keyCode===229 || el('shortcuts').open) return;
  const modifier=event.ctrlKey||event.metaKey;
  const key=event.key.toLowerCase();
  const field=event.target===target || event.target===search || event.target===filter;
  const active=current() && (!narrow.matches||editing);
  function run(action){ event.preventDefault(); if(!event.repeat) action() }
  if(event.key==='Escape' && el('files').getAttribute('aria-expanded')==='true') run(()=>files(false));
  else if(modifier && !event.altKey && key==='enter' && active && (!field || event.target===target)) run(()=>saveEntry('approved'));
  else if(modifier && !event.altKey && key==='s' && active && (!field || event.target===target)) run(()=>saveEntry('draft'));
  else if(modifier && !field && (key==='z'||key==='y')) run(()=>historyChange(key==='z'&&!event.shiftKey));
  else if(event.altKey && !modifier && (event.key==='ArrowUp'||event.key==='ArrowDown') && (!field || event.target===target))
    run(()=>move(event.key==='ArrowUp'?-1:1,!!active));
  else if(!modifier && !event.altKey) {
    if(key==='escape' && active && event.target!==search && event.target!==filter) run(returnToList);
    else if(key==='enter' && current() && (event.target===document.body || event.target===search)) run(()=>openEntry(selected,true));
    else if(!field && key==='/') run(()=>{ if(narrow.matches) returnToList();search.focus();search.select() });
    else if(!field && key==='?') run(()=>el('help').click());
  }
});
narrow.onchange=()=>{
  files(false);
  if(!current()) return;
  if(document.activeElement===target) editing=true;
  document.body.classList.toggle('editing',editing);
  row(selected).toggleAttribute('aria-current',!narrow.matches);
  if(!narrow.matches) row(selected).setAttribute('aria-current','true');
  showSelected();
};
window.addEventListener('pagehide',remember);
async function start() {
  let saved;
  try { saved=localStorage.getItem(storageKey) } catch {}
  if(saved) readCatalog(JSON.parse(saved),true);
  else {
    const data=await fetch('catalogs/zh-Hant.json').then(r=>r.json());
    readCatalog(data);
    function initialSave(){ if(write(catalog,initialSave)) announce('Saved on device') }
    initialSave();
  }
}
start();
