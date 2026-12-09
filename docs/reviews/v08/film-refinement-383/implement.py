from pathlib import Path
p=Path('.artifacts/film-refinement-383/after/final-source/app.js')
s=p.read_text()
def between(start,end,new):
 global s
 a=s.index(start);b=s.index(end,a);s=s[:a]+new+'\n'+s[b:]
s=s.replace("const stages=['收件','沖片','掃描','待交付','已交付'];","""const stages=['收件','沖片','掃描','待交付','已交付'];
function serviceStages(r){return ['收件',...(r.process==='僅掃描'?[]:['沖片']),...(r.scan==='不掃描'&&r.process!=='僅掃描'?[]:['掃描']),'待交付','已交付']}
function nextStage(r){return serviceStages(r).find(stage=>stages.indexOf(stage)>stages.indexOf(r.stage))||'已交付'}
function reversalOf(event){return state.history.findLast(h=>h.kind==='reversal'&&h.eventId===event.id)}
function eventReversed(event){const last=reversalOf(event);return last?last.action==='undo':Boolean(event.reversed)}
function historyHTML(h){const reversal=reversalOf(h),reversed=eventReversed(h),roll=current()?.rolls.find(r=>r.id===h.rollId);return '<li><span>'+esc(h.at.slice(0,16).replace('T',' '))+' · '+esc(h.label)+'</span>'+((reversed||reversal)&&h.kind!=='reversal'?'<span class="history-state">'+(reversed?'已復原':'已重做')+(roll?' · 目前'+esc(roll.stage):'')+'</span>':'')+(h.kind==='stage'&&!reversed?'<button data-act="reverse" data-event="'+h.id+'">撤回這次進度</button>':'')+'</li>'}
""")
s=s.replace("function render(){const previous=","function render(){const emptyWorkspace=!state.orders.length&&!intakeDrafts().length;const previous=")
s=s.replace("'<button class=\"primary new-intake\" data-act=\"new\">＋ 接件</button>","'<button class=\"primary new-intake\" data-act=\"new\">＋ 接件</button>") if False else s
s=s.replace("+'<button class=\"primary new-intake\" data-act=\"new\">＋ 接件</button></div></header><main class=\"workspace\" data-open=\"'","+(emptyWorkspace?'':'<button class=\"primary new-intake\" data-act=\"new\">＋ 接件</button>')+'</div></header><main class=\"workspace\" data-empty=\"'+emptyWorkspace+'\" data-open=\"'")
# The existing topbar string is contiguous after the icon rather than a separate button expression.
s=s.replace("+icon('more')+'</button><button class=\"primary new-intake\" data-act=\"new\">＋ 接件</button></div></header><main class=\"workspace\" data-open=\"'","+icon('more')+'</button>'+(emptyWorkspace?'':'<button class=\"primary new-intake\" data-act=\"new\">＋ 接件</button>')+'</div></header><main class=\"workspace\" data-empty=\"'+emptyWorkspace+'\" data-open=\"'")
old="""||'<div class="empty"><p>'+(state.view.query?'沒有符合的接件':'目前沒有接件')+'</p>'+(state.view.query?'<button data-act="clear-search">清除搜尋</button>':'<button data-act="new">接第一張工作單</button>')+'</div>'"""
new="""||(state.orders.length||intakeDrafts().length?'<div class="empty queue-empty"><p>'+(state.view.query?'沒有符合的接件':'目前沒有'+esc(state.view.filter)+'接件')+'</p>'+(state.view.query?'<button data-act="clear-search">清除搜尋</button>':'')+'</div>':'')"""
assert old in s;s=s.replace(old,new)
s=s.replace("(r.stage==='待交付'?'標記交付':'完成'+r.stage+' → '+stages[stages.indexOf(r.stage)+1])","(r.stage==='待交付'?'交付此卷':'完成'+r.stage+' → '+nextStage(r))")
old="""+'<section class="handoff"><span class="label">'+o.rolls.reduce((n,r)=>n+r.fileIds.length,0)+' 個原始檔 · 依底片分卷</span><button class="primary" data-act="deliver">下載交付包</button><button data-act="notice">複製完成通知</button></section>'"""
# Remove only the duplicated distribution section inside the existing docket.
old="""+'</section><section class="handoff"><span class="label">'+o.rolls.reduce((n,r)=>n+r.fileIds.length,0)+' 個原始檔 · 依底片分卷</span><button class="primary" data-act="deliver">下載交付包</button><button data-act="notice">複製完成通知</button></section>'"""
assert old in s;s=s.replace(old,"+'</section>'")
old=""".map(h=>'<li>'+esc(h.at.slice(0,16).replace('T',' '))+' · '+esc(h.label)+(h.kind==='stage'&&!h.reversed?'<button data-act="reverse" data-event="'+h.id+'">撤回這次進度</button>':'')+'</li>')"""
assert old in s;s=s.replace(old,".map(historyHTML)")
old="""'<div class="empty"><h2>每一卷，都有交代。</h2><p>接下底片，安排沖掃，交還完整作品。</p><button class="primary" data-act="new">＋ 接件</button></div>'"""
new="""(!state.orders.length&&!intakeDrafts().length?'<div class="empty first-intake"><div class="empty-frame" aria-hidden="true">01</div><h2>每一卷，都有交代。</h2><button class="primary" data-act="new">＋ 接件</button></div>':'<div class="empty choose-order"><h2>選一張工作單</h2></div>')"""
assert old in s;s=s.replace(old,new)
between("function handoff(){","function refreshDataActions()",r"""function handoff(focusRoll){const o=current();openDialog('交付 '+esc(o.number),'<div class="form-scroll handoff-dialog"><div class="handoff-summary"><h3>'+esc(o.customer)+'</h3><span class="pill">'+balanceLabel(o)+'</span></div><p class="due">'+esc(dateLabel(o.due))+'</p><p class="long">'+esc(o.collection)+'</p><div class="delivery-rolls">'+o.rolls.map((r,i)=>'<div><span class="mono">'+String(i+1).padStart(2,'0')+'</span><strong>'+esc(r.stock)+'</strong><span>'+esc(r.stage)+' · '+r.fileIds.length+' 個原始檔</span>'+(r.stage==='待交付'?'<button class="primary" data-act="handoff-complete" data-roll="'+r.id+'">已交付客人</button>':r.stage==='已交付'?'<span class="delivery-complete">✓ 已交付</span>':'')+'</div>').join('')+'</div>'+(o.note?'<details class="order-note"><summary>客人交代</summary><p class="long">'+esc(o.note)+'</p></details>':'')+'<div id="form-status" class="inline-status" role="status"></div></div>','<footer class="form-footer"><button data-act="notice">複製完成通知</button><button data-act="deliver">下載交付包</button></footer>');if(focusRoll)focus('[data-act=handoff-complete][data-roll="'+focusRoll+'"]')}""")
between("function confirmDelivery(rollId){","function focus(", "")
between("async function advance(rollId){","async function reverseEvent(",r"""async function advance(rollId){let next=clone(state),o=next.orders.find(o=>o.id===current().id),r=o.rolls.find(r=>r.id===rollId),before=r.stage;r.stage=nextStage(r);if(before===r.stage)return;addEvent(next,{kind:'stage',orderId:o.id,rollId,before,after:r.stage,label:r.stock+'：'+before+' → '+r.stage});await commit(next,'進度已更新',o.id);focus('#step-'+rollId)}""")
between("async function reverseEvent(id,redo=false){","async function dataUrl(",r"""async function reverseEvent(id,redo=false){
 let next=clone(state),e=next.history.find(h=>h.id===id);if(!e)return;
 let o=next.orders.find(x=>x.id===e.orderId),actualBefore,actualAfter;
 if(e.kind==='stage'){
  let r=o?.rolls.find(r=>r.id===e.rollId);
  if(r){actualBefore=r.stage;const requested=redo?e.after:e.before;r.stage=serviceStages(r).includes(requested)?requested:nextStage({...r,stage:e.before});actualAfter=r.stage}
 }else if(e.kind==='order'){
  let value=redo?e.after:e.before;next.orders=next.orders.filter(x=>x.id!==e.orderId);if(value)next.orders.push(clone(value))
 }else if(e.kind==='payment'){
  if(o)o.payments=redo?[...o.payments.filter(p=>p.id!==e.payment.id),e.payment]:o.payments.filter(p=>p.id!==e.payment.id)
 }else if(e.kind==='files'){
  let r=o?.rolls.find(r=>r.id===e.rollId);if(r)r.fileIds=redo?[...new Set([...r.fileIds,...e.fileIds])]:r.fileIds.filter(x=>!e.fileIds.includes(x))
 }
 const correction=redo&&e.kind==='stage'&&actualAfter!==e.after?'；依'+o.rolls.find(r=>r.id===e.rollId).process+'服務改為 '+actualAfter:'';
 next.history.push({id:uuid(),at:now(),kind:'reversal',action:redo?'redo':'undo',eventId:e.id,orderId:e.orderId,...(e.rollId?{rollId:e.rollId}:{}),...(actualBefore?{before:actualBefore,after:actualAfter}:{}),label:(redo?'重做：':'復原：')+e.label+correction});
 next.undo=next.undo.filter(x=>x!==id);next.redo=next.redo.filter(x=>x!==id);(redo?next.undo:next.redo).push(id);
 if(!next.orders.some(o=>o.id===next.view.selected))next.view.selected=next.orders[0]?.id||null;
 await commit(next,redo?'已重做':'已復原',next.view.selected)
}""")
between("async function nativeExport(){","async function nativeImport(",r"""async function nativeExport(){
 let handle;
 if(typeof window.showSaveFilePicker==='function'){
  try{handle=await window.showSaveFilePicker({suggestedName:'silver-room-workspace.json',types:[{description:'銀鹽完整工作室',accept:{'application/json':['.json']}}]})}
  catch(e){if(e.name==='AbortError'){status('匯出已取消');return}throw e}
 }
 clearTimeout(draftTimer);if(edits)syncDraft();
 let pendingExport=false;try{await persist()}catch{pendingExport=true}
 status('正在整理完整工作室…');
 const out={format:'silver-room-workspace',version:1,state:clone(state),files:await Promise.all([...new Set([...fileOrder,...files.keys()])].map(id=>files.get(id)).filter(Boolean).map(async({blob,...f})=>({...f,data:await dataUrl(blob)})))};
 const blob=new Blob([JSON.stringify(out,null,2)],{type:'application/json'});
 if(handle){const writable=await handle.createWritable();await writable.write(blob);await writable.close()}
 else download(blob,'silver-room-workspace.json');
 status(pendingExport?'已匯出保留的工作與草稿':'已匯出 '+out.state.orders.length+' 張工作單')
}""")
s=s.replace("if(a==='handoff'){handoff();return}","if(a==='handoff'){handoff(b.dataset.roll);return}")
s=s.replace("if(current().rolls.find(r=>r.id===b.dataset.roll).stage==='待交付')confirmDelivery(b.dataset.roll);","if(current().rolls.find(r=>r.id===b.dataset.roll).stage==='待交付')handoff(b.dataset.roll);")
s=s.replace("if(a==='confirm-delivered'){await advance(b.dataset.roll);closeDialog()}","if(a==='handoff-complete'){await advance(b.dataset.roll);handoff();status('這卷已交付客人')}")
assert 'confirmDelivery' not in s
assert "data-empty=" in s
p.write_text(s)
css=Path('.artifacts/film-refinement-383/after/final-source/style.css')
css.write_text(css.read_text()+r"""
/* Film 383: one intake focus, readable queue, quiet work surfaces. */
.workspace[data-empty=true]{display:block}
.workspace[data-empty=true] .queue{display:none}
.workspace[data-empty=true] .sheet{display:grid;place-items:center;height:100%;min-height:calc(100dvh - 64px)}
.first-intake{padding:40px 18px}
.first-intake h2{font-size:2.25rem;line-height:1.45;margin:22px 0 28px}
.empty-frame{width:76px;min-height:110px;display:grid;place-items:center;margin:auto;background:var(--green);color:var(--gold);border-top:8px dotted var(--paper);border-bottom:8px dotted var(--paper);font:2.3rem/1 Georgia,serif}
.first-intake button{min-width:128px}
.choose-order h2{font-size:1.5rem;color:var(--muted);font-weight:500}
.queue-empty{padding:28px 8px;text-align:left}
.row-name{font-weight:600}
.history li{padding:11px 0;border-bottom:1px solid var(--line);line-height:1.65}
.history-state{display:block;width:max-content;max-width:100%;font-size:.8rem;color:#795a1d;background:#f4ead0;border-radius:3px;padding:2px 7px;margin:4px 0}
.delivery-rolls>div{grid-template-columns:28px minmax(0,1fr) auto}
.delivery-rolls>div>span:nth-child(3){grid-column:2;font-size:.8rem;color:var(--muted)}
.delivery-rolls button,.delivery-complete{grid-column:3;grid-row:1/3;align-self:center}
.delivery-complete{font-size:.85rem;color:var(--green)}
@media(min-width:761px){
 body:not(.contact-layout) .workspace{grid-template-columns:296px minmax(0,1fr)}
 body:not(.contact-layout) .workspace[data-empty=true]{display:block}
 body:not(.contact-layout) .queue{padding:22px 16px 0}
 body:not(.contact-layout) .order-row{padding:14px 10px}
 body:not(.contact-layout) .row-facts{font-weight:450}
 body:not(.contact-layout) .row-name{font-size:1.05rem;line-height:1.55;margin:6px 0}
 body:not(.contact-layout) .sheet-head h2{font-size:2.4rem}
 body:not(.contact-layout) .sheet{padding-left:30px;padding-right:30px}
 body:not(.contact-layout) .work-grid{grid-template-columns:minmax(0,1fr) 238px;gap:30px}
 body:not(.contact-layout) .docket{background:transparent;border-top:0;border-left:1px solid #d4d9cc;padding:4px 0 10px 22px}
 body:not(.contact-layout) .history{margin-top:20px;border-top:1px solid var(--line)}
 body:not(.contact-layout) .roll-work{display:block;border-top:1px solid var(--line)}
 body:not(.contact-layout) .roll{display:grid;grid-template-columns:34px minmax(0,1fr);gap:14px;background:transparent;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:22px 0}
 body:not(.contact-layout) .roll-number{float:none;margin:0;min-width:0;width:auto;min-height:58px;font-size:1.35rem}
 body:not(.contact-layout) .roll-head{min-height:0}
 body:not(.contact-layout) .roll-title{font:600 1.2rem/1.5 LabSerif,Georgia,serif}
 body:not(.contact-layout) .roll-content{display:grid;grid-template-columns:minmax(0,1fr) minmax(180px,.8fr);gap:24px}
 body:not(.contact-layout) .originals{margin-top:0}
 body:not(.contact-layout) .roll-content>.long{font-size:1rem}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .roll{padding:22px 0}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .roll-content{grid-template-columns:minmax(0,1fr) minmax(180px,.8fr);gap:24px}
}
@media(min-width:761px) and (max-width:1199px){
 body:not(.contact-layout) .workspace{grid-template-columns:272px minmax(0,1fr)}
 body:not(.contact-layout) .work-grid{grid-template-columns:minmax(0,1fr)}
 body:not(.contact-layout) .docket{border:0;border-top:1px solid var(--line);padding:18px 0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px}
 body:not(.contact-layout) .roll-content,body:not(.contact-layout) .roll-work:has(>.roll:only-child) .roll-content{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:760px){
 .workspace[data-empty=true] .sheet{display:grid}
 .first-intake h2{font-size:1.65rem}
 .docket{background:transparent;border-top:1px solid var(--line);padding:18px 0}
 .delivery-rolls>div{grid-template-columns:24px minmax(0,1fr)}
 .delivery-rolls button,.delivery-complete{grid-column:2;grid-row:auto;justify-self:start}
 .history-state{width:auto;display:inline-block}
}
""")
sw=Path('.artifacts/film-refinement-383/after/final-source/sw.js')
old=sw.read_text();print('BEFORE_SW',old)
old=old.replace('351','383').replace('317','383').replace('340','383')
if old==sw.read_text():
 import re
 old=re.sub(r"(const\s+\w+\s*=\s*)('[^']+')",lambda m:m.group(1)+"'silver-room-film-383'",old,count=1)
sw.write_text(old)
print('AFTER_FILES_WRITTEN',p.stat().st_size,css.stat().st_size)
