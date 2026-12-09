from pathlib import Path
import re, json
D=Path('docs/reviews/v08/cue-shoe-refinement-346')
def replace(s,a,b):
 if s.count(a)!=1: raise ValueError('Expected one source occurrence: '+a[:100])
 return s.replace(a,b,1)
p=D/'cue/source/app.js'; s=p.read_text()
s=replace(s,"const draft=!!state.drafts[s.id+':'+t.id],label=(draft?'繼續修改：':'編輯：')+t.title;","const draft=!!state.drafts[s.id+':'+t.id],label=(draft?'續編：':'編輯：')+t.title;")
s=replace(s,'class="edit-task icon-action" data-edit-task=', 'class="edit-task icon-action '+ "'+(draft?'has-draft':'')+'" +'" data-edit-task=')
s=replace(s,"'+pencil+(draft?'<span class=\"draft-dot\" aria-hidden=\"true\"></span>':'')+'","'+(draft?'<span>續編</span>':pencil)+'")
s=replace(s,"'+pencil+(state.drafts[s.id]?'<span class=\"draft-dot\" aria-hidden=\"true\"></span>':'')+'","'+(state.drafts[s.id]?'<span>續編</span>':pencil)+'")
s=s.replace("state.drafts[s.id]?'繼續修改場次':'編輯場次'","state.drafts[s.id]?'續編場次':'編輯場次'")
s=replace(s,"const completed=s.tasks.length-pending.length;","const redoTask=state.redo?.showId===s.id?s.tasks.find(t=>t.id===state.redo.taskId):null;\n const redoLabel=redoTask?'重做：'+(state.redo.to?'完成 ':'恢復待辦 ')+redoTask.title:'';\n const completed=s.tasks.length-pending.length;")
s=replace(s,"+'<button id=\"new-task\" class=\"primary icon-action\"", "+(redoTask?'<button class=\"undo-action redo-action\" id=\"redo\" aria-label=\"'+esc(redoLabel)+'\" title=\"'+esc(redoLabel)+'\">'+undo+'<span>重做</span></button>':'')+'<button id=\"new-task\" class=\"primary icon-action\"")
s=replace(s,"next.undo={showId:s.id,taskId:task.id,from:task.done};task.done=completed;","next.undo={showId:s.id,taskId:task.id,from:task.done,to:completed};delete next.redo;task.done=completed;")
start=s.index(" $('#undo')?.addEventListener('click',()=>{")
end=s.index("\n}\n\nfunction field",start)
s=s[:start]+""" $('#undo')?.addEventListener('click',()=>recoverCompletion(false));
 $('#redo')?.addEventListener('click',()=>recoverCompletion(true));
"""+s[end:]
at=s.index("\nfunction field")
s=s[:at]+"""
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
""" + s[at:]
s=s.replace("sw.js?release=r310","sw.js?release=r346")
p.write_text(s)
cue_css="""
/* 346: a call-sheet opening and explicit recovery in the existing work controls. */
.empty-workspace main{padding:clamp(20px,4vw,56px)}
.empty-stage{min-height:0;max-width:1100px;display:grid;grid-template-columns:120px minmax(0,1fr);align-items:center;padding:0;border:1px solid #46614a;border-bottom:6px solid #dbea80;position:relative}
.empty-stage::before{content:"↗";display:grid;place-items:center;align-self:stretch;background:#dbea80;color:#203e32;font-size:88px;line-height:1;border-right:1px solid #46614a}
.empty-stage-inner{padding:clamp(28px,5vw,72px);min-height:350px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;background:repeating-linear-gradient(to bottom,transparent 0,transparent 63px,#b6c79f16 63px,#b6c79f16 64px)}
.empty-stage h2{font-size:clamp(2.6rem,5.6vw,5rem);max-width:14ch;margin:0 0 30px;line-height:1.2;letter-spacing:-.025em}
.icon-action:has(>span){width:auto;height:auto;padding:8px 10px;line-height:1.4}
.edit-task.has-draft{font-size:.85rem;color:#73451d;background:#f4e5c8;border-color:#d6b68a}
.cue{grid-template-columns:70px 44px minmax(0,1fr) max-content}
.redo-action svg{transform:scaleX(-1)}
.work-toolbar .actions{flex-wrap:wrap;max-width:100%}
.undo-action{min-height:44px}
.board .empty-stage{display:block;background:#f9faee;color:#203e32;border:1px solid #8f9d7b;border-left:12px solid #203e32}
.board .empty-stage::before{display:none}
.board .empty-stage-inner{min-height:330px;background:repeating-linear-gradient(to bottom,transparent 0,transparent 63px,#667d4930 63px,#667d4930 64px)}
.board .empty-stage h2{font-weight:650;font-family:"Noto Serif CJK TC",serif}
.board .show-top{background:#f9faee;color:#203e32;border:1px solid #b3bfa2;border-left:8px solid #203e32}
.board .show-top .eyebrow,.board .show-top .meta,.board .show-top .show-progress,.board .show-top .show-note summary{color:#4a6141}
.board .show-top .meta b,.board .show-top .show-progress b,.board .show-top #edit-show,.board .show-top .mobile-back{color:#203e32}
@media(max-width:650px){
 .empty-workspace main{padding:20px 12px}
 .empty-stage{grid-template-columns:44px minmax(0,1fr)}
 .empty-stage::before{font-size:38px}
 .empty-stage-inner{padding:30px 18px;min-height:330px}
 .empty-stage h2{font-size:2.6rem;line-height:1.24;margin-bottom:26px}
 .empty-stage button{padding:12px 16px;white-space:normal}
 .cue{grid-template-columns:44px minmax(0,1fr) max-content}
 .cue .edit-task{min-width:44px}
 .board .empty-stage-inner{min-height:330px;padding:30px 22px}
}
"""
with (D/'cue/source/style.css').open('a') as f:f.write(cue_css)

