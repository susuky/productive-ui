'use strict';
const el = id => document.getElementById(id);
const dialog = el('editor');
const storageKey = 'gallery-desk/current-v1';
let catalog, selected, past=[], future=[];

function displayList() {
  const query = el('search').value.trim().toLowerCase();
  const filter = el('filter').value;
  const count = status => catalog.entries.filter(entry=>entry.status===status).length;
  el('project').textContent=catalog.project+' · '+catalog.locale;
  const list=el('rows');
  list.replaceChildren();
  catalog.entries.forEach((entry,index)=>{
    if(filter!=='all'&&entry.status!==filter)return;
    if(![entry.key,entry.source,entry.target].some(value=>value.toLowerCase().includes(query)))return;
    const row=document.createElement('li');
    const copy=document.createElement('div');
    const info=document.createElement('small');
    const source=document.createElement('p');
    const translation=document.createElement('p');
    const edit=document.createElement('button');
    info.textContent=entry.key+' · '+entry.status;
    source.textContent=entry.source;
    translation.textContent=entry.target||'—';
    edit.textContent='Edit';
    edit.onclick=()=>openEntry(index);
    copy.append(info,source,translation);
    row.append(copy,edit);
    list.append(row);
  });
  el('count').textContent=list.childElementCount+' shown · '+count('approved')+' of '+catalog.entries.length+' approved';
  el('undo').disabled=!past.length;
  el('redo').disabled=!future.length;
}
function save() {
  localStorage.setItem(storageKey,JSON.stringify(catalog));
  document.querySelector('[role=status]').textContent='Saved on device';
  displayList();
}
function readCatalog(data) {
  catalog=data;
  past=[];future=[];
  el('search').value='';
  el('filter').value='all';
  save();
}
function openEntry(index) {
  selected=index;
  const entry=catalog.entries[index];
  el('key').textContent=entry.key;
  el('source').textContent=entry.source;
  el('note').textContent=entry.note;
  el('target').value=entry.target;
  el('problem').textContent='';
  dialog.showModal();
}
function saveEntry(status) {
  const entry=catalog.entries[selected];
  const target=status==='empty'?'':el('target').value.trim();
  if(!target&&status!=='empty'){
    el('problem').textContent='Enter a translation or choose Clear.';
    return;
  }
  const slots=s=>(s.match(/\{\w+\}/g)||[]).sort().join(' ');
  if(status==='approved'&&slots(entry.source)!==slots(target)){
    el('problem').textContent='Match the placeholders in the source text. '+slots(entry.source);
    return;
  }
  past.push(catalog);
  future=[];
  const entries=catalog.entries.slice();
  entries[selected]={...entry,target,status};
  catalog={...catalog,entries};
  dialog.close();
  save();
}
el('search').oninput=displayList;
el('filter').onchange=displayList;
el('cancel').onclick=()=>dialog.close();
el('draft').onclick=()=>saveEntry('draft');
el('clear').onclick=()=>saveEntry('empty');
document.querySelector('form').onsubmit=e=>{e.preventDefault();saveEntry('approved')};
el('undo').onclick=()=>{future.push(catalog);catalog=past.pop();save()};
el('redo').onclick=()=>{past.push(catalog);catalog=future.pop();save()};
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
  const data=JSON.parse(await file.text());
  if(data.format!=='gallery-catalog/1')return alert('Choose a Gallery Desk catalog.');
  readCatalog(data);
};
const saved=localStorage.getItem(storageKey);
if(saved)readCatalog(JSON.parse(saved));
else fetch('catalogs/zh-Hant.json').then(r=>r.json()).then(readCatalog);
