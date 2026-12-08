import json,shutil
from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/ordinary-polish-267'
E=R/'evidence/v08/release-checks/integration-273'
source=json.loads((D/'source-map.json').read_text())
files=source['files']
assert all((R/r['canonicalTarget']).read_bytes()==(R/r['before']).read_bytes() for r in files)
changed=[r for r in files if r['changed']]
for r in changed:
 target=R/r['canonicalTarget']; before=E/'before267'/r['canonicalTarget'];before.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(target,before);shutil.copy2(R/r['applyReadySource'],target)
result={'source':str(D.relative_to(R)),'all65PreimagesMatched':len(files)==65,'changedTargets':[r['canonicalTarget'] for r in changed],'allFinalSourcesMatch':all((R/r['canonicalTarget']).read_bytes()==(R/r['applyReadySource']).read_bytes() for r in files),'formalApplications':'read-only; no changes','reviewScores':'unchanged; fresh271inprogress','bookDraftEvidence':'evidence/v08/ordinary-polish-267/bookshop-multidraft-roundtrip.json'}
(E/'integration267.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False))
