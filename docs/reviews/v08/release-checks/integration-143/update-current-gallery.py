#!/usr/bin/env python3
"""Publish four matched actual-build Kanso pairs, current product covers and accurate counts."""
from pathlib import Path
from datetime import datetime,timezone
import json,shutil,difflib
from PIL import Image
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-143';E=R/'evidence/v08/release-checks/integration-143'
source=E/'matched-gallery-final';destination=R/'docs/cases/products/kanso/v08/iteration-140'
record=json.loads((source/'matched-state.json').read_text())
assert len(record['observations'])==8 and all(x['fullMainTextEqual'] and not x['pageErrors'] for x in record['observations'])
assert len({x['fullMainText'] for x in record['observations']})==1
assert len({tuple(x['parentOrder']) for x in record['observations']})==1
assert not destination.exists()
datafile=R/'docs/cases/product-data.js';original=datafile.read_text()
cases=json.loads(original[len('export const cases = '):].strip().removesuffix(';'))
historical={x['id']:json.loads(json.dumps(x['views'])) for x in cases}
assert sum(len(x) for x in historical.values())==451
pairs=[('desktop',1440,960,'Complete writing workspace · desktop'),('short',390,480,'Complete title and writing · short phone'),('desktop-text200',1440,960,'Notebook and writing · desktop, 2× text'),('short-text200',390,480,'Complete title and writing · short phone, 2× text')]
for key,w,h,label in pairs:
 for stage in ['before','after']:assert Image.open(source/(stage+'-'+key+'.jpg')).size==(w,h)
destination.mkdir(parents=True);views=[]
for i,(key,w,h,label) in enumerate(pairs,1):
 images={}
 for stage in ['before','after']:
  src=source/(stage+'-'+key+'.jpg');dst=destination/(str(i).zfill(2)+'-'+stage+'.jpg')
  shutil.copyfile(src,dst);assert src.read_bytes()==dst.read_bytes();images[stage]=str(dst.relative_to(R/'docs/cases'))
 views.append({'id':'kanso-evolution140-'+key,'label':label,'width':w,'height':h,'description':label,'beforeRevision':'Actual Kanso126 frontend integrated in133','afterRevision':'Actual Kanso140 frontend integrated in143, with the preserved concurrent source changes','note':'Both actual builds import the identical complete native workspace and select the same 2,650-character note. Viewport, notebook order, scroll position and actual text scale match. Root font16px and zoom1; rendered font and finite line-height measurements are retained.','originalBefore':str((source/('before-'+key+'.jpg')).relative_to(R)),'originalAfter':str((source/('after-'+key+'.jpg')).relative_to(R)),**images})
item=next(x for x in cases if x['id']=='kanso')
deployment=json.loads((E/'deployment/deployment.json').read_text())
item.update(report='products/kanso/v08/iteration-140/README.md',task='Find a note, keep writing and carry the complete workspace offline.',beforeCommit='Actual integrated126 for every matched view',afterCommit='Actual integrated140; TypeScript and production build passed; published '+deployment['publishedAt'],capture='Four new pairs use both actual frontend builds with one identical complete native workspace and selected note. All451 preceding paired views retain their original objects and images.',changes=['Keep complete long titles in a compact notebook, list and writing composition.','Give writing more space on a short phone and keep the existing location switcher and final menu action usable with doubled text.','Preserve descendant notes and their order when a parent notebook is opened after a whole-browser offline restart.'],checks=['Four normal desktop list rows shrink from752px to516px. The same four rows with2× text shrink from2108px to1708px.','On a390×480 screen, the full-title body begins at156.30px with normal text and315.59px with2× text, down from245.56px and622.88px.','Complete native replay preserves10 current documents,17 versions and two exact PNG attachments through real middle edits, whole-browser cold offline use and fresh import.'],kept='The calm green navigation, original full note content, existing native editor, notebooks, shortcuts and daily writing workflows.',iteration='Compact complete titles, usable short-phone writing and consistent offline notebooks.',method='Both actual frontend builds import the same native archive into isolated workspaces. Complete text, selection, notebook order and viewing conditions are recorded for each pair. Native binary comparisons and independent reviews are separate linked evidence.',review='Cold135 evaluated the preceding integrated126 at92/100: daily adoption Yes, world-class No under its original rubric. Evolution140 addresses its four findings. Fresh cold150 is evaluating actual integrated140 with an independently preregistered workload.')
item['views']=views+item['views'];item['defaultViews']={'desktop':views[0]['id'],'phone':views[1]['id']}
for link in item['evidence']:
 if link['label'].startswith('Latest '):link['label']='Earlier '+link['label'][7:]
