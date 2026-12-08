from pathlib import Path
import json,re
repo=Path('/home/nvidia/ping/productive-ui')
W=repo/'.artifacts/integration-318-exact-source'
D=repo/'docs/reviews/v08/interface-refinement-319'
E=repo/'evidence/v08/interface-refinement-319'
changed=[]
def update(rel,transform):
 p=W/rel
 original=p.read_text()
 revised=transform(original)
 assert revised!=original, rel
 dest=D/'source/before'/rel
 dest.parent.mkdir(parents=True,exist_ok=True)
 assert not dest.exists(), str(dest)
 dest.write_text(original)
 p.write_text(revised)
 changed.append(rel)
stillwork=r"""
/* 319: the action stays compact and the first message enters the first screen. */
body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-heading h1{flex:1 1 10ch;min-width:0;overflow-wrap:break-word}
body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-actions{flex:0 0 auto}
body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-heading .btn{min-width:4.5em}
@media(max-width:760px){
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-heading{padding:12px 20px!important;flex-wrap:wrap;gap:8px 12px}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-contact{display:flex!important;flex-direction:column;gap:8px!important;padding:12px 20px}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-contact label{display:grid;grid-template-columns:4em minmax(0,1fr);align-items:center;gap:12px}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-contact input{margin-top:0;padding:8px 10px;min-height:44px}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-subject{padding:16px 20px 8px}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-message{padding:12px 20px 24px}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-subject input{padding:8px 0;margin-top:4px}
 body.mode-after.direction-b.design-a.empty-conversations #inbox-start-form .entry-message textarea{min-height:6lh!important;padding:12px}
}
"""
update('docs/demo/refinement-309.css',lambda s:s+stillwork)
old='<button class="btn primary" type="submit">Save conversation</button>'
new='<button class="btn primary" type="submit" aria-label="Save conversation">Save</button>'
update('docs/demo/demo.js',lambda s:s.replace(old,new,1))
update('docs/studies/plain-brief-photography/studio.css',lambda s:s+'\n/* 319: both complete captions balance across the narrow photograph. */\n.studio-start-photos figcaption{text-wrap:balance}\n')
bookshop=r"""
/* 319: the book, price and reservation share the narrow first view. */
@media(max-width:760px){
 #bookGrid .book.featured{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);grid-template-rows:auto auto auto auto;gap:4px 14px;padding:16px;align-items:start}
 #bookGrid .book.featured>.cover-button{grid-column:1;grid-row:1/4;width:100%;min-width:0;align-self:start}
 #bookGrid .book.featured>.book-details{display:contents}
 #bookGrid .book.featured .book-category{grid-column:2;grid-row:1;margin:0}
 #bookGrid .book.featured .book-title-button{grid-column:2;grid-row:2;margin:0;min-width:0;min-height:44px;line-height:1.45;overflow-wrap:break-word;text-wrap:balance}
 #bookGrid .book.featured .book-author{grid-column:2;grid-row:3;margin:0}
 #bookGrid .book.featured .book-footer{grid-column:1/-1;grid-row:4;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 12px;margin-top:10px;padding-top:10px;border-top:1px solid #bac5af}
 #bookGrid .book.featured .reserve-button{min-height:44px}
}
"""
update('docs/studies/plain-brief-bookshop/refinement-18/evolution.css',lambda s:s+bookshop)
rendered=(E/'borrowed-default-rendered-main.html').read_text()
assert 'T01' in rendered and '伸縮鋁梯' in rendered
update('docs/studies/borrowed-workshop/candidate-v2/index.html',lambda s:re.sub(r'(<main\b[^>]*>)[\s\S]*?(</main>)',lambda m:m.group(1)+'\n'+rendered+'\n'+m.group(2),s,count=1))
for rel in ['docs/demo/sw.js','docs/studies/plain-brief-photography/sw.js','docs/studies/plain-brief-bookshop/refinement-18/sw.js','docs/studies/borrowed-workshop/candidate-v2/sw.js']:
 update(rel,lambda s:s.replace('refinement309','refinement319'))
# Existing asset URLs and service-worker lists move together.
for rel in ['docs/demo/index.html','docs/studies/plain-brief-photography/index.html','docs/studies/plain-brief-bookshop/refinement-18/index.html']:
 update(rel,lambda s:s.replace('v=309','v=319').replace('evolution.css?v=233','evolution.css?v=319'))
for rel in ['docs/demo/sw.js','docs/studies/plain-brief-photography/sw.js','docs/studies/plain-brief-bookshop/refinement-18/sw.js']:
 p=W/rel
 p.write_text(p.read_text().replace('v=309','v=319').replace('evolution.css?v=233','evolution.css?v=319'))
(E/'changed-files.json').write_text(json.dumps(changed,indent=2)+'\n')
print(json.dumps({'changed':len(changed),'paths':changed,'borrowedInitialHtmlBytes':len(rendered.encode())}))
