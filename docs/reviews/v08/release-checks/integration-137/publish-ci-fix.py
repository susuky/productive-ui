#!/usr/bin/env python3
from pathlib import Path
import json,subprocess,datetime
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-137'
E=R/'evidence/v08/release-checks/integration-137'
def save(name,obj):(E/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def run(args):return subprocess.run(args,cwd=R,text=True,capture_output=True)
assert not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=R,text=True).strip()
assert subprocess.check_output(['git','rev-parse','HEAD'],cwd=R,text=True).strip()=='5b5358d0e32d6141f5c6fcf48423319417de3338'
assert subprocess.check_output(['git','branch','--show-current'],cwd=R,text=True).strip()=='main'
metrics=json.loads((E/'ci-demo-final/measurements.json').read_text())
assert len(metrics['checks'])==24 and all(x['status']=='passed' for x in metrics['checks'])
assert not metrics['consoleErrors']
assert 'Skill structure and maintained local links passed.' in (E/'maintained-check.log').read_text()
syntax=run(['node','--check','scripts/verify-demo.mjs']);assert syntax.returncode==0,syntax.stderr
paths=['scripts/verify-demo.mjs','skills/productive-ui/references/accessibility.md',str(D.relative_to(R)),str(E.relative_to(R)),'evidence/v08/release-checks/integration-130/check-ci-failure.log','evidence/v08/release-checks/integration-130/release130-ci-initial.json']
save('prepublication.json',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'paths':paths,'browserChecks':24,'browserFailures':0,'browserExit':0,'maintainedCheckExit':0,'syntaxExit':syntax.returncode,'productSourceChanged':False,'priorReviewScoresChanged':False})
subprocess.run(['git','add','--',*paths],cwd=R,check=True)
staged=subprocess.check_output(['git','diff','--cached','--name-only'],cwd=R,text=True).splitlines()
assert staged and all(any(p==scope or p.startswith(scope+'/') for scope in paths) for p in staged)
check=run(['git','diff','--cached','--check','--','scripts/verify-demo.mjs','skills/productive-ui/references/accessibility.md',str((D/'README.md').relative_to(R)),str((D/'publish-ci-fix.py').relative_to(R))])
assert check.returncode==0,check.stdout+check.stderr
stat=run(['git','diff','--cached','--stat'])
print('STAGED137',len(staged),stat.stdout.splitlines()[-1],flush=True)
commit=run(['git','commit','-m','Fix native transfer checks and cover mounted editing states'])
(E/'release137-commit.log').write_text(commit.stdout+commit.stderr)
assert commit.returncode==0,commit.stdout+commit.stderr
head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=R,text=True).strip()
save('release137-commit.json',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'commit':head,'files':len(staged),'scope':paths,'commitExit':commit.returncode})
print('COMMITTED137',head,flush=True)
push=run(['git','push','origin','main'])
(E/'release137-push.log').write_text(push.stdout+push.stderr)
save('release137-push.json',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'commit':head,'pushExit':push.returncode})
assert push.returncode==0,push.stdout+push.stderr
print('PUSHED137',head,flush=True)
