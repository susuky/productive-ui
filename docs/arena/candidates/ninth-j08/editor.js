'use strict';
const el = id => document.getElementById(id);
const storageKey = 'gallery-desk/current-v1', viewKey='gallery-desk/review-v1';
const phone = matchMedia('(max-width:760px)');
const search = el('search'), filter = el('filter'), target = el('target');
const labels = {unfinished:'Unfinished',all:'All',empty:'Empty',draft:'Draft',approved:'Approved'};
let catalog, selected=-1, showing=false, matches=[];
let past=[], future=[], buffers=new Map(), composing=false;
const current = () => catalog.entries[selected];
const slots = text => text.match(/\{\w+\}/g) || [];
const rowButton = index => el('rows').querySelector('[data-entry="'+index+'"]');
function textNode(cls,text) {
  const span=document.createElement('span');
  span.className=cls;
  span.textContent=text;
  return span;
}
function notify(message,error=false) {
  el('pending').hidden=true;
  el('message').hidden=false;
  el('message').textContent=message;
  el('status').classList.toggle('error',error);
}

// The original catalog stays portable. Each tab remembers its own review context.
function remember() {
  if(!catalog) return;
  const {project,locale,edition}=catalog;
  try {
    sessionStorage.setItem(viewKey,JSON.stringify({
      project,locale,edition,selected,showing,query:search.value,filter:filter.value,
      top:el('rows').scrollTop,buffers:[...buffers],past,future
    }));
  } catch {
    notify('Review position and pending edits are only in this page.',true);
  }
}
function save(data) {
  try { localStorage.setItem(storageKey,JSON.stringify(data)); }
  catch {
    notify('Device save failed. Free space and try the action again.',true);
    return false;
  }
  catalog=data;
  return true;
}
function readCatalog(data,restore=false) {
  if(!restore && !save(data)) return;
  catalog=data;
  let view;
  if(restore){
    try { view=JSON.parse(sessionStorage.getItem(viewKey)); } catch {}
    if(!view || ['project','locale','edition'].some(k=>data[k]!==view[k])) view=null;
  }
  past=view?.past || [];
  future=view?.future || [];
  buffers=new Map(view?.buffers);
  selected=view?.selected ?? -1;
  showing=view?.showing ?? !phone.matches;
  search.value=view?.query || '';
  filter.value=view?.filter || 'unfinished';
  if(!view && data.entries.length && data.entries.every(e=>e.status==='approved')) filter.value='all';
  el('project').textContent=data.project;
  let language=data.locale;
  try { language=new Intl.DisplayNames(['en'],{type:'language'}).of(data.locale); } catch {}
  el('languages').textContent='English → '+language+' · '+data.locale;
  el('translation').textContent=language;
  target.setAttribute('aria-label',language+' translation');
  target.lang=data.locale;
  notify(buffers.size?buffers.size+' pending edits in this tab':'Saved on device');
  displayList();
  if(view) el('rows').scrollTop=view.top;
  else if(phone.matches) el('rows').scrollTop=0;
  if(!phone.matches && current()) focusEntry();
  remember();
}
function stateTag(node,status) {
  node.className='state '+status;
  node.textContent=labels[status];
}
function updateHistory() {
  for(const [name,items] of [['Undo',past],['Redo',future]]) {
    const button=el(name.toLowerCase()), last=items.at(-1);
    button.disabled=!last;
    const label=last?name+' '+catalog.entries[last.index].key+' · restore '+(name==='Undo'?last.before:last.after).status:name;
    button.title=label;
    button.setAttribute('aria-label',label);
  }
}
function displayList(advance=false) {
  const query=search.value.trim().toLowerCase();
  const counts={all:0,unfinished:0,draft:0,empty:0,approved:0};
  const total=catalog.entries.length;
  let approved=0;
  matches=[];
  catalog.entries.forEach((entry,index)=>{
    if(entry.status==='approved') approved++;
    if(![entry.key,entry.source,entry.target].some(value=>value.toLowerCase().includes(query))) return;
    counts.all++;
    counts[entry.status]++;
    if(entry.status!=='approved') counts.unfinished++;
    if(filter.value==='all' || entry.status===filter.value ||
       (filter.value==='unfinished' && entry.status!=='approved')) matches.push(index);
  });
  for(const opt of filter.options) opt.textContent=labels[opt.value]+' ('+counts[opt.value]+')';
  el('count').textContent=approved+' of '+total+' approved';
  el('bar').max=total || 1;
  el('bar').value=approved;
  updateHistory();
  if(advance || !matches.includes(selected)) selected=(advance?matches.find(i=>i>selected):null) ?? matches[0] ?? -1;
  const list=document.createDocumentFragment();
  for(const index of matches) {
    const entry=catalog.entries[index], row=document.createElement('li');
    const edit=document.createElement('button');
    edit.dataset.entry=index;
    edit.onclick=e=>openEntry(index,e.detail===0);
    const heading=textNode('row-heading','');
    const state=textNode('','');
    stateTag(state,entry.status);
    heading.append(textNode('key',entry.key),state);
    const translation=textNode('row-target','');
    translation.lang=catalog.locale;
    translation.dir='auto';
    edit.append(textNode('sr-only','Edit '),heading,textNode('row-source',entry.source),translation);
    row.append(edit);
    list.append(row);
    updatePreview(edit,index);
  }
  el('rows').replaceChildren(list);
  el('none').hidden=!!matches.length;
  el('desk').classList.toggle('no-results',!matches.length);
  if(!matches.length) {
    showing=false;
    const done=total>0 && approved===total && !query && filter.value!=='approved';
    const more=approved<total && filter.value!=='unfinished';
    el('emptyTitle').textContent=!total?'Empty catalog':done?'All translations approved':query?'No matches':'No '+labels[filter.value].toLowerCase()+' entries';
    el('emptyMessage').textContent=!total?'Open another catalog to start reviewing.':
      done?'The language pack is ready for the visitor guide.':
      query?'Try a different search or status.':(total-approved)+' unfinished in this catalog.';
    el('reset').textContent=!total?'Open catalog':query?'Clear search':more?'Review unfinished':'Show all';
    el('reset').onclick=()=>{
      if(!total) return el('file').click();
      if(query) search.value='';
      else filter.value=more?'unfinished':'all';
      displayList();
      if(!phone.matches && current()) focusEntry();
      else (rowButton(selected)||search).focus();
      remember();
    };
  }
  showEntry();
}
function updatePreview(button,index) {
  const entry=catalog.entries[index], pending=buffers.get(index);
  const text=button.querySelector('.row-target');
  text.classList.toggle('pending',!!pending);
  text.dataset.pending=pending?.value||'';
  text.replaceChildren();
  if(entry.target) text.append(textNode('committed',entry.target));
}
function setMode() {
  el('desk').classList.toggle('editing',showing && !!current());
  el('back').querySelector('span').textContent='List ('+matches.length+')';
}
function showEntry() {
  setMode();
  if(!current()) return;
  for(const button of el('rows').querySelectorAll('button')){
    const active=Number(button.dataset.entry)===selected;
    button.tabIndex=active?0:-1;
    if(active && !phone.matches) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  }
  const entry=current(), position=matches.indexOf(selected);
  el('key').textContent=entry.key;
  el('note').textContent=entry.note;
  stateTag(el('state'),entry.status);
  el('position').textContent=(position+1)+' / '+matches.length;
  el('prev').disabled=!position;
  el('next').disabled=position===matches.length-1;
  el('approve').querySelector('span').textContent=matches.length>1?'Approve & next':'Approve';
  el('draft').title=matches.length>1?'Save draft and continue (Ctrl S)':'Save draft (Ctrl S)';
  const source=el('source');
  source.replaceChildren();
  for(const part of entry.source.split(/(\{\w+\})/g)) {
    if(/^\{\w+\}$/.test(part)){
      const mark=document.createElement('mark');
      mark.textContent=part;
      source.append(mark);
    } else source.append(part);
  }
  const buffer=buffers.get(selected);
  target.value=buffer?.value ?? entry.target;
  target.setSelectionRange(buffer?.start??target.value.length,buffer?.end??target.value.length);
  target.scrollTop=0;
  target.style.height='';
  el('page').scrollTop=0;
  renderInput();
  if(!phone.matches) rowButton(selected).scrollIntoView({block:'nearest'});
}
function focusEntry(force=false) {
  if(!current()) {el('reset').focus();return;}
  if(phone.matches && !force) {
    target.blur();
    el('key').tabIndex=-1;
    el('key').focus({preventScroll:true});
  } else target.focus({preventScroll:true});
}
function openEntry(index,keyboard=false) {
  if(!matches.includes(index)) return;
  selected=index;
  showing=true;
  showPending();
  showEntry();
  focusEntry(keyboard);
  remember();
}
function showPending(){
  if(buffers.has(selected)) notify('Editing '+current().key+' · Not saved yet');
  else if(buffers.size) notify(buffers.size+' pending '+(buffers.size===1?'edit':'edits')+' in this tab');
  else notify('Saved on device');
}
function returnToList() {
  showing=false;
  setMode();
  const row=rowButton(selected);
  if(row){
    row.focus({preventScroll:true});
    row.scrollIntoView({block:'nearest'});
  } else search.focus();
  remember();
}
function move(delta,keyboard=false) {
  const index=matches[matches.indexOf(selected)+delta];
  if(index!==undefined) openEntry(index,keyboard);
}

