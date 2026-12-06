#!/usr/bin/env python3
"""Integrate final Atlas presentation changes against their phase-nine preimages."""
from pathlib import Path
import json,subprocess,shutil,difflib,datetime
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/atlas-experience-51/phase11'
E=R/'evidence/v08/release-integration-49/atlas'
W=R/'.artifacts/release-integration-49/atlas'
paths=['apps/web/src/pages/Nutrition.tsx','apps/web/src/pages/Nutrition.css','apps/web/src/pages/Training.css','apps/web/src/components/SetLogger.tsx','apps/web/src/components/WorkoutRecovery.tsx']
for p in paths:assert (A/p).read_bytes()==(D/'phase9-before'/p).read_bytes(),'Concurrent source: '+p
for p in paths:
 if not (E/'source-before'/p).exists():
  target=E/'source-before'/p;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(A/p,target)
 (A/p).write_bytes((D/'source-after'/p).read_bytes())
 target=E/'source-after'/p;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(A/p,target)
record=json.loads((E/'source-integration.json').read_text())
record.update(finalPresentationAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),finalPresentation='Atlas51 phase11',finalPresentationPreimagesMatched=True,finalPresentationDeltaPaths=paths)
record['sourcePaths']=list(dict.fromkeys(record['sourcePaths']+paths))
(E/'source-integration.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
patch=[]
for p in record['sourcePaths']:
 before=(E/'source-before'/p).read_text() if (E/'source-before'/p).exists() else ''
 after=(A/p).read_text()
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='actual-before/'+p,tofile='actual-after/'+p))
(E/'source.patch').write_text(''.join(patch))
tests=['tests/exercise-query.test.ts','tests/meal-totals.test.ts','tests/nutrition-ux-browser.test.ts','tests/nutrition-ux-drafts.test.ts','tests/backup-download.test.ts','tests/backup-bundles.test.ts','tests/backup-polling-ui.test.ts','tests/ux-route-browser-history.test.ts']
build=W/'dist-integrated-actual'
commands=[('typecheck-final',['npm','run','typecheck']),('affected-tests-final11',['node','--experimental-transform-types','--test',*tests]),('build-final',['npm','run','build','--','--outDir',str(build)])]
out={'passed':False,'commands':[],'tests':tests,'build':str(build.relative_to(R)),'baselineFailures':'baseline-test-comparison.json'}
for name,argv in commands:
 with (E/(name+'.log')).open('w') as log:run=subprocess.run(argv,cwd=A,stdout=log,stderr=subprocess.STDOUT)
 out['commands'].append({'name':name,'argv':argv,'exitCode':run.returncode})
 (E/'actual-checks-final11.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
 if run.returncode:print((E/(name+'.log')).read_text()[-10000:]);raise SystemExit(run.returncode)
for p in paths:assert (A/p).read_bytes()==(D/'source-after'/p).read_bytes()
out['passed']=True
(E/'actual-checks-final11.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'paths':len(record['sourcePaths']),'commands':out['commands'],'build':str(build)},ensure_ascii=False),flush=True)
