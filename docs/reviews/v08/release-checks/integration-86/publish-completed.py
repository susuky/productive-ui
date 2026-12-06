from pathlib import Path
from datetime import datetime,timezone
import json,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-86'
E=R/'evidence/v08/release-checks/integration-86'
exact=[
'README.md','README.zh-TW.md','package.json',
'docs/index.html','docs/llms.txt','docs/sitemap.xml',
'docs/cases/index.html','docs/cases/product-data.js','docs/compare/index.html','docs/reviews/v08/README.md',
'docs/demo/index.html','docs/demo/demo.js','docs/demo/sw.js','docs/demo/evolution.css',
'docs/studies/current-input/index.html','docs/studies/plain-brief-bookshop/index.html',
'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-4-offline.zip',
'docs/studies/plain-brief-photography/README.md','docs/studies/plain-brief-photography/index.html',
'docs/studies/plain-brief-photography/app.js','docs/studies/plain-brief-photography/style.css',
'docs/studies/plain-brief-photography/evolution.css','docs/studies/plain-brief-photography/credits.html',
'docs/studies/plain-brief-photography/sw.js','docs/studies/plain-brief-photography/assets/ATTRIBUTION.json',
'docs/studies/plain-brief-photography/assets/TAINAN-SOURCES.json',
'docs/studies/plain-brief-photography/assets/tainan-alley.jpg','docs/studies/plain-brief-photography/assets/tainan-shennong.jpg',
'scripts/read-editorial-diagram.test.py','scripts/verify-measurements.mjs',
'scripts/fixtures/diagram-adapters/editorial-publication-bad.svg',
'scripts/fixtures/diagram-adapters/editorial-publication.html',
'scripts/fixtures/diagram-adapters/editorial-publication.map.json',
'scripts/fixtures/diagram-adapters/editorial-publication.svg',
'docs/reviews/v08/release-checks/integration-80/connect-work-discoverability.py',
'docs/reviews/v08/release-checks/integration-80/integrate-atlas78.py',
'docs/reviews/v08/release-checks/integration-80/manri6-canonical-smoke.py',
'docs/reviews/v08/release-checks/integration-80/reference-study.md',
'docs/reviews/v08/release-checks/integration-80/verify-work-gallery.py',
'evidence/v08/release-checks/integration-80/connect-work-discoverability.log',
'evidence/v08/release-checks/integration-80/discoverability-check.log',
'evidence/v08/release-checks/integration-80/google-observation.json',
'evidence/v08/release-checks/integration-80/google-windows-observation.json',
'evidence/v08/release-checks/integration-80/public-pages.json',
'evidence/v08/release-checks/integration-80/worker-handoff.json',
]
prefix=[
'skills/productive-ui/',
'docs/work/','docs/discoverability/release80/','docs/discoverability/release86/',
'docs/cases/products/atlas/v08/iteration-78/','docs/cases/products/kanso/v08/iteration-77/',
'docs/studies/stillwork/refinement-41/','docs/studies/plain-brief-bookshop/refinement-4/',
'docs/studies/plain-brief-photography/refinement-6/','docs/studies/plain-brief-photography/refinement-7/',
'docs/reviews/v08/release-checks/integration-86/','evidence/v08/release-checks/integration-86/',
'evidence/v08/release-checks/integration-80/atlas78/','evidence/v08/release-checks/integration-80/discovery-source/',
'evidence/v08/release-checks/integration-80/manri6/','evidence/v08/release-checks/integration-80/oil-ui/',
'evidence/v08/release-checks/integration-80/work-gallery/',
]
for case in ['atlas-cold-82','atlas-evolution-78','atlas-evolution-85','kanso-cold-83','kanso-evolution-77','manri-evolution-76','ordinary-cold-81','ordinary-cold-88','ordinary-evolution-84','screen-handoff-86']:
 prefix.extend(['docs/reviews/v08/'+case+'/','evidence/v08/'+case+'/'])
def run(label,argv):
 with (E/(label+'.log')).open('w') as out:p=subprocess.run(argv,cwd=R,stdout=out,stderr=subprocess.STDOUT)
 print(label,p.returncode,flush=True)
 if p.returncode:raise SystemExit(p.returncode)
run('repository-check-release',['python3','scripts/check.py'])
run('audit-suite-release',['npm','run','test:audit'])
assert not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=R,text=True).strip(),'Index was not empty; review existing staging.'
raw=subprocess.check_output(['git','ls-files','-m','-o','--exclude-standard','-z'],cwd=R).decode().split('\0')
selected=sorted(set(p for p in raw if p and (p in exact or any(p.startswith(x) for x in prefix)) and not any(part in {'__pycache__','node_modules','private'} for part in Path(p).parts) and not p.endswith('.pyc')))
assert selected
large=[p for p in selected if (R/p).is_file() and (R/p).stat().st_size>=100*1024*1024]
assert not large,large
(E/'release-selected-files.txt').write_text('\n'.join(selected)+'\n')
selected.append('evidence/v08/release-checks/integration-86/release-selected-files.txt')
run('release-stage',['git','add','--',*selected])
staged=subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).decode().split('\0')
unexpected=[p for p in staged if p and p not in selected]
assert not unexpected,unexpected
run('release-diff-check',['git','diff','--cached','--check','--','skills/productive-ui/','scripts/verify-measurements.mjs','scripts/read-editorial-diagram.test.py','package.json','docs/demo/demo.js','docs/studies/plain-brief-photography/app.js'])
run('release-stat',['git','diff','--cached','--stat'])
print('STAGED_FILES',len([p for p in staged if p]),flush=True)
run('release-commit',['git','commit','-m','Improve working examples, authored outputs and independent review evidence'])
head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=R,text=True).strip()
(E/'release-commit.json').write_text(json.dumps({'commit':head,'at':datetime.now(timezone.utc).isoformat(),'files':len(selected)},indent=2)+'\n')
print('COMMITTED',head,flush=True)
run('release-push',['git','push','origin','main'])
print('PUSHED',head,flush=True)
