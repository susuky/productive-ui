from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,difflib,subprocess
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-181';E=R/'evidence/v08/release-checks/integration-181'
def metadata(text):
 s=BeautifulSoup(text,'html.parser')
 return {'title':s.title.get_text()if s.title else None,'canonical':[x.get('href')for x in s.select('link[rel=canonical]')],'meta':[dict(x.attrs)for x in s.select('meta')],'structured':[x.get_text()for x in s.select('script[type="application/ld+json"]')]}
def whitespace(text):return '\n'.join(x.rstrip()for x in text.splitlines())+'\n'
disk=subprocess.check_output(['df','-P','/'],text=True)
assert int(disk.splitlines()[1].split()[4].strip('%'))<80
M=json.loads((R/'docs/reviews/v08/ordinary-evolution-179/manifest.json').read_text())
records=[];changes=[];frozen=[]
assert not (E/'canonical-preimages').exists()
for kind,spec in M['products'].items():
 for name in spec['files']:
  src=R/spec['after']/name;snapshot=R/'evidence/v08/ordinary-evolution-179/source-after'/kind/name
  assert src.read_bytes()==snapshot.read_bytes(),str(src)
  frozen.append({'path':str(src.relative_to(R)),'bytes':src.stat().st_size,'matchesFrozen179':True})
  if kind=='bookshop':continue
  target=R/('docs/demo'if kind=='stillwork'else'docs/studies/plain-brief-photography')/name
  previous=R/'evidence/v08/release-checks/integration-173/canonical-after'/target.relative_to(R)
  before=target.read_text();candidate=src.read_text()
  assert previous.read_text()==before,'Current canonical differs from inspected173: '+str(target)
  adaptations=[]
  if kind=='stillwork':
   candidate=candidate.replace('../../../../demo/','').replace('../../../../assets/fonts/','../assets/fonts/').replace('stillwork-refinement-51-v1','stillwork-canonical-51-v1')
   if name in ['index.html','sw.js']:candidate=candidate.replace('demo.js?v=156','demo.js?v=179').replace('evolution.css?v=156','evolution.css?v=179')
   adaptations=['canonical font depth','canonical cache namespace','179 app/style query']
  else:
   candidate=candidate.replace('../assets/','assets/').replace('../style.css','style.css').replace('manri-refinement-17-v1','manri-canonical-17-v1')
   if name=='app.js':
    old="const photoSource=p=>'../'+(p.image||'assets/'+p.id+'.jpg');"
    assert old in candidate
    candidate=candidate.replace(old,"const photoSource=p=>(p.image||'assets/'+p.id+'.jpg');")
   if name in ['index.html','sw.js']:candidate=candidate.replace('app.js?v=156','app.js?v=179').replace('evolution.css?v=156','evolution.css?v=179')
   adaptations=['canonical shared style/media depth','canonical cache namespace','179 app/style query','native photoSource resolves canonical assets']
  if src.suffix=='.css':candidate=whitespace(candidate)
  if src.suffix=='.html':assert metadata(candidate)==metadata(before),'Canonical metadata changed '+str(target)
  if name=='owner-config.js':assert candidate==before,'Owner config changed'
  if name=='credits.html':assert candidate==before,'Credits changed'
  pre=E/'canonical-preimages'/target.relative_to(R);post=E/'canonical-after'/target.relative_to(R)
  pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before);post.write_text(candidate)
  records.append({'path':str(target.relative_to(R)),'source':str(src.relative_to(R)),'preimage':str(pre.relative_to(R)),'postimage':str(post.relative_to(R)),'changed':before!=candidate,'matchesInspected173':True,'adaptations':adaptations})
  if before!=candidate:changes.append((target,before,candidate))
for target,before,after in changes:assert target.read_text()==before
patch=[]
for target,before,after in changes:
 target.write_text(after);patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(target.relative_to(R)),tofile='b/'+str(target.relative_to(R)),n=3))
(D/'canonical-source.patch').write_text(''.join(patch))
result={'at':datetime.now(timezone.utc).isoformat(),'source':'frozen ordinary179','frozen':frozen,'canonicalFiles':records,'changedCanonicalFiles':len(changes),'metadataOwnerConfigCreditsRetained':True,'currentMatchesInspected173':True,'knownPathCorrection':"The previous canonical photoSource kept the frozen '../' prefix. Canonical native images now resolve assets/ at the published depth.",'df':disk}
(E/'canonical-integration.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'changedCanonicalFiles':len(changes),'frozenFilesVerified':len(frozen),'files':[str(x[0].relative_to(R))for x in changes]}))
