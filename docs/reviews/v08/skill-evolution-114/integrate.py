"""Integrate the two reviewed CLI/catalog files without changing concurrent work."""
from pathlib import Path
from datetime import datetime, timezone
import json, shutil, subprocess, sys
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/skill-evolution-114';E=R/'evidence/v08/skill-evolution-114'
paths=['skills/productive-ui/scripts/design-catalog.py','skills/productive-ui/data/design-catalog.json']
assert json.loads((E/'verification.json').read_text())['passed']
for rel in paths:
    assert (R/rel).read_bytes()==(E/'before'/rel).read_bytes(),rel+' changed since preimage'
for rel in paths:
    (R/rel).write_bytes((E/'after'/rel).read_bytes())
comparison=json.loads((E/'cli-comparison.json').read_text());probes=[]
for label,pair in comparison['cases'].items():
    argv=[sys.executable,str(R/paths[0])]+pair['after']['argv'][2:]
    result=subprocess.run(argv,cwd=R,capture_output=True,text=True)
    actual=json.loads(result.stdout)
    probes.append({'label':label,'argv':argv,'exitCode':result.returncode,'result':actual,'matchesStagedResult':actual==pair['after']['result']})
    assert result.returncode==0 and actual==pair['after']['result'],label
(E/'installed-cli-probes.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'probes':probes},ensure_ascii=False,indent=2)+'\n')
check=subprocess.run([sys.executable,'scripts/check.py'],cwd=R,capture_output=True,text=True)
(E/'repository-check.log').write_text(check.stdout+check.stderr)
assert check.returncode==0
diff=subprocess.run(['git','diff','--check','--',*paths],cwd=R,capture_output=True,text=True)
(E/'shipping-diff-check.log').write_text(diff.stdout+diff.stderr)
assert diff.returncode==0
result={'at':datetime.now(timezone.utc).isoformat(),'sourcePaths':paths,'preimagesExact':True,'installedCliCases':len(probes),'installedResultsEqualStaged':True,'repositoryCheckExitCode':check.returncode,'sourceDiffCheckExitCode':diff.returncode,'changesIntegrated':True,'originalReview':'kanso-cold-106/phase2.md','originalReviewPreserved':True}
(E/'integration.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('SKILL114_INTEGRATED',json.dumps(result,ensure_ascii=False),flush=True)
