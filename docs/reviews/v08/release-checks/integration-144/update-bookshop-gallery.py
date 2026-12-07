from pathlib import Path
import json,shutil,difflib
from datetime import datetime,timezone
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-144'
E=R/'evidence/v08/release-checks/integration-144'
changes=[]
def change(rel,replacements):
 p=R/rel;before=p.read_text();after=before
 for old,new,count in replacements:
  assert after.count(old)==count,(rel,old,after.count(old),count)
  after=after.replace(old,new)
 for name,content in [('gallery-source-before',before),('gallery-source-after',after)]:
  out=E/name/rel;out.parent.mkdir(parents=True,exist_ok=True);assert not out.exists();out.write_text(content)
 assert p.read_text()==before
 p.write_text(after);changes.append({'path':rel,'before':before,'after':after})
change('docs/work/index.html',[
 ('plain-brief-bookshop/refinement-10/','plain-brief-bookshop/refinement-11/',2),
 ('assets/bookshop10.jpg','assets/bookshop11.jpg',1)])
change('docs/studies/plain-brief-bookshop/index.html',[
 ('assets/bookshop10.jpg','assets/bookshop11.jpg',3),
 ('href="refinement-10/"','href="refinement-11/"',2),
 ('packages/bookshop-refinement-10-offline.zip','packages/bookshop-refinement-11-offline.zip',1),
 ('Refinement10 keeps the illustrated shelf and places browsing, pickup and catalogue management in the existing navigation. Pickup dates and names remain separate with doubled text, while long book titles and reservation notes use the full mobile width. Complete reservations and unfinished drafts survive native transfer, TXT delivery and a whole-browser offline restart. The downloadable app passes extracted-file offline import and reopening. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-132/report.md">Matched alternatives and complete native replay</a>.',
  'Refinement11 keeps the illustrated shelf, bounds each cover and gives complete book titles and reservation actions their own readable space. Catalogue controls share the existing heading row, including on a short screen with doubled text. Complete reservations, receipts and unfinished drafts survive native transfer and a whole-browser offline restart. The downloadable app passes extracted-file offline import and reopening. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-141/report.md">Matched alternatives and complete native replay</a>.',1),
 ('<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-132/report.md">Refinement10</a> resolves the pickup-date collision and staff-label findings from cold129. The matched pickup view changes a 17px overlap to a 16px gap with doubled text, and keeps the full book title, note and actions across the mobile row. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-138/README.md">Release replay and the complete local package</a> preserve the original full native data and cold offline workflow.</p>',
  '<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-141/report.md">Refinement11</a> resolves the long-cover density and narrow management-label findings from cold136. The matched long-title card decreases from 926.81px to 529.58px on desktop, while the full title stays visible outside the artwork. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-144/README.md">Release replay and the complete local package</a> include the full native records, two original receipts and real middle-of-text edits through a cold offline workflow.</p>',1)])
src=E/'gallery/bookshop11-first-1440.jpg';dst=R/'docs/work/assets/bookshop11.jpg'
assert not dst.exists();shutil.copyfile(src,dst)
(D/'bookshop11-public-surface.patch').write_text(''.join(''.join(difflib.unified_diff(c['before'].splitlines(True),c['after'].splitlines(True),fromfile='a/'+c['path'],tofile='b/'+c['path'])) for c in changes))
(E/'bookshop11-public-surface.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'changedFiles':[c['path'] for c in changes],'sourceFirstView':str(src.relative_to(R)),'galleryAsset':str(dst.relative_to(R)),'copiedByteExact':src.read_bytes()==dst.read_bytes(),'originalReviewsUnchanged':True},indent=2)+'\n')
print('BOOK11_GALLERY_UPDATED',len(changes),dst.stat().st_size,flush=True)
