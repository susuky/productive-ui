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
