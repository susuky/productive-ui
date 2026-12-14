// Remove one occurrence at a time. Slot order is immaterial.
function mismatch(target){
 const missing=slots(entry(selected).source),extra=[];
 for(const token of slots(target)){
   const i=missing.indexOf(token);
   if(i<0)extra.push(token);
   else missing.splice(i,1);
 }
 return [missing.length?'Missing '+missing.join(' '):'',extra.length?'Extra '+extra.join(' '):''].filter(Boolean).join(' · ');
}
function validate(){
 const e=entry(selected);
 const warning=mismatch(field.value);
 el('validation').textContent=warning||(slots(e.source).length?'✓ Placeholders match':'');
 el('validation').classList.toggle('warning',!!warning);
 el('clear').disabled=e.status==='empty'&&!field.value;
 badge(el('state'),field.value!==e.target?'changed':e.status);
}
function saveEntry(status){
 if(selected==null||composing)return;
 const e=entry(selected),target=status==='empty'?'':field.value.trim();
 const error=!target&&status!=='empty'?'Enter a translation or choose Clear.':status==='approved'?mismatch(target):'';
 if(error){
   el('problem').textContent=error;
   el('validation').textContent='';
   field.setAttribute('aria-invalid','true');
   field.focus();el('problem').scrollIntoView({block:'nearest'});
   return;
 }
 if(e.status!==status||e.target!==target){
   const entries=catalog.entries.slice();
   entries[selected]={...e,target,status};
   const data={...catalog,entries};
   if(!persist(data))return;
   past.push({before:catalog,after:data,i:selected});future=[];
   catalog=data;displayList();
 }
 edits.delete(selected);
 const saved=(status==='approved'?'Approved ':status==='draft'?'Saved draft · ':'Cleared ')+e.key;
 el('saved').textContent=saved;
 if(queue)show(step+1,saved);
 else leave();
}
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
 try {
   const data=JSON.parse(await file.text());
   if(data.format!=='gallery-catalog/1'||!Array.isArray(data.entries)||!data.entries.every(e=>
     ['key','source','target'].every(k=>typeof e[k]==='string')&&Object.hasOwn(names,e.status)))throw Error();
   readCatalog(data);
 } catch {el('failure').textContent='Choose a Gallery Desk catalog (gallery-catalog/1 JSON).'}
};
el('search').oninput=displayList;
el('filter').onchange=displayList;
el('reset').onclick=()=>{el('search').value='';el('filter').value='all';displayList();el('search').focus()};
el('review').onclick=()=>openEntry(eligible[0],true);
el('again').onclick=()=>{queue=remaining();historyControls();show(0)};
el('prev').onclick=()=>move(step-1);
el('skip').onclick=()=>move(step+1);
el('cancel').onclick=el('close').onclick=el('done').onclick=requestClose;
dialog.oncancel=e=>{e.preventDefault();requestClose()};
el('discard').onclick=()=>{el('confirm').close();leave()};
el('stay').onclick=()=>el('confirm').close();
el('draft').onclick=()=>saveEntry('draft');
el('clear').onclick=()=>saveEntry('empty');
document.querySelector('form').onsubmit=e=>{e.preventDefault();saveEntry('approved')};
el('undo').onclick=el('uncommit').onclick=()=>travel(true);
el('redo').onclick=el('recommit').onclick=()=>travel(false);
field.oninput=()=>{
 el('problem').textContent=el('feedback').textContent='';
 field.removeAttribute('aria-invalid');
 remember();validate();
 const stage=el('lineup').querySelector('[aria-current] .stage');
 if(stage){stage.textContent=el('state').textContent;stage.className=el('state').className.replace('badge','stage')}
};
field.oncompositionstart=()=>{composing=true};
field.oncompositionend=()=>{composing=false};
const modifier=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl';
el('draft').querySelector('kbd').textContent=modifier+' S';
el('approve').querySelector('kbd').textContent=modifier+' ↵';
document.addEventListener('keydown',event=>{
 if(event.isComposing||composing||event.keyCode===229||el('confirm').open)return;
 const key=event.key.toLowerCase();
 const command=(event.ctrlKey||event.metaKey)&&!event.altKey;
 const alt=event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey;
 const editing=event.target.matches('input,textarea,select,[contenteditable]');
 let run;
 if(dialog.open&&selected!=null&&command&&!event.shiftKey){
   if(key==='enter')run=()=>saveEntry('approved');
   if(key==='s')run=()=>saveEntry('draft');
 }
 if(queue&&alt){
   if(key==='arrowright')run=()=>move(step+1);
   if(key==='arrowleft')run=()=>move(step-1);
 }
 if(!dialog.open&&!editing&&alt&&key==='r')run=()=>el('review').click();
 if(!editing&&command&&(key==='z'||key==='y'))run=()=>travel(key==='z'&&!event.shiftKey);
 if(run){event.preventDefault();if(!event.repeat)run()}
});
const saved=localStorage.getItem(storageKey);
if(saved)readCatalog(JSON.parse(saved),true);
else fetch('catalogs/zh-Hant.json').then(r=>r.json()).then(data=>readCatalog(data));

