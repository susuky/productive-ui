from pathlib import Path
import shutil,json
base=Path('.artifacts/ordinary-polish-254')
candidate=base/'candidate'
changed=[]
def edit(relative,fn):
 p=candidate/relative
 original=p.read_text()
 updated=fn(original)
 if updated==original:raise RuntimeError('No edit: '+relative)
 pre=Path('evidence/v08/ordinary-polish-254/preimages')/relative
 pre.parent.mkdir(parents=True,exist_ok=True)
 if not pre.exists():shutil.copy2(base/'baseline'/relative,pre)
 p.write_text(updated)
 changed.append(relative)
def replace(s,old,new):
 if s.count(old)!=1:raise RuntimeError('Expected one native match: '+old[:80])
 return s.replace(old,new)
edit('docs/studies/plain-brief-photography/index.html',lambda s:replace(replace(s,'<button id="studio-add-current" type="button" class="button secondary">收進目前草稿</button>','<button id="studio-open-inquiry" type="button" class="button primary">新詢問</button>'),'<div><button id="studio-export"','<div><button id="studio-add-current" type="button">收進目前草稿</button><button id="studio-export"'))
helper="""function currentDraftCollected(){
 return studio.inquiries.some(({inquiry})=>fields.every(key=>inquiry[key]===draft[key])&&
  inquiry.references.length===draft.references.length&&inquiry.references.every((id,index)=>id===draft.references[index])&&
  inquiry.clientReferences.length===draft.clientReferences.length&&inquiry.clientReferences.every((file,index)=>file.id===draft.clientReferences[index].id));
}
function updateStudioInquiryAction(){
 $('studio-open-inquiry').textContent=hasContent()&&!currentDraftCollected()?'繼續草稿':'新詢問';
}
function openStudioInquiry(){
 if(!hasContent()||currentDraftCollected()){
  const previous=draft;
  draft={...blank(),studio:{...previous.studio}};
  if(!save({edited:false})){draft=previous;setSaveStatus();return;}
  renderGallery();populateForm();renderSummary();
 }
 location.hash='inquiry';
}
"""
def app(s):
 s=replace(s,'function renderStudio(){',helper+'function renderStudio(){')
 s=replace(s,'  renderStudioList();renderStudioDetail();','  updateStudioInquiryAction();renderStudioList();renderStudioDetail();') if '  renderStudioList();renderStudioDetail();' in s else replace(s,' renderStudioList();renderStudioDetail();',' updateStudioInquiryAction();renderStudioList();renderStudioDetail();')
 s=replace(s,"$('studio-add-current').addEventListener('click',()=>{if(!hasContent()){studioMessage('先整理一份拍攝詢問，或匯入客戶寄來的詢問。');return;}addStudioInquiry(draft);});","$('studio-open-inquiry').addEventListener('click',openStudioInquiry);\n$('studio-add-current').addEventListener('click',()=>{$('studio-transfer').open=false;if(!hasContent()){studioMessage('先整理一份拍攝詢問，或匯入客戶寄來的詢問。');return;}addStudioInquiry(draft);});")
 return s
edit('docs/studies/plain-brief-photography/app.js',app)
edit('docs/studies/plain-brief-photography/evolution.css',lambda s:s+"""
/* The original portrait keeps the three faces and the shared activity in view. */
@media(max-width:600px){
 .hero .hero-photo img{aspect-ratio:4/3;object-position:50% 18%}
 .hero .hero-copy{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 16px}
 .hero .hero-copy h1{grid-column:1;grid-row:1;font-size:1.75rem;line-height:1.3}
 .hero .hero-copy>.button{grid-column:2;grid-row:1;justify-self:end;padding-inline:14px}
 .hero-description{grid-column:1/-1;grid-row:2}
}
@media(max-width:360px){
 .hero .hero-copy{gap:12px}
 .hero .hero-copy h1{font-size:1.5rem}
 .hero .hero-copy>.button{font-size:.8125rem;padding-inline:10px}
}
""")
edit('docs/demo/refinement-214.css',lambda s:s+"""
/* A legible close control belongs to the dark original-image surface. */
#note-original-dialog #note-original-close{display:grid;place-items:center;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border:1px solid #aab8ae;background:#f6f5ed;color:#273b33;font:400 2rem/1 Arial,sans-serif}
#note-original-dialog #note-original-close:hover{background:#fff}
#note-original-dialog #note-original-close:focus-visible{outline:3px solid #f3c487;outline-offset:3px}
/* The first conversation has one working sheet and a usable contact column. */
@media(min-width:1000px){
 body.mode-after.design-a.empty-conversations .conversation-entry{background:#f0eee5}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form{max-width:64rem!important;grid-template-columns:minmax(0,1fr) 16rem!important;grid-template-rows:auto auto minmax(16rem,auto);padding:2rem!important;gap:1.4rem 2rem!important;border:1px solid #d4d4c7!important;border-radius:3px;box-shadow:0 8px 30px #273d3508!important;background:#fffef9}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-heading{padding-bottom:1.25rem}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-heading h1{font-size:2.5rem!important}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-subject input{font:400 1.4rem/1.5 Georgia,serif;letter-spacing:-.02em;background:#fffef9}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-message textarea{height:clamp(16rem,30dvh,22rem)!important;min-height:16rem!important;max-height:none!important;background:#fffef9}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-contact{border:0;border-radius:3px;padding:1.25rem;background:#e8ebe2}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-contact input{background:#fffef9}
}
""")
old='<div class="quantity-field"><div class="quantity-label"><label for="quantity">Copies</label><button id="compare" class="compare-trigger" type="button">Compare</button></div><input id="quantity" name="quantity" type="number" min="25" max="2000" step="1" required inputmode="numeric"></div>'
new='<div class="quantity-field"><label for="quantity">Copies</label><div class="quantity-control"><input id="quantity" name="quantity" type="number" min="25" max="2000" step="1" required inputmode="numeric"><button id="compare" class="compare-trigger" type="button">Compare</button></div></div>'
edit('docs/studies/morrow-press/index.html',lambda s:replace(s,old,new))
edit('docs/studies/morrow-press/styles.css',lambda s:s+"""
/* Compare shares the copies input's row and keeps its own complete touch target. */
.quantity-field{display:flex;flex-direction:column;gap:.45rem}
.quantity-control{display:grid;grid-template-columns:minmax(4.5rem,1fr) auto;gap:.4rem;align-items:stretch}
.quantity-control #quantity{width:100%;min-width:0;font-size:1.25rem;font-variant-numeric:tabular-nums}
.quantity-control .compare-trigger{min-width:44px;min-height:44px;padding:.5rem .6rem;border:1px solid var(--rule);border-radius:4px;background:var(--field);font-size:.8125rem;line-height:1.3;text-decoration:none}
.quantity-control .compare-trigger:hover{background:var(--desk);border-color:var(--plum)}
""")
for p,old,new in [('docs/demo/sw.js','stillwork-canonical-246-v1','stillwork-canonical-254-v1'),('docs/studies/plain-brief-photography/sw.js','manri-canonical-238-v1-246','manri-canonical-254-v1'),('docs/studies/morrow-press/sw.js','morrow-press-current-238-246','morrow-press-current-254')]:
 edit(p,lambda s,o=old,n=new:replace(s,o,n))
Path('evidence/v08/ordinary-polish-254/changed-files.json').write_text(json.dumps(changed,indent=2))
print(json.dumps({'changed':changed},indent=2))
