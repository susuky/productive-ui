from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,tarfile
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-318'
E=R/'evidence/v08/release-checks/integration-318'
W=R/'.artifacts/integration-318-exact-source'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
assert not W.exists()
W.mkdir()
revision=subprocess.check_output(['git','rev-parse','HEAD'],cwd=R,text=True).strip()
assert revision=='14e0c8684764c5c9e62588515df855f3b4c7aa95'
process=subprocess.Popen(['git','archive',revision],cwd=R,stdout=subprocess.PIPE)
with tarfile.open(fileobj=process.stdout,mode='r|') as archive:
    archive.extractall(W,filter='tar')
code=process.wait()
record={'baseCommit':revision,'source':str(W),'archiveExitCode':code,'completedAt':datetime.now(timezone.utc).isoformat(),'scope':'Exact committed source; no dirty root files or other active candidates copied.'}
(E/'source-preparation.json').write_text(json.dumps(record,indent=2)+'\n')
print(json.dumps(record))
raise SystemExit(code)
