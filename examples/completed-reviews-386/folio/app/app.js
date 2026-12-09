
const $=s=>document.querySelector(s),app=$('#app');
document.body.dataset.direction=new URLSearchParams(location.search).get('direction')||'folio';
const client=localStorage.getItem('soundings-client')||crypto.randomUUID();localStorage.setItem('soundings-client',client);
let day=null,selected=location.hash.slice(1),editing=false,baseline='',queue=Promise.resolve(),timer,conflictCurrent=null;
const local=JSON.parse(localStorage.getItem('soundings-drafts')||'{}');
const positions=JSON.parse(sessionStorage.getItem('soundings-positions')||'{}');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const record=()=>day?.records.find(r=>r.id===selected);
const continued=(id,c)=>c.completed===true||(c.text.startsWith(c.baseline)&&day?.records.find(r=>r.id===id)?.note.startsWith(c.text));
const draft=id=>{
 const r=day?.records.find(r=>r.id===id),saved=day?.workingCopies?.[client]?.[id];
 let d=local[id]||saved;
 if(saved&&continued(id,saved)&&d?.text===saved.text)d=null;
 if(!d&&day?.drafts?.[id]!==undefined&&!foreignCopies(id).length)d={text:day.drafts[id],baseline:r.note};
 return d&&d.text===r?.note&&day?.drafts?.[id]===undefined?null:d;
};
const foreignCopies=id=>Object.entries(day?.workingCopies||{}).filter(([owner,c])=>owner!==client&&c[id]&&!continued(id,c[id])).map(([owner,c])=>({owner,...c[id]}));
const effective=id=>draft(id)?.text??(foreignCopies(id).length===1?foreignCopies(id)[0].text:day.records.find(r=>r.id===id).note);
function remember(){localStorage.setItem('soundings-drafts',JSON.stringify(local));}
function status(message,error=false){const s=$('#status');if(s){if(s.textContent!==message)s.textContent=message;s.classList.toggle('error',error);}}
async function api(route,body){
 const res=await fetch(route,{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
 const data=await res.json();if(!res.ok){const e=new Error(data.error||'The day could not be saved. Try again.');e.current=data.current;throw e;}return data.day;
}
function persistDraft(id){
 const copy=local[id];if(!copy)return Promise.resolve();const shared=day?.workingCopies?.[client]?.[id];if(shared?.completed&&shared.text===copy.text&&shared.baseline===copy.baseline){delete local[id];remember();return Promise.resolve();}
 queue=queue.catch(()=>{}).then(async()=>{day=await api('/api/draft',{id,client,...copy});}).catch(e=>{status('Draft kept in this window. Connection failed; Save will retry.',true);throw e;});return queue;
}
async function flush(){clearTimeout(timer);for(const id of Object.keys(local))await persistDraft(id);await queue;}
function stash(){
 if(!selected)return;
 const p=positions[selected]||{};
 if(editing&&$('#note-input')){p.start=$('#note-input').selectionStart;p.end=$('#note-input').selectionEnd;p.scroll=$('#note-input').scrollTop;}
 else if(innerWidth>700||document.querySelector('.mobile-detail'))p.readY=window.scrollY;
 positions[selected]=p;sessionStorage.setItem('soundings-positions',JSON.stringify(positions));
}
function restoreRead(){requestAnimationFrame(()=>window.scrollTo(0,positions[selected]?.readY||0));}
function select(id,push=true){
 stash();clearTimeout(timer);if(editing&&local[selected])persistDraft(selected).catch(()=>{});
 selected=id;editing=false;if(push)history.pushState(null,'','#'+id);render();$('#record-title')?.focus({preventScroll:true});restoreRead();
}
function continueCopy(copy){
 local[selected]={text:copy.text,baseline:copy.baseline,origin:{owner:copy.owner,text:copy.text,baseline:copy.baseline}};
 remember();persistDraft(selected).catch(()=>{});openEditor();
}
function render(){
 $('#options #history')?.remove();$('#options').append($('#download'));
 if(!day){$('#day-date').textContent='';$('#provenance').textContent='';app.innerHTML='<section class="empty"><h1>A new field log</h1><p>Open the complete day file to continue the next shift.</p><button id="empty-open" class="primary">Open day file</button><p role="status" id="status"></p></section>';$('#empty-open').onclick=()=>$('#import-file').click();$('#download').disabled=true;return;}
 $('#download').disabled=false;$('#provenance').textContent=day.source||'';$('#day-date').textContent=day.title.split('·').slice(1).join('·').trim()||day.title;
 selected=day.records.some(r=>r.id===selected)?selected:day.records[0]?.id;
 if(!selected){app.innerHTML='<section class="empty"><h1>No observations in this day</h1><button id="empty-open">Open day file</button><p role="status" id="status"></p></section>';$('#empty-open').onclick=()=>$('#import-file').click();return;}
 const inNote=innerWidth>700||!!location.hash; document.body.classList.toggle('in-note',inNote); const r=record(),d=draft(selected),actions=day.actionHistory?.[selected]||{undo:[],redo:[]},isSheet=new URLSearchParams(location.search).get('composition')==='sheet';
 app.innerHTML='<div class="workspace '+(isSheet?'sheet ':'')+(location.hash?'mobile-detail':'')+'"><aside class="ledger" aria-label="Day observations"><h1 class="eyebrow">Water level</h1><div class="observations">'+day.records.map(x=>'<button class="observation" data-id="'+esc(x.id)+'" aria-current="'+(x.id===selected)+'" style="--bar:'+((x.water/4)*100)+'%"><span class="reading"><span class="time">'+esc(x.time)+'</span><span class="staff" aria-hidden="true"><span class="water-fill"></span></span><span class="water">'+esc(x.water.toFixed(1))+' <small>m</small></span></span><span class="identity">'+esc(x.name)+'<span class="who">'+esc(x.observer)+'</span>'+(draft(x.id)?'<span class="pending">Unfinished note</span>':foreignCopies(x.id).length?'<span class="pending">Pending correction</span>':'')+'</span></button>').join('')+'</div><p class="ledger-foot">Three spot readings · common scale 0–4 m</p></aside><section class="work" id="work" aria-labelledby="record-title"><button class="mobile-back" id="back">← Day log</button><div class="record-head"><div><p class="record-meta">'+esc(r.time)+' · '+esc(r.observer)+'</p><h1 id="record-title" tabindex="-1">'+esc(r.name)+'</h1></div><div class="large-water">'+esc(r.water.toFixed(1))+' <small>m</small></div></div><div class="note-tools"><h2>Field note</h2><div class="tool-group"><button id="edit">'+(d?'Continue draft':foreignCopies(selected).length===1?'Continue draft':foreignCopies(selected).length?'Choose draft':'Edit note')+'</button><button id="history">History</button></div></div><div id="note-read" class="note"></div><div class="editor-wrap" id="editor-wrap" hidden><label for="note-input" class="sr-only">Field note for '+esc(r.time)+' '+esc(r.name)+'</label><textarea class="editor" id="note-input" spellcheck="false"></textarea><div class="edit-footer"><span id="status" class="status" role="status">Draft</span><div class="tool-group"><button id="read">Read</button><button class="primary" id="save" aria-label="Save correction">Save</button></div></div><div id="conflict"></div></div><div class="edit-footer" id="saved-tools"><span class="status" id="read-status" role="status">'+(d||foreignCopies(selected).length?'Unfinished note':'Saved note')+'</span><div class="tool-group"><button id="undo" '+(!actions.undo.length?'disabled':'')+'>Undo correction</button><button id="redo" '+(!actions.redo.length?'disabled':'')+'>Redo</button></div></div></section></div>';
 $('#note-read').textContent=effective(selected);
 document.querySelectorAll('.observation').forEach(b=>b.onclick=()=>select(b.dataset.id));
 const back=()=>{stash();editing=false;history.pushState(null,'',location.pathname+location.search);render();document.querySelector('[aria-current=true]')?.focus();};$('#back').onclick=back;$('.brand').onclick=e=>{if(innerWidth<=700&&location.hash){e.preventDefault();back();}};
 $('#edit').onclick=()=>{const pending=foreignCopies(selected);if(!draft(selected)&&pending.length===1)continueCopy(pending[0]);else if(!draft(selected)&&pending.length)openHistory();else openEditor();};$('#read').onclick=()=>{stash();editing=false;render();restoreRead();$('#edit').focus({preventScroll:true});};$('#save').onclick=save;
 $('#history').onclick=()=>{$('#options').hidePopover();openHistory();};$('#undo').onclick=()=>action('undo');$('#redo').onclick=()=>action('redo');
 $('#note-input').addEventListener('input',()=>{local[selected]={...local[selected],text:$('#note-input').value,baseline};try{remember();}catch{status('This window could not retain the draft. Keep it open and use Save.',true);}clearTimeout(timer);const id=selected;timer=setTimeout(()=>persistDraft(id).catch(()=>{}),250);});
}
function fitViewport(){document.documentElement.style.setProperty('--view-height',(window.visualViewport?.height||innerHeight)+'px');}
window.visualViewport?.addEventListener('resize',fitViewport);window.addEventListener('resize',fitViewport);fitViewport();
function openEditor(){
 editing=true;$('.work').classList.add('editing');$('#options').append($('#history'));baseline=draft(selected)?.baseline??record().note;$('#editor-wrap').hidden=false;$('#note-read').hidden=true;$('#saved-tools').hidden=true;$('#edit').hidden=true;
 const input=$('#note-input');input.value=effective(selected);input.focus({preventScroll:true});const p=positions[selected];if(p&&p.start!==undefined){input.setSelectionRange(p.start,p.end);input.scrollTop=p.scroll||0;}else{input.setSelectionRange(0,0);input.scrollTop=0;}
}
async function save(){
 const id=selected,text=$('#note-input').value,submittedBaseline=baseline,origin=local[id]?.origin;
 const button=$('#save');button.disabled=true;status('Saving…');
 try{
  await flush();queue=queue.catch(()=>{}).then(()=>api('/api/save',{id,client,text,baseline:submittedBaseline,origin}));
  day=await queue;
  const newer=local[id]&&local[id].text!==text;
  if(newer){local[id].baseline=text;delete local[id].origin;if(selected===id)baseline=text;remember();persistDraft(id).catch(()=>{});}
  else{delete local[id];remember();}
  if(selected===id&&editing){
   if(newer||$('#note-input').value!==text){button.disabled=false;status('Correction saved. New text is still a draft.');}
   else{stash();editing=false;render();restoreRead();$('#edit').focus({preventScroll:true});$('#read-status').textContent='Correction saved';}
  }
 }catch(e){
  if(selected!==id||!editing)return;
  status(e instanceof TypeError?'Connection lost. Your correction is kept here. Try Save again.':e.message,true);$('#save').disabled=false;
  if(e.current!==undefined){
   conflictCurrent=e.current;$('#conflict').innerHTML='<section class="conflict"><h3>Saved in the other window</h3><pre></pre><button id="keep">Keep my correction</button></section>';
   $('#conflict pre').textContent=e.current;$('#keep').onclick=()=>{baseline=conflictCurrent;if(local[id])local[id].baseline=baseline;save();};
  }
 }
}
async function action(kind){
 const id=selected;$('#read-status').textContent=kind==='undo'?'Undoing correction…':'Redoing correction…';$('#'+kind).disabled=true;try{day=await api('/api/'+kind,{id,client});render();if(selected===id)$(kind==='undo'?'#redo':'#undo').focus();}
 catch(e){$('#read-status').textContent=e.message;}
}
function openHistory(){
 const id=selected,r=record(),items=[{name:'Current saved note',text:r.note},...(day.history?.[id]||[]).map((text,i)=>({name:'Earlier note '+(i+1),text})),...(day.draftHistory?.[id]||[]).map((text,i)=>({name:'Earlier draft '+(i+1),text}))];
 if(day.drafts?.[id]!==undefined)items.push({name:'Original unfinished note',text:day.drafts[id]});
 for(const [owner,copies]of Object.entries(day.workingCopies||{}))if(owner!==client&&copies[id])items.push({name:continued(id,copies[id])?'Continued draft':'Pending in another window',text:copies[id].text,copy:continued(id,copies[id])?null:{owner,...copies[id]}});
 $('#history-title').textContent=r.time+' · Note history';$('#history-content').replaceChildren();
 for(const item of items){const sec=document.createElement('section');sec.className='history-note';const h=document.createElement('h3');h.textContent=item.name;const pre=document.createElement('pre');pre.textContent=item.text;sec.append(h,pre);if(item.copy&&!draft(id)){const resume=document.createElement('button');resume.textContent='Continue this draft';resume.onclick=()=>{local[id]={text:item.copy.text,baseline:item.copy.baseline,origin:{owner:item.copy.owner,text:item.copy.text,baseline:item.copy.baseline}};remember();persistDraft(id).catch(()=>{});$('#history-dialog').addEventListener('close',()=>openEditor(),{once:true});$('#history-dialog').close();};sec.append(resume);}$('#history-content').append(sec);}
 $('#history-dialog').showModal();$('#close-history').focus();
}
$('#close-history').onclick=()=>$('#history-dialog').close();$('#history-dialog').addEventListener('close',()=>{const h=$('#history');(h?.closest('#options')?$('#day-menu'):h)?.focus();});
$('#open-file').onclick=()=>{$('#options').hidePopover();$('#import-file').click();};
$('#import-file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{const input=JSON.parse(await file.text());day=await api('/api/import',{day:input});selected='';editing=false;for(const k of Object.keys(local))delete local[k];remember();history.replaceState(null,'',location.pathname+location.search);render();}
 catch(e){const message=e instanceof TypeError?'The day could not be opened. Try Open day file again.':e.message;if($('#status'))status(message,true);else{const p=document.createElement('p');p.className='error';p.setAttribute('role','alert');p.textContent=message;$('#options').append(p);$('#options').showPopover();}}e.target.value='';
};
$('#download').onclick=async()=>{
 const button=$('#download');button.disabled=true;
 try{await flush();day=await api('/api/day');const blob=new Blob([JSON.stringify(day,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='soundings-day.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
 catch(e){status('Download failed. Your work is here; try Download day again.',true);}button.disabled=false;
};
window.addEventListener('popstate',()=>select(location.hash.slice(1),false));
window.addEventListener('focus',async()=>{try{day=await api('/api/day');if(!editing){stash();render();restoreRead();}}catch{}});
window.addEventListener('pagehide',()=>{stash();try{remember();}catch{}});
document.addEventListener('keydown',e=>{if(e.isComposing||/INPUT|TEXTAREA/.test(e.target.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();action(e.shiftKey?'redo':'undo');}});
try{day=await api('/api/day');render();await document.fonts.ready;restoreRead();}catch(e){app.innerHTML='<section class="empty"><h1>The day could not be opened</h1><p>'+esc(e.message)+'</p><button onclick="location.reload()">Try again</button></section>';}
