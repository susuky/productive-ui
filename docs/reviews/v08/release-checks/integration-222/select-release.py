from pathlib import Path
from datetime import datetime,timezone
import json,re,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-222'
completed=['atlas-evolution-208','ordinary-cold-211','kanso-evolution-212','kanso-save-220','publication-evolution-217']
trees=[f'{prefix}/{name}'for prefix in ['docs/reviews/v08','evidence/v08']for name in completed]
trees += [f'{prefix}/release-checks/integration-{n}'for prefix in ['docs/reviews/v08','evidence/v08']for n in [213,221,222]]
trees += [f'{prefix}/release-checks/kanso-spacing-218'for prefix in ['docs/reviews/v08','evidence/v08']]
trees += ['docs/cases/products/training-atlas/v08/iteration-213','docs/cases/products/kanso/v08/iteration-222']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/llms.txt','skills/productive-ui/references/frontend-engineering.md','docs/cases/product-data.js','docs/cases/products.js','docs/cases/index.html','docs/work/index.html']
excluded_parts={'__pycache__','node_modules','.git','profile','profiles','Cache','GPUCache','runtime-db','runtime'}
atlas_changed=set(re.findall(r'^\+\+\+ b/(.+)$',(R/'docs/reviews/v08/release-checks/integration-213/atlas-final-source.patch').read_text(),re.M))
atlas_changed.update(x['path']for x in json.loads((R/'evidence/v08/atlas-evolution-208/changed-frontend-files.json').read_text()))
kanso_changed={'src/App.tsx','src/lib/collab.ts','src/components/KnowledgeDesk.tsx','src/components/knowledge-desk.css','src/lib/workspaceNotes.ts','src/components/OfflineManager.tsx','src/components/RecordProperties.tsx','src/i18n-catalog.json'}
paths=set(singles);skipped=[]
for tree in trees:
 base=R/tree
 assert base.is_dir(),tree
 for p in base.rglob('*'):
  if not p.is_file()or p.is_symlink():continue
  rel=str(p.relative_to(R));parts=Path(rel).parts
  if p.parent==E and p.name.startswith('release222-'):continue
  if any(x in excluded_parts or x.startswith('profile-')for x in parts)or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'}or p.name.endswith(('-wal','-shm'))or p.name in {'access-private.json','auth-private.json'}:
   skipped.append({'path':rel,'reason':'owned runtime state'});continue
  if '/preimages/'in rel or '/current-preimages/'in rel:
   source=rel.split('/preimages/',1)[-1]if '/preimages/'in rel else rel.split('/current-preimages/',1)[-1]
   permitted=atlas_changed if source.startswith('apps/')else kanso_changed
   if source not in permitted:
    skipped.append({'path':rel,'reason':'unchanged actual frontend input retained on host'});continue
  paths.add(rel)
for p in paths:
 assert(R/p).is_file(),p
 assert'.artifacts'not in Path(p).parts,p
 assert not any(x in p for x in ['atlas-cold-176/','kanso-evolution-177/','ordinary-evolution-214/','atlas-kanso-cold-215/']),p
items=[{'path':p,'bytes':(R/p).stat().st_size}for p in sorted(paths)]
assert all(x['bytes']<100_000_000 for x in items)
record={'at':datetime.now(timezone.utc).isoformat(),'scope':'Closed208/211/212, finalAtlas213, Kanso218 failure/220 correction/221 candidate/222 actual delivery, publication217, currentREADME/llms/Skill guidance. Active214/215 and archived176/177 excluded. Runtime profiles and unchanged actual source preimages remain on host.','fileCount':len(items),'bytes':sum(x['bytes']for x in items),'files':items,'excluded':skipped,'exactReleaseCIGate':'Original Check, install and Pages workflows on resulting commit.'}
(E/'release222-files.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(items),'bytes':record['bytes'],'largest':sorted(items,key=lambda x:x['bytes'],reverse=True)[:5],'excluded':len(skipped)}),flush=True)
if'--stage'in sys.argv:
 assert json.loads((E/'case-browser-qualified/verification.json').read_text())['complete']
 assert json.loads((E/'kanso-deployment/browser.json').read_text())['complete']
 assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R)
 paths.add(str((E/'release222-files.json').relative_to(R)))
 p=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode()for x in sorted(paths))+b'\0',capture_output=True)
 (E/'release222-stage.log').write_bytes(p.stdout+p.stderr);assert p.returncode==0,p.stderr
 staged={x.decode()for x in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0')if x}
 assert staged<=paths
 stat=subprocess.check_output(['git','diff','--cached','--stat'],cwd=R,text=True)
 (E/'release222-stat.log').write_text(stat)
 print(json.dumps({'staged':len(staged),'stat':stat.splitlines()[-1]}),flush=True)
