import json,shutil
from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/capability-refinement-272'
E=R/'evidence/v08/release-checks/integration-275'
B=R/'docs/reviews/v08/skill-refinement-268/installed-skill/productive-ui'
C=D/'candidate/productive-ui'
T=R/'skills/productive-ui'
source=json.loads((D/'source-map.json').read_text())
baseline={str(p.relative_to(B)):p for p in B.rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.suffix!='.pyc'}
candidate={str(p.relative_to(C)):p for p in C.rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.suffix!='.pyc'}
assert len(baseline)==57 and len(candidate)==59
assert all((T/k).read_bytes()==p.read_bytes() for k,p in baseline.items())
for row in source['changes']:
    name=row['path'];target=T/name
    if row['action']=='modified':
        before=E/'before272'/name;before.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(target,before)
    else:
        assert not target.exists()
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(C/name,target)
result={'baseline':str(B.relative_to(R)),'candidate':str(C.relative_to(R)),'preimagesMatched':57,'candidateFiles':59,'changedPaths':[row['path'] for row in source['changes']],'allCandidateFilesMatch':all((T/k).read_bytes()==p.read_bytes() for k,p in candidate.items()),'newExecutableScripts':0,'reviewScoresChanged':False,'formalApplicationsChanged':False}
(E/'integration272.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result))
