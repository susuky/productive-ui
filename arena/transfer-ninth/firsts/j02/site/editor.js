'use strict';

const el = id => document.getElementById(id);
const target = el('target');
const search = el('search');
const filter = el('filter');
const compact = matchMedia('(max-width: 760px)');
const storageKey = 'gallery-desk/current-v1';
const statusNames = {unfinished:'Unfinished', all:'All', empty:'Empty', draft:'Draft', approved:'Approved'};
let catalog, selected, matches=[], past=[], future=[];
const edits=new Map(); // Local text buffers follow the entry, even when it leaves the current filter.
const entry = () => catalog.entries[selected];
const textAt = i => edits.get(i) ?? catalog.entries[i].target;
const reviewing = () => !compact.matches || document.body.classList.contains('editing');

function node(tag, text, className) {
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(className)n.className=className;
  return n;
}
function badge(status) {
  return node('span',statusNames[status],'badge '+status);
}
function message(text='Saved on device') {
  el('saved').textContent=edits.size ? edits.size+' unsaved edit'+(edits.size===1?'':'s') : text;
  el('saved').classList.toggle('editing',edits.size>0);
}
function refreshCounts() {
  const counts={all:catalog.entries.length,approved:0,draft:0,empty:0};
  for(const item of catalog.entries)counts[item.status]++;
  counts.unfinished=counts.draft+counts.empty;
  el('count').textContent=counts.approved+' of '+counts.all+' approved';
  el('progress').max=counts.all||1;
  el('progress').value=counts.approved;
  for(const option of filter.options){
    option.textContent=statusNames[option.value]+' ('+counts[option.value]+')';
  }
  el('undo').disabled=!past.length;
  el('redo').disabled=!future.length;
  return counts;
}
function matchingEntries() {
  const query=search.value.trim().toLowerCase();
  const status=filter.value;
  const found=[];
  catalog.entries.forEach((item,i)=>{
    if(status==='unfinished'?item.status==='approved':status!=='all'&&item.status!==status)return;
    if([item.key,item.source,item.target].some(text=>text.toLowerCase().includes(query)))found.push(i);
  });
  return found;
}
function makeRow(i) {
  const item=catalog.entries[i];
  const row=node('li');
  const edit=node('button');
  edit.type='button';
  edit.dataset.index=i;
  const title=node('span',undefined,'rowTitle');
  title.append(node('span',item.key,'rowKey'),badge(item.status));
  const translation=node('span',textAt(i)||'—','rowText');
  translation.lang=catalog.locale;
  translation.dir='auto';
  edit.append(title,node('span',item.source,'rowSource'),translation);
  edit.classList.toggle('dirty',edits.has(i));
  edit.onclick=()=>openEntry(i);
  edit.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    step(e.key==='ArrowUp'?-1:1,true);
  };
  row.append(edit);
  return row;
}
function displayList({advance=false,focus=false}={}) {
  const counts=refreshCounts();
  matches=matchingEntries();
  el('rows').replaceChildren(...matches.map(makeRow));
  const none=!matches.length;
  el('workspace').classList.toggle('no-results',none);
  el('blank').hidden=!none;
  el('positionBar').hidden=el('reviewForm').hidden=el('review').hidden=none;
  if(none) {
    selected=undefined;
    document.body.classList.remove('editing');
    const done=counts.all>0&&!counts.unfinished&&!search.value.trim()&&filter.value==='unfinished';
    el('blankIcon').setAttribute('href',done?'#check':'#find');
    const completed=counts.all===1?'Entry approved':'All '+counts.all+' entries approved';
    el('blankTitle').textContent=done?completed:search.value.trim()?'No matching entries':counts.all?'No '+statusNames[filter.value].toLowerCase()+' entries':'This catalog is empty';
    el('reset').textContent=search.value.trim()?'Clear search':'Show all entries';
    el('reset').hidden=!counts.all;
    if(focus)el('reset').focus();
    return;
  }
  if(advance||!matches.includes(selected)) {
    selected=matches.find(i=>i>selected)??matches[0];
  }
  showEntry(focus);
}
function showEntry(focus=false) {
  const item=entry();
  const index=matches.indexOf(selected);
  for(const row of el('rows').children) {
    const button=row.firstElementChild;
    const current=Number(button.dataset.index)===selected;
    button.setAttribute('aria-current',current?'true':'false');
    button.tabIndex=current?0:-1;
  }
  const current=el('rows').children[index].firstElementChild;
  current.scrollIntoView({block:'nearest'});
  el('key').textContent=el('phoneKey').textContent=item.key;
  el('status').replaceChildren(badge(item.status));
  el('phoneStatus').replaceChildren(badge(item.status));
  el('position').textContent=(index+1)+' of '+matches.length;
  el('previous').disabled=el('next').disabled=matches.length===1;
  el('approveLabel').textContent=matches.length>1?'Approve & next':'Approve';
  el('source').replaceChildren();
  for(const part of item.source.split(/(\{\w+\})/)) {
    el('source').append(/^\{\w+\}$/.test(part)?node('mark',part):part);
  }
  el('note').textContent=item.note||'';
  el('context').hidden=!item.note;
  target.value=textAt(selected);
  el('problem').textContent='';
  el('fields').scrollTop=0;
  updateSlots();
  if(focus)focusTarget();
}
function focusTarget() {
  target.focus({preventScroll:true});
  target.setSelectionRange(target.value.length,target.value.length);
  target.scrollIntoView({block:'nearest'});
}
function openEntry(i) {
  if(!matches.includes(i))return;
  selected=i;
  if(compact.matches)document.body.classList.add('editing');
  showEntry(!compact.matches);
  if(compact.matches)el('back').focus({preventScroll:true});
  message();
}
function step(distance,keepListFocus=false) {
  if(matches.length<2)return;
  selected=matches[(matches.indexOf(selected)+distance+matches.length)%matches.length];
  showEntry(!keepListFocus&&(!compact.matches||document.activeElement===target));
  if(keepListFocus)el('rows').querySelector('[aria-current=true]').focus();
  message();
}
function backToCatalog() {
  document.body.classList.remove('editing');
  const row=el('rows').querySelector('[aria-current=true]');
  row?.focus({preventScroll:true});
  row?.scrollIntoView({block:'nearest'});
}

