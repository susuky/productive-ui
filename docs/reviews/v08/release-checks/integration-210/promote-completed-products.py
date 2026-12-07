from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,subprocess,shutil,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-210';E=R/'evidence/v08/release-checks/integration-210'
D206=R/'docs/reviews/v08/ordinary-evolution-206';F206=R/'evidence/v08/ordinary-evolution-206';D207=R/'docs/reviews/v08/frame-evolution-207';F207=R/'evidence/v08/frame-evolution-207'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
receipt=E/'promotion.json';assert not receipt.exists()
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4][:-1])<80
manifest=json.loads((D206/'source-manifest.json').read_text())
new=[];changes=[];retained=[];adapters=[]
def metadata(text):
 s=BeautifulSoup(text,'html.parser')
 return {'title':s.title.get_text() if s.title else None,'canonical':[x.get('href')for x in s.select('link[rel=canonical]')],'meta':[dict(x.attrs)for x in s.select('meta')],'structured':[x.get_text()for x in s.select('script[type="application/ld+json"]')]}
def add_new(rel,raw,source):
 p=R/rel
 if p.exists():assert p.read_bytes()==raw,rel;retained.append(rel)
 else:new.append((rel,raw,source))
def change(rel,before,after,source):
 assert (R/rel).read_bytes()==before,'Concurrent change: '+rel
 if before!=after:changes.append((rel,before,after,source))
for item in manifest:
 src=R/item['candidate'];raw=src.read_bytes()
 assert raw==(R/item['postimage']).read_bytes(),item['candidate']
 if item['baseline'].startswith('docs/'):
  assert(R/item['baseline']).read_bytes()==(R/item['preimage']).read_bytes(),item['baseline']
 if item['promoteTo'].startswith('docs/'):add_new(item['promoteTo'],raw,item['candidate'])
ziprel='docs/studies/plain-brief-bookshop/packages/bookshop-refinement-17-offline.zip'
zipsource='.artifacts/ordinary-evolution-206/W/packages/bookshop-refinement-17-offline.zip'
assert (R/zipsource).stat().st_size==570897
add_new(ziprel,(R/zipsource).read_bytes(),zipsource)
specs=[
 ('docs/studies/stillwork/refinement-53/demo','docs/studies/stillwork/refinement-54/demo','docs/demo',53,54,['demo.css','evolution.css','experience.css','demo.js','index.html','stillwork-mark.svg','v08.css','finish.css','sw.js']),
 ('docs/studies/plain-brief-photography/refinement-20','docs/studies/plain-brief-photography/refinement-21','docs/studies/plain-brief-photography',20,21,['evolution.css','owner-config.js','app.js','offline.js','index.html','credits.html','sw.js'])
]
def canonical(body,name,product,version):
 if product=='docs/demo':return body.replace('../../../../assets/fonts/','../assets/fonts/').replace(f'stillwork-refinement-{version}-v1',f'stillwork-canonical-{version}-v1')
 if name in ['index.html','credits.html']:return body.replace('href="../assets/','href="assets/').replace('src="../assets/','src="assets/').replace('href="../style.css','href="style.css')
 if name=='app.js':
  anchor="const photoSource=p=>'../'+(p.image||'assets/'+p.id+'.jpg');";assert body.count(anchor)==1
  return body.replace(anchor,"const photoSource=p=>(p.image||'assets/'+p.id+'.jpg');")
 if name=='sw.js':return body.replace(f'manri-refinement-{version}-v1',f'manri-canonical-{version}-v1').replace('"../assets/','"assets/').replace('"../style.css','"style.css')
 return body
for baseline,proposed,target,oldv,newv,names in specs:
 for name in names:
  old=(R/baseline/name).read_text()
  item=next(x for x in manifest if x['promoteTo']==str(Path(proposed)/name))
  current=(R/item['candidate']).read_text()
  before=canonical(old,name,target,oldv);after=canonical(current,name,target,newv)
  if name.endswith('.html'):assert metadata(before)==metadata(after),(target,name)
  change(str(Path(target)/name),before.encode(),after.encode(),item['candidate'])
  if current!=after:adapters.append({'source':item['candidate'],'canonical':str(Path(target)/name),'before':current,'after':after})
frameitems=json.loads((F207/'source-changes.json').read_text());assert len(frameitems)==11
for item in frameitems:
 name=item['path'];before=(F207/'source-before'/name).read_bytes();after=(D207/'candidate'/name).read_bytes()
 assert(R/'docs/studies/frame-studio'/name).read_bytes()==before,name
 add_new(str(Path('docs/studies/frame-studio/refinement-1')/name),before,str((F207/'source-before'/name).relative_to(R)))
 add_new(str(Path('docs/studies/frame-studio/refinement-2')/name),after,str((D207/'candidate'/name).relative_to(R)))
 change(str(Path('docs/studies/frame-studio')/name),before,after,str((D207/'candidate'/name).relative_to(R)))
assert len({x[0]for x in new})==len(new)
for rel,before,after,source in changes:assert(R/rel).read_bytes()==before,rel
for rel,raw,source in new:
 p=R/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
for rel,before,after,source in changes:
 for folder,raw in [('canonical-before',before),('canonical-after',after)]:
  p=E/folder/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
 (R/rel).write_bytes(after)
patch=[]
for item in adapters:patch.extend(difflib.unified_diff(item['before'].splitlines(True),item['after'].splitlines(True),fromfile=item['source'],tofile=item['canonical']))
(D/'canonical-path-adaptations.patch').write_text(''.join(patch))
syntax=[]
for rel,_,_,_ in changes:
 if not rel.endswith('.js'):continue
 run=subprocess.run(['node','--check',rel],cwd=R,capture_output=True,text=True)
 syntax.append({'path':rel,'exitCode':run.returncode,'output':run.stdout+run.stderr});assert run.returncode==0,rel
result={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'sourceInputs':['ordinary-evolution-206','frame-evolution-207'],'newFiles':[{'path':rel,'bytes':len(raw),'source':source}for rel,raw,source in new],'changedCanonicalFiles':[{'path':rel,'beforeBytes':len(before),'afterBytes':len(after),'source':source}for rel,before,after,source in changes],'retainedSharedFiles':retained,'canonicalMetadataPreserved':True,'allOriginal206PreimagesAnd207PreimagesRetained':True,'oldReviewedVersionsPreserved':True,'independentScoresAssigned':False,'syntax':syntax,'df':disk}
receipt.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'newFiles':len(new),'canonicalChanges':len(changes),'retainedSharedFiles':len(retained),'complete':True}))
