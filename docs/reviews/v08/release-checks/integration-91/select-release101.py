"""Select only completed release work. No files in either daily-product repository are staged."""
from pathlib import Path
from datetime import datetime, timezone
import json, subprocess, sys
ROOT=Path('/home/nvidia/ping/productive-ui')
D=ROOT/'docs/reviews/v08/release-checks/integration-91'
E=ROOT/'evidence/v08/release-checks/integration-91'
completed=[
 'atlas-cold-87','atlas-cold-94','atlas-cold-100',
 'atlas-evolution-93','atlas-evolution-96',
 'kanso-cold-92','kanso-cold-99','kanso-evolution-89','kanso-evolution-98',
 'ordinary-cold-95','ordinary-evolution-90','ordinary-evolution-101',
]
trees=[f'{base}/{name}' for name in completed for base in ['docs/reviews/v08','evidence/v08']]
trees += [
 'docs/reviews/v08/release-checks/integration-91',
 'evidence/v08/release-checks/integration-91',
 'docs/cases/products/atlas/v08/iteration-93',
 'docs/cases/products/atlas/v08/iteration-96',
 'docs/cases/products/kanso/v08/iteration-89',
 'docs/cases/products/kanso/v08/iteration-98',
 'docs/studies/plain-brief-bookshop/refinement-5',
 'docs/studies/plain-brief-bookshop/refinement-6',
 'docs/studies/plain-brief-photography/refinement-8',
 'docs/studies/plain-brief-photography/refinement-9',
 'docs/studies/stillwork/refinement-42',
 'docs/studies/stillwork/refinement-43',
 'evidence/v08/release-checks/integration-86/ci-reply-transport',
 'evidence/v08/release-checks/integration-86/kanso89-deployment',
 'evidence/v08/release-checks/integration-86/skill-repair',
]
singles=[
 'README.md','README.zh-TW.md','docs/reviews/v08/README.md',
 'docs/cases/index.html','docs/cases/product-data.js','docs/compare/index.html',
 'docs/demo/index.html','docs/demo/demo.js','docs/demo/evolution.css','docs/demo/sw.js',
 'docs/discoverability/README.md','docs/studies/margin/v08.css',
 'docs/studies/plain-brief-bookshop/index.html',
 'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-5-offline.zip',
 'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-6-offline.zip',
 'docs/studies/plain-brief-photography/index.html',
 'docs/studies/plain-brief-photography/app.js',
 'docs/studies/plain-brief-photography/evolution.css',
 'docs/studies/plain-brief-photography/sw.js',
 'docs/work/index.html','docs/work/preview.jpg','docs/work/assets/atlas.png',
 'docs/work/assets/bookshop5.jpg','docs/work/assets/bookshop6.jpg',
 'docs/work/assets/kanso89.png','docs/work/assets/manri9.jpg',
 'docs/work/assets/stillwork42.jpg','docs/work/assets/stillwork43.jpg',
 'scripts/verify-demo.mjs','scripts/verify-measurements.mjs',
 'skills/productive-ui/data/design-catalog.json',
 'skills/productive-ui/references/measure.md',
 'skills/productive-ui/scripts/audit-interface.mjs',
]
singles += ['docs/reviews/v08/release-checks/integration-86/'+p for p in [
 'ci-reply-transport.patch','deploy-kanso89.py','observe-public91.py',
 'publish-replay-links.py','repair-skill-review87.py','skill-repair.md','skill-repair.patch'
]]
singles += ['evidence/v08/release-checks/integration-86/'+p for p in [
 'ci-063830-failure.log','ci-412df82-failed.log','ci-412df82-initial.json',
 'ci-reply-transport.log','kanso89-deployment-process.log',
 'link-repair-check.log','link-repair-commit.log','link-repair-process.log',
 'link-repair-push.log','link-repair-stage.log','release-commit.json','release-commit.log',
 'release-diff-check.log','release-push.log','release-stage.log','release-stat.log'
]]
excluded_parts={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db'}
paths=set(singles)
for tree in trees:
 base=ROOT/tree
 if not base.is_dir():raise RuntimeError('Missing completed directory '+tree)
 for p in base.rglob('*'):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(ROOT)
  if any(x in excluded_parts for x in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):continue
  paths.add(str(rel))
for rel in paths:
 if not (ROOT/rel).is_file():raise RuntimeError('Missing selected file '+rel)
inventory=[{'path':p,'bytes':(ROOT/p).stat().st_size} for p in sorted(paths)]
report={'observedAt':datetime.now(timezone.utc).isoformat(),'selection':'Completed frozen reviews, implementation evidence and exact current public source. Active103/104/105, private runtimes, generated unrelated checks and daily-product repositories are excluded.','files':inventory,'fileCount':len(inventory),'bytes':sum(x['bytes'] for x in inventory)}
(E/'release101-files.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'fileCount':report['fileCount'],'bytes':report['bytes'],'largest':sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:12]},ensure_ascii=False,indent=2))
if '--stage' in sys.argv:
 before=subprocess.check_output(['git','diff','--cached','--name-only'],cwd=ROOT,text=True)
 if before.strip():raise RuntimeError('Index already has entries; inspect before appending')
 paths.add('evidence/v08/release-checks/integration-91/release101-files.json')
 result=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=ROOT,input=b'\0'.join(p.encode() for p in sorted(paths))+b'\0',capture_output=True)
 (E/'release101-stage.log').write_bytes(result.stdout+result.stderr)
 if result.returncode:raise RuntimeError('git add failed '+str(result.returncode))
 check=subprocess.run(['git','diff','--cached','--check'],cwd=ROOT,capture_output=True,text=True)
 (E/'release101-diff-check.log').write_text(check.stdout+check.stderr)
 active=['README.md', 'README.zh-TW.md', 'docs/demo', 'docs/work', 'docs/cases/index.html', 'docs/cases/product-data.js', 'docs/compare/index.html', 'docs/studies/plain-brief-bookshop/index.html', 'docs/studies/plain-brief-photography/index.html', 'docs/studies/plain-brief-photography/app.js', 'docs/studies/plain-brief-photography/evolution.css', 'docs/studies/plain-brief-photography/sw.js', 'docs/studies/margin/v08.css', 'scripts/verify-demo.mjs', 'scripts/verify-measurements.mjs', 'skills/productive-ui']
 source_check=subprocess.run(['git','diff','--cached','--check','--',*active],cwd=ROOT,capture_output=True,text=True)
 if source_check.returncode:raise RuntimeError('Active source diff check failed '+source_check.stdout)
 if check.returncode:print('Original frozen report, patch, native EML and authored trailing whitespace retained; see full diff-check log.')
 print('RELEASE101_STAGED')