// Count each named substitution separately. The translated order may change.
const placeholder=/\{\w+\}/g;
const slots = text => text.match(placeholder)||[];
function insertSlot(token) {
  let start=target.selectionStart,end=target.selectionEnd;
  // A tap can place the caret inside a name. Keep that substitution intact.
  if(start===end) {
    for(const match of target.value.matchAll(placeholder)) {
      const after=match.index+match[0].length;
      if(match.index<start&&start<after){start=end=after;break;}
    }
  }
  target.setRangeText(token,start,end,'end');
  target.focus();
  updateEdit();
}
function slotIssues() {
  const extra=slots(target.value),missing=[];
  for(const name of slots(entry().source)) {
    const index=extra.indexOf(name);
    if(index===-1)missing.push(name);
    else extra.splice(index,1);
  }
  return {missing,extra};
}
function updateSlots() {
  const {missing,extra}=slotIssues();
  const area=el('slots');
  area.replaceChildren();
  if(missing.length) {
    for(const token of new Set(missing)) {
      const button=node('button','+ Insert '+token,'token');
      button.type='button';
      button.onclick=()=>insertSlot(token);
      area.append(button);
    }
  }else if(!extra.length&&slots(entry().source).length){
    area.append(node('span','✓ Placeholders match','match'));
  }
  if(extra.length)area.append(node('span','Extra: '+extra.join(' '),'extra'));
  el('clear').disabled=!target.value&&entry().status==='empty';
  el('cancel').disabled=!edits.has(selected);
  target.removeAttribute('aria-invalid');
}
function updateEdit() {
  if(target.value===entry().target)edits.delete(selected);
  else edits.set(selected,target.value);
  const row=el('rows').querySelector('[aria-current=true]');
  row.classList.toggle('dirty',edits.has(selected));
  row.querySelector('.rowText').textContent=target.value||'—';
  el('problem').textContent='';
  updateSlots();
  message();
}
function cancelEdit() {
  if(edits.has(selected)){
    target.value=entry().target;
    updateEdit();
    if(!compact.matches)focusTarget();
  }else backToCatalog();
}
function save(text) {
  localStorage.setItem(storageKey,JSON.stringify(catalog));
  message(text);
}
function readCatalog(data) {
  catalog=data;
  past=[];future=[];edits.clear();
  search.value='';
  filter.value=data.entries.some(item=>item.status!=='approved')?'unfinished':'all';
  selected=undefined;
  document.body.classList.remove('editing');
  el('project').textContent=catalog.project;
  let language;
  try { language=new Intl.DisplayNames(['en'],{type:'language'}).of(catalog.locale); } catch { language=catalog.locale; }
  el('locale').replaceChildren(node('span','English → ','sourceLang'),
    node('span',language===catalog.locale?'':language+' · ','langName'),
    node('span',catalog.locale,'code'));
  el('language').textContent=language;
  target.lang=catalog.locale;
  save();
  displayList({focus:!compact.matches});
}
function saveEntry(status) {
  const item=entry();
  const value=status==='empty'?'':target.value.trim();
  let problem='';
  if(!value&&status!=='empty')problem='Enter a translation or choose Clear.';
  if(status==='approved'&&value) {
    const {missing,extra}=slotIssues();
    if(missing.length||extra.length) {
      problem=[missing.length?'Missing '+missing.join(' ')+'.':'',extra.length?'Remove '+extra.join(' ')+'.':''].filter(Boolean).join(' ');
    }
  }
  if(problem){
    el('problem').textContent=problem;
    target.setAttribute('aria-invalid','true');
    target.focus({preventScroll:true});
    el('problem').scrollIntoView({block:'nearest'});
    return;
  }
  edits.delete(selected);
  if(item.status!==status||item.target!==value){
    past.push({catalog,selected});future=[];
    const entries=catalog.entries.slice();
    entries[selected]={...item,target:value,status};
    catalog={...catalog,entries};
  }
  save({approved:'Approved',draft:'Draft saved',empty:'Cleared'}[status]);
  displayList({advance:status!=='empty',focus:true});
}
function travel(from,to,label) {
  if(!from.length)return;
  const state=from.pop();
  to.push({catalog,selected:state.selected});
  catalog=state.catalog;
  selected=state.selected;
  if(edits.get(selected)===entry().target)edits.delete(selected);
  save(label+' · '+entry().key);
  displayList({focus:reviewing()});
}
el('undo').onclick=()=>travel(past,future,'Undone');
el('redo').onclick=()=>travel(future,past,'Redone');

