from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/shoe-refinement-281'
p=D/'source/app.js';s=p.read_text()
def replace(old,new):
 global s
 assert s.count(old)==1,old[:100]
 s=s.replace(old,new,1)
replace("function stageAction(r){return {repair:['標記修好了','ready'],ready:['記錄已通知','notified'],notified:['記錄已取件','collected']}[r.stage];}","""function stageAction(r){return {repair:['標記修好了','ready'],ready:['記錄已通知','notified'],notified:['記錄已取件','collected']}[r.stage];}
function stageEventIndex(record){const i=record.history.findLastIndex(h=>h.type==='stage');return i>=0&&record.history[i].to===record.stage?i:-1;}
function pickupPriority(record){const time=new Date(record.pickup).getTime(),now=Date.now();if(record.stage==='collected'||!Number.isFinite(time))return '';return time<now?'overdue':time-now<=86400000?'soon':'';}
function pickupLabel(record){const priority=pickupPriority(record);return (priority==='overdue'?'已逾約定 · ':priority==='soon'?'24小時內 · ':'')+dt(record.pickup);}
function restoreEditorFocus(){let target=opener?.isConnected?opener:null;const action=opener?.dataset.action;if(!target&&action)target=document.querySelector('[data-action="'+CSS.escape(action)+'"]');if(!target&&['edit','resume','pickup'].includes(action))target=document.querySelector('[data-action="edit"],[data-action="resume"]');if(!target&&['new','resume-new'].includes(action))target=$('#new-button');(target||$('.work-ticket')||$('#new-button')).focus({preventScroll:true});}
""")
replace("'<span class=\"row-meta\"><span>'+esc(dt(r.pickup))+'</span><span>'+money(r.quote)+'</span></span>'","'<span class=\"row-meta\"><span class=\"due '+pickupPriority(r)+'\">'+esc(pickupLabel(r))+'</span><span>'+money(r.quote)+'</span></span>'") if "'<span class=\"row-meta\"><span>'+esc(dt(r.pickup))+'</span><span>'+money(r.quote)+'</span></span>'" in s else None
# The existing list is a single template string; change only its original date span.
old='<span class="row-meta"><span>\'+esc(dt(r.pickup))+\'</span><span>'
if old in s:s=s.replace(old,'<span class="row-meta"><span class="due \'+pickupPriority(r)+\'">\'+esc(pickupLabel(r))+\'</span><span>',1)
start=s.index('function renderDetail(){');end=s.index('\nfunction render(){',start)
s=s[:start]+"""function renderDetail(){
 const r=workspace.records.find(x=>x.id===view.selected&&filtered().some(y=>y.id===x.id));
 document.body.classList.toggle('has-selection',!!r);
 if(!r){$('#detail').innerHTML='<div class="empty"><span class="empty-mark" aria-hidden="true">履</span><h2>維修單</h2><p>'+(workspace.records.length?'選取左側維修單，查看鞋況與下一步。':'接件後，照片、約定時間與維修工作會放在這裡。')+'</p></div>';return;}
 const action=stageAction(r),first=r.photos[0],hasPending=!!pending(r.id),undoIndex=stageEventIndex(r);
 const undo=undoIndex>=0?'<button class="quiet stage-undo" data-action="undo-stage" aria-label="撤回「'+labels[r.stage]+'」" title="撤回「'+labels[r.stage]+'」"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 10h9a6 6 0 0 1 0 12M4 10l5-5M4 10l5 5" transform="translate(0 -3)"/></svg></button>':'';
 $('#detail').innerHTML='<article class="work-ticket" tabindex="-1" aria-labelledby="shoe-title">'+
 '<div class="ticket-header"><div><button class="quiet back-button" data-action="back">← 清單</button><span class="ticket-no">#'+String(r.number).padStart(3,'0')+'</span><span class="row-stage '+r.stage+'">'+labels[r.stage]+'</span></div><div class="ticket-tools"><button class="quiet '+(hasPending?'has-pending':'')+'" data-action="'+(hasPending?'resume':'edit')+'"'+(hasPending?' aria-label="繼續編輯未儲存的修改"':'')+'>'+(hasPending?'<span aria-hidden="true">●</span> 繼續編輯':'編輯')+'</button></div></div>'+
 '<div class="title-group"><div><h1 id="shoe-title">'+esc(r.shoe)+'</h1><div class="customer-line"><p class="customer">'+esc(r.customer)+'</p><a class="phone" href="tel:'+esc(r.phone)+'">'+esc(r.phone)+'</a></div></div>'+(first?'<button class="lead-photo" data-photo="0" aria-label="開啟原始照片 '+esc(first.name)+'"><img src="'+esc(first.data)+'" alt="'+esc(r.shoe)+'"></button>':'<div class="photo-empty">尚無照片</div>')+'</div>'+
 '<div class="facts"><div class="fact"><small>約定取件</small><div class="fact-value"><strong class="due '+pickupPriority(r)+'">'+esc(pickupLabel(r))+'</strong><button data-action="pickup">改時間</button></div></div><div class="fact"><small>報價</small><strong>'+money(r.quote)+'</strong></div></div>'+
 '<div class="working-copy"><section class="content-block"><h2>維修工作</h2><p class="longtext">'+esc(r.repair)+'</p></section>'+
 (r.notes?'<section class="content-block customer-commitments"><h2>客人交代</h2><p class="longtext">'+esc(r.notes)+'</p></section>':'')+
 (r.stage==='ready'?'<section class="notification-block" aria-label="取件通知"><div class="notification-head"><h2>取件通知</h2><button data-action="copy-message">複製通知</button></div><p class="msg-preview">'+esc(notificationText(r))+'</p><p id="copy-status" role="status"></p></section>':'')+
 '<div id="record-error" role="status"></div><div class="stage-actions">'+(action?'<button class="primary" data-next="'+action[1]+'">'+action[0]+'</button>':'<strong>已交還客人 · '+stamp(r.collectedAt)+'</strong>')+undo+'<span class="stage-note">'+({repair:'',ready:'修妥 '+stamp(r.finishedAt),notified:'通知 '+stamp(r.notifiedAt),collected:''}[r.stage])+'</span></div></div>'+
 '<section class="content-block original-photos"><h2>原始照片 · '+r.photos.length+'</h2><div class="photos">'+r.photos.map((p,i)=>'<button data-photo="'+i+'" aria-label="開啟原始照片 '+esc(p.name)+'"><img src="'+esc(p.data)+'" alt="'+esc(p.name)+'"></button>').join('')+'</div></section>'+
 '<div class="history-controls"><h2>進度記錄</h2></div><ul class="events">'+r.history.slice().reverse().map(h=>'<li><time>'+stamp(h.at)+'</time><strong>'+esc(h.text)+'</strong></li>').join('')+'</ul></article>';
}"""+s[end:]
replace("function closeEditor(){if(busy)return;$('#editor').close();render();if(opener?.isConnected)opener.focus();else $('.work-ticket')?.focus({preventScroll:true});}","function closeEditor(){if(busy)return;$('#editor').close();render();restoreEditorFocus();}")
replace("$('#save-button').textContent=editorMode==='pickup'?'儲存時間':'儲存維修單';","$('#save-button').textContent='儲存';$('#save-button').setAttribute('aria-label',editorMode==='pickup'?'儲存時間':'儲存維修單');")
replace("if(record){const previous=record.pickup;Object.assign(record,snapshot,{updatedAt:now});record.history.push({at:now,type:'edit',text:previous!==snapshot.pickup?'取件改為 '+dt(snapshot.pickup):'更新維修內容'});savedId=record.id;}","if(record){if(JSON.stringify(fieldsOf(record))!==JSON.stringify(snapshot)){const previous=record.pickup;Object.assign(record,snapshot,{updatedAt:now});record.history.push({at:now,type:'edit',text:previous!==snapshot.pickup?'取件改為 '+dt(snapshot.pickup):'更新維修內容'});}savedId=record.id;}")
replace("$('#editor').close();render();$('.work-ticket')?.focus({preventScroll:true});toast('已儲存維修單');","$('#editor').close();render();restoreEditorFocus();toast('已儲存維修單');")
replace("delete memoryDrafts[editorId];$('#editor').close();render();$('.work-ticket')?.focus({preventScroll:true});","delete memoryDrafts[editorId];$('#editor').close();render();restoreEditorFocus();")
replace("const r=next.records.find(x=>x.id===next.view.selected),h=r.history.at(-1);if(h?.type==='stage'){r.stage=h.from;if(h.previousValue===null)delete r[h.field];else r[h.field]=h.previousValue;r.history.pop();next.view.filter=r.stage;}","const r=next.records.find(x=>x.id===next.view.selected),i=stageEventIndex(r),h=r.history[i];if(i>=0){r.stage=h.from;if(h.previousValue===null)delete r[h.field];else r[h.field]=h.previousValue;r.history.splice(i,1);r.updatedAt=new Date().toISOString();next.view.filter=r.stage;}")
replace("$('#data-status').textContent='已下載 '+workspace.records.length+' 張維修單、'","$('#data-status').textContent='已開始下載 '+workspace.records.length+' 張維修單、'")
p.write_text(s)
p=D/'source/index.html';s=p.read_text();old='id="editor-close" aria-label="保留草稿並關閉">關閉</button>';new='id="editor-close" aria-label="保留草稿並關閉"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>';assert s.count(old)==1;s=s.replace(old,new);p.write_text(s)
p=D/'source/styles.css';s=p.read_text();s+='''

/* The complete work and customer commitments precede the progress action. */
.work-ticket{max-width:58rem;padding:20px 28px}
.ticket-header{margin-bottom:12px}
.ticket-tools .has-pending{color:#80511c}
.ticket-tools .has-pending span{font-size:.55em}
.title-group{grid-template-columns:minmax(0,1fr) 112px;gap:20px;align-items:center}
.title-group h1{font-size:clamp(1.35rem,2vw,1.8rem);line-height:1.4}
.customer-line{display:flex;align-items:baseline;gap:8px 16px;flex-wrap:wrap;margin-top:8px}
.customer{font-size:1.4rem;margin:0}
.phone{min-height:44px;display:inline-flex;align-items:center}
.lead-photo,.photo-empty{width:112px;aspect-ratio:4/3}
.facts{margin:16px 0 0;padding:12px 0;gap:12px 32px}
.fact-value{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.fact strong{font-size:1.125rem}
.fact button{min-height:44px;margin:0}
.working-copy{max-width:64ch}
.content-block{margin-top:20px}
.content-block h2{font-size:.875rem;letter-spacing:0}
.longtext{line-height:1.75}
.customer-commitments{padding-left:16px;border-left:3px solid #b5bda7}
.stage-actions{margin:18px 0 0;gap:8px 12px}
.stage-actions .primary{flex:0 1 auto}
.stage-actions .stage-note{flex:1 1 auto}
.stage-actions .stage-note:empty{display:none}
.stage-undo{min-width:44px;min-height:44px;padding:8px}
.notification-block{margin:20px 0 0;padding:14px 0}
.original-photos{padding-top:20px;border-top:1px solid var(--line);margin-top:24px}
.history-controls{padding-top:16px;margin-top:20px}
.due.overdue{color:#9f3026;font-weight:700}
.due.soon{color:#80511c;font-weight:700}
.row-meta .due{white-space:normal}
.filters button,.notification-head button,.photo-edit button,.history-controls button{min-height:44px}
#editor .dialog-head{padding:12px 16px;align-items:flex-start}
#editor .dialog-head>div{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}
#editor-title{font-size:1.05rem;line-height:1.5;order:0}
#editor-number{order:1;letter-spacing:0;line-height:1.7}
#editor-close{flex:0 0 44px;width:44px;height:44px;padding:8px}
#editor-fields input,#editor-fields textarea{font-size:1rem}
#editor-fields .customer-input{font-size:1.125rem}
#editor .dialog-foot{padding:10px 16px;gap:8px}
#editor .dialog-foot>div{gap:8px;flex-wrap:nowrap}
#editor .dialog-foot button{white-space:normal;min-width:0}
#edit-status:empty{display:none}
@media(max-width:760px){
 .work-ticket{padding:12px 16px}
 .ticket-header{margin-bottom:8px;flex-wrap:nowrap;align-items:center}
 .ticket-header>div{gap:6px}
 .ticket-header .ticket-tools{flex-shrink:0}
 .back-button,.ticket-tools button{min-height:44px}
 .title-group{grid-template-columns:minmax(0,1fr) 72px;gap:12px}
 .title-group h1{font-size:1.25rem}
 .lead-photo,.photo-empty{width:72px;aspect-ratio:1}
 .customer-line{gap:0 12px;margin-top:4px}
 .customer{font-size:1.125rem}
 .phone{font-size:.875rem}
 .facts{margin-top:10px;padding:10px 0;gap:10px 20px}
 .fact strong{font-size:1rem}
 .fact small{font-size:.8rem}
 .content-block{margin-top:16px}
 .stage-actions .primary{flex:1 1 auto}
 .stage-actions .stage-note{font-size:.85rem}
 .customer-commitments{padding-left:12px}
 #editor .dialog-foot>div{justify-content:space-between}
 #editor .dialog-foot>div .primary{flex:1}
 .detail .empty{display:none}
}
@media(max-width:360px){
 .work-ticket{padding-inline:12px}
 .title-group{grid-template-columns:minmax(0,1fr) 64px}
 .lead-photo,.photo-empty{width:64px}
 .facts{gap:10px 16px}
 .ticket-header .ticket-no{font-size:.75rem}
 .ticket-tools button{padding-inline:.35rem}
 .ticket-tools .has-pending{font-size:.875rem}
}
'''
p.write_text(s)
p=D/'source/sw.js';s=p.read_text();s=s.replace("shoebench-", "shoebench-281-",1);s=s.replace('cache.addAll(ASSETS)','cache.addAll(ASSETS.map(url=>new Request(url,{cache:"reload"})))').replace('cache.addAll(FILES)','cache.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))');p.write_text(s)
print('Shoe281 source changes written')
