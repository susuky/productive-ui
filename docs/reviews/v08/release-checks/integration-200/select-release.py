from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-200';E=R/'evidence/v08/release-checks/integration-200'
trees=['docs/reviews/v08/ordinary-evolution-199','evidence/v08/ordinary-evolution-199','docs/reviews/v08/release-checks/integration-200','evidence/v08/release-checks/integration-200','docs/studies/stillwork/refinement-53','docs/studies/plain-brief-photography/refinement-20','evidence/v08/release-checks/integration-190/live']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt','skills/productive-ui/SKILL.md','skills/productive-ui/references/frontend-engineering.md','docs/reviews/v08/release-checks/integration-190/verify-live-publication.py']
singles+=['docs/demo/'+x for x in ['demo.js','evolution.css','index.html','sw.js']]
singles+=['docs/studies/plain-brief-photography/'+x for x in ['app.js','index.html','sw.js']]
exclude={'__pycache__','node_modules','.git','profile','profiles','Cache','GPUCache','runtime-db','runtime'}
self_outputs={'release200-files.json','release200-stage.log','release200-stat.log','release200-select-process.log','release200-commit.log','release200-push.log','release200-commit.json','release200-push.json'}
paths=set(singles);skipped=[]
for tree in trees:
 base=R/tree;assert base.is_dir()
 for p in base.rglob('*'):
  if not p.is_file()or p.is_symlink():continue
  rel=p.relative_to(R)
  if tree.endswith('integration-200')and p.name in self_outputs:continue
  if any(x in exclude or x.startswith('profile-')for x in rel.parts)or p.suffix in{'.pyc','.db','.sqlite','.sqlite3'}or p.name.endswith(('-wal','-shm')):skipped.append(str(rel));continue
  paths.add(str(rel))
for p in paths:
 assert(R/p).is_file(),p
 assert '.artifacts'not in Path(p).parts
 assert not any(x in p for x in ['atlas-cold-176/','kanso-evolution-177/','atlas-evolution-196/','kanso-evolution-198/','novice-builder-201/','frame-studio/']),p
items=[{'path':p,'bytes':(R/p).stat().st_size}for p in sorted(paths)]
assert all(x['bytes']<100_000_000 for x in items)
check=(E/'repository-check-process.log').read_text().splitlines()
# The full working-tree check is retained as failed. Every reported path is in
# another active, unreleased builder task. CI must run the unchanged checker
# against this exact committed release before completion is claimed.
assert check and all(x.startswith('docs/reviews/v08/novice-builder-201/route-')and': broken link /studies/frame-studio/assets/'in x for x in check if x.strip()),check
record={'at':datetime.now(timezone.utc).isoformat(),'scope':'Completed199; exact200 canonical/archive/native/public integration; two Skill lessons captured for ongoing201; previous190 live publication proof. Active196/198/201 and archived176/177 are excluded.','fileCount':len(items),'bytes':sum(x['bytes']for x in items),'files':items,'excludedEphemeral':skipped,'fullWorkingTreeCheck':'failed only in unreleased201 route files; original log retained','exactReleaseCIGate':'required after commit; not yet observed'}
(E/'release200-files.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(items),'bytes':record['bytes'],'largest':sorted(items,key=lambda x:x['bytes'],reverse=True)[:5],'excludedEphemeral':len(skipped)}),flush=True)
if '--stage'in sys.argv:
 assert json.loads((E/'ordinary199-native-completion.json').read_text())['complete']
 assert json.loads((E/'public-browser/verification.json').read_text())['complete']
 assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R)
 paths.add(str((E/'release200-files.json').relative_to(R)))
 run=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode()for x in sorted(paths))+b'\0',capture_output=True)
 (E/'release200-stage.log').write_bytes(run.stdout+run.stderr);assert run.returncode==0,run.stderr
 staged={x.decode()for x in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0')if x}
 assert staged<=paths
 stat=subprocess.check_output(['git','diff','--cached','--stat'],cwd=R,text=True);(E/'release200-stat.log').write_text(stat)
 print(json.dumps({'staged':len(staged),'stat':stat.splitlines()[-1]}),flush=True)
