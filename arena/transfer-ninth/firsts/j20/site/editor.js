'use strict';
const el = id => document.getElementById(id);
const storageKey = 'gallery-desk/current-v1';
const reviewKey = 'gallery-desk/review-v1';
const target = el('target');
const search = el('search');
const filter = el('filter');
const phone = matchMedia('(max-width:850px)');
const statusNames = {all:'All', unfinished:'Unfinished', empty:'Empty', draft:'Draft', approved:'Approved'};
const languageNames = new Intl.DisplayNames(['en'],{type:'language'});
let catalog, selected = -1, visible = [];
let past = [], future = [];
// Edits stay separate from committed catalog data until Save draft or Approve.
let edits = new Map();
let textRedo = false;

function icon(name) {
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  const use=document.createElementNS(ns,'use');
  use.setAttribute('href','#i-'+name);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}
function span(text, className='') {
  const node=document.createElement('span');
  node.className=className;
  node.textContent=text;
  return node;
}
function announce(text) {
  el('announce').textContent=text;
}

const placeholders = text => text.match(/\{\w+\}/g)||[];
function compare(source,translation) {
  const missing=placeholders(source);
  const extra=[];
  for(const token of placeholders(translation)){
    const index=missing.indexOf(token);
    if(index===-1) extra.push(token);
    else missing.splice(index,1);
  }
  return [missing.length?'Missing '+missing.join(', '):'',extra.length?'Remove '+extra.join(', '):''].filter(Boolean).join(' · ');
}
function validate(submitting=false) {
  const source=catalog.entries[selected].source;
  const text=target.value.trim();
  const required=placeholders(source).length;
  const error=submitting&&!text?'Enter a translation or choose Clear.':compare(source,text);
  const problem=el('problem'), match=el('match');
  problem.replaceChildren();
  match.replaceChildren();
  target.setAttribute('aria-invalid',String(!!error));
  if(error) problem.append(icon('alert'),span(error));
  else if(required) match.append(icon('ok'),required===1?'Placeholder matched':'All '+required+' placeholders matched');
  return !error;
}
function insertToken(token) {
  target.setRangeText(token,target.selectionStart,target.selectionEnd,'end');
  target.focus();
  updateEdit();
}
function displaySource(text) {
  const source=el('source');
  source.replaceChildren();
  for(const part of text.split(/(\{\w+\})/)){
    if(!/^\{\w+\}$/.test(part)){source.append(part);continue}
    const button=document.createElement('button');
    button.type='button';
    button.className='insert';
    button.title='Insert '+part;
    button.setAttribute('aria-label',button.title);
    button.append(span(part),icon('plus'));
    button.onclick=()=>insertToken(part);
    source.append(button);
  }
}
function showStatus(node,entry,edited=false) {
  const bad=entry.status==='draft'&&!!compare(entry.source,entry.target);
  node.dataset.status=edited?'edited':bad?'invalid':entry.status;
  node.textContent=edited?'Edited':bad?'Draft !':statusNames[entry.status];
  node.title=edited?'Uncommitted edit':bad?'Draft with unmatched placeholders':statusNames[entry.status];
}
function displayRow(index) {
  const entry=catalog.entries[index];
  const li=document.createElement('li');
  const edit=document.createElement('button');
  edit.className='item';
  edit.tabIndex=-1;
  edit.id='row-'+index;
  edit.title='Edit '+entry.key;
  edit.dir='ltr';
  const top=span('','row-top');
  const state=span('','status');
  showStatus(state,entry,edits.has(index));
  top.append(span(entry.key,'id'),state);
  const original=span(entry.source,'row-title');
  const translation=span('','row-target');
  updateTranslation(translation,index);
  translation.lang=catalog.locale;
  translation.dir='auto';
  edit.append(top,original,translation);
  edit.onclick=()=>openEntry(index,true);
  edit.onkeydown=e=>{
    if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
    e.preventDefault();
    e.stopPropagation();
    navigate(e.key==='ArrowDown'?1:-1,false);
    currentRow()?.focus();
  };
  li.append(edit);
  return li;
}
function updateTranslation(node,index) {
  const text=edits.get(index)??catalog.entries[index].target;
  node.textContent=text||'No translation';
  node.classList.toggle('unset',!text);
}
function currentRow(){return el('row-'+selected)}
function displayList() {
  const query=search.value.trim().toLowerCase();
  const counts={all:catalog.entries.length,approved:0,draft:0,empty:0};
  visible=[];
  const list=el('rows');
  let searchHits=0;
  list.replaceChildren();
  catalog.entries.forEach((entry,index)=>{
    counts[entry.status]++;
    const matches=!query||[entry.key,entry.source,entry.target,edits.get(index)||''].some(value=>value.toLowerCase().includes(query));
    if(!matches)return;
    searchHits++;
    if(filter.value==='unfinished'?entry.status==='approved':filter.value!=='all'&&entry.status!==filter.value)return;
    visible.push(index);
    list.append(displayRow(index));
  });
  counts.unfinished=counts.all-counts.approved;
  for(const option of filter.options)option.textContent=statusNames[option.value]+' ('+counts[option.value]+')';
  el('count').textContent=counts.approved+' of '+counts.all+' approved';
  el('progress').max=counts.all||1;
  el('progress').value=counts.approved;
  el('mobileCount').textContent=query?visible.length+(visible.length===1?' result':' results'):counts.unfinished+' unfinished';
  if(!document.body.classList.contains('browsing'))el('queue').setAttribute('aria-label','Translation list, '+el('mobileCount').textContent);
  el('noRows').hidden=visible.length>0;
  el('editor').hidden=el('entryInfo').hidden=el('navigation').hidden=!visible.length;
  el('finished').hidden=visible.length>0;
  if(!visible.length) {
    const done=!query&&!counts.unfinished&&counts.all>0&&filter.value==='unfinished';
    const message=done?'All translations approved':query?'No matches':!counts.all?'No translations':'No '+statusNames[filter.value].toLowerCase()+' translations';
    el('listMessage').textContent=message;
    el('result').textContent=message;
    el('resultIcon').setAttribute('href',done?'#i-ok':'#i-search');
    el('summary').textContent=done?catalog.project+' · '+el('language').textContent:query?searchHits?searchHits+' found in other statuses':'Try another search.':counts.unfinished+' unfinished in this catalog';
    el('getPack').hidden=!done;
    el('showAll').hidden=el('reset').hidden=!counts.all;
    el('reset').dataset.action=query?(searchHits?'broaden':'clear'):'reset';
    el('reset').textContent=el('showAll').textContent=query?(searchHits?'Search all statuses':'Clear search'):counts.unfinished?'Review unfinished':'View all';
  }
}
function updateSaved() {
  const n=edits.size;
  el('saved').replaceChildren(icon(n?'alert':'ok'),n?n+(n===1?' pending edit':' pending edits'):'Saved on device');
  el('undo').disabled=!past.length;
  el('redo').disabled=!future.length;
}
function remember() {
  localStorage.setItem(reviewKey,JSON.stringify({selected,edits:[...edits],search:search.value,filter:filter.value}));
}
function save() {
  localStorage.setItem(storageKey,JSON.stringify(catalog));
  updateSaved();
}

