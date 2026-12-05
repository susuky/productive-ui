from pathlib import Path
r=Path('/home/nvidia/ping/productive-ui')
a=r/'docs/studies/current-input/new-product/refinement-13/app'
p=r/'docs/studies/plain-brief-pottery/refinement-8/app'
g=r/'docs/studies/plain-brief-gear/refinement-7/app'
def replace(path,old,new):
 s=path.read_text()
 if old not in s: raise RuntimeError('Missing expected source in '+str(path)+': '+old[:80])
 path.write_text(s.replace(old,new))
# A: keep the journal's reading order; expose the actual recipe and keep source metadata optional.
s=(a/'index.html').read_text()
start=s.index('  <div class="form-body">')
end=s.index('\n  <footer class="dialog-footer">',start)
old=s[start:end]
bean=old[old.index('   <div class="form-section">'):old.index('   <div class="form-section tasting-section">')]
taste=old[old.index('   <div class="form-section tasting-section">'):old.index('   <details class="recipe-fields"')]
prov=old[old.index('    <div class="form-grid bean-provenance">'):old.index('    <div class="form-grid four">')]
brew=old[old.index('    <div class="form-grid four">'):old.index('   </details>')]
metadata='<details class="recipe-fields" id="recipeFields"><summary><span>豆子資料</span><span class="muted">選填</span><svg aria-hidden="true"><use href="#i-plus"/></svg></summary>'+prov+'</details>'
body='  <div class="form-body"><div class="brew-column">'+bean+'<section class="brew-fields" aria-label="沖煮配方">'+brew+'</section>'+metadata+'</div>'+taste+'  </div>'
(a/'index.html').write_text(s[:start]+body+s[end:])
replace(a/'app.js'," if((current?.notes||'').length>100){const tasting=$('#noteDetail .tasting-note');if(tasting)$('#noteDetail .recipe-block').after(tasting);}",
" $('#journal').classList.toggle('journal-empty',notes.length===0);")
replace(a/'app.js',""" $('#noteDetail').innerHTML=current?detailMarkup(current):'<div class="detail-empty"><div>'+art()+'<h2>留住喜歡的味道。</h2><p>下一次買豆，或下一次沖煮，<br>讓今天這杯帶你找到方向。</p></div></div>';""",
""" $('#noteDetail').innerHTML=current?detailMarkup(current):'';""")
replace(a/'app.js',""" return '<div class="empty-list">'+icon('cup')+'<h2>從這一杯開始</h2>""",
""" return '<div class="empty-list">'+art()+'<h2>從這一杯開始</h2>""")
replace(a/'app.js'," $('#recipeFields').open=mode==='repeat'||mode==='edit'&&Boolean(values.origin||values.roaster||values.roast||values.process||values.dose||values.grind||values.recipe);",
" $('#recipeFields').open=mode==='edit'&&Boolean(values.origin||values.roaster||values.roast||values.process);")
with (a/'styles.css').open('a') as f:f.write("""
/* Refinement 13: an open journal for tasting, with the recipe ready to write. */
.workspace.journal-empty{display:block}
.journal-empty .list-heading,.journal-empty .search-field,.journal-empty .filter-row,.journal-empty .detail-panel{display:none}
.journal-empty .note-list{max-height:none}
.journal-empty .empty-list{max-width:38rem;margin:0 auto;padding-block:24px}
.journal-empty .empty-list>.coffee-art{width:180px;height:198px;margin:0 auto 12px;display:block}
.note-title{display:block;-webkit-line-clamp:unset;overflow:visible}
.note-roaster{white-space:normal;overflow:visible}
#noteDialog{width:min(1040px,calc(100% - 48px))}
#noteDialog .form-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:32px;align-items:start}
.brew-column,.tasting-section{min-width:0}
#noteDialog .tasting-section{border-top:0;margin-top:0;padding-top:0;border-left:1px solid var(--line);padding-left:32px}
#noteDialog .section-heading h3{font-family:var(--display);font-size:1.125rem;color:var(--forest)}
.brew-fields{border-top:1px solid var(--line);padding-top:16px}
#noteDialog .form-grid.four{grid-template-columns:repeat(auto-fit,minmax(min(100%,7em),1fr))}
#noteDialog .tasting-section textarea{min-height:11em}
#noteDialog .recipe-fields{margin-top:0}
@media(max-width:760px){
 #noteDialog{width:min(640px,calc(100% - 24px))}
 #noteDialog .form-body{display:block}
 #noteDialog .tasting-section{padding-left:0;border-left:0;border-top:1px solid var(--line);padding-top:20px;margin-top:20px}
 #noteDialog .tasting-section textarea{min-height:8em}
}
@media(max-width:520px){#noteDialog{width:100%}}
""")
# P: allocate roster space to present data and put the two actual registration actions in the row.
s=(p/'app.js').read_text(); start=s.index('function roster(c,rows,status){');end=s.index('function selectClass(',start)
fn="""function roster(c,rows,status){
const first=waiting(c)[0]?.id,hasPhone=rows.some(p=>p.phone.trim());
return '<table class="roster '+(hasPhone?'has-phone':'no-phone')+' '+(status==='waiting'&&free(c)>0?'has-promotion':'')+'"><colgroup><col class="number-col"><col class="name-col">'+(hasPhone?'<col class="phone-col">':'')+'<col><col class="action-col"></colgroup><thead><tr><th scope="col"><span class="sr-only">順序</span></th><th scope="col">學員</th>'+(hasPhone?'<th scope="col">聯絡電話</th>':'')+'<th scope="col">備註</th><th scope="col"><span class="sr-only">操作</span></th></tr></thead><tbody>'+rows.map((p,i)=>{
const match=ui.q&&[p.name,p.phone,p.note].some(v=>v.toLowerCase().includes(ui.q.toLowerCase()));
return '<tr data-person="'+esc(p.id)+'" class="'+(match?'match':'')+'"><td class="cell-number">'+String(i+1).padStart(2,'0')+'</td><td class="cell-name">'+esc(p.name)+'</td>'+(hasPhone?'<td class="cell-phone">'+(p.phone?'<a href="tel:'+esc(p.phone.replace(/\\s/g,''))+'" aria-label="撥打 '+esc(p.name)+' 的電話">'+esc(phoneFormat(p.phone))+'</a>':'<span aria-label="未提供電話">—</span>')+'</td>':'')+'<td class="cell-note">'+(p.note?'<p class="roster-note">'+esc(p.note)+'</p>':'')+'</td><td class="cell-actions">'+(status==='cancelled'?'<button type="button" class="restore-button" data-action="restore" data-person="'+esc(p.id)+'">恢復報名</button>':'<div class="wait-actions">'+(status==='waiting'&&p.id===first&&free(c)>0?'<button type="button" class="promote-button" data-action="promote" data-person="'+esc(p.id)+'">遞補正取</button>':'')+'<button type="button" class="row-edit" data-action="edit-person" data-person="'+esc(p.id)+'" aria-label="編輯 '+esc(p.name)+' 的報名">編輯</button><button type="button" class="row-cancel" data-action="cancel-person" data-person="'+esc(p.id)+'" aria-label="取消 '+esc(p.name)+(status==='waiting'?' 的候補':' 的報名')+'">取消</button></div>')+'</td></tr>';
}).join('')+'</tbody></table>';
}
"""
s=s[:start]+fn+s[end:]
s=s.replace('aria-label="課程選項" aria-haspopup="menu" aria-expanded="false">管理','aria-label="課程選項" aria-haspopup="menu" aria-expanded="false">設定')
needle=" if(action==='person-menu')"
# Existing action handler is intentionally retained for old routes, while the visible row uses direct verbs.
s=s.replace("if(action==='person-menu'){","if(action==='edit-person')openPerson(b.dataset.person);if(action==='cancel-person')cancelPerson(b.dataset.person);\nif(action==='person-menu'){")
s=s.replace("function field(label,name,value,type='text',extra=''){return", """function field(label,name,value,type='text',extra=''){if(name==='title')return '<label class="field course-title-field"><span>'+label+'</span><textarea name="title" rows="1" '+extra+'>'+esc(value)+'</textarea></label>';return""")
(p/'app.js').write_text(s)
with (p/'styles.css').open('a') as f:f.write("""
/* Refinement 8: names and studio notes use the room left by absent contact data. */
.roster.no-phone .name-col{width:38%}
.roster .action-col{width:calc(4em + 32px)}
.roster .wait-actions{flex-wrap:wrap;gap:2px 4px}
.roster .row-edit,.roster .row-cancel{font:inherit;font-size:.875rem;line-height:1.5;min-height:44px;min-width:44px;padding:8px 6px;border:0;background:transparent;color:var(--accent);border-radius:3px;white-space:nowrap}
.roster .row-cancel{color:#755b4b;font-weight:400}
.roster .row-edit:hover,.roster .row-cancel:hover{text-decoration:underline;text-underline-offset:4px}
.roster-note{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.9375rem;line-height:1.75}
.roster td{vertical-align:top;padding-block:14px}
.roster .cell-name{font-family:var(--font-title);font-size:1.0625rem;font-weight:600;line-height:1.6}
.roster .cell-actions{padding-top:7px}
.course-title-preview{display:block;-webkit-line-clamp:unset;overflow:visible}
#modal{border-radius:4px;border-top:4px solid var(--accent)}
#modal .modal-header{padding-block:17px 14px}
#modal .modal-header h2{color:var(--selection)}
.course-title-field textarea{field-sizing:content;min-height:3em;font-family:var(--font-title);font-size:1.25rem;line-height:1.5;font-weight:600;resize:vertical}
@media(max-width:540px){
 .roster .wait-actions{flex-direction:column;gap:0}
 .roster .cell-name{font-size:1rem}
 .roster .cell-note{grid-row:3}
 .roster.no-phone .cell-note{grid-row:2}
 .roster .cell-actions{align-self:start}
 .roster .row-edit,.roster .row-cancel{padding-inline:2px}
 .roster-note{font-size:.9375rem}
}
""")
# G: explicitly select what arrived; keep batch selection with the existing legend.
s=(g/'app.js').read_text()
s=s.replace("""value="'+esc(i.gearId)+'" checked><label for="return-""","""value="'+esc(i.gearId)+'"'+(waiting.length===1?' checked':'')+'><label for="return-""")
s=s.replace("""<legend>這次收到的器材</legend>""","""<legend class="return-selection"><span>這次收到的器材</span>'+(waiting.length>1?'<button type="button" class="link-button" data-action="select-return-all">全選</button>':'')+'</legend>""")
s=s.replace("""確認歸還 '+waiting.length+' 件</button>""","""'+(waiting.length===1?'確認歸還 1 件':'確認歸還')+'</button>""")
s=s.replace("""const n=$$('input[name="return-gear"]:checked').length;button.textContent=n?'確認歸還 '+n+' 件':'確認歸還';""","""const n=$$('input[name="return-gear"]:checked').length;button.textContent=n?'確認歸還 '+n+' 件':'確認歸還';const all=$('[data-action="select-return-all"]');if(all)all.textContent=n===$$('input[name="return-gear"]').length?'清除':'全選';""")
s=s.replace("""if(action==='return')openReturn(id);""","""if(action==='return')openReturn(id);
    if(action==='select-return-all'){const choices=$$('input[name="return-gear"]'),select=choices.some(x=>!x.checked);choices.forEach(x=>x.checked=select);updateReturnCount();}""")
