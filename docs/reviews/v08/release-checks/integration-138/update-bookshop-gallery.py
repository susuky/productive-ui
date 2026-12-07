from pathlib import Path
import json, shutil, difflib
from datetime import datetime, timezone
repo=Path('/home/nvidia/ping/productive-ui')
D=repo/'docs/reviews/v08/release-checks/integration-138'
E=repo/'evidence/v08/release-checks/integration-138'
changes=[]
def change(rel, replacements):
    p=repo/rel
    before=p.read_text()
    after=before
    for old,new,count in replacements:
        if after.count(old)!=count:
            raise RuntimeError(f'{rel}: expected {count} occurrences of {old!r}; found {after.count(old)}')
        after=after.replace(old,new)
    for folder,body in [('gallery-source-before',before),('gallery-source-after',after)]:
        dst=E/folder/rel; dst.parent.mkdir(parents=True,exist_ok=True); dst.write_text(body)
    p.write_text(after)
    changes.append({'path':rel,'before':before,'after':after})
change('docs/work/index.html',[
 ('plain-brief-bookshop/refinement-9/','plain-brief-bookshop/refinement-10/',2),
 ('assets/bookshop9.jpg','assets/bookshop10.jpg',1),
])
change('docs/studies/plain-brief-bookshop/index.html',[
 ('assets/bookshop9.jpg','assets/bookshop10.jpg',3),
 ('href="refinement-9/"','href="refinement-10/"',2),
 ('packages/bookshop-refinement-9-offline.zip','packages/bookshop-refinement-10-offline.zip',1),
 ('Current refinement8 keeps the original illustrated covers, readable long titles and pickup details. Owner settings sit in the existing footer. Complete reservations and unfinished drafts survive native transfer, TXT delivery and a whole-browser offline restart. The downloadable app also passes extracted-file offline use. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-116/report.md">Matched alternatives and complete native replay</a>.',
  'Refinement10 keeps the illustrated shelf and places browsing, pickup and catalogue management in the existing navigation. Pickup dates and names remain separate with doubled text, while long book titles and reservation notes use the full mobile width. Complete reservations and unfinished drafts survive native transfer, TXT delivery and a whole-browser offline restart. The downloadable app passes extracted-file offline import and reopening. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-132/report.md">Matched alternatives and complete native replay</a>.',1),
 ('<section><h2>Inspect the complete work.</h2>',
  '<section><h2>Inspect the complete work.</h2><p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-132/report.md">Refinement10</a> resolves the pickup-date collision and staff-label findings from cold129. The matched pickup view changes a 17px overlap to a 16px gap with doubled text, and keeps the full book title, note and actions across the mobile row. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-138/README.md">Release replay and the complete local package</a> preserve the original full native data and cold offline workflow.</p>',1),
])
source=E/'gallery/bookshop10-first-1440.jpg'
target=repo/'docs/work/assets/bookshop10.jpg'
if target.exists(): raise RuntimeError('new gallery asset already exists')
shutil.copyfile(source,target)
patch=''.join(''.join(difflib.unified_diff(c['before'].splitlines(True),c['after'].splitlines(True),fromfile='a/'+c['path'],tofile='b/'+c['path'])) for c in changes)
(D/'bookshop10-public-surface.patch').write_text(patch)
(E/'bookshop10-public-surface.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'sourceFirstView':str(source.relative_to(repo)),'galleryAsset':str(target.relative_to(repo)),'copiedByteExact':source.read_bytes()==target.read_bytes(),'changedFiles':[c['path'] for c in changes],'originalReviewsUnchanged':True},indent=2)+'\n')
print(json.dumps({'changed':[c['path'] for c in changes],'galleryBytes':target.stat().st_size,'sourceCopyExact':source.read_bytes()==target.read_bytes()}))
