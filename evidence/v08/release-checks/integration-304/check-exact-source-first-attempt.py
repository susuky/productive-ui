from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,tarfile
R=Path('/home/nvidia/ping/productive-ui')
REV='aae2f33d305c1379faef2c0f36e6345f42dc7d58'
D=R/'docs/reviews/v08/release-checks/integration-304'
E=R/'evidence/v08/release-checks/integration-304'
W=R/'.artifacts/integration-304-exact-source'
W.mkdir(parents=True,exist_ok=False)
record=json.loads((E/'dependency-closure.json').read_text())
proc=subprocess.Popen(['git','archive',REV],cwd=R,stdout=subprocess.PIPE)
with tarfile.open(fileobj=proc.stdout,mode='r|') as archive:
    archive.extractall(W,filter='data')
assert proc.wait()==0
paths=[x['destination'] for x in record['copiedFiles']]
paths += ['docs/reviews/v08/actual-cold-287/EVIDENCE.md']
paths += [str(p.relative_to(R)) for home in [D,E] for p in home.rglob('*') if p.is_file()]
for rel in paths:
    source=R/rel
    target=W/rel
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_bytes(source.read_bytes())
result=subprocess.run(['/home/nvidia/ping/markword/.venv/bin/python','scripts/check.py'],cwd=W,capture_output=True,text=True,timeout=120)
(E/'exact-source-check.log').write_text(result.stdout+'\n'+result.stderr)
(E/'exact-source-check.json').write_text(json.dumps({'sourceCommit':REV,'overlayFiles':paths,'startedFrom':'Fresh git archive; original Check command, no check modifications','exitCode':result.returncode,'finishedAt':datetime.now(timezone.utc).isoformat()},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'exitCode':result.returncode,'overlayFiles':len(paths),'log':str(E/'exact-source-check.log')}))
raise SystemExit(result.returncode)
