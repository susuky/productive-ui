from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-130';E=R/'evidence/v08/release-checks/integration-130'
assert json.loads((E/'publication-browser.json').read_text())['passed']
assert json.loads((E/'canonical122/replay-20261207T000754Z/RESULT.json').read_text())['passed']
assert json.loads((E/'bookshop9-portable/verification.json').read_text())['pass']
trees=[f'{base}/{name}' for name in ['ordinary-evolution-122','ordinary-cold-129'] for base in ['docs/reviews/v08','evidence/v08']]
trees+=['docs/reviews/v08/release-checks/integration-130','evidence/v08/release-checks/integration-130','docs/studies/stillwork/refinement-46','docs/studies/plain-brief-bookshop/refinement-9','docs/studies/plain-brief-photography/refinement-12']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/work/index.html','docs/work/assets/bookshop9.jpg','docs/studies/plain-brief-bookshop/index.html','docs/studies/plain-brief-bookshop/packages/bookshop-refinement-9-offline.zip']
singles+=['docs/demo/'+n for n in ['evolution.css','demo.js','index.html','sw.js']]
singles+=['docs/studies/plain-brief-photography/'+n for n in ['evolution.css','index.html','sw.js']]
singles+=['evidence/v08/release-checks/integration-128/'+n for n in ['release128-ci-final.json','release128-ci-initial.json','release128-push.log','live-cloud-publication.json','release128-commit.log','release128-commit.json','release128-source-diff-check-followup.log']]
paths=set(singles);excluded={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db'}
for tree in trees:
 base=R/tree;assert base.is_dir(),tree
 for p in base.rglob('*'):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(R)
  if p.name in {'release130-files.json','select-release-process.log'}:continue
  if any(x in excluded for x in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):continue
  paths.add(str(rel))
for rel in paths:assert (R/rel).is_file(),rel
assert not any(x in p for p in paths for x in ['ordinary-evolution-132','kanso-evolution-126','atlas-evolution-127','refinement-47/','refinement-10/','refinement-13/'])
assert not any('.artifacts' in Path(p).parts for p in paths)
inventory=[dict(path=p,bytes=(R/p).stat().st_size) for p in sorted(paths)]
record=dict(at=datetime.now(timezone.utc).isoformat(),scope='Completed ordinary122 successors, full original cold129 review, canonical/native integration130 and final publication128 receipts. Active actual-app and ordinary132 work excluded.',files=inventory,fileCount=len(inventory),bytes=sum(x['bytes'] for x in inventory))
(E/'release130-files.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(fileCount=len(inventory),bytes=record['bytes'],largest=sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:5]),ensure_ascii=False),flush=True)
if '--stage' in sys.argv:
 assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R),'Inspect existing staged changes first.'
 paths.add('evidence/v08/release-checks/integration-130/release130-files.json')
 result=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(p.encode() for p in sorted(paths))+b'\0',capture_output=True)
 (E/'release130-stage.log').write_bytes(result.stdout+result.stderr);assert result.returncode==0,result.stderr.decode()
 staged={p.decode() for p in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if p}
 assert staged<=paths,sorted(staged-paths)
 maintained=[p for p in staged if p in singles and not p.startswith('evidence/') or p.startswith(('docs/demo/','docs/studies/stillwork/refinement-46/','docs/studies/plain-brief-bookshop/refinement-9/','docs/studies/plain-brief-photography/refinement-12/'))]
 maintained+=[p for p in staged if p.startswith('docs/reviews/v08/release-checks/integration-130/') and not p.endswith('.patch')]
 check=subprocess.run(['git','diff','--cached','--check','--',*sorted(set(maintained))],cwd=R,text=True,capture_output=True)
 (E/'release130-source-diff-check.log').write_text(check.stdout+check.stderr);assert check.returncode==0,check.stdout+check.stderr
 stat=subprocess.run(['git','diff','--cached','--stat'],cwd=R,text=True,capture_output=True);(E/'release130-stat.log').write_text(stat.stdout)
 print('RELEASE130_STAGED',len(staged),'SOURCE_CHECK',check.returncode,flush=True);print(stat.stdout.splitlines()[-1],flush=True)
