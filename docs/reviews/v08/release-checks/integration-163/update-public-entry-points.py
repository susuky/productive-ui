#!/usr/bin/env python3
"""Point the public ordinary-product entry points at the frozen156 successors."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,json,os,shutil,re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-163'
E=R/'evidence/v08/release-checks/integration-163'
assert json.loads((E/'canonical-integration.json').read_text())['passed']
assert json.loads((E/'bookshop12-portable/verification.json').read_text())['pass']
paths=[R/'docs/work/index.html',R/'docs/studies/plain-brief-bookshop/index.html']
pre=E/'publication-preimages';post=E/'publication-postimages'
for path in paths:
 target=pre/path.relative_to(R);assert not target.exists();target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,target)
images=[
 (E/'bookshop12-first-shelf-desktop.png',R/'docs/work/assets/bookshop12.png'),
 (R/'evidence/v08/ordinary-evolution-156/after-still-documents-1440-960-text1.png',R/'docs/work/assets/stillwork49.png'),
 (R/'evidence/v08/ordinary-evolution-156/after-photo-home-1440-960-text1.png',R/'docs/work/assets/manri15.png')]
for source,target in images:
 assert not target.exists();os.link(source,target)
work=paths[0].read_text()
work=work.replace('plain-brief-bookshop/refinement-11/','plain-brief-bookshop/refinement-12/').replace('assets/bookshop11.jpg','assets/bookshop12.png').replace('assets/stillwork48.png','assets/stillwork49.png').replace('assets/manri11.jpg','assets/manri15.png')
work=work.replace("Stillwork's complete multilingual document, note navigation and available writing space","Stillwork's complete multilingual manuscript with a compact document index")
paths[0].write_text(work)
text=paths[1].read_text()
text=text.replace('href="refinement-11/"','href="refinement-12/"').replace('bookshop-refinement-11-offline.zip','bookshop-refinement-12-offline.zip').replace('work/assets/bookshop11.jpg','work/assets/bookshop12.png')
old=re.search(r'<p>Refinement11 keeps[\s\S]*?</p>',text).group(0)
new='<p>Refinement12 keeps the illustrated shelf and moves the reservation desk closer to the work. On a short phone with doubled text, the first reservation begins at 282px instead of 500.9px. The existing status controls become a native selector; complete book names open their full details. Real middle-of-text edits, one-step Undo/Redo, complete receipts and unfinished drafts survive native transfer and a whole-browser offline restart. The downloadable app passes extracted-file offline import and reopening. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-156/handoff.md">Matched alternatives and complete native replay</a>.</p>'
text=text.replace(old,new,1)
anchor='<section><h2>Inspect the complete work.</h2>'
new_section='<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-156/validation.md">Refinement12 original inputs, corrected native validation and retained failures</a> include 11 full books, two reservations, an unfinished cart and both actual receipt downloads. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-163/README.md">Canonical integration and complete 12-file local package</a> keep the frozen source and prior versions available. Fresh reviewer162 is evaluating the current build independently.</p>'
assert text.count(anchor)==1;text=text.replace(anchor,anchor+new_section,1)
paths[1].write_text(text)
patch=[]
for path in paths:
 target=post/path.relative_to(R);target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,target)
 patch.extend(difflib.unified_diff((pre/path.relative_to(R)).read_text().splitlines(True),path.read_text().splitlines(True),fromfile='a/'+str(path.relative_to(R)),tofile='b/'+str(path.relative_to(R))))
(D/'public-entry-points.patch').write_text(''.join(patch))
result={'at':datetime.now(timezone.utc).isoformat(),'paths':[str(p.relative_to(R)) for p in paths],
 'images':[{'source':str(a.relative_to(R)),'public':str(b.relative_to(R))} for a,b in images],
 'products':['Stillwork49','Bookshop12','MANRI15'],'portableBookshopBytes':567128,
 'priorVersionsAndNativeEvidenceRetained':True,'scoresReassigned':False}
(E/'public-entry-points.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
