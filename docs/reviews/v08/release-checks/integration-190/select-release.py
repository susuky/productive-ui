from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-190'
E=R/'evidence/v08/release-checks/integration-190'
names=['ordinary-evolution-183','atlas-evolution-185','skill-cold-186','ordinary-evolution-187','atlas-cold-189','morrow-evolution-191','morrow-cold-194','morrow-evolution-195','ordinary-cold-197']
trees=[f'{base}/{name}' for name in names for base in ['docs/reviews/v08','evidence/v08']]
trees += [f'{base}/release-checks/integration-{n}' for n in [188,190,193] for base in ['docs/reviews/v08','evidence/v08']]
trees += ['docs/studies/stillwork/refinement-52','docs/studies/plain-brief-bookshop/refinement-15','docs/studies/plain-brief-bookshop/refinement-16','docs/studies/plain-brief-photography/refinement-19','docs/studies/morrow-press','docs/cases/products/training-atlas/v08/iteration-185']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt','docs/cases/index.html','docs/cases/product-data.js','docs/cases/product-checks.json','docs/work/index.html','docs/studies/plain-brief-bookshop/index.html','docs/studies/plain-brief-photography/README.md','docs/studies/plain-brief-photography/README.zh-TW.md','skills/productive-ui/references/frontend-engineering.md','docs/reviews/v08/release-checks/integration-184/ci-followup.md','evidence/v08/release-checks/integration-184/semantic-date-fix-ci.json']
singles += [f'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-{n}-offline.zip' for n in [15,16]]
singles += ['docs/work/assets/'+x for x in ['stillwork52.jpg','bookshop16.jpg','manri19.jpg','morrow3.jpg']]
singles += ['docs/demo/'+x for x in ['demo.js','evolution.css','index.html','sw.js']]
singles += ['docs/studies/plain-brief-photography/'+x for x in ['app.js','evolution.css','index.html','sw.js']]
excluded={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db','runtime'}
current_outputs={'release190-files.json','release190-stage.log','release190-stat.log','release190-publication-process.log','release190-commit.log','release190-push.log','release190-commit.json','release190-push.json','select-release-process.log'}
paths=set(singles);skipped=[]
for tree in trees:
 base=R/tree;assert base.is_dir(),tree
 for p in base.rglob('*'):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(R)
  if tree.endswith('integration-190') and p.name in current_outputs:continue
  if any(x in excluded or x.startswith('profile-') for x in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):
   skipped.append(str(rel));continue
  paths.add(str(rel))
for path in paths:assert (R/path).is_file(),path
assert not any('.artifacts' in Path(p).parts for p in paths)
for forbidden in ['atlas-cold-176/','kanso-evolution-177/','atlas-evolution-196/','kanso-evolution-198/','ordinary-evolution-199/','refinement-53/','plain-brief-photography/refinement-20/']:
 assert not any(forbidden in p for p in paths),forbidden
inventory=[{'path':p,'bytes':(R/p).stat().st_size} for p in sorted(paths)]
assert all(x['bytes']<100_000_000 for x in inventory)
record={'at':datetime.now(timezone.utc).isoformat(),'scope':'Completed implementations183/185/187/191/195; integrations188/190/193; sealed reviews186/189/194/197; complete current publication and Skill lessons. Unfinished196/198/199, archived176/177 and unrelated generated changes excluded.','files':inventory,'fileCount':len(inventory),'bytes':sum(x['bytes'] for x in inventory),'excludedEphemeralFiles':skipped}
(E/'release190-files.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(inventory),'bytes':record['bytes'],'largest':sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:10],'excludedEphemeralCount':len(skipped)},ensure_ascii=False),flush=True)
if '--stage' in sys.argv:
 assert 'Skill structure and maintained local links passed.' in (E/'maintained197-check-process.log').read_text()
 assert json.loads((E/'public197/browser/verification.json').read_text())['complete']
 assert json.loads((E/'products-check-qualified-process.log').read_text())['status']=='passed'
 static=json.loads((D/'case-render-qualified/static-case-render.json').read_text())
 assert not static['after']['overflow']
 assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R)
 paths.add('evidence/v08/release-checks/integration-190/release190-files.json')
 p=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode() for x in sorted(paths))+b'\0',capture_output=True)
 (E/'release190-stage.log').write_bytes(p.stdout+p.stderr);assert p.returncode==0,p.stderr.decode()
 staged={x.decode() for x in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if x}
 assert staged<=paths
 print('RELEASE190_STAGED',len(staged),flush=True)
 stat=subprocess.check_output(['git','diff','--cached','--stat'],cwd=R,text=True)
 (E/'release190-stat.log').write_text(stat);print(stat.splitlines()[-1],flush=True)
