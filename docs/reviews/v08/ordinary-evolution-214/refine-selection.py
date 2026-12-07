p=ART/'after/docs/demo/refinement-214.css';s=p.read_text().replace('font:500 1rem/1.4 inherit;','font-weight:500;font-size:1rem;line-height:1.4;')
s+='''\n@media(min-width:1000px){
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form{grid-template-columns:minmax(0,1fr) 13rem!important;grid-template-rows:auto auto minmax(15rem,1fr);max-width:60rem!important;padding:2rem!important;gap:1.25rem 2rem!important;border:1px solid #d3d7cc!important;box-shadow:0 8px 26px #273d3508!important}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-heading{grid-area:1/1/2/3!important}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-subject{grid-area:2/1/3/2!important}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-message{grid-area:3/1/4/2!important}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-contact{grid-area:2/2/4/3!important;display:flex!important;gap:1.2rem!important;align-self:start}
}
body.mode-after.design-a #document-preview{width:100%;max-width:none;margin-inline:0}
'''
p.write_text(s)
b=ART/'alternative-b/docs/demo/refinement-214.css';t=b.read_text();t+='''\n@media(min-width:1000px){
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form{display:flex!important;max-width:38rem!important;padding:2rem 0!important}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-contact{display:grid!important;grid-template-columns:1fr 1fr!important;width:100%;padding:0;border:0}
 body.mode-after.design-a .editor-workspace{grid-template-columns:minmax(0,1fr) 12rem!important;grid-template-rows:8rem minmax(0,1fr)!important}
 body.mode-after.design-a .notes-panel{grid-area:1/1/2/3!important;display:flex!important;flex-direction:row!important;max-height:8rem!important}
 body.mode-after.design-a .editor-panel{grid-area:2/1/3/2!important}
 body.mode-after.design-a .outline{grid-area:2/2/3/3!important}
}
body.mode-after.design-a #document-preview{width:100%;max-width:none;margin-inline:0}
''';b.write_text(t)
for fn in ['app.js','styles.css']:shutil.copy2(ART/'alternative-b'/paths['morrow']/fn,ART/'after'/paths['morrow']/fn)
f=ART/'after'/paths['photography']/'app.js';s=f.read_text().replace("$('save-followup')?.focus({preventScroll:true});","$('followup-notes')?.focus({preventScroll:true});");f.write_text(s)
f=ART/'after'/paths['bookshop']/'app.js';s=f.read_text().replace('deskFeedback.error=true;renderReservations();return;','deskFeedback.short="";deskFeedback.error=true;renderReservations();return;').replace('const next=workspace();\n if(bookEditingId)', 'const next=workspace(),savedId=bookEditingId||"book-"+next.nextBook;\n if(bookEditingId)').replace('announce("書目已儲存");','announce("書目已儲存");requestAnimationFrame(()=>document.querySelector(\'[data-action="edit-book"][data-id="\'+savedId+\'"]\')?.focus());');f.write_text(s)
for k in paths:
 f=ART/'after'/paths[k]/'sw.js';s=f.read_text().replace('ordinary-214-v2','ordinary-214-v3').replace('ordinary-214-alternative','ordinary-214-v3');f.write_text(s)
print('FIXED')