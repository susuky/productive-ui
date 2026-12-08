function renderWork(){
 const s=selected();
 if(!s){
  $('#work').innerHTML=state.shows.length?'':'<section class="empty-stage"><h2>'+esc(state.drafts.newshow?.data?.title||'下一場演出')+'</h2><button class="primary" id="empty-create">'+(state.drafts.newshow?'繼續未完成場次':'＋ 建立場次')+'</button></section>';
  $('#empty-create')?.addEventListener('click',e=>openEditor('show',null,null,e.currentTarget));return;
 }
 const pending=s.tasks.filter(t=>!t.done),critical=pending.filter(t=>t.critical),filter=state.view.filter||'pending';
 const visibleTasks=(filter==='pending'?pending:filter==='critical'?critical:s.tasks).slice().sort((a,b)=>(filter==='all'?Number(a.done)-Number(b.done):0)||a.time.localeCompare(b.time));
 const pencil='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l5-1L20 8a2 2 0 0 0-5-5L4 14z"/></svg>';
 const plus='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
 const undo='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4-5 5 5 5M4 9h10a6 6 0 0 1 0 12h-4"/></svg>';
 const selectedFilter=value=>filter===value?' selected':'';
 $('#work').innerHTML=
 '<header class="show-top"><div class="show-heading"><div class="show-kicker"><button class="mobile-back" id="back">← 場次</button><time class="eyebrow" datetime="'+esc(s.date)+'" title="'+esc(date(s.date))+'">'+esc((s.date||'日期待定').slice(s.date?5:0).replace('-',' / '))+'</time><button id="edit-show" class="icon-action" aria-label="'+(state.drafts[s.id]?'繼續修改場次':'編輯場次')+'" title="'+(state.drafts[s.id]?'繼續修改場次':'編輯場次')+'">'+pencil+(state.drafts[s.id]?'<span class="draft-dot" aria-hidden="true"></span>':'')+'</button></div><h2>'+esc(s.title)+'</h2><div class="context-row"><div class="meta"><span>開門 <b>'+esc(s.doors||'待定')+'</b></span><span>演出 <b>'+esc(s.start||'待定')+'</b></span></div><details class="show-note"><summary>交代</summary><div class="show-note-body"><p class="detail-meta">'+esc(date(s.date))+' · 場務 '+esc(s.lead)+'</p><p>'+esc(s.notes)+'</p></div></details></div></div><div class="date-block" aria-hidden="true">'+esc((s.date||'').slice(5).replace('-',' / '))+'<small>SHOW DAY</small></div></header>'+
 '<section class="work-toolbar" aria-label="演出工作"><select id="task-filter" aria-label="流程篩選"><option value="pending"'+selectedFilter('pending')+'>未完成 '+pending.length+'</option><option value="critical"'+selectedFilter('critical')+'>上台前 '+critical.length+'</option><option value="all"'+selectedFilter('all')+'>全部 '+s.tasks.length+'</option></select><div class="actions">'+(state.undo&&state.undo.showId===s.id?'<button class="undo icon-action" id="undo" aria-label="撤回上一個完成" title="撤回上一個完成">'+undo+'</button>':'')+'<button id="new-task" class="primary icon-action" aria-label="新增工作" title="新增工作">'+plus+'</button></div></section>'+
 '<div class="cue-list">'+(visibleTasks.length?visibleTasks.map(t=>taskRow(s,t)).join(''):'<p class="cleared">'+(filter==='critical'?'上台前的工作都已完成。':'這一場沒有未完成的工作。')+'</p>')+'</div><details class="history"><summary>工作記錄 · '+s.history.length+'</summary><ol>'+s.history.slice().reverse().map(h=>'<li>'+esc(new Date(h.at).toLocaleString('zh-TW'))+' · '+esc(h.text)+'</li>').join('')+'</ol></details>';
 $('#task-filter').onchange=e=>{view({filter:e.currentTarget.value});renderWork();focusSelector('#task-filter')};
 $('#back').onclick=()=>{view({selected:null});render();focusSelector('[data-show="'+s.id+'"]')};
 $('#edit-show').onclick=e=>openEditor('show',s.id,null,e.currentTarget);
 $('#new-task').onclick=e=>openEditor('task',s.id,null,e.currentTarget);
 $('#work').querySelectorAll('[data-edit-task]').forEach(b=>b.onclick=e=>openEditor('task',s.id,b.dataset.editTask,e.currentTarget));
 $('#work').querySelectorAll('[data-toggle]').forEach(b=>b.onchange=()=>{
  const next=structuredClone(state),show=next.shows.find(x=>x.id===s.id),task=show.tasks.find(x=>x.id===b.dataset.toggle),completed=b.checked;
  const remaining=visibleTasks.filter(t=>!t.done&&t.id!==task.id),current=visibleTasks.findIndex(t=>t.id===task.id);
  const following=visibleTasks.slice(current+1).find(t=>!t.done&&t.id!==task.id)||remaining.at(-1);
  next.undo={showId:s.id,taskId:task.id,from:task.done};task.done=completed;show.history.push({at:new Date().toISOString(),text:(task.done?'完成：':'恢復待辦：')+task.title});
  if(persist(next)){render();focusSelector(completed?(following?'[data-toggle="'+following.id+'"]':'#undo'):'[data-toggle="'+task.id+'"]')}else b.checked=!b.checked;
 });
 $('#undo')?.addEventListener('click',()=>{
  const next=structuredClone(state),u=next.undo,show=next.shows.find(x=>x.id===u.showId),t=show.tasks.find(x=>x.id===u.taskId);t.done=u.from;
  show.history.push({at:new Date().toISOString(),text:'撤回完成：'+t.title});next.undo=null;
  if(persist(next)){render();focusSelector(document.querySelector('[data-toggle="'+t.id+'"]')?'[data-toggle="'+t.id+'"]':'#task-filter')}
 });
}
