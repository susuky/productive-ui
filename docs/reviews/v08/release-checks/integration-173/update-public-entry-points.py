#!/usr/bin/env python3
"""Promote the frozen ordinary170 screenshots and Book13 entry points."""
from pathlib import Path
import os,json,difflib,re
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-173'
E=R/'evidence/v08/release-checks/integration-173'
beforeRoot=E/'public-entry-preimages';afterRoot=E/'public-entry-source'
assert not beforeRoot.exists()
sources={
 'stillwork50.jpg':'after-v2-stillwork-first-1440x960.jpg',
 'bookshop13.jpg':'after-v2-book-first-1440x960.jpg',
 'manri16.jpg':'after-v2-manri-first-1440x960.jpg'
}
images=[]
for target,source in sources.items():
 src=R/'evidence/v08/ordinary-evolution-170/screens'/source
 dst=R/'docs/work/assets'/target
 assert src.is_file() and not dst.exists()
 os.link(src,dst)
 images.append({'source':str(src.relative_to(R)),'destination':str(dst.relative_to(R)),'bytes':src.stat().st_size,'completeBytesEqual':src.read_bytes()==dst.read_bytes()})
files=['docs/work/index.html','docs/studies/plain-brief-bookshop/index.html'];changes={}
for rel in files:
 before=(R/rel).read_text();after=before
 if rel=='docs/work/index.html':
  for old,new in [('assets/stillwork49.png','assets/stillwork50.jpg'),('assets/bookshop12.png','assets/bookshop13.jpg'),('assets/manri15.png','assets/manri16.jpg'),('plain-brief-bookshop/refinement-12/','plain-brief-bookshop/refinement-13/')]:
   assert old in after,old
   after=after.replace(old,new)
  old="Stillwork's complete multilingual manuscript with a compact document index"
  new="Stillwork's spacious native conversation form with its Save action in the heading"
  assert old in after;after=after.replace(old,new)
 else:
  for old,new in [('work/assets/bookshop12.png','work/assets/bookshop13.jpg'),('href="refinement-12/"','href="refinement-13/"'),('packages/bookshop-refinement-12-offline.zip','packages/bookshop-refinement-13-offline.zip')]:
   assert old in after,old
   after=after.replace(old,new)
  current='<p>Refinement13 keeps the illustrated shelf and brings the first book 34px higher on a short phone. Category and search share the existing toolbar; one click opens book management. Long recommendations use a native textarea, and the complete long title occupies 389px instead of 811px at 320px with doubled text. Full records, unfinished drafts and original receipt contents survive native editing and transfer. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-170/handoff.md">Matched refinements and complete native replay</a>.</p>'
  after,count=re.subn(r'<p>Refinement12 keeps.*?</p>',lambda m:current,after,count=1,flags=re.S)
  assert count==1
  evidence='<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-170/evidence-and-replay.md">Refinement13 original inputs, native validation and retained failures</a> preserve all 14 original books, three reservations, complete receipts and unfinished cart, book and record drafts. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-173/README.md">Canonical integration and complete local package</a> include a new-browser, offline-first extracted-file import, a whole-browser restart, and the complete 1,644-character pending record. The sealed <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-162/phase1-report.md">cold162 review</a> scored the prior Book12 build 94/100, daily adoption Yes and world-class Yes. Fresh cold172 evaluates Book13 independently.</p><p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-156/handoff.md">Refinement12</a> moved the first reservation from 500.9px to 282px on a short phone with doubled text. Its <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-156/validation.md">complete native replay</a> and <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-163/README.md">original local package</a> remain available.</p>'
  after,count=re.subn(r'<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-156/validation.md">Refinement12 original inputs.*?</p>',lambda m:evidence,after,count=1,flags=re.S)
  assert count==1
 changes[rel]=(before,after)
patch=[];results=[]
for rel,(before,after) in changes.items():
 pre=beforeRoot/rel;post=afterRoot/rel;pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
 pre.write_text(before);post.write_text(after)
 b=BeautifulSoup(before,'html.parser');a=BeautifulSoup(after,'html.parser')
 assert b.title.string==a.title.string
 assert b.find('link',rel='canonical')['href']==a.find('link',rel='canonical')['href']
 for script in a.select('script[type="application/ld+json"]'):json.loads(script.string)
 local=[]
 for el in a.select('a[href],img[src]'):
  value=el.get('href') or el.get('src')
  if not value or value.startswith(('https:','http:','#','mailto:')):continue
  target=(R/rel).parent/value.split('?')[0].split('#')[0]
  local.append({'value':value,'exists':target.exists()})
 missing=[x for x in local if not x['exists']]
 assert not missing,(rel,missing)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
 results.append({'path':rel,'canonicalPreserved':True,'titlePreserved':True,'localLinksAndImages':len(local),'missing':missing})
for rel,(before,after) in changes.items():assert (R/rel).read_text()==before
for rel,(before,after) in changes.items():(R/rel).write_text(after)
(D/'public-entry.patch').write_text(''.join(patch))
report={'passed':True,'images':images,'files':results,'frozenRefinementsModified':False}
(E/'public-entry-integration.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False),flush=True)