function focusEditor(typing=false) {
  if(selected<0){el('result').focus();return}
  if(phone.matches&&!typing)el('key').focus({preventScroll:true});
  else target.focus({preventScroll:true});
}
function setBrowsing(on) {
  document.body.classList.toggle('browsing',on&&phone.matches);
  el('queue').setAttribute('aria-expanded',String(on&&phone.matches));
  el('queue').setAttribute('aria-label',on&&phone.matches?'Back to editor':'Translation list, '+el('mobileCount').textContent);
  if(on)currentRow()?.scrollIntoView({block:'nearest'});
}
function openEntry(index,focus=false,typing=false) {
  const old=currentRow();
  if(old){old.tabIndex=-1;old.removeAttribute('aria-current')}
  selected=index;
  textRedo=false;
  const position=visible.indexOf(index);
  if(position<0){
    selected=-1;
    if(focus)focusEditor();
    remember();
    return;
  }
  if(focus)setBrowsing(false);
  const current=currentRow();
  current.tabIndex=0;
  current.setAttribute('aria-current','true');
  current.scrollIntoView({block:'nearest'});
  const entry=catalog.entries[index];
  el('key').textContent=entry.key;
  el('key').title=entry.key;
  el('position').textContent=(position+1)+' of '+visible.length;
  el('prev').disabled=el('next').disabled=visible.length<2;
  el('draft').title=visible.length>1?'Save draft and continue':'Save draft';
  el('approveText').textContent=visible.length>1?'Approve & next':'Approve';
  showStatus(el('state'),entry);
  el('note').textContent=entry.note||'';
  displaySource(entry.source);
  target.value=edits.get(index)??entry.target;
  target.setSelectionRange(target.value.length,target.value.length);
  target.scrollTop=0;
  el('cancel').hidden=!edits.has(index);
  el('clear').disabled=!edits.has(index)&&entry.status==='empty';
  validate();
  document.querySelector('.paper').scrollTop=0;
  el('editor').scrollTop=0;
  if(focus)focusEditor(typing);
  remember();
}
function navigate(step,focus=true,typing=false) {
  if(visible.length<2)return;
  const pos=(visible.indexOf(selected)+step+visible.length)%visible.length;
  openEntry(visible[pos],focus,typing);
  announce(el('position').textContent+' · '+catalog.entries[selected].key);
}
// Follow the next matching message in the original catalog order, including
// when the committed message just disappeared from the filtered list.
function refresh(index=selected,advance=false,focus=false,typing=false) {
  displayList();
  const next=!advance&&visible.includes(index)?index:visible.find(i=>i>index)??visible[0]??-1;
  openEntry(next,focus,typing);
}
function updateEdit(event) {
  textRedo=event?.inputType==='historyUndo';
  const entry=catalog.entries[selected];
  if(target.value===entry.target)edits.delete(selected);
  else edits.set(selected,target.value);
  const edited=edits.has(selected);
  el('cancel').hidden=!edited;
  el('clear').disabled=!edited&&entry.status==='empty';
  showStatus(currentRow().querySelector('.status'),entry,edited);
  updateTranslation(currentRow().querySelector('.row-target'),selected);
  validate();
  updateSaved();
  remember();
}
function cancelEdit() {
  target.value=catalog.entries[selected].target;
  updateEdit();
  focusEditor();
  announce('Edit canceled');
}
function saveEntry(status,typing=false) {
  if(selected<0)return;
  const entry=catalog.entries[selected];
  const text=status==='empty'?'':target.value.trim();
  if((status!=='empty'&&!text)||(status==='approved'&&compare(entry.source,text))){
    validate(true);
    target.focus({preventScroll:true});
    el('problem').scrollIntoView({block:'nearest'});
    return;
  }
  edits.delete(selected);
  if(text!==entry.target||status!==entry.status){
    past.push({catalog,index:selected});
    future=[];
    const entries=catalog.entries.slice();
    entries[selected]={...entry,target:text,status};
    catalog={...catalog,entries};
  }
  save();
  refresh(selected,status!=='empty',true,typing);
  announce(entry.key+' · '+statusNames[status]+'. '+el('count').textContent);
}
function changeHistory(from,to,redo=false,typing=false) {
  if(!from.length)return;
  const change=from.pop();
  const index=change.index;
  to.push({catalog,index});
  catalog=change.catalog;
  save();
  const browsing=document.body.classList.contains('browsing');
  refresh(index,redo&&catalog.entries[index].status!=='empty',!browsing,typing);
  announce((redo?'Redid ':'Undid ')+catalog.entries[index].key+'. '+el('count').textContent);
}
function readCatalog(data,resume=false) {
  catalog=data;
  past=[];future=[];
  const review=resume&&JSON.parse(localStorage.getItem(reviewKey));
  edits=new Map(review?.edits);
  search.value=review?.search||'';
  filter.value=review?.filter||'unfinished';
  el('project').textContent=el('mobileProject').textContent=catalog.project;
  el('locale').textContent=catalog.locale;
  target.lang=catalog.locale;
  let language=catalog.locale;
  try{language=languageNames.of(catalog.locale)}catch{}
  el('language').textContent=language;
  save();
  setBrowsing(false);
  refresh(review?.selected??-1);
  if(!phone.matches)focusEditor();
}

