#!/usr/bin/env python3
"""Promote frozen ordinary170 products at their canonical URL depths."""
from pathlib import Path
from datetime import datetime,timezone
import json,re,subprocess,difflib
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-173'
E=R/'evidence/v08/release-checks/integration-173'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
manifest=json.loads((R/'docs/reviews/v08/ordinary-evolution-170/manifest.json').read_text())
def whitespace(text):return '\n'.join(line.rstrip() for line in text.splitlines())+'\n'
def metadata(text):
 s=BeautifulSoup(text,'html.parser')
 return {'title':s.title.get_text() if s.title else None,'canonical':[x.get('href') for x in s.select('link[rel=canonical]')],'meta':[dict(x.attrs) for x in s.select('meta')],'structured':[x.get_text() for x in s.select('script[type="application/ld+json"]')]}
changes=[];records=[];frozen=[]
assert not (E/'canonical-preimages').exists()
for product,entry in manifest['products'].items():
 for name in entry['files']:
  source=R/entry['candidate']/name
  frozen_after=R/'evidence/v08/ordinary-evolution-170/source-after'/product/name
  assert source.read_bytes()==frozen_after.read_bytes(),str(source)
  frozen.append({'path':str(source.relative_to(R)),'bytes':source.stat().st_size,'matchesFrozenSource':True})
  if product=='book':continue
  target=R/entry['baseline']/name
  base=(R/'evidence/v08/ordinary-evolution-170/source-before'/product/name).read_text()
  current=target.read_text()
  assert current==base or target.suffix=='.css' and whitespace(current)==whitespace(base),'Concurrent canonical change: '+str(target)
  candidate=source.read_text()
  if product=='stillwork':
   candidate=candidate.replace('../../../../demo/','').replace('../../../../assets/fonts/','../assets/fonts/')
   candidate=candidate.replace('stillwork-refinement-50-v1','stillwork-canonical-50-v1')
   if name in ['index.html','sw.js']:candidate=candidate.replace('demo.js?v=156','demo.js?v=170').replace('evolution.css?v=156','evolution.css?v=170')
  else:
   candidate=candidate.replace('../assets/','assets/').replace('../style.css','style.css').replace('manri-refinement-16-v1','manri-canonical-16-v1')
  if source.suffix=='.css':candidate=whitespace(candidate)
  if source.suffix=='.html':assert metadata(candidate)==metadata(current),'Canonical metadata: '+str(target)
  pre=E/'canonical-preimages'/target.relative_to(R);post=E/'canonical-after'/target.relative_to(R)
  pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
  pre.write_text(current);post.write_text(candidate)
  records.append({'path':str(target.relative_to(R)),'source':str(source.relative_to(R)),'preimage':str(pre.relative_to(R)),'postimage':str(post.relative_to(R)),'changed':candidate!=current})
  if candidate!=current:changes.append((target,current,candidate))
for target,before,after in changes:assert target.read_text()==before,str(target)
patch=[]
for target,before,after in changes:
 target.write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(target.relative_to(R)),tofile='b/'+str(target.relative_to(R))))
(D/'canonical-source.patch').write_text(''.join(patch))
checks=[]
for target,_,_ in changes:
 if target.suffix=='.js':
  result=subprocess.run(['node','--check',str(target)],capture_output=True,text=True)
  checks.append({'path':str(target.relative_to(R)),'exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr})
  assert result.returncode==0,checks[-1]
for folder in [R/'docs/demo',R/'docs/studies/plain-brief-photography',R/'docs/studies/plain-brief-bookshop/refinement-13']:
 text=(folder/'sw.js').read_text()
 array=re.search(r'const (?:ASSETS|FILES)=([^;]+);',text).group(1)
 paths=re.findall(r"""['"]([^'"]+)['"]""",array)
 for path in paths:assert (folder/path.split('?',1)[0]).exists(),str(folder/path)
checks.append({'canonicalServiceWorkerAssetListsResolved':True})
result={'at':datetime.now(timezone.utc).isoformat(),'files':records,'changedCanonicalFiles':len(changes),'frozenFiles':frozen,'canonicalProducts':['Stillwork50','Book13','MANRI16'],'canonicalMetadataRetained':True,'frozenSuccessorsUnchanged':True,'checks':checks,'passed':True}
(E/'canonical-integration.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'changedCanonicalFiles':len(changes),'frozenFiles':len(frozen),'checks':len(checks)}),flush=True)
