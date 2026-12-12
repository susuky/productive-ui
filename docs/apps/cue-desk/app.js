const $=s=>document.querySelector(s);
const KEY='cue-desk-work';
const blank=()=>({format:'cuedesk-1',shows:[],drafts:{},view:{selected:null,query:'',filter:'pending'},undo:null});
let state;try{state=JSON.parse(localStorage.getItem(KEY))||blank()}catch{state=blank()}
state.view={...blank().view,...state.view};
let editing=null,opener=null,imported=null;
if(new URLSearchParams(location.search).get('layout')==='board')document.body.classList.add('board');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=s=>s?new Intl.DateTimeFormat('zh-TW',{month:'numeric',day:'numeric',weekday:'short'}).format(new Date(s+'T12:00')):'日期待定';
const uid=()=>crypto.randomUUID();
const sameFields=(a,b)=>Object.keys(b).every(k=>a[k]===b[k])&&Object.keys(a).length===Object.keys(b).length;
function msg(node,text,error=false){if(node.textContent!==text)node.textContent=text;node.classList.toggle('error',error)}
function persist(next){try{localStorage.setItem(KEY,JSON.stringify(next));state=next;msg($('#status'),'此裝置保存');return true}catch(e){msg(editing?$('#edit-status'):$('#import-status'),'儲存空間不足，內容仍在這裡。下載資料後再試一次。',true);return false}}
function view(patch){const next=structuredClone(state);Object.assign(next.view,patch);try{localStorage.setItem(KEY,JSON.stringify(next))}catch{}state=next}
function selected(){return state.shows.find(s=>s.id===state.view.selected)}
function focusSelector(selector){document.querySelector(selector)?.focus()}
function render(){
 document.body.classList.toggle('has-show',!!selected());
 document.body.classList.toggle('empty-workspace',!state.shows.length);
 renderList();renderWork();
 const host=matchMedia('(max-width:650px)').matches&&!selected()&&state.shows.length?$('.rail-head'):$('.mast-actions');
 host.append($('#new-show'));
}
function renderList(){$('#show-count').textContent=state.shows.length+' 場';$('#search').value=state.view.query||'';const q=(state.view.query||'').toLowerCase();const list=state.shows.filter(s=>(s.title+' '+s.lead).toLowerCase().includes(q));$('#shows').innerHTML=list.length?list.map(s=>'<button class="show-item" data-show="'+s.id+'" aria-current="'+(s.id===state.view.selected)+'"><time>'+esc(date(s.date))+' · '+esc(s.start)+'</time><strong>'+esc(s.title)+'</strong><small>'+s.tasks.filter(t=>!t.done).length+' 項未完成 · '+esc(s.lead)+'</small></button>').join(''):'<div class="empty"><h2>'+ (q?'沒有符合的場次':'接住下一場演出')+'</h2><p>'+(q?'調整搜尋，找回要處理的場次。':'從一場的流程開始，留下每個人的工作與交接。')+'</p>'+(q?'<button id="clear-search">清除搜尋</button>':'<button class="primary" id="empty-new">＋ 場次</button>')+'</div>';
$('#shows').querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{view({selected:b.dataset.show});render();$('#work').focus()});$('#clear-search')?.addEventListener('click',()=>{view({query:''});renderList();$('#search').focus()});$('#empty-new')?.addEventListener('click',e=>openEditor('show',null,null,e.currentTarget));
if(state.drafts.newshow){const b=document.createElement('button');b.className='show-item';b.textContent='繼續未完成場次';b.onclick=e=>openEditor('show',null,null,e.currentTarget);$('#shows').prepend(b)}}
function taskRow(s,t){
 const draft=!!state.drafts[s.id+':'+t.id],label=(draft?'續編：':'編輯：')+t.title;
 const pencil='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l5-1L20 8a2 2 0 0 0-5-5L4 14z"/></svg>';
 return '<article class="cue '+(t.done?'done ':'')+(t.critical?'is-critical':'')+'"><time>'+esc(t.time)+'</time><label class="check"><span class="sr">'+(t.done?'撤回完成 ':'完成 ')+esc(t.title)+'</span><input type="checkbox" data-toggle="'+t.id+'" '+(t.done?'checked':'')+'></label><details class="cue-detail"><summary><div class="cue-title"><h3>'+esc(t.title)+'</h3></div><div class="owner"><span class="team">'+esc(t.team)+'</span><strong>'+esc(t.owner||'待指派')+'</strong>'+(t.critical?'<span class="critical">上台前</span>':'')+'</div></summary><p class="notes">'+esc(t.notes)+'</p></details><button class="edit-task icon-action '+(draft?'has-draft':'')+'" data-edit-task="'+t.id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+(draft?'<span>續編</span>':pencil)+'</button></article>';
}
function taskList(s,tasks){
 if(!document.body.classList.contains('board'))return tasks.map(t=>taskRow(s,t)).join('');
 return ['舞台','影音','前台',...new Set(tasks.map(t=>t.team).filter(t=>!['舞台','影音','前台'].includes(t)))].map(team=>{
  const group=tasks.filter(t=>t.team===team);return group.length?'<section class="cue-lane"><h3 class="lane-name">'+esc(team)+' <span>'+group.length+'</span></h3>'+group.map(t=>taskRow(s,t)).join('')+'</section>':'';
 }).join('');
}
function renderWork(){
 const s=selected();
 if(!s){
  $('#work').innerHTML=state.shows.length?'':'<section class="empty-stage"><div class="empty-stage-inner"><h2>'+esc(state.drafts.newshow?.data?.title||'下一場演出')+'</h2><button class="primary" id="empty-create">'+(state.drafts.newshow?'繼續未完成場次':'＋ 建立場次')+'</button></div></section>';
  $('#empty-create')?.addEventListener('click',e=>openEditor('show',null,null,e.currentTarget));return;
 }
 const pending=s.tasks.filter(t=>!t.done),critical=pending.filter(t=>t.critical),filter=state.view.filter||'pending';
 const visibleTasks=(filter==='pending'?pending:filter==='critical'?critical:s.tasks).slice().sort((a,b)=>(filter==='all'?Number(a.done)-Number(b.done):0)||a.time.localeCompare(b.time));
 const pencil='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l5-1L20 8a2 2 0 0 0-5-5L4 14z"/></svg>';
 const plus='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
 const undo='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4-5 5 5 5M4 9h10a6 6 0 0 1 0 12h-4"/></svg>';
 const selectedFilter=value=>filter===value?' selected':'';
 const undoTask=state.undo?.showId===s.id?s.tasks.find(t=>t.id===state.undo.taskId):null;
 const redoTask=state.redo?.showId===s.id?s.tasks.find(t=>t.id===state.redo.taskId):null;
 const redoLabel=redoTask?'重做：'+(state.redo.to?'完成 ':'恢復待辦 ')+redoTask.title:'';
 const completed=s.tasks.length-pending.length;
 const undoLabel=undoTask?(state.undo.from?'恢復完成：':'撤回完成：')+undoTask.title:'';
 $('#work').innerHTML=
 '<header class="show-top"><div class="show-heading"><div class="show-kicker"><button class="mobile-back" id="back">← 場次</button><time class="eyebrow" datetime="'+esc(s.date)+'">'+esc(date(s.date))+'</time><span class="show-progress" aria-label="'+completed+' 項完成，共 '+s.tasks.length+' 項"><b>'+completed+'</b> / '+s.tasks.length+'</span><button id="edit-show" class="icon-action" aria-label="'+(state.drafts[s.id]?'續編場次':'編輯場次')+'" title="'+(state.drafts[s.id]?'續編場次':'編輯場次')+'">'+(state.drafts[s.id]?'<span>續編</span>':pencil)+'</button></div><h2>'+esc(s.title)+'</h2><div class="context-row"><div class="meta"><span>開門 <b>'+esc(s.doors||'待定')+'</b></span><span>演出 <b>'+esc(s.start||'待定')+'</b></span><span>場務 <b>'+esc(s.lead||'待指派')+'</b></span></div><details class="show-note"><summary>交代</summary><div class="show-note-body"><p>'+esc(s.notes)+'</p></div></details></div></div><div class="progress-rule" aria-hidden="true"><span style="width:'+(s.tasks.length?completed/s.tasks.length*100:0)+'%"></span></div></header>'+
 '<section class="work-toolbar" aria-label="演出工作"><select id="task-filter" aria-label="流程篩選"><option value="pending"'+selectedFilter('pending')+'>未完成 '+pending.length+'</option><option value="critical"'+selectedFilter('critical')+'>上台前 '+critical.length+'</option><option value="all"'+selectedFilter('all')+'>全部 '+s.tasks.length+'</option></select><div class="actions">'+(state.undo&&state.undo.showId===s.id?'<button class="undo undo-action" id="undo" aria-label="'+esc(undoLabel)+'" title="'+esc(undoLabel)+'">'+undo+'<span>撤回</span></button>':'')+(redoTask?'<button class="undo-action redo-action" id="redo" aria-label="'+esc(redoLabel)+'" title="'+esc(redoLabel)+'">'+undo+'<span>重做</span></button>':'')+'<button id="new-task" class="primary icon-action" aria-label="新增工作" title="新增工作">'+plus+'</button></div></section>'+
 '<div class="cue-list">'+(visibleTasks.length?taskList(s,visibleTasks):'<p class="cleared">'+(filter==='critical'?'上台前的工作都已完成。':'這一場沒有未完成的工作。')+'</p>')+'</div><details class="history"><summary>工作記錄 · '+s.history.length+'</summary><ol>'+s.history.slice().reverse().map(h=>'<li>'+esc(new Date(h.at).toLocaleString('zh-TW'))+' · '+esc(h.text)+'</li>').join('')+'</ol></details>';
 $('#task-filter').onchange=e=>{view({filter:e.currentTarget.value});renderWork();focusSelector('#task-filter')};
 $('#back').onclick=()=>{view({selected:null});render();focusSelector('[data-show="'+s.id+'"]')};
 $('#edit-show').onclick=e=>openEditor('show',s.id,null,e.currentTarget);
 $('#new-task').onclick=e=>openEditor('task',s.id,null,e.currentTarget);
 $('#work').querySelectorAll('[data-edit-task]').forEach(b=>b.onclick=e=>openEditor('task',s.id,b.dataset.editTask,e.currentTarget));
 $('#work').querySelectorAll('[data-toggle]').forEach(b=>b.onchange=()=>{
  const next=structuredClone(state),show=next.shows.find(x=>x.id===s.id),task=show.tasks.find(x=>x.id===b.dataset.toggle),completed=b.checked;
  const remaining=visibleTasks.filter(t=>!t.done&&t.id!==task.id),current=visibleTasks.findIndex(t=>t.id===task.id);
  const following=visibleTasks.slice(current+1).find(t=>!t.done&&t.id!==task.id)||remaining.at(-1);
  next.undo={showId:s.id,taskId:task.id,from:task.done,to:completed};delete next.redo;task.done=completed;show.history.push({at:new Date().toISOString(),text:(task.done?'完成：':'恢復待辦：')+task.title});
  if(persist(next)){render();focusSelector(completed?(following?'[data-toggle="'+following.id+'"]':'#undo'):'[data-toggle="'+task.id+'"]')}else b.checked=!b.checked;
 });
 $('#undo')?.addEventListener('click',()=>recoverCompletion(false));
 $('#redo')?.addEventListener('click',()=>recoverCompletion(true));

}