el('search').oninput=()=>refresh();
el('filter').onchange=()=>refresh(-1);
function resetView() {
  const action=el('reset').dataset.action;
  if(action==='broaden')filter.value='all';
  else if(action==='clear')search.value='';
  else filter.value=catalog.entries.some(e=>e.status!=='approved')?'unfinished':'all';
  refresh(-1,false,true);
}
el('reset').onclick=el('showAll').onclick=resetView;
el('prev').onclick=()=>navigate(-1);
el('next').onclick=()=>navigate(1);
el('queue').onclick=()=>{
  const show=!document.body.classList.contains('browsing');
  setBrowsing(show);
  if(!show)focusEditor();
};
target.oninput=updateEdit;
el('cancel').onclick=cancelEdit;
el('draft').onclick=()=>saveEntry('draft');
el('clear').onclick=()=>saveEntry('empty');
el('editor').onsubmit=e=>{e.preventDefault();saveEntry('approved')};
el('undo').onclick=()=>changeHistory(past,future);
el('redo').onclick=()=>changeHistory(future,past,true);
el('shortcuts').onclick=()=>el('help').showModal();
el('close').onclick=()=>el('help').close();
phone.addEventListener('change',()=>{setBrowsing(false);toggleMenu(false)});

function toggleMenu(open) {
  el('files').classList.toggle('open',open);
  el('options').setAttribute('aria-expanded',String(open));
}
el('options').onclick=()=>toggleMenu(!el('files').classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.target.closest('#options'))toggleMenu(false);
});
if(/Mac|iPhone|iPad/.test(navigator.platform)){
  for(const key of document.querySelectorAll('[data-mod]'))key.textContent=key.textContent.replace('Ctrl','⌘');
}
document.addEventListener('keydown',e=>{
  if(!catalog||e.defaultPrevented||e.isComposing||e.keyCode===229||el('help').open)return;
  const mod=e.ctrlKey||e.metaKey;
  const key=e.key.toLowerCase();
  const browsing=document.body.classList.contains('browsing');
  const field=e.target===search||e.target===filter;
  const editing=e.target===target;
  if(key==='escape'&&el('files').classList.contains('open')){
    e.preventDefault();
    toggleMenu(false);
    el('options').focus();
    return;
  }
  if(mod&&key==='k'){
    e.preventDefault();
    setBrowsing(true);
    search.focus();search.select();
    return;
  }
  if(mod&&key==='/'){
    e.preventDefault();
    el('help').showModal();
    return;
  }
  if(mod&&(key==='z'||key==='y')){
    const redo=e.shiftKey||key==='y';
    if(e.target===search||editing&&(edits.has(selected)||(redo&&textRedo)))return;
    e.preventDefault();
    if(redo)changeHistory(future,past,true,true);
    else changeHistory(past,future,false,true);
    return;
  }
  if(key==='escape'){
    e.preventDefault();
    if(e.target===search&&search.value){search.value='';refresh(-1)}
    else if(browsing||field){setBrowsing(false);focusEditor()}
    else if(edits.has(selected))cancelEdit();
    else{setBrowsing(true);currentRow()?.focus()}
    return;
  }
  if(e.target===search&&key==='arrowdown'){
    e.preventDefault();
    currentRow()?.focus();
    return;
  }
  if(e.target===search&&key==='enter'&&selected>=0){
    e.preventDefault();
    openEntry(selected,true,true);
    return;
  }
  if(selected<0||browsing||field)return;
  if(e.altKey&&(key==='arrowdown'||key==='arrowup')){
    e.preventDefault();
    navigate(key==='arrowdown'?1:-1,true,true);
    return;
  }
  if(mod&&(key==='enter'||key==='s')){
    e.preventDefault();
    if(!e.repeat)saveEntry(key==='s'?'draft':'approved',true);
  }
});

function download(data,name) {
  if(edits.size&&!confirm('Only saved changes will be included. Download anyway?'))return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download=name+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
el('copy').onclick=()=>download(catalog,catalog.locale+'-catalog');
el('publish').onclick=el('getPack').onclick=()=>{
  const strings=Object.fromEntries(catalog.entries.map(e=>[e.key,e.status==='approved'?e.target:e.source]));
  download({locale:catalog.locale,strings},catalog.locale+'-visitor');
};
el('open').onclick=()=>el('file').click();
el('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  let data;
  try {data=JSON.parse(await file.text())} catch {return alert('Choose a Gallery Desk catalog.')}
  if(data?.format!=='gallery-catalog/1'||!Array.isArray(data.entries))return alert('Choose a Gallery Desk catalog.');
  if(edits.size&&!confirm('Opening this catalog discards pending edits. Continue?'))return;
  readCatalog(data);
};
const saved=localStorage.getItem(storageKey);
if(saved)readCatalog(JSON.parse(saved),true);
else fetch('catalogs/zh-Hant.json').then(r=>r.json()).then(data=>readCatalog(data));
