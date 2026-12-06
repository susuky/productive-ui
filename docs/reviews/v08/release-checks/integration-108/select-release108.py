"""Stage completed release work only; active review/build paths and actual product repositories stay separate."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-108';E=R/'evidence/v08/release-checks/integration-108'
completed=['ordinary-cold-103','atlas-evolution-104','kanso-evolution-105','kanso-cold-106','atlas-cold-107','ordinary-evolution-109']
trees=[f'{base}/{name}' for name in completed for base in ['docs/reviews/v08','evidence/v08']]
trees+=['docs/reviews/v08/release-checks/integration-108','evidence/v08/release-checks/integration-108','docs/cases/products/atlas/v08/iteration-104','docs/cases/products/kanso/v08/iteration-105','docs/studies/stillwork/refinement-44','docs/studies/plain-brief-bookshop/refinement-7','docs/studies/plain-brief-photography/refinement-10']
singles=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/discoverability/README.md','docs/cases/index.html','docs/cases/product-data.js','docs/cases/product-checks.json','docs/compare/index.html','docs/demo/index.html','docs/demo/evolution.css','docs/demo/sw.js','docs/studies/plain-brief-bookshop/index.html','docs/studies/plain-brief-bookshop/packages/bookshop-refinement-7-offline.zip','docs/studies/plain-brief-photography/index.html','docs/studies/plain-brief-photography/app.js','docs/studies/plain-brief-photography/credits.html','docs/studies/plain-brief-photography/evolution.css','docs/studies/plain-brief-photography/sw.js','docs/studies/plain-brief-photography/owner-config.js','docs/work/index.html','docs/work/preview.jpg','docs/work/assets/atlas104.png','docs/work/assets/kanso105-writing.png','docs/work/assets/bookshop7.jpg','skills/productive-ui/SKILL.md','skills/productive-ui/data/design-catalog.json','skills/productive-ui/scripts/design-catalog.py']
singles+=['evidence/v08/release-checks/integration-91/'+name for name in ['ai-publication91-ci.json','artifact-cleanup101-inventory.json','artifact-cleanup101-result.json','google-post-release101.json','kanso105-published-native-replay.json','release101-ci-current.json','release101-ci-observation.log','release101-commit.json','release101-commit.log','release101-push.log']]
excluded={'__pycache__','node_modules','.git','private','profile','profiles','Cache','GPUCache','runtime-db','phase2'}
paths=set(singles)
for tree in trees:
 base=R/tree;assert base.is_dir(),tree
 for p in base.rglob('*'):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(R)
  if p.name=='release108-files.json':continue
  if any(x in excluded for x in rel.parts) or p.suffix in {'.pyc','.db','.sqlite','.sqlite3'} or p.name.endswith(('-wal','-shm')):continue
  if 'kanso-cold-106' in rel.parts and p.name.startswith('phase2'):continue
  paths.add(str(rel))
for rel in paths:assert (R/rel).is_file(),rel
assert not any('ordinary-cold-111' in p or 'atlas-evolution-112' in p or 'ordinary-cold-110' in p or '.artifacts' in Path(p).parts for p in paths)
inventory=[{'path':p,'bytes':(R/p).stat().st_size} for p in sorted(paths)]
report={'at':datetime.now(timezone.utc).isoformat(),'scope':'Completed103/104/105/106Phase1/107Phase1/109 and integrated108 release; active106Phase2/111/112 and unrelated generated suite outputs excluded.','files':inventory,'fileCount':len(inventory),'bytes':sum(x['bytes'] for x in inventory)}
(E/'release108-files.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'fileCount':len(inventory),'bytes':report['bytes'],'largest':sorted(inventory,key=lambda x:x['bytes'],reverse=True)[:8]},ensure_ascii=False,indent=2),flush=True)
if '--stage' in sys.argv:
 before=subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R)
 assert not before,'Index already has entries; inspect first.'
 paths.add('evidence/v08/release-checks/integration-108/release108-files.json')
 result=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(p.encode() for p in sorted(paths))+b'\0',capture_output=True)
 (E/'release108-stage.log').write_bytes(result.stdout+result.stderr);assert result.returncode==0,result.stderr.decode()
 actual={p.decode() for p in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if p}
 assert actual<=paths,sorted(actual-paths)
 check=subprocess.run(['git','diff','--cached','--check'],cwd=R,capture_output=True,text=True)
 (E/'release108-diff-check.log').write_text(check.stdout+check.stderr)
 active=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/discoverability/README.md','docs/demo','docs/work','docs/cases/index.html','docs/cases/product-data.js','docs/compare/index.html','docs/studies/plain-brief-bookshop/index.html','docs/studies/plain-brief-photography/index.html','docs/studies/plain-brief-photography/app.js','docs/studies/plain-brief-photography/evolution.css','docs/studies/plain-brief-photography/credits.html','docs/studies/plain-brief-photography/owner-config.js','docs/studies/plain-brief-photography/sw.js','skills/productive-ui']
 source_check=subprocess.run(['git','diff','--cached','--check','--',*active],cwd=R,capture_output=True,text=True)
 (E/'release108-source-diff-check.log').write_text(source_check.stdout+source_check.stderr)
 assert source_check.returncode==0,source_check.stdout+source_check.stderr
 stat=subprocess.run(['git','diff','--cached','--stat'],cwd=R,capture_output=True,text=True)
 (E/'release108-stat.log').write_text(stat.stdout)
 print('RELEASE108_STAGED',len(actual),'SOURCE_CHECK',source_check.returncode,'ARCHIVED_RAW_WHITESPACE',check.returncode,flush=True)
 print(stat.stdout.splitlines()[-1],flush=True)
