"""Select only the completed124 release and its frozen source/evidence."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-124';E=R/'evidence/v08/release-checks/integration-124'
completed=['atlas-cold-115','ordinary-cold-117','atlas-evolution-120','skill-evolution-121']
trees=[f'{base}/{name}' for name in completed for base in ['docs/reviews/v08','evidence/v08']]
trees += ['docs/reviews/v08/release-checks/integration-124','evidence/v08/release-checks/integration-124','docs/cases/products/atlas/v08/iteration-120']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/cases/index.html','docs/cases/product-data.js',
 'docs/compare/index.html','docs/work/index.html','docs/work/preview.jpg','docs/work/assets/atlas120.png','skills/productive-ui/scripts/capture-design.mjs']
singles += ['evidence/v08/release-checks/integration-119/'+n for n in [
 'google-post-release119.json','live-cloud-gallery119.json','release119-ci-current.json','release119-ci-final.json','release119-ci-initial.json',
 'release119-commit.json','release119-commit.log','release119-diff-check.log','release119-push.log','release119-source-diff-check.log','release119-stage.log','release119-stat.log','select-release119-process.log']]
excluded={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db'}
paths=set(singles)
for tree in trees:
    base=R/tree;assert base.is_dir(),tree
    for p in base.rglob('*'):
        if not p.is_file() or p.is_symlink():continue
        rel=p.relative_to(R)
        if p.name=='release124-files.json':continue
        if any(x in excluded for x in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):continue
        paths.add(str(rel))
for rel in paths:assert (R/rel).is_file(),rel
assert not any(x in p for p in paths for x in ['ordinary-cold-110','ordinary-evolution-122','atlas-cold-123','kanso-cold-118'])
assert not any('.artifacts' in Path(p).parts for p in paths)
inventory=[{'path':p,'bytes':(R/p).stat().st_size} for p in sorted(paths)]
report={'recordedAt':datetime.now(timezone.utc).isoformat(),'scope':'Completed115Phase2/117/120/121 plus124 publication and119 receipts. Active118/122/123, actual project git state and unrelated generated outputs excluded.','files':inventory,'fileCount':len(inventory),'bytes':sum(x['bytes'] for x in inventory)}
(E/'release124-files.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'fileCount':len(inventory),'bytes':report['bytes'],'largest':sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:8]},ensure_ascii=False,indent=2),flush=True)
if '--stage' in sys.argv:
    assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R),'Existing staged paths require inspection.'
    paths.add('evidence/v08/release-checks/integration-124/release124-files.json')
    r=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(p.encode() for p in sorted(paths))+b'\0',capture_output=True)
    (E/'release124-stage.log').write_bytes(r.stdout+r.stderr);assert r.returncode==0,r.stderr.decode()
    actual={p.decode() for p in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if p}
    assert actual<=paths,sorted(actual-paths)
    check=subprocess.run(['git','diff','--cached','--check'],cwd=R,capture_output=True,text=True)
    (E/'release124-diff-check.log').write_text(check.stdout+check.stderr)
    active=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/work','docs/cases/index.html','docs/cases/product-data.js','docs/compare/index.html','skills/productive-ui/scripts/capture-design.mjs']
    sc=subprocess.run(['git','diff','--cached','--check','--',*active],cwd=R,capture_output=True,text=True)
    (E/'release124-source-diff-check.log').write_text(sc.stdout+sc.stderr)
    assert sc.returncode==0,sc.stdout+sc.stderr
    stat=subprocess.run(['git','diff','--cached','--stat'],cwd=R,capture_output=True,text=True)
    (E/'release124-stat.log').write_text(stat.stdout)
    print('RELEASE124_STAGED',len(actual),'SOURCE_CHECK',sc.returncode,'ARCHIVED_RAW_WHITESPACE',check.returncode,flush=True)
    print(stat.stdout.splitlines()[-1],flush=True)
