from pathlib import Path
import shutil,json
repo=Path('/home/nvidia/ping/productive-ui')
D=repo/'docs/reviews/v08/skill-refinement-268'
E=repo/'evidence/v08/skill-refinement-268'
W=repo/'.artifacts/skill-refinement-268'
app=W/'candidate/app'
assert all(p.read_bytes()==(app/p.name).read_bytes() for p in (E/'candidate-before-266-findings').iterdir())
s=(app/'app.js').read_text()
def change(old,new):
    global s
    assert s.count(old)==1,(old[:100],s.count(old))
    s=s.replace(old,new,1)
change("function statusLabel(r){","""function actualPickup(r){
 if(r.actualPickup)return r.actualPickup;
 const completion=[...r.history].reverse().find(e=>e.title.startsWith('美容與交接完成 · '));
 return completion?.title.slice('美容與交接完成 · '.length)||null;
}
function pickupSummary(r){const actual=r.status==='done'&&actualPickup(r);return actual?actual+' 已接回':'預計 '+r.pickup+' 接回'}
function pickupFact(r){const actual=r.status==='done'&&actualPickup(r);return actual?'<strong class="completed-time">'+esc(actual)+'</strong><span class="planned-time">預計 '+esc(r.pickup)+'</span>':timeControl(r,'pickup')}
function statusLabel(r){""")
change(" document.body.classList.remove('record-open');\n $('#draftCount').textContent=state.drafts.length;"," document.body.classList.remove('record-open');\n $('#draftCount').textContent=state.drafts.length;$('#viewSelect').value=view;$('#viewSelect option[value=drafts]').textContent='草稿'+(state.drafts.length?' '+state.drafts.length:'');")
change("'<span>'+esc(r.pickup)+' 接回</span>'","'<span>'+esc(pickupSummary(r))+'</span>'") if "'<span>'+esc(r.pickup)+' 接回</span>'" in s else None
# This fragment is embedded in the existing native record row.
if "esc(r.pickup)+' 接回</span>" in s:change("esc(r.pickup)+' 接回</span>","esc(pickupSummary(r))+'</span>")
change("<div><dt>接回</dt><dd>'+timeControl(r,'pickup')+'</dd></div>","<div><dt>'+(r.status==='done'&&actualPickup(r)?'實際接回':'預計接回')+'</dt><dd>'+pickupFact(r)+'</dd></div>")
change("r.status='done';r.updated=stamp();r.history.push","r.status='done';r.updated=stamp();r.actualPickup=$('#visitForm').elements.actualPickup.value;r.history.push")
change("$('#newBtn').addEventListener('click',()=>openEditor());","$('#viewSelect').addEventListener('change',e=>{view=e.target.value;selected=null;query='';$('#search').value='';render()});\n$('#newBtn').addEventListener('click',()=>openEditor());")
change("今天的第一位小客人。","尚無預約")
change("好好留下每一次照顧。","尚無完成紀錄")
change("每一份交代，都接著做完。","沒有未完成的接待")
(app/'app.js').write_text(s)
h=(app/'index.html').read_text()
old='<div class="top-actions">'
assert h.count(old)==1
h=h.replace(old,'<select id="viewSelect" class="view-select" aria-label="工作區"><option value="today">預約</option><option value="drafts">草稿</option><option value="history">歷次紀錄</option></select>'+old)
h=h.replace('title="資料匯出與匯入">···</button>','title="資料匯出與匯入"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button>')
h=h.replace('<button class="primary" id="newBtn"><span aria-hidden="true">＋</span> 新增預約</button>','<button class="primary" id="newBtn" aria-label="新增預約"><span aria-hidden="true">＋</span><span class="new-label">新增預約</span></button>')
h=h.replace('<meta name="theme-color"', '<meta name="robots" content="noindex,follow"><meta name="theme-color"')
(app/'index.html').write_text(h)
css=(app/'app.css').read_text()+"""
/* Actual completion stays distinct from the planned pickup already on the record. */
.completed-time{display:block;min-height:2.75rem;font-size:1.45rem;line-height:1.9;font-variant-numeric:tabular-nums;letter-spacing:-.035em}
.planned-time{display:block;font-size:.8125rem;color:#52654d;font-weight:400}
.view-select{display:none;color:inherit;font:inherit;background:transparent;border:1px solid #b4c2aa;border-radius:.35rem;min-height:2.75rem;min-width:0;padding:.45rem .3rem}
#dataBtn svg{fill:currentColor;stroke:none}
#newBtn{display:inline-flex;align-items:center;justify-content:center;gap:.25rem}
.empty{border:0;border-top:1px solid #bdc9b3;border-radius:0;text-align:left;padding:2.5rem 0}
.empty h2{font-size:1.65rem}
@media(max-width:680px){
 .topbar{gap:.4rem;align-items:center;padding:.55rem .75rem}
 .topbar nav{display:none}
 .brand{flex:0 1 auto;gap:.4rem}
 .brand>svg{width:1.4rem;height:1.4rem}
 .brand>span{font-size:1.2rem}
 .view-select{display:block;flex:0 1 auto;font-size:.875rem;max-width:calc(100% - 1rem)}
 .top-actions{margin-left:auto;flex-wrap:nowrap;gap:.1rem}
 .top-actions .primary{min-width:2.75rem;font-size:1.4rem;padding:.3rem}
 #newBtn .new-label{display:none}
 .record-open .view-select{display:none}
 .page-heading>div:first-child{display:none}
 .page-heading,.day-tools{margin-top:0}
 .day-tools{margin-left:0}
 .day-tools .icon-button,.day-tools .quiet{min-width:2.75rem;min-height:2.75rem}
 .date-control input{font-size:.8125rem}
 .workspace-tools{margin-top:.55rem}
}
"""
(app/'app.css').write_text(css)
(E/'findings-266-applied.json').write_text(json.dumps({'source':'docs/reviews/v08/novice-adoption-cold-266/app-verdict-sealed.json','sealedSourceUnchanged':True,'changes':['Native completion time from existing completed history, plus explicit actualPickup on future completed records','Existing phone navigation consolidated into its header','Defined original empty-state and data-menu treatment'],'unmodified':'All original records, notes, histories and media'},indent=2)+'\n')
print('266 findings applied only to independent268 candidate')
