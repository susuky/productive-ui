"""Prepare focused native replays for the integrated116canonical products."""
from pathlib import Path
import json,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-119';E=R/'evidence/v08/release-checks/integration-119'
old=R/'docs/reviews/v08/release-checks/integration-108'
(D/'canonical').mkdir(exist_ok=True)
common=(old/'canonical/common109.py').read_text().replace('integration-108','integration-119').replace('release-integration-108','release-integration-119').replace('canonical109','canonical116').replace('ordinary-evolution-109','ordinary-evolution-116').replace('refinement-7/','refinement-8/')
common=common.replace("'stillwork-B-final-workspace.json'","'stillwork-B-final-offline-native.json'").replace("'bookshop-B-final-workspace.json'","'bookshop-B-offline-native.json'").replace("'photography-B-draft.json'","'photography-B-offline-native.json'")
oldSemantic=" return {k:v for k,v in obj.items() if k not in ['updatedAt','savedAt']}"
assert oldSemantic in common
common=common.replace(oldSemantic," return obj")
(D/'canonical/common116.py').write_text(common)
replay=(old/'canonical/replay109.py').read_text().replace('native109','native116').replace('common109','common116').replace('CANONICAL109','CANONICAL116').replace('ordinary-evolution-109','ordinary-evolution-116')
replay=replay.replace("'r-4'","'r-1'").replace('bookshop-B-r4-receipt.txt','bookshop-B-receipt.txt').replace('photography-final-inquiry.txt','photography-B-inquiry.txt')
replay=replay.replace('updatedAt and savedAt record the explicit native export/save operation.','None; the complete authored record including both timestamps is preserved.')
replay=replay.replace('Only updatedAt and savedAt excluded from cross-action comparisons; actual saved state still compared in full across browser restart.','Complete authored record including updatedAt and savedAt compared through native import/export, downloads and whole-browser restart.')
(D/'canonical/replay116.py').write_text(replay)
package=(old/'package-bookshop7.py').read_text().replace('integration-108','integration-119').replace('release-integration-108','release-integration-119').replace('bookshop7','bookshop8').replace('refinement-7','refinement-8').replace('refinement7','refinement8').replace('ordinary-evolution-109/bookshop-B-final-workspace.json','ordinary-evolution-116/bookshop-B-offline-native.json')
(D/'package-bookshop8.py').write_text(package)
checks=[]
for path in ['docs/demo/demo.js','docs/demo/sw.js','docs/studies/plain-brief-photography/app.js','docs/studies/plain-brief-photography/sw.js']:
    run=subprocess.run(['node','--check',path],cwd=R,capture_output=True,text=True)
    checks.append({'path':path,'exitCode':run.returncode,'stdout':run.stdout,'stderr':run.stderr})
(E/'canonical116-syntax.json').write_text(json.dumps(checks,indent=2)+'\n')
assert all(x['exitCode']==0 for x in checks)
print('CANONICAL116_NATIVE_REPLAY_READY',len(checks),flush=True)
