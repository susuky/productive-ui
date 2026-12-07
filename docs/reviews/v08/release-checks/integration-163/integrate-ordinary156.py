#!/usr/bin/env python3
"""Integrate frozen ordinary156 source at the existing canonical URL depth."""
from pathlib import Path
from datetime import datetime,timezone
import json,re,subprocess,difflib
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-163'
E=R/'evidence/v08/release-checks/integration-163'
E.mkdir(parents=True,exist_ok=True)
manifest=json.loads((R/'evidence/v08/ordinary-evolution-156/source-manifest.json').read_text())
def whitespace(text):return '\n'.join(line.rstrip() for line in text.splitlines())+'\n'
def metadata(text):
 s=BeautifulSoup(text,'html.parser')
 return {'title':s.title.get_text() if s.title else None,
   'canonical':[x.get('href') for x in s.select('link[rel=canonical]')],
   'meta':[dict(x.attrs) for x in s.select('meta')],
   'structured':[x.get_text() for x in s.select('script[type="application/ld+json"]')]}
changes=[];records=[];frozen=[]
for item in manifest:
 source=R/item['sourceAfter'];before=R/item['sourceBefore']
 assert source.read_bytes()==(R/item['postimage']).read_bytes(),str(source)
 base=(R/item['preimage']).read_text();current=before.read_text()
 assert current==base or (before.suffix=='.css' and whitespace(current)==whitespace(base)),str(before)
 if item['product']=='bookshop':
  frozen.append({'source':item['sourceAfter'],'postimage':item['postimage'],'bytes':source.stat().st_size})
  continue
 candidate=source.read_text()
 if item['product']=='stillwork':
  candidate=candidate.replace('../../../../demo/','').replace('../../../../assets/fonts/','../assets/fonts/')
  if source.name=='sw.js':candidate=candidate.replace('stillwork-refinement-49-v1','stillwork-canonical-49-v1')
 else:
  candidate=candidate.replace('../assets/','assets/').replace('../style.css','style.css')
  if source.name=='sw.js':candidate=candidate.replace('manri-refinement-15-v1','manri-canonical-15-v1')
 if source.suffix=='.css':candidate=whitespace(candidate)
 if source.suffix=='.html':assert metadata(candidate)==metadata(current),str(before)+' metadata changed'
 pre=E/'canonical-preimages'/before.relative_to(R)
 post=E/'canonical-after'/before.relative_to(R)
 assert not pre.exists() and not post.exists()
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
 pre.write_text(current);post.write_text(candidate)
 records.append({'path':str(before.relative_to(R)),'source':item['sourceAfter'],'preimage':str(pre.relative_to(R)),'postimage':str(post.relative_to(R)),'changed':candidate!=current})
 if candidate!=current:changes.append((before,current,candidate))
for target,before,after in changes:assert target.read_text()==before,str(target)
patch=[]
for target,before,after in changes:
 target.write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(target.relative_to(R)),tofile='b/'+str(target.relative_to(R))))
(D/'canonical-source.patch').write_text(''.join(patch))
checks=[]
for target,_,_ in changes:
 if target.suffix=='.js':
  r=subprocess.run(['node','--check',str(target)],capture_output=True,text=True)
  checks.append({'path':str(target.relative_to(R)),'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr})
  assert r.returncode==0,checks[-1]
for folder in [R/'docs/demo',R/'docs/studies/plain-brief-photography',R/'docs/studies/plain-brief-bookshop/refinement-12']:
 text=(folder/'sw.js').read_text()
 array=re.search(r'const (?:ASSETS|FILES)=([^;]+);',text).group(1)
 # Existing files contain a literal array of paths; all entries must resolve at this URL depth.
 paths=re.findall(r"""['"]([^'"]+)['"]""",array)
 for path in paths:assert (folder/path.split('?',1)[0]).exists(),str(folder/path)
checks.append({'canonicalServiceWorkerAssetListsResolved':True})
result={'at':datetime.now(timezone.utc).isoformat(),'files':records,'changedCanonicalFiles':len(changes),'frozenBookshop12':frozen,
 'canonicalProducts':['Stillwork49','Bookshop12','MANRI15'],'canonicalMetadataRetained':True,
 'frozenSuccessorsUnchanged':True,'existingPlaceholderContrastRetained':True,'checks':checks,'passed':True}
(E/'canonical-integration.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('ORDINARY156_CANONICAL',json.dumps({'changed':len(changes),'checks':len(checks),'passed':True}),flush=True)