function recoverCompletion(redo){
 const next=structuredClone(state),u=redo?next.redo:next.undo;if(!u)return;
 const show=next.shows.find(x=>x.id===u.showId),t=show?.tasks.find(x=>x.id===u.taskId);if(!t)return;
 if(redo){t.done=u.to;next.undo={...u};delete next.redo;}
 else{next.redo={...u,to:t.done};t.done=u.from;next.undo=null;}
 show.history.push({at:new Date().toISOString(),text:(redo?'重做：':'撤回：')+(t.done?'完成 ':'恢復待辦 ')+t.title});
 if(persist(next)){render();focusSelector(redo?'#undo':'#redo')}
}
document.addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||e.altKey||e.key.toLowerCase()!=='z'||e.isComposing||e.target.closest('input,textarea,select,[contenteditable=true],dialog[open]'))return;
 const redo=e.shiftKey;if(redo?state.redo:state.undo){e.preventDefault();recoverCompletion(redo);}
});

function field(name,label,value,type='text',full=false){return '<label class="'+(full?'full ':'')+(name==='title'?'title-field':'')+'">'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(name==='title'?'required':'')+'></label>'}
function openEditor(kind,showId,id,trigger){opener=trigger?.id?'#'+trigger.id:trigger?.dataset.editTask?'[data-edit-task="'+trigger.dataset.editTask+'"]':trigger?.dataset.show?'[data-show="'+trigger.dataset.show+'"]':'#new-show';const s=state.shows.find(x=>x.id===showId),base=kind==='show'?s:s?.tasks.find(x=>x.id===id);const key=kind==='show'?(showId||'newshow'):showId+':'+(id||'newtask');const saved=kind==='show'?{title:base?.title||'',date:base?.date||'',doors:base?.doors||'',start:base?.start||'',lead:base?.lead||'',notes:base?.notes||''}:{title:base?.title||'',time:base?.time||'',owner:base?.owner||'',team:base?.team||'舞台',critical:base?.critical||false,notes:base?.notes||''};editing={kind,showId,id,key,saved};const d=state.drafts[key]?.data||saved;$('#editor-title').textContent=kind==='show'?(base?'編輯場次':'新增場次'):(base?'編輯工作':'新增工作');const objectLabel=$('#editor-object');objectLabel.textContent=kind==='task'?s.title:(base?.title||'');$('#fields').innerHTML=field('title',kind==='show'?'場次名稱':'工作',d.title,'text',true)+(kind==='show'?field('date','演出日期',d.date,'date')+field('lead','場務負責人',d.lead)+field('doors','開門時間',d.doors,'time')+field('start','演出時間',d.start,'time'):field('time','完成時間',d.time,'time')+field('owner','負責人',d.owner)+'<label>工作組<select name="team"><option>舞台</option><option>影音</option><option>前台</option></select></label><label class="check-field"><input type="checkbox" name="critical">上台前必須完成</label>')+'<label class="full">完整交代<textarea name="notes"></textarea></label>';
$('#fields').prepend(objectLabel);if(kind==='task'){$('#fields [name=team]').value=d.team;$('#fields [name=critical]').checked=d.critical}$('#fields [name=notes]').value=d.notes;
msg($('#edit-status'),state.drafts[key]?'接續未儲存的修改':'');$('#editor').showModal();$('#fields [name=title]').focus()}
function formData(){const o=Object.fromEntries(new FormData($('#form')));if(editing.kind==='task')o.critical=$('#fields [name=critical]').checked;return o}
function storeDraft(){if(!editing)return;const data=formData(),next=structuredClone(state);if(sameFields(data,editing.saved))delete next.drafts[editing.key];else if(!next.drafts[editing.key]||!sameFields(data,next.drafts[editing.key].data))next.drafts[editing.key]={...editing,data};if(persist(next))msg($('#edit-status'),next.drafts[editing.key]?'草稿已保留 · 尚未儲存':'')}
function closeEditor(){storeDraft();$('#editor').close();editing=null;render();focusSelector(opener)}
$('#form').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||e.keyCode===229))e.preventDefault()});
$('#form').addEventListener('input',storeDraft);$('#form').addEventListener('submit',e=>{e.preventDefault();if(e.isComposing)return;const data=formData();if(!data.title.trim())return;const next=structuredClone(state);let show=next.shows.find(x=>x.id===editing.showId),id=editing.id||editing.showId;const changed=!sameFields(data,editing.saved);if(editing.kind==='show'){if(!show){show={id:uid(),...data,tasks:[],history:[]};next.shows.push(show)}else if(changed)Object.assign(show,data);id=show.id}else{let t=show.tasks.find(x=>x.id===editing.id);if(!t){t={id:uid(),...data,done:false};show.tasks.push(t)}else if(changed)Object.assign(t,data);id=t.id}
if(changed||!editing.showId||!editing.id&&editing.kind==='task')show.history.push({at:new Date().toISOString(),text:(editing.kind==='show'?'儲存場次：':'儲存工作：')+data.title});delete next.drafts[editing.key];next.view.selected=show.id;if(editing.kind==='task'){const t=show.tasks.find(t=>t.id===id);if((next.view.filter==='critical'&&(!t.critical||t.done))||(next.view.filter==='pending'&&t.done))next.view.filter='all';}if(persist(next)){$('#editor').close();const dest=editing.kind==='task'?'[data-edit-task="'+id+'"]':'#edit-show';editing=null;render();focusSelector(dest)}});
$('#close').onclick=closeEditor;$('#editor').addEventListener('cancel',e=>{e.preventDefault();closeEditor()});$('#discard').onclick=()=>{const next=structuredClone(state);delete next.drafts[editing.key];if(persist(next)){$('#editor').close();editing=null;render();focusSelector(opener)}};
$('#new-show').onclick=e=>openEditor('show',null,null,e.currentTarget);$('#search').oninput=()=>{view({query:$('#search').value});renderList()};
function clearImport(){imported=null;$('#confirm-import').hidden=true;$('#import').value=''}
function importWorkspace(data){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x),strings=(x,keys)=>object(x)&&keys.every(k=>typeof x[k]==='string');
 if(!object(data)||data.format!=='cuedesk-1'||!Array.isArray(data.shows)||!object(data.drafts)||
 !data.shows.every(s=>strings(s,['id','title','date','doors','start','lead','notes'])&&(!s.date||Number.isFinite(new Date(s.date+'T12:00').getTime()))&&Array.isArray(s.tasks)&&Array.isArray(s.history)&&s.tasks.every(t=>strings(t,['id','title','time','owner','team','notes'])&&typeof t.done==='boolean'&&typeof t.critical==='boolean')&&s.history.every(h=>strings(h,['at','text'])))||
 !Object.values(data.drafts).every(d=>object(d)&&object(d.data))||(data.view!==undefined&&!object(data.view)))throw Error('format');
 const view={...blank().view,selected:data.shows[0]?.id||null,...data.view};
 if(typeof view.query!=='string'||!['pending','critical','all'].includes(view.filter)||(view.selected!==null&&typeof view.selected!=='string'))throw Error('view');
 return {...data,view};
}
$('#data').onclick=()=>{clearImport();msg($('#import-status'),'');$('#data-dialog').showModal();$('#export').focus()};$('#data-close').onclick=()=>{$('#data-dialog').close();$('#data').focus()};$('#data-dialog').addEventListener('close',clearImport);
function download(name,data,type='application/json'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('#export').onclick=()=>{download('cue-desk-work.json',JSON.stringify(state,null,2));msg($('#import-status'),'已下載 '+state.shows.length+' 場演出與 '+Object.keys(state.drafts).length+' 份草稿。')};
$('#import').onchange=async()=>{imported=null;$('#confirm-import').hidden=true;const file=$('#import').files[0];if(!file)return;try{const data=importWorkspace(JSON.parse(await file.text()));if($('#import').files[0]!==file)return;imported=data;msg($('#import-status'),'這份資料有 '+data.shows.length+' 場演出、'+Object.keys(data.drafts).length+' 份草稿。匯入後接續這份工作。');$('#confirm-import').hidden=false}catch{if($('#import').files[0]===file)msg($('#import-status'),'請選擇 Cue Desk 匯出的場務資料。',true)}};
$('#confirm-import').onclick=()=>{if(imported&&persist(imported)){$('#confirm-import').hidden=true;$('#data-dialog').close();render();$('#work').focus()}};
render();navigator.serviceWorker?.register('./sw.js?release=r20261212-import');

$('#handoff').onclick=()=>{
 const lines=['# 場務交班單','產生時間：'+new Date().toLocaleString('zh-TW'),''];
 for(const s of state.shows){
  lines.push('## '+s.title,s.date+' · 開門 '+s.doors+' · 演出 '+s.start+' · 場務 '+s.lead,'',s.notes,'');
  for(const t of s.tasks.slice().sort((a,b)=>a.time.localeCompare(b.time))){
   lines.push('### '+(t.done?'[已完成] ':'[未完成] ')+t.time+' '+t.title,t.team+' · '+t.owner+(t.critical?' · 上台前必須完成':''),t.notes,'');
  }
  lines.push('### 工作記錄',...s.history.map(h=>h.at+' · '+h.text),'');
 }
 for(const d of Object.values(state.drafts)){
  const show=state.shows.find(s=>s.id===d.showId);
  const labels={title:d.kind==='show'?'場次':'工作',date:'日期',doors:'開門',start:'演出',lead:'場務',time:'完成時間',owner:'負責人',team:'工作組',critical:'上台前必須完成',notes:'完整交代'};
  lines.push('## 未儲存的修改'+(show?' · '+show.title:''),...Object.entries(d.data).map(([k,v])=>(labels[k]||k)+'：'+(typeof v==='boolean'?(v?'是':'否'):v)),'');
 }
 download('cue-desk-handoff.md',lines.join('\n'),'text/markdown;charset=utf-8');msg($('#import-status'),'已下載完整交班單，包含未完成工作與草稿。');
};
matchMedia('(max-width:650px)').addEventListener('change',()=>render());