s=s.replace("""finish(remaining?'已記錄 '+l.borrower+' 歸還 '+ids.length+' 件，還有 '+remaining+' 件借出中':l.borrower+' 的 '+target.items.length+' 件器材已全數歸還');""","""finish(remaining?'已歸還 '+ids.length+' 件':'已全數歸還');""")
(g/'app.js').write_text(s)
with (g/'styles.css').open('a') as f:f.write("""
/* Refinement 7: a handoff ledger with a clear object, person and next action. */
.ledger-head{background:transparent;color:var(--muted);border-radius:0;border-bottom:1px solid var(--line);font-size:.875rem}
.loan-row{border-left:3px solid #d5b253;padding-left:20px}
.loan-row:not(:has([data-action="return"])){border-left-color:var(--line)}
.object-link .gear-name{font-weight:650;font-size:1.125rem;line-height:1.55;color:#294d36}
.object-link .gear-name+.gear-name{font-size:1rem;font-weight:500}
.borrower-link{font-weight:450;font-size:1rem}
.borrower-link::after{content:'詳情 ›';font-size:.875rem;font-weight:450;white-space:nowrap;text-decoration:underline;text-underline-offset:.2em}
.gear-art{background:#f3e9c8;border-radius:4px}
.feedback{flex-wrap:nowrap;align-items:center;gap:8px}
.feedback>span{min-width:0;overflow-wrap:anywhere}
.feedback .undo,.feedback .close-feedback{flex:none}
.return-selection{width:100%;display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
.return-selection .link-button{min-height:44px;padding:6px 4px;font-size:.875rem;text-decoration:underline;text-underline-offset:.2em}
.return-work .choice-name{display:block;-webkit-line-clamp:unset;overflow:visible}
.return-work .choice-expand{display:none}
.return-borrower-name{white-space:normal;overflow:visible;overflow-wrap:anywhere}
.return-borrower summary{align-items:flex-start}
.return-borrower summary::after{display:none}
@media(max-width:720px){
 .loan-row{padding-left:12px}
 .ledger{border-top:1px solid var(--line);border-radius:0}
 .borrower-cell,.due-cell{padding-left:0}
 .object-link .gear-name{font-size:1.0625rem}
 .gear-info{gap:10px}
 .feedback{padding-block:6px;margin-bottom:14px}
}
""")
for path,old,new in [(a,'refinement-12','refinement-13'),(p,'refinement-7','refinement-8'),(g,'refinement-6','refinement-7')]:
 replace(path/'sw.js',old,new)
print('A13, P8, G7 scoped changes written.')
