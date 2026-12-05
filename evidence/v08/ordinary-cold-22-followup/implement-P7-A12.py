from pathlib import Path
import json
ROOT=Path('/home/nvidia/ping/productive-ui')
p=ROOT/'docs/studies/plain-brief-pottery/refinement-7/app'
s=(p/'app.js').read_text()
s=s.replace('class="icon-button" data-action="class-menu"','class="icon-button manage-button" data-action="class-menu"')
s=s.replace('class="icon-button" data-action="person-menu"','class="icon-button manage-button" data-action="person-menu"')
s=s.replace("aria-expanded=\"false\">'+icon('more')+'</button>'","aria-expanded=\"false\">管理</button>'")
s=s.replace("aria-expanded=\"false\">'+icon('more')+'</button></div>'","aria-expanded=\"false\">管理</button></div>'")
start=s.index('const titleMarkup=')
end=s.index('\nconst registrationButton=',start)
s=s[:start]+"""const titleMarkup=c.title.length>24?'<div class="long-course-title"><h1 id="detail-title" class="detail-title" tabindex="-1"><button type="button" class="course-title-button" data-action="course-name" aria-haspopup="dialog" aria-label="查看完整課程名稱：'+esc(c.title)+'"><span class="course-title-preview">'+esc(c.title)+'</span>'+icon('down')+'</button></h1></div>':'<h1 id="detail-title" class="detail-title" tabindex="-1">'+esc(c.title)+'</h1>';"""+s[end:]
s=s.replace("(n?roster(c,enrolled(c),'enrolled'):'<div class=\"empty-roster\">尚無報名</div>')","(n?roster(c,enrolled(c),'enrolled'):w?'':'<div class=\"empty-roster\">尚無報名</div>')")
mark='function modalShell('
helper="""function openCourseName(){
 const c=selected();if(!c)return;
 modalOpener=document.activeElement;modalMode={kind:'course-name',key:''};
 modal.innerHTML='<div class="course-name-view"><header class="modal-header"><h2 id="modal-title">完整課名</h2><button type="button" class="icon-button" data-action="close-dialog" aria-label="返回名單">'+icon('close')+'</button></header><div class="modal-body" tabindex="0"><p class="full-course-name">'+esc(c.title)+'</p></div></div>';
 modal.showModal();$('.modal-body',modal).focus();
}
"""
s=s.replace(mark,helper+mark,1)
s=s.replace("const opener=modalOpener;modalMode=null;modal.close();renderDetail();","const opener=modalOpener,readingName=modalMode?.kind==='course-name';modalMode=null;modal.close();if(!readingName)renderDetail();")
s=s.replace("if(action==='add-registration')openPerson();if(action==='close-dialog')closeModal();","if(action==='add-registration')openPerson();if(action==='course-name')openCourseName();if(action==='close-dialog')closeModal();")
(p/'app.js').write_text(s)
css="""
/* Refinement 7: name the existing actions and keep the roster in place. */
.manage-button{font-size:.875rem;line-height:1.5;font-weight:550;padding:8px;min-height:44px;color:var(--accent);white-space:nowrap}
.roster .action-col{width:calc(2em + 24px)}
.wait-box .roster.has-promotion .action-col{width:calc(6em + 36px)}
#enrolled-roster:empty+.wait-section{margin-top:0}
.long-course-title .detail-title{display:block;overflow:visible}
.course-title-button{display:flex;align-items:flex-start;gap:10px;width:100%;min-width:0;padding:0;border:0;background:transparent;color:inherit;text-align:left;font:inherit;letter-spacing:inherit;line-height:inherit;cursor:pointer}
.course-title-preview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;flex:1;min-width:0}
.course-title-button svg{width:18px;height:18px;flex:none;margin-top:.45em;color:var(--accent)}
.course-title-button:hover .course-title-preview{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.15em}
#modal:has(.course-name-view){width:min(720px,calc(100vw - 24px))}
.course-name-view{display:flex;flex-direction:column;max-height:calc(100dvh - 26px)}
.course-name-view .modal-body{padding-bottom:26px}
.full-course-name{font-family:var(--font-title);font-size:2.125rem;line-height:1.35;font-weight:600;letter-spacing:.015em;overflow-wrap:anywhere;margin:0}
@media(max-width:900px){.full-course-name{font-size:1.75rem;line-height:1.4}.detail-actions .manage-button{padding-inline:6px}}
@media(max-width:360px){.full-course-name{font-size:1.65rem}}
"""
(p/'styles.css').write_text((p/'styles.css').read_text()+css)
sw=p/'sw.js';sw.write_text(sw.read_text().replace('tujian-offline-refinement-6','tujian-offline-refinement-7'))
a=ROOT/'docs/studies/current-input/new-product/refinement-12/app'
s=(a/'index.html').read_text()
s=s.replace('<button type="button" id="closeForm" class="icon-button" aria-label="關閉並保留草稿"><svg aria-hidden="true"><use href="#i-close"/></svg></button>','<button type="button" id="closeForm" class="pause-draft" aria-label="先放著並保留草稿">先放著</button>')
s=s.replace('<button type="button" id="keepDraft" class="secondary">先放著</button>','')
(a/'index.html').write_text(s)
s=(a/'app.js').read_text().replace("$('#keepDraft').addEventListener('click',()=>closeForm());\n",'')
(a/'app.js').write_text(s)
(a/'styles.css').write_text((a/'styles.css').read_text()+"""
/* Refinement 12: one clear pause action; saving keeps the existing footer. */
#noteDialog .dialog-head{gap:12px}
#noteDialog .pause-draft{flex:none;min-height:44px;padding:8px 6px;border:0;background:transparent;color:var(--forest);font:inherit;font-size:.875rem;line-height:1.4;white-space:nowrap;border-radius:5px;cursor:pointer}
#noteDialog .pause-draft:hover{background:var(--wash)}
""")
sw=a/'sw.js';sw.write_text(sw.read_text().replace('aftertaste-offline-refinement-11','aftertaste-offline-refinement-12'))
ev=ROOT/'evidence/v08/ordinary-cold-22-followup'
prov=json.loads((ev/'input-provenance.json').read_text())
prov['read_files']+=['docs/studies/plain-brief-pottery/refinement-6/app/'+n for n in ['index.html','app.js','styles.css','sw.js']]+['docs/studies/current-input/new-product/refinement-11/app/'+n for n in ['index.html','app.js','styles.css','sw.js']]+['docs/studies/plain-brief-gear/refinement-5/app/sw.js']
(ev/'input-provenance.json').write_text(json.dumps(prov,ensure_ascii=False,indent=2))
print('P7 and A12 scoped changes written.')
