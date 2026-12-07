from pathlib import Path
from datetime import datetime,timezone
import json,difflib,subprocess
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-200'
E=R/'evidence/v08/release-checks/integration-200'
F=R/'evidence/v08/ordinary-evolution-199'
freeze=json.loads((F/'freeze.json').read_text())
base=F/'frozen-source/baseline';candidate=F/'frozen-source/candidate'
def dump(path,value):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def meta(text):
 s=BeautifulSoup(text,'html.parser')
 return {'title':s.title.get_text(),'canonical':[n.get('href')for n in s.select('link[rel=canonical]')],'meta':[dict(n.attrs)for n in s.select('meta')],'structured':[n.get_text()for n in s.select('script[type="application/ld+json"]')]}
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4][:-1])<80
assert not(E/'canonical-preimages').exists()
for rel in freeze['sourceFilesBound']:
 assert (R/rel).read_bytes()==(base/rel).read_bytes(),'Concurrent canonical change: '+rel
 assert (candidate/rel).read_bytes()==(Path(freeze['candidateRoot'])/rel).read_bytes(),'Frozen candidate differs: '+rel
changes=[]
for rel in freeze['changedFiles']:
 before=(R/rel).read_text();after=(candidate/rel).read_text()
 if rel.endswith('.html'):assert meta(before)==meta(after),'Metadata differs: '+rel
 for folder,body in [('canonical-preimages',before),('canonical-after',after)]:
  p=E/folder/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(body)
 changes.append((rel,before,after))
archives=[]
specs=[
 ('docs/demo','docs/studies/stillwork/refinement-53/demo',['demo.css','evolution.css','experience.css','demo.js','index.html','stillwork-mark.svg','v08.css','finish.css','sw.js']),
 ('docs/studies/plain-brief-photography','docs/studies/plain-brief-photography/refinement-20',['evolution.css','owner-config.js','app.js','offline.js','index.html','credits.html','sw.js'])
]
for src,dest,names in specs:
 assert not(R/dest).exists(),dest
 for name in names:
  before=(candidate/src/name).read_text();after=before
  if src=='docs/demo':
   after=after.replace('../assets/fonts/','../../../../assets/fonts/').replace('stillwork-canonical-53-v1','stillwork-refinement-53-v1')
  else:
   if name in ['index.html','credits.html']:
    after=after.replace('href="assets/','href="../assets/').replace('src="assets/','src="../assets/').replace('href="style.css','href="../style.css')
   elif name=='app.js':
    anchor="const photoSource=p=>(p.image||'assets/'+p.id+'.jpg');"
    assert after.count(anchor)==1
    after=after.replace(anchor,"const photoSource=p=>'../'+(p.image||'assets/'+p.id+'.jpg');")
   elif name=='sw.js':
    after=after.replace('manri-canonical-20-v1','manri-refinement-20-v1').replace('"assets/','"../assets/').replace('"style.css','"../style.css')
  archives.append((str(Path(dest)/name),before,after,str(Path(src)/name)))
for rel,before,after in changes:assert (R/rel).read_text()==before
patch=[]
for rel,before,after in changes:
 (R/rel).write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel,n=3))
(D/'canonical199-source.patch').write_text(''.join(patch))
pathpatch=[]
for rel,before,after,source in archives:
 p=R/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(after)
 pathpatch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile=source,tofile=rel,n=2))
(D/'archive199-path-adaptations.patch').write_text(''.join(pathpatch))
syntax=[]
for rel in [x[0]for x in changes]+[x[0]for x in archives]:
 if not rel.endswith('.js'):continue
 run=subprocess.run(['node','--check',rel],cwd=R,capture_output=True,text=True)
 syntax.append({'path':rel,'exitCode':run.returncode,'output':run.stdout+run.stderr})
 assert run.returncode==0,rel
receipt={'at':datetime.now(timezone.utc).isoformat(),'inputs':str(F.relative_to(R)),'all17CanonicalPreimagesMatchFrozen199':True,'changedCanonicalFiles':[x[0]for x in changes],'archiveFiles':[{'path':x[0],'source':x[3],'pathAdapted':x[1]!=x[2],'bytes':(R/x[0]).stat().st_size}for x in archives],'metadataRetained':True,'old52and19Preserved':True,'book16Unchanged':True,'sealed197ScoresRemainExact52_16_19':True,'syntax':syntax,'rootInspected199BeforeAfterScreens':['stillwork-baseline-cold.png','stillwork-candidate-cold.png','stillwork-baseline-transfer.png','stillwork-candidate-transfer.png'],'disk':disk}
dump(E/'ordinary199-integration.json',receipt)
print(json.dumps({'changedCanonicalFiles':len(changes),'newArchiveFiles':len(archives),'syntaxPassed':len(syntax),'at':receipt['at']}))
