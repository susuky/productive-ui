from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-184'
E=R/'evidence/v08/release-checks/integration-184'
names=['atlas-cold-161','ordinary-cold-162','kanso-evolution-165','atlas-evolution-166','atlas-evolution-167','kanso-cold-169','ordinary-evolution-170','ordinary-cold-172','atlas-evolution-174','atlas-evolution-178','ordinary-evolution-179','ordinary-cold-180','ordinary-evolution-182']
trees=[f'{base}/{name}' for name in names for base in ['docs/reviews/v08','evidence/v08']]
trees += [f'{base}/release-checks/integration-{n}' for n in [164,168,171,173,175,181,184] for base in ['docs/reviews/v08','evidence/v08']]
trees += ['docs/studies/stillwork/refinement-50','docs/studies/stillwork/refinement-51','docs/studies/plain-brief-bookshop/refinement-13','docs/studies/plain-brief-bookshop/refinement-14','docs/studies/plain-brief-photography/refinement-16','docs/studies/plain-brief-photography/refinement-17','docs/studies/plain-brief-photography/refinement-18','docs/cases/products/training-atlas/v08/iteration-171','docs/cases/products/kanso/v08/iteration-165']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt','docs/cases/index.html','docs/cases/product-data.js','docs/cases/product-checks.json','docs/work/index.html','docs/studies/plain-brief-bookshop/index.html']
singles += ['docs/studies/plain-brief-bookshop/packages/bookshop-refinement-'+str(n)+'-offline.zip' for n in [13,14]]
singles += ['docs/work/assets/'+x for x in ['stillwork50.jpg','stillwork51.jpg','bookshop13.jpg','bookshop14.jpg','manri16.jpg','manri18.jpg']]
singles += ['docs/demo/'+x for x in ['demo.js','evolution.css','index.html','sw.js']]
singles += ['docs/studies/plain-brief-photography/'+x for x in ['app.js','evolution.css','index.html','sw.js']]
singles += ['skills/productive-ui/references/'+x for x in ['interaction.md','frontend-engineering.md']]
excluded={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db','runtime'}
currentOutputs={'release184-files.json','release184-stage.log','release184-stat.log','release184-publication-process.log','release184-commit.log','release184-push.log','release184-commit.json','release184-push.json','select-release-process.log'}
paths=set(singles);skipped=[]
for tree in trees:
 base=R/tree;assert base.is_dir(),tree
 for p in base.rglob('*'):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(R)
  if tree.endswith('integration-184') and p.name in currentOutputs:continue
  if any(x in excluded or x.startswith('profile-') for x in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):
   skipped.append(str(rel));continue
  paths.add(str(rel))
for rel in paths:assert (R/rel).is_file(),rel
assert not any('.artifacts' in Path(p).parts for p in paths)
assert not any(n in p for p in paths for n in ['atlas-cold-176/','kanso-evolution-177/','ordinary-evolution-183/','atlas-evolution-185/','stillwork/refinement-52/','bookshop/refinement-15/'])
inventory=[{'path':p,'bytes':(R/p).stat().st_size} for p in sorted(paths)]
assert all(x['bytes']<100_000_000 for x in inventory)
record={'at':datetime.now(timezone.utc).isoformat(),'scope':'Completed implementations165/166/167/170/174/178/179/182; actual integrations168/171/173/175/181; sealed reviews161/162/169/172/180; complete case publication184 and installed Skill lessons. Unfinished176/177/183/185 and unrelated work excluded.','files':inventory,'fileCount':len(inventory),'bytes':sum(x['bytes'] for x in inventory),'excludedEphemeralFiles':skipped}
(E/'release184-files.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(inventory),'bytes':record['bytes'],'largest':sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:12],'excludedEphemeralCount':len(skipped)},ensure_ascii=False),flush=True)
if '--stage' in sys.argv:
 assert 'Skill structure and maintained local links passed.' in (E/'maintained-check-process.log').read_text()
 assert json.loads((E/'products-check-process.log').read_text())['status']=='passed'
 static=json.loads((D/'static-case-render.json').read_text())
 assert static['after']['hasCurrentChange'] and static['after']['hasCurrentCheck'] and not static['after']['overflow']
 assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R)
 paths.add('evidence/v08/release-checks/integration-184/release184-files.json')
 p=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode() for x in sorted(paths))+b'\0',capture_output=True)
 (E/'release184-stage.log').write_bytes(p.stdout+p.stderr);assert p.returncode==0,p.stderr.decode()
 staged={x.decode() for x in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if x}
 assert staged<=paths
 print('RELEASE184_STAGED',len(staged),flush=True)
 stat=subprocess.check_output(['git','diff','--cached','--stat'],cwd=R,text=True)
 (E/'release184-stat.log').write_text(stat);print(stat.splitlines()[-1],flush=True)
