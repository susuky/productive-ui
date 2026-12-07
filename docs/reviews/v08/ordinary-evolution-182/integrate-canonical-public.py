from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,difflib,os,subprocess
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/ordinary-evolution-182';E=R/'evidence/v08/ordinary-evolution-182'
assert (E/'source-freeze.json').exists()
S=R/'docs/studies/plain-brief-photography/refinement-18';T=R/'docs/studies/plain-brief-photography'
def metadata(text):
 s=BeautifulSoup(text,'html.parser');return {'title':s.title.get_text()if s.title else None,'canonical':[x.get('href')for x in s.select('link[rel=canonical]')],'meta':[dict(x.attrs)for x in s.select('meta')],'structured':[x.get_text()for x in s.select('script[type="application/ld+json"]')]}
changes=[];files=[];patch=[]
for name in ['evolution.css','owner-config.js','app.js','offline.js','index.html','credits.html','sw.js']:
 source=(S/name).read_text();assert (S/name).read_bytes()==(E/'source-after'/name).read_bytes()
 target=T/name;before=target.read_text();previous=R/'evidence/v08/release-checks/integration-181/canonical-after'/target.relative_to(R)
 assert before==previous.read_text(),str(target)
 after=source.replace('../assets/','assets/').replace('../style.css','style.css').replace('manri-refinement-18-v1','manri-canonical-18-v1')
 if name=='app.js':
  old="const photoSource=p=>'../'+(p.image||'assets/'+p.id+'.jpg');";assert old in after;after=after.replace(old,"const photoSource=p=>(p.image||'assets/'+p.id+'.jpg');")
 if name in ['index.html','sw.js']:after=after.replace('app.js?v=156','app.js?v=182').replace('evolution.css?v=156','evolution.css?v=182')
 if name.endswith('.css'):after='\n'.join(x.rstrip()for x in after.splitlines())+'\n'
 if name.endswith('.html'):assert metadata(before)==metadata(after),name
 if name in ['owner-config.js','credits.html']:assert after==before
 pre=E/'canonical-preimages'/target.relative_to(R);post=E/'canonical-after'/target.relative_to(R);pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before);post.write_text(after)
 files.append({'path':str(target.relative_to(R)),'source':str((S/name).relative_to(R)),'changed':before!=after,'metadataConfigCreditsPreserved':True})
 if before!=after:changes.append((target,before,after))
assert [x[0].name for x in changes]==['index.html','sw.js']
public=R/'docs/work/index.html';before=public.read_text();old='<img src="assets/manri16.jpg" width="1440" height="960" alt="慢日 pairs natural family and studio photographs with a restrained Tainan identity">'
new='<img src="assets/manri18.jpg" width="1440" height="900" alt="慢日 pairs a natural studio portrait with its restrained Tainan identity">'
assert before.count(old)==1;after=before.replace(old,new);assert metadata(before)==metadata(after)
pre=E/'public-entry-preimages'/public.relative_to(R);post=E/'public-entry-after'/public.relative_to(R);pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before);post.write_text(after)
changes.append((public,before,after))
src=E/'screens/after18-final-home-1440.jpg';dest=R/'docs/work/assets/manri18.jpg';assert not dest.exists();os.link(src,dest);assert src.read_bytes()==dest.read_bytes()
for target,before,after in changes:assert target.read_text()==before
for target,before,after in changes:
 target.write_text(after);patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(target.relative_to(R)),tofile='b/'+str(target.relative_to(R)),n=3))
(D/'canonical-public.patch').write_text(''.join(patch))
record={'at':datetime.now(timezone.utc).isoformat(),'files':files,'changedCanonicalFiles':['docs/studies/plain-brief-photography/index.html','docs/studies/plain-brief-photography/sw.js'],'publicFile':'docs/work/index.html','image':{'source':str(src.relative_to(R)),'destination':str(dest.relative_to(R)),'completeBytesEqual':True,'actuallyViewed':True,'width':1440,'height':900},'metadataConfigCreditsPreserved':True,'frozen18Unchanged':True,'sourceFreeze':json.loads((E/'source-freeze.json').read_text())['at'],'oldGalleryAssetRetained':(R/'docs/work/assets/manri16.jpg').exists(),'df':subprocess.check_output(['df','-P','/'],text=True)}
(E/'canonical-public-integration.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'canonicalChanged':record['changedCanonicalFiles'],'public':record['publicFile'],'image':record['image']}))
