from pathlib import Path
from datetime import datetime,timezone
import json,difflib
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-210'
E=R/'evidence/v08/release-checks/integration-210'
p=R/'docs/studies/plain-brief-bookshop/index.html'
before=p.read_text()
assert before.count('href="refinement-16/"')==2
assert before.count('href="packages/bookshop-refinement-16-offline.zip"')==1
assert 'Current Refinement16 adds' in before
after=before.replace('assets/bookshop16.jpg','assets/bookshop17.jpg').replace('href="refinement-16/"','href="refinement-17/"').replace('href="packages/bookshop-refinement-16-offline.zip"','href="packages/bookshop-refinement-17-offline.zip"').replace('Current Refinement16 adds','The preceding Refinement16 adds')
marker='<section><h2>Inspect the complete work.</h2>'
assert after.count(marker)==1
current='<p>Current Refinement17 brings the collection desk actions 88.86px earlier on desktop and 155.77px earlier with doubled text, while retaining complete reservation labels. The full native workspace, original covers, saved reservations and pending work survive editing, Undo/Redo, Save/reload and a fresh browser with connectivity disabled before first navigation. Its 570,897-byte complete local app also opens directly from an extracted file with zero HTTP resource requests. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-206/index.md">Matched before/after and complete native evidence</a> and <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-210/README.md">canonical integration and public entry verification</a> record this version. The independent <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-203/phase1-sealed.md">92/100 cold203 judgment</a> belongs to <a href="refinement-16/">frozen Refinement16</a>; its <a href="packages/bookshop-refinement-16-offline.zip">original local package</a> remains available.</p>'
after=after.replace(marker,marker+current)
soup=BeautifulSoup(after,'html.parser');tag=soup.select_one('script[type="application/ld+json"]');raw=tag.string;schema=json.loads(raw)
schema['citation']+=['https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-206/index.md','https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-210/README.md']
after=after.replace(raw,json.dumps(schema,ensure_ascii=False),1)
(E/'bookshop-entry-before.html').write_text(before)
p.write_text(after)
(E/'bookshop-entry-after.html').write_text(after)
(D/'bookshop-current-entry.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='before/docs/studies/plain-brief-bookshop/index.html',tofile='after/docs/studies/plain-brief-bookshop/index.html')))
final=BeautifulSoup(after,'html.parser')
assert final.select_one('.bookshop-actions a.primary')['href']=='refinement-17/'
assert final.select_one('.bookshop-figure a')['href']=='refinement-17/'
for a in final.select('a[href]'):
 href=a['href']
 if not href.startswith(('http:','https:','#','mailto:')):
  assert (p.parent/href).resolve().exists(),href
record={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'currentEntry':'refinement-17/','currentPackage':'packages/bookshop-refinement-17-offline.zip','poster':'../../work/assets/bookshop17.jpg','prior16ArchiveAndPackagePreserved':True,'prior16Independent92ScoreUnchanged':True,'allLocalLinksExist':True}
(E/'bookshop-entry-update.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(record),flush=True)
