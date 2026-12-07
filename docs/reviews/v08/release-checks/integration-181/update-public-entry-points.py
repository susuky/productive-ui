from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,re,os,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-181';E=R/'evidence/v08/release-checks/integration-181'
images=[
('stillwork51.jpg','after-final-stillwork-document-1440x900-1x.jpg','Stillwork51 centered full original manuscript; viewed before selection.'),
('bookshop14.jpg','after-bookshop-initial-1440.jpg','Book14 illustrated shelf; source unchanged after this179 capture; viewed before selection.')
]
records=[]
for name,source,note in images:
 src=R/'evidence/v08/ordinary-evolution-179/screens'/source;dst=R/'docs/work/assets'/name;assert src.exists()and not dst.exists();os.link(src,dst);records.append({'source':str(src.relative_to(R)),'destination':str(dst.relative_to(R)),'width':1440,'height':900,'completeBytesEqual':src.read_bytes()==dst.read_bytes(),'actuallyViewed':True,'selection':note})
changes=[]
for rel in ['docs/work/index.html','docs/studies/plain-brief-bookshop/index.html']:
 p=R/rel;before=p.read_text();after=before
 if rel=='docs/work/index.html':
  replacements=[
   ('assets/stillwork50.jpg','assets/stillwork51.jpg'),('assets/bookshop13.jpg','assets/bookshop14.jpg'),('plain-brief-bookshop/refinement-13/','plain-brief-bookshop/refinement-14/'),
   ("Stillwork's spacious native conversation form with its Save action in the heading","Stillwork's centered native manuscript and linked conversation action"),
   ('src="assets/stillwork51.jpg" width="1440" height="960"','src="assets/stillwork51.jpg" width="1440" height="900"'),
   ('src="assets/bookshop14.jpg" width="1440" height="960"','src="assets/bookshop14.jpg" width="1440" height="900"')
  ]
  for old,new in replacements:assert old in after,old;after=after.replace(old,new)
 else:
  for old,new in [('work/assets/bookshop13.jpg','work/assets/bookshop14.jpg'),('href="refinement-13/"','href="refinement-14/"'),('packages/bookshop-refinement-13-offline.zip','packages/bookshop-refinement-14-offline.zip'),('width="1440" height="960"','width="1440" height="900"')]:
   assert old in after,old;after=after.replace(old,new)
  intro='<p>Refinement14 aligns the cover-style selector with its neighbouring fields and keeps the complete category name visible at 320px with doubled text. The book editor’s heading and actions use 139px instead of 257px, with a single-line Save button. Full saved records and unfinished cart, book and reservation edits continue through native transfer. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-179/report.md">Matched refinements and complete native replay</a>.</p>'
  after,count=re.subn(r'<p>Refinement13 keeps.*?</p>',lambda m:intro,after,count=1,flags=re.S);assert count==1
  new='<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-179/report.md">Refinement14 source and complete native evidence</a> include the original long texts, nine illustrated books, the saved reservation, complete receipt and all unfinished drafts. Its <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-181/README.md">complete offline package</a> opens with connectivity disabled before its first file navigation, preserves saved and pending data after closing the whole browser, and restores the full workspace through native import. The independent cold180 review of Refinement14 is underway.</p>'
  marker='<section><h2>Inspect the complete work.</h2>';assert marker in after;after=after.replace(marker,marker+new)
  old='Fresh cold172 evaluates Book13 independently.'
  new='The sealed <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-172/report-phase1.md">cold172 review</a> scored Book13 97/100, with first-glance, daily and world-class thresholds passed. <a href="refinement-13/">Frozen Refinement13</a> and its <a href="packages/bookshop-refinement-13-offline.zip">original offline ZIP</a> remain available.'
  assert old in after;after=after.replace(old,new)
 changes.append((p,before,after))
assert not(E/'public-entry-preimages').exists()
patch=[];results=[]
for p,before,after in changes:
 b=BeautifulSoup(before,'html.parser');a=BeautifulSoup(after,'html.parser');assert b.title.get_text()==a.title.get_text();assert b.find('link',rel='canonical')['href']==a.find('link',rel='canonical')['href']
 for x in a.select('script[type="application/ld+json"]'):json.loads(x.string)
 links=[]
 for el in a.select('a[href],img[src]'):
  value=el.get('href')or el.get('src')
  if not value or value.startswith(('https:','http:','#','mailto:')):continue
  target=p.parent/value.split('?')[0].split('#')[0];links.append({'value':value,'exists':target.exists()})
 assert all(x['exists']for x in links),(p,links)
 pre=E/'public-entry-preimages'/p.relative_to(R);post=E/'public-entry-after'/p.relative_to(R);pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before);post.write_text(after)
 results.append({'path':str(p.relative_to(R)),'titleAndCanonicalRetained':True,'localLinksAndImages':links})
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(p.relative_to(R)),tofile='b/'+str(p.relative_to(R)),n=3))
for p,before,after in changes:assert p.read_text()==before
for p,before,after in changes:p.write_text(after)
(D/'public-entry.patch').write_text(''.join(patch))
result={'time':datetime.now(timezone.utc).isoformat(),'images':records,'files':results,'frozenVersionsUnchanged':True,'book13HistoryAndZIPRetained':True,'newReviewStatus':'Stillwork51 and Book14 cold180 underway; no new scores','manriGallery':'Retained manri16.jpg and existing gallery markup per root follow-up; already completed canonical17 retained; new18 will handle free-text limits.'}
(E/'public-entry-integration.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'images':records,'publicFiles':[str(x[0].relative_to(R))for x in changes],'manriGalleryRetained':True},ensure_ascii=False))
