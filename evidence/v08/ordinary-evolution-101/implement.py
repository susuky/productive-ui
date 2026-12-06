from pathlib import Path
root=Path.cwd()
e=root/'evidence/v08/ordinary-evolution-101'
a=e/'direction-a.css'
a.write_text(a.read_text()+"""
@media(min-width:761px){
 body.mode-after.direction-b.design-a .demo-bar{position:fixed!important;inset:0 auto 0 0!important;width:190px!important;height:100dvh!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;overflow:auto!important}
 body.mode-after.direction-b.design-a .demo-bar .scenes{display:flex!important;flex-direction:column!important;align-items:stretch!important;flex:none!important;width:auto!important;margin:0!important}
 body.mode-after.direction-b.design-a #workspace{height:100dvh!important;min-height:0!important;width:calc(100% - 190px)!important;margin-left:190px!important}
}
.design-a .demo-bar .wordmark-label{font-family:Georgia,serif!important;font-weight:400!important;letter-spacing:-.04em!important}
""")
p=root/'docs/studies/plain-brief-bookshop/refinement-6/app.js'
s=p.read_text()
s=s.replace('type==="book"?"book-dialog":""','type==="book"?"book-dialog":type==="data"?"data-dialog":""')
old='<p class="data-intro">資料保存在這個瀏覽器。換電腦時，先匯出，再到另一台電腦匯入。</p><div class="data-summary"><div><b>'
assert old in s
start=s.index(' showDialog("data","書目與資料",')
end=s.index('\n',start)
s=s[:start]+''' showDialog("data","書目與資料",'<div class="dialog-body"><div class="data-actions"><button class="button primary" data-action="manage-books">管理書目</button><button class="button secondary" data-action="export">匯出全部資料</button></div><p class="data-summary-line"><span>'+db.books.length+' 本書目</span><span>'+db.reservations.length+' 筆預留</span><span>'+draft.items.reduce((n,i)=>n+i.qty,0)+' 本未送出</span></p><section class="import-panel"><h3>匯入資料</h3><label class="field-label" for="backupFile">選擇頁邊資料檔（JSON）</label><input id="backupFile" type="file" class="file-input" accept=".json,application/json"><div id="importPreview"></div></section></div>',footer('<button class="text-button" data-action="close">完成</button>'));'''+s[end:]
s=s.replace('<p class="intro">喜歡的書，先替你留著。<br>選個日子，來店裡帶走。</p>','')
p.write_text(s)
p=root/'docs/studies/plain-brief-bookshop/refinement-6/evolution.css'
p.write_text(p.read_text()+"""
/* Management precedes transfer, and the shelf starts with its books. */
.masthead{padding-block:30px 22px;min-height:0;align-items:baseline}
.masthead h1{font-size:1.75rem;line-height:1.5;margin:0}
.masthead .eyebrow{margin-bottom:8px}
#modal.data-dialog .dialog-heading{padding:12px 20px;gap:12px}
#modal.data-dialog .dialog-heading h2{font-size:1.125rem;line-height:1.4;letter-spacing:0}
.data-dialog .dialog-body{padding:20px}
.data-dialog .data-actions{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:0}
.data-dialog .data-actions .button{min-height:48px;padding:12px 16px;font-size:1rem;line-height:1.5;white-space:normal;width:100%}
.data-summary-line{display:flex;flex-wrap:wrap;gap:8px 16px;margin:20px 0;color:var(--muted);font-size:.875rem;line-height:1.5}
.data-summary-line span{white-space:nowrap}
.data-dialog .import-panel{padding-top:20px;margin-top:0}
.data-dialog .import-panel h3{font-size:1rem;line-height:1.5;margin:0 0 12px}
.data-dialog .file-input{width:100%;min-width:0;max-width:100%;white-space:normal}
@media(max-width:760px){.masthead{padding-block:22px 18px}.masthead h1{font-size:1.5rem}.data-dialog .dialog-body{padding:16px}.data-dialog .data-summary-line{gap:8px 12px}}
""")
p=root/'docs/studies/plain-brief-photography/refinement-9/index.html'
s=p.read_text()
start=s.index('<div class="form-actions">')
end=s.index('\n\n</form>',start)
old=s[start:end]
assert 'id="save-draft"' in old and 'id="open-handoff"' in old
s=s[:start]+s[end:]
buttons='<div class="inquiry-actions"><button type="submit" form="inquiry-form" id="save-draft" class="button secondary" aria-label="儲存草稿" aria-describedby="save-status" title="儲存草稿"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h13l4 4v14H3V3h1ZM7 3v6h10V3M7 21v-8h10v8"/></svg><span class="save-label">儲存</span></button><button id="open-handoff" class="button primary" type="button" aria-label="寄送詢問">寄送<span class="send-context">詢問</span></button></div>'
anchor='<details class="draft-menu" id="draft-menu">'
assert anchor in s
s=s.replace(anchor,buttons+anchor,1)
anchor='<p id="export-status" role="status" aria-live="polite" aria-atomic="true"></p>'
s=s.replace(anchor,anchor+'<p id="save-status" role="status" aria-live="polite">尚未開始填寫</p>',1)
s=s.replace('app.js?v=refinement8','app.js?v=refinement9').replace('evolution.css?v=90','evolution.css?v=101')
p.write_text(s)
p=root/'docs/studies/plain-brief-photography/refinement-9/app.js'
s=p.read_text()
old="save(true);renderSummary();});"
assert old in s
s=s.replace(old,"const saved=save(true);renderSummary();toast(saved?'詢問草稿已保存':'儲存失敗，可在移轉草稿下載完整內容。');});",1)
p.write_text(s)
p=root/'docs/studies/plain-brief-photography/refinement-9/evolution.css'
p.write_text(p.read_text()+"""
/* The existing save/send group travels with the complete brief. */
.inquiry.section{padding-top:0}
.inquiry-heading{position:sticky;top:0;z-index:20;background:var(--paper);padding-block:10px;margin-bottom:24px;gap:10px;min-width:0}
.inquiry-heading .inquiry-actions{flex:0 0 auto;flex-wrap:nowrap;gap:8px;width:auto;margin-inline-start:auto;align-items:center}
.inquiry-heading .inquiry-actions .button{flex:0 0 auto;min-height:44px;line-height:1.5;padding:10px 16px;gap:8px;white-space:nowrap}
.inquiry-heading .inquiry-actions #open-handoff{gap:0}
.inquiry-heading #save-draft svg{display:block;width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6}
.inquiry-heading .draft-menu{flex:none;margin-inline-start:0}
.inquiry-heading .draft-menu>summary{height:44px}
.inquiry-heading .draft-tools{z-index:30}
.draft-tools #save-status{font-size:.8125rem;line-height:1.6;max-width:100%;overflow-wrap:anywhere;margin-top:12px;color:var(--muted)}
#inquiry-form{scroll-margin-top:80px}
#inquiry-form label,#inquiry-form fieldset{scroll-margin-top:90px}
@media(max-width:600px){
 .inquiry-heading{gap:6px;margin-bottom:22px;padding-block:8px}
 .inquiry-heading h1{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
 .inquiry-heading .inquiry-back{margin-inline-end:auto}
 .inquiry-heading .inquiry-actions{gap:6px;margin:0}
 .inquiry-heading .inquiry-actions .button{padding:8px 12px;font-size:.875rem}
 .inquiry-heading .inquiry-actions #save-draft{padding:8px;width:44px;min-width:44px}
 .inquiry-heading .save-label,.inquiry-heading .send-context{display:none}
 .hero .hero-photo{order:-1}
 .hero .hero-photo img{aspect-ratio:4/3;object-fit:cover;object-position:50% 52%}
 .hero{padding-top:20px;gap:20px}
 .hero .hero-copy{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 16px;align-items:center}
 .hero .hero-copy>.eyebrow{display:none}
 .hero h1{font-size:1.8rem;margin:0;grid-column:1;grid-row:1}
 .hero .hero-copy>.button{grid-column:2;grid-row:1;margin:0;padding-inline:14px;width:auto}
 .hero-description{grid-column:1/-1;margin:0}
}
@media(max-width:360px){.hero .hero-copy{grid-template-columns:minmax(0,1fr)}.hero .hero-copy>.button{grid-column:1;grid-row:2;justify-self:start}.hero-description{grid-row:3}}
""")
for folder,old,new in [('stillwork/refinement-43/demo','42','43'),('plain-brief-bookshop/refinement-6','5','6'),('plain-brief-photography/refinement-9','8','9')]:
 p=root/'docs/studies'/folder/'sw.js';s=p.read_text().replace('refinement-'+old+'-v1','refinement-'+new+'-v1').replace('evolution.css?v=90','evolution.css?v=101')
 if folder.startswith('plain-brief-photography'):s=s.replace('app.js?v=refinement8','app.js?v=refinement9')
 p.write_text(s)
p=root/'docs/studies/plain-brief-bookshop/refinement-6/index.html';p.write_text(p.read_text().replace('evolution.css?v=90','evolution.css?v=101'))
print('bookshop6/photo9 actions and first-view changes written',flush=True)
