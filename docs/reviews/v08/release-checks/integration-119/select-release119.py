"""Select the completed119 release and retained frozen evidence for a scoped git publication."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys,re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-119';E=R/'evidence/v08/release-checks/integration-119'
completed=['ordinary-cold-111','atlas-evolution-112','kanso-evolution-113','ordinary-evolution-116']
trees=[f'{base}/{name}' for name in completed for base in ['docs/reviews/v08','evidence/v08']]
trees += ['docs/reviews/v08/atlas-cold-115','evidence/v08/atlas-cold-115',
'docs/reviews/v08/release-checks/integration-119','evidence/v08/release-checks/integration-119',
'docs/cases/products/atlas/v08/iteration-112','docs/cases/products/kanso/v08/iteration-113',
'docs/studies/stillwork/refinement-45','docs/studies/plain-brief-bookshop/refinement-8','docs/studies/plain-brief-photography/refinement-11']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/cases/index.html','docs/cases/product-data.js','docs/cases/product-checks.json',
'docs/compare/index.html','docs/demo/index.html','docs/demo/demo.js','docs/demo/evolution.css','docs/demo/sw.js',
'docs/studies/plain-brief-bookshop/index.html','docs/studies/plain-brief-bookshop/packages/bookshop-refinement-8-offline.zip',
'docs/studies/plain-brief-photography/index.html','docs/studies/plain-brief-photography/app.js','docs/studies/plain-brief-photography/evolution.css','docs/studies/plain-brief-photography/sw.js',
'docs/work/index.html','docs/work/preview.jpg']
singles += ['docs/work/assets/'+n for n in ['atlas112.png','kanso113-writing.png','stillwork45.jpg','manri11.jpg','bookshop8.jpg']]
singles += ['evidence/v08/skill-evolution-114/'+n for n in ['publication-git-process.log','publication-git.json','release-ci-final.json']]
singles += ['evidence/v08/release-checks/integration-108/'+n for n in ['release108-ci-current.json','release108-commit.json','release108-commit.log','release108-diff-check.log','release108-push.log','release108-source-diff-check.log','release108-stage.log','release108-stat.log']]
excluded={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db','phase2'}
paths=set(singles)
for tree in trees:
    base=R/tree;assert base.is_dir(),tree
    for p in base.rglob('*'):
        if not p.is_file() or p.is_symlink():continue
        rel=p.relative_to(R)
        if p.name=='release119-files.json':continue
        if any(x in excluded for x in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):continue
        if 'atlas-cold-115' in rel.parts and (p.name.startswith('phase2') or p.name=='durable-status.md'):continue
        paths.add(str(rel))
for rel in paths:assert (R/rel).is_file(),rel
assert not any('ordinary-cold-117' in p or 'atlas-evolution-120' in p or 'ordinary-cold-110' in p or '.artifacts' in Path(p).parts for p in paths)
assert not any('phase2' in Path(p).parts for p in paths if 'atlas-cold-115' in p)
inventory=[{'path':p,'bytes':(R/p).stat().st_size} for p in sorted(paths)]
report={'at':datetime.now(timezone.utc).isoformat(),'scope':'Completed111/112/113/115Phase1/116 and integrated119 release. Active115Phase2/117/120, actual project git state and unrelated generated outputs excluded.','files':inventory,'fileCount':len(inventory),'bytes':sum(x['bytes'] for x in inventory)}
(E/'release119-files.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'fileCount':len(inventory),'bytes':report['bytes'],'largest':sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:8]},ensure_ascii=False,indent=2),flush=True)
if '--stage' in sys.argv:
    assert not subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R),'Existing staged paths require inspection.'
    paths.add('evidence/v08/release-checks/integration-119/release119-files.json')
    r=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(p.encode() for p in sorted(paths))+b'\0',capture_output=True)
    (E/'release119-stage.log').write_bytes(r.stdout+r.stderr);assert r.returncode==0,r.stderr.decode()
    actual={p.decode() for p in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if p}
    assert actual<=paths,sorted(actual-paths)
    check=subprocess.run(['git','diff','--cached','--check'],cwd=R,capture_output=True,text=True)
    (E/'release119-diff-check.log').write_text(check.stdout+check.stderr)
    active=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/demo','docs/work','docs/cases/index.html','docs/cases/product-data.js','docs/compare/index.html',
      'docs/studies/plain-brief-bookshop/index.html','docs/studies/plain-brief-bookshop/refinement-8','docs/studies/plain-brief-photography/index.html',
      'docs/studies/plain-brief-photography/app.js','docs/studies/plain-brief-photography/evolution.css','docs/studies/plain-brief-photography/sw.js','docs/studies/plain-brief-photography/refinement-11',
      'docs/studies/stillwork/refinement-45']
    sc=subprocess.run(['git','diff','--cached','--check','--',*active],cwd=R,capture_output=True,text=True)
    (E/'release119-source-diff-check.log').write_text(sc.stdout+sc.stderr)
    assert sc.returncode==0,sc.stdout+sc.stderr
    stat=subprocess.run(['git','diff','--cached','--stat'],cwd=R,capture_output=True,text=True)
    (E/'release119-stat.log').write_text(stat.stdout)
    print('RELEASE119_STAGED',len(actual),'SOURCE_CHECK',sc.returncode,'ARCHIVED_RAW_WHITESPACE',check.returncode,flush=True)
    print(stat.stdout.splitlines()[-1],flush=True)
