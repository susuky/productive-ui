from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-164'
E=R/'evidence/v08/release-checks/integration-164'
names=['atlas-evolution-153','kanso-evolution-155','ordinary-evolution-156','kanso-cold-159','skill-improvement-160']
trees=[f'{base}/{name}' for name in names for base in ['docs/reviews/v08','evidence/v08']]
trees += [f'{base}/release-checks/integration-{n}' for n in [154,157,158,163,164] for base in ['docs/reviews/v08','evidence/v08']]
trees += ['docs/studies/stillwork/refinement-49','docs/studies/plain-brief-bookshop/refinement-12','docs/studies/plain-brief-photography/refinement-15','docs/cases/products/training-atlas/v08/iteration-153','docs/cases/products/kanso/v08/iteration-155']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt','docs/cases/index.html','docs/cases/product-data.js','docs/cases/product-checks.json','docs/work/index.html','docs/studies/plain-brief-bookshop/index.html','docs/studies/plain-brief-bookshop/packages/bookshop-refinement-12-offline.zip']
singles += ['docs/work/assets/'+x for x in ['atlas153-recording.png','kanso155-writing.png','stillwork49.png','bookshop12.png','manri15.png']]
singles += ['docs/demo/'+x for x in ['demo.js','evolution.css','index.html','sw.js']]
singles += ['docs/studies/plain-brief-photography/'+x for x in ['app.js','evolution.css','index.html','sw.js']]
singles += ['skills/productive-ui/references/'+x for x in ['interaction.md','frontend-engineering.md']]
excluded={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db','runtime'}
currentOutputs={'release164-files.json','release164-stage.log','release164-stat.log','release164-publication-process.log','release164-commit.log','release164-push.log','release164-commit.json','release164-push.json','select-release-process.log'}
paths=set(singles);skipped=[]
for tree in trees:
 base=R/tree;assert base.is_dir(),tree
 for p in base.rglob('*'):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(R)
  if tree.endswith('integration-164') and p.name in currentOutputs:continue
  if any(x in excluded or x.startswith('profile-') for x in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):
   skipped.append(str(rel));continue
  paths.add(str(rel))
for rel in paths:assert (R/rel).is_file(),rel
assert not any('.artifacts' in Path(p).parts for p in paths)
assert not any(n in p for p in paths for n in ['atlas-cold-161/','ordinary-cold-162/','kanso-evolution-165/','atlas-evolution-166/'])
inventory=[{'path':p,'bytes':(R/p).stat().st_size} for p in sorted(paths)]
assert all(x['bytes']<100_000_000 for x in inventory)
record={'at':datetime.now(timezone.utc).isoformat(),'scope':'Completed153/155/156 implementations, actual157/158/163 integrations, sealed159, Skill160, current static publication164 and completed154 receipts. Active161/162/165/166 excluded.','files':inventory,'fileCount':len(inventory),'bytes':sum(x['bytes'] for x in inventory),'excludedEphemeralFiles':skipped}
(E/'release164-files.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(inventory),'bytes':record['bytes'],'largest':sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:8],'excludedEphemeralCount':len(skipped)},ensure_ascii=False),flush=True)
if '--stage' in sys.argv:
 assert 'Skill structure and maintained local links passed.' in (E/'maintained-check-process.log').read_text()
 assert json.loads((E/'products-check-process.log').read_text())['status']=='passed'
 static=json.loads((D/'static-case-render.json').read_text())
 assert static['after']['hasCurrentChange'] and static['after']['hasCurrentCheck'] and not static['after']['overflow']
 assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R)
 paths.add('evidence/v08/release-checks/integration-164/release164-files.json')
 p=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode() for x in sorted(paths))+b'\0',capture_output=True)
 (E/'release164-stage.log').write_bytes(p.stdout+p.stderr);assert p.returncode==0,p.stderr.decode()
 staged={x.decode() for x in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if x}
 assert staged<=paths
 print('RELEASE164_STAGED',len(staged),flush=True)
 stat=subprocess.check_output(['git','diff','--cached','--stat'],cwd=R,text=True)
 (E/'release164-stat.log').write_text(stat);print(stat.splitlines()[-1],flush=True)