target.oninput=updateEdit;
el('cancel').onclick=cancelEdit;
el('draft').onclick=()=>saveEntry('draft');
el('clear').onclick=()=>saveEntry('empty');
el('reviewForm').onsubmit=e=>{e.preventDefault();saveEntry('approved')};
el('review').onclick=()=>openEntry(selected);
el('previous').onclick=()=>step(-1);
el('next').onclick=()=>step(1);
el('back').onclick=backToCatalog;
function refilter(){
  selected=undefined;
  displayList();
}
search.oninput=refilter;
filter.onchange=refilter;
el('reset').onclick=()=>{
  if(search.value.trim())search.value='';
  else filter.value='all';
  refilter();
  if(!compact.matches&&matches.length)focusTarget();
};

function download(data,name) {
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
el('open').onclick=()=>el('file').click();
el('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  let data;
  try { data=JSON.parse(await file.text()); }catch { data=null; }
  if(data?.format!=='gallery-catalog/1'||!Array.isArray(data.entries)||
    !data.entries.every(item=>item&&['empty','draft','approved'].includes(item.status)&&
      ['source','target','key'].every(k=>typeof item[k]==='string'))){
    el('fileError').textContent='Choose a Gallery Desk catalog (.json). Your current catalog is still open.';
    return;
  }
  el('fileError').textContent='';
  if(edits.size&&!confirm('Discard unsaved edits and open '+file.name+'?'))return;
  readCatalog(data);
};

function files(open) {
  el('files').setAttribute('aria-expanded',String(open));
  el('fileActions').classList.toggle('open',open);
}
el('files').onclick=()=>files(el('files').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',event=>{
  if(!el('files').contains(event.target))files(false);
});
el('shortcuts').onclick=()=>el('help').showModal();
el('closeHelp').onclick=()=>el('help').close();
if(/Mac|iPhone|iPad/.test(navigator.platform))document.querySelectorAll('[data-mod]').forEach(k=>k.textContent='⌘');

document.addEventListener('keydown',e=>{
  if(!catalog||el('help').open||e.isComposing||e.keyCode===229)return;
  const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  const typing=e.target===target||e.target===search;
  if(key==='escape'&&el('fileActions').classList.contains('open')){
    files(false);el('files').focus();return;
  }
  if(mod&&key==='k'){
    e.preventDefault();
    document.body.classList.remove('editing');
    search.focus();
    search.select();
    return;
  }
  if(e.target===search){
    if(key==='enter'&&matches.length){e.preventDefault();openEntry(selected);if(compact.matches)focusTarget();}
    return;
  }
  if(e.target===filter)return;
  if(!typing&&!mod&&!e.altKey&&key==='?'){
    e.preventDefault();el('help').showModal();return;
  }
  if(mod&&(key==='z'||key==='y')){
    if(e.target===target&&edits.has(selected))return;
    e.preventDefault();
    el(key==='y'||e.shiftKey?'redo':'undo').click();
    return;
  }
  if(!reviewing()||selected===undefined)return;
  if(e.altKey&&['arrowdown','arrowup'].includes(key)){
    e.preventDefault();step(key==='arrowup'?-1:1);return;
  }
  if(mod&&['s','enter'].includes(key)){
    e.preventDefault();
    if(!e.repeat)saveEntry(key==='s'?'draft':'approved');
  }else if(key==='escape')cancelEdit();
});
const saved=localStorage.getItem(storageKey);
if(saved)readCatalog(JSON.parse(saved));
else fetch('catalogs/zh-Hant.json').then(r=>r.json()).then(readCatalog);
