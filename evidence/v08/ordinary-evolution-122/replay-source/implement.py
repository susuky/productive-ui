from pathlib import Path
import json
S=Path('docs/studies/stillwork/refinement-46/demo')
B=Path('docs/studies/plain-brief-bookshop/refinement-9')
P=Path('docs/studies/plain-brief-photography/refinement-12')
W=Path('.artifacts/ordinary-evolution-122')
def replace(p,old,new):
    text=p.read_text()
    assert text.count(old)==1,(str(p),old[:100],text.count(old))
    p.write_text(text.replace(old,new))
def append(p,css):
    with p.open('a') as f:f.write('\n'+css+'\n')
replace(S/'index.html','aria-label="Workspace backup" title="Workspace backup"><span class="backup-label">Backup</span>','aria-label="Transfer" title="Transfer"><span class="backup-label">Transfer</span>')
replace(S/'index.html','<button id="import-workspace" type="button">Import backup</button>','<button id="import-workspace" type="button">Import workspace</button><button id="export-notes" type="button">Export documents</button><button id="import-notes" type="button">Import documents</button>')
replace(S/'demo.js','<button type="button" id="export-notes">Export notes</button><button type="button" id="import-notes">Import notes</button>','')
replace(S/'demo.js',"  $('#export-notes').addEventListener('click',exportNotes);$('#import-notes').addEventListener('click',()=>{$('.notes-data-menu').open=false;$('#notes-import-file').click();});\n",'')
replace(S/'demo.js',"$('#export-workspace').addEventListener('click',exportWorkspace);","$('#export-workspace').addEventListener('click',exportWorkspace);\n$('#export-notes').addEventListener('click',exportNotes);\n$('#import-notes').addEventListener('click',()=>{$('.demo-options').open=false;$('#notes-import-file').click();});")
replace(S/'demo.js',"'stillwork-notes','Notes exported.');\n  $('.notes-data-menu').open=false;","'stillwork-notes','Documents exported.');\n  $('.demo-options').open=false;")
replace(S/'demo.js',"$('#notes-import-title').textContent='Import notes?';","$('#notes-import-title').textContent='Import documents?';")
replace(S/'demo.js',"p.notes.length+' notes from '+file.name","p.notes.length+' documents from '+file.name")
replace(S/'demo.js',"'This will replace the notes and their '","'This will replace the documents and their '")
replace(S/'demo.js',"'This will replace the notes saved in this browser.'","'This will replace the documents saved in this browser.'")
replace(S/'demo.js',"$('#confirm-notes-import').textContent='Import notes';","$('#confirm-notes-import').textContent='Import documents';")
replace(S/'demo.js',"' conversations and '+p.workspace.noteOrder.length+' notes from '","' conversations and '+p.workspace.noteOrder.length+' documents from '")
replace(S/'demo.js',"'This will replace conversations, replies, notes and drafts saved in this browser.'","'This will replace conversations, replies, documents and drafts saved in this browser.'")
replace(S/'demo.js',"'Choose a Stillwork workspace or notes backup.'","'Choose a Stillwork workspace or documents backup.'")
replace(S/'demo.js',"'Imported '+next.notes.length+' notes.'","'Imported '+next.notes.length+' documents.'")
append(S/'evolution.css',json.loads((W/'compositions.json').read_text())['A']['css'])
append(S/'evolution.css',"""/* One transfer entry names both native scopes. */
.mode-after .demo-options-panel #export-notes{border-top:1px solid var(--line);margin-top:6px;padding-top:12px}
.mode-after .document-preview{min-width:0;overflow-wrap:anywhere;word-break:normal}
.mode-after .document-preview pre{white-space:pre-wrap;overflow-wrap:anywhere}
.mode-after .document-preview code,.mode-after .document-preview a{overflow-wrap:anywhere}
@media(max-width:760px){
 body.mode-after.direction-b.design-a .demo-bar{flex-wrap:nowrap!important}
 .mode-after .demo-options{flex:0 0 auto;min-width:0}
 .mode-after .demo-options>summary{width:auto;min-width:44px}
 .mode-after .backup-label{display:inline}
 .mode-after .demo-options>summary>.icon{display:none}
 .mode-after .demo-bar .wordmark{flex:0 0 44px;min-width:44px;min-height:44px;padding:0;justify-content:center}
 .mode-after .demo-bar .brand-mark{font-size:1.25rem!important;line-height:1;width:32px;height:auto;min-height:32px}
 .mode-after .scene-picker{flex:1 1 0!important;min-width:0}
 .mode-after .scene-picker>summary{gap:4px}
 .mode-after #current-scene{min-width:0;overflow-wrap:anywhere}
}
""")
replace(S/'index.html','demo.js?v=116','demo.js?v=122')
replace(S/'index.html','evolution.css?v=116c','evolution.css?v=122')
replace(S/'sw.js','stillwork-refinement-45-v3','stillwork-refinement-46-v1')
replace(S/'sw.js','./demo.js?v=116','./demo.js?v=122')
replace(S/'sw.js','./evolution.css?v=116c','./evolution.css?v=122')
old='<button class="data-button" data-action="data" aria-label="書目與資料" title="書目與資料"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM8 4v16M11 8h6M11 12h6"/></svg><span>書目管理</span></button>'
replace(B/'index.html',old,'')
replace(B/'index.html','<button data-action="route" data-view="desk" id="navDesk">已預留</button></nav>','<button data-action="route" data-view="desk" id="navDesk">已預留</button><button class="data-button staff-entry" data-action="data" aria-label="書目與資料" title="書目與資料">管理</button></nav>')
replace(B/'app.js','modal.innerHTML=dialogHeader(title)+body+footer;','modal.innerHTML=(type==="book"?"":dialogHeader(title))+body+footer;\n modal.setAttribute("aria-labelledby",type==="book"?"book-detail-title":"dialogTitle");')
replace(B/'app.js','else if(!opts.keepScroll){requestAnimationFrame(()=>$("#dialogTitle",modal)?.focus());}','else if(!opts.keepScroll){requestAnimationFrame(()=>$(type==="book"?"#book-detail-title":"#dialogTitle",modal)?.focus());}')
replace(B/'app.js','<div class="dialog-body" role="region" aria-label="書籍介紹" tabindex="0"><div class="detail-layout">','<div class="dialog-body" role="region" aria-label="書籍介紹" tabindex="0"><h2 class="book-detail-title" id="book-detail-title" tabindex="-1">\'+esc(b.title)+\'</h2><div class="detail-layout">')
replace(B/'app.js','<div class="detail-copy"><p class="book-category">\'+esc(b.category)+\'</p><h3>\'+esc(b.title)+\'</h3>','<div class="detail-copy"><p class="book-category">\'+esc(b.category)+\'</p>')
replace(B/'app.js','footer(b.available?','footer((b.available?')
replace(B/'app.js','data-action="close">繼續逛書</button>\'),{keepScroll:!reset});','data-action="close">繼續逛書</button>\')+\'<button class="icon-button book-close" data-action="close" aria-label="關閉">\'+closeIcon+\'</button>\'),{keepScroll:!reset});')
append(B/'evolution.css',"""/* Staff work is a quiet member of the existing header navigation. */
.main-nav .staff-entry{border:0;color:var(--muted);padding:8px;min-width:44px;min-height:44px;background:transparent;font-weight:400;line-height:1.5;margin-inline-start:8px}
.book-dialog .book-detail-title{font:500 1.85rem/1.5 var(--serif);margin:0 0 20px;overflow-wrap:anywhere}
.book-dialog .dialog-footer{grid-template-columns:auto minmax(0,1fr) auto;padding:10px 18px;gap:8px}
.book-dialog .dialog-footer .feedback:empty{display:none}
.book-dialog .book-close{width:44px;min-width:44px;min-height:44px;align-self:stretch}
.book-dialog .book-detail-title:focus{outline:none}
@media(max-width:600px){
 #modal.book-dialog{width:100vw;max-width:100vw;max-height:100dvh;height:100dvh;margin:0;border-radius:0}
 .book-dialog>.dialog-body{padding:18px 16px}
 .book-dialog .book-detail-title{font-size:1.3rem;margin-bottom:18px}
 .book-dialog .dialog-footer{padding:8px 10px}
 .book-dialog .dialog-footer .button{padding-inline:8px;min-height:44px;white-space:nowrap}
 .main-nav .staff-entry{margin-inline-start:4px}
}
""")
replace(B/'index.html','evolution.css?v=116','evolution.css?v=122')
replace(B/'sw.js','yebian-refinement-8-v1','yebian-refinement-9-v1')
replace(B/'sw.js','evolution.css?v=116','evolution.css?v=122')
replace(P/'index.html','id="use-photo" class="button primary">用這個方向詢問 <span aria-hidden="true">↗</span>','id="use-photo" class="button primary"><span>用這個方向詢問</span><span aria-hidden="true">↗</span>')
replace(P/'index.html','id="previous-photo">← 上一張</button><button type="button" id="next-photo">下一張 →','id="previous-photo"><span aria-hidden="true">←</span><span>上一張</span></button><button type="button" id="next-photo"><span>下一張</span><span aria-hidden="true">→</span>')
append(P/'evolution.css',"""/* The photo and its reading area use the short viewport; controls share existing rows. */
#photo-dialog .dialog-top{gap:8px}
#photo-dialog #close-photo{gap:8px;white-space:nowrap;min-width:44px}
#photo-dialog #close-photo span{line-height:1}
#photo-dialog #use-photo{gap:8px}
#photo-dialog #use-photo>span:first-child{white-space:nowrap}
#photo-dialog .photo-navigation{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
#photo-dialog .photo-navigation button{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 4px;min-width:44px;min-height:44px;white-space:nowrap}
@media(max-width:600px){
 #photo-dialog{width:calc(100vw - 16px);max-width:none;max-height:calc(100dvh - 16px)}
 #photo-dialog .dialog-top{padding:4px 12px}
 #photo-dialog .detail-copy{padding:16px 14px}
 #photo-dialog .detail-image-wrap img{width:100%;height:auto;max-height:calc(100dvh - 88px);object-fit:contain}
 #photo-dialog #use-photo{padding-inline:10px}
}
@media(max-width:600px) and (max-height:600px){
 #photo-dialog{width:100vw;max-height:100dvh;height:100dvh;margin:0}
}
""")
replace(P/'index.html','evolution.css?v=116','evolution.css?v=122')
replace(P/'sw.js','manri-refinement-11-v1','manri-refinement-12-v1')
replace(P/'sw.js','evolution.css?v=116','evolution.css?v=122')
print('Applied six targeted fixes to new46/9/12 successors only.')
