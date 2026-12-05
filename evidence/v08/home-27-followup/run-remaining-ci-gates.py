from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,os
repo=Path('/home/nvidia/ping/productive-ui')
out=repo/'evidence/v08/home-27-followup'
for name in ['margin-ci-runtime','queue-ci-runtime']:(out/name).mkdir(exist_ok=True)
env={**os.environ,'BROWSER_CHANNEL':'chromium','MARGIN_EVIDENCE_DIR':str(out/'margin-ci-runtime')}
queue="process.env.QUEUE_CANDIDATE='docs/arena/candidates/queue-productive-ui-v08-1/index.html';process.env.QUEUE_REPORT='evidence/v08/home-27-followup/queue-ci-runtime/verification.json';process.env.QUEUE_EVIDENCE_PREFIX='evidence/v08/home-27-followup/queue-ci-runtime/';import('./docs/arena/notes/queue-v07-verify.mjs')"
results=[]
for name,argv in [('margin',['node','scripts/verify-margin-design.mjs']),('queue',['node','-e',queue]),('festival',['node','scripts/verify-festival.mjs']),('audit-cli',['npm','run','test:audit'])]:
 started=datetime.now(timezone.utc).isoformat()
 with (out/(name+'-ci-runtime.log')).open('w') as log:
  result=subprocess.run(argv,cwd=repo,env=env,stdout=log,stderr=subprocess.STDOUT)
 row={'name':name,'startedAt':started,'finishedAt':datetime.now(timezone.utc).isoformat(),'exitCode':result.returncode,'browserChannel':'chromium','log':name+'-ci-runtime.log'}
 results.append(row);print(json.dumps(row),flush=True)
 (out/'remaining-existing-gates.json').write_text(json.dumps(results,indent=2)+'\n')
 if result.returncode:raise SystemExit(result.returncode)
