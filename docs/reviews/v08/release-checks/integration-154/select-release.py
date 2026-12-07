from pathlib import Path
from datetime import datetime, timezone
import json, subprocess, sys
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-154'
E=R/'evidence/v08/release-checks/integration-154'
names=['atlas-evolution-127','kanso-evolution-126','ordinary-evolution-132','atlas-cold-134','kanso-cold-135','ordinary-cold-136','ordinary-cold-151','atlas-evolution-139','kanso-evolution-140','ordinary-evolution-141','skill-evolution-148','atlas-cold-149','kanso-cold-150','skill-evolution-152']
trees=[f'{base}/{name}' for name in names for base in ['docs/reviews/v08','evidence/v08']]
trees += [f'{base}/release-checks/integration-{n}' for n in [131,133,138,142,143,144,154] for base in ['docs/reviews/v08','evidence/v08']]
trees += ['docs/studies/stillwork/refinement-47','docs/studies/stillwork/refinement-48','docs/studies/plain-brief-bookshop/refinement-10','docs/studies/plain-brief-bookshop/refinement-11','docs/studies/plain-brief-photography/refinement-13','docs/studies/plain-brief-photography/refinement-14','docs/cases/products/atlas/v08/iteration-139','docs/cases/products/kanso/v08/iteration-140']
singles=['docs/reference.css','docs/work/assets/stillwork48.png','README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt','docs/cases/product-data.js','docs/work/index.html','docs/work/assets/atlas127.jpg','docs/work/assets/kanso140-writing.jpg','docs/work/assets/bookshop10.jpg','docs/work/assets/bookshop11.jpg','docs/work/assets/kanso105.jpg','docs/studies/plain-brief-bookshop/index.html','docs/studies/plain-brief-bookshop/packages/bookshop-refinement-10-offline.zip','docs/studies/plain-brief-bookshop/packages/bookshop-refinement-11-offline.zip']
singles += ['docs/demo/'+n for n in ['demo.js','evolution.css','index.html','sw.js']]
singles += ['docs/studies/plain-brief-photography/'+n for n in ['app.js','evolution.css','index.html','sw.js']]
singles += ['skills/productive-ui/'+n for n in ['references/frontend-engineering.md','references/layout.md','references/brand-production.md','scripts/design-catalog.py','data/HALLMARK-MIT-LICENSE.txt']]
singles += [str(p.relative_to(R)) for p in (R/'evidence/v08/release-checks/integration-137').glob('release137-*') if p.is_file()]
singles += ['evidence/v08/release-checks/integration-130/'+n for n in ['release130-commit.json','release130-commit.log','release130-push.log']]
paths=set(singles)
excluded={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db','runtime'}
skipped=[]
for tree in trees:
    base=R/tree;assert base.is_dir(),tree
    for p in base.rglob('*'):
        if not p.is_file() or p.is_symlink():continue
        rel=p.relative_to(R)
        if p.name in {'release154-files.json','select-release-process.log','release154-stage.log','release154-stat.log','release154-publication-process.log','release154-commit.log','release154-push.log','release154-commit.json','release154-push.json'}:continue
        if any(part in excluded or part.startswith('profile-') for part in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):
            skipped.append(str(rel));continue
        paths.add(str(rel))
for rel in paths:assert (R/rel).is_file(),rel
assert not any('.artifacts' in Path(p).parts for p in paths)
assert not any(n in p for p in paths for n in ['atlas-evolution-153/','kanso-evolution-155/','ordinary-evolution-156/'])
inventory=[{'path':p,'bytes':(R/p).stat().st_size} for p in sorted(paths)]
assert all(x['bytes']<100_000_000 for x in inventory),[x for x in inventory if x['bytes']>=100_000_000]
record={'at':datetime.now(timezone.utc).isoformat(),'scope':'Completed real-app refinements and actual deployments through139/140, full independent134/135/136/149/150/151 reports, ordinary141 canonical integration, current gallery/copy, Skill148 and curated material152. Active153/155/156 and unrelated generated results excluded.','files':inventory,'fileCount':len(inventory),'bytes':sum(x['bytes'] for x in inventory),'excludedEphemeralFiles':skipped}
(E/'release154-files.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(inventory),'bytes':record['bytes'],'largest':sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:8],'excludedEphemeralCount':len(skipped)},ensure_ascii=False),flush=True)
if '--stage' in sys.argv:
    assert json.loads((E/'publication-browser.json').read_text())['passed']
    assert json.loads((R/'evidence/v08/skill-evolution-152/validation.json').read_text())['pass']
    assert 'Skill structure and maintained local links passed.' in (E/'maintained-final-check.log').read_text()
    assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R),'Existing staged changes require inspection.'
    paths.add('evidence/v08/release-checks/integration-154/release154-files.json')
    staged=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(p.encode() for p in sorted(paths))+b'\0',capture_output=True)
    (E/'release154-stage.log').write_bytes(staged.stdout+staged.stderr);assert staged.returncode==0,staged.stderr.decode()
    actual={p.decode() for p in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if p}
    assert actual<=paths,sorted(actual-paths)
    maintained=[p for p in actual if (p in singles and not p.startswith('evidence/')) or p.startswith(('skills/productive-ui/','docs/reviews/v08/release-checks/integration-154/')) and not p.endswith('.patch')]
    checked=subprocess.run(['git','diff','--cached','--check','--',*sorted(set(maintained))],cwd=R,text=True,capture_output=True)
    (E/'release154-source-diff-check.log').write_text(checked.stdout+checked.stderr)
    assert checked.returncode==0,checked.stdout+checked.stderr
    stat=subprocess.run(['git','diff','--cached','--stat'],cwd=R,text=True,capture_output=True)
    (E/'release154-stat.log').write_text(stat.stdout)
    print('RELEASE154_STAGED',len(actual),'SOURCE_CHECK',checked.returncode,flush=True)
    print(stat.stdout.splitlines()[-1],flush=True)