// Consume each placeholder once. Reordering is fine, repeated slots count.
function compareSlots() {
  const required=slots(current().source), extra=slots(target.value), missing=[];
  for(const name of required){
    const at=extra.indexOf(name);
    if(at===-1) missing.push(name);
    else extra.splice(at,1);
  }
  return {required,missing,extra};
}
function renderInput() {
  const {required,missing,extra}=compareSlots();
  el('cancel').hidden=!buffers.has(selected);
  el('clear').disabled=!target.value && current().status==='empty';
  const list=el('slots');
  const unchanged=list.dataset.required===required.join(' ') && list.dataset.missing===missing.join(' ');
  if(!unchanged){
    list.dataset.required=required.join(' ');
    list.dataset.missing=missing.join(' ');
    list.replaceChildren();
  }
  if(!unchanged) for(const token of new Set(required)){
    const needed=missing.filter(t=>t===token).length;
    const button=document.createElement('button');
    button.type='button';
    button.disabled=!needed;
    button.title=needed?'Insert '+token+' at cursor':token+' matched';
    button.setAttribute('aria-label',button.title);
    button.textContent=(needed?'+ ':'✓ ')+token+(needed>1?' ×'+needed:'');
    button.onmousedown=e=>e.preventDefault();
    button.onclick=()=>{
      target.focus();
      target.setRangeText(token,target.selectionStart,target.selectionEnd,'end');
      onEdit();
    };
    list.append(button);
  }
  const message=[missing.length?'Missing '+missing.join(', '):'',extra.length?'Remove extra '+extra.join(', '):''].filter(Boolean).join('. ');
  if(el('problem').textContent!==message) el('problem').textContent=message;
  target.setAttribute('aria-invalid',String(!!message));
}
function onEdit() {
  if(!current()) return;
  const wasPending=buffers.has(selected);
  if(target.value===current().target) buffers.delete(selected);
  else buffers.set(selected,{value:target.value,start:target.selectionStart,end:target.selectionEnd});
  renderInput();
  // Avoid replacing text nodes during typing. Chromium otherwise splits native Undo.
  if(wasPending!==buffers.has(selected) || el('status').classList.contains('error')) {
    el('pending').hidden=!buffers.has(selected);
    el('message').hidden=buffers.has(selected);
    el('status').classList.remove('error');
  }
  const preview=rowButton(selected).querySelector('.row-target');
  preview.classList.toggle('pending',buffers.has(selected));
  preview.dataset.pending=target.value;
  remember();
}
target.oninput=onEdit;
target.addEventListener('compositionstart',()=>composing=true);
target.addEventListener('compositionend',()=>composing=false);
target.addEventListener('select',()=>{
  const item=buffers.get(selected);
  if(item && target.value===item.value){item.start=target.selectionStart;item.end=target.selectionEnd;remember();}
});
function writeEntry(index,values) {
  const entries=catalog.entries.slice();
  entries[index]={...entries[index],...values};
  return save({...catalog,entries});
}
function saveEntry(status) {
  if(composing || !current()) return;
  const entry=current(), value=status==='empty'?'':target.value.trim();
  const {missing,extra}=compareSlots();
  if((!value && status!=='empty') || (status==='approved' && (missing.length || extra.length))) {
    if(!value) el('problem').textContent='Enter a translation or choose Clear.';
    target.setAttribute('aria-invalid','true');
    target.focus();
    el('problem').scrollIntoView({block:'nearest'});
    return;
  }
  const before={target:entry.target,status:entry.status}, after={target:value,status};
  if(value!==entry.target || status!==entry.status) {
    if(!writeEntry(selected,after)) return;
    past.push({index:selected,before,after});
    future=[];
  }
  buffers.delete(selected);
  notify(entry.key+' '+({approved:'approved',draft:'saved as draft',empty:'cleared'})[status]+' · Saved on device');
  displayList(status!=='empty');
  focusEntry();
  remember();
}
function changeHistory(redo) {
  const from=redo?future:past, to=redo?past:future, item=from.at(-1);
  if(!item) return;
  const value=redo?item.after:item.before;
  if(!writeEntry(item.index,value)) return;
  from.pop();
  to.push(item);
  const key=catalog.entries[item.index].key;
  const previous=selected;
  selected=item.index;
  displayList();
  if(selected!==item.index && matches.length){
    selected=matches.includes(previous)?previous:matches.find(i=>i>item.index)??matches[0];
    showEntry();
  }
  const hidden=selected!==item.index;
  notify((redo?'Redid ':'Undid ')+key+' · '+labels[value.status]+(hidden?' · Outside filter':' · Saved on device'));
  if(hidden || phone.matches && !showing) el(redo?'undo':'redo').focus();
  else if(!phone.matches) rowButton(selected).focus();
  else focusEntry();
  remember();
}
el('undo').onclick=()=>changeHistory(false);
el('redo').onclick=()=>changeHistory(true);
el('draft').onclick=()=>saveEntry('draft');
el('clear').onclick=()=>saveEntry('empty');
el('cancel').onclick=()=>{
  buffers.delete(selected);
  updatePreview(rowButton(selected),selected);
  notify('Changes to '+current().key+' canceled');
  showEntry();
  returnToList();
};
el('review').onsubmit=e=>{e.preventDefault();saveEntry('approved');};
el('back').onclick=returnToList;
el('prev').onclick=()=>move(-1);
el('next').onclick=()=>move(1);
search.oninput=filter.onchange=()=>{
  selected=-1;
  displayList();
  showPending();
  el('rows').scrollTop=0;
  remember();
};
el('rows').onkeydown=e=>{
  if(e.altKey || e.ctrlKey || e.metaKey) return;
  const index=Number(e.target.dataset.entry);
  const at=matches.indexOf(index);
  const destination={ArrowDown:at+1,ArrowUp:at-1,Home:0,End:matches.length-1}[e.key];
  if(destination!==undefined) {
    e.preventDefault();
    const next=matches[destination];
    if(next!==undefined){
      selected=next;
      showPending();
      showEntry();
      rowButton(selected).focus();
      remember();
    }
  }
};
function closeFiles(focus=false) {
  if(el('files').getAttribute('aria-expanded')==='true'){
    el('files').setAttribute('aria-expanded','false');
    if(focus) el('files').focus();
  }
}
el('files').onclick=()=>{
  if(el('files').getAttribute('aria-expanded')==='true') closeFiles();
  else {el('files').setAttribute('aria-expanded','true');el('open').focus();}
};
document.addEventListener('click',e=>{if(!e.target.closest('#files')) closeFiles(!!e.target.closest('nav'));});
document.addEventListener('focusin',e=>{if(!e.target.closest('#files,nav')) closeFiles();});
el('shortcuts').onclick=()=>{closeFiles(true);el('help').showModal();};
document.addEventListener('keydown',e=>{
  if(e.isComposing || composing || e.keyCode===229 || el('help').open || !catalog) return;
  const key=e.key.toLowerCase(), cmd=e.ctrlKey || e.metaKey;
  if(e.key==='Escape' && el('files').getAttribute('aria-expanded')==='true'){closeFiles(true);return;}
  if(e.target===filter) return;
  if(e.target===search){
    if(e.key==='Enter' && current()){e.preventDefault();openEntry(selected,true);}
    return;
  }
  if(!cmd && !e.altKey && e.target!==target && key==='/'){
    e.preventDefault();
    if(phone.matches) returnToList();
    search.focus();search.select();
  } else if(cmd && !e.altKey && e.target!==target && ['z','y'].includes(key)){
    e.preventDefault();
    changeHistory(key==='y'||e.shiftKey);
  } else if(e.altKey && ['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();
    move(e.key==='ArrowUp'?-1:1,true);
  } else if(current() && (!phone.matches || showing)){
    if(cmd && !e.altKey && ['s','enter'].includes(key)){
      e.preventDefault();
      if(!e.repeat) saveEntry(key==='s'?'draft':'approved');
    } else if(e.key==='Escape') returnToList();
  }
});
phone.onchange=()=>{
  closeFiles();
  if(!catalog) return;
  setMode();
  if(current()){
    const row=rowButton(selected);
    if(!phone.matches){row.setAttribute('aria-current','true');row.scrollIntoView({block:'nearest'});}
    else row.removeAttribute('aria-current');
  }
};
window.addEventListener('pagehide',remember);
function download(data,name) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download=name+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  if(buffers.size) notify('Downloaded saved values only · '+buffers.size+' pending edits');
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
  try {
    const data=JSON.parse(await file.text());
    if(data.format!=='gallery-catalog/1' || !Array.isArray(data.entries) ||
      !data.entries.every(row=>['key','source','target'].every(k=>typeof row[k]==='string') &&
        ['empty','draft','approved'].includes(row.status))) throw Error();
    if(buffers.size && !confirm('Open '+data.project+' ('+data.locale+') and discard pending edits?')) return;
    readCatalog(data);
  } catch { notify('Choose a Gallery Desk catalog (.json).',true); }
};
async function start(){
  try {
    const saved=localStorage.getItem(storageKey);
    if(saved) readCatalog(JSON.parse(saved),true);
    else readCatalog(await (await fetch('catalogs/zh-Hant.json')).json());
  } catch { notify('Could not load the catalog. Use Open catalog to choose a file.',true); }
}
start();
