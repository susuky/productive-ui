from pathlib import Path
import os,json,subprocess,tarfile,shutil,sys
from datetime import datetime,timezone
repo=Path('/home/nvidia/ping/productive-ui');work=repo/'.artifacts/release-integration-275/native-checkout-1';out=repo/'evidence/v08/release-checks/integration-275/native-suite-qualified-2'
out.mkdir(exist_ok=False,parents=True)
revision='1bb4df9d9263f8ec6f36f4594baeaf681fcc54e9'
overlay=out/'verify-demo.mjs';shutil.copy2(repo/'scripts/verify-demo.mjs',overlay)
print('Preparing complete committed docs, scripts and skill snapshot',flush=True)
p=subprocess.Popen(['git','archive',revision,'docs','scripts','skills','package.json'],cwd=repo,stdout=subprocess.PIPE)
with tarfile.open(fileobj=p.stdout,mode='r|') as tf:tf.extractall(work,filter='data')
assert p.wait()==0
shutil.copy2(overlay,work/'scripts/verify-demo.mjs')
node=Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin');env=os.environ.copy();env['PATH']=str(node)+':'+env['PATH'];env['BROWSER_CHANNEL']='chrome';env.pop('VERIFY_OUTPUT_DIR',None);env.pop('DEMO_DOCS_ROOT',None)
receipt={'sourceRevision':revision,'overlay':'scripts/verify-demo.mjs','command':'npm test','startedAt':datetime.now(timezone.utc).isoformat(),'workspace':str(work)}
(out/'execution.json').write_text(json.dumps(receipt,indent=2)+'\n')
print('Starting unchanged npm test command',flush=True)
result=subprocess.run([str(node/'npm'),'test'],cwd=work,env=env)
receipt.update({'exitCode':result.returncode,'completedAt':datetime.now(timezone.utc).isoformat()})
(out/'execution.json').write_text(json.dumps(receipt,indent=2)+'\n')
for rel in ['docs/measurements.json','docs/quality-checks.json','docs/arena/report-checks.json','docs/studies/checks.json','docs/reviews/v08/showcase/queue-journeys/verification.json']:
 p=work/rel
 if p.is_file():
  target=out/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target)
print('NATIVE_SUITE_EXIT',result.returncode,flush=True)
sys.exit(result.returncode)