p=D/'shoe/source/app.js';s=p.read_text()
s=replace(s,"function stageEventIndex(record){const i=record.history.findLastIndex(h=>h.type==='stage');","function stageEventIndex(record){const i=record.history.findLastIndex(h=>h.type==='stage'&&!h.undoneAt);")
s=replace(s,"function addPaymentHistory(r,from,at,received){r.history.push(","function addPaymentHistory(r,from,at,received){delete r.redoPayments;r.history.push(")
s=replace(s,"h.undoneAt=now;r.updatedAt=now;r.history.push({at:now,type:'payment-undo'","(r.redoPayments??=[]).push({eventIndex:index,from:paymentFields(r),to:from,at:now});h.undoneAt=now;r.updatedAt=now;r.history.push({at:now,type:'payment-undo'")
# The restored fields are the current fields here; 'from' is the value before Undo.
at=s.index("\nfunction moneyPanel(r)")
s=s[:at]+"""
function redoPaymentEntry(r){const h=r.redoPayments?.at(-1);return h&&['quote','amountReceived'].filter(k=>JSON.stringify(h.from[k])!==JSON.stringify(h.to[k])).every(k=>JSON.stringify(r[k])===JSON.stringify(h.from[k]))?h:null;}
async function redoPayment(){
 try{await commit(next=>{const r=next.records.find(x=>x.id===view.selected),h=redoPaymentEntry(r);if(!h)return next;
 const from=paymentFields(r),now=new Date().toISOString();for(const key of ['quote','amountReceived'])if(JSON.stringify(h.from[key])!==JSON.stringify(h.to[key])){if(Object.hasOwn(h.to,key))r[key]=structuredClone(h.to[key]);else delete r[key];}
 r.redoPayments.pop();if(!r.redoPayments.length)delete r.redoPayments;
 const source=r.history[h.eventIndex];r.history.push({at:now,type:'payment',text:'重做收款 · '+paymentText(r),from,to:paymentFields(r),...(source.received===undefined?{}:{received:source.received}),redoOf:source.at});r.updatedAt=now;syncMoneyDraft(next,r.id,from,paymentFields(r));return next;});
 render();$('[data-action="undo-payment"]')?.focus({preventScroll:true});toast('已重做收款');
 }catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}
}
function redoStageEntry(r){const h=r.redoStages?.at(-1);return h&&h.from===r.stage?h:null;}
async function redoStage(){
 try{await commit(next=>{const r=next.records.find(x=>x.id===view.selected),h=redoStageEntry(r);if(!h)return next;
 const now=new Date().toISOString(),event=r.history[h.eventIndex];r.stage=h.to;r[h.field]=h.value;delete event.undoneAt;
 r.redoStages.pop();if(!r.redoStages.length)delete r.redoStages;
 r.history.push({at:now,type:'stage-redo',text:'重做進度 · '+labels[r.stage],from:h.from,to:h.to,targetAt:event.at});r.updatedAt=now;next.view.filter=r.stage;return next;});
 view=structuredClone(workspace.view);render();$('[data-action="undo-stage"]')?.focus({preventScroll:true});toast('已重做進度');
 }catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}
}
""" +s[at:]
s=replace(s,"const balance=remaining(r),undo=paymentEventIndex(r)>=0;","const balance=remaining(r),undo=paymentEventIndex(r)>=0,redo=!!redoPaymentEntry(r);")
s=replace(s,"'<details class=\"money-options\"><summary", "(redo?'<button class=\"quiet payment-undo\" data-action=\"redo-payment\">重做收款</button>':'')+'<details class=\"money-options\"><summary")
s=replace(s,"(hasPending?'<span aria-hidden=\"true\">●</span> 編輯':'編輯')","(hasPending?'續編':'編輯')")
s=s.replace('aria-label="繼續編輯未儲存的修改"','aria-label="續編未儲存的修改"')
s=replace(s,"$('#save-button').textContent=editorMode==='receive'?'記錄收款':'儲存';$('#save-button').setAttribute('aria-label',editorMode==='pickup'?'儲存時間':editorMode==='receive'?'記錄本次收款':editorMode==='money'?'儲存收款':'儲存維修單');","const saveLabel=editorMode==='receive'?'記錄收款':editorMode==='pickup'?'儲存時間':editorMode==='money'?'儲存收款':'儲存維修單';$('#save-button').textContent=saveLabel;$('#save-button').setAttribute('aria-label',saveLabel);")
s=replace(s,"const prev=r.stage;const field=","const prev=r.stage;delete r.redoStages;const field=")
start=s.index("async function undoStage(){")
end=s.index("\nfunction openPhoto",start)
s=s[:start]+"""async function undoStage(){
 try{await commit(next=>{const r=next.records.find(x=>x.id===view.selected),i=stageEventIndex(r);if(i<0)return next;
 const h=r.history[i],now=new Date().toISOString();(r.redoStages??=[]).push({eventIndex:i,from:h.from,to:h.to,field:h.field,value:r[h.field],at:now});r.stage=h.from;if(h.previousValue===null)delete r[h.field];else r[h.field]=h.previousValue;h.undoneAt=now;
 r.history.push({at:now,type:'stage-undo',text:'撤回進度 · '+labels[h.to],from:h.to,to:h.from,targetAt:h.at});r.updatedAt=now;next.view.filter=r.stage;return next;});
 view=structuredClone(workspace.view);render();$('[data-action="redo-stage"]')?.focus({preventScroll:true});toast('已撤回進度');
 }catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}
}
""" +s[end:]
s=replace(s,"if(a==='undo-payment')undoPayment();","if(a==='undo-payment')undoPayment();if(a==='redo-payment')redoPayment();")
s=replace(s,"if(a==='undo-stage')undoStage();","if(a==='undo-stage')undoStage();if(a==='redo-stage')redoStage();")
s=replace(s,"$('#search').addEventListener('input',()=>{updateView({query:$('#search').value,selected:null});render();});","$('#search').addEventListener('input',()=>{const query=$('#search').value;let returnSelection=view.searchReturnSelection;if(!view.query&&query)returnSelection=view.selected;const selected=query?view.selected:(returnSelection??view.selected);updateView({query,selected,searchReturnSelection:query?returnSelection:null});render();});")
# Keep the remembered identity; filtered detail visibility remains derived from the result set.
s=replace(s,"const undo=undoIndex>=0?","const undo=(undoIndex>=0?")
s=replace(s,"transform=\"translate(0 -3)\"/></svg></button>':'';","transform=\"translate(0 -3)\"/></svg></button>':'')+(redoStageEntry(r)?'<button class=\"quiet stage-redo\" data-action=\"redo-stage\" aria-label=\"重做進度：'+labels[redoStageEntry(r).to]+'\">重做</button>':'');")
s=replace(s,"</div><div class=\"facts\"><div class=\"fact pickup-fact\">","</div><div class=\"fact pickup-fact\">")
s=replace(s,"</button></div>'+moneyPanel(r)+'</div></div><div class=\"ticket-work\">","</button></div></div><div class=\"ticket-work\">")
s=replace(s,"</ul></details></div></div>'+progress+'</article>';","</ul></details></div><div class=\"ticket-accounting\">'+moneyPanel(r)+'</div></div>'+progress+'</article>';")
# Only an explicit new payment or stage changes its own redo branch; text edits retain both.
p.write_text(s)
shoe_css="""
/* 346: the repair instruction is the working centre; accounting keeps its existing entry. */
.ticket-layout{display:grid;grid-template-columns:minmax(220px,28%) minmax(0,1fr);grid-template-rows:auto 1fr;gap:24px 32px;align-items:start}
.ticket-overview{grid-column:1;grid-row:1;display:block}
.ticket-work{grid-column:2;grid-row:1 / span 2;margin:0}
.ticket-accounting{grid-column:1;grid-row:2;min-width:0;border-top:1px solid var(--line);padding-top:16px}
.ticket-overview>.pickup-fact{margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
.money-summary{display:flex;flex-wrap:wrap;gap:6px 16px}
.money-summary>div{display:flex;flex-direction:row;align-items:baseline;gap:6px;flex-wrap:wrap}
.money-summary small{font-size:.78rem}
.money-summary strong{font-size:1rem}
.money-actions{gap:4px;margin-top:8px}
.ticket-tools .has-pending{color:#78501f;border:1px solid #c9a671;background:#f2e3c6}
.stage-redo{min-height:44px;min-width:44px;font-size:.85rem;white-space:normal}
body.workspace-empty #main{max-width:1100px;padding:clamp(20px,4vw,56px)}
.intake-start{min-height:340px;padding:38px 48px 42px 156px;position:relative;border:1px solid #bdaa87;border-left:10px solid #68432d;background:repeating-linear-gradient(to bottom,#fcf8ed 0,#fcf8ed 63px,#bdaa8730 63px,#bdaa8730 64px)}
.intake-start>.ticket-no{position:absolute;left:36px;top:48px;font-size:2.3rem;writing-mode:vertical-rl;letter-spacing:.08em}
.intake-start h1{font-size:clamp(2.2rem,4.2vw,4.2rem);margin:0 0 26px;line-height:1.3}
.intake-start button{min-height:48px}
@media(max-width:1100px) and (min-width:761px){
 .ticket-layout{grid-template-columns:minmax(180px,30%) minmax(0,1fr);gap:24px}
 .ticket-overview{display:block}
}
@media(max-width:760px){
 .work-ticket{padding-inline:14px}
 .ticket-header{margin-bottom:12px;padding-bottom:6px}
 .ticket-layout{display:flex;flex-direction:column;gap:16px}
 .ticket-overview,.ticket-work,.ticket-accounting{width:100%;margin:0}
 .title-group{gap:8px 12px}
 .ticket-photos{flex-basis:84px;width:84px;order:0}
 #shoe-title{font-size:1.55rem}
 .shoe-description{font-size:.9rem;line-height:1.6;margin-top:5px}
 .phone{min-height:36px;font-size:.85rem}
 .ticket-overview>.pickup-fact{margin-top:8px;padding-top:8px;gap:8px}
 .pickup-fact strong{font-size:.9rem}
 .pickup-fact>div{display:flex;flex-direction:row;gap:4px 8px}
 .pickup-fact small{font-size:.75rem}
 .ticket-work .content-block:first-child{margin:0}
 .content-block h2{margin-bottom:6px;font-size:.8rem}
 .longtext{font-size:1rem;line-height:1.8}
 .ticket-accounting{padding-top:12px}
 .money-summary>div{gap:5px}
 .money-actions .primary{flex:0 1 auto}
 .intake-start{padding:34px 22px 36px 62px;min-height:330px;border-left-width:6px}
 .intake-start>.ticket-no{left:17px;top:38px;font-size:1.5rem}
 .intake-start h1{font-size:2.45rem;line-height:1.3;margin-bottom:26px}
 .work-ticket>.stage-actions{gap:4px}
}
.receipt-route .ticket-layout{display:flex;flex-direction:column;gap:24px}
.receipt-route .ticket-overview{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:24px;width:100%}
.receipt-route .title-group{display:grid;grid-template-columns:200px minmax(0,1fr);gap:24px;align-items:center}
.receipt-route .ticket-photos{order:-1;width:200px}
.receipt-route .pickup-fact{border:0;padding:0;margin:0;align-self:start}
.receipt-route .ticket-work,.receipt-route .ticket-accounting{width:100%}
.receipt-route .working-copy{margin:0;display:grid;grid-template-columns:1.15fr 1fr;gap:28px}
.receipt-route .money-fact{display:flex;gap:24px;flex-wrap:wrap;align-items:center}
.receipt-route .money-summary{width:auto;flex:1}
.receipt-route .money-actions{margin:0}
.receipt-route .intake-start{border-left:1px solid #bdaa87;border-top:10px solid #68432d;padding:32px 48px;min-height:340px;align-items:center;text-align:center;background:#fcf8ed}
.receipt-route .intake-start>.ticket-no{position:static;writing-mode:horizontal-tb;font-size:2rem;margin-bottom:20px}
@media(max-width:760px){
 .receipt-route .ticket-overview{display:block}
 .receipt-route .title-group{display:flex;flex-direction:column;gap:16px}
 .receipt-route .ticket-photos{width:100%;flex-basis:auto;max-width:280px;order:-1}
 .receipt-route .pickup-fact{margin-top:12px}
 .receipt-route .working-copy{display:block}
 .receipt-route .content-block{margin-top:20px}
 .receipt-route .intake-start{padding:30px 22px;min-height:330px}
}
"""
with (D/'shoe/source/styles.css').open('a') as f:f.write(shoe_css)
for name in ['cue','shoe']:
 p=D/name/'source/sw.js';s=p.read_text()
 # Version and fetch policy ensure an existing installation actually receives this source.
 s=s.replace('r310','r346').replace('v310','v346').replace('shoe-bench-310','shoe-bench-346')
 if 'r346' not in s and 'v346' not in s and 'shoe-bench-346' not in s:
  s=re.sub(r"(const CACHE\s*=\s*['\"])([^'\"]+)",lambda m:m.group(1)+m.group(2)+'-346',s,count=1)
 p.write_text(s)
(D/'DESIGN-NOTES.md').write_text("""# Cue and Shoe refinement 346
Person and goal → show operator / repair worker → complete running order / repair ticket → carry out the next recorded instruction and correct progress → accurate history and portable native work → desktop, 390 px and 320 px → all originals, media and unfinished drafts.

Plan:
1. Keep the existing identity while rendering a time-sheet versus team-board composition for Cue and a reading-first bench versus broad receipt composition for Shoe.
2. Operate genuine completion, payment and stage corrections, drafts, original media, and new work.
3. Compare matched renders, two text modes, native transfers and an offline whole-browser cold return.

Reference: frozen Productive UI 342 only. The existing 310 working interfaces and original 316 screenshots supply the operated domain reference: retain Cue's timed sequence, green/acid-yellow contrast and complete instructions; retain Shoe's original condition photographs, brown ink, paper and serif customer identity. Match their native task continuity and improve the first useful phone frame.
""")
print('source patch complete')