item['evidence']=[{'label':'Kanso140 actual source, deployment and affected-layout replay','href':'../reviews/v08/release-checks/integration-143/README.md'},{'label':'Kanso140 complete implementation and original attempts','href':'../reviews/v08/kanso-evolution-140/handoff.md'},{'label':'Kanso140 complete native binary and raw-difference report','href':'../reviews/v08/kanso-evolution-140/native-data-report.md'},{'label':'Cold135 sealed judgment of preceding integrated126:92/100','href':'../reviews/v08/kanso-cold-135/phase1-report.md'}]+item['evidence']
for other in cases:
 assert (other['views'][4:] if other['id']=='kanso' else other['views'])==historical[other['id']]
changes=[]
def save_change(rel,after):
 p=R/rel;before=p.read_text()
 target=E/'gallery-source-before'/rel;target.parent.mkdir(parents=True,exist_ok=True);assert not target.exists();target.write_text(before)
 assert p.read_text()==before;p.write_text(after)
 out=E/'gallery-source-after'/rel;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(after)
 changes.append((rel,before,after))
save_change('docs/cases/product-data.js','export const cases = '+json.dumps(cases,ensure_ascii=False,indent=2)+';\n')
work=(R/'docs/work/index.html').read_text()
for old,new in [('assets/atlas120.png','assets/atlas127.jpg'),('assets/kanso113-writing.png','assets/kanso140-writing.jpg')]:
 assert work.count(old)==1;work=work.replace(old,new)
save_change('docs/work/index.html',work)
for src,dst in [(R/'docs/cases/products/atlas/v08/iteration-139/01-after.jpg',R/'docs/work/assets/atlas127.jpg'),(source/'after-desktop.jpg',R/'docs/work/assets/kanso140-writing.jpg')]:
 assert not dst.exists();shutil.copyfile(src,dst);assert src.read_bytes()==dst.read_bytes()
for rel,old,new in [('README.md','Six-product catalogue: 447 paired views','Six-product catalogue: 455 paired views'),('README.zh-TW.md','六個產品、447 組前後對比','六個產品、455 組前後對比'),('docs/compare/index.html','447 matched real-product views','455 matched real-product views')]:
 text=(R/rel).read_text();assert text.count(old)==1;save_change(rel,text.replace(old,new))
bookrel='docs/studies/plain-brief-bookshop/index.html';book=(R/bookrel).read_text()
assert book.count('ordinary-evolution-141/report.md')==2
save_change(bookrel,book.replace('ordinary-evolution-141/report.md','ordinary-evolution-141/handoff.md'))
(D/'current-gallery.patch').write_text(''.join(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel)) for rel,before,after in changes))
(destination/'README.md').write_text("""# Kanso — complete titles and usable writing space

Four matched pairs use the actual integrated126 and integrated140 frontend builds. Both start from the same complete native archive, select the same 2,650-character note, retain the same notebook order and use identical viewport, scroll and text conditions.

| View | Before | After |
| --- | --- | --- |
| Four desktop list rows, normal text | 752px | 516px |
| Four desktop list rows, actual doubled text | 2,108px | 1,708px |
| Short-phone body start, normal text | 245.56px | 156.30px |
| Short-phone body start, actual doubled text | 622.88px | 315.59px |

The independent complete native replay includes 10 current document binaries, 17 version binaries and two PNG attachments. All original 16 versions remain; a real online Save adds one. Whole-browser/runtime cold startup happens with network offline before first navigation; meaningful offline edits, native export and fresh import preserve the entire workload. Parent notebooks retain all four descendant notes in their original order.

[Actual integration and deployment](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-143/README.md) · [Implementation and attempts](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-evolution-140/handoff.md) · [Full native comparisons](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-evolution-140/native-data-report.md) · [Exact matched state and text](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-143/matched-gallery-final/matched-state.json)

The first capture attempt stopped at a text-measurement assertion. The original helper counted closed-details descendants whose layout boxes existed but whose text was not rendered; all 19 mismatches had empty rendered text. Full diagnostics remain. The final captures measure rendered elements with checkVisibility, retain root16px and zoom1, and verify every measured font and finite line height at2×. The same already-imported before workspace was resumed; the product code and native fixture were unchanged.

The sealed cold13592/100 belongs to the preceding integrated126. Fresh cold150 uses its own workload and rubric against integrated140; its judgment is recorded independently.
""")
result={'at':datetime.now(timezone.utc).isoformat(),'newPairCount':4,'historicalPairCount':451,'currentPairCount':sum(len(x['views']) for x in cases),'allHistoricalViewsPreserved':True,'matchedSource':str((source/'matched-state.json').relative_to(R)),'changedFiles':[x[0] for x in changes],'rootViewedAllEightMatchedFrames':True,'sourceAndCopiedImagesByteEqual':True}
(E/'current-gallery-update.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('CURRENT_GALLERY_UPDATED',json.dumps(result),flush=True)
