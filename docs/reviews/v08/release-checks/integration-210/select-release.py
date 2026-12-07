from pathlib import Path
from datetime import datetime, timezone
import json, subprocess, sys
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-210'
E=R/'evidence/v08/release-checks/integration-210'
completed=['atlas-evolution-196','kanso-evolution-198','novice-builder-201','ordinary-cold-203','frame-cold-204','atlas-cold-205','ordinary-evolution-206','frame-evolution-207']
trees=[f'{prefix}/{name}' for prefix in ['docs/reviews/v08','evidence/v08'] for name in completed]
trees += [f'{prefix}/release-checks/integration-{n}' for prefix in ['docs/reviews/v08','evidence/v08'] for n in [202,210]]
trees += ['docs/studies/frame-studio','evidence/v08/release-checks/integration-200/live']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt','docs/work/index.html','docs/work/preview.jpg','docs/reviews/v08/release-checks/integration-200/verify-live-publication.py','docs/reviews/v08/release-checks/integration-200/pages-deployment-followup.md','evidence/v08/release-checks/integration-200/pages-followup-publication.json']
singles += ['docs/work/assets/'+x for x in ['stillwork54.jpg','manri21.jpg','bookshop17.jpg','morrow4.jpg','frame207.png']]
promotion=json.loads((E/'promotion.json').read_text())
singles += [x['path'] for kind in ['newFiles','changedCanonicalFiles'] for x in promotion[kind]]
excluded_parts={'__pycache__','node_modules','.git','profile','profiles','Cache','GPUCache','runtime-db','runtime'}
self_outputs={'release210-files.json','release210-stage.log','release210-stat.log','release210-select-process.log','release210-commit.log','release210-push.log','release210-commit.json','release210-push.json','release210-ci-observation.json'}
actual_changed={'src/components/EditorRichContent.tsx','src/components/SaveStatus.tsx','src/lib/localNotes.ts','src/App.tsx','src/lib/offlineWorkspace.ts','public/sw.js','src/lib/localCapture.ts','src/lib/captureDraft.ts'}
source_before_prefixes=['evidence/v08/release-checks/integration-202/kanso/'+part+'/source-before/' for part in ['current-source-build','latest-stable-source-build']]
paths=set(singles);skipped=[]
for tree in trees:
 base=R/tree
 assert base.is_dir(),tree
 for p in base.rglob('*'):
  if not p.is_file() or p.is_symlink():continue
  rel=str(p.relative_to(R));parts=Path(rel).parts
  if str(p.parent)==str(E) and p.name in self_outputs:continue
  if any(x in excluded_parts or x.startswith('profile-') for x in parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):
   skipped.append({'path':rel,'reason':'ephemeral runtime'});continue
  prefix=next((x for x in source_before_prefixes if rel.startswith(x)),None)
  if prefix and rel[len(prefix):] not in actual_changed:
   skipped.append({'path':rel,'reason':'unchanged actual frontend source; full captured input retained on host'});continue
  paths.add(rel)
for p in paths:
 assert (R/p).is_file(),p
 assert '.artifacts' not in Path(p).parts,p
 assert not any(x in p for x in ['atlas-cold-176/','kanso-evolution-177/','atlas-evolution-208/','kanso-cold-209/']),p
items=[{'path':p,'bytes':(R/p).stat().st_size} for p in sorted(paths)]
assert all(x['bytes']<100_000_000 for x in items)
record={'at':datetime.now(timezone.utc).isoformat(),'scope':'Completed196/198/201/202/203/204/205/206/207 and exact210 integration/public entry. Previous200 live publication proof. Active208/209 and archived176/177 excluded. Actual Kanso captured source-before publishes only eight touched frontend paths; unchanged captures remain on host.','fileCount':len(items),'bytes':sum(x['bytes'] for x in items),'files':items,'excluded':skipped,'exactReleaseCIGate':'Unchanged original Check, install and Pages workflows required on resulting commit.'}
(E/'release210-files.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(items),'bytes':record['bytes'],'largest':sorted(items,key=lambda x:x['bytes'],reverse=True)[:5],'excluded':len(skipped)}),flush=True)
if '--stage' in sys.argv:
 assert promotion['complete']
 assert json.loads((E/'public-browser/verification.json').read_text())['complete']
 assert json.loads((E/'canonical-frame-qualified/verification.json').read_text())['complete']
 assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R)
 paths.add(str((E/'release210-files.json').relative_to(R)))
 run=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode() for x in sorted(paths))+b'\0',capture_output=True)
 (E/'release210-stage.log').write_bytes(run.stdout+run.stderr)
 assert run.returncode==0,run.stderr
 staged={x.decode() for x in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if x}
 assert staged<=paths
 stat=subprocess.check_output(['git','diff','--cached','--stat'],cwd=R,text=True)
 (E/'release210-stat.log').write_text(stat)
 print(json.dumps({'staged':len(staged),'stat':stat.splitlines()[-1]}),flush=True)
