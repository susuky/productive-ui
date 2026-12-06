'use strict';
const KEY='repair-bench-notebook-v1', $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clone=value=>JSON.parse(JSON.stringify(value)), now=()=>new Date().toISOString(), id=()=>crypto.randomUUID();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const statusNames={open:'On the bench',waiting:'Waiting for parts',ready:'Ready to collect',collected:'Collected'};
function emptyNotebook(){const date=now();return {schemaVersion:1,workspaceId:id(),createdAt:date,updatedAt:date,settings:{currency:'USD'},repairs:[],drafts:{}};}
let notebook;try{notebook=JSON.parse(localStorage.getItem(KEY))||emptyNotebook();}catch{notebook=emptyNotebook();}
let current=null,filter='open',restoreCandidate=null,noticeTimer;
function notice(message){$('#notice').textContent=message;$('#notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').hidden=true,6500);}
function status(message,error=false){$('#save-status').textContent=message;$('#save-status').classList.toggle('error',error);}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(notebook));return true;}catch(error){status('Could not save',true);notice('This browser could not save your changes. Keep this page open and export a backup.');return false;}}
function markDraft(){if(!current)return;current.updatedAt=now();notebook.updatedAt=current.updatedAt;notebook.drafts[current.id]=clone(current);if(persist())status('Draft saved');}
function total(job){return job.parts.reduce((sum,p)=>sum+Number(p.quantity)*Number(p.unitPrice),0);}
function setTotals(){$('#parts-total').textContent=money(total(current));}
function renderOverview(){const query=$('#search').value.toLocaleLowerCase().trim();const records=notebook.repairs.map(r=>notebook.drafts[r.id]||r);for(const draft of Object.values(notebook.drafts))if(!records.some(r=>r.id===draft.id))records.unshift(draft);
const matching=records.filter(r=>(filter==='all'||filter==='ready'?filter==='all'||r.status==='ready':['open','waiting'].includes(r.status))&&(!query||[r.bike,r.owner,r.problem,r.notes,...r.tasks.map(t=>t.text),...r.parts.map(p=>p.name)].join(' ').toLocaleLowerCase().includes(query)));
$('#repair-count').textContent=records.length+' repair'+(records.length===1?'':'s');
$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
$('#repair-list').innerHTML=matching.length?'<div class="list-head" aria-hidden="true"><span>Bike / problem</span><span>Status</span><span>Received</span><span class="money">Parts</span></div>'+matching.map(r=>'<button type="button" class="repair-row" data-open="'+r.id+'"><span class="row-bike"><span class="meta">'+esc(r.number)+(notebook.drafts[r.id]?' · Draft':'')+'</span><strong>'+esc(r.bike||'Untitled repair')+'</strong><span class="problem">'+esc(r.problem)+'</span></span><span class="status-pill '+esc(r.status)+'">'+esc(statusNames[r.status])+'</span><span class="received meta">'+esc(r.received)+'</span><span class="money">'+money(total(r))+'</span></button>').join(''):'<p class="empty">'+(query?'No repairs match your search.':records.length?'No repairs in this view.':'No repairs yet. Add the first bike when it arrives.')+'</p>';
}
function renderTasks(){$('#tasks').innerHTML=current.tasks.map((t,i)=>'<div class="task-row '+(t.done?'done':'')+'" data-task="'+t.id+'"><input type="checkbox" aria-label="Complete task '+(i+1)+'" '+(t.done?'checked':'')+'><input type="text" aria-label="Task '+(i+1)+'" required value="'+esc(t.text)+'"><div class="row-actions"><button type="button" data-action="up" aria-label="Move task '+(i+1)+' up" '+(i===0?'disabled':'')+'>↑</button><button type="button" data-action="down" aria-label="Move task '+(i+1)+' down" '+(i===current.tasks.length-1?'disabled':'')+'>↓</button><button type="button" data-action="remove" aria-label="Remove task '+(i+1)+'">×</button></div></div>').join('');}
function renderParts(){$('#parts').innerHTML=current.parts.map((p,i)=>'<div class="part-row" data-part="'+p.id+'"><label>Part '+(i+1)+'<input type="text" data-field="name" required value="'+esc(p.name)+'"></label><label>Quantity<input type="number" data-field="quantity" aria-label="Part '+(i+1)+' quantity" min="0.01" step="any" required value="'+p.quantity+'"></label><label>Unit price ($)<input type="number" data-field="unitPrice" aria-label="Part '+(i+1)+' unit price" min="0" step="0.01" required value="'+p.unitPrice+'"></label><div class="row-actions"><button type="button" data-remove-part="'+p.id+'" aria-label="Remove part '+(i+1)+'">×</button></div></div>').join('');setTotals();}
function renderDetail(){document.body.classList.add('editing');$('#overview').hidden=true;$('#detail').hidden=false;$('#repair-heading').textContent=current.bike||'New repair';$('#repair-number').textContent=current.number;for(const key of ['bike','owner','status','received','due','problem','notes'])$('#'+key).value=current[key];renderTasks();renderParts();status(notebook.drafts[current.id]?'Draft saved':'Saved');document.title=(current.bike||'New repair')+' · Repair Bench';}
function route(){document.body.classList.remove('notes-focused');const repairId=new URLSearchParams(location.hash.slice(1)).get('repair');if(repairId){const found=notebook.drafts[repairId]||notebook.repairs.find(r=>r.id===repairId);if(found){current=clone(found);renderDetail();setNotesMode(new URLSearchParams(location.hash.slice(1)).get('view')==='notes',false);window.scrollTo(0,0);return;}}current=null;document.body.classList.remove('editing');$('#overview').hidden=false;$('#detail').hidden=true;document.title='Repair Bench';renderOverview();}
function openRepair(repairId){location.hash='repair='+encodeURIComponent(repairId);}
$('#new-repair').addEventListener('click',()=>{const date=now();const nums=[...notebook.repairs,...Object.values(notebook.drafts)].map(r=>Number(r.number.split('-')[1])||0);const repair={id:id(),number:'RB-'+String(Math.max(0,...nums)+1).padStart(3,'0'),bike:'',owner:'',status:'open',received:date.slice(0,10),due:'',problem:'',notes:'',tasks:[],parts:[],createdAt:date,updatedAt:date};notebook.drafts[repair.id]=repair;notebook.updatedAt=date;persist();openRepair(repair.id);});
$('#back').addEventListener('click',()=>{location.hash='';});
$('#repair-list').addEventListener('click',e=>{const button=e.target.closest('[data-open]');if(button)openRepair(button.dataset.open);});
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;renderOverview();}));
$('#search').addEventListener('input',renderOverview);
for(const key of ['bike','owner','status','received','due','problem','notes'])$('#'+key).addEventListener('input',e=>{current[key]=e.target.value;markDraft();});
$('#add-task').addEventListener('click',()=>{const date=now();current.tasks.push({id:id(),repairId:current.id,order:current.tasks.length,text:'',done:false,createdAt:date,updatedAt:date});markDraft();renderTasks();$('#tasks .task-row:last-child input[type=text]').focus();});
$('#tasks').addEventListener('input',e=>{const row=e.target.closest('[data-task]');if(!row)return;const task=current.tasks.find(t=>t.id===row.dataset.task);if(e.target.type==='checkbox'){task.done=e.target.checked;row.classList.toggle('done',task.done);}else if(e.target.type==='text')task.text=e.target.value;task.updatedAt=now();markDraft();});
$('#tasks').addEventListener('click',e=>{const action=e.target.closest('[data-action]');if(!action)return;const row=action.closest('[data-task]'),index=current.tasks.findIndex(t=>t.id===row.dataset.task),kind=action.dataset.action;if(kind==='remove')current.tasks.splice(index,1);else{const target=index+(kind==='up'?-1:1);[current.tasks[index],current.tasks[target]]=[current.tasks[target],current.tasks[index]];}current.tasks.forEach((t,i)=>{if(t.order!==i){t.order=i;t.updatedAt=now();}});markDraft();renderTasks();});
$('#add-part').addEventListener('click',()=>{const date=now();current.parts.push({id:id(),repairId:current.id,order:current.parts.length,name:'',quantity:1,unitPrice:0,createdAt:date,updatedAt:date});markDraft();renderParts();$('#parts .part-row:last-child input').focus();});
$('#parts').addEventListener('input',e=>{const row=e.target.closest('[data-part]');if(!row||!e.target.dataset.field)return;const part=current.parts.find(p=>p.id===row.dataset.part),field=e.target.dataset.field;part[field]=field==='name'?e.target.value:Number(e.target.value);part.updatedAt=now();markDraft();setTotals();});
$('#parts').addEventListener('click',e=>{const button=e.target.closest('[data-remove-part]');if(!button)return;current.parts=current.parts.filter(p=>p.id!==button.dataset.removePart);current.parts.forEach((p,i)=>p.order=i);markDraft();renderParts();});
$('#repair-form').addEventListener('submit',e=>{e.preventDefault();const before=clone(notebook),date=now();current.updatedAt=date;notebook.updatedAt=date;const index=notebook.repairs.findIndex(r=>r.id===current.id);if(index<0)notebook.repairs.unshift(clone(current));else notebook.repairs[index]=clone(current);delete notebook.drafts[current.id];if(persist()){status('Saved');$('#repair-heading').textContent=current.bike;document.title=current.bike+' · Repair Bench';}else{notebook=before;notebook.drafts[current.id]=clone(current);}});
$('#export').addEventListener('click',()=>{const payload={format:'repair-bench',version:1,exportedAt:now(),workspace:clone(notebook)},url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='repair-bench-'+payload.exportedAt.slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),0);$('#backup-menu').open=false;notice('Backup exported.');});
$('#import').addEventListener('click',()=>{$('#backup-menu').open=false;$('#import-file').click();});
$('#import-file').addEventListener('change',async e=>{try{const file=e.target.files[0];if(!file)return;const value=JSON.parse(await file.text());if(value.format!=='repair-bench'||value.version!==1||!Array.isArray(value.workspace?.repairs)||!value.workspace.drafts)throw new Error('Choose a Repair Bench backup.');restoreCandidate=value.workspace;$('#restore-description').textContent=value.workspace.repairs.length+' saved repairs and '+Object.keys(value.workspace.drafts).length+' drafts.';$('#restore-dialog').showModal();}catch(error){notice(error.message||'The backup could not be opened.');}e.target.value='';});
$('#cancel-restore').addEventListener('click',()=>{$('#restore-dialog').close();restoreCandidate=null;});
$('#confirm-restore').addEventListener('click',()=>{const previous=notebook;notebook=clone(restoreCandidate);if(persist()){$('#restore-dialog').close();restoreCandidate=null;location.hash='';route();notice('Backup restored.');}else notebook=previous;});
window.addEventListener('hashchange',route);route();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});

function setNotesMode(enabled,writeUrl=true){
 document.body.classList.toggle('notes-focused',enabled);
 $('#notes-mode').textContent=enabled?'Work':'Notes';
 $('#back').textContent=enabled?'←':'← Bench';
 $('#save').textContent=enabled?'Save':'Save repair';
 $('#notes-heading').textContent=enabled?'Notes':'Workshop notes';
 $('#notes-heading').setAttribute('role','heading');
 $('#notes-heading').setAttribute('aria-level',enabled?'1':'2');
 $('#notes-mode').setAttribute('aria-pressed',String(enabled));
 if(writeUrl&&current){const params=new URLSearchParams(location.hash.slice(1));if(enabled)params.set('view','notes');else params.delete('view');history.replaceState(null,'','#'+params.toString());}
 if(enabled){window.scrollTo(0,0);$('#notes').focus();}
}
$('#notes-mode').addEventListener('click',()=>setNotesMode(!document.body.classList.contains('notes-focused')));
$('#repair-form').addEventListener('invalid',()=>setNotesMode(false),true);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.body.classList.contains('notes-focused')){event.preventDefault();setNotesMode(false);$('#notes-mode').focus();}});
