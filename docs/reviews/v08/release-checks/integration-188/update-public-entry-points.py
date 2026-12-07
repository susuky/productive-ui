from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
from PIL import Image
import json,re,difflib,os,subprocess
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-188';E=R/'evidence/v08/release-checks/integration-188'
assert json.loads((E/'canonical-native/verification.json').read_text())['passed']
assert json.loads((E/'bookshop16-portable/verification.json').read_text())['passed']
assert not(E/'public-entry-preimages').exists()
images=[]
for name,src in [
 ('stillwork52.jpg',E/'canonical-native/canonical-online-reloaded-desktop.jpg'),
 ('bookshop16.jpg',E/'gallery/bookshop16-initial-1440.jpg')
]:
 target=R/'docs/work/assets'/name;assert not target.exists()
 os.link(src,target);size=Image.open(src).size
 images.append({'source':str(src.relative_to(R)),'destination':str(target.relative_to(R)),'width':size[0],'height':size[1],'completeBytesEqual':src.read_bytes()==target.read_bytes(),'actuallyViewedBeforeSelection':True})
changes=[]
for rel in ['docs/work/index.html','docs/studies/plain-brief-bookshop/index.html']:
 p=R/rel;before=p.read_text();assert before==subprocess.check_output(['git','show','HEAD:'+rel],cwd=R,text=True)
 after=before
 if rel=='docs/work/index.html':
  for old,new in [
   ('assets/stillwork51.jpg','assets/stillwork52.jpg'),
   ('assets/bookshop14.jpg','assets/bookshop16.jpg'),
   ('plain-brief-bookshop/refinement-14/','plain-brief-bookshop/refinement-16/'),
   ('src="assets/stillwork52.jpg" width="1440" height="900"','src="assets/stillwork52.jpg" width="1440" height="1000"'),
   ("Stillwork's centered native manuscript and linked conversation action","Stillwork's original document images, complete manuscript and linked conversation action")
  ]:
   assert old in after,old;after=after.replace(old,new)
 else:
  for old,new in [
   ('work/assets/bookshop14.jpg','work/assets/bookshop16.jpg'),
   ('href="refinement-14/"','href="refinement-16/"'),
   ('packages/bookshop-refinement-14-offline.zip','packages/bookshop-refinement-16-offline.zip')
  ]:
   assert old in after,old;after=after.replace(old,new)
  intro='<p>Upload the original cover, continue a complete manuscript, and keep saved records and unfinished edits through native transfer. The current editor keeps the focused field clear of Save at 320px with doubled text. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-188/README.md">Inspect the current source and complete replay</a>.</p>'
  after,count=re.subn(r'<p>Refinement14 aligns.*?</p>',lambda m:intro,after,count=1,flags=re.S);assert count==1
  current='<p>Current Refinement16 adds the exact leading-line preservation repair to the frozen15 storage and original-cover work. Its 570,818-byte offline package passes first navigation with connectivity already disabled, whole-browser restart, and native import into another empty profile. All 11 books, the saved reservation, complete pending cart and book edit, and six original-media occurrences survive the full 120,935-byte workspace comparison; only the export timestamp changes. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-183/README.md">Refinement15 exact abrupt-termination replay</a> preserves the complete 7,592-character pending description. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-188/README.md">Refinement16 source, native files and field comparison</a> retain the original leading blank lines in the actual form. Earlier <a href="refinement-14/">frozen Refinement14</a> and its <a href="packages/bookshop-refinement-14-offline.zip">original offline ZIP</a> remain available.</p>'
  marker='<section><h2>Inspect the complete work.</h2>';assert marker in after;after=after.replace(marker,marker+current,1)
  match=re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)',after,re.S);assert match
  structured=json.loads(match.group(2));assert 'citation'not in structured
  structured['citation']=['https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-183/README.md','https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-188/README.md']
  after=after[:match.start(2)]+json.dumps(structured,ensure_ascii=False)+after[match.end(2):]
 changes.append((p,before,after))
records=[];patch=[]
for p,before,after in changes:
 b=BeautifulSoup(before,'html.parser');a=BeautifulSoup(after,'html.parser')
 assert b.title.get_text()==a.title.get_text()and b.find('link',rel='canonical')['href']==a.find('link',rel='canonical')['href']
 for node in a.select('script[type="application/ld+json"]'):json.loads(node.get_text())
 if p.parent.name=='plain-brief-bookshop':
  historical='The sealed <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-180/phase1-report.md">cold180 review</a> scores this exact Book14 build 87/100'
  assert historical in before and historical in after
 links=[]
 for node in a.select('a[href],img[src]'):
  value=node.get('href')or node.get('src')
  if not value or value.startswith(('http:','https:','#','mailto:')):continue
  target=p.parent/value.split('?')[0].split('#')[0];links.append({'value':value,'exists':target.exists()})
 assert all(x['exists']for x in links),(str(p),links)
 pre=E/'public-entry-preimages'/p.relative_to(R);post=E/'public-entry-after'/p.relative_to(R)
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before);post.write_text(after)
 records.append({'path':str(p.relative_to(R)),'titleAndCanonicalRetained':True,'localLinksAndImages':links,'historicalScoresRetainExactVersion':True})
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(p.relative_to(R)),tofile='b/'+str(p.relative_to(R)),n=3))
for p,before,after in changes:assert p.read_text()==before
for p,before,after in changes:p.write_text(after)
(D/'public-entry.patch').write_text(''.join(patch))
(E/'public-entry-integration.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'images':images,'files':records,'versions':{'stillwork':52,'bookshop':16},'nativeGatesPassed':True,'scoresChanged':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'publicFiles':len(changes),'images':images,'historicalScoresRetained':True},ensure_ascii=False))
